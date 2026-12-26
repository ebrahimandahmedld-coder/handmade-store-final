#!/bin/sh
# يشتغل بمستخدم postgres: يبني قاعدة مؤقتة وينفذ الاختبارات
set -e; cd "$(dirname "$0")/.."
dropdb --if-exists craft; createdb craft
psql -qd craft -v ON_ERROR_STOP=1 -f tests/00_stub.sql -f supabase/schema.sql -f supabase/002_catalog.sql
psql -qd craft -f tests/test.sql
# عميلين على آخر قطعة في نفس اللحظة
psql -qd craft -c "update product_variants set stock=1 where price_egp=950"
order() { psql -qtd craft -c "select create_order(jsonb_build_object('name','عميل','phone','$1','governorate','القاهرة','address','عنوان تجريبي طويل'), jsonb_build_array(jsonb_build_object('variant_id',(select id from product_variants where price_egp=950),'quantity',1)), gen_random_uuid())" 2>&1; }
order 01111111111 >/tmp/a & order 01222222222 >/tmp/b & wait
[ "$(cat /tmp/a /tmp/b | grep -c OUT_OF_STOCK)" = 1 ] && echo "PASS concurrent last item sold once" || { echo FAIL concurrency; exit 1; }
