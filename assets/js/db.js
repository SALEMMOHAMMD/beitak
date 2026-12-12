/* ==================================================================
   بيتك — طبقة البيانات (Supabase)
   كل التعامل مع قاعدة البيانات بيمر من هنا.

   السرعة: القراءة بس (المعرض) بتتم بـ fetch عادي من غير مكتبة Supabase،
   عشان مكتبة supabase.js (٢٢٠ كيلو) متتحمّلش غير لما حد يسجل دخول
   أو يفتح لوحة التحكم. باقي الموقع بيفتح من غيرها.
================================================================== */
window.BEITAK = (function () {
  'use strict';

  var cfg = window.BEITAK_CONFIG || {};
  var PLACEHOLDER = /PASTE-|YOUR-/i;
  /* رقم إصدار الملفات بيتقري من رابط app.js نفسه، عشان المكتبة وكود اللوحة
     ما يفضلوش محبوسين على نسخة قديمة في كاش المتصفح بعد أي تحديث */
  var APP_VER = (function () {
    var list = [].slice.call(document.scripts), el = null;
    for (var i = 0; i < list.length; i++) { if (/assets\/js\/app\.js/.test(list[i].src)) el = list[i]; }
    var m = el && el.src.match(/[?&]v=([^&]+)/);
    return m ? m[1] : '1';
  })();
  var LIB_SRC = 'assets/vendor/supabase.js?v=' + APP_VER;
  var _client = null;
  var _lib = null;

  function configured() {
    return !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) &&
      !PLACEHOLDER.test(cfg.SUPABASE_URL) &&
      !PLACEHOLDER.test(cfg.SUPABASE_ANON_KEY);
  }

  function libReady() { return typeof window.supabase !== 'undefined'; }

  /* تحميل مكتبة Supabase عند الحاجة بس */
  function ensureClient() {
    if (!configured()) return Promise.reject(new Error('not-configured'));
    if (_client) return Promise.resolve(_client);
    if (!_lib) {
      _lib = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = LIB_SRC;
        s.async = true;
        s.onload = function () {
          if (!libReady()) { rej(new Error('lib-missing')); return; }
          _client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
          res(_client);
        };
        s.onerror = function () { rej(new Error('lib-failed')); };
        document.head.appendChild(s);
      });
    }
    return _lib;
  }

  function client() { return _client; }

  /* قراءة عامة من الـ REST مباشرة، من غير المكتبة */
  function rest(path) {
    if (!configured()) return Promise.reject(new Error('not-configured'));
    return fetch(cfg.SUPABASE_URL + '/rest/v1/' + path, {
      headers: { apikey: cfg.SUPABASE_ANON_KEY, Accept: 'application/json' }
    }).then(function (r) {
      if (!r.ok) throw new Error('rest-' + r.status);
      return r.json();
    });
  }

  function withClient(fn) {
    return ensureClient().then(fn);
  }

  function unwrap(res) {
    if (res && res.error) throw res.error;
    return res ? res.data : null;
  }

  /* ---------------- تحويل الصفوف لشكل الموقع ---------------- */
  function mapProduct(r) {
    var c = r.categories || null;
    return {
      id: r.id,
      slug: r.slug || r.id,
      cat: c ? c.slug : (r.category_slug || ''),
      nameAr: r.name_ar || '',
      nameEn: r.name_en || '',
      shortAr: r.short_ar || '',
      shortEn: r.short_en || '',
      descAr: r.desc_ar || '',
      descEn: r.desc_en || '',
      price: r.price == null ? null : Number(r.price),
      code: r.code || '',
      stock: r.stock_qty == null ? null : Number(r.stock_qty),
      supplierId: r.supplier_id || null,
      stockAr: r.stock_note_ar || '',
      stockEn: r.stock_note_en || '',
      img: r.image_url || '',
      altAr: r.name_ar || '',
      altEn: r.name_en || '',
      specsAr: Array.isArray(r.specs_ar) ? r.specs_ar : [],
      specsEn: Array.isArray(r.specs_en) ? r.specs_en : [],
      featured: !!r.featured,
      sample: !!r.sample,
      active: r.active !== false,
      sort: r.sort || 0
    };
  }

  function mapCategory(r) {
    return {
      id: r.id,
      slug: r.slug,
      nameAr: r.name_ar,
      nameEn: r.name_en,
      subAr: r.sub_ar || '',
      subEn: r.sub_en || '',
      img: r.image || ''
    };
  }

  /* ---------------- المعرض ---------------- */
  var PROD_SELECT = '*,categories(slug,name_ar,name_en,sub_ar,sub_en,image)';

  function fetchCatalog() {
    return Promise.all([
      rest('categories?select=*&order=sort.asc'),
      rest('products?select=' + encodeURIComponent(PROD_SELECT) + '&active=eq.true&order=sort.asc,created_at.asc')
    ]).then(function (res) {
      var cats = res[0] || [];
      var prods = res[1] || [];
      return { categories: cats.map(mapCategory), products: prods.map(mapProduct) };
    });
  }

  /* ---------------- الحساب ---------------- */
  function signUp(email, password, fullName, phone) {
    return withClient(function (sb) {
      return sb.auth.signUp({
        email: email,
        password: password,
        options: {
          /* اللينك في الإيميل لازم يرجع على نفس الصفحة اللي فيها الموقع،
             مش على الدومين بس، وإلا العميل بيلاقي 404 بعد ما يأكد حسابه */
          emailRedirectTo: location.origin + location.pathname,
          data: { full_name: fullName || '', phone: phone || '' }
        }
      }).then(function (res) {
        if (res.error) throw res.error;
        return res.data;
      });
    });
  }

  function signIn(email, password) {
    return withClient(function (sb) {
      return sb.auth.signInWithPassword({ email: email, password: password }).then(function (res) {
        if (res.error) throw res.error;
        return res.data;
      });
    });
  }

  function signOut() {
    if (!_client) return Promise.resolve();
    return _client.auth.signOut();
  }

  function session() {
    if (!_client) return Promise.resolve(null);
    return _client.auth.getSession().then(function (res) {
      return res && res.data ? res.data.session : null;
    });
  }

  /* بيانات الحساب + الدور (role) */
  function profile() {
    return withClient(function (sb) {
      return sb.auth.getSession().then(function (res) {
        var s = res && res.data ? res.data.session : null;
        if (!s || !s.user) return null;
        return sb.from('profiles').select('id,full_name,phone,role').eq('id', s.user.id).maybeSingle()
          .then(function (p) {
            var row = p && p.data ? p.data : {};
            return {
              id: s.user.id,
              email: s.user.email,
              fullName: row.full_name || (s.user.user_metadata && s.user.user_metadata.full_name) || '',
              phone: row.phone || (s.user.user_metadata && s.user.user_metadata.phone) || '',
              role: row.role || 'customer'
            };
          });
      });
    });
  }

  function isStaff(role) { return role === 'owner' || role === 'supplier'; }

  /* ---------------- المنتجات (لوحة التحكم / المورد) ---------------- */
  function listProductsAdmin() {
    return withClient(function (sb) {
      return sb.from('products').select(PROD_SELECT)
        .order('sort', { ascending: true }).order('created_at', { ascending: true })
        .then(function (res) { return (unwrap(res) || []).map(mapProduct); });
    });
  }

  function listCategories() {
    return withClient(function (sb) {
      return sb.from('categories').select('*').order('sort', { ascending: true })
        .then(function (res) { return (unwrap(res) || []).map(mapCategory); });
    });
  }

  function categoryIdBySlug(slug, cats) {
    for (var i = 0; i < cats.length; i++) if (cats[i].slug === slug) return cats[i].id;
    return cats.length ? cats[0].id : null;
  }

  function rowFromProduct(p, cats) {
    return {
      category_id: categoryIdBySlug(p.cat, cats),
      slug: p.slug,
      code: p.code || null,
      name_ar: p.nameAr,
      name_en: p.nameEn || null,
      short_ar: p.shortAr || null,
      short_en: p.shortEn || null,
      desc_ar: p.descAr || null,
      desc_en: p.descEn || null,
      price: p.price == null || p.price === '' ? null : Number(p.price),
      stock_qty: p.stock == null ? 0 : Number(p.stock),
      supplier_id: p.supplierId || null,
      stock_note_ar: p.stockAr || null,
      stock_note_en: p.stockEn || null,
      image_url: p.img || null,
      specs_ar: p.specsAr || [],
      specs_en: p.specsEn || [],
      featured: !!p.featured,
      sample: !!p.sample,
      active: p.active !== false,
      sort: p.sort || 0
    };
  }

  function saveProduct(p, cats) {
    return withClient(function (sb) {
      var row = rowFromProduct(p, cats || []);
      var q = p.id
        ? sb.from('products').update(row).eq('id', p.id).select().single()
        : sb.from('products').insert(row).select().single();
      return q.then(function (res) { return mapProduct(unwrap(res)); });
    });
  }

  function deleteProduct(id) {
    return withClient(function (sb) {
      return sb.from('products').delete().eq('id', id).then(function (res) {
        if (res.error) throw res.error;
        return true;
      });
    });
  }

  function setActive(id, active) {
    return withClient(function (sb) {
      return sb.from('products').update({ active: !!active }).eq('id', id).then(function (res) {
        if (res.error) throw res.error;
        return true;
      });
    });
  }

  /* رفع صورة المنتج على Supabase Storage وإرجاع اللينك العام */
  function uploadImage(file, slugHint) {
    return withClient(function (sb) {
      var ext = (file.name || '').split('.').pop().toLowerCase();
      if (!/^(png|jpe?g|webp|avif)$/.test(ext)) ext = 'jpg';
      var base = String(slugHint || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'product';
      var path = base + '-' + Date.now() + '.' + ext;
      return sb.storage.from(cfg.bucket || 'product-images')
        .upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type })
        .then(function (res) {
          if (res.error) throw res.error;
          var pub = sb.storage.from(cfg.bucket || 'product-images').getPublicUrl(path);
          return pub && pub.data ? pub.data.publicUrl : '';
        });
    });
  }

  /* ---------------- الموردين ---------------- */
  /* المالك بيسجل إيميل المورد هنا، والترigger بيدي الحساب دور supplier أول ما يتعمل */
  function inviteSupplier(email, fullName) {
    return withClient(function (sb) {
      return sb.from('supplier_invites')
        .insert({ email: String(email).trim().toLowerCase(), full_name: fullName || null })
        .select().single()
        .then(function (res) { return unwrap(res); });
    });
  }

  function listSupplierInvites() {
    return withClient(function (sb) {
      return sb.from('supplier_invites').select('*').order('created_at', { ascending: false })
        .then(function (res) { return unwrap(res) || []; });
    });
  }

  /* إيميل الدعوة: Supabase بيبعت لينك دخول، والمورد بعدها بيحط كلمة السر بتاعته */
  function sendInviteEmail(email, redirectTo) {
    return withClient(function (sb) {
      return sb.auth.signInWithOtp({
        email: String(email).trim().toLowerCase(),
        options: { shouldCreateUser: true, emailRedirectTo: redirectTo || (location.origin + location.pathname) }
      }).then(function (res) {
        if (res.error) throw res.error;
        return true;
      });
    });
  }

  function setPassword(password) {
    return withClient(function (sb) {
      return sb.auth.updateUser({ password: password }).then(function (res) {
        if (res.error) throw res.error;
        return true;
      });
    });
  }

  /* ---------------- الطلبات ---------------- */
  /* طلب من غير حساب: بينادي دالة على السيرفر بالـ anon key مباشرة،
     من غير ما نحمّل مكتبة Supabase أصلاً */
  function placeGuestOrder(items, info) {
    if (!configured()) return Promise.reject(new Error('not-configured'));
    var payload = {
      p_name: info.name,
      p_phone: info.phone,
      p_governorate: info.city || null,
      p_address: info.address || null,
      p_notes: info.notes || null,
      p_items: items.map(function (it) {
        return {
          product_id: it.id || null,
          code: it.code || null,
          name_ar: it.nameAr || '',
          name_en: it.nameEn || '',
          unit_price: it.price == null ? 0 : Number(it.price),
          qty: it.qty
        };
      })
    };
    return fetch(cfg.SUPABASE_URL + '/rest/v1/rpc/place_guest_order', {
      method: 'POST',
      headers: {
        apikey: cfg.SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.text().then(function (t) {
        var data = null;
        try { data = JSON.parse(t); } catch (e) {}
        if (!r.ok) {
          var msg = (data && (data.message || data.hint || data.msg)) || ('rpc-' + r.status);
          throw new Error(msg);
        }
        /* الـ RPC بيرجع رأس الطلب بس، فبنحط القطع اللي بعتناها جوه الطلب
           ونحفظه على الجهاز عشان صفحة التأكيد تشتغل بعد التحديث كمان */
        if (data && data.id) {
          data.order_items = items.map(function (it) {
            var unit = it.price == null ? 0 : Number(it.price);
            return {
              name_ar: it.nameAr || '', name_en: it.nameEn || '', code: it.code || null,
              unit_price: unit, qty: it.qty, line_total: unit * it.qty
            };
          });
          guestOrderSave(data);
        }
        return data;
      });
    });
  }

  /* آخر طلبات الزائر على المتصفح: مفتاحها id الطلب (UUID مش قابل للتخمين) */
  var LS_GUEST = 'beitak:guestorders:v1';
  function guestOrderSave(o) {
    try {
      var m = {};
      try { m = JSON.parse(localStorage.getItem(LS_GUEST) || '{}') || {}; } catch (e) { m = {}; }
      m[o.id] = { t: Date.now(), order: o };
      var keys = Object.keys(m).sort(function (a, b) { return m[b].t - m[a].t; });
      keys.slice(6).forEach(function (k) { delete m[k]; });
      localStorage.setItem(LS_GUEST, JSON.stringify(m));
    } catch (e) {}
  }
  function guestOrderGet(id) {
    try {
      var m = JSON.parse(localStorage.getItem(LS_GUEST) || '{}') || {};
      return m[id] && m[id].order ? m[id].order : null;
    } catch (e) { return null; }
  }

  function placeOrder(items, info) {
    return withClient(function (sb) {
      var subtotal = 0;
      var rows = items.map(function (it) {
        var line = (it.price == null ? 0 : Number(it.price)) * it.qty;
        subtotal += line;
        return {
          product_id: it.id || null,
          code: it.code || null,
          name_ar: it.nameAr || '',
          name_en: it.nameEn || '',
          unit_price: it.price == null ? 0 : Number(it.price),
          qty: it.qty
        };
      });
      var shipping = Number(cfg.shippingFlat || 0);
      var head = {
        customer_name: info.name,
        phone: info.phone,
        governorate: info.city || null,
        address: info.address || null,
        notes: info.notes || null,
        status: 'new',
        subtotal: subtotal,
        shipping: shipping,
        total: subtotal + shipping
      };
      return sb.auth.getSession().then(function (res) {
        var s = res && res.data ? res.data.session : null;
        if (!s || !s.user) throw new Error('not-signed-in');
        head.user_id = s.user.id;
        return sb.from('orders').insert(head).select().single();
      }).then(function (res) {
        var order = unwrap(res);
        var withOrder = rows.map(function (r) { r.order_id = order.id; return r; });
        return sb.from('order_items').insert(withOrder).then(function (r2) {
          if (r2.error) throw r2.error;
          return order;
        });
      });
    });
  }

  function listOrders() {
    return withClient(function (sb) {
      return sb.from('orders').select('*, order_items(*)')
        .order('created_at', { ascending: false }).limit(200)
        .then(function (res) { return unwrap(res) || []; });
    });
  }

  function myOrders() {
    return withClient(function (sb) {
      return sb.from('orders').select('*, order_items(*)')
        .order('created_at', { ascending: false }).limit(50)
        .then(function (res) { return unwrap(res) || []; });
    });
  }

  function getOrder(id) {
    var cached = guestOrderGet(id);
    if (cached) return Promise.resolve(cached);
    return withClient(function (sb) {
      return sb.auth.getSession().then(function (res) {
        var s = res && res.data ? res.data.session : null;
        if (s && s.user) {
          return sb.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle()
            .then(function (r) { return unwrap(r); });
        }
        /* الزائر: بيقرا الطلب من دالة آمنة على السيرفر، فاللينك بيفتح من أي جهاز */
        return fetch(cfg.SUPABASE_URL + '/rest/v1/rpc/get_guest_order', {
          method: 'POST',
          headers: {
            apikey: cfg.SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({ p_id: id })
        }).then(function (r) {
          return r.text().then(function (t) {
            var d = null;
            try { d = JSON.parse(t); } catch (e) {}
            if (!r.ok) throw new Error((d && (d.message || d.hint)) || ('rpc-' + r.status));
            if (d && d.id) guestOrderSave(d);
            return d;
          });
        });
      });
    });
  }

  function setOrderStatus(id, status) {
    return withClient(function (sb) {
      return sb.from('orders').update({ status: status }).eq('id', id).then(function (res) {
        if (res.error) throw res.error;
        return true;
      });
    });
  }

  return {
    configured: configured,
    libReady: libReady,
    ensureClient: ensureClient,
    client: client,
    rest: rest,
    fetchCatalog: fetchCatalog,
    signUp: signUp, signIn: signIn, signOut: signOut,
    session: session, profile: profile, isStaff: isStaff,
    listProductsAdmin: listProductsAdmin, listCategories: listCategories,
    saveProduct: saveProduct, deleteProduct: deleteProduct, setActive: setActive,
    uploadImage: uploadImage,
    inviteSupplier: inviteSupplier, listSupplierInvites: listSupplierInvites,
    sendInviteEmail: sendInviteEmail, setPassword: setPassword,
    placeOrder: placeOrder, placeGuestOrder: placeGuestOrder, listOrders: listOrders, myOrders: myOrders,
    getOrder: getOrder, setOrderStatus: setOrderStatus,
    config: cfg
  };
})();
