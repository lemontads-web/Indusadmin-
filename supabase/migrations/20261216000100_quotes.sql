-- ════════════════════════════════════════════════════════════════════
-- Indus Heaters — quotes, and three enquiry fixes. Safe to run again.
--  1. Phone numbers typed with dots, letters or two numbers are accepted;
--     what the customer typed is kept in the message.
--  2. DWG, STEP and HEIF drawings/photos may be attached.
--  3. "Ask on WhatsApp" requests are recorded (no phone number yet), with a
--     short reference that is also in the customer's WhatsApp message.
--  4. Quotes: numbered per financial year, GST worked out here, locked once
--     finished, changed only through a revision.
-- Staff (owner + sales) only. Visitors can never see or touch a quote.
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

-- ── Quotes ──────────────────────────────────────────────────────────
create table if not exists public.quote_counters (
  fin_year text primary key,          -- '2026-27' (April to March)
  last_no  int not null default 0
);

create table if not exists public.quotes (
  id               uuid primary key default gen_random_uuid(),
  enquiry_id       uuid not null references public.enquiries (id) on delete cascade,
  quote_no         text not null,                       -- 'IHQ/2026-27/0001'
  revision         int  not null default 0,             -- 0 = first version, then R1, R2…
  status           text not null default 'draft' check (status in ('draft', 'final')),
  quote_date       date not null default ((now() at time zone 'Asia/Kolkata')::date),
  valid_until      date,
  customer         jsonb not null default '{}' check (jsonb_typeof(customer) = 'object'),
  lines            jsonb not null default '[]' check (jsonb_typeof(lines) = 'array'),
  discount_percent numeric(5,2) not null default 0 check (discount_percent between 0 and 100),
  terms            jsonb not null default '{}' check (jsonb_typeof(terms) = 'object'),
  seller           jsonb,                               -- our details as they were when finished
  taxable          numeric(14,2) not null default 0,
  cgst             numeric(14,2) not null default 0,
  sgst             numeric(14,2) not null default 0,
  igst             numeric(14,2) not null default 0,
  total            numeric(14,2) not null default 0,
  finished_at      timestamptz,
  sent_at          timestamptz,
  created_by       uuid references auth.users (id) on delete set null,
  updated_by       uuid references auth.users (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (quote_no, revision)
);
create index if not exists quotes_enquiry_idx    on public.quotes (enquiry_id);
create index if not exists quotes_created_idx    on public.quotes (created_at desc);
create index if not exists quotes_created_by_idx on public.quotes (created_by);
create index if not exists quotes_updated_by_idx on public.quotes (updated_by);

drop trigger if exists quotes_updated_at on public.quotes;
create trigger quotes_updated_at before update on public.quotes for each row execute function public.set_updated_at();
drop trigger if exists quotes_stamp on public.quotes;
create trigger quotes_stamp before insert or update on public.quotes for each row execute function public.stamp_user();
drop trigger if exists quotes_audit on public.quotes;
create trigger quotes_audit after insert or update or delete on public.quotes for each row execute function public.write_audit();

alter table public.quotes         enable row level security;
alter table public.quote_counters enable row level security;
revoke all on public.quotes, public.quote_counters from anon;
revoke all on public.quote_counters from authenticated;
revoke all on public.quotes from authenticated;
grant select, delete on public.quotes to authenticated;   -- changes go through the functions below

drop policy if exists "sales reads quotes" on public.quotes;
create policy "sales reads quotes" on public.quotes
  for select to authenticated using (private.can_manage_enquiries());
drop policy if exists "sales deletes draft quotes" on public.quotes;
create policy "sales deletes draft quotes" on public.quotes
  for delete to authenticated using (private.can_manage_enquiries() and status = 'draft');

-- Our details for quotes; the owner fills in the GSTIN and bank on the Quote settings page
insert into public.site_settings (key, value, is_public)
values ('quote_settings', '{"state": "Tamil Nadu", "gstin": "", "bank": "", "gst_percent": 18, "hsn": "", "valid_days": 15, "payment": "", "delivery": "", "notes": ""}', false)
on conflict (key) do nothing;

-- Adds up a quote. Same steps as src/admin/lib/quoteTotals.js.
create or replace function private.quote_totals(p_lines jsonb, p_discount numeric, p_same_state boolean,
                                                out taxable numeric, out cgst numeric, out sgst numeric, out igst numeric, out total numeric)
language plpgsql immutable set search_path = '' as $$
declare
  l   jsonb;
  net numeric;
  gst numeric;
begin
  taxable := 0; cgst := 0; sgst := 0; igst := 0;
  for l in select * from jsonb_array_elements(p_lines) loop
    net := round((l ->> 'qty')::numeric * (l ->> 'rate')::numeric * (100 - p_discount) / 100, 2);
    gst := (l ->> 'gst')::numeric;
    taxable := taxable + net;
    if p_same_state then
      cgst := cgst + round(net * gst / 200, 2);
      sgst := sgst + round(net * gst / 200, 2);
    else
      igst := igst + round(net * gst / 100, 2);
    end if;
  end loop;
  total := taxable + cgst + sgst + igst;
end $$;
revoke all on function private.quote_totals(jsonb, numeric, boolean) from public, anon, authenticated;

-- Creates or changes a draft. Returns the quote's id.
create or replace function public.save_quote(payload jsonb)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  q        public.quotes;
  v_id     uuid := nullif(payload ->> 'id', '')::uuid;
  v_lines  jsonb;
  v_cust   jsonb := coalesce(payload -> 'customer', '{}'::jsonb);
  v_terms  jsonb := coalesce(payload -> 'terms', '{}'::jsonb);
  v_disc   numeric := round(coalesce((payload ->> 'discount_percent')::numeric, 0), 2);
  v_date   date := coalesce((payload ->> 'quote_date')::date, (now() at time zone 'Asia/Kolkata')::date);
  v_year   int;
  v_fy     text;
  v_no     int;
  v_tot    record;
begin
  if not private.can_manage_enquiries() then
    raise exception 'You do not have permission to make quotes.' using errcode = '42501';
  end if;
  if jsonb_typeof(payload -> 'lines') is distinct from 'array' or jsonb_array_length(payload -> 'lines') not between 1 and 60 then
    raise exception 'A quote needs between 1 and 60 lines.';
  end if;

  select jsonb_agg(jsonb_build_object(
           'description', left(btrim(coalesce(l ->> 'description', '')), 200),
           'details',     left(btrim(coalesce(l ->> 'details', '')), 500),
           'hsn',         left(btrim(coalesce(l ->> 'hsn', '')), 12),
           'unit',        left(btrim(coalesce(nullif(l ->> 'unit', ''), 'Nos')), 12),
           'qty',         (l ->> 'qty')::int,
           'rate',        round(coalesce((l ->> 'rate')::numeric, 0), 2),
           'gst',         round(coalesce((l ->> 'gst')::numeric, 0), 2)) order by n)
    into v_lines
    from jsonb_array_elements(payload -> 'lines') with ordinality as t(l, n);

  if exists (select 1 from jsonb_array_elements(v_lines) l
             where (l ->> 'qty') is null or (l ->> 'qty')::int not between 1 and 100000
                or (l ->> 'rate')::numeric not between 0 and 99999999
                or (l ->> 'gst')::numeric not between 0 and 50) then
    raise exception 'Check the quantity, price and GST on every line.';
  end if;
  if v_disc not between 0 and 100 then raise exception 'The discount must be between 0 and 100 percent.'; end if;

  select * into v_tot from private.quote_totals(v_lines, v_disc,
    coalesce(v_cust ->> 'state', '') = coalesce((select value ->> 'state' from public.site_settings where key = 'quote_settings'), 'Tamil Nadu'));

  if v_id is null then
    if not exists (select 1 from public.enquiries where id = (payload ->> 'enquiry_id')::uuid) then
      raise exception 'This enquiry no longer exists.';
    end if;
    v_year := extract(year from (v_date - interval '3 months'))::int;
    v_fy   := v_year || '-' || lpad(((v_year + 1) % 100)::text, 2, '0');
    insert into public.quote_counters as c (fin_year, last_no) values (v_fy, 1)
      on conflict (fin_year) do update set last_no = c.last_no + 1
      returning last_no into v_no;
    insert into public.quotes (enquiry_id, quote_no, quote_date, valid_until, customer, lines, discount_percent, terms,
                               taxable, cgst, sgst, igst, total)
    values ((payload ->> 'enquiry_id')::uuid, 'IHQ/' || v_fy || '/' || lpad(v_no::text, greatest(4, length(v_no::text)), '0'), v_date,
            (payload ->> 'valid_until')::date, v_cust, v_lines, v_disc, v_terms,
            v_tot.taxable, v_tot.cgst, v_tot.sgst, v_tot.igst, v_tot.total)
    returning id into v_id;
    return v_id;
  end if;

  select * into q from public.quotes where id = v_id for update;
  if not found then raise exception 'This quote no longer exists.'; end if;
  if q.status <> 'draft' then raise exception 'This quote is finished. Make a revised quote to change it.'; end if;
  if payload ->> 'updated_at' is not null and (payload ->> 'updated_at')::timestamptz <> q.updated_at then
    raise exception 'Someone else changed this quote. Open it again to see their changes.';
  end if;
  update public.quotes set quote_date = v_date, valid_until = (payload ->> 'valid_until')::date, customer = v_cust,
    lines = v_lines, discount_percent = v_disc, terms = v_terms,
    taxable = v_tot.taxable, cgst = v_tot.cgst, sgst = v_tot.sgst, igst = v_tot.igst, total = v_tot.total
  where id = v_id;
  return v_id;
end $$;

-- Locks a draft, so the number always means the same prices
create or replace function public.finish_quote(quote_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare q public.quotes;
begin
  if not private.can_manage_enquiries() then
    raise exception 'You do not have permission to make quotes.' using errcode = '42501';
  end if;
  select * into q from public.quotes where id = quote_id for update;
  if not found then raise exception 'This quote no longer exists.'; end if;
  if q.status = 'final' then return; end if;
  if coalesce(btrim(q.customer ->> 'name'), '') = '' then raise exception 'Enter the customer''s name.'; end if;
  if coalesce(btrim(q.customer ->> 'state'), '') = '' then raise exception 'Choose the customer''s state, so the right GST is used.'; end if;
  if exists (select 1 from jsonb_array_elements(q.lines) l
             where btrim(l ->> 'description') = '' or (l ->> 'rate')::numeric <= 0) then
    raise exception 'Every line needs a description and a price.';
  end if;
  update public.quotes set status = 'final', finished_at = now(),
    seller = (select value from public.site_settings where key = 'quote_settings')
  where id = quote_id;
end $$;

-- Records that it went to the customer, and moves the enquiry to "Quote sent"
create or replace function public.mark_quote_sent(quote_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare v_enq uuid;
begin
  if not private.can_manage_enquiries() then
    raise exception 'You do not have permission to send quotes.' using errcode = '42501';
  end if;
  update public.quotes set sent_at = coalesce(sent_at, now())
    where id = quote_id and status = 'final' returning enquiry_id into v_enq;
  if v_enq is null then raise exception 'Finish the quote before sending it.'; end if;
  update public.enquiries set status = 'quoted' where id = v_enq and status in ('new', 'contacted');
end $$;

-- A new draft with the same number and the next revision (R1, R2…)
create or replace function public.revise_quote(quote_id uuid)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  q     public.quotes;
  v_new uuid;
begin
  if not private.can_manage_enquiries() then
    raise exception 'You do not have permission to make quotes.' using errcode = '42501';
  end if;
  select * into q from public.quotes where id = quote_id;
  if not found then raise exception 'This quote no longer exists.'; end if;
  perform 1 from public.quotes where quote_no = q.quote_no order by revision for update;
  -- a revision is already being written: open that one
  select id into v_new from public.quotes where quote_no = q.quote_no and status = 'draft' limit 1;
  if v_new is not null then return v_new; end if;
  insert into public.quotes (enquiry_id, quote_no, revision, valid_until, customer, lines, discount_percent, terms,
                             taxable, cgst, sgst, igst, total)
  values (q.enquiry_id, q.quote_no, (select max(revision) + 1 from public.quotes where quote_no = q.quote_no),
          (now() at time zone 'Asia/Kolkata')::date + (q.valid_until - q.quote_date), q.customer, q.lines, q.discount_percent, q.terms,
          q.taxable, q.cgst, q.sgst, q.igst, q.total)
  returning id into v_new;
  return v_new;
end $$;

revoke all on function public.save_quote(jsonb), public.finish_quote(uuid), public.mark_quote_sent(uuid), public.revise_quote(uuid) from public, anon;
grant execute on function public.save_quote(jsonb), public.finish_quote(uuid), public.mark_quote_sent(uuid), public.revise_quote(uuid) to authenticated;
