import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { quoteTotals } from '../../src/admin/lib/quoteTotals.js';
import { cleanPhone } from '../../src/utils/phone.js';

// Runs every migration in an in-memory Postgres (PGlite) with stand-ins for
// Supabase auth/storage, then checks each role's permissions. Run: npm run test:db
const MIG = process.argv[2] || fileURLToPath(new URL('../migrations', import.meta.url));
const db = new PGlite();
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`); };
const expectError = async (name, sql, match) => {
  try { await db.exec(sql); ok(name, false, 'no error'); }
  catch (e) { ok(name, !match || new RegExp(match, 'i').test(e.message), e.message.split('\n')[0]); }
};

// ── Stand-ins for what Supabase provides ──
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner_id text default (nullif(current_setting('test.uid', true), '')));
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'),1)-1] $$;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant all on storage.objects to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;

`).catch(async (e) => { if (!/pgcrypto/.test(e.message)) throw e; });

for (const f of readdirSync(MIG).filter((f) => f.endsWith('.sql')).sort()) {
  try { await db.exec(readFileSync(join(MIG, f), 'utf8')); ok(`migration ${f} runs`, true); }
  catch (e) { ok(`migration ${f} runs`, false, e.message); process.exit(1); }
}

// ── Users ──
const OWNER = '00000000-0000-0000-0000-00000000000a', EDITOR = '00000000-0000-0000-0000-00000000000b',
      SALES = '00000000-0000-0000-0000-00000000000c', RANDO = '00000000-0000-0000-0000-00000000000d';
await db.exec(`insert into auth.users values ('${OWNER}','owner@x.com'),('${EDITOR}','ed@x.com'),('${SALES}','sales@x.com'),('${RANDO}','rando@x.com')`);
await db.exec(readFileSync(join(MIG, '..', 'make-me-owner.sql'), 'utf8').replace('YOUR-EMAIL@example.com', 'owner@x.com'));
await db.exec(`insert into public.admin_users (user_id,email,role) values ('${EDITOR}','ed@x.com','editor'),('${SALES}','sales@x.com','sales')`);
ok('make-me-owner.sql creates owner', (await db.query(`select role from admin_users where user_id='${OWNER}'`)).rows[0]?.role === 'owner');

const as = async (uid, role, fn) => {
  await db.exec(`set test.uid = '${uid || ''}'; set role ${role};`);
  try { return await fn(); } finally { await db.exec(`reset role; set test.uid = '';`); }
};
const q = async (sql) => (await db.query(sql)).rows;

// ── Editor creates content ──
await as(EDITOR, 'authenticated', async () => {
  await db.exec(`insert into categories (slug,name,status) values ('coil-heaters','Coil Heaters','published'),('secret','Hidden Cat','draft')`);
  await db.exec(`insert into media (path, content_hash) values ('p/a.jpg','hashA')`);
  await db.exec(`insert into products (slug,name,category_id,status,keywords) select 'spring-coil-heaters','Spring Coil Heaters',id,'published','{spring heater}' from categories where slug='coil-heaters'`);
  await db.exec(`insert into products (slug,name,category_id,status) select 'draft-one','Draft Product',id,'draft' from categories where slug='coil-heaters'`);
  await db.exec(`insert into products (slug,name,category_id,status) select 'in-hidden-cat','In Hidden Cat',id,'published' from categories where slug='secret'`);
  await db.exec(`insert into product_images (product_id, media_id) select p.id, m.id from products p, media m where p.slug='spring-coil-heaters'`);
  await db.exec(`insert into banners (title, placement, status) values ('Happy Pongal from Indus Heaters','top_strip','published')`);
  await db.exec(`insert into banners (title, placement, status, starts_at) values ('Future offer','home_hero','published', now() + interval '2 days')`);
  ok('editor can create categories/products/banners', true);
  ok('created_by stamped automatically', (await q(`select created_by from products where slug='spring-coil-heaters'`))[0].created_by === EDITOR);
});

// ── Public visitor ──
await as(null, 'anon', async () => {
  const prods = (await q(`select slug from products order by slug`)).map((r) => r.slug);
  ok('visitor sees only published products in published categories', JSON.stringify(prods) === '["spring-coil-heaters"]', prods.join(','));
  ok('visitor sees only published categories', (await q(`select count(*)::int c from categories`))[0].c === 1);
  ok('visitor sees images of public products', (await q(`select count(*)::int c from product_images`))[0].c === 1);
  const b = (await q(`select title from banners`)).map((r) => r.title);
  ok('visitor sees only live banners (future one hidden)', JSON.stringify(b) === '["Happy Pongal from Indus Heaters"]', b.join(','));
  ok('visitor sees public settings only', (await q(`select key from site_settings where key='whatsapp_alert_number'`)).length === 0);
});
await as(null, 'anon', () => expectError('visitor cannot edit products', `update products set name='hacked'`, 'permission denied'));
await as(null, 'anon', () => expectError('visitor cannot insert enquiries directly', `insert into enquiries (customer_name, phone) values ('x','9999999999')`, 'permission denied'));

// ── Enquiry submission ──
const payload = JSON.stringify({ customer_name: 'Ravi', company_name: 'ABC Plastics', phone: '9876543210', city: 'Chennai',
  items: [{ product_slug: 'spring-coil-heaters', product_name: 'Spring Coil Heaters', quantity: 10, measurements: { A: '3x3mm' } }],
  attachments: [{ path: 'incoming/abc/drawing.pdf', filename: 'drawing.pdf' }, { path: 'secret/evil.pdf' }] }).replace(/'/g, "''");
await as(null, 'anon', async () => {
  const id = (await q(`select submit_enquiry('${payload}'::jsonb) id`))[0].id;
  ok('visitor can submit an enquiry', !!id);
  ok('visitor cannot read enquiries back', (await q(`select count(*)::int c from enquiries`))[0].c === 0);
});
await as(SALES, 'authenticated', async () => {
  const items = await q(`select product_name, quantity, product_id is not null linked from enquiry_items`);
  ok('sales sees enquiry with linked product + qty', items.length === 1 && items[0].quantity === 10 && items[0].linked);
  ok('only incoming/ attachments accepted', (await q(`select count(*)::int c from enquiry_attachments`))[0].c === 1);
  await db.exec(`update enquiries set status='contacted'`);
  ok('sales can update enquiry status', (await q(`select status from enquiries`))[0].status === 'contacted');
  ok('sales cannot see draft products', (await q(`select count(*)::int c from products where status='draft'`))[0].c === 0);
});
await as(SALES, 'authenticated', () => expectError('sales cannot edit products', `insert into categories (slug,name) values ('x-y','Nope')`, 'row-level security'));
await as(EDITOR, 'authenticated', async () => ok('editor cannot read enquiries', (await q(`select count(*)::int c from enquiries`))[0].c === 0));
await as(RANDO, 'authenticated', async () => ok('logged-in non-admin gets no admin access', (await q(`select count(*)::int c from products`))[0].c === 1));

for (let i = 0; i < 5; i++) await as(null, 'anon', () => q(`select submit_enquiry('{"customer_name":"Spam","phone":"9000000000"}'::jsonb)`)).catch(() => {});
await as(null, 'anon', () => expectError('spam guard: 6th enquiry/hour from same number blocked', `select submit_enquiry('{"customer_name":"Spam","phone":"9000000000"}'::jsonb)`, 'Too many enquiries'));
await as(null, 'anon', () => expectError('enquiry needs a valid phone', `select submit_enquiry('{"customer_name":"A","phone":"abc"}'::jsonb)`, 'valid phone'));

// ── Rules that keep content clean ──
await as(EDITOR, 'authenticated', () => expectError('same photo cannot be uploaded twice', `insert into media (path, content_hash) values ('p/b.jpg','hashA')`, 'duplicate'));
await as(EDITOR, 'authenticated', () => expectError('only one live top strip at a time', `insert into banners (title, placement, status) values ('Second strip','top_strip','published')`, 'duplicate'));
await as(EDITOR, 'authenticated', () => expectError('top strip text max 90 chars', `insert into banners (title, placement) values (repeat('x',91),'top_strip')`, 'check'));
await as(EDITOR, 'authenticated', () => expectError('slug must be lowercase-with-dashes', `insert into categories (slug,name) values ('Bad Slug','Valid Name')`, 'categories_slug_check'));
await as(EDITOR, 'authenticated', async () => {
  await db.exec(`delete from products where slug='draft-one'`);
  ok('editor cannot permanently delete (row survives)', (await q(`select count(*)::int c from products where slug='draft-one'`))[0].c === 1);
  await db.exec(`update products set deleted_at=now() where slug='draft-one'`);
  ok('editor can move product to trash (soft delete)', (await q(`select deleted_at is not null d from products where slug='draft-one'`))[0].d);
});
await as(OWNER, 'authenticated', async () => {
  await db.exec(`delete from products where slug='draft-one'`);
  ok('owner can permanently delete', (await q(`select count(*)::int c from products where slug='draft-one'`))[0].c === 0);
  ok('owner reads audit log', (await q(`select count(*)::int c from audit_log where table_name='products'`))[0].c >= 4);
  ok('owner reads all settings', (await q(`select count(*)::int c from site_settings`))[0].c === 5);
});
await as(OWNER, 'authenticated', () => expectError('cannot remove the last owner', `update admin_users set role='editor' where user_id='${OWNER}'`, 'at least one active owner'));
await as(EDITOR, 'authenticated', () => q(`update admin_users set role='owner' where user_id='${EDITOR}'`).then(async () =>
  ok('editor cannot promote themselves', (await db.query(`select role from admin_users where user_id='${EDITOR}'`)).rows[0].role === 'editor')));

// ── save_product (admin panel) ──
const catId = (await q(`select id from categories where slug='coil-heaters'`))[0].id;
const mediaA = (await q(`select id from media where path='p/a.jpg'`))[0].id;
const spring = (await q(`select id from products where slug='spring-coil-heaters'`))[0].id;
await db.exec(`insert into media (path, content_hash) values ('p/c.jpg','hashC')`);
const mediaC = (await q(`select id from media where path='p/c.jpg'`))[0].id;
const payload1 = (extra = {}) => JSON.stringify({ slug: 'compact-coil', name: 'Compact Coil', category_id: catId, status: 'published',
  specs: [{ label: 'Temp', value: '450°C' }], features: ['Fast'], keywords: ['mini coil'],
  images: [{ media_id: mediaC, alt_text: 'main' }, { media_id: mediaA }], related: [spring, spring], ...extra }).replace(/'/g, "''");
let newId;
await as(EDITOR, 'authenticated', async () => {
  newId = (await q(`select save_product('${payload1()}'::jsonb) id`))[0].id;
  const imgs = await q(`select media_id, sort_order from product_images where product_id='${newId}' order by sort_order`);
  ok('save_product creates product with photos in order', imgs.length === 2 && imgs[0].media_id === mediaC);
  ok('save_product stores lists and specs', (await q(`select features[1] f, specs->0->>'value' v from products where id='${newId}'`))[0].v === '450°C');
  ok('save_product removes repeated related products', (await q(`select count(*)::int c from product_related where product_id='${newId}'`))[0].c === 1);
  await q(`select save_product('${payload1({ id: newId, name: 'Compact Coil v2', images: [{ media_id: mediaA }] })}'::jsonb)`);
  const after = await q(`select name, (select count(*)::int from product_images where product_id=p.id) n from products p where id='${newId}'`);
  ok('save_product updates and replaces photos', after[0].name === 'Compact Coil v2' && after[0].n === 1);
});
await as(EDITOR, 'authenticated', () => expectError('save_product is all-or-nothing (bad photo → nothing saved)',
  `select save_product('${payload1({ id: newId, name: 'Should not save', images: [{ media_id: '00000000-0000-0000-0000-000000000999' }] })}'::jsonb)`, 'foreign key'));
ok('…and the product kept its previous name and photo', (await q(`select name, (select count(*)::int from product_images where product_id=p.id) n from products p where id='${newId}'`))
  .every((r) => r.name === 'Compact Coil v2' && r.n === 1));
await as(EDITOR, 'authenticated', () => expectError('save_product rejects duplicate web address', `select save_product('${payload1({ name: 'Copy' })}'::jsonb)`, 'duplicate key'));
await as(SALES, 'authenticated', () => expectError('sales cannot save products', `select save_product('${payload1({ slug: 'x-y' })}'::jsonb)`, 'permission'));
await as(null, 'anon', () => expectError('visitors cannot call save_product', `select save_product('${payload1({ slug: 'x-z' })}'::jsonb)`, 'permission denied'));

// ── Enquiry fixes: phone numbers, WhatsApp requests, drawing files ──
const submit = (p) => as(null, 'anon', async () => (await db.query('select submit_enquiry($1::jsonb) id', [JSON.stringify(p)])).rows[0].id);
const one = async (sql, args = []) => (await db.query(sql, args)).rows[0];
for (const [typed, want] of [['98765.43210', '98765 43210'], ['98765 43211 / 044-2345 6789', '98765 43211'], ['+91-98765-43212', '+91-98765-43212'],
  ['044 6567 9424 ext 12', '044 6567 9424'], ['(044) 6567 9425', '(044) 6567 9425'], ['Ravi 9876543213, 9123456789', '9876543213'], ['+91 (0) 98765 - 43210', '+91098765' + '43210'],
  ['12345', null], ['9876543210 9123456789', null], ['', null]]) {
  ok(`phone "${typed}": website and database agree`, cleanPhone(typed) === want && (await one('select private.clean_phone($1) p', [typed])).p === want, String(cleanPhone(typed)));
}
{
  const e = await one('select * from enquiries where id=$1', [await submit({ customer_name: 'Two Numbers', phone: '98765 43299 / 044.2345.6789', message: 'Hello' })]);
  ok('two phone numbers: saved, and kept as typed', e.phone === '98765 43299' && e.message === 'Hello\nPhone as typed: 98765 43299 / 044.2345.6789' && /^[A-Z0-9]{6}$/.test(e.ref), e.message);
  const items = [{ product_name: 'Ring Heater', quantity: 2 }];
  const a = await submit({ source: 'whatsapp_button', ref: 'ABCD23', items }), b = await submit({ source: 'whatsapp_button', ref: 'ABCD23', items });
  const w = await one('select * from enquiries where id=$1', [a]);
  ok('WhatsApp request saved without a phone, once', a === b && w.ref === 'ABCD23' && w.phone === null && w.customer_name === 'WhatsApp customer');
}
const refused = async (name, p, match) => { try { await submit(p); ok(name, false, 'no error'); } catch (e) { ok(name, new RegExp(match, 'i').test(e.message), e.message); } };
await refused('form still needs a phone number', { customer_name: 'X', items: [] }, 'valid phone');
await refused('form still needs a name', { phone: '9876543210' }, 'your name');
await refused('empty WhatsApp request not saved', { source: 'whatsapp_button' }, 'nothing');
for (let i = 0; i < 29; i++) await submit({ source: 'whatsapp_button', items: [{ product_name: 'x' }] });
await refused('WhatsApp requests without a number are limited per hour', { source: 'whatsapp_button', items: [{ product_name: 'x' }] }, 'too many');
ok('DWG and DXF drawings allowed', (await one(`select allowed_mime_types @> '{image/vnd.dwg,application/dxf,model/step}' y from storage.buckets where id='enquiry-attachments'`)).y);

// ── Quotes ──
const rpc = async (fn, arg, uid = SALES) => as(uid, 'authenticated', async () => Object.values((await db.query(`select ${fn}($1) r`, [arg])).rows[0])[0]);
const enq = await submit({ customer_name: 'Quote Me', phone: '9000000001', items: [{ product_name: 'Ring Heater', quantity: 3 }] });
const draft = (extra = {}) => JSON.stringify({ enquiry_id: enq, quote_date: '2026-12-16', valid_until: '2026-12-31', discount_percent: 0,
  customer: { name: 'Quote Me', state: 'Tamil Nadu' }, lines: [{ description: 'Ring Heater', qty: 3, rate: 333.33, gst: 18 }], ...extra });
const q1 = await rpc('save_quote', draft());
let qt = await one('select * from quotes where id=$1', [q1]);
ok('first quote number', qt.quote_no === 'IHQ/2026-27/0001', qt.quote_no);
ok('Tamil Nadu: CGST + SGST', +qt.taxable === 999.99 && +qt.cgst === 90 && +qt.sgst === 90 && +qt.igst === 0 && +qt.total === 1179.99, qt.total);
ok('numbers run on', (await one('select quote_no from quotes where id=$1', [await rpc('save_quote', draft())])).quote_no === 'IHQ/2026-27/0002');
ok('new year from 1 April', (await one('select quote_no from quotes where id=$1', [await rpc('save_quote', draft({ quote_date: '2027-04-01' }))])).quote_no === 'IHQ/2027-28/0001');
ok('31 March is still the old year', (await one('select quote_no from quotes where id=$1', [await rpc('save_quote', draft({ quote_date: '2027-03-31' }))])).quote_no === 'IHQ/2026-27/0003');
{
  let same = true, n = 0;
  for (let i = 0; i < 400; i++) {
    const r = (m) => Math.floor(Math.random() * m);
    const lines = Array.from({ length: 1 + r(6) }, () => ({ qty: 1 + r(5000), rate: r(5000000) / 100, gst: [0, 5, 12, 18, 28, 2.5][r(6)] }));
    const disc = [0, 5, 7.5, 12.34, r(10000) / 100][r(5)], home = r(2) === 0;
    const d = (await db.query('select * from private.quote_totals($1::jsonb, $2, $3)', [JSON.stringify(lines), disc, home])).rows[0];
    const j = quoteTotals(lines, disc, home);
    n++;
    if (['taxable', 'cgst', 'sgst', 'igst', 'total'].some((k) => Math.round(d[k] * 100) !== Math.round(j[k] * 100))) { same = false; console.log({ lines, disc, home, d, j }); break; }
  }
  ok(`screen and database totals match to the paisa (${n} random quotes)`, same);
}
const rejects = async (name, fn, match) => { try { await fn(); ok(name, false, 'no error'); } catch (e) { ok(name, new RegExp(match, 'i').test(e.message), e.message); } };
await rejects('quote cannot be sent before it is finished', () => rpc('mark_quote_sent', q1), 'finish the quote');
await rejects('old copy cannot overwrite a newer one', () => rpc('save_quote', draft({ id: q1, updated_at: '2026-01-01T00:00:00Z' })), 'someone else');
{
  const bad = await rpc('save_quote', draft({ customer: { name: 'Quote Me' } }));
  await rejects('state needed before finishing', () => rpc('finish_quote', bad), 'state');
  const free = await rpc('save_quote', draft({ lines: [{ description: 'x', qty: 1, rate: 0, gst: 18 }] }));
  await rejects('price needed before finishing', () => rpc('finish_quote', free), 'price');
}
await rpc('finish_quote', q1);
await rejects('finished quote is locked', () => rpc('save_quote', draft({ id: q1 })), 'revised');
await rpc('mark_quote_sent', q1);
ok('sending moves the enquiry to Quote sent', (await one('select status from enquiries where id=$1', [enq])).status === 'quoted');
const r1 = await rpc('revise_quote', q1);
ok('revision keeps the number', JSON.stringify(await one('select quote_no, revision, status from quotes where id=$1', [r1])) === '{"quote_no":"IHQ/2026-27/0001","revision":1,"status":"draft"}');
ok('revising again opens the same draft', (await rpc('revise_quote', q1)) === r1);
await rpc('save_quote', draft({ id: r1, customer: { name: 'Quote Me', state: 'Karnataka' } }));
ok('other state: IGST', +(await one('select igst from quotes where id=$1', [r1])).igst === 180);
await as(SALES, 'authenticated', async () => {
  await db.query('delete from quotes where id = any($1)', [[q1, r1]]);
  ok('drafts can be deleted, finished quotes cannot', JSON.stringify((await db.query('select id from quotes where id = any($1)', [[q1, r1]])).rows) === JSON.stringify([{ id: q1 }]));
});
await as(SALES, 'authenticated', () => expectError('staff cannot change totals directly', `update quotes set total = 1`, 'permission denied'));
await rejects('editor cannot make quotes', () => rpc('save_quote', draft(), EDITOR), 'permission');
await rejects('signed-up stranger cannot make quotes', () => rpc('save_quote', draft(), RANDO), 'permission');
await as(EDITOR, 'authenticated', async () => ok('editor cannot see quotes', (await q(`select count(*)::int c from quotes`))[0].c === 0));
await as(null, 'anon', () => expectError('visitor cannot see quotes', `select * from quotes`, 'permission denied'));
await as(null, 'anon', () => expectError('visitor cannot make quotes', `select save_quote('{}'::jsonb)`, 'permission denied'));
await as(null, 'anon', async () => ok('visitor cannot see quote settings', (await q(`select * from site_settings where key='quote_settings'`)).length === 0));
await as(SALES, 'authenticated', async () => ok('sales can read quote settings', (await q(`select * from site_settings where key='quote_settings'`)).length === 1));
await db.exec(readFileSync(join(MIG, '20261216000100_quotes.sql'), 'utf8'))
  .then(() => ok('quotes migration can be run twice', true)).catch((e) => ok('quotes migration can be run twice', false, e.message));

// ── Storage ──
await as(null, 'anon', () => db.exec(`insert into storage.objects (bucket_id, name) values ('enquiry-attachments','incoming/abc/drawing.pdf')`))
  .then(() => ok('visitor can upload to incoming/', true)).catch((e) => ok('visitor can upload to incoming/', false, e.message));
await as(null, 'anon', () => expectError('visitor cannot upload elsewhere', `insert into storage.objects (bucket_id, name) values ('enquiry-attachments','other/x.pdf')`, 'row-level security'));
await as(null, 'anon', () => expectError('visitor cannot upload product photos', `insert into storage.objects (bucket_id, name) values ('media','p/x.jpg')`, 'row-level security'));
await as(null, 'anon', async () => ok('visitor cannot list enquiry files', (await q(`select count(*)::int c from storage.objects`))[0].c === 0));
await as(SALES, 'authenticated', async () => ok('sales can open enquiry files', (await q(`select count(*)::int c from storage.objects where bucket_id='enquiry-attachments'`))[0].c === 1));
await as(EDITOR, 'authenticated', () => db.exec(`insert into storage.objects (bucket_id, name) values ('media','p/x.jpg')`))
  .then(() => ok('editor can upload product photos', true)).catch((e) => ok('editor can upload product photos', false, e.message));

// ── Photo file clean-up ──
await as(EDITOR, 'authenticated', () => db.exec(`insert into storage.objects (bucket_id, name) values ('media','uploads/half-done.jpg')`));
await as(OWNER, 'authenticated', () => db.exec(`insert into storage.objects (bucket_id, name) values ('media','uploads/owners.jpg')`));
const mediaFiles = async () => (await db.query(`select name from storage.objects where bucket_id='media' order by name`)).rows.map((r) => r.name);
await as(EDITOR, 'authenticated', async () => {
  await db.exec(`delete from storage.objects where name in ('uploads/half-done.jpg','uploads/owners.jpg')`);
  const left = await mediaFiles();
  ok('editor can remove own unfinished upload', !left.includes('uploads/half-done.jpg'));
  ok('editor cannot remove someone else’s photo file', left.includes('uploads/owners.jpg'));
});
await db.exec(`insert into storage.objects (bucket_id, name, owner_id) values ('media','p/a.jpg','${EDITOR}')`);
await as(EDITOR, 'authenticated', async () => {
  await db.exec(`delete from storage.objects where name='p/a.jpg'`);
  ok('editor cannot remove a photo that is in the library', (await mediaFiles()).includes('p/a.jpg'));
});
await as(OWNER, 'authenticated', async () => {
  await db.exec(`delete from storage.objects where name='uploads/owners.jpg'`);
  ok('owner can remove photo files', !(await mediaFiles()).includes('uploads/owners.jpg'));
});
await as(SALES, 'authenticated', async () => ok('sales cannot see photo-file records', (await q(`select count(*)::int c from storage.objects where bucket_id='media'`))[0].c === 0));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
