/* ==================================================================
   بيتك — إعدادات Supabase
   الحاجتين اللي بيتاخدوا من مشروع Supabase (Project Settings → API):
     SUPABASE_URL        شكلها: https://xxxxxxxx.supabase.co
     SUPABASE_ANON_KEY   المفتاح اللي مكتوب عليه "anon public"
   المفتاح ده مش سر — هو مفتاح عام للقراءة، والحماية بتيجي من RLS
   اللي في supabase/schema.sql. عمرك ما تحط هنا service_role key.

   لو الحاجتين فاضيين، الموقع بيشتغل على ملف البيانات الثابت
   assets/js/data.js زي دلوقتي، وصفحة #/admin بتوريك خطوات التوصيل.
=================================================================== */
window.BEITAK_CONFIG = {
  SUPABASE_URL: 'PASTE-SUPABASE-URL-HERE',
  SUPABASE_ANON_KEY: 'PASTE-SUPABASE-ANON-KEY-HERE',

  // اسم الـ bucket اللي صور المنتجات بتترفع فيه (بيتعمل في schema.sql)
  bucket: 'product-images',

  // مصاريف شحن ثابتة بتتضاف على الطلب. سيبها 0 لو الشحن داخل السعر.
  shippingFlat: 0
};
