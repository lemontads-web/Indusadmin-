// Saves a website enquiry into the admin inbox (Supabase).
// Attached files go to the private "enquiry-attachments" storage first.
import { supabase, isSupabaseConfigured, sendInBackground } from '../lib/supabase';

// The type is taken from the file's ending: browsers often report nothing (or
// something odd) for drawings, and the storage only accepts the types below.
const FILE_TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif',
  pdf: 'application/pdf', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  dxf: 'application/dxf', dwg: 'image/vnd.dwg', step: 'model/step', stp: 'model/step',
};
const fileType = (file) => FILE_TYPES[file.name.split('.').pop().toLowerCase()];
export const ENQUIRY_FILE_ACCEPT = Object.keys(FILE_TYPES).map((ext) => `.${ext}`).join(',');
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;

const safeName = (name) => name.normalize('NFKD').replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').slice(-80) || 'file';

async function uploadAttachments(files) {
  const uploaded = [];
  const skipped = [];
  const folder = `incoming/${crypto.randomUUID()}`;
  for (const [i, file] of files.slice(0, MAX_FILES).entries()) {
    const type = fileType(file);
    if (!type || file.size > MAX_BYTES) { skipped.push(file.name); continue; }
    const path = `${folder}/${i + 1}-${safeName(file.name)}`;
    const { error } = await supabase.storage.from('enquiry-attachments').upload(
      path,
      // Supabase takes the type from the file itself, not from an option
      new File([file], file.name, { type }),
      { upsert: false },
    );
    if (error) skipped.push(file.name);
    else uploaded.push({ path, filename: file.name, mime_type: type, size_bytes: file.size });
  }
  return { uploaded, skipped: [...skipped, ...files.slice(MAX_FILES).map((f) => f.name)] };
}

// Short code shared by the customer and the inbox: no look-alike letters (I, O, 0, 1)
const REF_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newRef = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => REF_LETTERS[n % 32]).join('');

const toRows = (items) => items.map((item) => ({
  product_slug: item.slug || null,
  product_name: item.name,
  quantity: item.quantity,
  measurements: item.measurements || {},
  note: item.note || null,
}));

// Records a request the customer is about to send on WhatsApp. Never waits or
// complains: WhatsApp opens either way, and the message carries the same ref.
export function logWhatsAppRequest({ ref, items, customerName, companyName, phone }) {
  if (!isSupabaseConfigured) return;
  sendInBackground('submit_enquiry', {
    payload: {
      source: 'whatsapp_button', ref, items: toRows(items),
      customer_name: customerName || null, company_name: companyName || null, phone: phone || null,
    },
  });
}

// Returns { id } on success. Throws on failure (the caller still has the email copy).
export async function saveEnquiryToInbox({ ref, customerName, companyName, phone, email, deliveryAddress, message, items, files = [], source = 'website_form' }) {
  if (!isSupabaseConfigured) throw new Error('Inbox not configured');
  const { uploaded, skipped } = files.length ? await uploadAttachments(files) : { uploaded: [], skipped: [] };
  const payload = {
    ref,
    customer_name: customerName,
    company_name: companyName || null,
    phone,
    email: email || null,
    delivery_address: deliveryAddress || null,
    message: [message, skipped.length ? `(Files not uploaded: ${skipped.join(', ')})` : ''].filter(Boolean).join('\n') || null,
    source,
    items: toRows(items),
    attachments: uploaded,
  };
  const { data, error } = await supabase.rpc('submit_enquiry', { payload });
  if (error) throw error;
  return { id: data, skipped };
}
