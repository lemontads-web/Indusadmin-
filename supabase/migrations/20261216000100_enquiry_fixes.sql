-- ════════════════════════════════════════════════════════════════════
-- Indus Heaters — three enquiry fixes. Safe to run again.
--  1. Phone numbers typed with dots, letters or two numbers are accepted;
--     what the customer typed is kept in the message.
--  2. DWG, STEP and HEIF drawings/photos may be attached.
--  3. "Ask on WhatsApp" requests are recorded (no phone number yet), with a
--     short reference that is also in the customer's WhatsApp message.
-- ════════════════════════════════════════════════════════════════════

-- ── Enquiries: reference, and WhatsApp requests without a phone ─────
alter table public.enquiries add column if not exists ref text;
create unique index if not exists enquiries_ref_idx on public.enquiries (ref);
alter table public.enquiries alter column phone drop not null;
alter table public.enquiries drop constraint if exists enquiries_phone_needed;
alter table public.enquiries add constraint enquiries_phone_needed
  check (phone is not null or source = 'whatsapp_button');

update storage.buckets set allowed_mime_types = array[
  'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel', 'application/dxf', 'image/vnd.dxf', 'image/vnd.dwg', 'model/step']
where id = 'enquiry-attachments';

-- First usable number in what was typed: "98765.43210 / 044 2345" → "98765 43210"
create or replace function private.clean_phone(raw text)
returns text language sql immutable set search_path = '' as $$
  select case when length(clean) <= 20 then clean
              else case when clean like '+%' then '+' else '' end || regexp_replace(clean, '\D', '', 'g') end
  from regexp_split_to_table(coalesce(raw, ''), '[/,;|&]|[[:alpha:]]+') with ordinality as t(part, n),
       lateral (select btrim(regexp_replace(regexp_replace(part, '[^0-9+() -]+', ' ', 'g'), '\s+', ' ', 'g'), ' -') as clean) c
  where length(regexp_replace(part, '\D', '', 'g')) between 7 and 15
  order by n limit 1
$$;
revoke all on function private.clean_phone(text) from public, anon, authenticated;

create or replace function public.submit_enquiry(payload jsonb)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  new_id   uuid;
  item     jsonb;
  att      jsonb;
  v_raw    text := btrim(coalesce(payload ->> 'phone', ''));
  v_phone  text := private.clean_phone(payload ->> 'phone');
  v_source public.enquiry_source := coalesce((payload ->> 'source')::public.enquiry_source, 'website_form');
  v_name   text := btrim(coalesce(payload ->> 'customer_name', ''));
  v_ref    text := upper(coalesce(payload ->> 'ref', ''));
  v_msg    text := left(payload ->> 'message', 4000);
  v_items  jsonb := coalesce(payload -> 'items', '[]'::jsonb);
  v_atts   jsonb := coalesce(payload -> 'attachments', '[]'::jsonb);
begin
  if v_ref !~ '^[A-HJ-NP-Z2-9]{6}$' then
    v_ref := upper(translate(substr(md5(gen_random_uuid()::text), 1, 6), '01', 'xy'));
  end if;
  -- the same request sent twice (e.g. WhatsApp tapped again) is saved once
  select id into new_id from public.enquiries where ref = v_ref;
  if new_id is not null then return new_id; end if;

  if v_name = '' then
    if v_source <> 'whatsapp_button' then raise exception 'Please enter your name.'; end if;
    v_name := 'WhatsApp customer';
  end if;
  if v_phone is null and v_source <> 'whatsapp_button' then
    raise exception 'Please enter a valid phone number.';
  end if;
  if jsonb_typeof(v_items) <> 'array' or jsonb_array_length(v_items) > 50 then
    raise exception 'Too many products in one enquiry (max 50).';
  end if;
  if v_source = 'whatsapp_button' and jsonb_array_length(v_items) = 0 then
    raise exception 'Nothing to save.';
  end if;
  if jsonb_typeof(v_atts) <> 'array' or jsonb_array_length(v_atts) > 5 then
    raise exception 'Too many attachments (max 5).';
  end if;
  -- simple spam guard: max 5 per phone number per hour; 30 an hour without a number
  if v_phone is not null and (select count(*) from public.enquiries
      where phone = v_phone and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many enquiries from this number. Please try again later or contact us on WhatsApp.';
  end if;
  if v_phone is null and (select count(*) from public.enquiries
      where phone is null and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Too many enquiries right now. Please try again later.';
  end if;

  if v_phone is not null and regexp_replace(v_phone, '\D', '', 'g') <> regexp_replace(v_raw, '\D', '', 'g') then
    v_msg := concat_ws(E'\n', nullif(v_msg, ''), 'Phone as typed: ' || left(v_raw, 120));
  end if;

  insert into public.enquiries (ref, customer_name, company_name, phone, has_whatsapp, email, city,
                                delivery_address, message, source)
  values (
    v_ref,
    left(v_name, 120),
    left(payload ->> 'company_name', 160),
    v_phone,
    coalesce((payload ->> 'has_whatsapp')::boolean, true),
    left(payload ->> 'email', 160),
    left(payload ->> 'city', 80),
    left(payload ->> 'delivery_address', 1000),
    v_msg,
    v_source
  )
  returning id into new_id;

  for item in select * from jsonb_array_elements(v_items) loop
    insert into public.enquiry_items (enquiry_id, product_id, product_name, quantity, measurements, note)
    values (
      new_id,
      (select p.id from public.products p where p.slug = item ->> 'product_slug'),
      left(coalesce(item ->> 'product_name', item ->> 'product_slug', 'Unknown product'), 160),
      greatest(1, least(100000, coalesce((item ->> 'quantity')::int, 1))),
      case when jsonb_typeof(item -> 'measurements') = 'object' then item -> 'measurements' else '{}'::jsonb end,
      left(item ->> 'note', 1000)
    );
  end loop;

  for att in select * from jsonb_array_elements(v_atts) loop
    -- only files uploaded to the public drop-folder are accepted
    if (att ->> 'path') like 'incoming/%' and (att ->> 'path') not like '%..%' then
      insert into public.enquiry_attachments (enquiry_id, path, filename, mime_type, size_bytes)
      values (new_id, att ->> 'path', left(att ->> 'filename', 200), att ->> 'mime_type',
              (att ->> 'size_bytes')::bigint);
    end if;
  end loop;

  return new_id;
end $$;
revoke all on function public.submit_enquiry(jsonb) from public;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;
