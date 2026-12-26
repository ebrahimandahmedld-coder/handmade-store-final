-- يتنفذ بعد schema.sql
alter table products add column description_en text, add column is_gift_ready boolean not null default false;
alter table artisans add column name_en text, add column story_en text;
