-- متجر الحرف اليدوية (بائع واحد). يتنفذ مرة واحدة في SQL Editor على مشروع جديد.
begin;

create table profiles(
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now());
create table categories(id serial primary key, name_ar text not null, name_en text, slug text unique not null);
-- الحرفيين محتوى فقط، من غير حسابات
create table artisans(id uuid primary key default gen_random_uuid(), name_ar text not null,
  story_ar text, region text, image_url text);
create table products(
  id uuid primary key default gen_random_uuid(),
  category_id int not null references categories, artisan_id uuid references artisans on delete set null,
  title_ar text not null, title_en text, slug text unique not null, description_ar text,
  region text, materials text, images text[] not null default '{}',
  is_made_to_order boolean not null default false,
  lead_time_days int check (lead_time_days > 0),
  is_active boolean not null default true, created_at timestamptz not null default now());
-- السعر والمخزون على الخيار (كل منتج له خيار واحد على الأقل)
create table product_variants(
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  name_ar text not null default 'قياسي',
  price_egp numeric(10,2) not null check (price_egp > 0),
  stock int not null default 0 check (stock >= 0));
create table shipping_rates(governorate text primary key, fee_egp numeric(8,2) not null check (fee_egp >= 0),
  is_active boolean not null default true);
create table orders(
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),
  request_id uuid unique not null,            -- يمنع تكرار الطلب عند الضغط مرتين
  customer_id uuid references auth.users on delete set null,
  customer_name text not null, customer_phone text not null,
  governorate text not null references shipping_rates, address text not null, notes text,
  subtotal numeric(10,2) not null default 0, shipping_fee numeric(8,2) not null,
  total numeric(10,2) not null default 0,
  payment_method text not null default 'cod' check (payment_method in ('cod','card')),
  status text not null default 'pending_confirmation' check (status in
    ('pending_confirmation','confirmed','crafting','shipped','delivered','cancelled')),
  created_at timestamptz not null default now());
create table order_items(
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  variant_id uuid references product_variants on delete set null,
  product_id uuid references products on delete set null,
  title text not null, quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  reserved boolean not null);                 -- هل اتخصم من المخزون؟
create table reviews(
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid unique not null references order_items on delete cascade,
  product_id uuid not null references products on delete cascade,
  rating int not null check (rating between 1 and 5), comment text check (length(comment) <= 1000),
  is_approved boolean not null default false, created_at timestamptz not null default now());

-- هل المستخدم الحالي مدير؟
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'admin') $$;

-- أي حساب جديد عميل دائماً؛ الدور لا يؤخذ من بيانات التسجيل
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- إنشاء الطلب: عملية واحدة، الأسعار والشحن من قاعدة البيانات فقط
-- p_customer: {name, phone, governorate, address, notes} / p_items: [{variant_id, quantity}]
create function create_order(p_customer jsonb, p_items jsonb, p_request_id uuid, p_user uuid default null)
returns text language plpgsql security definer set search_path=public as $$
declare o orders; it record; v record; fee numeric; sub numeric := 0;
  ph text := p_customer->>'phone';
begin
  -- طلبات نفس الرقم تتنفذ بالدور (لحد التكرار ولنفس request_id)
  perform pg_advisory_xact_lock(hashtext(coalesce(ph,'')));
  select * into o from orders where request_id = p_request_id;
  if found then
    if o.customer_phone <> ph then raise exception 'INVALID_REQUEST'; end if;
    return o.order_no;
  end if;
  if coalesce(ph,'') !~ '^01[0125][0-9]{8}$' then raise exception 'INVALID_PHONE'; end if;
  if length(trim(coalesce(p_customer->>'name',''))) < 3
     or length(trim(coalesce(p_customer->>'address',''))) < 10 then raise exception 'INVALID_CUSTOMER'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30
    then raise exception 'INVALID_ITEMS'; end if;
  if (select count(*) from orders where customer_phone = ph and status='pending_confirmation') >= 3
    then raise exception 'TOO_MANY_PENDING'; end if;
  select fee_egp into fee from shipping_rates where governorate = p_customer->>'governorate' and is_active;
  if not found then raise exception 'NO_SHIPPING'; end if;

  insert into orders(request_id, customer_id, customer_name, customer_phone, governorate, address, notes, shipping_fee)
  values (p_request_id, p_user, trim(p_customer->>'name'), ph, p_customer->>'governorate',
          trim(p_customer->>'address'), left(p_customer->>'notes',500), fee) returning * into o;

  -- دمج التكرار، والقفل بترتيب ثابت لتجنب التعارض
  for it in select (e->>'variant_id')::uuid vid, sum((e->>'quantity')::int) qty
            from jsonb_array_elements(p_items) e group by 1 order by 1 loop
    if it.qty is null or it.qty not between 1 and 20
       or exists(select 1 from jsonb_array_elements(p_items) e
                 where (e->>'variant_id')::uuid = it.vid and coalesce((e->>'quantity')::int,0) < 1)
      then raise exception 'INVALID_QUANTITY'; end if;
    select pv.price_egp, pv.stock, pv.name_ar, p.id pid, p.title_ar, p.is_made_to_order mto into v
      from product_variants pv join products p on p.id = pv.product_id
      where pv.id = it.vid and p.is_active for update of pv;
    if not found then raise exception 'UNAVAILABLE'; end if;
    if not v.mto then
      if v.stock < it.qty then raise exception 'OUT_OF_STOCK'; end if;
      update product_variants set stock = stock - it.qty where id = it.vid;
    end if;
    insert into order_items(order_id, variant_id, product_id, title, quantity, unit_price, reserved)
    values (o.id, it.vid, v.pid, v.title_ar || ' - ' || v.name_ar, it.qty, v.price_egp, not v.mto);
    sub := sub + v.price_egp * it.qty;
  end loop;
  update orders set subtotal = sub, total = sub + fee where id = o.id;
  return o.order_no;
end $$;

-- الإلغاء يرجع المخزون مرة واحدة، والطلب الملغي لا يعاد فتحه
create function on_order_status() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then raise exception 'ORDER_CANCELLED'; end if;
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update product_variants pv set stock = pv.stock + i.quantity
      from order_items i where i.order_id = new.id and i.variant_id = pv.id and i.reserved;
  end if;
  return new;
end $$;
create trigger order_status before update of status on orders for each row execute function on_order_status();

-- التتبع يتطلب رقم الطلب والتليفون معاً
create function track_order(p_no text, p_phone text) returns jsonb
language sql stable security definer set search_path=public as $$
  select jsonb_build_object('order_no',o.order_no,'status',o.status,'total',o.total,'shipping_fee',o.shipping_fee,
    'items',(select jsonb_agg(jsonb_build_object('id',i.id,'title',i.title,'quantity',i.quantity,'unit_price',i.unit_price))
             from order_items i where i.order_id=o.id))
  from orders o where o.order_no = upper(p_no) and o.customer_phone = p_phone $$;

-- تقييم من مشتري استلم طلبه فقط، ويظهر بعد موافقة المدير
create function submit_review(p_no text, p_phone text, p_item uuid, p_rating int, p_comment text)
returns void language plpgsql security definer set search_path=public as $$
begin
  insert into reviews(order_item_id, product_id, rating, comment)
  select i.id, i.product_id, p_rating, p_comment from order_items i join orders o on o.id=i.order_id
  where i.id=p_item and o.order_no=upper(p_no) and o.customer_phone=p_phone
    and o.status='delivered' and i.product_id is not null;
  if not found then raise exception 'NOT_ELIGIBLE'; end if;
end $$;

-- الصلاحيات: نسحب كل شيء ثم نمنح المطلوب فقط
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant usage on all sequences in schema public to authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select on categories, artisans, products, product_variants, shipping_rates, reviews to anon, authenticated;
grant select on profiles, orders, order_items to authenticated;
grant insert, update, delete on categories, artisans, products, product_variants, shipping_rates to authenticated;
grant update(full_name, phone) on profiles to authenticated;   -- لا يقدر يعدل role
grant update(status) on orders to authenticated;               -- لا يقدر يعدل المبالغ
grant update(is_approved), delete on reviews to authenticated;
grant execute on function is_admin() to anon, authenticated, service_role;
-- دوال الطلبات للسيرفر فقط (بعد التحقق وحماية السبام)
grant execute on function create_order(jsonb,jsonb,uuid,uuid), track_order(text,text),
  submit_review(text,text,uuid,int,text) to service_role;

do $$ declare t text; begin
  foreach t in array array['profiles','categories','artisans','products','product_variants','shipping_rates','orders','order_items','reviews'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy admin_all on %I to authenticated using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;
create policy public_read on categories for select using (true);
create policy public_read on artisans for select using (true);
create policy public_read on shipping_rates for select using (is_active);
create policy public_read on products for select using (is_active);
create policy public_read on product_variants for select
  using (exists(select 1 from products p where p.id=product_id and p.is_active));
create policy public_read on reviews for select using (is_approved);
create policy own_read on profiles for select to authenticated using (id = auth.uid());
create policy own_update on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy own_read on orders for select to authenticated using (customer_id = auth.uid());
create policy own_read on order_items for select to authenticated
  using (exists(select 1 from orders o where o.id=order_id and o.customer_id=auth.uid()));

-- تخزين الصور: قراءة عامة بالرابط، والرفع للمدير فقط
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('craft-images','craft-images',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy craft_admin on storage.objects to authenticated
  using (bucket_id='craft-images' and public.is_admin()) with check (bucket_id='craft-images' and public.is_admin());

-- بيانات تجريبية (أسعار الشحن أمثلة: عدلها)
insert into shipping_rates(governorate, fee_egp)
select g, case when g in ('القاهرة','الجيزة','القليوبية') then 60
  when g in ('أسوان','الأقصر','قنا','سوهاج','مطروح','الوادي الجديد','البحر الأحمر','شمال سيناء','جنوب سيناء') then 110 else 80 end
from unnest(string_to_array('القاهرة,الجيزة,القليوبية,الإسكندرية,البحيرة,الغربية,المنوفية,الدقهلية,كفر الشيخ,دمياط,الشرقية,بورسعيد,الإسماعيلية,السويس,الفيوم,بني سويف,المنيا,أسيوط,سوهاج,قنا,الأقصر,أسوان,البحر الأحمر,الوادي الجديد,مطروح,شمال سيناء,جنوب سيناء', ',')) g;
insert into categories(name_ar,name_en,slug) values ('فخار','Pottery','pottery'),('تلي','Tally','tally'),('نحاس','Brass','brass');
insert into products(category_id,title_ar,slug,region,is_made_to_order,lead_time_days) values
 (1,'طبق فخار من قرية تونس','tunis-plate','الفيوم',false,null),
 (2,'شال تلي أخميمي','akhmim-shawl','سوهاج',true,14),
 (3,'فانوس نحاس منقوش','brass-lantern','القاهرة',false,null);
insert into product_variants(product_id,price_egp,stock)
select id, case slug when 'tunis-plate' then 350 when 'akhmim-shawl' then 1800 else 950 end,
  case when is_made_to_order then 0 else 5 end from products;
commit;
