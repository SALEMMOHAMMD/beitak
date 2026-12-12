/* ==================================================================
   بيتك — مخطط قاعدة البيانات على Supabase
   شغّل الملف ده كله مرة واحدة من: Supabase → SQL Editor → New query → Run.
   آمن إنك تشغله أكتر من مرة (بيستخدم if not exists / on conflict).

   اللي بيعمله:
     1) جداول: profiles, categories, products, orders, order_items
        (gen_random_uuid مدمج في Postgres 13+، مش محتاج extension)
     2) trigger بيعمل profile لكل حساب جديد + trigger للـ updated_at
     3) RLS: العميل بيشوف طلباته بس، المورد بيضيف ويعدل منتجات،
        المالك بيشوف كل حاجة
     4) bucket للصور اسمه product-images (قراءة عامة، رفع للمورد والمالك)
     5) بيانات البداية: ٥ أقسام و٢٢ منتج (نفس اللي في الموقع)
=================================================================== */

/* ---------------- الجداول ---------------- */

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  role        text not null default 'customer' check (role in ('owner','supplier','customer')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name_ar     text not null,
  name_en     text not null,
  sub_ar      text,
  sub_en      text,
  image       text,
  sort        int not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  category_id    uuid references public.categories(id) on delete set null,
  slug           text not null unique
                 check (slug !~ '[\"''<>/\\ ]' and length(slug) between 1 and 80),
  code           text,
  name_ar        text not null,
  name_en        text,
  short_ar       text,
  short_en       text,
  desc_ar        text,
  desc_en        text,
  price          numeric(10,2) check (price is null or price >= 0),
  stock_note_ar  text,
  stock_note_en  text,
  image_url      text,
  specs_ar       jsonb not null default '[]'::jsonb,
  specs_en       jsonb not null default '[]'::jsonb,
  featured       boolean not null default false,
  sample         boolean not null default false,
  active         boolean not null default true,
  sort           int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_active_idx on public.products (active);

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  order_no       bigint generated always as identity (start with 1001) unique,
  user_id        uuid references auth.users(id) on delete set null,
  customer_name  text not null,
  phone          text not null,
  governorate    text,
  address        text,
  notes          text,
  status         text not null default 'new' check (status in ('new','confirmed','shipped','delivered','cancelled')),
  subtotal       numeric(10,2) not null default 0,
  shipping       numeric(10,2) not null default 0,
  total          numeric(10,2) not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders (user_id);
create index if not exists orders_created_idx on public.orders (created_at desc);

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  code        text,
  name_ar     text,
  name_en     text,
  unit_price  numeric(10,2) not null default 0,
  qty         int not null default 1 check (qty > 0),
  line_total  numeric(10,2) generated always as (unit_price * qty) stored
);

create index if not exists order_items_order_idx on public.order_items (order_id);

/* ---------------- تحديث updated_at ---------------- */

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

/* ---------------- profile لكل حساب جديد ---------------- */

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

/* ---------------- حماية الطلبات: السعر والإجمالي من السيرفر ----------------
   العميل بيبعت السعر والإجمالي، وكلهم بيتم تجاهلهم هنا:
   سعر الوحدة بيتقرا من جدول المنتجات، والإجمالي بيتحسب من البنود.
   كمان الكمية محدودة، وحالة الطلب الجديد بتتثبت على new.            */

create or replace function public.order_items_price()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare p_price numeric;
begin
  if new.qty is null or new.qty < 1 or new.qty > 99 then
    raise exception 'الكمية لازم تكون بين ١ و٩٩' using errcode = 'check_violation';
  end if;

  select price into p_price
  from public.products
  where id = new.product_id and active = true;

  if p_price is null then
    raise exception 'المنتج مش متاح أو لسه من غير سعر' using errcode = 'check_violation';
  end if;

  new.unit_price := p_price;   -- السعر اللي على الموقع، مش اللي العميل بعته
  return new;
end $$;

drop trigger if exists order_items_price on public.order_items;
create trigger order_items_price
  before insert or update on public.order_items
  for each row execute function public.order_items_price();

create or replace function public.recalc_order_total()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare oid uuid;
declare sub numeric;
begin
  oid := coalesce(new.order_id, old.order_id);
  select coalesce(sum(unit_price * qty), 0) into sub
  from public.order_items where order_id = oid;

  update public.orders
     set subtotal = sub,
         total = sub + greatest(coalesce(shipping, 0), 0)
   where id = oid;
  return null;
end $$;

drop trigger if exists order_items_totals on public.order_items;
create trigger order_items_totals
  after insert or update or delete on public.order_items
  for each row execute function public.recalc_order_total();

create or replace function public.orders_guard()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.status   := 'new';
    new.shipping := greatest(coalesce(new.shipping, 0), 0);
    new.subtotal := 0;
    new.total    := new.shipping;
  end if;
  return new;
end $$;

drop trigger if exists orders_guard on public.orders;
create trigger orders_guard
  before insert on public.orders
  for each row execute function public.orders_guard();

/* ---------------- دوال الأدوار (بتتخطى RLS عشان متلفش على نفسها) ---------------- */

create or replace function public.role_of(p_uid uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$ select role from public.profiles where id = p_uid $$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$ select coalesce(public.role_of(auth.uid()) in ('owner','supplier'), false) $$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$ select coalesce(public.role_of(auth.uid()) = 'owner', false) $$;

/* ---------------- RLS ---------------- */

alter table public.profiles    enable row level security;
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

/* profiles */
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_owner());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.role_of(auth.uid()));

drop policy if exists profiles_update_owner on public.profiles;
create policy profiles_update_owner on public.profiles
  for update to authenticated
  using (public.is_owner())
  with check (public.is_owner());

/* categories */
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories
  for select using (true);

drop policy if exists categories_insert on public.categories;
create policy categories_insert on public.categories
  for insert to authenticated with check (public.is_staff());

drop policy if exists categories_update on public.categories;
create policy categories_update on public.categories
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists categories_delete on public.categories;
create policy categories_delete on public.categories
  for delete to authenticated using (public.is_owner());

/* products: الزائر بيشوف المفعّل بس، المورد والمالك بيشوفوا كل حاجة */
drop policy if exists products_read on public.products;
create policy products_read on public.products
  for select using (active = true or public.is_staff());

drop policy if exists products_insert on public.products;
create policy products_insert on public.products
  for insert to authenticated with check (public.is_staff());

drop policy if exists products_update on public.products;
create policy products_update on public.products
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists products_delete on public.products;
create policy products_delete on public.products
  for delete to authenticated using (public.is_staff());

/* orders: العميل بيشوف طلباته، المالك بيشوف الكل، المورد مش بيشوف طلبات */
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists orders_read on public.orders;
create policy orders_read on public.orders
  for select to authenticated using (user_id = auth.uid() or public.is_owner());

drop policy if exists orders_update on public.orders;
create policy orders_update on public.orders
  for update to authenticated using (public.is_owner()) with check (public.is_owner());

drop policy if exists orders_delete on public.orders;
create policy orders_delete on public.orders
  for delete to authenticated using (public.is_owner());

/* order_items */
drop policy if exists items_insert on public.order_items;
create policy items_insert on public.order_items
  for insert to authenticated
  with check (exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()
  ));

drop policy if exists items_read on public.order_items;
create policy items_read on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_owner())
  ));

drop policy if exists items_delete on public.order_items;
create policy items_delete on public.order_items
  for delete to authenticated using (public.is_owner());

/* ---------------- صور المنتجات ---------------- */

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

/* حدود الصور: ٣ ميجا و٤ أنواع صور بس — التخزين بيرفض أي حاجة تانية */
update storage.buckets
   set file_size_limit = 3145728,
       allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif']
 where id = 'product-images';

drop policy if exists product_images_read on storage.objects;
create policy product_images_read on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists product_images_insert on storage.objects;
create policy product_images_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_staff());

drop policy if exists product_images_update on storage.objects;
create policy product_images_update on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_staff());

drop policy if exists product_images_delete on storage.objects;
create policy product_images_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_staff());

/* ==================================================================
   بيانات البداية — نفس الأقسام والمنتجات اللي في الموقع
=================================================================== */
insert into public.categories (slug, name_ar, name_en, sub_ar, sub_en, image, sort) values
  ('showers', 'سماعات دش', 'Shower sets', 'ستانلس ونحاس', 'Stainless & brass', 'ss-round-rose.webp', 10),
  ('outlets', 'مخارج دفن', 'Concealed outlets', 'علوي وسفلي بالمحول', 'Top and bottom, with diverter', 'outlet-square-gold.webp', 20),
  ('drains', 'صفايات شاور', 'Shower drains', 'من ٣٠ لـ ٦٠ سم', '30 to 60 cm', 'drain-chrome.webp', 30),
  ('accessories', 'إكسسوارات وشطافات', 'Accessories & shattaf', 'علاقات وشطاف', 'Holders and shattaf', 'shattaf-black.webp', 40),
  ('mirrors', 'مرايات', 'Mirrors', 'دائرية بإضاءة', 'Round, backlit', 'mirror-80.webp', 50)
on conflict (slug) do nothing;

insert into public.products
  (category_id, slug, code, name_ar, name_en, short_ar, short_en, desc_ar, desc_en,
   price, stock_note_ar, stock_note_en, image_url, specs_ar, specs_en,
   featured, sample, active, sort)
values
  ((select id from public.categories where slug = 'showers'), 'shower-al100-gold', 'AL 100', 'سماعة دش مربعة جولد', 'Square Shower Set, Polished Gold', 'رأس مربع على ذراع حائط، وسماعة يد على علاقة وخرطوم.', 'Square head on a wall arm, hand shower on its holder, hose included.', 'سماعة دش كاملة من ألفا: رأس مربع على ذراع حائط، وسماعة يد بتتحرك على علاقة، وخرطوم مرن. الخامة ستانلس ستيل 304 والتشطيب جولد لامع، وبتيجي بعلاقة وخرطوم جاهزين للتركيب.', 'A complete ALFA shower set: a square head on a wall arm, a hand shower that slides on its holder, and a flexible hose. 304 stainless steel in a polished gold finish, with the holder and hose ready to fit.', 861, 'متوفر عند المورد', 'In stock at the supplier', 'ss-square-gold.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "مربع"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "جولد لامع"], ["الكود", "AL 100"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Square"], ["Material", "304 stainless steel"], ["Finish", "Polished gold"], ["Code", "AL 100"]]'::jsonb, true, false, true, 10),
  ((select id from public.categories where slug = 'showers'), 'shower-al100-black', 'AL 100', 'سماعة دش مربعة أسود مط', 'Square Shower Set, Matte Black', 'نفس السماعة المربعة، بتشطيب أسود مط.', 'The same square set, in matte black.', 'سماعة دش مربعة من ألفا بخامة ستانلس ستيل 304 وتشطيب أسود مط، ومعاها علاقة وخرطوم وسماعة يد. الشكل الهندسي والأسود المط بيمشي مع الحمامات الحديثة.', 'A square ALFA shower set in 304 stainless steel with a matte black finish, with the holder, hose and hand shower included. The clean geometry and matte black suit modern bathrooms.', 795, 'متوفر عند المورد', 'In stock at the supplier', 'ss-square-black.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "مربع"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "أسود مط"], ["الكود", "AL 100"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Square"], ["Material", "304 stainless steel"], ["Finish", "Matte black"], ["Code", "AL 100"]]'::jsonb, false, false, true, 20),
  ((select id from public.categories where slug = 'showers'), 'shower-al100-rose', 'AL 100', 'سماعة دش مربعة روز جولد', 'Square Shower Set, Rose Gold', 'المربعة بتشطيب روز جولد لامع.', 'The square set in a polished rose gold finish.', 'سماعة دش مربعة بخامة ستانلس ستيل 304 وتشطيب روز جولد لامع، بعلاقة وخرطوم وسماعة يد. لون دافي بيدي إحساس فخم من غير ما يكون صارخ.', 'A square shower set in 304 stainless steel with a polished rose gold finish, holder, hose and hand shower included. A warm tone that reads rich without shouting.', 861, 'متوفر عند المورد', 'In stock at the supplier', 'ss-square-rose.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "مربع"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "روز جولد لامع"], ["الكود", "AL 100"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Square"], ["Material", "304 stainless steel"], ["Finish", "Polished rose gold"], ["Code", "AL 100"]]'::jsonb, false, false, true, 30),
  ((select id from public.categories where slug = 'showers'), 'shower-al200-black', 'AL 200', 'سماعة دش دائرية أسود مط', 'Round Shower Set, Matte Black', 'رأس دائري بذراع، وسماعة يد على علاقة.', 'Round head on an arm, hand shower on its holder.', 'سماعة دش دائرية من ألفا بخامة ستانلس ستيل 304 وتشطيب أسود مط، ومعاها علاقة وخرطوم وسماعة يد. أبسط شكل في العيلة، وبيتباع أكتر من غيره.', 'A round ALFA shower set in 304 stainless steel with a matte black finish, plus holder, hose and hand shower. The simplest shape in the family, and the one that sells most.', 760, 'متوفر عند المورد', 'In stock at the supplier', 'ss-round-black.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "دائري"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "أسود مط"], ["الكود", "AL 200"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Round"], ["Material", "304 stainless steel"], ["Finish", "Matte black"], ["Code", "AL 200"]]'::jsonb, false, false, true, 40),
  ((select id from public.categories where slug = 'showers'), 'shower-al200-rose', 'AL 200', 'سماعة دش دائرية روز جولد', 'Round Shower Set, Rose Gold', 'الدائرية بتشطيب روز جولد لامع.', 'The round set in polished rose gold.', 'سماعة دش دائرية بخامة ستانلس ستيل 304 وتشطيب روز جولد لامع، بعلاقة وخرطوم وسماعة يد. شكلها هادي وبتمشي مع الرخامة البيج والأخشاب الفاتحة.', 'A round shower set in 304 stainless steel with a polished rose gold finish, holder, hose and hand shower included. Quiet on the eye, and it sits well with beige marble and pale wood.', 828, 'متوفر عند المورد', 'In stock at the supplier', 'ss-round-rose.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "دائري"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "روز جولد لامع"], ["الكود", "AL 200"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Round"], ["Material", "304 stainless steel"], ["Finish", "Polished rose gold"], ["Code", "AL 200"]]'::jsonb, true, false, true, 50),
  ((select id from public.categories where slug = 'showers'), 'shower-k100-black', 'K 100', 'سماعة دش كوهلر مربعة أسود مط', 'Kohler Square Shower Set in Brass, Matte Black', 'نسخة النحاس من السماعة المربعة.', 'The brass version of the square set.', 'سماعة دش مربعة من عيلة كوهلر بتاعة ألفا: جسم نحاس وتشطيب أسود مط، بعلاقة وخرطوم وسماعة يد. النحاس بيتحمل أكتر ووزنه محسوس في الإيد.', 'A square shower set from ALFA''s Kohler line: a brass body in matte black, with holder, hose and hand shower. Brass takes more wear, and you feel the weight in the hand.', 1833, 'متوفر عند المورد', 'In stock at the supplier', 'ss-square-brass.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "مربع"], ["الخامة", "نحاس"], ["التشطيب", "أسود مط"], ["الكود", "K 100"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Square"], ["Material", "Brass"], ["Finish", "Matte black"], ["Code", "K 100"]]'::jsonb, false, false, true, 60),
  ((select id from public.categories where slug = 'showers'), 'shower-k200-black', 'K 200', 'سماعة دش كوهلر دائرية أسود مط', 'Kohler Round Shower Set in Brass, Matte Black', 'دائرية نحاس، أثقل وأمتن في العيلة.', 'Round brass set, the heaviest in the family.', 'سماعة دش دائرية من عيلة كوهلر: جسم نحاس وتشطيب أسود مط، بعلاقة وخرطوم وسماعة يد. أغلى من الستانلس لأن الخامة نحاس، وده اللي بيفرق في العمر.', 'A round shower set from the Kohler line: brass body, matte black finish, with holder, hose and hand shower. Pricier than stainless because of the brass, and that is what shows up in the years it lasts.', 1833, 'متوفر عند المورد', 'In stock at the supplier', 'ss-brass-black.webp', '[["النوع", "سماعة دش كاملة"], ["الشكل", "دائري"], ["الخامة", "نحاس"], ["التشطيب", "أسود مط"], ["الكود", "K 200"]]'::jsonb, '[["Type", "Complete shower set"], ["Shape", "Round"], ["Material", "Brass"], ["Finish", "Matte black"], ["Code", "K 200"]]'::jsonb, true, false, true, 70),
  ((select id from public.categories where slug = 'showers'), 'rainhead-30', '61', 'طاسة دش دفن مستطيلة ٣٠ سم', 'Recessed Rain Head, 30 cm', 'طاسة دفن للأسقف، كروم من برة وأسود من جوة.', 'Ceiling-recessed head, chrome outside and black inside.', 'طاسة دش مستطيلة ٣٠ سم بتتركب دفن في السقف، ABS بتشطيب كروم من برة ووش أسود من جوة. بتدي مطر مظبوط على مساحة الحمام من غير ذراع بارز.', 'A 30 cm rectangular head that sits flush in the ceiling. ABS with a chrome outside and a black face inside. It gives an even rain over the shower area without an arm sticking out of the wall.', 1615, 'متوفر عند المورد', 'In stock at the supplier', 'rainhead-abs.webp', '[["النوع", "طاسة دش دفن"], ["المقاس", "٣٠ سم"], ["الخامة", "ABS"], ["التشطيب", "كروم × أسود"], ["الكود", "61"]]'::jsonb, '[["Type", "Recessed rain head"], ["Size", "30 cm"], ["Material", "ABS"], ["Finish", "Chrome × black"], ["Code", "61"]]'::jsonb, false, false, true, 80),
  ((select id from public.categories where slug = 'outlets'), 'outlet-top-square-gold', '20', 'مخرج دفن علوي مربع ٤٠ سم جولد', 'Top Concealed Outlet, Square 40 cm, Gold', 'بلاطة نحاس مربعة بمحبس وذراع دش.', 'Square brass plate with a valve and shower arm.', 'مخرج دش دفن علوي من النحاس، بلاطة مربعة ٤٠ سم بتشطيب جولد لامع، بمحبس تحكم وذراع للرأس. بيتركب جوة الحيطة وبيطلع منه الدش.', 'A top concealed shower outlet in brass: a 40 cm square plate in polished gold with a control valve and a shower arm. It sets into the wall and the shower comes off it.', 760, 'متوفر عند المورد', 'In stock at the supplier', 'outlet-square-gold.webp', '[["النوع", "مخرج دفن علوي"], ["المقاس", "٤٠ سم"], ["الخامة", "نحاس"], ["التشطيب", "جولد لامع"], ["الكود", "20"]]'::jsonb, '[["Type", "Top concealed outlet"], ["Size", "40 cm"], ["Material", "Brass"], ["Finish", "Polished gold"], ["Code", "20"]]'::jsonb, false, false, true, 90),
  ((select id from public.categories where slug = 'outlets'), 'outlet-top-square-rose', '21', 'مخرج دفن علوي مربع ٤٠ سم روز جولد', 'Top Concealed Outlet, Square 40 cm, Rose Gold', 'نفس المخرج بتشطيب روز جولد لامع.', 'The same outlet in polished rose gold.', 'مخرج دش دفن علوي من النحاس، بلاطة مربعة ٤٠ سم بتشطيب روز جولد لامع، بمحبس تحكم وذراع للرأس. نفس مقاس الجولد بالظبط، والفرق في اللون.', 'A top concealed shower outlet in brass: a 40 cm square plate in polished rose gold with a control valve and a shower arm. Exactly the same size as the gold one, only the colour changes.', 760, 'متوفر عند المورد', 'In stock at the supplier', 'outlet-square-rose.webp', '[["النوع", "مخرج دفن علوي"], ["المقاس", "٤٠ سم"], ["الخامة", "نحاس"], ["التشطيب", "روز جولد لامع"], ["الكود", "21"]]'::jsonb, '[["Type", "Top concealed outlet"], ["Size", "40 cm"], ["Material", "Brass"], ["Finish", "Polished rose gold"], ["Code", "21"]]'::jsonb, false, false, true, 100),
  ((select id from public.categories where slug = 'outlets'), 'outlet-bottom-square-gold', '52', 'مخرج دفن سفلي بالمحول مربع جولد', 'Bottom Concealed Outlet with Diverter, Square, Gold', 'بلاطة مربعة بمحبس ومحول للسماعة اليد.', 'Square plate with a valve and a diverter for the hand shower.', 'مخرج دش دفن سفلي من النحاس، بلاطة مربعة بتشطيب جولد لامع، بمحبس تحكم ومحول يوزّع بين الرأس والسماعة اليد. مناسب لو بتجهز الحمام من الأول.', 'A bottom concealed shower outlet in brass: a square plate in polished gold with a control valve and a diverter that switches between the head and the hand shower. The right piece when you are fitting the bathroom from scratch.', 849, 'متوفر عند المورد', 'In stock at the supplier', 'outlet-diverter-square.webp', '[["النوع", "مخرج دفن سفلي بمحول"], ["الشكل", "مربع"], ["الخامة", "نحاس"], ["التشطيب", "جولد لامع"], ["الكود", "52"]]'::jsonb, '[["Type", "Bottom concealed outlet with diverter"], ["Shape", "Square"], ["Material", "Brass"], ["Finish", "Polished gold"], ["Code", "52"]]'::jsonb, true, false, true, 110),
  ((select id from public.categories where slug = 'outlets'), 'outlet-bottom-round-rose', '58', 'مخرج دفن سفلي بالمحول دائري روز جولد', 'Bottom Concealed Outlet with Diverter, Round, Rose Gold', 'نسخة دائرية بالمحول، روز جولد.', 'The round diverter version, in rose gold.', 'مخرج دش دفن سفلي من النحاس، بلاطة دائرية بتشطيب روز جولد لامع، بمحبس تحكم ومحول. بيتباع مع السماعة اللي على نفس اللون.', 'A bottom concealed shower outlet in brass: a round plate in polished rose gold with a control valve and a diverter. It goes with the shower set in the same colour.', 760, 'متوفر عند المورد', 'In stock at the supplier', 'outlet-round-rose.webp', '[["النوع", "مخرج دفن سفلي بمحول"], ["الشكل", "دائري"], ["الخامة", "نحاس"], ["التشطيب", "روز جولد لامع"], ["الكود", "58"]]'::jsonb, '[["Type", "Bottom concealed outlet with diverter"], ["Shape", "Round"], ["Material", "Brass"], ["Finish", "Polished rose gold"], ["Code", "58"]]'::jsonb, false, false, true, 120),
  ((select id from public.categories where slug = 'drains'), 'drain-30', '80', 'صفاية شاور طول ٣٠ سم', 'Linear Shower Drain, 30 cm', 'صفاية خطية ستانلس، أقصر مقاس.', 'Linear stainless drain, the shortest size.', 'صفاية شاور خطية بعرض ٥.٥ سم وطول ٣٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. بتتركب في أرضية الحمام الدش وبتاخد المية بسرعة.', 'A linear shower drain 5.5 cm wide and 30 cm long, 304 stainless steel with a chrome touch finish. It sets into the shower floor and takes the water away fast.', 935, 'متوفر عند المورد', 'In stock at the supplier', 'drain-30.webp', '[["النوع", "صفاية شاور خطية"], ["العرض", "٥.٥ سم"], ["الطول", "٣٠ سم"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "كروم تاتش"], ["الكود", "80"]]'::jsonb, '[["Type", "Linear shower drain"], ["Width", "5.5 cm"], ["Length", "30 cm"], ["Material", "304 stainless steel"], ["Finish", "Chrome touch"], ["Code", "80"]]'::jsonb, false, false, true, 130),
  ((select id from public.categories where slug = 'drains'), 'drain-40', '81', 'صفاية شاور طول ٤٠ سم', 'Linear Shower Drain, 40 cm', 'مقاس ٤٠ سم للحمامات المتوسطة.', 'The 40 cm size for a mid-size bathroom.', 'صفاية شاور خطية ٥.٥ × ٤٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. المقاس اللي بيمشي في معظم الحمامات.', 'A linear shower drain, 5.5 × 40 cm, 304 stainless steel with a chrome touch finish. The size that fits most bathrooms.', 1050, 'متوفر عند المورد', 'In stock at the supplier', 'drain-40.webp', '[["النوع", "صفاية شاور خطية"], ["العرض", "٥.٥ سم"], ["الطول", "٤٠ سم"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "كروم تاتش"], ["الكود", "81"]]'::jsonb, '[["Type", "Linear shower drain"], ["Width", "5.5 cm"], ["Length", "40 cm"], ["Material", "304 stainless steel"], ["Finish", "Chrome touch"], ["Code", "81"]]'::jsonb, false, false, true, 140),
  ((select id from public.categories where slug = 'drains'), 'drain-50', '82', 'صفاية شاور طول ٥٠ سم', 'Linear Shower Drain, 50 cm', 'مقاس ٥٠ سم للحمام الكبير.', 'The 50 cm size for a large bathroom.', 'صفاية شاور خطية ٥.٥ × ٥٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. بتغطي مساحة دش أوسع وتقلل تجميع المية.', 'A linear shower drain, 5.5 × 50 cm, 304 stainless steel with a chrome touch finish. It covers a wider shower area and leaves less standing water.', 1165, 'متوفر عند المورد', 'In stock at the supplier', 'drain-50.webp', '[["النوع", "صفاية شاور خطية"], ["العرض", "٥.٥ سم"], ["الطول", "٥٠ سم"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "كروم تاتش"], ["الكود", "82"]]'::jsonb, '[["Type", "Linear shower drain"], ["Width", "5.5 cm"], ["Length", "50 cm"], ["Material", "304 stainless steel"], ["Finish", "Chrome touch"], ["Code", "82"]]'::jsonb, false, false, true, 150),
  ((select id from public.categories where slug = 'drains'), 'drain-60', '83', 'صفاية شاور طول ٦٠ سم', 'Linear Shower Drain, 60 cm', 'أطول مقاس، للحمامات الواسعة.', 'The longest size, for wide bathrooms.', 'صفاية شاور خطية ٥.٥ × ٦٠ سم، ستانلس ستيل 304 بتشطيب كروم وملمس تاتش. أكبر مقاس في العيلة، وبتدّي شكل نضيف في أرضية الدش.', 'A linear shower drain, 5.5 × 60 cm, 304 stainless steel with a chrome touch finish. The largest in the family, and it gives a clean line in the shower floor.', 1275, 'متوفر عند المورد', 'In stock at the supplier', 'drain-chrome.webp', '[["النوع", "صفاية شاور خطية"], ["العرض", "٥.٥ سم"], ["الطول", "٦٠ سم"], ["الخامة", "ستانلس ستيل 304"], ["التشطيب", "كروم تاتش"], ["الكود", "83"]]'::jsonb, '[["Type", "Linear shower drain"], ["Width", "5.5 cm"], ["Length", "60 cm"], ["Material", "304 stainless steel"], ["Finish", "Chrome touch"], ["Code", "83"]]'::jsonb, true, false, true, 160),
  ((select id from public.categories where slug = 'accessories'), 'holder-chrome', '72', 'علاقة سماعة ايديال كروم', 'Hand Shower Holder, Ideal, Chrome', 'علاقة حائط للسماعة اليد، موديل ايديال.', 'Wall holder for the hand shower, Ideal model.', 'علاقة سماعة يد بتتركب على الحيطة، موديل ايديال بتشطيب كروم. بتتحرك عشان تظبط زاوية السماعة، وبتتباع لوحدها لو العلاقة القديمة باظت.', 'A wall-mounted holder for the hand shower, Ideal model, chrome finish. It tilts to set the angle, and you can buy it on its own when an old holder gives up.', 39, 'متوفر عند المورد', 'In stock at the supplier', 'holder-chrome.webp', '[["النوع", "علاقة سماعة يد"], ["الموديل", "ايديال"], ["التشطيب", "كروم"], ["الكود", "72"]]'::jsonb, '[["Type", "Hand shower holder"], ["Model", "Ideal"], ["Finish", "Chrome"], ["Code", "72"]]'::jsonb, false, false, true, 170),
  ((select id from public.categories where slug = 'accessories'), 'holder-gold', '73', 'علاقة سماعة ايديال جولد', 'Hand Shower Holder, Ideal, Gold', 'نفس العلاقة بتشطيب جولد لامع.', 'The same holder in polished gold.', 'علاقة سماعة يد موديل ايديال بتشطيب جولد لامع. بتكمّل السماعة الجولد وتخلي الطقم شكله واحد.', 'An Ideal hand shower holder in polished gold. It matches the gold shower set so the whole thing reads as one piece.', 88, 'متوفر عند المورد', 'In stock at the supplier', 'holder-gold.webp', '[["النوع", "علاقة سماعة يد"], ["الموديل", "ايديال"], ["التشطيب", "جولد لامع"], ["الكود", "73"]]'::jsonb, '[["Type", "Hand shower holder"], ["Model", "Ideal"], ["Finish", "Polished gold"], ["Code", "73"]]'::jsonb, false, false, true, 180),
  ((select id from public.categories where slug = 'accessories'), 'holder-black', '76', 'علاقة سماعة ايديال أسود مط', 'Hand Shower Holder, Ideal, Matte Black', 'نفس العلاقة بتشطيب أسود مط.', 'The same holder in matte black.', 'علاقة سماعة يد موديل ايديال بتشطيب أسود مط. أنسب حاجة لو السماعة عندك أسود مط.', 'An Ideal hand shower holder in matte black. The right match when your shower set is matte black.', 82, 'متوفر عند المورد', 'In stock at the supplier', 'holder-black.webp', '[["النوع", "علاقة سماعة يد"], ["الموديل", "ايديال"], ["التشطيب", "أسود مط"], ["الكود", "76"]]'::jsonb, '[["Type", "Hand shower holder"], ["Model", "Ideal"], ["Finish", "Matte black"], ["Code", "76"]]'::jsonb, false, false, true, 190),
  ((select id from public.categories where slug = 'accessories'), 'shattaf-kohler', '—', 'شطاف اتوماتيك كوهلر ٢ نظام', 'Automatic Shattaf, Kohler, 2 Settings', 'شطاف ABS بنظامين وخرطوم حراري.', 'ABS shattaf with two settings and a thermal hose.', 'شطاف اتوماتيك من عيلة كوهلر، ABS بتشطيب أسود، بنظامين (رش ومركز) وخرطوم حراري. بيتركب على مخرج المية العادي.', 'An automatic shattaf from the Kohler line: ABS in black, two settings (spray and centre) and a thermal hose. It fits a standard water outlet.', 390, 'متوفر عند المورد', 'In stock at the supplier', 'shattaf-black.webp', '[["النوع", "شطاف اتوماتيك"], ["الأنظمة", "٢ نظام"], ["الخامة", "ABS"], ["التشطيب", "أسود"], ["الكود", "—"]]'::jsonb, '[["Type", "Automatic shattaf"], ["Settings", "2"], ["Material", "ABS"], ["Finish", "Black"], ["Code", "—"]]'::jsonb, true, false, true, 200),
  ((select id from public.categories where slug = 'mirrors'), 'mirror-80', null, 'مراية دائرية بإضاءة ٨٠ سم', 'Round Backlit Mirror, 80 cm', 'إطار ذهبي رفيع وإضاءة خلفية دافية.', 'Slim gold rim with warm light behind it.', 'مراية دائرية قطر ٨٠ سم بإطار ذهبي رفيع وإضاءة خلفية دافية. الإضاءة من ورا المراية بتدي هالة على الحيطة، والمراية نفسها بتفضل نضيفة من غير لمبات ظاهرة.', 'A round mirror, 80 cm across, with a slim gold rim and warm light behind it. The light from behind gives a halo on the wall, and the face stays clean with no bulbs on show.', null, 'بيتأكد من المورد', 'Confirmed with the supplier', 'mirror-80.webp', '[["النوع", "مراية دائرية بإضاءة"], ["القطر", "٨٠ سم"], ["الإطار", "ذهبي رفيع"], ["الإضاءة", "خلفية دافية"], ["الكود والسعر", "من المورد — لسه مش متوفرين"]]'::jsonb, '[["Type", "Round backlit mirror"], ["Diameter", "80 cm"], ["Rim", "Slim gold"], ["Light", "Warm, from behind"], ["Code and price", "From the supplier, not yet confirmed"]]'::jsonb, true, true, true, 210),
  ((select id from public.categories where slug = 'mirrors'), 'mirror-60', null, 'مراية دائرية بإضاءة ٦٠ سم', 'Round Backlit Mirror, 60 cm', 'نفس المراية بمقاس أصغر للحمامات الصغيرة.', 'The same mirror, smaller, for a small bathroom.', 'نفس المراية الدائرية بإطار ذهبي رفيع وإضاءة خلفية دافية، بقطر ٦٠ سم. مناسبة للحمامات الصغيرة أو الحمام اللي فيه مراية تانية.', 'The same round mirror with a slim gold rim and warm light behind it, 60 cm across. Good for a small bathroom, or one that already has a second mirror.', null, 'بيتأكد من المورد', 'Confirmed with the supplier', 'mirror-60.webp', '[["النوع", "مراية دائرية بإضاءة"], ["القطر", "٦٠ سم"], ["الإطار", "ذهبي رفيع"], ["الإضاءة", "خلفية دافية"], ["الكود والسعر", "من المورد — لسه مش متوفرين"]]'::jsonb, '[["Type", "Round backlit mirror"], ["Diameter", "60 cm"], ["Rim", "Slim gold"], ["Light", "Warm, from behind"], ["Code and price", "From the supplier, not yet confirmed"]]'::jsonb, false, true, true, 220)
on conflict (slug) do nothing;

/* ==================================================================
   بعد ما تشغّل الملف ده:
   1) من Authentication → Providers، خلي Email شغال. لو مش عايز تأكيد
      إيميل، اقفل "Confirm email" وقت التجهيز.
   2) سجّل حساب المالك من الموقع (#/account) بنفس الإيميل اللي هتستخدمه،
      وبعدين شغّل السطر ده عشان تخليه owner:

      update public.profiles set role = 'owner'
      where id = (select id from auth.users where email = 'YOUR-EMAIL');

   3) حساب المورد: سجّل حساب تاني وخليه:

      update public.profiles set role = 'supplier'
      where id = (select id from auth.users where email = 'SUPPLIER-EMAIL');
=================================================================== */
-- ==================================================================
--   الصلاحيات (GRANT) — RLS لوحدها مش كفاية
--   RLS بتحدد أي صفوف العميل يشوفها، والـ GRANT بيحدد أصلاً يقدر يلمس
--   الجدول ولا لأ. لازم الاتنين مع بعض، وإلا كل حاجة بترجع 403.
-- ==================================================================
grant usage on schema public to anon, authenticated;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant select, insert, update on public.profiles to authenticated;

grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;

grant usage, select on all sequences in schema public to anon, authenticated;
-- ==================================================================
--   دعوة الموردين
--   المالك بيسجل إيميل صاحب المحل هنا، وأول ما الحساب يتعمل بالإيميل
--   ده البروفايل بياخد دور supplier تلقائيًا.
-- ==================================================================
create table if not exists public.supplier_invites (
  email       text primary key,
  full_name   text,
  invited_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  accepted_at timestamptz
);

alter table public.supplier_invites enable row level security;

drop policy if exists supplier_invites_owner on public.supplier_invites;
create policy supplier_invites_owner on public.supplier_invites
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

grant select, insert, update, delete on public.supplier_invites to authenticated;

create or replace function public.apply_supplier_invite()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.supplier_invites i where lower(i.email) = lower(new.email)) then
    new.role := 'supplier';
    update public.supplier_invites
       set accepted_at = coalesce(accepted_at, now())
     where lower(email) = lower(new.email);
  end if;
  return new;
end $$;

drop trigger if exists profiles_supplier_invite on public.profiles;
create trigger profiles_supplier_invite
  before insert on public.profiles
  for each row execute function public.apply_supplier_invite();

-- تأكيد سريع
select
  (select count(*) from information_schema.tables where table_schema='public' and table_name='supplier_invites') as invites_table,
  (select count(*) from pg_policies where schemaname='public' and tablename='supplier_invites') as invites_policies,
  (select count(*) from pg_trigger where tgname='profiles_supplier_invite') as invite_trigger;
-- ==================================================================
--   طلب من غير حساب (زائر)
--   العميل بيكمل من السلة على الشيك أوت ويكتب اسمه وموبايله وخلاص.
--   الأسعار بتتحسب من الكتالوج نفسه، والشحن بيتحدد على واتساب.
-- ==================================================================
create or replace function public.place_guest_order(
  p_name text, p_phone text, p_governorate text, p_address text, p_notes text, p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item jsonb;
begin
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = '' then
    raise exception 'الاسم ورقم الموبايل مطلوبين';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'السلة فاضية';
  end if;

  insert into public.orders (user_id, customer_name, phone, governorate, address, notes, status, subtotal, shipping, total)
  values (null, trim(p_name), trim(p_phone),
          nullif(trim(p_governorate), ''), nullif(trim(p_address), ''), nullif(trim(p_notes), ''),
          'new', 0, 0, 0)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    insert into public.order_items (order_id, product_id, code, name_ar, name_en, unit_price, qty)
    values (
      v_order.id,
      nullif(v_item->>'product_id', '')::uuid,
      nullif(v_item->>'code', ''),
      coalesce(v_item->>'name_ar', ''),
      nullif(v_item->>'name_en', ''),
      coalesce((v_item->>'unit_price')::numeric, 0),
      greatest(1, least(99, coalesce((v_item->>'qty')::int, 1)))
    );
  end loop;

  select * into v_order from public.orders where id = v_order.id;
  return jsonb_build_object(
    'id', v_order.id, 'order_no', v_order.order_no, 'status', v_order.status,
    'subtotal', v_order.subtotal, 'shipping', v_order.shipping, 'total', v_order.total,
    'created_at', v_order.created_at
  );
end $$;

revoke all on function public.place_guest_order(text,text,text,text,text,jsonb) from public;
grant execute on function public.place_guest_order(text,text,text,text,text,jsonb) to anon, authenticated;

select proname, prosecdef from pg_proc where proname = 'place_guest_order';
