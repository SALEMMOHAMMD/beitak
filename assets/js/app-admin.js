/* ==================================================================
   بيتك — لوحة التحكم (منتجات + طلبات + موردين)
   ملف منفصل بيتحمّل عند الطلب من app.js، عشان صفحات المعرض
   متحملش الكود ده معاها.
================================================================== */
(function (BK) {
  'use strict';

  var normTxt = BK.normTxt, searchBlob = BK.searchBlob, numL = BK.numL;
  var CATS = BK.CATS, DB = BK.DB, ICO = BK.ICO, IMG = BK.IMG, ITEMS = BK.ITEMS, LANG = BK.LANG, LS_ADMIN = BK.LS_ADMIN, LS_CART = BK.LS_CART, LS_LANG = BK.LS_LANG, LS_PROD = BK.LS_PROD, MSG = BK.MSG, T = BK.T, T2 = BK.T2, app = BK.app, applyStatic = BK.applyStatic, card = BK.card, cartAdd = BK.cartAdd, cartCount = BK.cartCount, cartDrop = BK.cartDrop, cartGet = BK.cartGet, cartLines = BK.cartLines, cartQty = BK.cartQty, cartSet = BK.cartSet, cartSum = BK.cartSum, cat = BK.cat, catName = BK.catName, dbErrText = BK.dbErrText, dbLoad = BK.dbLoad, esc = BK.esc, fmtDate = BK.fmtDate, head = BK.head, imgAttr = BK.imgAttr, imgList = BK.imgList, imgSet = BK.imgSet, imgSrc = BK.imgSrc, inCat = BK.inCat, loadProducts = BK.loadProducts, money = BK.money, need = BK.need, num = BK.num, pName = BK.pName, pick = BK.pick, pieces = BK.pieces, prod = BK.prod, refreshMe = BK.refreshMe, render = BK.render, retry = BK.retry, admSkeleton = BK.admSkeleton, hasSessionKey = BK.hasSessionKey, roleLabel = BK.roleLabel, safeUrl = BK.safeUrl, setLang = BK.setLang, sheet = BK.sheet, shipRows = BK.shipRows, specsOf = BK.specsOf, statusLabel = BK.statusLabel, t = BK.t, updateCartBadge = BK.updateCartBadge, view404 = BK.view404, viewAccount = BK.viewAccount, viewCart = BK.viewCart, viewCategory = BK.viewCategory, viewCheckout = BK.viewCheckout, viewHome = BK.viewHome, viewOrder = BK.viewOrder, viewProduct = BK.viewProduct, viewQuote = BK.viewQuote, viewShipping = BK.viewShipping, waLink = BK.waLink;

  /* ==================================================================
     لوحة التحكم على Supabase — منتجات + طلبات
  ================================================================== */
  var ADM = { tab: 'products', editId: null, saving: false, msg: '', err: '', passMsg: '', passErr: '' };

  function slugify(s) {
    return String(s || '').toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '').slice(0, 48) || 'item';
  }
  function specArr(a) {
    return Array.isArray(a) ? a.filter(function (x) {
      return Array.isArray(x) && x.length >= 2;
    }).map(function (x) { return [String(x[0]), String(x[1])]; }) : [];
  }
  function specsToText(a) {
    return (a || []).map(function (x) { return x[0] ? x[0] + ': ' + x[1] : x[1]; }).join('\n');
  }
  function textToSpecs(s) {
    return String(s || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var i = l.indexOf(':');
      if (i < 0) i = l.indexOf('：');
      if (i < 0) return ['', l];
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    });
  }

  function admErr(e) { return e ? (e.message || e.details || String(e)) : ''; }

  /* ---------------- الدخول والصلاحيات ---------------- */
  function viewAdmGate() {
    if (!BEITAK.configured()) {
      return '<div class="wrap"><div class="adm-gate">' +
        '<span class="eyebrow">' + t('admTitle') + '</span>' +
        '<h1>' + t('admSetupH') + '</h1>' +
        '<ol class="setup-steps">' +
          '<li>' + t('admSetup1') + '</li>' +
          '<li>' + t('admSetup2') + '</li>' +
          '<li>' + t('admSetup3') + '</li>' +
          '<li>' + t('admSetup4') + '</li>' +
        '</ol>' +
        '<p class="hint">' + t('notConfiguredP') + '</p>' +
      '</div></div>';
    }
    if (!DB.me) {
      return '<div class="wrap"><div class="adm-gate">' +
        '<span class="eyebrow">' + t('admTitle') + '</span>' +
        '<h1>' + t('accountLogin') + '</h1>' +
        '<form id="admAuth" class="adm-gate-form" novalidate>' +
          '<div class="field"><label for="admEmail">' + t('accountEmail') + '</label>' +
            '<input id="admEmail" type="email" dir="ltr" autocomplete="email"></div>' +
          '<div class="field"><label for="admPass">' + t('accountPass') + '</label>' +
            '<input id="admPass" type="password" dir="ltr" autocomplete="current-password"></div>' +
          '<p class="adm-err" id="admErr" hidden></p>' +
          '<button class="btn btn-ink btn-block" type="submit">' + t('admEnter') + '</button>' +
        '</form>' +
        '<p class="hint"><a href="#/account">' + t('accountSignup') + '</a></p>' +
      '</div></div>';
    }
    return '<div class="wrap"><div class="adm-gate">' +
      '<h1>' + t('admNotStaff') + '</h1><p class="hint">' + t('admNotStaffP') + '</p>' +
      '<p class="hint">' + esc(DB.me.email) + ' · ' + roleLabel(DB.me.role) + '</p>' +
      '<a class="btn btn-ghost btn-block" href="#/account">' + t('accountTitle') + '</a>' +
    '</div></div>';
  }

  /* ---------------- محرر المنتج ---------------- */
  function viewAdmEditor() {
    var p = null;
    if (ADM.editId && DB.adminProducts) {
      for (var i = 0; i < DB.adminProducts.length; i++) if (DB.adminProducts[i].id === ADM.editId) p = DB.adminProducts[i];
    }
    var v = p || {
      id: '', slug: '', cat: (CATS[0] || {}).slug || '', nameAr: '', nameEn: '', shortAr: '', shortEn: '',
      descAr: '', descEn: '', price: null, code: '', stockAr: '', stockEn: '', img: '',
      specsAr: [], specsEn: [], featured: false, sample: false, active: true
    };
    var catOpts = CATS.map(function (c) {
      return '<option value="' + c.slug + '"' + (c.slug === v.cat ? ' selected' : '') + '>' + esc(pick(c.nameAr, c.nameEn)) + '</option>';
    }).join('');

    function fld(id, label, val, opts) {
      opts = opts || {};
      var input = opts.area
        ? '<textarea id="' + id + '" rows="' + (opts.rows || 3) + '"' + (opts.dir ? ' dir="' + opts.dir + '"' : '') + '>' + esc(val) + '</textarea>'
        : '<input id="' + id + '" autocomplete="off" type="' + (opts.type || 'text') + '" value="' + esc(val) + '"' +
          (opts.dir ? ' dir="' + opts.dir + '"' : '') + (opts.step ? ' step="' + opts.step + '" min="0"' : '') + '>';
      return '<div class="field' + (opts.wide ? ' f-wide' : '') + '">' +
        '<label for="' + id + '">' + esc(label) + '</label>' + input +
        (opts.hint ? '<span class="f-hint">' + esc(opts.hint) + '</span>' : '') +
        (opts.err ? '<span class="err">' + esc(opts.err) + '</span>' : '') +
      '</div>';
    }

    return '<form class="adm-editor" id="admForm" autocomplete="off" data-id="' + esc(v.id || '') + '" novalidate>' +
      '<div class="adm-editor-head">' +
        '<h2>' + (p ? t('admEditTitle') : t('admNewTitle')) + '</h2>' +
        '<div class="adm-editor-acts">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="admCancel">' + t('admCancel') + '</button>' +
          '<button type="submit" class="btn btn-ink btn-sm">' + t('admSave') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="adm-grid">' +
        '<div class="field" id="f-nameAr"><label for="a-nameAr">' + t('admNameAr') + '</label>' +
          '<input id="a-nameAr" autocomplete="off" type="text" value="' + esc(v.nameAr) + '">' +
          '<span class="err">' + t('admNeedName') + '</span></div>' +
        fld('a-nameEn', t('admNameEn'), v.nameEn, { dir: 'ltr' }) +
        fld('a-shortAr', t('admShortAr'), v.shortAr) +
        fld('a-shortEn', t('admShortEn'), v.shortEn, { dir: 'ltr' }) +
        fld('a-descAr', t('admDescAr'), v.descAr, { area: true, rows: 4 }) +
        fld('a-descEn', t('admDescEn'), v.descEn, { area: true, rows: 4, dir: 'ltr' }) +
        fld('a-code', t('admCode'), v.code, { dir: 'ltr' }) +
        fld('a-price', t('admPrice'), v.price == null ? '' : v.price, { type: 'number', step: '1', dir: 'ltr', hint: t('admPriceHint') }) +
        '<div class="field"><label for="a-cat">' + t('admCat') + '</label><select id="a-cat">' + catOpts + '</select></div>' +
        fld('a-slug', t('admSlug'), v.slug, { dir: 'ltr', hint: t('admSlugHint') }) +
        fld('a-stock', t('admStockQty'), v.stock == null ? '0' : v.stock, { type: 'number', step: '1', dir: 'ltr', hint: t('admStockHint') }) +
        fld('a-stockAr', t('admStock') + ' — AR', v.stockAr) +
        fld('a-stockEn', t('admStock') + ' — EN', v.stockEn, { dir: 'ltr' }) +
        '<div class="field f-wide"><label for="a-img">' + t('admImgUrl') + '</label>' +
          '<input id="a-img" autocomplete="off" type="text" dir="ltr" value="' + esc(v.img) + '" placeholder="https://… أو ss-square-gold.webp">' +
          '<span class="f-hint">' + t('admUploadHint') + '</span>' +
          '<div class="adm-upload"><input type="file" id="a-file" accept="image/*" hidden>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="a-upload">' + t('admUpload') + '</button>' +
          '<span class="muted" id="a-uploadmsg"></span></div>' +
          '<div class="adm-prev"><img id="a-prev" src="' + imgAttr(imgList(v)[0] || '') + '" alt=""></div></div>' +
        fld('a-specsAr', t('admSpecsAr'), specsToText(v.specsAr), { area: true, rows: 5, hint: t('admSpecsHint') }) +
        fld('a-specsEn', t('admSpecsEn'), specsToText(v.specsEn), { area: true, rows: 5, dir: 'ltr', hint: t('admSpecsHint') }) +
        '<div class="field f-wide"><label class="chk"><input type="checkbox" id="a-active"' + (v.active !== false ? ' checked' : '') + '> <span>' + t('admActive') + '</span></label>' +
          '<label class="chk"><input type="checkbox" id="a-featured"' + (v.featured ? ' checked' : '') + '> <span>' + t('admFeatured') + '</span></label>' +
          '<label class="chk"><input type="checkbox" id="a-sample"' + (v.sample ? ' checked' : '') + '> <span>' + t('admSample') + '</span></label></div>' +
      '</div>' +
    '</form>';
  }

  /* صورة مصغّرة للصف: نسخة 400 البسيطة، lazy، وبديل محايد لو المنتج من غير صورة */
  function admThumb(p) {
    var first = imgList(p)[0];
    if (!first) return '<span class="adm-ph" aria-hidden="true"></span>';
    return '<img src="' + imgAttr(first) + '"' + imgSet(first, '46px') +
      ' sizes="46px" width="46" height="58" alt="" loading="lazy" decoding="async">';
  }

  /* ---------------- قائمة المنتجات ---------------- */
  function viewAdmProducts() {
    var list = DB.adminProducts;
    if (list && DB.me && DB.me.role === 'supplier') {
      list = list.filter(function (p) { return String(p.supplierId || '') === String(DB.me.id); });
    }
    if (list === null) return DB.failed.adminProducts ? '' : '<p class="muted">' + t('admPending') + '</p>';
    if (!list.length) return '<p class="adm-empty">' + t('admEmpty') + '</p>';
    var rows = list.map(function (p) {
      return '<tr class="' + (p.active === false ? 'is-off' : '') + '" data-s="' + esc(searchBlob(p)) + '">' +
        '<td class="adm-thumb">' + admThumb(p) + '</td>' +
        '<td data-label="' + t('admProduct') + '"><b>' + esc(p.nameAr || p.nameEn) + '</b><span>' + esc(p.nameEn) + '</span></td>' +
        '<td data-label="' + t('admCode') + '" dir="ltr">' + esc(p.code || '—') + '</td>' +
        '<td data-label="' + t('admPrice') + '" dir="ltr">' + (p.price ? money(p.price) : '<i>' + t('admPriceEmpty') + '</i>') + '</td>' +
        '<td data-label="' + t('admCat') + '">' + esc(catName(p.cat)) + '</td>' +
        '<td data-label="' + t('admStock') + '">' +
          '<div class="adm-stock' + (Number(p.stock) > 0 ? '' : ' is-zero') + '">' +
            '<button type="button" class="stk-btn" data-stk="-1" data-id="' + esc(p.id) + '" aria-label="' + t('admStockMinus') + '">−</button>' +
            '<b data-stk-val>' + (p.stock == null ? '—' : numL(p.stock)) + '</b>' +
            '<button type="button" class="stk-btn" data-stk="1" data-id="' + esc(p.id) + '" aria-label="' + t('admStockPlus') + '">+</button>' +
          '</div>' +
        '</td>' +
        '<td data-label="' + t('admActive') + '">' + (p.active === false ? '<i>' + t('admHiddenCol') + '</i>' : '✓') + '</td>' +
        '<td data-label="' + t('admFeatured') + '" class="adm-star">' + (p.featured ? '★' : '·') + '</td>' +
        '<td class="adm-acts">' +
          '<button type="button" class="icobtn" data-edit="' + esc(p.id) + '" aria-label="' + t('admEdit') + '">' + ICO.edit + '</button>' +
          '<button type="button" class="icobtn danger" data-del="' + esc(p.id) + '" aria-label="' + t('admDelete') + '">' + ICO.trash + '</button>' +
        '</td>' +
      '</tr>';
    }).join('');
    return '<p class="search-meta" id="admSearchMeta" hidden></p>' +
      '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
      '<th></th><th>' + t('admProduct') + '</th><th>' + t('admCode') + '</th><th>' + t('admPrice') + '</th>' +
      '<th>' + t('admCat') + '</th><th>' + t('admStock') + '</th><th>' + t('admActive') + '</th><th>' + t('admFeatured') + '</th><th></th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------------- الطلبات ---------------- */
  function viewAdmOrders() {
    if (DB.me.role !== 'owner') {
      return '<p class="adm-note">' + t('admSupplierOrders') + '</p>';
    }
    var list = DB.adminOrders;
    if (list === null) return DB.failed.adminOrders ? '' : '<p class="muted">' + t('admPending') + '</p>';
    if (!list.length) return '<p class="adm-empty">' + t('admNoOrders') + '</p>';
    var rows = list.map(function (o) {
      var count = (o.order_items || []).reduce(function (n, it) { return n + (it.qty || 0); }, 0);
      var opts = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(function (s) {
        return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + statusLabel(s) + '</option>';
      }).join('');
      return '<tr>' +
        '<td data-label="' + t('admOrderNo') + '"><b>#' + esc(o.order_no || '') + '</b></td>' +
        '<td data-label="' + t('admDate') + '"><span>' + fmtDate(o.created_at) + '</span></td>' +
        '<td data-label="' + t('admCustomer') + '"><b>' + esc(o.customer_name) + '</b><span dir="ltr">' + esc(o.phone) + '</span>' +
          (o.governorate ? '<span>' + esc(o.governorate) + '</span>' : '') +
          (o.address ? '<span>' + esc(o.address) + '</span>' : '') +
          (o.notes ? '<span class="adm-order-note">' + esc(o.notes) + '</span>' : '') + '</td>' +
        '<td data-label="' + t('orderItems') + '">' + numL(count) + '</td>' +
        '<td data-label="' + t('admTotalCol') + '" dir="ltr">' + money(o.total) + '</td>' +
        '<td data-label="' + t('admStatusCol') + '"><select class="status-sel s-' + esc(o.status) + '" data-order="' + esc(o.id) + '">' + opts + '</select></td>' +
      '</tr>';
    }).join('');
    return '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
      '<th>' + t('admOrderNo') + '</th><th>' + t('admDate') + '</th><th>' + t('admCustomer') + '</th>' +
      '<th>' + t('orderItems') + '</th><th>' + t('admTotalCol') + '</th><th>' + t('admStatusCol') + '</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------------- استيراد ملف منتجات ---------------- */
  var IMP_FIELDS = [
    ['nameAr', 'الاسم بالعربي'],
    ['nameEn', 'الاسم بالإنجليزي'],
    ['sku', 'الكود / SKU'],
    ['price', 'السعر'],
    ['stock', 'الكمية'],
    ['category', 'القسم'],
    ['cost', 'التكلفة (اختياري)'],
    ['image', 'رابط الصورة (اختياري)']
  ];

  function impState() {
    if (!ADM.imp) ADM.imp = { on: false, step: 'idle', rows: null, headers: null, map: {}, plan: null, msg: '', err: '', done: null, busy: false };
    return ADM.imp;
  }

  function viewImportPanel() {
    var st = impState();
    var head = '<div class="adm-card imp">' +
      '<div class="imp-head"><h2 class="adm-h2">' + t('impTitle') + '</h2>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="impClose">' + t('impClose') + '</button></div>' +
      '<p class="hint">' + t('impHint') + '</p>' +
      '<input type="file" id="impFile" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">' +
      (st.err ? '<p class="adm-status is-err">' + esc(st.err) + '</p>' : '') +
      (st.msg ? '<p class="adm-status">' + esc(st.msg) + '</p>' : '');

    if (!st.rows) return head + '</div>';

    var opts = function (sel) {
      return '<option value="">' + t('impNone') + '</option>' + st.headers.map(function (h, i) {
        return '<option value="' + i + '"' + (String(sel) === String(i) ? ' selected' : '') + '>' +
          esc(String(h || ('#' + (i + 1))).slice(0, 28)) + '</option>';
      }).join('');
    };
    var mapHtml = IMP_FIELDS.map(function (f) {
      return '<label class="imp-map"><span>' + esc(f[1]) + '</span>' +
        '<select data-imp-map="' + f[0] + '">' + opts(st.map[f[0]]) + '</select></label>';
    }).join('');

    var plan = st.plan || { create: [], update: [], reject: [], warnCat: [], total: 0 };
    var counts = '<div class="imp-counts">' +
      '<div class="imp-count is-new"><b>' + numL(plan.create.length) + '</b><span>' + t('impNew') + '</span></div>' +
      '<div class="imp-count is-upd"><b>' + numL(plan.update.length) + '</b><span>' + t('impUpd') + '</span></div>' +
      '<div class="imp-count is-bad"><b>' + numL(plan.reject.length) + '</b><span>' + t('impBad') + '</span></div>' +
      '</div>';

    var rejRows = plan.reject.slice(0, 12).map(function (r) {
      return '<tr><td dir="ltr">' + numL(r.line) + '</td><td>' + esc(r.nameAr || r.nameEn || '—') + '</td><td>' + esc(r.reason) + '</td></tr>';
    }).join('');

    var sample = plan.create.concat(plan.update).slice(0, 6).map(function (r) {
      return '<tr><td>' + esc((r.nameAr || r.nameEn || '').slice(0, 30)) + '</td><td dir="ltr">' + esc(r.code || '—') + '</td>' +
        '<td dir="ltr">' + (r.price == null ? '—' : money(r.price)) + '</td><td dir="ltr">' + numL(r.stock) + '</td>' +
        '<td>' + esc(r.cat ? catName(r.cat) : (r.catRaw ? r.catRaw + ' !' : '—')) + '</td></tr>';
    }).join('');

    var canCommit = !st.busy && (plan.create.length + plan.update.length) > 0;
    var body = '<div class="imp-maps">' + mapHtml + '</div>' + counts +
      (plan.warnCat.length ? '<p class="adm-status is-err">' + t('impWarnCat') + ' ' + numL(plan.warnCat.length) + '</p>' : '') +
      (sample ? '<h3 class="imp-h3">' + t('impPreviewH') + '</h3><div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
        '<th>' + t('admProduct') + '</th><th>' + t('admCode') + '</th><th>' + t('admPrice') + '</th><th>' + t('admStock') + '</th><th>' + t('admCat') + '</th>' +
        '</tr></thead><tbody>' + sample + '</tbody></table></div>' : '') +
      (rejRows ? '<h3 class="imp-h3">' + t('impRejH') + '</h3><div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
        '<th>' + t('impLine') + '</th><th>' + t('admProduct') + '</th><th>' + t('impWhy') + '</th>' +
        '</tr></thead><tbody>' + rejRows + '</tbody></table></div>' : '') +
      (st.done ? '<p class="adm-status">' + t('impDone') + ' ' + numL(st.done.created) + ' / ' + numL(st.done.updated) + '</p>' : '') +
      '<div class="imp-actions">' +
        '<button type="button" class="btn btn-ink btn-sm" id="impCommit"' + (canCommit ? '' : ' disabled') + '>' +
          (st.busy ? t('impWorking') : t('impCommit')) + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="impReset">' + t('impReset') + '</button>' +
      '</div>';

    return head + body + '</div>';
  }

  function impReplan() {
    var st = impState();
    if (!st.rows) return;
    st.plan = BKImport.buildPlan(st.rows, st.map, DB.adminProducts || [], CATS,
      { role: DB.me ? DB.me.role : 'owner', uid: DB.me ? DB.me.id : null });
  }

  function impSlug(r) {
    var base = String(r.nameEn || r.nameAr || 'item').toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';
    var code = String(r.code || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    var slug = code ? base + '-' + code : base;
    var taken = {};
    (DB.adminProducts || []).forEach(function (p) { taken[p.slug] = true; });
    var out = slug, n = 2;
    while (taken[out]) { out = slug + '-' + n; n++; }
    return out;
  }

  function impCommit() {
    var st = impState();
    if (!st.plan || st.busy) return;
    var jobs = st.plan.update.concat(st.plan.create);
    if (!jobs.length) return;
    st.busy = true; st.msg = ''; st.err = ''; st.done = null;
    render();
    var created = 0, updated = 0, failed = 0, i = 0;
    function next() {
      if (i >= jobs.length) {
        st.busy = false;
        st.done = { created: created, updated: updated, failed: failed };
        DB.adminProducts = null;
        retry('adminProducts', function () { return BEITAK.listProductsAdmin(); });
        render();
        return;
      }
      var r = jobs[i++];
      var p = r.existing ? {
        id: r.existing.id, slug: r.existing.slug,
        cat: r.cat || r.existing.cat,
        nameAr: r.nameAr || r.existing.nameAr,
        nameEn: r.nameEn || r.existing.nameEn,
        shortAr: r.existing.shortAr, shortEn: r.existing.shortEn,
        descAr: r.existing.descAr, descEn: r.existing.descEn,
        price: r.price, code: r.code || r.existing.code, stock: r.stock,
        stockAr: r.existing.stockAr, stockEn: r.existing.stockEn,
        img: r.img || r.existing.img,
        specsAr: r.existing.specsAr, specsEn: r.existing.specsEn,
        featured: r.existing.featured, sample: r.existing.sample,
        active: r.existing.active !== false
      } : {
        slug: impSlug(r), cat: r.cat || '', nameAr: r.nameAr || r.nameEn, nameEn: r.nameEn || '',
        price: r.price, code: r.code || '', stock: r.stock, img: r.img || '', active: true,
        supplierId: (DB.me && DB.me.role === 'supplier') ? DB.me.id : null
      };
      BEITAK.saveProduct(p, CATS).then(function () {
        if (r.existing) updated++; else created++;
        st.msg = t('impWorking') + ' ' + numL(i) + '/' + numL(jobs.length);
        render();
        next();
      }).catch(function (e2) {
        failed++;
        st.err = t('impRowFail') + ' ' + numL(r.line) + ': ' + dbErrText(e2);
        render();
        next();
      });
    }
    next();
  }

  function bindImport(root) {
    if (!root || root.__imp) return;
    root.__imp = true;
    root.addEventListener('change', function (e) {
      var f = e.target;
      if (!f || f.id !== 'impFile') return;
      if (!f.files || !f.files[0]) return;
      var st = impState();
      st.err = ''; st.msg = t('impReading'); st.rows = null; st.plan = null; st.done = null;
      render();
      BKImport.parseFile(f.files[0]).then(function (res) {
        if (res.kind === 'pdf') { st.err = t('impPdf'); st.msg = ''; render(); return; }
        var rows = res.rows || [];
        if (!rows.length) { st.err = t('impEmpty'); st.msg = ''; render(); return; }
        var hIdx = BKImport.headerRow(rows);
        st.rows = rows;
        st.headers = rows[hIdx];
        st.map = BKImport.autoMap(st.headers);
        st.kind = res.kind;
        st.msg = t('impRows') + ' ' + numL(rows.length - hIdx - 1);
        impReplan();
        render();
      }).catch(function (err) {
        st.err = t('impParseFail') + ' ' + String((err && err.message) || err);
        st.msg = '';
        render();
      });
    });
    root.addEventListener('click', function (e) {
      var el = e.target;
      if (el.id === 'impClose') { ADM.imp = null; render(); }
      if (el.id === 'impReset') { ADM.imp = { on: true, step: 'idle', rows: null, headers: null, map: {}, plan: null, msg: '', err: '', done: null, busy: false }; render(); }
      if (el.id === 'impCommit') { impCommit(); }
    });
    root.addEventListener('change', function (e) {
      var sel = e.target;
      if (sel && sel.getAttribute && sel.getAttribute('data-imp-map')) {
        var st = impState();
        var k = sel.getAttribute('data-imp-map');
        if (sel.value === '') delete st.map[k]; else st.map[k] = Number(sel.value);
        st.done = null;
        impReplan();
        render();
      }
    });
  }

  /* ---------------- اللوحة ---------------- */
  function viewAdmin(mode) {
    if (!BEITAK.configured()) return viewAdmGate();
    /* الجلسة محفوظة ولسه بيتأكد منها: بنرسم هيكل اللوحة بدل ما نرمي فورم الدخول في وشه */
    if (!DB.me && !DB.meTried && hasSessionKey()) return admSkeleton();
    if (!DB.me || !BEITAK.isStaff(DB.me.role)) return viewAdmGate();
    /* المورد بيشوف المنتجات بس: مفيش طلبات ولا عملاء ولا دعوات */
    var isSupplier = mode === 'supplier' || DB.me.role === 'supplier';
    if (isSupplier && ADM.tab !== 'products') ADM.tab = 'products';
    var tab = ADM.tab;
    var body;
    if (tab === 'orders' && !isSupplier) {
      if (DB.adminOrders === null) need('adminOrders', function () { return BEITAK.listOrders(); });
      body = viewAdmOrders();
    } else if (tab === 'suppliers' && !isSupplier) {
      if (DB.invites === null) need('invites', function () { return BEITAK.listSupplierInvites(); });
      body = viewAdmSuppliers();
    } else {
      if (DB.adminProducts === null) need('adminProducts', function () { return BEITAK.listProductsAdmin(); });
      body = (ADM.editId !== null ? viewAdmEditor() : '') +
        (ADM.imp && BEITAK.isStaff(DB.me.role) ? viewImportPanel() : '') + viewAdmProducts();
    }
    var tabsHtml = '<button type="button" class="tab' + (tab === 'products' ? ' is-on' : '') + '" data-adm-tab="products">' + t('admTabProducts') + '</button>';
    if (!isSupplier) {
      tabsHtml += '<button type="button" class="tab' + (tab === 'orders' ? ' is-on' : '') + '" data-adm-tab="orders">' + t('admTabOrders') + '</button>' +
        '<button type="button" class="tab' + (tab === 'suppliers' ? ' is-on' : '') + '" data-adm-tab="suppliers">' + t('admTabSuppliers') + '</button>';
    }
    return '<div class="wrap adm" id="admRoot">' +
      '<div class="adm-top">' +
        '<div><span class="eyebrow">' + t(isSupplier ? 'supTitle' : 'admTitle') + '</span><h1>' + t(isSupplier ? 'supTitle' : 'admTitle') + '</h1>' +
          '<p class="adm-count">' + esc(DB.me.email) + ' · ' + roleLabel(DB.me.role) + '</p></div>' +
        '<div class="adm-top-acts">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="admLogout">' + t('admLogout') + '</button>' +
        '</div>' +
      '</div>' +
      (ADM.msg ? '<p class="adm-status">' + esc(ADM.msg) + '</p>' : '') +
      (ADM.err ? '<p class="adm-status is-err">' + esc(ADM.err) + '</p>' : '') +
      (DB.err.catalog ? '<p class="adm-status is-err">' + t('admLoadErr') + esc(DB.err.catalog) + '</p>' : '') +
      (DB.err.adminProducts ? '<p class="adm-status is-err">' + t('admLoadErr') + esc(DB.err.adminProducts) + '</p>' : '') +
      (isSupplier ? '<p class="adm-count">' + t('supIntro') + '</p>' : '') +
      (isSupplier && needsPassCard() ? viewSupPassword() : '') +
      '<div class="tabs adm-tabs">' + tabsHtml + '</div>' +
      (tab === 'orders'
        ? '<div class="adm-toolbar"><button type="button" class="btn btn-ghost btn-sm" id="admReloadOrders">' + t('admRefresh') + '</button></div>'
        : '') +
      (tab === 'products'
        ? '<div class="adm-toolbar"><input type="search" class="adm-search" id="admProdSearch" placeholder="' + esc(t('searchPh')) + '" aria-label="' + esc(t('searchPh')) + '" autocomplete="off">' +
          '<button type="button" class="btn btn-ink btn-sm" id="admAdd">' + t('admAdd') + '</button>' +
          (BEITAK.isStaff(DB.me.role) ? '<button type="button" class="btn btn-ghost btn-sm" id="admImport">' + t('impOpen') + '</button>' : '') +
          '<button type="button" class="btn btn-ghost btn-sm" id="admReload">' + t('admRefresh') + '</button></div>'
        : '') +
      body +
    '</div>';
  }

  /* بطاقة كلمة السر بتظهر بس لو الدخول جاي من لينك الإيميل (مفيش كلمة سر) */
  function needsPassCard() {
    try { return sessionStorage.getItem('bk:otp') === '1'; } catch (e) { return false; }
  }

  /* بطاقة كلمة السر للمورد اللي دخل بلينك الإيميل */
  function viewSupPassword() {
    return '<form class="adm-card" id="supPassForm" autocomplete="off" style="margin:18px 0 0">' +
      '<h2 class="adm-h2">' + t('supPassH') + '</h2>' +
      '<p class="hint">' + t('supPassP') + '</p>' +
      '<label class="field"><span>' + t('accountPass') + '</span>' +
        '<input type="password" id="supPass1" autocomplete="new-password" minlength="6" required>' +
        '<small>' + t('accountPassHint') + '</small></label>' +
      '<p class="adm-status' + (ADM.passErr ? ' is-err' : '') + '" id="supPassMsg"' + (ADM.passMsg || ADM.passErr ? '' : ' hidden') + '>' +
        esc(ADM.passErr || ADM.passMsg) + '</p>' +
      '<button type="submit" class="btn btn-ink btn-sm">' + t('supPassBtn') + '</button>' +
    '</form>';
  }

  /* تبويب الموردين للمالك: دعوة + قائمة */
  function viewAdmSuppliers() {
    var list = DB.invites || [];
    var rows = list.map(function (v) {
      return '<tr>' +
        '<td data-label="' + t('supInviteEmail') + '"><span dir="ltr">' + esc(v.email) + '</span></td>' +
        '<td data-label="' + t('supInviteName') + '">' + esc(v.full_name || '') + '</td>' +
        '<td data-label="' + t('admDate') + '">' + fmtDate(v.created_at) + '</td>' +
        '<td data-label="' + t('orderStatus') + '">' + (v.accepted_at
          ? '<b class="ok">' + t('supAccepted') + '</b>'
          : '<span class="hint">' + t('supWaiting') + '</span>') + '</td>' +
      '</tr>';
    }).join('');
    return '<form class="adm-card" id="supInviteForm" autocomplete="off">' +
        '<h2 class="adm-h2">' + t('supInviteH') + '</h2>' +
        '<p class="hint">' + t('supInviteP') + '</p>' +
        '<label class="field"><span>' + t('supInviteEmail') + '</span>' +
          '<input type="email" id="supEmail" dir="ltr" required placeholder="name@example.com"></label>' +
        '<label class="field"><span>' + t('supInviteName') + '</span>' +
          '<input type="text" id="supName" placeholder="' + esc(t('supInviteName')) + '"></label>' +
        '<button type="submit" class="btn btn-ink btn-sm" id="supInviteBtn">' + t('supInviteBtn') + '</button>' +
      '</form>' +
      (ADM.inviteLink
        ? '<div class="adm-card invite-link">' +
            '<h2 class="adm-h2">' + t('supLinkH') + '</h2>' +
            '<p class="hint">' + t('supLinkP') + '</p>' +
            '<div class="keep-row">' +
              '<input id="supLink" dir="ltr" readonly value="' + esc(ADM.inviteLink) + '" aria-label="' + t('supLinkH') + '">' +
              '<button type="button" class="btn btn-ink btn-sm" id="supCopy" data-copy-invite="' + esc(ADM.inviteLink) + '">' + t('supCopy') + '</button>' +
            '</div>' +
            '<a class="btn btn-wa btn-block" style="margin-top:8px" href="' + waLink(t('supLinkWa') + '\n' + ADM.inviteLink) + '" target="_blank" rel="noopener">' + ICO.wa + t('supLinkWaBtn') + '</a>' +
          '</div>'
        : '') +
      '<h2 class="adm-h2" style="margin:26px 0 10px">' + t('supListH') + '</h2>' +
      (list.length
        ? '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
            '<th>' + t('supInviteEmail') + '</th><th>' + t('supInviteName') + '</th><th>' + t('admDate') + '</th><th>' + t('orderStatus') + '</th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<p class="hint">' + t('supEmpty') + '</p>');
  }

  function readAdmForm(form) {
    function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
    var nameAr = val('a-nameAr').trim();
    if (!nameAr) {
      var w = document.getElementById('f-nameAr');
      if (w) w.classList.add('has-err');
      document.getElementById('a-nameAr').focus();
      return null;
    }
    var id = form.getAttribute('data-id') || '';
    var base = slugify(val('a-slug').trim() || val('a-nameEn').trim() || nameAr);
    return {
      id: id || undefined,
      slug: base,
      cat: val('a-cat'),
      nameAr: nameAr,
      nameEn: val('a-nameEn').trim(),
      shortAr: val('a-shortAr').trim(),
      shortEn: val('a-shortEn').trim(),
      descAr: val('a-descAr').trim(),
      descEn: val('a-descEn').trim(),
      price: val('a-price').trim() === '' ? null : Number(val('a-price')),
      code: val('a-code').trim(),
      stock: val('a-stock').trim() === '' ? 0 : Math.max(0, Math.round(Number(val('a-stock'))) || 0),
      stockAr: val('a-stockAr').trim(),
      stockEn: val('a-stockEn').trim(),
      img: val('a-img').trim(),
      specsAr: textToSpecs(val('a-specsAr')),
      specsEn: textToSpecs(val('a-specsEn')),
      featured: document.getElementById('a-featured').checked,
      sample: document.getElementById('a-sample').checked,
      active: document.getElementById('a-active').checked
    };
  }

  /* ---------------- الأحداث ---------------- */
  /* نسخ لينك الدعوة */
  function bindInviteCopy(root) {
    if (!root || root.__inv) return;
    root.__inv = true;
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-copy-invite]') : null;
      if (!b) return;
      e.preventDefault();
      var url = b.getAttribute('data-copy-invite');
      var field = document.getElementById('supLink');
      if (field) {
        field.removeAttribute('readonly'); field.focus(); field.select(); field.setSelectionRange(0, 99999);
        try { document.execCommand('copy'); } catch (err) {}
        field.setAttribute('readonly', 'readonly');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) { try { navigator.clipboard.writeText(url); } catch (err) {} }
      var old = b.textContent;
      b.textContent = t('orderCopied');
      window.setTimeout(function () { b.textContent = old; }, 1600);
    });
  }

  /* تعديل المخزون بضغطة من جدول المنتجات */
  function bindStock(root) {
    if (!root || root.__stk) return;
    root.__stk = true;
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-stk]') : null;
      if (!b) return;
      e.preventDefault();
      var id = b.getAttribute('data-id');
      var step = Number(b.getAttribute('data-stk'));
      var p = (DB.adminProducts || []).filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var next = Math.max(0, (Number(p.stock) || 0) + step);
      if (next === Number(p.stock)) return;
      b.disabled = true;
      BEITAK.saveProduct(Object.assign({}, p, { stock: next })).then(function (row) {
        p.stock = row && row.stock_qty != null ? Number(row.stock_qty) : next;
        if (p.slug) {
          for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) ITEMS[i].stock = p.stock;
        }
        ADM.msg = t('admStockSaved');
        render();
      }).catch(function (err) {
        b.disabled = false;
        ADM.err = dbErrText(err);
        render();
      });
    });
  }

  function initAdmin() {
    var root = document.getElementById('admRoot');
    var gateAuth = document.getElementById('admAuth');
    if (gateAuth) {
      gateAuth.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = document.getElementById('admEmail').value.trim();
        var pass = document.getElementById('admPass').value;
        var errEl = document.getElementById('admErr');
        BEITAK.signIn(email, pass).then(function () {
          return BEITAK.profile();
        }).then(function (p) {
          DB.me = p; DB.adminProducts = null; DB.adminOrders = null; render();
        }).catch(function (e2) {
          if (errEl) { errEl.textContent = t('errLogin'); errEl.hidden = false; }
        });
      });
      return;
    }
    if (!root) return;
    bindStock(root);
    bindInviteCopy(root);
    bindImport(root);

    /* دعوة مورد جديد */
    var invForm = document.getElementById('supInviteForm');
    if (invForm) {
      invForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = document.getElementById('supEmail').value.trim();
        var name = document.getElementById('supName').value.trim();
        var btn = document.getElementById('supInviteBtn');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { ADM.err = t('supInviteBad'); ADM.msg = ''; render(); return; }
        if (btn) { btn.disabled = true; btn.textContent = t('admPending'); }
        ADM.msg = ''; ADM.err = '';
        BEITAK.inviteSupplier(email, name).then(function () {
          /* مفيش إيميل: بنطلع اللينك للمالك يبعته بنفسه على واتساب */
          ADM.inviteLink = location.origin + location.pathname.replace(/index\.html$/, '') +
            '?welcome=' + encodeURIComponent(email) + '#/account';
          ADM.inviteEmail = email;
          ADM.msg = t('supInviteReady');
          retry('invites', function () { return BEITAK.listSupplierInvites(); });
          render();
        }).catch(function (e2) {
          var msg = String((e2 && (e2.message || e2.error_description || e2.details)) || e2 || '');
          ADM.err = /duplicate key/i.test(msg) ? t('supInviteDup') : (t('supInviteFail') + admErr(e2));
          retry('invites', function () { return BEITAK.listSupplierInvites(); });
        });
      });
    }

    /* كلمة سر المورد */
    var passForm = document.getElementById('supPassForm');
    if (passForm) {
      passForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var p1 = document.getElementById('supPass1').value;
        if (!p1 || p1.length < 6) { ADM.passErr = t('supPassShort'); ADM.passMsg = ''; render(); return; }
        ADM.passErr = ''; ADM.passMsg = '';
        BEITAK.setPassword(p1).then(function () {
          /* بقى له كلمة سر: مفيش لزمة نفضل نعرض البطاقة */
          try { sessionStorage.removeItem('bk:otp'); } catch (e3) {}
          ADM.passMsg = t('supPassOk'); render();
        }).catch(function (e2) {
          ADM.passErr = admErr(e2); render();
        });
      });
    }

    root.addEventListener('click', function (e) {
      var tabBtn = e.target.closest ? e.target.closest('[data-adm-tab]') : null;
      if (tabBtn) {
        ADM.tab = tabBtn.getAttribute('data-adm-tab');
        ADM.editId = null; ADM.msg = ''; ADM.err = '';
        /* الطلبات بتتقرا من جديد كل مرة تفتح التاب: طلب جديد مايستخباش */
        if (ADM.tab === 'orders') {
          DB.adminOrders = null;
          DB.failed.adminOrders = false;
          need('adminOrders', function () { return BEITAK.listOrders(); });
        }
        render();
        return;
      }
      var b = e.target.closest ? e.target.closest('[data-edit],[data-del]') : null;
      if (b) {
        if (b.hasAttribute('data-edit')) {
          ADM.editId = b.getAttribute('data-edit');
          ADM.msg = ''; ADM.err = '';
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (window.confirm(t('admConfirmDelete'))) {
          BEITAK.deleteProduct(b.getAttribute('data-del')).then(function () {
            DB.adminProducts = null;
            ADM.editId = null;
            ADM.msg = t('admSaved');
            render();
          }).catch(function (e3) {
            ADM.err = t('admSaveErr') + admErr(e3);
            render();
          });
        }
        return;
      }
      var id = e.target.id;
      if (id === 'admAdd') { ADM.editId = ''; ADM.msg = ''; ADM.err = ''; render(); }
      if (id === 'admImport') { ADM.imp = { on: true, step: 'idle', rows: null, headers: null, map: {}, plan: null, msg: '', err: '', done: null, busy: false }; ADM.editId = null; render(); }
      if (id === 'admCancel') { ADM.editId = null; render(); }
      if (id === 'admReload') { retry('adminProducts', function () { return BEITAK.listProductsAdmin(); }); ADM.editId = null; render(); }
      if (id === 'admReloadOrders') { DB.adminOrders = null; retry('adminOrders', function () { return BEITAK.listOrders(); }); render(); }
      if (id === 'admLogout') {
        BEITAK.signOut().then(function () {
          DB.me = null; DB.adminProducts = null; DB.adminOrders = null; ADM.editId = null; render();
        });
      }
    });

    root.addEventListener('change', function (e) {
      var sel = e.target;
      if (sel && sel.classList && sel.classList.contains('status-sel')) {
        var oid = sel.getAttribute('data-order');
        BEITAK.setOrderStatus(oid, sel.value).then(function () {
          sel.className = 'status-sel s-' + sel.value;
          ADM.msg = t('admSaved');
          render();
        }).catch(function (e4) {
          ADM.err = t('admSaveErr') + admErr(e4);
          render();
        });
      }
    });

    var form = document.getElementById('admForm');
    if (!form) return;

    var img = document.getElementById('a-img');
    var prev = document.getElementById('a-prev');
    if (img && prev) {
      img.addEventListener('input', function () {
        prev.src = imgSrc(imgList({ img: img.value })[0] || '');
      });
    }
    var fileInput = document.getElementById('a-file');
    var uploadBtn = document.getElementById('a-upload');
    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener('click', function () { fileInput.click(); });
      fileInput.addEventListener('change', function () {
        var f = fileInput.files && fileInput.files[0];
        if (!f) return;
        var msg = document.getElementById('a-uploadmsg');
        if (msg) msg.textContent = t('admUploading');
        var hint = document.getElementById('a-nameEn') ? document.getElementById('a-nameEn').value : '';
        BEITAK.uploadImage(f, slugify(hint || 'product')).then(function (url) {
          if (img) { img.value = url; img.dispatchEvent(new Event('input')); }
          if (msg) msg.textContent = '';
        }).catch(function (e5) {
          if (msg) msg.textContent = admErr(e5);
        });
      });
    }
    var nameAr = document.getElementById('a-nameAr');
    if (nameAr) nameAr.addEventListener('input', function () {
      var w = document.getElementById('f-nameAr');
      if (w && w.classList.contains('has-err')) w.classList.remove('has-err');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = readAdmForm(form);
      if (!p) return;
      ADM.saving = true;
      BEITAK.saveProduct(p, CATS).then(function () {
        ADM.saving = false;
        DB.adminProducts = null;
        ADM.editId = null;
        ADM.msg = t('admSaved');
        render();
      }).catch(function (e6) {
        ADM.saving = false;
        ADM.err = t('admSaveErr') + admErr(e6);
        render();
      });
    });
  }

  /* ---------------- السلة / الطلب / الحساب ---------------- */



  /* بحث في تبويب المنتجات: بيفلتر صفوف الجدول المرسومة، من غير أي طلب للسيرفر */
  function filterAdmRows(q) {
    var rows = document.querySelectorAll('.adm-table tbody tr[data-s]');
    var needle = normTxt(q);
    var shown = 0;
    for (var i = 0; i < rows.length; i++) {
      var hit = !needle || String(rows[i].getAttribute('data-s') || '').indexOf(needle) > -1;
      rows[i].hidden = !hit;
      if (hit) shown++;
    }
    var meta = document.getElementById('admSearchMeta');
    if (meta) { meta.hidden = !needle; meta.textContent = needle ? numL(shown) + ' ' + t('searchCount') : ''; }
  }
  var admSearchTimer = null;
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'admProdSearch') return;
    var v = e.target.value;
    window.clearTimeout(admSearchTimer);
    admSearchTimer = window.setTimeout(function () { filterAdmRows(v); }, 120);
  });

  BK.admin = { view: viewAdmin, init: initAdmin };
})(window.BK);
