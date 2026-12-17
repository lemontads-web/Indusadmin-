-- New Supabase projects may not open new tables to the website by themselves.
-- This says it plainly. Which ROWS each person can see or change is still
-- decided by the row-level security rules of the earlier migrations.
-- Safe to run twice.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.categories, public.products, public.product_images, public.product_related,
                public.media, public.banners, public.site_settings to anon;
