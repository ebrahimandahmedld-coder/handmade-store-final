\set ON_ERROR_STOP on
create function public.t_fail(q text, label text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then raise notice 'PASS %', label; return; end;
  raise exception 'FAIL %', label;
end $$;
create function public.t_ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAIL %', label; end if; raise notice 'PASS %', label; end $$;
grant execute on function t_fail(text,text), t_ok(boolean,text) to anon, authenticated, service_role;
insert into auth.users values ('00000000-0000-0000-0000-000000000001','{"role":"admin"}'),
                              ('00000000-0000-0000-0000-000000000002','{}');
select t_ok((select role from profiles where id::text like '%001')='customer','signup cannot choose admin');
update profiles set role='admin' where id::text like '%002';
select id as v from product_variants where price_egp=350 \gset
\set cust '{"name":"عميل تجريبي","phone":"01012345678","governorate":"الغربية","address":"شارع تجريبي رقم 1"}'

set role anon;
select t_fail($$select create_order('{}','[]',gen_random_uuid())$$,'anon cannot call create_order');
select t_fail($$select * from orders$$,'anon cannot read orders');
select t_fail($$update product_variants set price_egp=1$$,'anon cannot change price');
reset role; set role authenticated; set app.uid='00000000-0000-0000-0000-000000000001';
select t_fail($$update profiles set role='admin'$$,'user cannot promote self');
update product_variants set price_egp=1;
select t_ok((select min(price_egp) from product_variants)=350,'non-admin price update ignored');
reset role; set role service_role;
select create_order(:'cust', format('[{"variant_id":"%s","quantity":2,"price":1}]',:'v')::jsonb,
  '11111111-1111-1111-1111-111111111111') as no \gset
select create_order(:'cust', format('[{"variant_id":"%s","quantity":2}]',:'v')::jsonb,'11111111-1111-1111-1111-111111111111');
reset role;
select t_ok((select count(*)=1 and min(total)=780 from orders),'server price + shipping, no duplicate');
select t_ok((select stock from product_variants where id=:'v')=3,'stock reserved');
select t_fail(format($$select create_order(%L,'[{"variant_id":"%s","quantity":9}]',gen_random_uuid())$$,:'cust',:'v'),'oversell blocked');
select t_fail(format($$select create_order(%L,'[{"variant_id":"%s","quantity":3},{"variant_id":"%s","quantity":-2}]',gen_random_uuid())$$,:'cust',:'v',:'v'),'negative quantity blocked');
select t_ok(track_order(:'no','01099999999') is null,'tracking needs matching phone');
select t_fail(format($$select submit_review(%L,'01012345678',(select id from order_items limit 1),5,'x')$$,:'no'),'no review before delivery');
set role authenticated; set app.uid='00000000-0000-0000-0000-000000000002';
select t_fail($$update orders set total=1$$,'admin cannot edit totals');
update orders set status='cancelled';
select t_fail($$update orders set status='confirmed'$$,'cancelled stays cancelled');
select t_ok((select stock from product_variants where id=:'v')=5,'cancel restores stock');

reset role; reset app.uid; set role service_role;
select create_order(:'cust', format('[{"variant_id":"%s","quantity":1}]',:'v')::jsonb, gen_random_uuid()) as d \gset
reset role; update orders set status='delivered' where order_no=:'d';
select i.id as item from order_items i join orders o on o.id=i.order_id where o.order_no=:'d' \gset
set role service_role; select submit_review(:'d','01012345678',:'item',5,'ممتاز'); reset role;
set role anon; select t_ok((select count(*) from reviews)=0,'unapproved review hidden'); reset role;
set role authenticated; set app.uid='00000000-0000-0000-0000-000000000001';
select t_fail($$insert into products(category_id,title_ar,slug) values (1,'x','x')$$,'customer cannot add product');
set app.uid='00000000-0000-0000-0000-000000000002';
insert into products(category_id,title_ar,slug) values (1,'منتج المدير','admin-item');
update reviews set is_approved=true;
select t_ok(exists(select 1 from products where slug='admin-item') and (select bool_and(is_approved) from reviews),'admin manages products and reviews');
reset role;
