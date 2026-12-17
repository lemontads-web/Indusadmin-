import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
  ok('owner reads all settings', (await q(`select count(*)::int c from site_settings`))[0].c === 6);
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

await db.exec(readFileSync(join(MIG, '20261216000100_enquiry_fixes.sql'), 'utf8'))
  .then(() => ok('enquiry fixes can be run twice', true)).catch((e) => ok('enquiry fixes can be run twice', false, e.message));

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

// ── WhatsApp copy to the admin (stand-ins for pg_net and Vault) ──
await db.exec(`
  create schema net; create schema vault;
  create table net.sent (id bigserial primary key, url text, headers jsonb, body jsonb);
  create table net._http_response (id bigint, status_code int, content text, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000)
    returns bigint language sql as $$ insert into net.sent (url, headers, body) values ($1, $4, $2) returning id $$;
  create table vault.decrypted_secrets (name text, decrypted_secret text);
`);
const saved = async (p) => one('select * from enquiries where id = $1', [await submit(p)]);
const sent = () => q(`select * from net.sent order by id`);
const status = (uid, id) => as(uid, 'authenticated', async () => (await q(`select whatsapp_copy_status('${id}') s`))[0].s);
const two = (phone, more = {}) => ({ customer_name: 'Ravi', company_name: 'Ravi Plastics', phone, message: 'Line 1\nLine 2', items: [
  { product_slug: 'spring', product_name: 'Spring', quantity: 3, measurements: { 'Length (mm)': '150', Empty: '' } }, { product_name: 'Old one', quantity: 1 }], ...more });
const a0 = await saved(two('9000000001'));
ok('WhatsApp copy not set up: enquiry saved, nothing sent', a0.customer_name === 'Ravi' && !(await sent()).length && await status(OWNER, a0.id) === 'not_set_up');
await db.exec(`insert into vault.decrypted_secrets values ('whatsapp_token','TOKEN');
  update site_settings set value='"111"' where key='whatsapp_sender_id'; update site_settings set value='"https://x.supabase.co/"' where key='project_url';`);
const a1 = await saved(two('9000000002'));
let out = await sent();
const texts = (m) => m.body.template.components[1].parameters.map((p) => p.text);
ok('one WhatsApp message per product', out.length === 2 && out.every((m) => m.body.to === '917338970698' && m.url.includes('/111/messages') && m.headers.Authorization === 'Bearer TOKEN'));
ok('message has product, quantity, sizes, customer, phone, text', JSON.stringify(texts(out[0])) === JSON.stringify(['Spring', '3', 'Length (mm): 150', 'Ravi, Ravi Plastics', '9000000002', 'Line 1 Line 2', a1.ref]), JSON.stringify(texts(out[0])));
ok('empty details become a dash', texts(out[1])[2] === '-');
ok('copy status: waiting', await status(SALES, a1.id) === 'waiting');
await db.exec(`insert into net._http_response values (${out[0].id}, 200, '{}', null)`);
ok('copy status: still waiting for the second', await status(SALES, a1.id) === 'waiting');
await db.exec(`insert into net._http_response values (${out[1].id}, 401, '{"error":{"message":"Bad token"}}', null)`);
ok('copy status: says why it failed', await status(SALES, a1.id) === 'failed: Bad token', await status(SALES, a1.id));
await db.exec(`update net._http_response set status_code=200`);
ok('copy status: sent', await status(SALES, a1.id) === 'sent');
await submit({ source: 'whatsapp_button', items: [{ product_name: 'x' }], phone: '9000000003' });
ok('WhatsApp-button requests are not copied', (await sent()).length === 2);
await submit({ customer_name: 'Note', phone: '9000000004', message: 'Hello' });
ok('a message without products is copied once', (await sent()).length === 3 && texts((await sent())[2])[0] === 'No product chosen');
await as(SALES, 'authenticated', () => q(`select send_whatsapp_copy('${a1.id}')`));
ok('staff can send it again', (await sent()).length === 5);
await db.exec(`drop table net.sent cascade`);
ok('a WhatsApp fault never loses an enquiry', (await saved(two('9000000005'))).customer_name === 'Ravi');
await as(null, 'anon', () => expectError('visitor cannot send or see copies', `select send_whatsapp_copy('${a1.id}')`, 'permission denied'));
await as(RANDO, 'authenticated', () => expectError('non-staff cannot send copies', `select send_whatsapp_copy('${a1.id}')`, 'permission denied'));
await as(EDITOR, 'authenticated', () => expectError('editor cannot see copies', `select whatsapp_copy_status('${a1.id}')`, 'permission denied'));
await as(SALES, 'authenticated', () => expectError('nobody can read the token', `select * from vault.decrypted_secrets`, 'permission denied'));
await db.exec(readFileSync(join(MIG, '20261217000200_whatsapp_copy.sql'), 'utf8'))
  .then(() => ok('WhatsApp copy can be run twice', true)).catch((e) => ok('WhatsApp copy can be run twice', false, e.message));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
