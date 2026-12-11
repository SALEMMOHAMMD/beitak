/* ==================================================================
   بيتك — أدوات صحية
   موقع ثابت: HTML + CSS + JS من غير أي مكتبات.
   كل النصوص والبيانات في assets/js/data.js
================================================================== */
(function () {
  'use strict';

  var IMG = 'assets/img/';
  var app = document.getElementById('app');
  var head = document.getElementById('siteHead');
  var sheet = document.getElementById('sheet');

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function waLink(text) {
    return 'https://wa.me/' + STORE.whatsapp + '?text=' + encodeURIComponent(text);
  }
  function money(n) {
    return Number(n).toLocaleString('en-US');
  }
  function cat(slug) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].slug === slug) return CATEGORIES[i];
    return null;
  }
  function prod(slug) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].slug === slug) return PRODUCTS[i];
    return null;
  }
  function inCat(slug) {
    return PRODUCTS.filter(function (p) { return p.cat === slug; });
  }
  function num2ar(n) {
    return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  var MSG = {
    generic: 'مرحبًا بيتك، عايز أستفسر عن منتجات الموقع.',
    quote: function (f) {
      return 'مرحبًا بيتك، عايز عرض سعر:\n' +
        'الاسم: ' + f.name + '\n' +
        'الموبايل: ' + f.phone + '\n' +
        (f.city ? 'المحافظة: ' + f.city + '\n' : '') +
        'اللي محتاجه: ' + f.need +
        (f.notes ? '\nملاحظات: ' + f.notes : '');
    },
    order: function (p) {
      return 'مرحبًا بيتك، عايز أطلب من الموقع:\n' +
        p.name + '\n' +
        (p.price ? 'السعر المعروض: ' + money(p.price) + ' جنيه\n' : 'السعر: عايز أعرف السعر\n') +
        'القسم: ' + (cat(p.cat) ? cat(p.cat).name : '');
    }
  };

  /* ---------------- icons ---------------- */
  var ICO = {
    truck: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h9v9H3z"/><path d="M12 10h4.5l3 3.2V16H12z"/><circle cx="6.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 7"/></svg>',
    cash: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.42 1.27 4.86L2 22l5.32-1.32a9.9 9.9 0 0 0 4.72 1.2h.01c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.35-.54.05-1.04.24-3.5-.73-2.96-1.17-4.82-4.24-4.97-4.44-.14-.2-1.17-1.56-1.17-2.98 0-1.41.74-2.11 1-2.4.26-.29.56-.36.75-.36l.54.01c.17 0 .41-.07.63.48.24.58.8 1.99.87 2.13.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.2.73-.85.93-1.14.19-.29.39-.24.65-.15.27.1 1.68.79 1.97.94.29.15.48.22.55.34.07.12.07.71-.17 1.39Z"/></svg>'
  };

  /* ---------------- partials ---------------- */
  function card(p) {
    return '<a class="card" href="#/p/' + p.slug + '">' +
      '<div class="card-fig">' +
        '<img src="' + IMG + p.images[0].src + '" alt="' + esc(p.images[0].alt) + '" loading="lazy" width="900" height="1125">' +
        (p.sample ? '<span class="chip">نموذج</span>' : '') +
      '</div>' +
      '<div class="card-body">' +
        '<div class="card-cat">' + esc(cat(p.cat).name) + '</div>' +
        '<div class="card-name">' + esc(p.name) + '</div>' +
        (p.price
          ? '<div class="card-price"><b>' + money(p.price) + '</b><span>جنيه</span></div>'
          : '<div class="card-price"><b class="ask">السعر على واتساب</b></div>') +
      '</div>' +
    '</a>';
  }

  function shipRows() {
    return '<div class="ship-row">' + ICO.truck + '<span>شحن لكل محافظات مصر</span></div>' +
      '<div class="ship-row">' + ICO.check + '<span>بيوصل عادة في ' + STORE.shippingDays + '</span></div>' +
      '<div class="ship-row">' + ICO.cash + '<span>الدفع عند الاستلام</span></div>';
  }

  /* ---------------- views ---------------- */
  function viewHome() {
    var featured = PRODUCTS.filter(function (p) { return p.featured; });
    var catsHtml = CATEGORIES.map(function (c) {
      return '<a class="cat" href="#/c/' + c.slug + '">' +
        '<img src="' + IMG + c.img + '" alt="" loading="lazy" width="900" height="1125">' +
        '<span class="cat-body"><span class="cat-name">' + esc(c.name) + '</span>' +
        '<span class="cat-sub">' + esc(c.sub) + '</span></span>' +
      '</a>';
    }).join('') +
      '<a class="cat cat-all" href="#/c/all">' +
        '<span>كل المنتجات</span><i>' + num2ar(PRODUCTS.length) + ' قطعة</i>' +
      '</a>';

    var railHtml = featured.map(card).join('');

    return '' +
    '<section class="hero wrap">' +
      '<div class="hero-txt">' +
        '<span class="eyebrow">أدوات صحية — توصيل لكل المحافظات</span>' +
        '<h1>كل حاجة للدش، من مورد واحد</h1>' +
        '<p>سماعات دش، مخارج دفن، صفايات شاور، إكسسوارات، ومرايات بإضاءة. قطع صغيرة بتتشحن لكل المحافظات، والسعر والتوفر بنأكدهم معاك على واتساب قبل الشحن.</p>' +
        '<div class="hero-cta">' +
          '<a class="btn btn-ink" href="#/c/all">اتفرج على المنتجات</a>' +
          '<a class="btn btn-ghost" href="#/quote">اطلب عرض سعر</a>' +
        '</div>' +
      '</div>' +
      '<figure class="hero-fig">' +
        '<img src="' + IMG + 'hero.webp" alt="سماعة دش مربعة جولد وسماعة يد سوداء على حيطة بلون البيج" width="1600" height="1200" fetchpriority="high">' +
        '<figcaption class="hero-badge"><b>بنشحن لكل المحافظات</b></figcaption>' +
      '</figure>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head">' +
        '<div><span class="eyebrow">الأقسام</span><h2>ابدأ من القسم</h2></div>' +
        '<a class="sec-link" href="#/c/all">كل المنتجات ←</a>' +
      '</div>' +
      '<div class="cats">' + catsHtml + '</div>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head">' +
        '<div><span class="eyebrow">مختار لك</span><h2>أكتر قطع بيتسأل عليها</h2>' +
        '<span class="sub">' + num2ar(featured.length) + ' قطع من الأقسام كلها</span></div>' +
        '<a class="sec-link" href="#/c/all">شوف الكل ←</a>' +
      '</div>' +
      '<div class="rail">' + railHtml + '</div>' +
    '</section>' +

    '<section class="strip rv"><div class="wrap strip-in">' +
      '<div class="strip-item">' + '<span class="strip-ico">' + ICO.truck + '</span>' +
        '<div><b>شحن لكل المحافظات</b><span>كل القطع صغيرة وبتتشحن في كرتونة</span></div></div>' +
      '<div class="strip-item">' + '<span class="strip-ico">' + ICO.check + '</span>' +
        '<div><b>تأكيد قبل الشحن</b><span>السعر والتوفر بنأكدهم على واتساب</span></div></div>' +
      '<div class="strip-item">' + '<span class="strip-ico">' + ICO.cash + '</span>' +
        '<div><b>دفع عند الاستلام</b><span>تدفع لما الطلب يوصلك</span></div></div>' +
    '</div></section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head"><div><span class="eyebrow">الطلب</span><h2>بتشتري إزاي؟</h2></div></div>' +
      '<div class="steps">' +
        '<div class="step"><span class="step-n">01</span><div><h3>تختار القطعة</h3><p>اتفرج على الأقسام وافتح صفحة المنتج، وشوف السعر والمواصفات.</p></div></div>' +
        '<div class="step"><span class="step-n">02</span><div><h3>تأكد على واتساب</h3><p>تبعتلنا القطعة، وبنأكد لك السعر والتوفر وميعاد الشحن.</p></div></div>' +
        '<div class="step"><span class="step-n">03</span><div><h3>الطلب يوصلك</h3><p>بنشحن لكل المحافظات، وتدفع عند الاستلام.</p></div></div>' +
      '</div>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="band">' +
        '<span class="eyebrow">تجهيز حمام كامل؟</span>' +
        '<h2>ابعت المقاسات أو صورة المكان، ونجهز لك عرض سعر واحد</h2>' +
        '<p>بنرشح لك القطع المناسبة من الأقسام كلها، بسعر إجمالي واحد، والتوصيل بيتحسب معاه.</p>' +
        '<a class="btn btn-paper" href="#/quote">اطلب عرض سعر</a>' +
      '</div>' +
    '</section>' +

    '<section class="sec wrap rv">' +
      '<div class="sec-head">' +
        '<div><span class="eyebrow">الشحن والدفع</span><h2>بنشحن لكل المحافظات</h2></div>' +
        '<a class="sec-link" href="#/shipping">التفاصيل ←</a>' +
      '</div>' +
      '<div class="ship-box">' + shipRows() +
        '<div class="ship-row">' + ICO.check + '<span>بنأكد السعر والميعاد على واتساب قبل الشحن</span></div>' +
      '</div>' +
    '</section>';
  }

  function viewCategory(slug) {
    var isAll = slug === 'all';
    var c = isAll ? null : cat(slug);
    if (!isAll && !c) return view404();
    var list = isAll ? PRODUCTS.slice() : inCat(slug);
    var title = isAll ? 'كل المنتجات' : c.name;
    var sub = isAll
      ? num2ar(list.length) + ' قطعة في ' + num2ar(CATEGORIES.length) + ' أقسام'
      : c.sub + ' — ' + num2ar(list.length) + ' ' + (list.length === 1 ? 'قطعة' : 'قطع');

    var chips = '<div class="sec-head" style="margin-bottom:14px"><div></div>' +
      '<a class="sec-link" href="#/c/all">' + (isAll ? '' : 'كل المنتجات ←') + '</a></div>';

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">الرئيسية</a><i>/</i><span>' + esc(title) + '</span></nav>' +
      '<div class="page-head"><span class="eyebrow">' + (isAll ? 'المعرض' : 'قسم') + '</span>' +
        '<h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p></div>' +
      (isAll ? chips : '') +
      '<div class="grid" style="margin-top:22px">' + list.map(card).join('') + '</div>' +
      '<div style="height:20px"></div>' +
    '</div>';
  }

  function viewProduct(slug) {
    var p = prod(slug);
    if (!p) return view404();
    var c = cat(p.cat);
    var order = waLink(MSG.order(p));

    var thumbs = p.images.length > 1 ? '<div class="gal-thumbs">' + p.images.map(function (im, i) {
      return '<button class="gal-thumb' + (i === 0 ? ' is-on' : '') + '" data-img="' + IMG + im.src + '" aria-label="صورة ' + (i + 1) + '">' +
        '<img src="' + IMG + im.src + '" alt="" width="900" height="1125" loading="lazy"></button>';
    }).join('') + '</div>' : '';

    var specs = p.specs.map(function (s, i) {
      var isNote = i === p.specs.length - 1;
      return '<div class="spec-row' + (isNote ? ' is-note' : '') + '"><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>';
    }).join('');

    var related = inCat(p.cat).filter(function (x) { return x.slug !== p.slug; });
    if (related.length < 2) {
      related = related.concat(PRODUCTS.filter(function (x) {
        return x.slug !== p.slug && x.cat !== p.cat && x.featured;
      })).slice(0, 4);
    }

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">الرئيسية</a><i>/</i>' +
        '<a href="#/c/' + c.slug + '">' + esc(c.name) + '</a><i>/</i>' +
        '<span>' + esc(p.name) + '</span></nav>' +
      '<div class="pdp">' +
        '<div class="pdp-media">' +
          '<figure class="gal-main" id="galMain"><img src="' + IMG + p.images[0].src + '" alt="' + esc(p.images[0].alt) + '" width="900" height="1125">' +
          '<span class="chip">صورة نموذجية</span></figure>' + thumbs +
        '</div>' +
        '<div class="pdp-info">' +
          '<span class="pdp-cat">' + esc(c.name) + '</span>' +
          '<h1>' + esc(p.name) + '</h1>' +
          '<p class="pdp-short">' + esc(p.short) + '</p>' +
          (p.price
            ? '<div class="price"><b>' + money(p.price) + '</b><span>جنيه</span><span class="chip">سعر مرجعي</span></div>'
            : '<div class="price"><b class="ask">السعر على واتساب</b><span class="chip">نموذج</span></div>') +
          '<div class="pdp-actions">' +
            '<a class="btn btn-wa" href="' + order + '" target="_blank" rel="noopener">' + ICO.wa + 'اطلب على واتساب</a>' +
            '<a class="btn btn-ghost" href="#/quote?p=' + p.slug + '">اطلب عرض سعر</a>' +
          '</div>' +
          '<div class="ship-box">' + shipRows() +
            '<div class="ship-row">' + ICO.check + '<span>بنأكد السعر والميعاد على واتساب قبل الشحن</span></div>' +
          '</div>' +
          '<p class="pdp-desc" style="margin-top:18px;color:var(--slate);font-size:14px">' + esc(p.desc) + '</p>' +
          '<h2 class="specs-title">المواصفات</h2>' +
          '<dl class="specs">' + specs + '</dl>' +
          '<p class="pdp-note">' + (p.sample
            ? 'المراية دي من المورد ولسه من غير كود ولا سعر — بنأكدهم معاك على واتساب. الصور توضيحية.'
            : 'الكود والمواصفات منشورين من موزع معتمد لألفا، والسعر المعروض سعر مرجعي للسوق — بنأكد السعر النهائي والميعاد على واتساب قبل الشحن. الصور توضيحية لحد ما صور الكتالوج توصل.') + '</p>' +
        '</div>' +
      '</div>' +

      '<section class="sec" style="padding-inline:0">' +
        '<div class="sec-head"><div><span class="eyebrow">من نفس القسم</span><h2>قطعتين كمان</h2></div>' +
        '<a class="sec-link" href="#/c/' + c.slug + '">شوف القسم ←</a></div>' +
        '<div class="grid">' + related.slice(0, 4).map(card).join('') + '</div>' +
      '</section>' +
    '</div>' +

    '<div class="buybar">' +
      (p.price
        ? '<div class="price"><b>' + money(p.price) + '</b><span>جنيه</span></div>'
        : '<div class="price"><b class="ask">السعر على واتساب</b></div>') +
      '<a class="btn btn-wa" href="' + order + '" target="_blank" rel="noopener">اطلب على واتساب</a>' +
    '</div>';
  }

  function viewQuote(params) {
    var pre = params && params.get('p') ? prod(params.get('p')) : null;
    var prefill = pre ? ('مهتم بـ: ' + pre.name) : '';

    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">الرئيسية</a><i>/</i><span>عرض سعر</span></nav>' +
      '<div class="quote-wrap">' +
        '<div class="page-head" style="padding-top:6px">' +
          '<span class="eyebrow">عرض سعر</span>' +
          '<h1>قول لنا محتاج إيه</h1>' +
          '<p>قطعة واحدة أو تجهيز حمام كامل. بنرد عليك بالسعر والتوفر وميعاد الشحن على واتساب.</p>' +
        '</div>' +
        '<form class="form-card" id="quoteForm" novalidate>' +
          '<div class="field" id="f-name"><label for="q-name">الاسم</label>' +
            '<input id="q-name" name="name" type="text" autocomplete="name" placeholder="اسمك" required>' +
            '<span class="err">اكتب اسمك</span></div>' +
          '<div class="field" id="f-phone"><label for="q-phone">رقم الموبايل</label>' +
            '<input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" required>' +
            '<span class="err">رقم الموبايل مش مظبوط</span></div>' +
          '<div class="field"><label for="q-city">المحافظة <small>(اختياري)</small></label>' +
            '<input id="q-city" name="city" type="text" autocomplete="address-level1" placeholder="مثال: المنوفية"></div>' +
          '<div class="field" id="f-need"><label for="q-need">اللي محتاجه</label>' +
            '<textarea id="q-need" name="need" placeholder="مثال: حوض + خلاط + قاعدة معلقة لحمام ٢×٢ متر" required>' + esc(prefill) + '</textarea>' +
            '<span class="err">اكتب محتاج إيه</span></div>' +
          '<div class="field"><label for="q-notes">ملاحظات <small>(اختياري)</small></label>' +
            '<input id="q-notes" name="notes" type="text" placeholder="مقاسات، دور، أو أي تفاصيل"></div>' +
          '<div class="preview"><div class="preview-h">الرسالة اللي هتتبعت</div><span id="pvText"></span></div>' +
          '<div class="form-actions">' +
            '<a class="btn btn-wa btn-block" id="qSend" href="' + waLink(MSG.generic) + '" target="_blank" rel="noopener">' + ICO.wa + 'ابعت الطلب على واتساب</a>' +
          '</div>' +
          '<p class="hint">الرسالة بتتفتح في واتساب، وانت اللي بتبعت. مش بنسجل أي بيانات على الموقع.</p>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  function viewShipping() {
    return '<div class="wrap">' +
      '<nav class="crumbs"><a href="#/">الرئيسية</a><i>/</i><span>الشحن والدفع</span></nav>' +
      '<div class="page-head">' +
        '<span class="eyebrow">الشحن والدفع</span>' +
        '<h1>بنشحن لكل المحافظات</h1>' +
        '<p>كل قطع المعرض صغيرة وبتتشحن في كرتونة، فمفيش قطعة محتاجة نقل خاص أو تركيب من عندنا.</p>' +
      '</div>' +
      '<div class="prose">' +
        '<h2>ميعاد الوصول</h2>' +
        '<p>الطلب بيوصل عادة في ' + STORE.shippingDays + ' من تأكيده. الميعاد بيتأكد معاك على واتساب قبل الشحن، وبيختلف حسب المحافظة.</p>' +
        '<h2>الدفع</h2>' +
        '<p>الدفع عند الاستلام. بتدفع لما الطلب يوصلك، وبعد ما تتأكد إنه هو اللي طلبته.</p>' +
        '<h2>التأكيد قبل الشحن</h2>' +
        '<ul>' +
          '<li>بنأكد السعر النهائي والتوفر على واتساب قبل ما نجهز الطلب.</li>' +
          '<li>لو القطعة مش متوفرة عند المورد، بنقول لك على طول وبنرشح بديل.</li>' +
          '<li>لو محتاج أكتر من قطعة، ابعتهم كلهم في رسالة واحدة ونعملك عرض سعر واحد.</li>' +
        '</ul>' +
        '<h2>تجهيز حمام كامل</h2>' +
        '<p>ابعت المقاسات أو صورة المكان، ونجهز لك لستة القطع المناسبة بسعر إجمالي واحد.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">' +
          '<a class="btn btn-ink" href="#/quote">اطلب عرض سعر</a>' +
          '<a class="btn btn-ghost" href="#/c/all">اتفرج على المنتجات</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function view404() {
    return '<div class="wrap"><div class="empty">' +
      '<h1>الصفحة مش موجودة</h1>' +
      '<p>يمكن اللينك قديم أو فيه غلطة.</p>' +
      '<a class="btn btn-ink" href="#/">رجوع للرئيسية</a>' +
    '</div></div>';
  }

  /* ---------------- router ---------------- */
  function parse() {
    var raw = location.hash.replace(/^#\/?/, '');
    var qs = '';
    var qi = raw.indexOf('?');
    if (qi > -1) { qs = raw.slice(qi + 1); raw = raw.slice(0, qi); }
    return {
      parts: raw.split('/').filter(Boolean),
      params: new URLSearchParams(qs)
    };
  }

  var lastKey = '';

  function render() {
    var r = parse();
    var p0 = r.parts[0] || '';
    var html = '';
    var title = 'بيتك — أدوات صحية';
    var hasBar = false;

    if (!p0) {
      html = viewHome();
    } else if (p0 === 'c') {
      html = viewCategory(r.parts[1] || 'all');
      var c = cat(r.parts[1]);
      title = (c ? c.name : 'كل المنتجات') + ' — ' + STORE.name;
    } else if (p0 === 'p') {
      html = viewProduct(r.parts[1] || '');
      var pp = prod(r.parts[1]);
      if (pp) { title = pp.name + ' — ' + STORE.name; hasBar = true; }
    } else if (p0 === 'quote') {
      html = viewQuote(r.params);
      title = 'اطلب عرض سعر — ' + STORE.name;
    } else if (p0 === 'shipping') {
      html = viewShipping();
      title = 'الشحن والدفع — ' + STORE.name;
    } else {
      html = view404();
    }

    app.innerHTML = html;
    document.title = title;
    document.body.classList.toggle('has-buybar', hasBar);

    if (r.params.get('_') !== lastKey) {
      window.scrollTo(0, 0);
    }
    lastKey = r.params.get('_');

    afterRender(hasBar);
  }

  function afterRender(hasBar) {
    // reveal on scroll
    var els = app.querySelectorAll('.rv');
    // safety net: everything becomes visible even if the observer never fires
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

    // gallery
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

    // quote form
    var form = document.getElementById('quoteForm');
    if (form) initQuote(form);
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
        name: f.name || '—',
        phone: f.phone || '—',
        city: f.city,
        need: f.need || '—',
        notes: f.notes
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

  /* ---------------- chrome ---------------- */
  function buildChrome() {
    var nav = document.getElementById('sheetNav');
    nav.innerHTML = CATEGORIES.map(function (c) {
      return '<a href="#/c/' + c.slug + '" data-close-sheet>' + esc(c.name) +
        '<small>' + num2ar(inCat(c.slug).length) + '</small></a>';
    }).join('') + '<a href="#/c/all" data-close-sheet>كل المنتجات<small>' + num2ar(PRODUCTS.length) + '</small></a>';

    var foot = document.getElementById('footCats');
    foot.innerHTML = CATEGORIES.map(function (c) {
      return '<a href="#/c/' + c.slug + '">' + esc(c.name) + '</a>';
    }).join('') + '<a href="#/c/all">كل المنتجات</a>';

    // every generic whatsapp link gets the same prefilled message
    document.querySelectorAll('[data-wa-generic]').forEach(function (a) {
      a.setAttribute('href', waLink(MSG.generic));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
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
  }, { passive: true });

  window.addEventListener('hashchange', render);

  // screenshots / print: no entrance animation
  if (/[?&]shot/.test(location.search) || window.matchMedia('print').matches) {
    document.documentElement.classList.add('no-anim');
  }

  buildChrome();
  render();
})();
