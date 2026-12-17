-- ════════════════════════════════════════════════════════════════════
-- Indus Heaters — every enquiry from the website forms is copied to the
-- admin's WhatsApp, one message per product with its photo. Safe to run again.
--
-- Sends through Meta's WhatsApp Cloud API with the template "new_enquiry"
-- (docs/WHATSAPP_COPY_SETUP.md). It stays quiet until these are filled in:
--   site_settings  whatsapp_alert_number  who receives the copy
--                  whatsapp_sender_id     Meta's "Phone number ID"
--                  project_url            https://xxxx.supabase.co, for the photos
--   Vault          whatsapp_token         Meta's access token (secret: never in a table)
-- A problem here never stops an enquiry from being saved.
-- Requests from the WhatsApp button are left out: that chat reaches the admin anyway.
-- ════════════════════════════════════════════════════════════════════

do $$ begin
  create extension if not exists pg_net;
exception when others then
  raise notice 'pg_net is not available here: %', sqlerrm;
end $$;

insert into public.site_settings (key, value, is_public) values
  ('whatsapp_sender_id', '""', false),
  ('project_url',        '""', false)
on conflict (key) do nothing;

alter table public.enquiries add column if not exists whatsapp_alert_requests bigint[];

create or replace function private.setting(k text)
returns text language sql stable security definer set search_path = '' as $$
  select nullif(btrim(value #>> '{}'), '') from public.site_settings where key = k
$$;

-- Template values may not be empty, long, or hold line breaks
create or replace function private.one_line(t text, max_len int)
returns text language sql immutable set search_path = '' as $$
  select coalesce(nullif(left(btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')), max_len), ''), '-')
$$;

-- Queues the messages. Returns 'not_set_up' or 'waiting'.
create or replace function private.send_whatsapp_copy(p_enquiry uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  e         public.enquiries;
  r         record;
  v_to      text := regexp_replace(coalesce(private.setting('whatsapp_alert_number'), ''), '\D', '', 'g');
  v_sender  text := private.setting('whatsapp_sender_id');
  v_base    text := rtrim(private.setting('project_url'), '/');
  v_token   text;
  v_ids     bigint[] := '{}';
  v_id      bigint;
begin
  if v_to = '' or v_sender is null or v_base is null then return 'not_set_up'; end if;
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'whatsapp_token';
  if coalesce(v_token, '') = '' then return 'not_set_up'; end if;

  select * into e from public.enquiries where id = p_enquiry;
  if not found then raise exception 'Enquiry not found.'; end if;

  for r in
    select coalesce(i.product_name, 'No product chosen') as product, coalesce(i.quantity::text, '-') as quantity, i.note,
      (select string_agg(m.key || ': ' || m.value, ', ') from jsonb_each_text(i.measurements) m where m.value <> '') as sizes,
      -- WhatsApp shows JPG and PNG only
      coalesce(
        (select md.path from public.product_images pi join public.media md on md.id = pi.media_id
          where pi.product_id = i.product_id and md.mime_type in ('image/jpeg', 'image/png')
          order by pi.sort_order limit 1),
        (select md.path from public.categories c join public.media md on md.id = c.image_id
          where md.mime_type in ('image/jpeg', 'image/png') order by c.sort_order limit 1)) as photo
    from (select 1) one left join public.enquiry_items i on i.enquiry_id = e.id
    limit 10
  loop
    select net.http_post(
      url := 'https://graph.facebook.com/v23.0/' || v_sender || '/messages',
      headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_token),
      body := jsonb_build_object(
        'messaging_product', 'whatsapp', 'to', v_to, 'type', 'template',
        'template', jsonb_build_object(
          'name', 'new_enquiry', 'language', jsonb_build_object('code', 'en'),
          'components', jsonb_build_array(
            jsonb_build_object('type', 'header', 'parameters', jsonb_build_array(
              jsonb_build_object('type', 'image', 'image', jsonb_build_object(
                'link', v_base || '/storage/v1/object/public/media/' || r.photo)))),
            jsonb_build_object('type', 'body', 'parameters', (
              select jsonb_agg(jsonb_build_object('type', 'text', 'text', t) order by n)
              from unnest(array[
                private.one_line(r.product, 120),
                r.quantity,
                private.one_line(concat_ws('. ', r.sizes, r.note), 250),
                private.one_line(concat_ws(', ', e.customer_name, e.company_name), 120),
                private.one_line(e.phone, 30),
                private.one_line(e.message, 300),
                private.one_line(e.ref, 10)
              ]) with ordinality as v(t, n))))))
    ) into v_id;
    v_ids := v_ids || v_id;
  end loop;

  update public.enquiries set whatsapp_alert_requests = v_ids, whatsapp_alert_sent_at = now() where id = e.id;
  return 'waiting';
end $$;

create or replace function private.copy_new_enquiry()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.send_whatsapp_copy(new.id);
  return null;
exception when others then
  raise warning 'WhatsApp copy not sent: %', sqlerrm;
  return null;
end $$;

-- "deferred": runs when everything is saved, so the products are there too
drop trigger if exists enquiries_whatsapp_copy on public.enquiries;
create constraint trigger enquiries_whatsapp_copy
  after insert on public.enquiries deferrable initially deferred
  for each row when (new.source = 'website_form')
  execute function private.copy_new_enquiry();

-- ── For the admin panel ─────────────────────────────────────────────
-- What happened to the copy: not_set_up, none, waiting, sent, or "failed: reason"
create or replace function public.whatsapp_copy_status(p_enquiry uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_ids bigint[]; v_at timestamptz; v_bad text; v_back int;
begin
  if not private.can_manage_enquiries() then raise exception 'permission denied' using errcode = '42501'; end if;
  if private.setting('whatsapp_sender_id') is null or private.setting('project_url') is null
     or not exists (select 1 from vault.decrypted_secrets where name = 'whatsapp_token' and decrypted_secret <> '') then
    return 'not_set_up';
  end if;
  select whatsapp_alert_requests, whatsapp_alert_sent_at into v_ids, v_at from public.enquiries where id = p_enquiry;
  if v_ids is null then return 'none'; end if;
  select count(*), max(coalesce(
           case when h.status_code between 200 and 299 then null
                when h.content ~ '^\s*\{' then h.content::jsonb #>> '{error,message}' end,
           case when h.status_code between 200 and 299 then null else coalesce(h.error_msg, 'WhatsApp did not answer') end))
    into v_back, v_bad from net._http_response h where h.id = any (v_ids);
  if v_bad is not null then return 'failed: ' || v_bad; end if;
  -- answers are only kept for some hours; a failure is seen well before that
  if v_back = cardinality(v_ids) or v_at < now() - interval '1 hour' then return 'sent'; end if;
  return 'waiting';
end $$;

create or replace function public.send_whatsapp_copy(p_enquiry uuid)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_manage_enquiries() then raise exception 'permission denied' using errcode = '42501'; end if;
  return private.send_whatsapp_copy(p_enquiry);
end $$;

revoke all on function private.setting(text), private.one_line(text, int), private.send_whatsapp_copy(uuid),
  private.copy_new_enquiry() from public, anon, authenticated;
revoke all on function public.whatsapp_copy_status(uuid), public.send_whatsapp_copy(uuid) from public, anon;
grant execute on function public.whatsapp_copy_status(uuid), public.send_whatsapp_copy(uuid) to authenticated;
