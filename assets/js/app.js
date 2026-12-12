/* ==================================================================
   بيتك — أدوات صحية / Beitak — sanitary ware
   موقع ثابت: HTML + CSS + JS من غير أي مكتبات.
   البيانات في assets/js/data.js — النصوص في القاموس تحت.
   عربي وإنجليزي، والمتصفح بيفتكر اللغة اللي اختارها الزائر.
================================================================== */
(function () {
  'use strict';

  var IMG = 'assets/img/';
  var LS_LANG = 'beitak:lang';
  var LS_PROD = 'beitak:products:v1';
  var LS_ADMIN = 'beitak:admin:open';

  var app = document.getElementById('app');
  var APP_VER = (function () {
    var list = [].slice.call(document.scripts), el = null;
    for (var i = 0; i < list.length; i++) { if (/assets\/js\/app\.js/.test(list[i].src)) el = list[i]; }
    var m = el && el.src.match(/[?&]v=([^&]+)/);
    return m ? m[1] : '1';
  })();
  /* اللمسة نفسها لينك جوه كارت لينك: بنمسك الضغطة قبل ما الكارت يتنقل */
  app.addEventListener('click', function (e) {
    var sw = e.target && e.target.closest ? e.target.closest('.sw[data-slug]') : null;
    if (!sw) return;
    e.preventDefault();
    e.stopPropagation();
    location.hash = '#/p/' + sw.getAttribute('data-slug');
  }, true);
  var head = document.getElementById('siteHead');
  var sheet = document.getElementById('sheet');

  var LANG = 'ar';
  try { if (localStorage.getItem(LS_LANG) === 'en') LANG = 'en'; } catch (e) {}

  /* المنتجات: النسخة المنشورة، أو اللي متعدلت من لوحة التحكم على المتصفح ده */
  var ITEMS = loadProducts();
  var CATS = CATEGORIES.slice();

  function loadProducts() {
    try {
      var raw = localStorage.getItem(LS_PROD);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch (e) {}
    return PRODUCTS.slice();
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pick(ar, en) { return LANG === 'en' ? (en || ar || '') : (ar || en || ''); }
  function waLink(text) {
    return 'https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent(text);
  }
  function money(n) { return Number(n).toLocaleString('en-US'); }
  /* لينك الطلب الكامل — الزائر يحتفظ به ويرجع للطلب من أي جهاز */
  function orderUrl(id) {
    var base = location.origin + location.pathname.replace(/index\.html$/, '');
    return base + '#/order/' + id;
  }
  function num(n) {
    n = Number(n);
    return LANG === 'en' ? String(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  /* أرقام لاتينية للوحة التحكم: ٥ و ٠ بيتلخبطوا في الجداول */
  function numL(n) {
    n = Number(n);
    return isNaN(n) ? '—' : String(n);
  }
  function pieces(n) {
    n = Number(n);
    if (LANG === 'en') return num(n) + (n === 1 ? ' piece' : ' pieces');
    if (n === 1) return 'قطعة واحدة';
    if (n === 2) return 'قطعتين';
    if (n >= 3 && n <= 10) return num(n) + ' قطع';
    return num(n) + ' قطعة';
  }
  /* المخزون: null معناها مش متحدد، فبنعتبرها متوفرة */
  function inStock(p) { return p.stock == null || Number(p.stock) > 0; }

  function cat(slug) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i];
    return null;
  }
  function catName(slug) { var c = cat(slug); return c ? pick(c.nameAr, c.nameEn) : ''; }
  function prod(slug) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].slug === slug) return ITEMS[i];
    return null;
  }
  function inCat(slug) {
    return ITEMS.filter(function (p) { return p.cat === slug; });
  }
  function pName(p) { return pick(p.nameAr, p.nameEn); }
  /* بحث عربي مرن: بيشيل التشكيل والتطويل وبيوحّد الألف والهمزة والتاء المربوطة والياء */
  function normTxt(v) {
    return String(v == null ? '' : v)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A')
      .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* نص البحث للصنف: الاسم بالعربي والإنجليزي + الكود، بالحروف المطبوعة */
  function searchBlob(p) {
    var code = String(p.code == null ? '' : p.code);
    return normTxt([p.nameAr, p.nameEn, code, code.replace(/\s+/g, '')].join(' '));
  }
  function imgList(p) {
    return String(p.img || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }
  /* مسار الصورة: بيقبل لينك https أو مسار جوة الموقع أو اسم ملف جوة assets/img،
     وبيرفض أي حاجة فيها علامات تنصيص أو أقواس أو مسافة (حماية من حقن HTML) */
  function safeUrl(s) {
    s = String(s == null ? '' : s).trim();
    if (!s || /["'<>`\s\\]/.test(s)) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^(assets\/|\/)/.test(s)) return s;
    if (/^[\w\-.%]+\.(webp|jpe?g|png|avif|svg|gif)$/i.test(s)) return IMG + s;
    return '';
  }
  function imgSrc(file) {
    return safeUrl(file) || (IMG + 'hero.webp');
  }
  function imgAttr(file) {
    return esc(imgSrc(file));
  }

  /* srcset: نسخة 400 و700 بكسل بدل ملف 900 — الموبايل بينزل اللي محتاجه بس */
  function imgSet(file, sizes) {
    var src = imgSrc(file);
    var m = /^assets\/img\/([\w\-.%]+)\.webp$/i.exec(src);
    if (!m) return '';
    return ' srcset="' + esc('assets/img/w400/' + m[1] + '.webp 400w, assets/img/w700/' + m[1] + '.webp 700w') +
      '" sizes="' + esc(sizes || '(max-width:520px) 45vw, 220px') + '"';
  }
  function specsOf(p) { return (LANG === 'en' ? p.specsEn : p.specsAr) || p.specsAr || []; }


  /* ---------------- السلة (بتتخزن على المتصفح) ---------------- */
  var LS_CART = 'beitak:cart';

  function cartGet() {
    try {
      var a = JSON.parse(localStorage.getItem(LS_CART) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function cartSet(a) {
    try { localStorage.setItem(LS_CART, JSON.stringify(a)); } catch (e) {}
    updateCartBadge();
  }
  function cartAdd(slug, qty) {
    var a = cartGet(), row = null;
    for (var i = 0; i < a.length; i++) if (a[i].slug === slug) row = a[i];
    if (row) row.qty = Math.max(1, (row.qty || 1) + (qty || 1));
    else a.push({ slug: slug, qty: qty || 1 });
    cartSet(a);
  }
  function cartQty(slug, qty) {
    var a = cartGet();
    for (var i = 0; i < a.length; i++) if (a[i].slug === slug) a[i].qty = Math.max(1, qty);
    cartSet(a);
  }
  function cartDrop(slug) {
    cartSet(cartGet().filter(function (x) { return x.slug !== slug; }));
  }
  function cartLines() {
    return cartGet().map(function (x) {
      var p = prod(x.slug);
      return p ? { p: p, qty: Math.max(1, x.qty || 1) } : null;
    }).filter(Boolean);
  }
  function cartCount() {
    return cartGet().reduce(function (n, x) { return n + (x.qty || 0); }, 0);
  }
  function hasOutOfStock() {
    return cartLines().some(function (it) { return !inStock(it.p); });
  }
  function cartSum() {
    return cartLines().reduce(function (s, it) {
      return s + (it.p.price == null ? 0 : Number(it.p.price)) * it.qty;
    }, 0);
  }
  function updateCartBadge() {
    var el = document.getElementById('cartCount');
    if (!el) return;
    var n = cartCount();
    el.textContent = n ? num(n) : '';
    el.hidden = !n;
  }

  /* ---------------- قاموس النصوص ---------------- */
  var T = {
    skip: ['تخطّى إلى المحتوى', 'Skip to content'],
    menu: ['القائمة', 'Menu'],
    navAll: ['كل المنتجات', 'All products'],
    navShipping: ['الشحن والدفع', 'Shipping & payment'],
    waBtn: ['واتساب', 'WhatsApp'],
    waAria: ['اطلب عرض سعر على واتساب', 'Ask for a quote on WhatsApp'],
    sheetCats: ['أقسام المعرض', 'Shop by category'],
    close: ['إغلاق', 'Close'],
    quoteBtn: ['اطلب عرض سعر', 'Request a quote'],
    langSwitch: ['English', 'العربية'],
    langSwitchAria: ['اعرض الموقع بالإنجليزي', 'Show the site in Arabic'],
    footCatsH: ['الأقسام', 'Categories'],
    footContactH: ['تواصل', 'Contact'],
    footNote1: ['الأسعار والتوفر بيتأكدوا على رقمك قبل الشحن.', 'Prices and availability are confirmed on your number before we ship.'],
    footNote2: ['الصور توضيحية لحد ما صور كتالوج ألفا توصل. الأكواد والأسعار المعروضة منشورة من موزع معتمد، والسعر النهائي بنأكده معاك قبل الشحن.',
      'Images are illustrative until ALFA catalogue photos arrive. The codes and prices shown are published by an authorised dealer; we confirm the final price on your number.'],
    footAdmin: ['لوحة التحكم', 'Admin'],
    noscript: ['الموقع محتاج JavaScript. كلمنا على واتساب 01094725433.', 'This site needs JavaScript. Reach us on WhatsApp 01094725433.'],

    heroEyebrow: ['توصيل لكل المحافظات', 'Delivered across Egypt'],
    heroH1: ['بيتك يبدأ من التفاصيل', 'Your home begins with the details'],
    heroP: ['سماعات دش، مخارج دفن، صفايات شاور، إكسسوارات، ومرايات بإضاءة. قطع صغيرة بتتشحن لكل المحافظات، والسعر والتوفر بنأكدهم معاك على رقمك قبل الشحن.',
      'Shower sets, concealed outlets, linear drains, accessories and backlit mirrors. Small pieces we ship to every governorate. Price and stock are confirmed with you on your number before we ship.'],
    ctaBrowse: ['اتفرج على المنتجات', 'Browse the products'],
    heroBadge: ['بنشحن لكل المحافظات', 'We ship to every governorate'],

    secCatsEyebrow: ['الأقسام', 'Categories'],
    secCatsH2: ['ابدأ من القسم', 'Start with a category'],
    allProducts: ['كل المنتجات', 'All products'],
    secFeatEyebrow: ['مختار لك', 'Picked for you'],
    secFeatH2: ['أكتر قطع بيتسأل عليها', 'The pieces people ask for most'],
    featSubOne: ['من الأقسام كلها', 'across all categories'],
    seeAll: ['شوف الكل', 'See all'],

    strip1T: ['شحن لكل المحافظات', 'Shipping across Egypt'],
    strip1S: ['كل القطع صغيرة وبتتشحن في كرتونة', 'Every piece is small and ships in a box'],
    strip2T: ['تأكيد قبل الشحن', 'Confirmed before shipping'],
    strip2S: ['السعر والتوفر بنأكدهم على رقمك', 'We confirm price and availability on your number'],
    strip3T: ['دفع عند الاستلام', 'Cash on delivery'],
    strip3S: ['تدفع لما الطلب يوصلك', 'You pay when it arrives'],

    secHowEyebrow: ['الطلب', 'Ordering'],
    secHowH2: ['بتشتري إزاي؟', 'How to buy'],
    step1T: ['تختار القطعة', 'Pick your piece'],
    step1S: ['اتفرج على الأقسام وافتح صفحة المنتج، وشوف السعر والمواصفات.', 'Browse the categories and open a product page to see the price and specs.'],
    step2T: ['التأكيد على رقمك', 'Confirmed on your number'],
    step2S: ['تبعتلنا القطعة، وبنأكد لك السعر والتوفر وميعاد الشحن.', 'Send us the piece and we confirm the price, availability and shipping date.'],
    step3T: ['الطلب يوصلك', 'It arrives'],
    step3S: ['بنشحن لكل المحافظات، وتدفع عند الاستلام.', 'We ship to every governorate, and you pay on delivery.'],

    bandEyebrow: ['تجهيز حمام كامل؟', 'Fitting out a whole bathroom?'],
    bandH2: ['ابعت المقاسات أو صورة المكان، ونجهز لك عرض سعر واحد', 'Send the measurements or a photo of the space, and we will put together one quote'],
    bandP: ['بنرشح لك القطع المناسبة من الأقسام كلها، بسعر إجمالي واحد، والتوصيل بيتحسب معاه.', 'We pick the right pieces across every category, at one total price, with delivery worked out too.'],

    secShipEyebrow: ['الشحن والدفع', 'Shipping & payment'],
    secShipH2: ['بنشحن لكل المحافظات', 'We ship to every governorate'],
    details: ['التفاصيل', 'Details'],
    shipRow1: ['شحن لكل محافظات مصر', 'Shipping to every governorate in Egypt'],
    shipRow2a: ['بيوصل عادة في ', 'Usually arrives in '],
    shipRow3: ['الدفع عند الاستلام', 'Cash on delivery'],
    shipRow4: ['بنأكد السعر والميعاد على رقمك قبل الشحن', 'We confirm the price and date on your number before shipping'],

    home: ['الرئيسية', 'Home'],
    shop: ['المعرض', 'Shop'],
    categoryWord: ['قسم', 'Category'],
    ofCats: ['قسم', 'categories'],

    illustrative: ['صورة نموذجية', 'Illustrative image'],
    priceRef: ['سعر مرجعي', 'Reference price'],
    priceAsk: ['السعر على واتساب', 'Price on WhatsApp'],
    currency: ['جنيه', 'EGP'],
    orderWa: ['اطلب على واتساب', 'Order on WhatsApp'],
    specsTitle: ['المواصفات', 'Specifications'],
    stockLabel: ['المخزون', 'Stock'],
    chipSample: ['نموذج', 'Draft'],
    noteReal: ['الكود والمواصفات منشورين من موزع معتمد لألفا، والسعر المعروض سعر مرجعي للسوق — بنأكد السعر النهائي والميعاد على رقمك قبل الشحن. الصور توضيحية لحد ما صور الكتالوج توصل.',
      'The code and specs are published by an authorised ALFA dealer and the price shown is a market reference. We confirm the final price and date on your number before shipping. Images are illustrative until catalogue photos arrive.'],
    noteSample: ['المراية دي من المورد ولسه من غير كود ولا سعر — بنأكدهم معاك على رقمك. الصور توضيحية.',
      'This mirror comes from the supplier and has no code or price yet, so we confirm both with you on your number. Images are illustrative.'],
    relatedEyebrow: ['من نفس القسم', 'From the same category'],
    relatedH2: ['قطع تانية', 'More pieces'],
    seeCat: ['شوف القسم', 'See the category'],

    quoteEyebrow: ['عرض سعر', 'Quote'],
    quoteH1: ['قول لنا محتاج إيه', 'Tell us what you need'],
    quoteP: ['قطعة واحدة أو تجهيز حمام كامل. بنرد عليك بالسعر والتوفر وميعاد الشحن على رقمك.', 'One piece or a whole bathroom. We come back with the price, availability and shipping date on your number.'],
    fName: ['الاسم', 'Name'],
    phName: ['اسمك', 'Your name'],
    fPhone: ['رقم الموبايل', 'Mobile number'],
    fCity: ['المحافظة', 'Governorate'],
    phCity: ['مثال: المنوفية', 'e.g. Menoufia'],
    optional: ['(اختياري)', '(optional)'],
    fNeed: ['اللي محتاجه', 'What you need'],
    phNeed: ['مثال: سماعة دش + صفاية ٤٠ سم لحمام ٢×٢ متر', 'e.g. a shower set plus a 40 cm drain for a 2×2 m bathroom'],
    fNotes: ['ملاحظات', 'Notes'],
    phNotes: ['مقاسات، دور، أو أي تفاصيل', 'Measurements, floor, anything else'],
    errName: ['اكتب اسمك', 'Enter your name'],
    errPhone: ['رقم الموبايل مش مظبوط', 'That number does not look right'],
    errNeed: ['اكتب محتاج إيه', 'Tell us what you need'],
    previewH: ['الرسالة اللي هتتبعت', 'Message that will be sent'],
    sendWa: ['ابعت الطلب على واتساب', 'Send the request on WhatsApp'],
    formHint: ['الرسالة بتتفتح في واتساب، وانت اللي بتبعت. مش بنسجل أي بيانات على الموقع.', 'The message opens in WhatsApp and you send it yourself. Nothing is stored on this site.'],

    shipH1: ['بنشحن لكل المحافظات', 'We ship to every governorate'],
    shipP: ['كل قطع المعرض صغيرة وبتتشحن في كرتونة، فمفيش قطعة محتاجة نقل خاص أو تركيب من عندنا.', 'Every piece here is small and ships in a box, so nothing needs special transport or fitting from us.'],
    shipWhenH: ['ميعاد الوصول', 'When it arrives'],
    shipWhenP1: ['الطلب بيوصل عادة في ', 'Orders usually arrive in '],
    shipWhenP2: [' من تأكيده. الميعاد بيتأكد معاك على رقمك قبل الشحن، وبيختلف حسب المحافظة.', ' of confirmation. We confirm the date on your number before shipping, and it varies by governorate.'],
    shipPayH: ['الدفع', 'Payment'],
    shipPayP: ['الدفع عند الاستلام. بتدفع لما الطلب يوصلك، وبعد ما تتأكد إنه هو اللي طلبته.', 'Cash on delivery. You pay when it reaches you, after you have checked it is what you asked for.'],
    shipConfH: ['التأكيد قبل الشحن', 'Before we ship'],
    shipConf1: ['بنأكد السعر النهائي والتوفر على رقمك قبل ما نجهز الطلب.', 'We confirm the final price and availability on your number before we pack the order.'],
    shipConf2: ['لو القطعة مش متوفرة عند المورد، بنقول لك على طول وبنرشح بديل.', 'If the piece is out of stock at the supplier we tell you straight away and suggest an alternative.'],
    shipConf3: ['لو محتاج أكتر من قطعة، ابعتهم كلهم في رسالة واحدة ونعملك عرض سعر واحد.', 'Need more than one piece? Send them all in one message and we will quote them together.'],
    shipFullH: ['تجهيز حمام كامل', 'A whole bathroom'],
    shipFullP: ['ابعت المقاسات أو صورة المكان، ونجهز لك لستة القطع المناسبة بسعر إجمالي واحد.', 'Send the measurements or a photo of the space and we will put together a list of the right pieces at one total price.'],

    nfH: ['الصفحة مش موجودة', 'Page not found'],
    nfP: ['يمكن اللينك قديم أو فيه غلطة.', 'The link may be old, or it may have a typo.'],
    nfBtn: ['رجوع للرئيسية', 'Back to home'],

    admTitle: ['لوحة التحكم', 'Admin'],
    admSignIn: ['تسجيل الدخول', 'Sign in'],
    admPass: ['كلمة السر', 'Passcode'],
    admWrong: ['كلمة السر غلط', 'Wrong passcode'],
    admEnter: ['دخول', 'Enter'],
    admPassHint: ['كلمة السر محفوظة في ملف البيانات (adminPass). القفل ده على المتصفح بس، مش حماية حقيقية لموقع ثابت.', 'The passcode lives in the data file (adminPass). This lock is local to the browser, not real security for a static site.'],
    admLocalNote: ['التعديلات بتتحفظ على المتصفح ده بس. عشان تظهر لكل الناس، اعمل تصدير للملف واستبدل assets/js/data.js وارفعه على GitHub.', 'Edits are saved in this browser only. To show them to everyone, export the file, replace assets/js/data.js and push it to GitHub.'],
    admDirty: ['في تعديلات محلية لسه مش منشورة', 'Local changes are not published yet'],
    admClean: ['المعرض شغال على النسخة المنشورة', 'The shop is showing the published data'],
    admAdd: ['+ منتج جديد', '+ New product'],
    admExport: ['تصدير data.js', 'Export data.js'],
    admImport: ['استيراد data.js', 'Import data.js'],
    admReset: ['رجوع للنسخة المنشورة', 'Revert to published'],
    admLogout: ['خروج', 'Sign out'],
    admResetAsk: ['هيتمسح كل التعديلات المحلية وترجع للنسخة المنشورة. تمام؟', 'This clears every local edit and goes back to the published data. Sure?'],
    admDeleteAsk: ['تحذف المنتج ده؟', 'Delete this product?'],
    admEdit: ['تعديل', 'Edit'],
    admDelete: ['حذف', 'Delete'],
    admSave: ['حفظ', 'Save'],
    admCancel: ['إلغاء', 'Cancel'],
    admProduct: ['المنتج', 'Product'],
    admCode: ['الكود', 'Code'],
    admPrice: ['السعر', 'Price'],
    admCat: ['القسم', 'Category'],
    admStock: ['المخزون', 'Stock'],
    admStockQty: ['الكمية المتاحة', 'Stock quantity'],
    admStockHint: ['٠ معناه إن المنتج ظاهر ومكتوب عليه "تم انتهاء الكمية" ومينفعش يتضاف للسلة.', '0 keeps the product visible with "Out of stock" and blocks add-to-cart.'],
    admStockMinus: ['قلل الكمية', 'Decrease stock'],
    admStockPlus: ['زود الكمية', 'Increase stock'],
    admStockSaved: ['المخزون اتحدث.', 'Stock updated.'],
    supInviteReady: ['الدعوة اتسجلت. ابعت اللينك للمورد على واتساب.', 'Invite saved. Send the link to the supplier on WhatsApp.'],
    supLinkH: ['لينك دعوة المورد', 'Supplier invite link'],
    supLinkP: ['ابعت اللينك ده للمورد على واتساب. لما يفتحه ويكمل حساب بنفس الإيميل، حسابه بيبقى مورد على طول.', 'Send this link to the supplier on WhatsApp. When they open it and finish signing up with that email, their account becomes a supplier automatically.'],
    supCopy: ['انسخ اللينك', 'Copy link'],
    supLinkWa: ['لينك دخولك كمورد على بيتك:', 'Your Beitak supplier link:'],
    supLinkWaBtn: ['ابعت الدعوة على واتساب', 'Send the invite on WhatsApp'],
    impOpen: ['استيراد ملف منتجات', 'Import a product file'],
    impTitle: ['استيراد منتجات من ملف', 'Import products from a file'],
    impHint: ['Excel (.xlsx) أو CSV. اختار الملف، راجع الأعمدة والمعاينة، وبعدين اضغط استيراد. مفيش حاجة بتتكتب قبل الضغط.', 'Excel (.xlsx) or CSV. Pick the file, check the columns and the preview, then press import. Nothing is written before that.'],
    impClose: ['إغلاق', 'Close'],
    impNone: ['— مش موجود —', '— not in the file —'],
    impNew: ['منتج جديد', 'new'],
    impUpd: ['تحديث موجود', 'updates'],
    impBad: ['مرفوض', 'rejected'],
    impWarnCat: ['صفوف قسمها مش موجود في الموقع، هتتضاف من غير قسم:', 'Rows with a category that does not exist yet (they will be imported without one):'],
    impPreviewH: ['معاينة', 'Preview'],
    impRejH: ['الصفوف المرفوضة', 'Rejected rows'],
    impLine: ['صف', 'Row'],
    impWhy: ['السبب', 'Reason'],
    impCommit: ['استورد', 'Import'],
    impWorking: ['بيكتب…', 'Saving…'],
    impReset: ['ملف تاني', 'Another file'],
    impDone: ['تم. جديد / تحديث:', 'Done. New / updated:'],
    impPdf: ['الملف ده PDF. مش بقدر أقرا PDF كجدول — ابعتلي Excel أو CSV وأنا أدخّل كل المنتجات مرة واحدة.', 'That file is a PDF. I cannot read a PDF as a table: send Excel or CSV and I will load every product in one pass.'],
    impEmpty: ['الملف فاضي أو مفيش فيه صفوف.', 'The file is empty or has no rows.'],
    impReading: ['بيقرا الملف…', 'Reading the file…'],
    impRows: ['صفوف في الملف:', 'Rows in the file:'],
    impParseFail: ['مش قادر أقرا الملف:', 'Could not read the file:'],
    impRowFail: ['صف فشل:', 'Row failed:'],
    supInviteDup: ['الإيميل ده متسجل بالفعل في قايمة الموردين. اللينك بتاعه في الجدول تحت.', 'That email is already on the supplier list. Its link is in the table below.'],
    admFeatured: ['مميز', 'Featured'],
    admEmpty: ['مفيش منتجات. ابدأ بإضافة منتج.', 'No products yet. Add one to start.'],
    admNewTitle: ['منتج جديد', 'New product'],
    admEditTitle: ['تعديل منتج', 'Edit product'],
    admNameAr: ['الاسم بالعربي', 'Name (Arabic)'],
    admNameEn: ['الاسم بالإنجليزي', 'Name (English)'],
    admShortAr: ['سطر قصير بالعربي', 'Short line (Arabic)'],
    admShortEn: ['سطر قصير بالإنجليزي', 'Short line (English)'],
    admDescAr: ['الوصف بالعربي', 'Description (Arabic)'],
    admDescEn: ['الوصف بالإنجليزي', 'Description (English)'],
    admImg: ['مسار الصورة', 'Image path'],
    admImgHint: ['اسم الملف جوة assets/img، أو مسار كامل، أو أكتر من صورة بينهم فاصلة.', 'A file name inside assets/img, a full path, or several images separated by commas.'],
    admSpecsAr: ['المواصفات بالعربي', 'Specs (Arabic)'],
    admSpecsEn: ['المواصفات بالإنجليزي', 'Specs (English)'],
    admSpecsHint: ['سطر لكل مواصفة بصيغة: الاسم: القيمة', 'One per line as Label: Value'],
    admSlug: ['الرابط (slug)', 'Slug'],
    admSlugHint: ['بالإنجليزي، من غير مسافات. بيتولد لوحده لو سيبته فاضي.', 'Lowercase, no spaces. Generated when left empty.'],
    admSample: ['بيانات لسه من المورد (بيظهر عليها "نموذج")', 'Supplier data not confirmed (shows a "Draft" tag)'],
    admPriceHint: ['سيبها فاضية لو السعر لسه مش معروف — بتظهر "السعر على واتساب".', 'Leave empty when the price is unknown; the card then reads "Price on WhatsApp".'],
    admNeedName: ['اكتب الاسم بالعربي على الأقل', 'Enter at least the Arabic name'],
    admSaved: ['اتحفظ', 'Saved'],
    admPublishH: ['إزاي تنزّل التعديلات على الموقع', 'How to publish your changes'],
    admPub1: ['دوس "تصدير data.js" — الملف اللي بيتنزل هو نفسه اللي الموقع بيقراه.', 'Press "Export data.js". The file you get is the exact file the site reads.'],
    admPub2: ['استبدل بيه assets/js/data.js جوة مجلد الموقع.', 'Replace assets/js/data.js in the site folder with it.'],
    admPub3: ['من الطرفية: git add -A ثم git commit -m "تحديث المنتجات" ثم git push.', 'In the terminal: git add -A, then git commit -m "update products", then git push.'],
    admPub4: ['GitHub Pages بيحدّث الموقع في خلال دقيقة تقريبًا. اعمل تحديث للصفحة.', 'GitHub Pages updates within about a minute. Reload the page.'],
    admExportNote: ['التصدير بينزّل الملف بنفس صيغة data.js المنشورة، فتقدر تستورده تاني في أي وقت.', 'Export downloads the file in the same shape as the published data.js, so you can import it again any time.'],
    admImportOk: ['تم استيراد ', 'Imported '],
    admImportErr: ['الملف مش مقروء. استخدم ملف data.js اللي طالع من "تصدير".', 'Could not read that file. Use a data.js exported from here.'],
    admImportedRest: [' منتج.', ' products.'],
    admStats: ['منتج في المعرض', 'products in the shop'],
    admHidden: ['المعرض مش هيظهر على الموقع لحد ما تسجل دخول من #/admin', 'The shop is not shown on the site until you sign in at #/admin'],
    admBack: ['رجوع للموقع', 'Back to the site'],
    admPriceEmpty: ['على واتساب', 'On WhatsApp']
  };

  function t(k) { var v = T[k]; return v ? pick(v[0], v[1]) : k; }

  /* ---------------- رسايل واتساب ---------------- */
  var MSG = {
    generic: function () {
      return LANG === 'en'
        ? 'Hello ' + STORE.nameEn + ', I have a question about the products on your site.'
        : 'مرحبًا ' + STORE.nameAr + '، عايز أستفسر عن منتجات الموقع.';
    },
    order: function (p) {
      var name = LANG === 'en' ? STORE.nameEn : STORE.nameAr;
      if (LANG === 'en') {
        return 'Hello ' + name + ', I would like to order from the site:\n' +
          pName(p) + '\n' +
          (p.price ? 'Listed price: ' + money(p.price) + ' EGP\n' : 'Price: please tell me\n') +
          'Category: ' + catName(p.cat) +
          (p.code ? '\nCode: ' + p.code : '');
      }
      return 'مرحبًا ' + name + '، عايز أطلب من الموقع:\n' +
        pName(p) + '\n' +
        (p.price ? 'السعر المعروض: ' + money(p.price) + ' جنيه\n' : 'السعر: عايز أعرف السعر\n') +
        'القسم: ' + catName(p.cat) +
        (p.code ? '\nالكود: ' + p.code : '');
    },
    orderLink: function (o) {
      var name = LANG === 'en' ? STORE.nameEn : STORE.nameAr;
      var link = orderUrl(o.id);
      if (LANG === 'en') {
        return 'Hello ' + name + ', order #' + (o.order_no || '') + ':\n' + link;
      }
      return 'مرحبًا ' + name + '، ده لينك طلبي رقم ' + (o.order_no || '') + ':\n' + link;
    },
    cardAsk: function (p) {      var name = LANG === 'en' ? STORE.nameEn : STORE.nameAr;
      if (LANG === 'en') {
        return 'Hello ' + name + ', I want to ask about this product from the site:\n' + pName(p) +
          (p.code ? '\nCode: ' + p.code : '');
      }
      return 'مرحبًا ' + name + '، عايز أسأل عن المنتج ده من الموقع:\n' + pName(p) +
        (p.code ? '\nالكود: ' + p.code : '');
    },
    quote: function (f) {
      var name = LANG === 'en' ? STORE.nameEn : STORE.nameAr;
      if (LANG === 'en') {
        return 'Hello ' + name + ', I would like a quote:\n' +
          'Name: ' + f.name + '\n' +
          'Mobile: ' + f.phone + '\n' +
          (f.city ? 'Governorate: ' + f.city + '\n' : '') +
          'What I need: ' + f.need +
          (f.notes ? '\nNotes: ' + f.notes : '');
      }
      return 'مرحبًا ' + name + '، عايز عرض سعر:\n' +
        'الاسم: ' + f.name + '\n' +
        'الموبايل: ' + f.phone + '\n' +
        (f.city ? 'المحافظة: ' + f.city + '\n' : '') +
        'اللي محتاجه: ' + f.need +
        (f.notes ? '\nملاحظات: ' + f.notes : '');
    }
  };

  /* ---------------- أيقونات ---------------- */
  var ICO = {
    truck: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h9v9H3z"/><path d="M12 10h4.5l3 3.2V16H12z"/><circle cx="6.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 7"/></svg>',
    cash: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.42 1.27 4.86L2 22l5.32-1.32a9.9 9.9 0 0 0 4.72 1.2h.01c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.35-.54.05-1.04.24-3.5-.73-2.96-1.17-4.82-4.24-4.97-4.44-.14-.2-1.17-1.56-1.17-2.98 0-1.41.74-2.11 1-2.4.26-.29.56-.36.75-.36l.54.01c.17 0 .41-.07.63.48.24.58.8 1.99.87 2.13.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.2.73-.85.93-1.14.19-.29.39-.24.65-.15.27.1 1.68.79 1.97.94.29.15.48.22.55.34.07.12.07.71-.17 1.39Z"/></svg>',
    edit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4l10-10-4-4L4 16z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    arrow: function () { return LANG === 'en' ? '→' : '←'; }
  };

  /* محافظات مصر — الشحن بيتحدد بالمحافظة، فقايمة ثابتة أوضح من كتابة حرة */
  var GOVS = [
    ['القاهرة', 'Cairo'], ['الجيزة', 'Giza'], ['الإسكندرية', 'Alexandria'], ['القليوبية', 'Qalyubia'],
    ['الشرقية', 'Sharqia'], ['الدقهلية', 'Dakahlia'], ['كفر الشيخ', 'Kafr El Sheikh'], ['الغربية', 'Gharbia'],
    ['المنوفية', 'Monufia'], ['البحيرة', 'Beheira'], ['الإسماعيلية', 'Ismailia'], ['بورسعيد', 'Port Said'],
    ['السويس', 'Suez'], ['شمال سيناء', 'North Sinai'], ['جنوب سيناء', 'South Sinai'], ['بني سويف', 'Beni Suef'],
    ['الفيوم', 'Fayoum'], ['المنيا', 'Minya'], ['أسيوط', 'Asyut'], ['سوهاج', 'Sohag'],
    ['قنا', 'Qena'], ['الأقصر', 'Luxor'], ['أسوان', 'Aswan'], ['البحر الأحمر', 'Red Sea'],
    ['الوادي الجديد', 'New Valley'], ['مطروح', 'Matrouh'], ['دمياط', 'Damietta']
  ];
  function govName(ar) {
    for (var i = 0; i < GOVS.length; i++) if (GOVS[i][0] === ar) return LANG === 'en' ? GOVS[i][1] : GOVS[i][0];
    return ar || '';
  }

  /* ---------------- اللغة ---------------- */
  function setLang(next, rerender) {
    LANG = next === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(LS_LANG, LANG); } catch (e) {}
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
    document.body.classList.toggle('lang-en', LANG === 'en');
    var btn = document.getElementById('langBtn');
    if (btn) {
      btn.textContent = t('langSwitch');
      btn.setAttribute('aria-label', t('langSwitchAria'));
      btn.setAttribute('lang', LANG === 'en' ? 'ar' : 'en');
    }
    applyStatic();
    if (rerender) { buildChrome(); render(); }
  }

  /* النصوص اللي في index.html */
  function applyStatic() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    var bsub = document.querySelectorAll('.brand-sub');
    bsub.forEach(function (el) { el.textContent = pick(STORE.taglineAr, STORE.taglineEn); });
    var bname = document.querySelectorAll('.brand-name');
    bname.forEach(function (el) { el.textContent = pick(STORE.nameAr, STORE.nameEn); });
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', pick(
      'سماعات دش، مخارج دفن، صفايات شاور، إكسسوارات، ومرايات بإضاءة من ألفا، بنجيبها من المورد مباشرة ونشحنها لكل المحافظات.',
      'Shower sets, concealed outlets, linear drains, accessories and backlit mirrors from ALFA, sourced direct and shipped to every governorate in Egypt.'));
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', pick(STORE.nameAr, STORE.nameEn) + ' — ' + pick(STORE.taglineAr, STORE.taglineEn));
  }

  /* ---------------- كروت ---------------- */
  /* اللمسات: نستنتج التشطيب من اسم القطعة ونعرض باقي التشطيبات اللي بنفس الكود */
  function finishInfo(p) {
    var n = (p.nameAr || '') + ' ' + (p.nameEn || '');
    if (/روز|rose/i.test(n)) return { k: 'rose', c: '#C3907F' };
    if (/جولد|ذهب|gold/i.test(n)) return { k: 'gold', c: '#B99553' };
    if (/أسود|اسود|black/i.test(n)) return { k: 'black', c: '#262A2E' };
    if (/كروم|chrome|ستانلس|steel/i.test(n)) return { k: 'chrome', c: '#B6BBC1' };
    if (/أبيض|ابيض|white/i.test(n)) return { k: 'white', c: '#EFEAE1' };
    return null;
  }
  function sameCode(p) {
    if (!p.code) return [];
    return ITEMS.filter(function (x) { return x.code === p.code; });
  }
  function swatches(p) {
    var sib = sameCode(p);
    if (sib.length < 2) return '';
    var dots = sib.map(function (x) {
      var f = finishInfo(x);
      if (!f) return '';
      return '<span class="sw' + (x.slug === p.slug ? ' is-on' : '') + '" data-slug="' + esc(x.slug) +
        '" style="--sw:' + f.c + '" title="' + esc(f.k) + '" aria-label="' + esc(f.k) + '"></span>';
    }).join('');
    return dots ? '<div class="swatches">' + dots + '</div>' : '';
  }

  function card(p) {
    var im = imgList(p);
    return '<div class="card" data-s="' + esc(searchBlob(p)) + '">' +
      '<a class="card-link" href="#/p/' + p.slug + '">' +
        '<div class="card-fig">' +
          '<img src="' + imgAttr(im[0]) + '"' + imgSet(im[0]) + ' alt="' + esc(pick(p.altAr, p.altEn)) + '" loading="lazy" decoding="async" width="400" height="500">' +
          (p.sample ? '<span class="chip">' + t('chipSample') + '</span>' : '') +
          (inStock(p) ? '' : '<span class="chip chip-out">' + t('outOfStock') + '</span>') +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-cat">' + esc(catName(p.cat)) + '</div>' +
          '<div class="card-name">' + esc(pName(p)) + '</div>' +
          swatches(p) +
          (p.price
            ? '<div class="card-price"><b>' + money(p.price) + '</b><span>' + t('currency') + '</span></div>'
            : '<div class="card-price"><b class="ask">' + t('priceAsk') + '</b></div>') +
        '</div>' +
      '</a>' +
      '<div class="card-acts">' +
        (inStock(p)
          ? '<button type="button" class="card-add" data-add-cart="' + esc(p.slug) + '">' + t('addToCart') + '</button>'
          : '<button type="button" class="card-add is-out" disabled aria-disabled="true">' + t('outOfStock') + '</button>') +
        '<a class="card-wa" href="' + esc(waLink(MSG.cardAsk(p))) + '" target="_blank" rel="noopener" aria-label="' + esc(t('cardWa')) + '" title="' + esc(t('cardWa')) + '">' + ICO.wa + '</a>' +
      '</div>' +
    '</div>';
  }

  /* هيكل مؤقت للكروت: الشبكة مش بتفضل فاضية والزائر شايف إن فيه حاجة جاية */
  function skeletonCards(n) {
    var out = '';
    for (var i = 0; i < n; i++) {
      out += '<div class="card is-skel" aria-hidden="true">' +
        '<div class="card-fig"></div>' +
        '<div class="card-body"><span class="skel-line" style="width:40%"></span>' +
        '<span class="skel-line" style="width:80%"></span>' +
        '<span class="skel-line" style="width:55%"></span></div>' +
        '<div class="card-acts"><span class="skel-line" style="width:100%;height:44px;border-radius:10px"></span></div></div>';
    }
    return out;
  }

  function shipRows() {
    return '<div class="ship-row">' + ICO.truck + '<span>' + t('shipRow1') + '</span></div>' +
      '<div class="ship-row">' + ICO.check + '<span>' + t('shipRow2a') + pick(STORE.shippingDaysAr, STORE.shippingDaysEn) + '</span></div>' +
      '<div class="ship-row">' + ICO.cash + '<span>' + t('shipRow3') + '</span></div>';
  }

  /* ---------------- الصفحة الرئيسية ---------------- */
  function viewHome() {
    var featured = ITEMS.filter(function (p) { return p.featured; });

    var catsHtml = CATS.map(function (c) {
      return '<a class="cat" href="#/c/' + c.slug + '">' +
        '<img src="' + imgAttr(c.img) + '"' + imgSet(c.img, '(max-width:520px) 92vw, 300px') + ' alt="" loading="lazy" decoding="async" width="400" height="500">' +
        '<span class="cat-body"><span class="cat-name">' + esc(pick(c.nameAr, c.nameEn)) + '</span>' +
        '<span class="cat-sub">' + esc(pick(c.subAr, c.subEn)) + '</span></span>' +
      '</a>';
    }).join('') +
      '<a class="cat cat-all" href="#/c/all">' +
        '<span>' + t('allProducts') + '</span><i>' + pieces(ITEMS.length) + '</i>' +
      '</a>';

    return '' +
    '<section class="hero wrap">' +
      '<div class="hero-txt">' +
        '<span class="eyebrow">' + t('heroEyebrow') + '</span>' +
        '<h1>' + t('heroH1') + '</h1>' +
        '<p>' + t('heroP') + '</p>' +
        '<div class="hero-cta">' +
          '<a class="btn btn-ink" href="#/c/all">' + t('ctaBrowse') + '</a>' +
          '<a class="btn btn-ghost" href="#/quote">' + t('quoteBtn') + '</a>' +
        '</div>' +
      '</div>' +
      '<figure class="hero-fig">' +
        '<img src="' + IMG + 'hero.webp" srcset="' + IMG + 'w400/hero.webp 400w, ' + IMG + 'w700/hero.webp 700w" sizes="(max-width:860px) 92vw, 460px" alt="' + esc(pick('سماعة دش مربعة جولد وسماعة يد سوداء على حيطة بلون البيج', 'Gold square shower set and a black hand shower on a beige wall')) + '" width="1200" height="900" fetchpriority="high">' +
        '<figcaption class="hero-badge"><b>' + t('heroBadge') + '</b></figcaption>' +
      '</figure>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head">' +
        '<div><span class="eyebrow">' + t('secCatsEyebrow') + '</span><h2>' + t('secCatsH2') + '</h2></div>' +
        '<a class="sec-link" href="#/c/all">' + t('allProducts') + ' ' + ICO.arrow() + '</a>' +
      '</div>' +
      '<div class="cats">' + catsHtml + '</div>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head">' +
        '<div><span class="eyebrow">' + t('secFeatEyebrow') + '</span><h2>' + t('secFeatH2') + '</h2>' +
        '<span class="sub">' + pieces(featured.length) + ' ' + t('featSubOne') + '</span></div>' +
        '<a class="sec-link" href="#/c/all">' + t('seeAll') + ' ' + ICO.arrow() + '</a>' +
      '</div>' +
      '<div class="rail">' + featured.map(card).join('') + '</div>' +
    '</section>' +

    '<section class="strip rv"><div class="wrap strip-in">' +
      '<div class="strip-item"><span class="strip-ico">' + ICO.truck + '</span>' +
        '<div><b>' + t('strip1T') + '</b><span>' + t('strip1S') + '</span></div></div>' +
      '<div class="strip-item"><span class="strip-ico">' + ICO.check + '</span>' +
        '<div><b>' + t('strip2T') + '</b><span>' + t('strip2S') + '</span></div></div>' +
      '<div class="strip-item"><span class="strip-ico">' + ICO.cash + '</span>' +
        '<div><b>' + t('strip3T') + '</b><span>' + t('strip3S') + '</span></div></div>' +
    '</div></section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head"><div><span class="eyebrow">' + t('secHowEyebrow') + '</span><h2>' + t('secHowH2') + '</h2></div></div>' +
      '<div class="steps">' +
        '<div class="step"><span class="step-n">01</span><div><h3>' + t('step1T') + '</h3><p>' + t('step1S') + '</p></div></div>' +
        '<div class="step"><span class="step-n">02</span><div><h3>' + t('step2T') + '</h3><p>' + t('step2S') + '</p></div></div>' +
        '<div class="step"><span class="step-n">03</span><div><h3>' + t('step3T') + '</h3><p>' + t('step3S') + '</p></div></div>' +
      '</div>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="band">' +
        '<span class="eyebrow">' + t('bandEyebrow') + '</span>' +
        '<h2>' + t('bandH2') + '</h2>' +
        '<p>' + t('bandP') + '</p>' +
        '<a class="btn btn-paper" href="#/quote">' + t('quoteBtn') + '</a>' +
      '</div>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head">' +
        '<div><span class="eyebrow">' + t('secShipEyebrow') + '</span><h2>' + t('secShipH2') + '</h2></div>' +
        '<a class="sec-link" href="#/shipping">' + t('details') + ' ' + ICO.arrow() + '</a>' +
      '</div>' +
      '<div class="ship-box">' + shipRows() +
        '<div class="ship-row">' + ICO.check + '<span>' + t('shipRow4') + '</span></div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- صفحة قسم ---------------- */
  function viewCategory(slug) {
    var isAll = slug === 'all';
    var c = isAll ? null : cat(slug);
    if (!isAll && !c) return view404();
    var list = isAll ? ITEMS.slice() : inCat(slug);
    var title = isAll ? t('allProducts') : pick(c.nameAr, c.nameEn);
    var sub = isAll
      ? pieces(list.length) + (LANG === 'en' ? ' in ' + num(CATS.length) + ' categories' : ' في ' + num(CATS.length) + ' أقسام')
      : pick(c.subAr, c.subEn) + ' — ' + pieces(list.length);

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + esc(title) + '</span></nav>' +
      '<div class="page-head"><span class="eyebrow">' + (isAll ? t('shop') : t('categoryWord')) + '</span>' +
        '<h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p></div>' +
      (isAll ? '' : '<div style="margin:14px 0 0"><a class="sec-link" href="#/c/all">' + t('allProducts') + ' ' + ICO.arrow() + '</a></div>') +
      '<div class="cat-search">' +
        '<input id="catSearch" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="' + esc(t('searchPh')) + '" aria-label="' + esc(t('searchPh')) + '">' +
        '<button type="button" class="cat-search-x" id="catSearchClear" hidden aria-label="' + esc(t('searchClear')) + '">\u2715</button>' +
      '</div>' +
      '<p class="search-meta" id="searchMeta" hidden></p>' +
      '<div class="grid" id="catGrid" style="margin-top:22px">' +
        (list.length ? list.map(card).join('') : skeletonCards(6)) + '</div>' +
      '<div class="search-empty" id="searchEmpty" hidden><h2>' + t('searchEmptyT') + '</h2>' +
        '<p>' + t('searchEmptyP') + '</p>' +
        '<button type="button" class="btn btn-ink" id="catSearchAll">' + t('allProducts') + '</button></div>' +
      '<div style="height:20px"></div>' +
    '</div>';
  }

  /* ---------------- صفحة منتج ---------------- */
  function viewProduct(slug) {
    var p = prod(slug);
    if (!p) return view404();
    var c = cat(p.cat) || CATS[0];
    var order = waLink(MSG.order(p));
    var ims = imgList(p);

    var thumbs = ims.length > 1 ? '<div class="gal-thumbs">' + ims.map(function (im, i) {
      return '<button class="gal-thumb' + (i === 0 ? ' is-on' : '') + '" data-img="' + imgAttr(im) + '" aria-label="' + esc(pName(p) + ' ' + (i + 1)) + '">' +
        '<img src="' + imgAttr(im) + '"' + imgSet(im, '60px') + ' alt="" width="400" height="500" loading="lazy" decoding="async"></button>';
    }).join('') + '</div>' : '';

    var specs = specsOf(p).map(function (s, i) {
      var isNote = i === specsOf(p).length - 1 && !/^(الكود|Code)$/i.test(s[0]);
      return '<div class="spec-row' + (isNote ? ' is-note' : '') + '"><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>';
    }).join('');

    var stock = pick(p.stockAr, p.stockEn);
    if (stock) {
      specs += '<div class="spec-row"><dt>' + t('stockLabel') + '</dt><dd>' + esc(stock) + '</dd></div>';
    }

    var related = inCat(p.cat).filter(function (x) { return x.slug !== p.slug; });
    if (related.length < 2) {
      related = related.concat(ITEMS.filter(function (x) {
        return x.slug !== p.slug && x.cat !== p.cat && x.featured;
      })).slice(0, 4);
    }

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i>' +
        '<a href="#/c/' + c.slug + '">' + esc(pick(c.nameAr, c.nameEn)) + '</a><i>/</i>' +
        '<span>' + esc(pName(p)) + '</span></nav>' +
      '<div class="pdp">' +
        '<div class="pdp-media">' +
          '<figure class="gal-main" id="galMain"><img src="' + imgAttr(ims[0]) + '"' + imgSet(ims[0], '(max-width:520px) 92vw, 420px') + ' alt="' + esc(pick(p.altAr, p.altEn)) + '" width="700" height="875" fetchpriority="high">' +
          '<span class="chip">' + t('illustrative') + '</span></figure>' + thumbs +
        '</div>' +
        '<div class="pdp-info">' +
          '<span class="pdp-cat">' + esc(pick(c.nameAr, c.nameEn)) + '</span>' +
          '<h1>' + esc(pName(p)) + '</h1>' +
          '<p class="pdp-short">' + esc(pick(p.shortAr, p.shortEn)) + '</p>' +
          (p.price
            ? '<div class="price"><b>' + money(p.price) + '</b><span>' + t('currency') + '</span><span class="chip">' + t('priceRef') + '</span></div>'
            : '<div class="price"><b class="ask">' + t('priceAsk') + '</b>' + (p.sample ? '<span class="chip">' + t('chipSample') + '</span>' : '') + '</div>') +
          '<div class="pdp-actions">' +
            '<a class="btn btn-wa" style="grid-column:1/-1" href="' + order + '" target="_blank" rel="noopener">' + ICO.wa + t('orderWa') + '</a>' +
            (inStock(p)
              ? '<button type="button" class="btn btn-ink" data-add-cart="' + esc(p.slug) + '">' + t('addToCart') + '</button>'
              : '<button type="button" class="btn btn-ink" disabled aria-disabled="true">' + t('outOfStock') + '</button>') +
            '<a class="btn btn-ghost" href="#/quote?p=' + p.slug + '">' + t('quoteBtn') + '</a>' +
          '</div>' +
          '<div class="ship-box">' + shipRows() +
            '<div class="ship-row">' + ICO.check + '<span>' + t('shipRow4') + '</span></div>' +
          '</div>' +
          '<p class="pdp-desc">' + esc(pick(p.descAr, p.descEn)) + '</p>' +
          '<h2 class="specs-title">' + t('specsTitle') + '</h2>' +
          '<dl class="specs">' + specs + '</dl>' +
          '<p class="pdp-note">' + (p.sample ? t('noteSample') : t('noteReal')) + '</p>' +
        '</div>' +
      '</div>' +

      '<section class="sec" style="padding-inline:0">' +
        '<div class="sec-head"><div><span class="eyebrow">' + t('relatedEyebrow') + '</span><h2>' + t('relatedH2') + '</h2></div>' +
        '<a class="sec-link" href="#/c/' + c.slug + '">' + t('seeCat') + ' ' + ICO.arrow() + '</a></div>' +
        '<div class="grid">' + related.slice(0, 4).map(card).join('') + '</div>' +
      '</section>' +
    '</div>' +

    '<div class="buybar">' +
      (p.price
        ? '<div class="price"><b>' + money(p.price) + '</b><span>' + t('currency') + '</span></div>'
        : '<div class="price"><b class="ask">' + t('priceAsk') + '</b></div>') +
      (inStock(p)
        ? '<button type="button" class="btn btn-ink" data-add-cart="' + esc(p.slug) + '">' + t('addToCart') + '</button>'
        : '<button type="button" class="btn btn-ink" disabled aria-disabled="true">' + t('outOfStock') + '</button>') +
      '<a class="btn btn-wa" href="' + order + '" target="_blank" rel="noopener">' + t('orderWa') + '</a>' +
    '</div>';
  }

  /* ---------------- عرض سعر ---------------- */
  function viewQuote(params) {
    var pre = params && params.get('p') ? prod(params.get('p')) : null;
    var prefill = pre ? (LANG === 'en' ? 'Interested in: ' + pName(pre) : 'مهتم بـ: ' + pName(pre)) : '';

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + t('quoteEyebrow') + '</span></nav>' +
      '<div class="quote-wrap">' +
        '<div class="page-head" style="padding-top:6px">' +
          '<span class="eyebrow">' + t('quoteEyebrow') + '</span>' +
          '<h1>' + t('quoteH1') + '</h1>' +
          '<p>' + t('quoteP') + '</p>' +
        '</div>' +
        '<form class="form-card" id="quoteForm" novalidate>' +
          '<div class="field" id="f-name"><label for="q-name">' + t('fName') + '</label>' +
            '<input id="q-name" name="name" type="text" autocomplete="name" placeholder="' + t('phName') + '" required>' +
            '<span class="err">' + t('errName') + '</span></div>' +
          '<div class="field" id="f-phone"><label for="q-phone">' + t('fPhone') + '</label>' +
            '<input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" required>' +
            '<span class="err">' + t('errPhone') + '</span></div>' +
          '<div class="field"><label for="q-city">' + t('fCity') + ' <small>' + t('optional') + '</small></label>' +
            '<input id="q-city" name="city" type="text" autocomplete="address-level1" placeholder="' + t('phCity') + '"></div>' +
          '<div class="field" id="f-need"><label for="q-need">' + t('fNeed') + '</label>' +
            '<textarea id="q-need" name="need" placeholder="' + t('phNeed') + '" required>' + esc(prefill) + '</textarea>' +
            '<span class="err">' + t('errNeed') + '</span></div>' +
          '<div class="field"><label for="q-notes">' + t('fNotes') + ' <small>' + t('optional') + '</small></label>' +
            '<input id="q-notes" name="notes" type="text" placeholder="' + t('phNotes') + '"></div>' +
          '<div class="preview"><div class="preview-h">' + t('previewH') + '</div><span id="pvText"></span></div>' +
          '<div class="form-actions">' +
            '<a class="btn btn-wa btn-block" id="qSend" href="' + waLink(MSG.generic()) + '" target="_blank" rel="noopener">' + ICO.wa + t('sendWa') + '</a>' +
          '</div>' +
          '<p class="hint">' + t('formHint') + '</p>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- الشحن والدفع ---------------- */
  function viewShipping() {
    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + t('navShipping') + '</span></nav>' +
      '<div class="page-head">' +
        '<span class="eyebrow">' + t('secShipEyebrow') + '</span>' +
        '<h1>' + t('shipH1') + '</h1>' +
        '<p>' + t('shipP') + '</p>' +
      '</div>' +
      '<div class="prose">' +
        '<h2>' + t('shipWhenH') + '</h2>' +
        '<p>' + t('shipWhenP1') + pick(STORE.shippingDaysAr, STORE.shippingDaysEn) + t('shipWhenP2') + '</p>' +
        '<h2>' + t('shipPayH') + '</h2>' +
        '<p>' + t('shipPayP') + '</p>' +
        '<h2>' + t('shipConfH') + '</h2>' +
        '<ul>' +
          '<li>' + t('shipConf1') + '</li>' +
          '<li>' + t('shipConf2') + '</li>' +
          '<li>' + t('shipConf3') + '</li>' +
        '</ul>' +
        '<h2>' + t('shipFullH') + '</h2>' +
        '<p>' + t('shipFullP') + '</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">' +
          '<a class="btn btn-ink" href="#/quote">' + t('quoteBtn') + '</a>' +
          '<a class="btn btn-ghost" href="#/c/all">' + t('ctaBrowse') + '</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function view404() {
    return '<div class="wrap"><div class="empty">' +
      '<h1>' + t('nfH') + '</h1>' +
      '<p>' + t('nfP') + '</p>' +
      '<a class="btn btn-ink" href="#/">' + t('nfBtn') + '</a>' +
    '</div></div>';
  }

  /* ==================================================================
     الحساب والسلة والطلبات + لوحة التحكم على Supabase
     كل النصوص الجديدة بتتضاف على نفس القاموس T
  ================================================================== */
  var T2 = {
    cart: ['السلة', 'Cart'],
    cartTitle: ['سلة الطلب', 'Your cart'],
    cartSub: ['راجع القطع قبل ما تكمل، والسعر النهائي بنأكده معاك قبل الشحن.', 'Check the pieces before you continue. We confirm the final price on WhatsApp.'],
    cartEmpty: ['السلة فاضية', 'Your cart is empty'],
    cartEmptyP: ['ضيف قطعة من المعرض وارجع هنا.', 'Add a piece from the shop and come back here.'],
    cartQty: ['الكمية', 'Qty'],
    cartRemove: ['شيل', 'Remove'],
    cartSubtotal: ['إجمالي القطع', 'Subtotal'],
    cartShippingNote: ['الشحن بيتحدد مع الطلب وبيتأكد على واتساب.', 'Shipping is worked out with the order and confirmed on WhatsApp.'],
    cartTotal: ['الإجمالي', 'Total'],
    cartCheckout: ['إتمام الطلب', 'Place the order'],
    cartContinue: ['كمل تسوق', 'Keep browsing'],
    addToCart: ['ضيف للسلة', 'Add to cart'],
    added: ['اتضافت للسلة', 'Added to your cart'],
    cardWa: ['اسأل عن المنتج على واتساب', 'Ask about this product on WhatsApp'],
    outOfStock: ['نفذت الكمية', 'Sold out'],
    phGovPick: ['اختار المحافظة', 'Choose your governorate'],
    errGov: ['اختار المحافظة عشان نحدد الشحن.', 'Choose your governorate so we can price shipping.'],
    shipLater: ['الشحن: يتحدد مع الطلب على رقمك.', 'Shipping: set with the order, by phone.'],
    botBlock: ['مش عارفين نبعت الطلب ده. جرّب تاني بعد لحظة أو كلمنا على واتساب.', 'We could not send this order. Try again in a moment or message us on WhatsApp.'],
    checkoutOffline: ['النت قطع قبل ما الطلب يوصل. بياناتك محفوظة — رجّع النت واضغط "ابعت الطلب" تاني، أو كلمنا على واتساب.', 'The connection dropped before the order reached us. Your details are saved: reconnect and press send again, or message us on WhatsApp.'],
    checkoutFail: ['الطلب ما اتبعتش: ', 'The order was not sent: '],
    outOfStockAsk: ['اسأل إمتى ترجع', 'Ask when it is back'],
    cartOutOfStock: ['فيه قطعة في السلة كميتها خلصت. شيلها أو كلمنا على واتساب ونقولك إمتى ترجع.', 'An item in your cart is out of stock. Remove it, or message us on WhatsApp and we will tell you when it is back.'],
    orderKeepP: ['احتفظ بالينك ده — بيفتح طلبك من أي موبايل أو جهاز', 'Keep this link. It opens your order on any phone or device.'],
    orderCopy: ['انسخ الينك', 'Copy link'],
    orderSendWa: ['ابعت الطلب على واتساب', 'Send the order on WhatsApp'],
    orderCopied: ['اتنسخ', 'Copied'],

    checkoutTitle: ['بيانات الطلب', 'Order details'],
    checkoutSub: ['اكتب بياناتك وابعت الطلب — من غير حساب. بنأكد الطلب والسعر على رقمك قبل الشحن.', 'Fill in your details and send the order, no account needed. We confirm the order and price on your number before shipping.'],
    checkoutName: ['الاسم', 'Name'],
    checkoutPhone: ['رقم الموبايل', 'Mobile number'],
    checkoutCity: ['المحافظة', 'Governorate'],
    checkoutAddress: ['العنوان بالتفصيل', 'Address'],
    checkoutNotes: ['ملاحظات', 'Notes'],
    checkoutSubmit: ['ابعت الطلب', 'Send the order'],
    checkoutNeedLogin: ['سجّل دخول الأول عشان نربط الطلب بحسابك وتقدر تتابعه.', 'Sign in first so the order is tied to your account and you can follow it.'],
    checkoutEmpty: ['السلة فاضية، ضيف قطعة الأول.', 'Your cart is empty. Add a piece first.'],
    checkoutSending: ['بنأكد طلبك…', 'Placing your order…'],
    searchPh: ['ابحث بالاسم أو الكود', 'Search by name or code'],
    searchClear: ['مسح البحث', 'Clear search'],
    searchCount: ['نتيجة', 'results'],
    searchEmptyT: ['مفيش منتج بالاسم ده', 'No product matches'],
    searchEmptyP: ['جرّب كلمة تانية، أو الكود اللي على العلبة.', 'Try another word, or the code on the box.'],
    checkoutUnpricedT: ['القطع دي لسه من غير سعر', 'These pieces have no price yet'],
    checkoutUnpricedP: ['القطع دي سعرها بيتأكد من المورد، فمش بتتطلب من السلة. ابعتلنا على واتساب ونجيبلك السعر.', 'These pieces are priced by the supplier, so they cannot be ordered from the cart. Message us on WhatsApp and we will come back with the price.'],

    notConfiguredT: ['الموقع لسه مش متوصل بقاعدة البيانات', 'The site is not connected to the database yet'],
    notConfiguredP: ['الحسابات والطلبات بتشتغل بعد ما مشروع Supabase يتوصل من assets/js/config.js. لحد ساعتها المعرض شغال على ملف البيانات الثابت.', 'Accounts and orders work once the Supabase project is connected in assets/js/config.js. Until then the shop runs on the built-in data file.'],

    orderTitle: ['طلب رقم', 'Order'],
    orderPlaced: ['وصلنا طلبك', 'We have your order'],
    orderPlacedP: ['بنأكد السعر والتوفر على رقمك قبل الشحن. احتفظ برقم الطلب ده.', 'We confirm price and availability on your number before shipping. Keep this order number.'],
    orderStatus: ['الحالة', 'Status'],
    orderItems: ['القطع', 'Items'],
    orderTotal: ['الإجمالي', 'Total'],
    orderTalk: ['كلمنا على واتساب', 'Message us on WhatsApp'],
    orderBack: ['كل طلباتي', 'All my orders'],
    orderGuestT: ['الطلب اتحفظ', 'Your order is saved'],
    orderGuestP: ['تفاصيل الطلب بتتفتح على نفس المتصفح اللي طلبت منه. لو فتحت اللينك من جهاز تاني، ابعتلنا رقم الطلب على واتساب وهنأكده معاك.', 'Order details open in the browser you ordered from. If you opened this link on another device, message us the order number on WhatsApp and we will confirm it with you.'],
    statusNew: ['جديد', 'New'],
    statusConfirmed: ['متأكد', 'Confirmed'],
    statusShipped: ['اتشحن', 'Shipped'],
    statusDelivered: ['اتسلم', 'Delivered'],
    statusCancelled: ['ملغي', 'Cancelled'],

    accountTitle: ['حسابي', 'My account'],
    accountSub: ['سجل دخول عشان تطلب وتتابع طلباتك.', 'Sign in to order and follow your orders.'],
    accountLogin: ['تسجيل الدخول', 'Sign in'],
    accountSignup: ['حساب جديد', 'Create account'],
    accountEmail: ['الإيميل', 'Email'],
    accountPass: ['كلمة السر', 'Password'],
    accountName: ['الاسم', 'Name'],
    accountPhone: ['الموبايل', 'Phone'],
    accountSignout: ['خروج', 'Sign out'],
    myOrders: ['طلباتي', 'My orders'],
    noOrders: ['مفيش طلبات لسه.', 'No orders yet.'],
    accountRole: ['نوع الحساب', 'Account type'],
    roleOwner: ['مالك', 'Owner'],
    roleSupplier: ['مورد', 'Supplier'],
    roleCustomer: ['عميل', 'Customer'],
    accountPassHint: ['٦ حروف على الأقل.', 'At least 6 characters.'],
    errEmail: ['اكتب إيميل مظبوط.', 'Enter a valid email.'],
    errPass: ['كلمة السر لازم ٦ حروف على الأقل.', 'The password needs at least 6 characters.'],
    errName: ['اكتب اسمك.', 'Enter your name.'],
    errLogin: ['الإيميل أو كلمة السر غلط.', 'Wrong email or password.'],
    errSignup: ['مش قادر أعمل الحساب. لو الإيميل مستخدم، سجّل دخول.', 'Could not create the account. If the email is taken, sign in instead.'],
    signupCheckEmail: ['اتعمل الحساب. لو الإيميل عليه تأكيد، افتح الرسالة وأكد الحساب وبعدين سجّل دخول.', 'Account created. If email confirmation is on, open the message, confirm, then sign in.'],
    needLoginFirst: ['سجّل دخول الأول.', 'Sign in first.'],

    admTabProducts: ['المنتجات', 'Products'],
    admTabOrders: ['الطلبات', 'Orders'],
    admNotStaff: ['الحساب ده مش مسموح له يدخل لوحة التحكم', 'This account is not allowed in the admin'],
    admNotStaffP: ['الحساب لازم يكون مالك أو مورد. اطلب من المالك يغيّر الدور من جدول profiles.', 'The account needs the owner or supplier role. Ask the owner to change the role in the profiles table.'],
    admSetupH: ['وصّل Supabase في ٤ خطوات', 'Connect Supabase in four steps'],
    admSetup1: ['اعمل مشروع مجاني على supabase.com.', 'Create a free project on supabase.com.'],
    admSetup2: ['من SQL Editor شغّل ملف supabase/schema.sql اللي في مجلد الموقع.', 'In the SQL Editor, run supabase/schema.sql from the site folder.'],
    admSetup3: ['من Project Settings → API خد الـ URL والـ anon key وحطهم في assets/js/config.js.', 'From Project Settings → API take the URL and the anon key and paste them into assets/js/config.js.'],
    admSetup4: ['سجّل حسابك من #/account، وبعدين خلّي دورك owner بالسطر اللي في آخر ملف schema.sql.', 'Sign up at #/account, then set your role to owner with the line at the end of schema.sql.'],
    admUpload: ['ارفع صورة', 'Upload image'],
    admUploading: ['بيرفع…', 'Uploading…'],
    admOrderNo: ['رقم الطلب', 'Order'],
    admCustomer: ['العميل', 'Customer'],
    admDate: ['التاريخ', 'Date'],
    admTotalCol: ['الإجمالي', 'Total'],
    admStatusCol: ['الحالة', 'Status'],
    admNoOrders: ['مفيش طلبات لسه.', 'No orders yet.'],
    admSupplierOrders: ['المورد مش بيشوف الطلبات، الطلبات للمالك بس.', 'The supplier does not see orders; only the owner does.'],
    admRefresh: ['تحديث', 'Refresh'],
    admSaveErr: ['حصلت مشكلة أثناء الحفظ: ', 'Something went wrong while saving: '],
    admLoadErr: ['مش قادر أقرا البيانات: ', 'Could not load the data: '],
    admConfirmDelete: ['تحذف المنتج ده نهائي؟', 'Delete this product for good?'],
    admActive: ['ظاهر', 'Live'],
    admHiddenCol: ['مخفي', 'Hidden'],
    admImgUrl: ['لينك الصورة', 'Image URL'],
    admUploadHint: ['ارفع صورة (بتترفع على Supabase Storage) أو الصق لينك.', 'Upload a file (it goes to Supabase Storage) or paste a URL.'],
    admPending: ['بيحمّل…', 'Loading…'],

    admTabSuppliers: ['الموردين', 'Suppliers'],
    supTitle: ['لوحة المورد', 'Supplier panel'],
    supIntro: ['تقدر تضيف منتج أو تعدّل منتج موجود وترفع صوره. الطلبات والعملاء مش بتظهر هنا.', 'Add a product or edit an existing one and upload its photos. Orders and customers do not appear here.'],
    supInviteH: ['ضيف مورد', 'Add a supplier'],
    supInviteP: ['اكتب إيميل صاحب المحل واسمه، وهيوصله إيميل من الموقع يدخل بيه ويحط كلمة السر بتاعته.', 'Enter the shop owner email and name. They get an email from the site, sign in with it, and set their own password.'],
    supInviteEmail: ['إيميل المورد', 'Supplier email'],
    supInviteName: ['اسم المورد', 'Supplier name'],
    supInviteBtn: ['ابعت الدعوة', 'Send the invite'],
    supInviteSent: ['اتسجلت الدعوة وبعتنا الإيميل. لو مجاش، اتأكد من العنوان أو ابعته تاني.', 'Invite saved and the email is on its way. If it does not arrive, check the address or send it again.'],
    supInviteFail: ['مش قادر أبعت الدعوة: ', 'Could not send the invite: '],
    supInviteBad: ['اكتب إيميل مظبوط.', 'Enter a valid email.'],
    supListH: ['الموردين المدعوين', 'Invited suppliers'],
    supEmpty: ['مفيش موردين لسه.', 'No suppliers yet.'],
    supAccepted: ['فعّل حسابه', 'Signed up'],
    supWaiting: ['مستني يدخل', 'Waiting'],
    supPassH: ['حط كلمة السر بتاعتك', 'Set your password'],
    supPassP: ['لو دخلت بلينك الإيميل، حط كلمة سر هنا عشان تدخل بيها المرة الجاية.', 'If you signed in from the email link, set a password here so you can sign in next time.'],
    supPassBtn: ['احفظ كلمة السر', 'Save password'],
    supPassOk: ['اتحفظت. تقدر تدخل بيها من صفحة الحساب.', 'Saved. You can sign in with it from the account page.'],
    supPassShort: ['كلمة السر لازم ٦ حروف على الأقل.', 'The password needs at least 6 characters.']
  };
  for (var _k in T2) if (T2.hasOwnProperty(_k)) T[_k] = T2[_k];

  /* ---------------- حالة قاعدة البيانات ---------------- */
  var DB = {
    catalogTried: false,
    adminProducts: null,
    adminOrders: null,
    me: null,
    meTried: false,
    myOrders: null,
    invites: null,
    order: null,
    busy: {},
    failed: {},
    err: {},
    libLoading: false,
    libFailed: false,
    adminLoading: false,
    adminFailed: false
  };

  /* تحميل ملف جافاسكربت عند الطلب */
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var el = document.createElement('script');
      el.src = src;
      el.async = true;
      el.onload = function () { res(); };
      el.onerror = function () { rej(new Error('script-failed')); };
      document.head.appendChild(el);
    });
  }

  /* كاش قصير لبيانات اللوحة: الرجوع للوحة في نفس الدقيقة بيرسم الصفوف فورًا */
  var LS_ADM = 'beitak:adm:products:v1';
  var ADM_TTL = 60000;
  function admCacheWrite(rows) {
    try { localStorage.setItem(LS_ADM, JSON.stringify({ t: Date.now(), rows: rows })); } catch (e) {}
  }
  function admCacheRead() {
    try {
      var raw = localStorage.getItem(LS_ADM);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.t || Date.now() - o.t > ADM_TTL || !Array.isArray(o.rows) || !o.rows.length) return null;
      return o.rows;
    } catch (e) { return null; }
  }
  function hasSessionKey() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        if (/^sb-.*-auth-token/.test(localStorage.getItem(localStorage.key(i)))) return true;
        if (/^sb-.*-auth-token/.test(localStorage.key(i))) return true;
      }
    } catch (e) {}
    return false;
  }

  /* هيكل اللوحة اللي بيرسم قبل ما المكتبة والبيانات توصل */
  function admSkeletonHtml() {
    var bars = '';
    for (var i = 0; i < 5; i++) {
      bars += '<div class="adm-skel-row"><span></span><span></span><span></span></div>';
    }
    return '<div class="wrap adm">' +
      '<div class="adm-top"><div><span class="eyebrow">' + t('admTitle') + '</span>' +
      '<h1>' + t('admTitle') + '</h1></div></div>' +
      '<div class="tabs adm-tabs">' +
        '<button type="button" class="tab is-on">' + t('admTabProducts') + '</button>' +
        '<button type="button" class="tab">' + t('admTabOrders') + '</button>' +
        '<button type="button" class="tab">' + t('admTabSuppliers') + '</button>' +
      '</div>' +
      '<div class="adm-table-wrap adm-skel">' + bars + '</div>' +
    '</div>';
  }
  function bindAdmSkeleton() {}

  function dbErrText(e) {
    if (!e) return '';
    return e.message || e.error_description || e.details || String(e);
  }

  function dbLoad(key, fn) {
    if (DB.busy[key]) return;
    DB.busy[key] = true;
    DB.err[key] = '';
    Promise.resolve().then(fn).then(function (v) {
      DB[key] = v;
      if (key === 'adminProducts') admCacheWrite(v);
    }).catch(function (e) {
      DB.err[key] = dbErrText(e);
      DB.failed[key] = true;
    }).then(function () {
      DB.busy[key] = false;
      render();
    });
  }

  /* بتحمّل مرة واحدة بس: لو فشلت مرة مش بتحاول تاني في نفس الصفحة */
  function need(key, fn) {
    if (DB.busy[key] || DB.failed[key] || DB[key] !== null) return;
    dbLoad(key, fn);
  }

  function retry(key, fn) {
    DB.failed[key] = false;
    DB.err[key] = '';
    DB[key] = null;
    dbLoad(key, fn);
  }

  function statusLabel(s) {
    var map = { new: 'statusNew', confirmed: 'statusConfirmed', shipped: 'statusShipped', delivered: 'statusDelivered', cancelled: 'statusCancelled' };
    return t(map[s] || 'statusNew');
  }

  function roleLabel(r) {
    return t(r === 'owner' ? 'roleOwner' : r === 'supplier' ? 'roleSupplier' : 'roleCustomer');
  }

  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ar-EG', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso || ''; }
  }

  function refreshMe() {
    if (!BEITAK.configured()) { DB.me = null; DB.meTried = true; return; }
    BEITAK.profile().then(function (p) {
      DB.me = p; DB.meTried = true; render();
    }).catch(function () { DB.me = null; DB.meTried = true; render(); });
  }

  /* ---------------- السلة ---------------- */
  var LS_CART = 'beitak:cart';

  function cartGet() {
    try {
      var a = JSON.parse(localStorage.getItem(LS_CART) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function cartSet(a) {
    try { localStorage.setItem(LS_CART, JSON.stringify(a)); } catch (e) {}
    updateCartBadge();
  }
  function cartAdd(slug, qty) {
    var a = cartGet();
    var row = null;
    for (var i = 0; i < a.length; i++) if (a[i].slug === slug) row = a[i];
    if (row) row.qty = Math.max(1, (row.qty || 1) + (qty || 1));
    else a.push({ slug: slug, qty: qty || 1 });
    cartSet(a);
  }
  function cartQty(slug, qty) {
    var a = cartGet();
    for (var i = 0; i < a.length; i++) if (a[i].slug === slug) a[i].qty = Math.max(1, qty);
    cartSet(a);
  }
  function cartDrop(slug) {
    cartSet(cartGet().filter(function (x) { return x.slug !== slug; }));
  }
  function cartLines() {
    return cartGet().map(function (x) {
      var p = prod(x.slug);
      return p ? { p: p, qty: Math.max(1, x.qty || 1) } : null;
    }).filter(Boolean);
  }
  function cartCount() {
    return cartGet().reduce(function (n, x) { return n + (x.qty || 0); }, 0);
  }
  function cartSum() {
    return cartLines().reduce(function (s, it) { return s + (it.p.price == null ? 0 : Number(it.p.price)) * it.qty; }, 0);
  }
  function updateCartBadge() {
    var el = document.getElementById('cartCount');
    if (!el) return;
    var n = cartCount();
    el.textContent = n ? num(n) : '';
    el.hidden = !n;
  }

  /* ---------------- السلة المنسدلة ---------------- */
  var cdEl = null, cdBody = null, cdTotal = null, cdOpen = false;

  function cdInit() {
    cdEl = document.getElementById('cartDrawer');
    if (!cdEl) return false;
    cdBody = document.getElementById('cdBody');
    cdTotal = document.getElementById('cdTotal');
    cdEl.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-cd-close]')) { cdClose(); return; }
      var b = e.target.closest ? e.target.closest('[data-cd-inc],[data-cd-dec],[data-cd-del]') : null;
      if (!b) return;
      var slug = b.getAttribute('data-slug');
      var row = null;
      cartGet().forEach(function (x) { if (x.slug === slug) row = x; });
      var q = row ? (row.qty || 1) : 1;
      if (b.hasAttribute('data-cd-inc')) cartQty(slug, q + 1);
      else if (b.hasAttribute('data-cd-dec')) { if (q <= 1) cartDrop(slug); else cartQty(slug, q - 1); }
      else cartDrop(slug);
      cdPaint();
    });
    return true;
  }

  function cdPaint() {
    if (!cdBody) return;
    var lines = cartLines();
    if (!lines.length) {
      cdBody.innerHTML = '<p class="cd-empty">' + t('cartEmpty') + '</p>';
    } else {
      cdBody.innerHTML = lines.map(function (it) {
        var p = it.p;
        return '<div class="cd-row">' +
          '<a href="#/p/' + esc(p.slug) + '" data-cd-close><img src="' + imgSrc(imgList(p)[0]) + '" alt="" width="56" height="70" loading="lazy"></a>' +
          '<div class="cd-main">' +
            '<a class="cd-name" href="#/p/' + esc(p.slug) + '" data-cd-close>' + esc(pName(p)) + '</a>' +
            '<span class="cd-meta">' + esc(catName(p.cat)) + (p.code ? ' · ' + esc(p.code) : '') + '</span>' +
            '<div class="cd-qty">' +
              '<button type="button" data-cd-dec data-slug="' + esc(p.slug) + '" aria-label="-">−</button>' +
              '<span>' + num(it.qty) + '</span>' +
              '<button type="button" data-cd-inc data-slug="' + esc(p.slug) + '" aria-label="+">+</button>' +
            '</div>' +
            '<button type="button" class="cd-del" data-cd-del data-slug="' + esc(p.slug) + '">' + t('cartRemove') + '</button>' +
          '</div>' +
          '<div class="cd-price">' + (p.price == null ? t('priceAsk') : money(p.price * it.qty) + ' ' + t('currency')) + '</div>' +
        '</div>';
      }).join('');
    }
    if (cdTotal) cdTotal.textContent = money(cartSum()) + ' ' + t('currency');
    var co = document.getElementById('cdCheckout');
    if (co) co.hidden = !lines.length;
  }

  /* أي انتقال لصفحة تانية من جوه الدرج بيقفله، عشان ما يغطّيش الصفحة الجديدة */
  window.addEventListener('hashchange', function () { if (cdOpen) cdClose(); });

  function cdOpenFn() {
    if (!cdEl && !cdInit()) return;
    cdPaint();
    cdEl.hidden = false;
    document.body.classList.add('is-locked');
    window.requestAnimationFrame(function () { cdEl.classList.add('is-open'); });
    cdOpen = true;
  }

  function cdClose() {
    if (!cdEl) return;
    cdEl.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    cdOpen = false;
    window.setTimeout(function () { if (!cdOpen) cdEl.hidden = true; }, 200);
  }

  /* ---------------- صفحة السلة ---------------- */
  function viewCart() {
    var lines = cartLines();
    if (!lines.length) {
      return '<div class="wrap"><nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + t('cart') + '</span></nav>' +
        '<div class="empty"><h1>' + t('cartEmpty') + '</h1><p>' + t('cartEmptyP') + '</p>' +
        '<a class="btn btn-ink" href="#/c/all">' + t('ctaBrowse') + '</a></div></div>';
    }
    var rows = lines.map(function (it) {
      var p = it.p;
      return '<div class="cart-row" data-slug="' + esc(p.slug) + '">' +
        '<a class="cart-thumb" href="#/p/' + esc(p.slug) + '"><img src="' + imgSrc(imgList(p)[0]) + '" alt=""></a>' +
        '<div class="cart-main">' +
          '<a class="cart-name" href="#/p/' + esc(p.slug) + '">' + esc(pName(p)) + '</a>' +
          '<span class="cart-meta">' + esc(catName(p.cat)) + (p.code ? ' · ' + esc(p.code) : '') + '</span>' +
          (inStock(p) ? '' : '<span class="cart-oos">' + t('outOfStock') + '</span>') +
          '<div class="cart-controls">' +
            '<div class="qty"><button type="button" data-dec aria-label="-">−</button>' +
            '<span>' + num(it.qty) + '</span>' +
            '<button type="button" data-inc aria-label="+">+</button></div>' +
            '<button type="button" class="cart-del" data-del>' + t('cartRemove') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="cart-price">' + (p.price == null
          ? '<b class="ask">' + t('priceAsk') + '</b>'
          : '<b>' + money(p.price * it.qty) + '</b><span>' + t('currency') + '</span>') + '</div>' +
      '</div>';
    }).join('');

    return '<div class="wrap"><nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + t('cart') + '</span></nav>' +
      '<div class="page-head"><span class="eyebrow">' + t('cart') + '</span><h1>' + t('cartTitle') + '</h1><p>' + t('cartSub') + '</p></div>' +
      '<div class="cart-wrap">' +
        '<div class="cart-list">' + rows + '</div>' +
        '<aside class="cart-sum">' +
          '<div class="sum-row"><span>' + t('cartSubtotal') + '</span><b>' + money(cartSum()) + ' ' + t('currency') + '</b></div>' +
          '<p class="sum-note">' + t('cartShippingNote') + '</p>' +
          (hasOutOfStock()
            ? '<p class="cart-oos-msg">' + t('cartOutOfStock') + '</p>' +
              '<a class="btn btn-wa btn-block" href="' + waLink(MSG.generic()) + '" target="_blank" rel="noopener">' + ICO.wa + t('orderTalk') + '</a>'
            : '<a class="btn btn-ink btn-block" href="#/checkout">' + t('cartCheckout') + '</a>') +
          '<a class="btn btn-ghost btn-block" href="#/c/all" style="margin-top:8px">' + t('cartContinue') + '</a>' +
        '</aside>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- إتمام الطلب ---------------- */
  function viewCheckout() {
    if (!BEITAK.configured()) {
      return '<div class="wrap"><div class="empty"><h1>' + t('notConfiguredT') + '</h1><p>' + t('notConfiguredP') + '</p>' +
        '<a class="btn btn-ink" href="#/admin">' + t('admSetupH') + '</a></div></div>';
    }
    if (!cartLines().length) {
      return '<div class="wrap"><div class="empty"><h1>' + t('cartEmpty') + '</h1><p>' + t('cartEmptyP') + '</p>' +
        '<a class="btn btn-ink" href="#/c/all">' + t('ctaBrowse') + '</a></div></div>';
    }
    if (hasOutOfStock()) {
      return '<div class="wrap"><div class="empty"><h1>' + t('outOfStock') + '</h1>' +
        '<p>' + t('cartOutOfStock') + '</p>' +
        '<a class="btn btn-ghost" href="#/cart">' + t('cart') + '</a></div></div>';
    }
    var unpriced = cartLines().filter(function (it) { return it.p.price == null; });
    if (unpriced.length) {
      return '<div class="wrap"><div class="empty"><h1>' + t('checkoutUnpricedT') + '</h1>' +
        '<p>' + esc(unpriced.map(function (it) { return pName(it.p); }).join('، ')) + '</p>' +
        '<p>' + t('checkoutUnpricedP') + '</p>' +
        '<a class="btn btn-wa" href="' + waLink(MSG.generic()) + '" target="_blank" rel="noopener">' + ICO.wa + t('orderTalk') + '</a></div></div>';
    }
    /* الشراء مش محتاج حساب: الاسم والموبايل يكفوا */
    var me = DB.me || { fullName: '', phone: '' };
    var lines = cartLines().map(function (it) {
      return '<li><span>' + esc(pName(it.p)) + ' × ' + num(it.qty) + '</span><b>' +
        (it.p.price == null ? t('priceAsk') : money(it.p.price * it.qty) + ' ' + t('currency')) + '</b></li>';
    }).join('');

    return '<div class="wrap"><nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><a href="#/cart">' + t('cart') + '</a><i>/</i><span>' + t('checkoutTitle') + '</span></nav>' +
      '<div class="page-head"><span class="eyebrow">' + t('cartCheckout') + '</span><h1>' + t('checkoutTitle') + '</h1><p>' + t('checkoutSub') + '</p></div>' +
      '<div class="checkout-wrap">' +
        '<form class="form-card" id="checkoutForm" novalidate>' +
          '<div class="hp-field" aria-hidden="true"><label for="ck-hp">Website</label><input id="ck-hp" type="text" tabindex="-1" autocomplete="off"></div>' +
          '<div class="field" id="c-name"><label for="ck-name">' + t('checkoutName') + '</label>' +
            '<input id="ck-name" type="text" autocomplete="name" value="' + esc(me.fullName) + '"><span class="err">' + t('errName') + '</span></div>' +
          '<div class="field" id="c-phone"><label for="ck-phone">' + t('checkoutPhone') + '</label>' +
            '<input id="ck-phone" type="tel" dir="ltr" autocomplete="tel" value="' + esc(me.phone) + '" placeholder="01xxxxxxxxx"><span class="err">' + t('errPhone') + '</span></div>' +
          '<div class="field" id="c-city"><label for="ck-city">' + t('checkoutCity') + '</label>' +
            '<select id="ck-city" autocomplete="address-level1"><option value="">' + t('phGovPick') + '</option>' +
              GOVS.map(function (g) { return '<option value="' + esc(g[0]) + '">' + esc(LANG === 'en' ? g[1] : g[0]) + '</option>'; }).join('') +
            '</select><span class="err">' + t('errGov') + '</span></div>' +
          '<div class="field"><label for="ck-addr">' + t('checkoutAddress') + '</label>' +
            '<textarea id="ck-addr" rows="2" placeholder="' + t('phNotes') + '"></textarea></div>' +
          '<div class="field"><label for="ck-notes">' + t('checkoutNotes') + ' <small>' + t('optional') + '</small></label>' +
            '<input id="ck-notes" type="text"></div>' +
          '<div class="form-actions"><button class="btn btn-ink btn-block" type="submit" id="ckSubmit">' + t('checkoutSubmit') + '</button></div>' +
          '<p class="hint" id="ckErr" hidden></p>' +
        '</form>' +
        '<aside class="cart-sum">' +
          '<h2 class="sum-h">' + t('orderItems') + '</h2>' +
          '<ul class="sum-list">' + lines + '</ul>' +
          '<div class="sum-row"><span>' + t('cartSubtotal') + '</span><b>' + money(cartSum()) + ' ' + t('currency') + '</b></div>' +
          '<p class="sum-note">' + t('cartShippingNote') + '</p>' +
        '</aside>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- حسابي ---------------- */
  function viewAccount(params) {
    var next = params && params.get('next');
    if (!BEITAK.configured()) {
      return '<div class="wrap"><div class="empty"><h1>' + t('notConfiguredT') + '</h1><p>' + t('notConfiguredP') + '</p>' +
        '<a class="btn btn-ink" href="#/admin">' + t('admSetupH') + '</a></div></div>';
    }
    if (DB.me) {
      var orders = DB.myOrders;
      var list;
      if (orders === null) {
        list = DB.failed.myOrders ? '' : '<p class="muted">' + t('admPending') + '</p>';
        need('myOrders', function () { return BEITAK.myOrders(); });
      } else if (!orders.length) {
        list = '<p class="muted">' + t('noOrders') + '</p>';
      } else {
        list = '<div class="order-list">' + orders.map(function (o) {
          return '<a class="order-row" href="#/order/' + o.id + '">' +
            '<div><b>#' + esc(o.order_no || '') + '</b><span>' + fmtDate(o.created_at) + '</span></div>' +
            '<div class="order-meta"><span class="badge s-' + esc(o.status) + '">' + statusLabel(o.status) + '</span>' +
            '<b>' + money(o.total) + ' ' + t('currency') + '</b></div>' +
          '</a>';
        }).join('') + '</div>';
      }
      return '<div class="wrap"><nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + t('accountTitle') + '</span></nav>' +
        '<div class="page-head"><span class="eyebrow">' + t('accountTitle') + '</span><h1>' + esc(DB.me.fullName || DB.me.email) + '</h1>' +
        '<p>' + esc(DB.me.email) + ' · ' + roleLabel(DB.me.role) + '</p></div>' +
        '<div class="account-acts"><button type="button" class="btn btn-ghost btn-sm" id="accOut">' + t('accountSignout') + '</button>' +
        (BEITAK.isStaff(DB.me.role) ? '<a class="btn btn-ghost btn-sm" href="#/admin">' + t('admTitle') + '</a>' : '') + '</div>' +
        '<h2 class="sec-h">' + t('myOrders') + '</h2>' + list +
      '</div>';
    }
    return '<div class="wrap"><nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + t('accountTitle') + '</span></nav>' +
      '<div class="account-wrap">' +
        '<div class="page-head"><span class="eyebrow">' + t('accountTitle') + '</span><h1>' + t('accountTitle') + '</h1><p>' + t('accountSub') + '</p></div>' +
        '<form class="form-card" id="authForm" data-next="' + esc(next || '') + '" novalidate>' +
          '<div class="tabs" id="authTabs">' +
            '<button type="button" class="tab is-on" data-tab="in">' + t('accountLogin') + '</button>' +
            '<button type="button" class="tab" data-tab="up">' + t('accountSignup') + '</button>' +
          '</div>' +
          '<div class="field" id="a-name-wrap" hidden><label for="au-name">' + t('accountName') + '</label>' +
            '<input id="au-name" type="text" autocomplete="name"></div>' +
          '<div class="field" id="a-phone-wrap" hidden><label for="au-phone">' + t('accountPhone') + '</label>' +
            '<input id="au-phone" type="tel" dir="ltr" autocomplete="tel" placeholder="01xxxxxxxxx"></div>' +
          '<div class="field" id="a-email"><label for="au-email">' + t('accountEmail') + '</label>' +
            '<input id="au-email" type="email" dir="ltr" autocomplete="email"><span class="err">' + t('errEmail') + '</span></div>' +
          '<div class="field" id="a-pass"><label for="au-pass">' + t('accountPass') + '</label>' +
            '<input id="au-pass" type="password" dir="ltr" autocomplete="current-password"><span class="err">' + t('errPass') + '</span></div>' +
          '<div class="form-actions"><button class="btn btn-ink btn-block" type="submit" id="auSubmit">' + t('accountLogin') + '</button></div>' +
          '<p class="hint" id="auMsg" hidden></p>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- صفحة طلب ---------------- */
  function viewOrder(id) {    if (!BEITAK.configured()) {
      return '<div class="wrap"><div class="empty"><h1>' + t('notConfiguredT') + '</h1><p>' + t('notConfiguredP') + '</p></div></div>';
    }
    var o = DB.order;
    if (!o || o.id !== id) {
      need('order', function () { return BEITAK.getOrder(id); });
      if (DB.failed.order) {
        /* الزائر مش مسموح له يقرا الطلب من جهاز تاني: بنقوله حاجة مفيدة بدل رسالة قاعدة البيانات */
        return '<div class="wrap"><div class="empty"><h1>' + t('orderGuestT') + '</h1>' +
          '<p>' + t('orderGuestP') + '</p>' +
          '<p><a class="btn btn-wa" href="' + waLink(MSG.generic()) + '" target="_blank" rel="noopener">' + ICO.wa + t('orderTalk') + '</a></p></div></div>';
      }
      return '<div class="wrap"><div class="empty"><p class="muted">' + t('admPending') + '</p></div></div>';
    }
    var items = (o.order_items || []).map(function (it) {
      return '<li><span>' + esc(pick(it.name_ar, it.name_en)) + ' × ' + num(it.qty) + '</span><b>' +
        money(it.line_total != null ? it.line_total : (it.unit_price * it.qty)) + ' ' + t('currency') + '</b></li>';
    }).join('');
    var waMsg = (LANG === 'en' ? 'Hello Beitak, about order #' : 'مرحبًا بيتك، بخصوص طلب رقم ') + (o.order_no || '');
    var guest = !DB.me;
    return '<div class="wrap"><nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i>' +
      (guest ? '' : '<a href="#/account">' + t('accountTitle') + '</a><i>/</i>') +
      '<span>#' + esc(o.order_no || '') + '</span></nav>' +
      '<div class="page-head"><span class="eyebrow">' + t('orderTitle') + ' #' + esc(o.order_no || '') + '</span>' +
      '<h1>' + t('orderPlaced') + '</h1><p>' + t('orderPlacedP') + '</p></div>' +
      '<div class="order-box">' +
        '<div class="order-top"><span class="badge s-' + esc(o.status) + '">' + statusLabel(o.status) + '</span>' +
        '<span class="muted">' + fmtDate(o.created_at) + '</span></div>' +
        '<ul class="sum-list">' + items + '</ul>' +
        (Number(o.shipping)
          ? '<div class="sum-row"><span>' + t('cartSubtotal') + '</span><b>' + money(o.subtotal) + ' ' + t('currency') + '</b></div>' +
            '<div class="sum-row"><span>' + t('secShipEyebrow') + '</span><b>' + money(o.shipping) + ' ' + t('currency') + '</b></div>'
          : '<div class="sum-row"><span>' + t('cartSubtotal') + '</span><b>' + money(o.subtotal) + ' ' + t('currency') + '</b></div>') +
        '<div class="sum-row is-total"><span>' + t('orderTotal') + '</span><b>' + money(o.total) + ' ' + t('currency') + '</b></div>' +
        (Number(o.shipping) ? '' : '<p class="sum-note">' + t('shipLater') + '</p>') +
        '<div class="order-acts">' +
          '<a class="btn btn-wa" href="' + waLink(waMsg) + '" target="_blank" rel="noopener">' + ICO.wa + t('orderTalk') + '</a>' +
          (guest
            ? '<a class="btn btn-ghost" href="#/c/all">' + t('cartContinue') + '</a>'
            : '<a class="btn btn-ghost" href="#/account">' + t('orderBack') + '</a>') +
        '</div>' +
        '<div class="order-keep">' +
          '<p>' + t('orderKeepP') + '</p>' +
          '<div class="keep-row">' +
            '<input id="ordLink" dir="ltr" readonly value="' + esc(orderUrl(o.id)) + '" aria-label="' + esc(t('orderKeepP')) + '">' +
            '<button type="button" class="btn btn-ink btn-sm" id="ordCopy" data-copy-order="' + esc(orderUrl(o.id)) + '">' + t('orderCopy') + '</button>' +
          '</div>' +
          '<a class="btn btn-wa btn-block keep-wa" href="' + waLink(MSG.orderLink(o)) + '" target="_blank" rel="noopener">' + ICO.wa + t('orderSendWa') + '</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function initCart() {
    var list = document.querySelector('.cart-list');
    if (!list) return;
    list.addEventListener('click', function (e) {
      var row = e.target.closest ? e.target.closest('.cart-row') : null;
      if (!row) return;
      var slug = row.getAttribute('data-slug');
      var cur = 0;
      cartGet().forEach(function (x) { if (x.slug === slug) cur = x.qty || 1; });
      if (e.target.closest('[data-inc]')) { cartQty(slug, cur + 1); render(); }
      else if (e.target.closest('[data-dec]')) { cartQty(slug, Math.max(1, cur - 1)); render(); }
      else if (e.target.closest('[data-del]')) { cartDrop(slug); render(); }
    });
  }
  /* بعد ما الطلب يتكتب: بنجيب نسخته الكاملة من السيرفر (بالقطع والإجمالي) ونعيد الرسم.
     كده صفحة التأكيد عمرها ما تورّي صفر قطع حتى لو رد الإدخال ناقص أو قديم. */
  function confirmFromServer(order) {
    if (!order || !order.id || !BEITAK.getOrder) return;
    BEITAK.getOrder(order.id).then(function (full) {
      if (!full || full.id !== order.id) return;
      DB.order = full;
      if (location.hash.indexOf(order.id) > -1) render();
    }).catch(function () {});
  }

  /* بحث المعرض: بيفلتر الكروت اللي مرسومة أصلاً — مفيش أي طلب للسيرفر ولا إعادة رسم */
  function initCatSearch() {
    var box = document.getElementById('catSearch');
    if (!box) return;
    var grid = document.getElementById('catGrid');
    var meta = document.getElementById('searchMeta');
    var empty = document.getElementById('searchEmpty');
    var clear = document.getElementById('catSearchClear');
    var allBtn = document.getElementById('catSearchAll');
    var timer = null;
    function run() {
      var q = normTxt(box.value);
      var cards = grid ? grid.querySelectorAll('.card') : [];
      var shown = 0;
      for (var i = 0; i < cards.length; i++) {
        var hit = !q || String(cards[i].getAttribute('data-s') || '').indexOf(q) > -1;
        cards[i].hidden = !hit;
        if (hit) shown++;
      }
      if (clear) clear.hidden = !q;
      if (meta) {
        meta.hidden = !q;
        meta.textContent = q ? num(shown) + ' ' + t('searchCount') : '';
      }
      if (empty) empty.hidden = !(q && !shown);
      if (grid) grid.hidden = !!(q && !shown);
    }
    box.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 120);
    });
    box.addEventListener('search', run);
    if (clear) clear.addEventListener('click', function () { box.value = ''; run(); box.focus(); });
    if (allBtn) allBtn.addEventListener('click', function () { box.value = ''; run(); box.focus(); });
    /* الرجوع للصفحة بنفس الكلمة: بنعيد الفلتر على طول */
    run();
  }

  function initCheckout() {
    var form = document.getElementById('checkoutForm');
    if (!form) return;
    /* فحص بسيط للبوتات: حقل مخفي + مدة تعبئة قصيرة جدًا */
    var formAt = Date.now();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('ck-name').value.trim();
      var phone = document.getElementById('ck-phone').value.trim();
      var city = document.getElementById('ck-city').value.trim();
      var addr = document.getElementById('ck-addr').value.trim();
      var notes = document.getElementById('ck-notes').value.trim();
      var hp = document.getElementById('ck-hp');
      var tooFast = (Date.now() - formAt) < 1200;
      if ((hp && hp.value.trim() !== '') || tooFast) {
        var box = document.getElementById('ckErr');
        if (box) { box.textContent = t('botBlock'); box.hidden = false; }
        return;
      }
      var okName = name.length >= 2;
      var okPhone = /^01[0125]\d{8}$/.test(phone.replace(/[\s\-()]/g, '').replace(/^\+?20/, '0'));
      document.getElementById('c-name').classList.toggle('has-err', !okName);
      document.getElementById('c-phone').classList.toggle('has-err', !okPhone);
      if (!okName || !okPhone) return;
      var items = cartLines().map(function (it) {
        return {
          id: it.p.id || null, code: it.p.code, nameAr: it.p.nameAr, nameEn: it.p.nameEn,
          price: it.p.price, qty: it.qty
        };
      });
      /* سلة فاضية = مفيش طلب: مرفوض هنا كمان مش على السيرفر بس */
      if (!items.length) {
        var eBox = document.getElementById('ckErr');
        if (eBox) { eBox.textContent = t('checkoutEmpty'); eBox.hidden = false; }
        return;
      }
      /* من أول لمسة: الزرار مقفول ومكتوب عليه إن الشغل ماشي، مش شاشة ساكنة */
      var btn = document.getElementById('ckSubmit');
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      btn.textContent = t('checkoutSending');
      var info = { name: name, phone: phone, city: city, address: addr, notes: notes };
      var send = DB.me ? BEITAK.placeOrder(items, info) : BEITAK.placeGuestOrder(items, info);
      send
        .then(function (order) {
          DB.order = order;
          cartSet([]);
          DB.myOrders = null;
          location.hash = '#/order/' + order.id;
          /* رد الإدخال لو جاي كامل (بالقطع والإجمالي) بنستخدمه على طول — رحلة واحدة للسيرفر.
             ولو ناقص بس، وقتها بنقرا الطلب تاني عشان الصفحة ما تورّي صفر قطع. */
          if (!order.order_items || !order.order_items.length || !Number(order.total)) confirmFromServer(order);
        })
        .catch(function (err) {
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
          btn.textContent = t('checkoutSubmit');
          var el = document.getElementById('ckErr');
          /* الانقطاع أو أي فشل: رسالة واضحة والبيانات بتفضل مكانها */
          var offline = (typeof navigator !== 'undefined' && navigator.onLine === false) ||
            (err && /Failed to fetch|NetworkError|ERR_INTERNET|load failed/i.test(String(err.message || err)));
          if (el) {
            el.textContent = offline ? t('checkoutOffline') : (t('checkoutFail') + dbErrText(err));
            el.hidden = false;
          }
        });
    });
  }
  function initAccount() {
    var form = document.getElementById('authForm');
    if (!form) return;
    var mode = 'in';
    /* رابط دعوة المورد: بيفتح حساب جديد وإيميله متكتوب */
    var wm = /[?&]welcome=([^&#]*)/.exec(location.search);
    if (wm && wm[1] && wm[1] !== '1') {
      var em = document.getElementById('au-email');
      if (em) { em.value = decodeURIComponent(wm[1]); mode = 'up'; }
    }
    var tabs = document.getElementById('authTabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-tab]') : null;
        if (!b) return;
        mode = b.getAttribute('data-tab');
        tabs.querySelectorAll('.tab').forEach(function (t2) { t2.classList.toggle('is-on', t2 === b); });
        document.getElementById('a-name-wrap').hidden = mode !== 'up';
        document.getElementById('a-phone-wrap').hidden = mode !== 'up';
        document.getElementById('auSubmit').textContent = mode === 'up' ? t('accountSignup') : t('accountLogin');
        document.getElementById('au-pass').setAttribute('autocomplete', mode === 'up' ? 'new-password' : 'current-password');
      });
    }
    if (mode === 'up' && tabs) {
      var upTab = tabs.querySelector('[data-tab="up"]');
      if (upTab) upTab.click();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('au-email').value.trim();
      var pass = document.getElementById('au-pass').value;
      var name = (document.getElementById('au-name').value || '').trim();
      var phone = (document.getElementById('au-phone').value || '').trim();
      var msg = document.getElementById('auMsg');
      var okEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
      var okPass = pass.length >= 6;
      var okName = mode !== 'up' || name.length >= 2;
      document.getElementById('a-email').classList.toggle('has-err', !okEmail);
      document.getElementById('a-pass').classList.toggle('has-err', !okPass);
      if (!okEmail || !okPass || !okName) return;
      var btn = document.getElementById('auSubmit');
      btn.disabled = true;
      var go = function () {
        refreshMe();
        var next = form.getAttribute('data-next');
        if (next === 'checkout') location.hash = '#/checkout';
      };
      var done = function () {
        btn.disabled = false;
        if (msg) msg.hidden = true;
        go();
      };
      var fail = function (err) {
        btn.disabled = false;
        if (msg) { msg.textContent = t(mode === 'up' ? 'errSignup' : 'errLogin'); msg.hidden = false; }
      };
      if (mode === 'up') {
        BEITAK.signUp(email, pass, name, phone).then(function (res) {
          if (res && res.session) done();
          else {
            btn.disabled = false;
            if (msg) { msg.textContent = t('signupCheckEmail'); msg.hidden = false; }
          }
        }).catch(fail);
      } else {
        BEITAK.signIn(email, pass).then(done).catch(fail);
      }
    });
    var out = document.getElementById('accOut');
    if (out) out.addEventListener('click', function () {
      BEITAK.signOut().then(function () {
        DB.me = null; DB.myOrders = null; render();
      });
    });
  }

  /* ==================================================================
     لوحة التحكم بقت في ملف لوحدها: assets/js/app-admin.js
     بتتحمّل بس لما حد يفتح #/admin أو #/supplier، عشان صفحات المعرض
     متحملش كود الإدارة معاها.
  ================================================================== */
  function adminMod() { return (window.BK && window.BK.admin) || null; }

  function viewAdmin(mode) {
    var m = adminMod();
    if (m) return m.view(mode);
    return '<div class="wrap" style="padding:80px 20px;text-align:center">' +
      '<span class="eyebrow">' + t('admPending') + '</span></div>';
  }

  function initAdmin() {
    var m = adminMod();
    if (m) m.init();
  }

  /* ---------------- الراوتر ---------------- */
  function parse() {
    var raw = location.hash.replace(/^#\/?/, '');
    var qs = '';
    var qi = raw.indexOf('?');
    if (qi > -1) { qs = raw.slice(qi + 1); raw = raw.slice(0, qi); }
    return { parts: raw.split('/').filter(Boolean), params: new URLSearchParams(qs) };
  }

  var lastKey = '';
  var scrollMem = {};
  var navBack = false;
  window.addEventListener('popstate', function () { navBack = true; });

  /* الصفحات اللي محتاجة تسجيل دخول محتاجة مكتبة Supabase، بنحمّلها وقت الطلب */
  var NEEDS_LIB = { account: 1, admin: 1, order: 1, checkout: 1, supplier: 1 };

  function render() {
    var r = parse();
    var p0 = r.parts[0] || '';
    /* مفتاح الصفحة الحالية: بنستخدمه عشان نعرف إحنا في صفحة جديدة ولا نفس الصفحة */
    var routeKey = r.parts.join('/') + (r.params.toString() ? '?' + r.params.toString() : '');
    var prevY = window.scrollY || window.pageYOffset || 0;

    var isAdmRoute = (p0 === 'admin' || p0 === 'supplier');

    /* لوحة التحكم: بنحمّل المكتبة وكود اللوحة بالتوازي، وبنرسم هيكل اللوحة
       على طول بدل شاشة انتظار، عشان الصفحة تبان مستخدمة قبل ما الشبكة تخلص */
    if (isAdmRoute) {
      if (!BEITAK.libReady() && !DB.libFailed && !DB.libLoading) {
        DB.libLoading = true;
        BEITAK.ensureClient().catch(function () { DB.libFailed = true; }).then(function () {
          DB.libLoading = false;
          render();
        });
      }
      if (!adminMod() && !DB.adminFailed && !DB.adminLoading) {
        DB.adminLoading = true;
        var impP = window.BKImport ? Promise.resolve() : loadScript('assets/js/import.js?v=' + APP_VER);
        impP.catch(function () { /* الاستيراد مالوش لازمة للوحة، بنكمل */ })
          .then(function () { return loadScript('assets/js/app-admin.js?v=' + APP_VER); })
          .catch(function () { DB.adminFailed = true; }).then(function () {
            DB.adminLoading = false;
            render();
          });
      }
      if (!BEITAK.libReady() || !adminMod()) {
        app.innerHTML = hasSessionKey() ? admSkeletonHtml()
          : '<div class="wrap" style="padding:80px 20px;text-align:center"><span class="eyebrow">' + t('admPending') + '</span></div>';
        bindAdmSkeleton();
        return;
      }
    } else if (NEEDS_LIB[p0] && !BEITAK.libReady() && !DB.libFailed) {
      if (!DB.libLoading) {
        DB.libLoading = true;
        BEITAK.ensureClient().catch(function () { DB.libFailed = true; }).then(function () {
          DB.libLoading = false;
          render();
        });
      }
      app.innerHTML = '<div class="wrap" style="padding:80px 20px;text-align:center">' +
        '<span class="eyebrow">' + t('admPending') + '</span></div>';
      return;
    }
    var brand = pick(STORE.nameAr, STORE.nameEn);
    var html = '';
    var title = brand;
    var hasBar = false;
    var isAdmin = false;

    if (!p0) {
      html = viewHome();
    } else if (p0 === 'c') {
      html = viewCategory(r.parts[1] || 'all');
      var c = cat(r.parts[1]);
      title = (c ? pick(c.nameAr, c.nameEn) : t('allProducts')) + ' — ' + brand;
    } else if (p0 === 'p') {
      html = viewProduct(r.parts[1] || '');
      var pp = prod(r.parts[1]);
      if (pp) { title = pName(pp) + ' — ' + brand; hasBar = true; }
    } else if (p0 === 'cart') {
      html = viewCart();
      title = t('cart') + ' — ' + brand;
    } else if (p0 === 'checkout') {
      html = viewCheckout();
      title = t('checkoutTitle') + ' — ' + brand;
    } else if (p0 === 'account') {
      html = viewAccount(r.params);
      title = t('accountTitle') + ' — ' + brand;
    } else if (p0 === 'order') {
      html = viewOrder(r.parts[1] || '');
      title = t('orderTitle') + ' — ' + brand;
    } else if (p0 === 'quote') {
      html = viewQuote(r.params);
      title = t('quoteEyebrow') + ' — ' + brand;
    } else if (p0 === 'shipping') {
      html = viewShipping();
      title = t('navShipping') + ' — ' + brand;
    } else if (p0 === 'admin') {
      /* لو فيه كاش من زيارة قريبة، بنرسم الصفوف على طول وبنحدّث في الخلفية */
      if (DB.adminProducts === null) {
        var cachedAdm = admCacheRead();
        if (cachedAdm) {
          DB.adminProducts = cachedAdm;
          BEITAK.listProductsAdmin().then(function (rows) {
            DB.adminProducts = rows; admCacheWrite(rows); render();
          }).catch(function () {});
        }
      }
      html = viewAdmin();
      title = t('admTitle') + ' — ' + brand;
      isAdmin = true;
    } else if (p0 === 'supplier') {
      html = viewAdmin('supplier');
      title = t('supTitle') + ' — ' + brand;
      isAdmin = true;
    } else {
      html = view404();
    }

    app.innerHTML = html;
    document.title = title;
    document.body.classList.toggle('has-buybar', hasBar);
    document.body.classList.toggle('is-admin', isAdmin);

    /* كل صفحة جديدة تفتح من فوق. الرجوع بالزرار بيرجّع مكان التمرير اللي كان فيه */
    if (routeKey !== lastKey) {
      scrollMem[lastKey] = prevY;
      if (navBack) {
        window.scrollTo(0, scrollMem[routeKey] || 0);
      } else {
        window.scrollTo(0, 0);
      }
      lastKey = routeKey;
      navBack = false;
    }

    afterRender();
  }

  function afterRender() {
    var els = app.querySelectorAll('.rv');
    window.setTimeout(function () {
      els.forEach(function (el) { el.classList.add('in'); });
    }, 1400);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      els.forEach(function (el) { io.observe(el); });
    } else {
      els.forEach(function (el) { el.classList.add('in'); });
    }

    var galMain = document.getElementById('galMain');
    if (galMain) {
      var img = galMain.querySelector('img');
      app.querySelectorAll('.gal-thumb').forEach(function (btn) {
        btn.addEventListener('click', function () {
          img.src = btn.getAttribute('data-img');
          app.querySelectorAll('.gal-thumb').forEach(function (b) { b.classList.remove('is-on'); });
          btn.classList.add('is-on');
        });
      });
    }

    var form = document.getElementById('quoteForm');
    if (form) initQuote(form);

    initCatSearch();
    initCart();
    initCheckout();
    initAccount();
    initAdmin();
    updateCartBadge();
  }

  function initQuote(form) {
    var send = document.getElementById('qSend');
    var pv = document.getElementById('pvText');
    var fields = {
      name: form.querySelector('#q-name'),
      phone: form.querySelector('#q-phone'),
      city: form.querySelector('#q-city'),
      need: form.querySelector('#q-need'),
      notes: form.querySelector('#q-notes')
    };

    function clean(v) { return v.replace(/\s+/g, ' ').trim(); }
    function state() {
      return {
        name: clean(fields.name.value),
        phone: clean(fields.phone.value),
        city: clean(fields.city.value),
        need: clean(fields.need.value),
        notes: clean(fields.notes.value)
      };
    }
    function phoneOk(v) {
      var d = v.replace(/[\s\-()]/g, '').replace(/^\+?20/, '0');
      return /^01[0125]\d{8}$/.test(d);
    }
    function update() {
      var f = state();
      var text = MSG.quote({
        name: f.name || '—', phone: f.phone || '—', city: f.city,
        need: f.need || '—', notes: f.notes
      });
      pv.textContent = text;
      send.href = waLink(text);
    }
    function validate() {
      var f = state();
      var ok = true;
      document.getElementById('f-name').classList.toggle('has-err', f.name.length < 2);
      if (f.name.length < 2) ok = false;
      document.getElementById('f-phone').classList.toggle('has-err', !phoneOk(f.phone));
      if (!phoneOk(f.phone)) ok = false;
      document.getElementById('f-need').classList.toggle('has-err', f.need.length < 3);
      if (f.need.length < 3) ok = false;
      return ok;
    }

    Object.keys(fields).forEach(function (k) {
      fields[k].addEventListener('input', function () {
        update();
        var wrap = fields[k].closest('.field');
        if (wrap && wrap.classList.contains('has-err')) validate();
      });
    });

    send.addEventListener('click', function (e) {
      if (!validate()) {
        e.preventDefault();
        var first = form.querySelector('.has-err input, .has-err textarea');
        if (first) first.focus();
      }
    });

    update();
  }

  /* ---------------- الهيدر والفوتر ---------------- */
  function buildChrome() {
    var nav = document.getElementById('sheetNav');
    nav.innerHTML = CATEGORIES.map(function (c) {
      return '<a href="#/c/' + c.slug + '" data-close-sheet>' + esc(pick(c.nameAr, c.nameEn)) +
        '<small>' + num(inCat(c.slug).length) + '</small></a>';
    }).join('') + '<a href="#/c/all" data-close-sheet>' + t('allProducts') + '<small>' + num(ITEMS.length) + '</small></a>';

    var foot = document.getElementById('footCats');
    foot.innerHTML = CATEGORIES.map(function (c) {
      return '<a href="#/c/' + c.slug + '">' + esc(pick(c.nameAr, c.nameEn)) + '</a>';
    }).join('') + '<a href="#/c/all">' + t('allProducts') + '</a>';

    document.querySelectorAll('[data-wa-generic]').forEach(function (a) {
      a.setAttribute('href', waLink(MSG.generic()));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });

    var brandLink = document.querySelector('.brand');
    if (brandLink) {
      brandLink.setAttribute('aria-label', pick(STORE.nameAr + ' — الرئيسية', STORE.nameEn + ' — home'));
    }
  }

  var menuBtn = document.getElementById('menuBtn');
  var sheetX = document.getElementById('sheetX');

  function openSheet() {
    sheet.hidden = false;
    document.body.classList.add('is-locked');
    menuBtn.setAttribute('aria-expanded', 'true');
  }
  function closeSheet() {
    sheet.hidden = true;
    document.body.classList.remove('is-locked');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  menuBtn.addEventListener('click', function () {
    if (sheet.hidden) openSheet(); else closeSheet();
  });
  sheetX.addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.closest('[data-close-sheet]')) closeSheet();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  });

  window.addEventListener('scroll', function () {
    head.classList.toggle('is-stuck', window.scrollY > 6);
    document.body.classList.toggle('scrolled', window.scrollY > 420);
  }, { passive: true });

  window.addEventListener('hashchange', render);

  if (/[?&]shot/.test(location.search) || window.matchMedia('print').matches) {
    document.documentElement.classList.add('no-anim');
  }

  var langBtn = document.getElementById('langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(LANG === 'en' ? 'ar' : 'en', true);
    });
  }

  /* المورد اللي جاي من لينك الدعوة بيتودّى على صفحته */
  /* لينك الدعوة بيفتح إنشاء حساب؛ لينك الدخول القديم بيفضل على صفحة المورد */
  if (/[?&]welcome/.test(location.search) && location.hash.indexOf('supplier') < 0 && location.hash.indexOf('account') < 0) {
    location.hash = '#/supplier';
  }

  var qsLang = new URLSearchParams(location.search).get('lang');
  if (qsLang === 'en' || qsLang === 'ar') LANG = qsLang;

  /* إضافة للسلة من أي مكان */
  app.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-add-cart]') : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    /* نفس اللمسة ما تضيفش مرتين (touch + click) */
    if (b.getAttribute('data-busy') === '1') return;
    b.setAttribute('data-busy', '1');
    var p = prod(b.getAttribute('data-add-cart'));
    if (p && !inStock(p)) return;
    cartAdd(b.getAttribute('data-add-cart'), 1);
    cdOpenFn();
    var old = b.innerHTML;
    b.classList.add('is-added');
    if (b.classList.contains('card-add')) b.innerHTML = ICO.check + '<span>' + t('added') + '</span>';
    else b.textContent = t('added');
    window.setTimeout(function () {
      b.innerHTML = old;
      b.classList.remove('is-added');
      b.removeAttribute('data-busy');
    }, 1600);
  });

  /* نسخ لينك الطلب */
  app.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-copy-order]') : null;
    if (!b) return;
    e.preventDefault();
    var url = b.getAttribute('data-copy-order');
    var field = document.getElementById('ordLink');
    /* الطريقة القديمة بتشتغل على أي متصفح، والجديدة بتحاول كمان في الخلفية */
    if (field) {
      field.removeAttribute('readonly');
      field.focus();
      field.select();
      field.setSelectionRange(0, 99999);
      try { document.execCommand('copy'); } catch (err) {}
      field.setAttribute('readonly', 'readonly');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { navigator.clipboard.writeText(url); } catch (err) {}
    }
    var old = b.textContent;
    b.textContent = t('orderCopied');
    b.classList.add('is-added');
    window.setTimeout(function () { b.textContent = old; b.classList.remove('is-added'); }, 1600);
  });

  /* زرار السلة في الهيدر بيفتح الدرج بدل ما ينقل لصفحة السلة */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.cart-btn') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    cdOpenFn();
  });

  /* بيتأكد إن النسخة اللي شغالة هي آخر نسخة منشورة، وبيعيد التحميل مرة واحدة لو لأ */
  /* المورد اللي داخل بلينك الإيميل: بنعلّم الجلسة إن الدخول جاي من لينك،
     عشان بطاقة "حط كلمة السر" تظهر له هو بس، مش لكل مورد عمل حساب بكلمة سر. */
  try {
    var __h = location.hash || '', __s = location.search || '';
    if (/access_token=|type=magiclink|error_description=/.test(__h) || /[?&]code=/.test(__s)) {
      sessionStorage.setItem('bk:otp', '1');
    }
  } catch (e) {}

  (function versionBeacon() {
    if (location.search.indexOf('noreload') > -1) return;
    try {
      fetch('assets/version.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.v || j.v === APP_VER) return;
          if (sessionStorage.getItem('bk:reloaded') === j.v) return;
          sessionStorage.setItem('bk:reloaded', j.v);
          var u = new URL(location.href);
          u.searchParams.set('noreload', '1');
          location.replace(u.toString());
        })
        .catch(function () {});
    } catch (e) {}
  })();

  setLang(LANG, false);
  buildChrome();
  updateCartBadge();
  render();

  /* المعرض بيتخزن على المتصفح: الزيارة التانية بتفتح بالمنتجات فورًا،
     والطلب على الشبكة بيحصل في الخلفية أو بعد دقيقة من آخر تحديث */
  var LS_CAT = 'beitak:catalog:v1';
  var CAT_TTL = 60000;

  function catRead() {
    try {
      var raw = localStorage.getItem(LS_CAT);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || o.v !== 1 || !Array.isArray(o.products) || !o.products.length) return null;
      return o;
    } catch (e) { return null; }
  }

  function catWrite(c) {
    try {
      localStorage.setItem(LS_CAT, JSON.stringify({
        v: 1, t: Date.now(), products: c.products, categories: c.categories
      }));
    } catch (e) {}
  }

  function applyCatalog(c) {
    if (c.products && c.products.length) ITEMS = c.products;
    if (c.categories && c.categories.length) CATS = c.categories;
    DB.catalogTried = true;
    buildChrome();
    render();
  }

  if (BEITAK.configured()) {
    var cached = catRead();
    if (cached) {
      applyCatalog(cached);
      if (Date.now() - cached.t < CAT_TTL) {
        /* لسه جديد: مفيش داعي نطلب من الشبكة */
        var skipFetch = true;
      }
    }
    if (!skipFetch) BEITAK.fetchCatalog().then(function (c) {
      catWrite(c);
      applyCatalog(c);
    }).catch(function (e) {
      DB.catalogTried = true;
      DB.err.catalog = dbErrText(e);
      render();
    });
  }

  /* مكتبة Supabase (٢٢٠ كيلو) مش بتتحمّل غير لو فيه جلسة محفوظة،
       أو أول ما حد يدخل صفحة محتاجة تسجيل دخول. الزائر العادي مينزّلهاش. */
    var hasSession = false;
    try {
      for (var _i = 0; _i < localStorage.length; _i++) {
        var _k = localStorage.key(_i);
        if (/^sb-.*-auth-token/.test(_k)) { hasSession = true; break; }
      }
    } catch (e) {}
    var whenIdle = window.requestIdleCallback || function (f) { return window.setTimeout(f, 1800); };
    if (hasSession) whenIdle(function () {
      BEITAK.ensureClient().then(function (sb) {
        refreshMe();
        if (sb && sb.auth && sb.auth.onAuthStateChange) {
          sb.auth.onAuthStateChange(function (evt) {
            if (evt === 'SIGNED_OUT') {
              DB.me = null; DB.myOrders = null; DB.adminProducts = null; DB.adminOrders = null;
              render();
            } else if ((evt === 'SIGNED_IN' || evt === 'TOKEN_REFRESHED') && !DB.me) {
              refreshMe();
            }
          });
        }
      }).catch(function () {});
    });

  /* كل الدوال المشتركة اللي ملف لوحة التحكم بيستخدمها */
  window.BK = { admin: null, render: render, APP_VER: APP_VER, admSkeleton: admSkeletonHtml, hasSessionKey: hasSessionKey, CATS: CATS, DB: DB, ICO: ICO, IMG: IMG, ITEMS: ITEMS, LANG: LANG, LS_ADMIN: LS_ADMIN, LS_CART: LS_CART, LS_LANG: LS_LANG, LS_PROD: LS_PROD, MSG: MSG, T: T, T2: T2, app: app, applyStatic: applyStatic, card: card, cartAdd: cartAdd, cartCount: cartCount, cartDrop: cartDrop, cartGet: cartGet, cartLines: cartLines, cartQty: cartQty, cartSet: cartSet, cartSum: cartSum, cat: cat, catName: catName, dbErrText: dbErrText, dbLoad: dbLoad, esc: esc, fmtDate: fmtDate, head: head, imgAttr: imgAttr, imgList: imgList, imgSet: imgSet, imgSrc: imgSrc, inCat: inCat, loadProducts: loadProducts, money: money, need: need, num: num, pName: pName, numL: numL, normTxt: normTxt, searchBlob: searchBlob, pick: pick, pieces: pieces, prod: prod, refreshMe: refreshMe, retry: retry, roleLabel: roleLabel, safeUrl: safeUrl, setLang: setLang, sheet: sheet, shipRows: shipRows, specsOf: specsOf, statusLabel: statusLabel, t: t, updateCartBadge: updateCartBadge, view404: view404, viewAccount: viewAccount, viewCart: viewCart, viewCategory: viewCategory, viewCheckout: viewCheckout, viewHome: viewHome, viewOrder: viewOrder, viewProduct: viewProduct, viewQuote: viewQuote, viewShipping: viewShipping, waLink: waLink };
})();
