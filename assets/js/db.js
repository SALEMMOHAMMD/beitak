/* ==================================================================
   بيتك — طبقة البيانات (Supabase)
   كل التعامل مع قاعدة البيانات بيمر من هنا، والباقي من الموقع
   بيتعامل مع مصفوفة منتجات عادية.
================================================================== */
window.BEITAK = (function () {
  'use strict';

  var cfg = window.BEITAK_CONFIG || {};
  var PLACEHOLDER = /PASTE-|YOUR-/i;
  var _client = null;

  function configured() {
    return !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) &&
      !PLACEHOLDER.test(cfg.SUPABASE_URL) &&
      !PLACEHOLDER.test(cfg.SUPABASE_ANON_KEY) &&
      typeof window.supabase !== 'undefined';
  }

  function client() {
    if (!configured()) return null;
    if (!_client) {
      _client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
    }
    return _client;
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
  function fetchCatalog() {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return Promise.all([
      sb.from('categories').select('*').order('sort', { ascending: true }),
      sb.from('products').select('*, categories(slug,name_ar,name_en,sub_ar,sub_en,image)')
        .eq('active', true).order('sort', { ascending: true }).order('created_at', { ascending: true })
    ]).then(function (res) {
      var cats = unwrap(res[0]) || [];
      var prods = unwrap(res[1]) || [];
      return { categories: cats.map(mapCategory), products: prods.map(mapProduct) };
    });
  }

  /* ---------------- الحساب ---------------- */
  function signUp(email, password, fullName, phone) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.auth.signUp({
      email: email,
      password: password,
      options: { data: { full_name: fullName || '', phone: phone || '' } }
    }).then(function (res) {
      if (res.error) throw res.error;
      return res.data;
    });
  }

  function signIn(email, password) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.auth.signInWithPassword({ email: email, password: password }).then(function (res) {
      if (res.error) throw res.error;
      return res.data;
    });
  }

  function signOut() {
    var sb = client();
    if (!sb) return Promise.resolve();
    return sb.auth.signOut();
  }

  function session() {
    var sb = client();
    if (!sb) return Promise.resolve(null);
    return sb.auth.getSession().then(function (res) {
      return res && res.data ? res.data.session : null;
    });
  }

  /* بيانات الحساب + الدور (role) */
  function profile() {
    var sb = client();
    if (!sb) return Promise.resolve(null);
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
  }

  function isStaff(role) { return role === 'owner' || role === 'supplier'; }

  /* ---------------- لوحة التحكم: المنتجات ---------------- */
  function listProductsAdmin() {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('products').select('*, categories(slug,name_ar,name_en,sub_ar,sub_en,image)')
      .order('sort', { ascending: true }).order('created_at', { ascending: true })
      .then(function (res) { return (unwrap(res) || []).map(mapProduct); });
  }

  function listCategories() {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('categories').select('*').order('sort', { ascending: true })
      .then(function (res) { return (unwrap(res) || []).map(mapCategory); });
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
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    var row = rowFromProduct(p, cats || []);
    var q = p.id
      ? sb.from('products').update(row).eq('id', p.id).select().single()
      : sb.from('products').insert(row).select().single();
    return q.then(function (res) { return mapProduct(unwrap(res)); });
  }

  function deleteProduct(id) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('products').delete().eq('id', id).then(function (res) {
      if (res.error) throw res.error;
      return true;
    });
  }

  function setActive(id, active) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('products').update({ active: !!active }).eq('id', id).then(function (res) {
      if (res.error) throw res.error;
      return true;
    });
  }

  /* رفع صورة المنتج على Supabase Storage وإرجاع اللينك العام */
  function uploadImage(file, slugHint) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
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
  }

  /* ---------------- الطلبات ---------------- */
  function placeOrder(items, info) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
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
    return session().then(function (s) {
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
  }

  function listOrders() {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('orders').select('*, order_items(*)')
      .order('created_at', { ascending: false }).limit(200)
      .then(function (res) { return unwrap(res) || []; });
  }

  function myOrders() {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('orders').select('*, order_items(*)')
      .order('created_at', { ascending: false }).limit(50)
      .then(function (res) { return unwrap(res) || []; });
  }

  function getOrder(id) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle()
      .then(function (res) { return unwrap(res); });
  }

  function setOrderStatus(id, status) {
    var sb = client();
    if (!sb) return Promise.reject(new Error('not-configured'));
    return sb.from('orders').update({ status: status }).eq('id', id).then(function (res) {
      if (res.error) throw res.error;
      return true;
    });
  }

  return {
    configured: configured,
    client: client,
    fetchCatalog: fetchCatalog,
    signUp: signUp, signIn: signIn, signOut: signOut,
    session: session, profile: profile, isStaff: isStaff,
    listProductsAdmin: listProductsAdmin, listCategories: listCategories,
    saveProduct: saveProduct, deleteProduct: deleteProduct, setActive: setActive,
    uploadImage: uploadImage,
    placeOrder: placeOrder, listOrders: listOrders, myOrders: myOrders,
    getOrder: getOrder, setOrderStatus: setOrderStatus,
    config: cfg
  };
})();
