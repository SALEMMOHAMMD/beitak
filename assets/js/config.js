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
  SUPABASE_URL: 'https://vidibhkyzxjamhhwhmpg.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpZGliaGt5enhqYW1oaHdobXBnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMjgxNjAsImV4cCI6MjExMjYwNDE2MH0.gHXUCDe_tXqhGyLQ5bQUbelEedyRF6eRDu0RvJzhtXc',

  // اسم الـ bucket اللي صور المنتجات بتترفع فيه (بيتعمل في schema.sql)
  bucket: 'product-images',

  // مصاريف شحن ثابتة بتتضاف على الطلب. سيبها 0 لو الشحن داخل السعر.
  shippingFlat: 0
};
