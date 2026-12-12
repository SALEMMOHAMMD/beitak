/* ==================================================================
   بيتك — استيراد ملف منتجات (CSV / Excel) في لوحة التحكم
   قراءة الملف + تخمين الأعمدة + تجهيز خطة (إضافة/تحديث/رفض)
   مفيش أي كتابة هنا: الكتابة بتحصل من app-admin بعد ما المالك يأكد.
================================================================== */
(function () {
  'use strict';

  /* ---------------- CSV ---------------- */
  function parseCSV(text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    var rows = [], row = [], cell = '', q = false, i = 0, c;
    for (; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; }
          else q = false;
        } else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c === '\r') { /* skip */ }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); });
  }

  /* ---------------- XLSX (قراءة ZIP + XML من غير مكتبات) ---------------- */
  function u16(v, o) { return v.getUint16(o, true); }
  function u32(v, o) { return v.getUint32(o, true); }

  function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('no-inflate'));
    var ds = new DecompressionStream('deflate-raw');
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }

  function readZip(buf) {
    var view = new DataView(buf), len = buf.byteLength, eocd = -1, i;
    for (i = len - 22; i >= Math.max(0, len - 66000); i--) {
      if (u32(view, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('not-zip');
    var count = u16(view, eocd + 10), cdOff = u32(view, eocd + 16);
    var entries = {}, p = cdOff, k;
    for (k = 0; k < count; k++) {
      if (u32(view, p) !== 0x02014b50) break;
      var method = u16(view, p + 10);
      var csize = u32(view, p + 20);
      var nameLen = u16(view, p + 28), extraLen = u16(view, p + 30), commentLen = u16(view, p + 32);
      var lho = u32(view, p + 42);
      var name = new TextDecoder('utf-8').decode(new Uint8Array(buf, p + 46, nameLen));
      entries[name] = { method: method, csize: csize, lho: lho };
      p += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
  }

  function readEntry(buf, entry) {
    var view = new DataView(buf);
    if (u32(view, entry.lho) !== 0x04034b50) return Promise.reject(new Error('bad-entry'));
    var nameLen = u16(view, entry.lho + 26), extraLen = u16(view, entry.lho + 28);
    var start = entry.lho + 30 + nameLen + extraLen;
    var data = new Uint8Array(buf, start, entry.csize);
    if (entry.method === 0) return Promise.resolve(data);
    if (entry.method === 8) return inflateRaw(data);
    return Promise.reject(new Error('zip-method-' + entry.method));
  }

  function xmlDoc(bytes) {
    var txt = new TextDecoder('utf-8').decode(bytes);
    return new DOMParser().parseFromString(txt, 'application/xml');
  }

  function colIndex(ref) {
    var m = /^([A-Z]+)/.exec(String(ref || ''));
    if (!m) return 0;
    var n = 0;
    for (var i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64);
    return n - 1;
  }

  function parseXlsx(buf) {
    var entries = readZip(buf);
    var sheetName = null, j;
    for (j in entries) if (/^xl\/worksheets\/sheet\d+\.xml$/.test(j)) { sheetName = j; break; }
    if (!sheetName) return Promise.reject(new Error('no-sheet'));
    var shared = [];
    var sharedP = entries['xl/sharedStrings.xml']
      ? readEntry(buf, entries['xl/sharedStrings.xml']).then(function (b) {
          var doc = xmlDoc(b);
          var sis = doc.getElementsByTagName('si');
          for (var i = 0; i < sis.length; i++) {
            var ts = sis[i].getElementsByTagName('t'), s = '';
            for (var k = 0; k < ts.length; k++) s += ts[k].textContent;
            shared.push(s);
          }
        })
      : Promise.resolve();

    return sharedP.then(function () {
      return readEntry(buf, entries[sheetName]);
    }).then(function (b) {
      var doc = xmlDoc(b);
      var rows = [], rs = doc.getElementsByTagName('row');
      for (var i = 0; i < rs.length; i++) {
        var cells = rs[i].getElementsByTagName('c'), row = [];
        for (var k = 0; k < cells.length; k++) {
          var c = cells[k], t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
          var val = '';
          if (t === 's' && v) val = shared[Number(v.textContent)] || '';
          else if (t === 'inlineStr') {
            var it = c.getElementsByTagName('t')[0];
            val = it ? it.textContent : '';
          } else if (v) val = v.textContent;
          var idx = colIndex(c.getAttribute('r'));
          while (row.length < idx) row.push('');
          row[idx] = val;
        }
        if (row.some(function (x) { return String(x).trim() !== ''; })) rows.push(row);
      }
      return rows;
    });
  }

  /* ---------------- قراءة الملف ---------------- */
  function parseFile(file) {
    return file.arrayBuffer().then(function (buf) {
      var head = new Uint8Array(buf, 0, Math.min(8, buf.byteLength));
      var sig = String.fromCharCode.apply(null, head);
      if (/^%PDF/.test(sig)) return { kind: 'pdf' };
      if (head[0] === 0x50 && head[1] === 0x4b) {
        return parseXlsx(buf).then(function (rows) { return { kind: 'xlsx', rows: rows }; });
      }
      var text = new TextDecoder('utf-8').decode(buf);
      return { kind: 'csv', rows: parseCSV(text) };
    });
  }

  /* ---------------- تخمين الأعمدة ---------------- */
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[إأآا]/g, 'ا').replace(/[ىي]/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^0-9a-zA-Z\u0600-\u06FF]+/g, ' ')
      .trim().toLowerCase();
  }

  var SYN = {
    nameAr: ['الاسم', 'اسم المنتج', 'المنتج', 'الصنف', 'اسم الصنف', 'البيان', 'اسم', 'arabic name', 'name ar', 'الاسم بالعربي', 'اسم عربي'],
    nameEn: ['name', 'name en', 'english name', 'product name', 'product', 'item', 'الاسم بالانجليزي', 'اسم انجليزي', 'بالانجليزي'],
    sku: ['كود', 'الكود', 'كود المنتج', 'كود الصنف', 'sku', 'code', 'item code', 'product code', 'رمز', 'رقم الصنف', 'رقم المنتج'],
    price: ['السعر', 'سعر', 'سعر البيع', 'السعر للجمهور', 'سعر الجمهور', 'price', 'sell price', 'unit price', 'retail', 'price egp'],
    cost: ['التكلفه', 'سعر التكلفه', 'تكلفه', 'سعر الشراء', 'cost', 'buy price', 'purchase price', 'cost egp'],
    stock: ['الكميه', 'المخزون', 'كميه', 'المتاح', 'stock', 'qty', 'quantity', 'on hand', 'available'],
    category: ['القسم', 'الفئه', 'التصنيف', 'النوع', 'المجموعه', 'category', 'group', 'type', 'collection'],
    image: ['الصوره', 'صوره', 'رابط الصوره', 'لينك الصوره', 'image', 'image url', 'img', 'photo', 'picture']
  };

  function autoMap(headers) {
    var map = {};
    var keys = Object.keys(SYN);
    headers.forEach(function (h, idx) {
      var n = norm(h);
      if (!n) return;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (map[k] != null) continue;
        for (var j = 0; j < SYN[k].length; j++) {
          var s = norm(SYN[k][j]);
          if (n === s || (s.length > 3 && n.indexOf(s) === 0) || (n.length > 3 && s.indexOf(n) === 0)) {
            map[k] = idx;
            return;
          }
        }
      }
    });
    return map;
  }

  function headerRow(rows) {
    /* أول صف فيه على الأقل خانتين غير فاضية */
    for (var i = 0; i < Math.min(rows.length, 8); i++) {
      var filled = rows[i].filter(function (x) { return String(x).trim() !== ''; }).length;
      if (filled >= 2) return i;
    }
    return 0;
  }

  function toNum(v) {
    if (v == null) return null;
    var s = String(v).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[^\d.,-]/g, '').replace(/,/g, '');
    if (s === '' || s === '-' || s === '.') return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  /* ---------------- خطة الاستيراد ---------------- */
  function buildPlan(rows, map, products, cats, scope) {
    var headIdx = headerRow(rows);
    var body = rows.slice(headIdx + 1);
    var plan = { create: [], update: [], reject: [], warnCat: [], headIdx: headIdx, total: body.length };
    var byCode = {};
    (products || []).forEach(function (p) {
      var c = String(p.code || '').trim().toLowerCase();
      if (c) byCode[c] = p;
    });
    var seen = {};

    function catSlug(name) {
      var n = norm(name);
      if (!n) return null;
      for (var i = 0; i < (cats || []).length; i++) {
        var c = cats[i];
        if (norm(c.nameAr) === n || norm(c.nameEn) === n || norm(c.slug) === n) return c.slug;
      }
      return null;
    }

    body.forEach(function (r, i) {
      var line = headIdx + 2 + i;
      function cell(k) { var idx = map[k]; return idx == null ? '' : String(r[idx] == null ? '' : r[idx]).trim(); }
      var nameAr = cell('nameAr'), nameEn = cell('nameEn');
      var code = cell('sku');
      var priceRaw = cell('price');
      var stockRaw = cell('stock');
      var catRaw = cell('category');
      var imgRaw = cell('image');
      var costRaw = cell('cost');

      var row = {
        line: line,
        nameAr: nameAr,
        nameEn: nameEn,
        code: code,
        price: toNum(priceRaw),
        stock: stockRaw === '' ? 0 : toNum(stockRaw),
        cat: catRaw ? catSlug(catRaw) : null,
        catRaw: catRaw,
        img: imgRaw,
        cost: costRaw === '' ? null : toNum(costRaw)
      };

      if (!nameAr && !nameEn) { row.reason = 'من غير اسم'; plan.reject.push(row); return; }
      if (priceRaw !== '' && row.price == null) { row.reason = 'السعر مش رقم: ' + priceRaw; plan.reject.push(row); return; }
      if (priceRaw === '') { row.reason = 'السعر فاضي'; plan.reject.push(row); return; }
      if (row.price < 0) { row.reason = 'السعر سالب'; plan.reject.push(row); return; }
      if (row.stock == null || row.stock < 0 || Math.floor(row.stock) !== row.stock) { row.reason = 'الكمية مش رقم صحيح'; plan.reject.push(row); return; }
      if (catRaw && !row.cat) plan.warnCat.push(row);

      var key = code.toLowerCase();
      if (code) {
        if (seen[key]) { row.reason = 'كود مكرر في الملف'; plan.reject.push(row); return; }
        seen[key] = true;
        if (byCode[key]) {
          row.existing = byCode[key];
          if (scope && scope.role === 'supplier' && String(row.existing.supplierId || '') !== String(scope.uid)) {
            row.reason = 'المنتج ده مش بتاعك';
            plan.reject.push(row);
            return;
          }
          plan.update.push(row);
          return;
        }
      }
      plan.create.push(row);
    });

    return plan;
  }

  window.BKImport = {
    parseFile: parseFile,
    parseCSV: parseCSV,
    autoMap: autoMap,
    headerRow: headerRow,
    buildPlan: buildPlan,
    norm: norm,
    toNum: toNum
  };
})();
