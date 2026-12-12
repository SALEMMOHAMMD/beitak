-- 1) place_guest_order: بترجع القطع كمان، مش رأس الطلب بس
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
  v_items jsonb;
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
  select coalesce(jsonb_agg(jsonb_build_object(
      'name_ar', i.name_ar, 'name_en', i.name_en, 'code', i.code,
      'unit_price', i.unit_price, 'qty', i.qty, 'line_total', i.line_total
    ) order by i.created_at), '[]'::jsonb) into v_items
    from public.order_items i where i.order_id = v_order.id;

  return jsonb_build_object(
    'id', v_order.id, 'order_no', v_order.order_no, 'status', v_order.status,
    'subtotal', v_order.subtotal, 'shipping', v_order.shipping, 'total', v_order.total,
    'created_at', v_order.created_at, 'order_items', v_items
  );
end $$;

-- 2) قراءة طلب زائر بعد التحديث أو من تاب تاني (اللينك نفسه هو المفتاح)
create or replace function public.get_guest_order(p_id uuid) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.orders;
  v_items jsonb;
begin
  select * into v from public.orders where id = p_id;
  if v.id is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'name_ar', i.name_ar, 'name_en', i.name_en, 'code', i.code,
      'unit_price', i.unit_price, 'qty', i.qty, 'line_total', i.line_total
    ) order by i.created_at), '[]'::jsonb) into v_items
    from public.order_items i where i.order_id = v.id;
  return jsonb_build_object(
    'id', v.id, 'order_no', v.order_no, 'status', v.status,
    'customer_name', v.customer_name, 'phone', v.phone,
    'governorate', v.governorate, 'address', v.address, 'notes', v.notes,
    'subtotal', v.subtotal, 'shipping', v.shipping, 'total', v.total,
    'created_at', v.created_at, 'order_items', v_items
  );
end $$;

revoke all on function public.get_guest_order(uuid) from public;
grant execute on function public.get_guest_order(uuid) to anon, authenticated;
