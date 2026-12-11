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
  var head = document.getElementById('siteHead');
  var sheet = document.getElementById('sheet');

  var LANG = 'ar';
  try { if (localStorage.getItem(LS_LANG) === 'en') LANG = 'en'; } catch (e) {}

  /* المنتجات: النسخة المنشورة، أو اللي متعدلت من لوحة التحكم على المتصفح ده */
  var ITEMS = loadProducts();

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
  function num(n) {
    n = Number(n);
    return LANG === 'en' ? String(n) : String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function pieces(n) {
    n = Number(n);
    if (LANG === 'en') return num(n) + (n === 1 ? ' piece' : ' pieces');
    if (n === 1) return 'قطعة واحدة';
    if (n === 2) return 'قطعتين';
    if (n >= 3 && n <= 10) return num(n) + ' قطع';
    return num(n) + ' قطعة';
  }
  function cat(slug) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].slug === slug) return CATEGORIES[i];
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
  function imgList(p) {
    return String(p.img || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function imgSrc(file) {
    if (!file) return IMG + 'hero.webp';
    if (/^(https?:|\/|assets\/)/.test(file)) return file;
    return IMG + file;
  }
  function specsOf(p) { return (LANG === 'en' ? p.specsEn : p.specsAr) || p.specsAr || []; }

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
    footNote1: ['الأسعار والتوفر بيتأكدوا على واتساب قبل الشحن.', 'Prices and availability are confirmed on WhatsApp before we ship.'],
    footNote2: ['الصور توضيحية لحد ما صور كتالوج ألفا توصل. الأكواد والأسعار المعروضة منشورة من موزع معتمد، والسعر النهائي بنأكده على واتساب.',
      'Images are illustrative until ALFA catalogue photos arrive. The codes and prices shown are published by an authorised dealer; we confirm the final price on WhatsApp.'],
    footAdmin: ['لوحة التحكم', 'Admin'],
    noscript: ['الموقع محتاج JavaScript. كلمنا على واتساب 01283948336.', 'This site needs JavaScript. Reach us on WhatsApp 01283948336.'],

    heroEyebrow: ['أدوات صحية — توصيل لكل المحافظات', 'Sanitary ware — delivered across Egypt'],
    heroH1: ['كل حاجة للدش، من مورد واحد', 'Everything for the shower, from one supplier'],
    heroP: ['سماعات دش، مخارج دفن، صفايات شاور، إكسسوارات، ومرايات بإضاءة. قطع صغيرة بتتشحن لكل المحافظات، والسعر والتوفر بنأكدهم معاك على واتساب قبل الشحن.',
      'Shower sets, concealed outlets, linear drains, accessories and backlit mirrors. Small pieces we ship to every governorate. Price and stock are confirmed with you on WhatsApp before we ship.'],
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
    strip2S: ['السعر والتوفر بنأكدهم على واتساب', 'We confirm price and availability on WhatsApp'],
    strip3T: ['دفع عند الاستلام', 'Cash on delivery'],
    strip3S: ['تدفع لما الطلب يوصلك', 'You pay when it arrives'],

    secHowEyebrow: ['الطلب', 'Ordering'],
    secHowH2: ['بتشتري إزاي؟', 'How to buy'],
    step1T: ['تختار القطعة', 'Pick your piece'],
    step1S: ['اتفرج على الأقسام وافتح صفحة المنتج، وشوف السعر والمواصفات.', 'Browse the categories and open a product page to see the price and specs.'],
    step2T: ['تأكد على واتساب', 'Confirm on WhatsApp'],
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
    shipRow4: ['بنأكد السعر والميعاد على واتساب قبل الشحن', 'We confirm the price and date on WhatsApp before shipping'],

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
    noteReal: ['الكود والمواصفات منشورين من موزع معتمد لألفا، والسعر المعروض سعر مرجعي للسوق — بنأكد السعر النهائي والميعاد على واتساب قبل الشحن. الصور توضيحية لحد ما صور الكتالوج توصل.',
      'The code and specs are published by an authorised ALFA dealer and the price shown is a market reference. We confirm the final price and date on WhatsApp before shipping. Images are illustrative until catalogue photos arrive.'],
    noteSample: ['المراية دي من المورد ولسه من غير كود ولا سعر — بنأكدهم معاك على واتساب. الصور توضيحية.',
      'This mirror comes from the supplier and has no code or price yet, so we confirm both with you on WhatsApp. Images are illustrative.'],
    relatedEyebrow: ['من نفس القسم', 'From the same category'],
    relatedH2: ['قطع تانية', 'More pieces'],
    seeCat: ['شوف القسم', 'See the category'],

    quoteEyebrow: ['عرض سعر', 'Quote'],
    quoteH1: ['قول لنا محتاج إيه', 'Tell us what you need'],
    quoteP: ['قطعة واحدة أو تجهيز حمام كامل. بنرد عليك بالسعر والتوفر وميعاد الشحن على واتساب.', 'One piece or a whole bathroom. We come back with the price, availability and shipping date on WhatsApp.'],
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
    shipWhenP2: [' من تأكيده. الميعاد بيتأكد معاك على واتساب قبل الشحن، وبيختلف حسب المحافظة.', ' of confirmation. We confirm the date on WhatsApp before shipping, and it varies by governorate.'],
    shipPayH: ['الدفع', 'Payment'],
    shipPayP: ['الدفع عند الاستلام. بتدفع لما الطلب يوصلك، وبعد ما تتأكد إنه هو اللي طلبته.', 'Cash on delivery. You pay when it reaches you, after you have checked it is what you asked for.'],
    shipConfH: ['التأكيد قبل الشحن', 'Before we ship'],
    shipConf1: ['بنأكد السعر النهائي والتوفر على واتساب قبل ما نجهز الطلب.', 'We confirm the final price and availability on WhatsApp before we pack the order.'],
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
  function card(p) {
    var im = imgList(p);
    return '<a class="card" href="#/p/' + p.slug + '">' +
      '<div class="card-fig">' +
        '<img src="' + imgSrc(im[0]) + '" alt="' + esc(pick(p.altAr, p.altEn)) + '" loading="lazy" width="900" height="1125">' +
        (p.sample ? '<span class="chip">' + t('chipSample') + '</span>' : '') +
      '</div>' +
      '<div class="card-body">' +
        '<div class="card-cat">' + esc(catName(p.cat)) + '</div>' +
        '<div class="card-name">' + esc(pName(p)) + '</div>' +
        (p.price
          ? '<div class="card-price"><b>' + money(p.price) + '</b><span>' + t('currency') + '</span></div>'
          : '<div class="card-price"><b class="ask">' + t('priceAsk') + '</b></div>') +
      '</div>' +
    '</a>';
  }

  function shipRows() {
    return '<div class="ship-row">' + ICO.truck + '<span>' + t('shipRow1') + '</span></div>' +
      '<div class="ship-row">' + ICO.check + '<span>' + t('shipRow2a') + pick(STORE.shippingDaysAr, STORE.shippingDaysEn) + '</span></div>' +
      '<div class="ship-row">' + ICO.cash + '<span>' + t('shipRow3') + '</span></div>';
  }

  /* ---------------- الصفحة الرئيسية ---------------- */
  function viewHome() {
    var featured = ITEMS.filter(function (p) { return p.featured; });

    var catsHtml = CATEGORIES.map(function (c) {
      return '<a class="cat" href="#/c/' + c.slug + '">' +
        '<img src="' + imgSrc(c.img) + '" alt="" loading="lazy" width="900" height="1125">' +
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
        '<img src="' + IMG + 'hero.webp" alt="' + esc(pick('سماعة دش مربعة جولد وسماعة يد سوداء على حيطة بلون البيج', 'Gold square shower set and a black hand shower on a beige wall')) + '" width="1600" height="1200" fetchpriority="high">' +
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
      ? pieces(list.length) + (LANG === 'en' ? ' in ' + num(CATEGORIES.length) + ' categories' : ' في ' + num(CATEGORIES.length) + ' أقسام')
      : pick(c.subAr, c.subEn) + ' — ' + pieces(list.length);

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">' + t('home') + '</a><i>/</i><span>' + esc(title) + '</span></nav>' +
      '<div class="page-head"><span class="eyebrow">' + (isAll ? t('shop') : t('categoryWord')) + '</span>' +
        '<h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p></div>' +
      (isAll ? '' : '<div style="margin:14px 0 0"><a class="sec-link" href="#/c/all">' + t('allProducts') + ' ' + ICO.arrow() + '</a></div>') +
      '<div class="grid" style="margin-top:22px">' + list.map(card).join('') + '</div>' +
      '<div style="height:20px"></div>' +
    '</div>';
  }

  /* ---------------- صفحة منتج ---------------- */
  function viewProduct(slug) {
    var p = prod(slug);
    if (!p) return view404();
    var c = cat(p.cat) || CATEGORIES[0];
    var order = waLink(MSG.order(p));
    var ims = imgList(p);

    var thumbs = ims.length > 1 ? '<div class="gal-thumbs">' + ims.map(function (im, i) {
      return '<button class="gal-thumb' + (i === 0 ? ' is-on' : '') + '" data-img="' + imgSrc(im) + '" aria-label="' + esc(pName(p) + ' ' + (i + 1)) + '">' +
        '<img src="' + imgSrc(im) + '" alt="" width="900" height="1125" loading="lazy"></button>';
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
          '<figure class="gal-main" id="galMain"><img src="' + imgSrc(ims[0]) + '" alt="' + esc(pick(p.altAr, p.altEn)) + '" width="900" height="1125">' +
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
            '<a class="btn btn-wa" href="' + order + '" target="_blank" rel="noopener">' + ICO.wa + t('orderWa') + '</a>' +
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

  /* ================================================================
     لوحة التحكم — #/admin
     التعديلات بتتحفظ في localStorage، والتصدير بيطلع نفس ملف data.js
     اللي الموقع بيقراه.
  ================================================================ */
  var ADMIN_OK = false;
  try { ADMIN_OK = sessionStorage.getItem(LS_ADMIN) === '1'; } catch (e) {}
  var admEditSlug = null; // null = مقفول، '' = منتج جديد، غير كده = بنعدل

  function hasDraft() {
    try { return !!localStorage.getItem(LS_PROD); } catch (e) { return false; }
  }
  function saveDraft(arr) {
    ITEMS = arr;
    try { localStorage.setItem(LS_PROD, JSON.stringify(arr)); } catch (e) {}
  }
  function clearDraft() {
    try { localStorage.removeItem(LS_PROD); } catch (e) {}
    ITEMS = PRODUCTS.slice();
  }

  function slugify(s) {
    return String(s || '').toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '').slice(0, 48) || 'item';
  }
  function uniqueSlug(base, skip) {
    var s = base, i = 2;
    while (ITEMS.some(function (p) { return p.slug === s && p.slug !== skip; })) { s = base + '-' + (i++); }
    return s;
  }
  function specArr(a) {
    return Array.isArray(a) ? a.filter(function (x) {
      return Array.isArray(x) && x.length >= 2;
    }).map(function (x) { return [String(x[0]), String(x[1])]; }) : [];
  }
  function normalize(p) {
    var nameAr = String(p.nameAr || '').trim();
    var nameEn = String(p.nameEn || '').trim();
    var catSlug = CATEGORIES.some(function (c) { return c.slug === p.cat; }) ? p.cat : CATEGORIES[0].slug;
    var price = (p.price === '' || p.price == null || isNaN(Number(p.price))) ? null : Number(p.price);
    return {
      slug: String(p.slug || slugify(nameEn || nameAr)),
      cat: catSlug,
      nameAr: nameAr, nameEn: nameEn,
      shortAr: String(p.shortAr || ''), shortEn: String(p.shortEn || ''),
      descAr: String(p.descAr || ''), descEn: String(p.descEn || ''),
      price: price,
      code: String(p.code == null ? '' : p.code),
      stockAr: String(p.stockAr || ''), stockEn: String(p.stockEn || ''),
      img: String(p.img || ''),
      altAr: String(p.altAr || nameAr), altEn: String(p.altEn || nameEn),
      specsAr: specArr(p.specsAr), specsEn: specArr(p.specsEn),
      featured: !!p.featured, sample: !!p.sample
    };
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

  /* ---------- تصدير / استيراد ---------- */
  function buildDataFile() {
    var head = '/* ==================================================================\n' +
      '   بيتك — بيانات المعرض / Beitak store data\n' +
      '   الملف ده متصدّر من لوحة التحكم (#/admin).\n' +
      '   حطه مكان assets/js/data.js في مجلد الموقع، وبعدين git add -A &&\n' +
      '   git commit -m "تحديث المنتجات" && git push.\n' +
      '   البيانات جوة const PRODUCTS مكتوبة JSON صافي، عشان تقدر تستوردها تاني.\n' +
      '=================================================================== */\n\n';
    return head +
      'const STORE = ' + JSON.stringify(STORE, null, 2) + ';\n\n' +
      'const CATEGORIES = ' + JSON.stringify(CATEGORIES, null, 2) + ';\n\n' +
      'const PRODUCTS = ' + JSON.stringify(ITEMS, null, 2) + ';\n';
  }

  function doExport() {
    var text = buildDataFile();
    var blob = new Blob([text], { type: 'text/javascript;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'data.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    status(t('admExportNote'));
  }

  function parseDataFile(text) {
    var m = /const\s+PRODUCTS\s*=/.exec(text);
    var start = m ? text.indexOf('[', m.index) : text.indexOf('[');
    if (start < 0) throw new Error('no array');
    var depth = 0, inStr = false, escd = false, end = -1;
    for (var k = start; k < text.length; k++) {
      var ch = text.charAt(k);
      if (inStr) {
        if (escd) escd = false;
        else if (ch === '\\') escd = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') { inStr = true; continue; }
      if (ch === '[') depth++;
      else if (ch === ']') { depth--; if (depth === 0) { end = k; break; } }
    }
    if (end < 0) throw new Error('unbalanced');
    var arr = JSON.parse(text.slice(start, end + 1));
    if (!Array.isArray(arr) || !arr.length) throw new Error('not array');
    var ok = arr.every(function (x) {
      return x && typeof x === 'object' && (typeof x.nameAr === 'string' || typeof x.nameEn === 'string');
    });
    if (!ok) throw new Error('not products');
    return arr;
  }

  function status(msg) {
    var el = document.getElementById('admStatus');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(status._t);
    status._t = window.setTimeout(function () { el.hidden = true; }, 6000);
  }

  /* ---------- شاشة الدخول ---------- */
  function viewAdminGate() {
    return '<div class="wrap"><div class="adm-gate">' +
      '<span class="eyebrow">' + t('admTitle') + '</span>' +
      '<h1>' + t('admSignIn') + '</h1>' +
      '<form id="admLogin" class="adm-gate-form" novalidate>' +
        '<div class="field"><label for="admPass">' + t('admPass') + '</label>' +
        '<input id="admPass" type="password" autocomplete="current-password" dir="ltr" autofocus></div>' +
        '<p class="adm-err" id="admErr" hidden>' + t('admWrong') + '</p>' +
        '<button class="btn btn-ink btn-block" type="submit">' + t('admEnter') + '</button>' +
      '</form>' +
      '<p class="hint">' + t('admPassHint') + '</p>' +
      '<p class="hint"><a href="#/">' + t('admBack') + '</a></p>' +
    '</div></div>';
  }

  /* ---------- المحرر ---------- */
  function viewEditor() {
    var isNew = admEditSlug === '';
    var p = isNew ? null : prod(admEditSlug);
    if (!isNew && !p) { admEditSlug = null; return ''; }
    var v = p || {
      slug: '', cat: CATEGORIES[0].slug, nameAr: '', nameEn: '', shortAr: '', shortEn: '',
      descAr: '', descEn: '', price: null, code: '', stockAr: '', stockEn: '',
      img: '', specsAr: [], specsEn: [], featured: false, sample: false
    };
    var catOpts = CATEGORIES.map(function (c) {
      return '<option value="' + c.slug + '"' + (c.slug === v.cat ? ' selected' : '') + '>' +
        esc(pick(c.nameAr, c.nameEn)) + '</option>';
    }).join('');

    function fld(id, label, val, opts) {
      opts = opts || {};
      var input = opts.area
        ? '<textarea id="' + id + '" rows="' + (opts.rows || 3) + '"' + (opts.dir ? ' dir="' + opts.dir + '"' : '') + '>' + esc(val) + '</textarea>'
        : '<input id="' + id + '" autocomplete="off" type="' + (opts.type || 'text') + '" value="' + esc(val) + '"' +
          (opts.dir ? ' dir="' + opts.dir + '"' : '') +
          (opts.ph ? ' placeholder="' + esc(opts.ph) + '"' : '') +
          (opts.step ? ' step="' + opts.step + '" min="0"' : '') + '>';
      return '<div class="field' + (opts.wide ? ' f-wide' : '') + '">' +
        '<label for="' + id + '">' + esc(label) + '</label>' + input +
        (opts.hint ? '<span class="f-hint">' + esc(opts.hint) + '</span>' : '') +
        (opts.err ? '<span class="err">' + esc(opts.err) + '</span>' : '') +
      '</div>';
    }

    return '<form class="adm-editor" id="admForm" autocomplete="off" data-slug="' + esc(isNew ? '' : v.slug) + '" novalidate>' +
      '<div class="adm-editor-head">' +
        '<h2>' + (isNew ? t('admNewTitle') : t('admEditTitle')) + '</h2>' +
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
        '<div class="field"><label for="a-cat">' + t('admCat') + '</label>' +
          '<select id="a-cat">' + catOpts + '</select></div>' +
        fld('a-slug', t('admSlug'), isNew ? '' : v.slug, { dir: 'ltr', hint: t('admSlugHint') }) +
        fld('a-stockAr', t('admStock') + ' — AR', v.stockAr) +
        fld('a-stockEn', t('admStock') + ' — EN', v.stockEn, { dir: 'ltr' }) +
        '<div class="field f-wide"><label for="a-img">' + t('admImg') + '</label>' +
          '<input id="a-img" autocomplete="off" type="text" dir="ltr" value="' + esc(v.img) + '" placeholder="ss-square-gold.webp">' +
          '<span class="f-hint">' + t('admImgHint') + '</span>' +
          '<div class="adm-prev"><img id="a-prev" src="' + imgSrc(imgList(v)[0] || '') + '" alt=""></div></div>' +
        fld('a-specsAr', t('admSpecsAr'), specsToText(v.specsAr), { area: true, rows: 5, hint: t('admSpecsHint') }) +
        fld('a-specsEn', t('admSpecsEn'), specsToText(v.specsEn), { area: true, rows: 5, dir: 'ltr', hint: t('admSpecsHint') }) +
        '<div class="field f-wide"><label class="chk"><input type="checkbox" id="a-featured"' + (v.featured ? ' checked' : '') + '> <span>' + t('admFeatured') + '</span></label>' +
          '<label class="chk"><input type="checkbox" id="a-sample"' + (v.sample ? ' checked' : '') + '> <span>' + t('admSample') + '</span></label></div>' +
      '</div>' +
    '</form>';
  }

  /* ---------- اللوحة ---------- */
  function viewAdmin() {
    if (!ADMIN_OK) return viewAdminGate();

    var rows = ITEMS.map(function (p) {
      return '<tr>' +
        '<td class="adm-thumb"><img src="' + imgSrc(imgList(p)[0]) + '" alt="" loading="lazy"></td>' +
        '<td data-label="' + t('admProduct') + '"><b>' + esc(p.nameAr || p.nameEn) + '</b><span>' + esc(p.nameEn) + '</span></td>' +
        '<td data-label="' + t('admCode') + '" dir="ltr">' + esc(p.code || '—') + '</td>' +
        '<td data-label="' + t('admPrice') + '" dir="ltr">' + (p.price ? money(p.price) : '<i>' + t('admPriceEmpty') + '</i>') + '</td>' +
        '<td data-label="' + t('admCat') + '">' + esc(catName(p.cat)) + '</td>' +
        '<td data-label="' + t('admStock') + '">' + esc(pick(p.stockAr, p.stockEn) || '—') + '</td>' +
        '<td data-label="' + t('admFeatured') + '" class="adm-star">' + (p.featured ? '★' : '·') + '</td>' +
        '<td class="adm-acts">' +
          '<button type="button" class="icobtn" data-edit="' + esc(p.slug) + '" aria-label="' + t('admEdit') + '">' + ICO.edit + '</button>' +
          '<button type="button" class="icobtn danger" data-del="' + esc(p.slug) + '" aria-label="' + t('admDelete') + '">' + ICO.trash + '</button>' +
        '</td>' +
      '</tr>';
    }).join('');

    return '<div class="wrap adm" id="admRoot">' +
      '<div class="adm-top">' +
        '<div>' +
          '<span class="eyebrow">' + t('admTitle') + '</span>' +
          '<h1>' + t('admTitle') + '</h1>' +
          '<p class="adm-count"><b>' + num(ITEMS.length) + '</b> ' + t('admStats') + ' · ' +
            (hasDraft() ? '<span class="adm-dirty">' + t('admDirty') + '</span>' : '<span class="adm-clean">' + t('admClean') + '</span>') + '</p>' +
        '</div>' +
        '<div class="adm-top-acts">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="admLogout">' + t('admLogout') + '</button>' +
        '</div>' +
      '</div>' +

      '<p class="adm-note">' + t('admLocalNote') + '</p>' +

      '<div class="adm-toolbar">' +
        '<button type="button" class="btn btn-ink btn-sm" id="admAdd">' + t('admAdd') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="admExport">' + t('admExport') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="admImportBtn">' + t('admImport') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="admReset">' + t('admReset') + '</button>' +
        '<input type="file" id="admFile" accept=".js,.json,text/javascript" hidden>' +
      '</div>' +
      '<p class="adm-status" id="admStatus" hidden></p>' +

      (admEditSlug !== null ? viewEditor() : '') +

      (ITEMS.length
        ? '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
            '<th></th><th>' + t('admProduct') + '</th><th>' + t('admCode') + '</th><th>' + t('admPrice') + '</th>' +
            '<th>' + t('admCat') + '</th><th>' + t('admStock') + '</th><th>' + t('admFeatured') + '</th><th></th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>'
        : '<p class="adm-empty">' + t('admEmpty') + '</p>') +

      '<section class="adm-publish">' +
        '<h2>' + t('admPublishH') + '</h2>' +
        '<ol>' +
          '<li>' + t('admPub1') + '</li>' +
          '<li>' + t('admPub2') + '</li>' +
          '<li>' + t('admPub3') + '</li>' +
          '<li>' + t('admPub4') + '</li>' +
        '</ol>' +
      '</section>' +
    '</div>';
  }

  function readForm(form) {
    function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
    var nameAr = val('a-nameAr').trim();
    if (!nameAr) {
      var wrap = document.getElementById('f-nameAr');
      if (wrap) wrap.classList.add('has-err');
      var inp = document.getElementById('a-nameAr');
      if (inp) inp.focus();
      return null;
    }
    var editing = form.getAttribute('data-slug') || '';
    var base = slugify(val('a-slug').trim() || val('a-nameEn').trim() || nameAr);
    return normalize({
      slug: uniqueSlug(base, editing),
      cat: val('a-cat'),
      nameAr: nameAr,
      nameEn: val('a-nameEn').trim(),
      shortAr: val('a-shortAr').trim(),
      shortEn: val('a-shortEn').trim(),
      descAr: val('a-descAr').trim(),
      descEn: val('a-descEn').trim(),
      price: val('a-price').trim(),
      code: val('a-code').trim(),
      stockAr: val('a-stockAr').trim(),
      stockEn: val('a-stockEn').trim(),
      img: val('a-img').trim(),
      specsAr: textToSpecs(val('a-specsAr')),
      specsEn: textToSpecs(val('a-specsEn')),
      featured: document.getElementById('a-featured').checked,
      sample: document.getElementById('a-sample').checked
    });
  }

  function importFile(input) {
    var file = input.files && input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var arr = parseDataFile(String(reader.result));
        var next = arr.map(normalize);
        if (!next.length) throw new Error('empty');
        var seen = {};
        next.forEach(function (p) {
          var s = p.slug, i = 2;
          while (seen[s]) { s = p.slug + '-' + (i++); }
          seen[s] = 1;
          p.slug = s;
        });
        saveDraft(next);
        admEditSlug = null;
        render();
        status(t('admImportOk') + num(next.length) + t('admImportedRest'));
      } catch (e) {
        status(t('admImportErr'));
      }
      input.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  function initAdmin() {
    var root = document.getElementById('admRoot');
    var login = document.getElementById('admLogin');
    if (login) {
      login.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = (document.getElementById('admPass').value || '').trim();
        if (v && v === String(STORE.adminPass || '')) {
          ADMIN_OK = true;
          try { sessionStorage.setItem(LS_ADMIN, '1'); } catch (err) {}
          render();
        } else {
          var er = document.getElementById('admErr');
          if (er) er.hidden = false;
          document.getElementById('admPass').select();
        }
      });
      return;
    }
    if (!root) return;

    function on(id, fn) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    }
    on('admAdd', function () { admEditSlug = ''; render(); });
    on('admExport', doExport);
    on('admImportBtn', function () {
      var f = document.getElementById('admFile');
      if (f) f.click();
    });
    on('admReset', function () {
      if (window.confirm(t('admResetAsk'))) { clearDraft(); admEditSlug = null; render(); }
    });
    on('admLogout', function () {
      ADMIN_OK = false;
      try { sessionStorage.removeItem(LS_ADMIN); } catch (e) {}
      admEditSlug = null;
      render();
    });
    on('admCancel', function () { admEditSlug = null; render(); });

    var file = document.getElementById('admFile');
    if (file) file.addEventListener('change', function () { importFile(file); });

    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-edit],[data-del]') : null;
      if (!b) return;
      if (b.hasAttribute('data-edit')) {
        admEditSlug = b.getAttribute('data-edit');
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        var s = b.getAttribute('data-del');
        if (window.confirm(t('admDeleteAsk'))) {
          saveDraft(ITEMS.filter(function (p) { return p.slug !== s; }));
          admEditSlug = null;
          render();
        }
      }
    });

    var form = document.getElementById('admForm');
    if (form) {
      var img = document.getElementById('a-img');
      var prev = document.getElementById('a-prev');
      if (img && prev) {
        img.addEventListener('input', function () {
          prev.src = imgSrc(imgList({ img: img.value })[0] || '');
        });
      }
      var nameAr = document.getElementById('a-nameAr');
      if (nameAr) nameAr.addEventListener('input', function () {
        var wrap = document.getElementById('f-nameAr');
        if (wrap && wrap.classList.contains('has-err')) wrap.classList.remove('has-err');
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var p = readForm(form);
        if (!p) return;
        var editing = form.getAttribute('data-slug');
        var next;
        if (editing) {
          next = ITEMS.map(function (x) { return x.slug === editing ? p : x; });
        } else {
          next = ITEMS.concat([p]);
        }
        saveDraft(next);
        admEditSlug = null;
        render();
        status(t('admSaved'));
      });
    }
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

  function render() {
    var r = parse();
    var p0 = r.parts[0] || '';
    var brand = pick(STORE.nameAr, STORE.nameEn);
    var tag = pick(STORE.taglineAr, STORE.taglineEn);
    var html = '';
    var title = brand + ' — ' + tag;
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
    } else if (p0 === 'quote') {
      html = viewQuote(r.params);
      title = t('quoteEyebrow') + ' — ' + brand;
    } else if (p0 === 'shipping') {
      html = viewShipping();
      title = t('navShipping') + ' — ' + brand;
    } else if (p0 === 'admin') {
      html = viewAdmin();
      title = t('admTitle') + ' — ' + brand;
      isAdmin = true;
    } else {
      html = view404();
    }

    app.innerHTML = html;
    document.title = title;
    document.body.classList.toggle('has-buybar', hasBar);
    document.body.classList.toggle('is-admin', isAdmin);

    if (r.params.get('_') !== lastKey) window.scrollTo(0, 0);
    lastKey = r.params.get('_');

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

    initAdmin();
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

  var qsLang = new URLSearchParams(location.search).get('lang');
  if (qsLang === 'en' || qsLang === 'ar') LANG = qsLang;

  setLang(LANG, false);
  buildChrome();
  render();
})();
