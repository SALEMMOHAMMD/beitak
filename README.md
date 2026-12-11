# بيتك — معرض أدوات صحية

موقع ثابت (HTML + CSS + JS من غير أي build step) بيعرض منتجات **ألفا الصيني** ويستقبل الطلبات على واتساب.

## التشغيل محليًا

```bash
cd alfa-store
python3 -m http.server 8000
# افتح http://localhost:8000
```

أي سيرفر ستاتيك بيشتغل. الموقع كله hash routing (`#/c/showers`, `#/p/shower-al100-gold`) عشان يشتغل من أي مكان من غير أي rewrites.

## تعديل المحتوى

كل حاجة في ملف واحد: `assets/js/data.js`

- `STORE` — الاسم، رقم الواتساب بالصيغة الدولية، مدة الشحن.
- `CATEGORIES` — الأقسام (الاسم، الوصف، صورة التايل).
- `PRODUCTS` — المنتجات: `name`, `short`, `desc`, `price`, `specs`, `images`, `featured`.
  - `price: null` + `sample: true` → المنتج بيتعرض بـ"السعر على واتساب" وعلامة "نموذج".

الصور في `assets/img/` (WebP، مقاس 900×1125 للمنتجات).

## النشر على GitHub Pages (خطة مؤقتة)

الريبو جاهز: commit على فرع `main`، و`.nojekyll`، وكل المسارات نسبية، فبيشتغل تحت subpath زي `https://saleemmohammd.github.io/beitak/`.

الخطوات اللي محتاجة حساب صاحب الحساب (SALEMMOHAMMD):

1. اعمل ريبو جديد اسمه `beitak` (Public) من غير README ولا .gitignore.
2. من الفولدر:
   ```bash
   git remote add origin https://github.com/SALEMMOHAMMD/beitak.git
   git push -u origin main
   ```
3. في الريبو: Settings → Pages → Source = "Deploy from a branch"، Branch = `main`، Folder = `/ (root)` → Save.
4. استنى دقيقة، واللينك يبقى: **https://saleemmohammd.github.io/beitak/**

ملاحظات:
- لازم اسم الريبو يبقى `beitak` عشان اللينك يطلع بالشكل ده. أي اسم تاني بيغيّر اللينك.
- مفيش أي build ولا secrets.
- لو الريبو Private، GitHub Pages محتاج باقة مدفوعة — خليه Public.

## لما الدومين يتشرا (beitak.store)

1. في الريبو: Settings → Pages → Custom domain = `beitak.store` → Save.
2. عند مزوّد الدومين، ضيف الـ DNS اللي GitHub بيوريه:
   - `A` للـ root على `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` للـ `www` على `SALEMMOHAMMD.github.io`
3. فعّل "Enforce HTTPS" بعد ما الشهادة تتجدد.
4. GitHub بيحط ملف `CNAME` في الريبو لوحده — سيبك منه في الكوميتات.
5. بعد كده `beitak.store` بيوصل لنفس الموقع، ولينك الـ github.io بيفضل شغال.

## اللي لسه ناقص من المورد

- أكواد وأسعار المرايات (دلوقتي متعلّم عليها "نموذج" والسعر على واتساب).
- صور كتالوج ألفا الحقيقية بدل الصور التوضيحية.
- تأكيد مدة الشحن (٢–٥ أيام عمل) والدفع عند الاستلام مع المورد.
