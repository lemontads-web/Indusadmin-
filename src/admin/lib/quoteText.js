// Words and small rules used by the quote screens and the PDF

// GST state codes: the first two digits of a GSTIN
const STATES = {
  '01': 'Jammu and Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana',
  '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', 10: 'Bihar', 11: 'Sikkim', 12: 'Arunachal Pradesh', 13: 'Nagaland',
  14: 'Manipur', 15: 'Mizoram', 16: 'Tripura', 17: 'Meghalaya', 18: 'Assam', 19: 'West Bengal', 20: 'Jharkhand', 21: 'Odisha',
  22: 'Chhattisgarh', 23: 'Madhya Pradesh', 24: 'Gujarat', 26: 'Dadra and Nagar Haveli and Daman and Diu', 27: 'Maharashtra',
  29: 'Karnataka', 30: 'Goa', 31: 'Lakshadweep', 32: 'Kerala', 33: 'Tamil Nadu', 34: 'Puducherry', 35: 'Andaman and Nicobar Islands',
  36: 'Telangana', 37: 'Andhra Pradesh', 38: 'Ladakh',
};
export const STATE_NAMES = Object.values(STATES).sort();
export const isGstin = (v) => /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v);
export const stateOfGstin = (v) => (isGstin(v) ? STATES[v.slice(0, 2)] : undefined);

export const quoteName = (q) => `${q.quote_no}${q.revision ? ` R${q.revision}` : ''}`;
export const quoteFileName = (q) => `Indus Heaters quote ${quoteName(q).replaceAll('/', '-')}.pdf`;

// '2026-12-16' → '16 Dec 2026' (no time zone shifts)
export const dateText = (iso) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
export const todayIso = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const addDays = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
  'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words(n) {
  if (n < 20) return SMALL[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${SMALL[n % 10]}` : '');
  for (const [size, name] of [[10000000, 'crore'], [100000, 'lakh'], [1000, 'thousand'], [100, 'hundred']]) {
    if (n >= size) return `${words(Math.floor(n / size))} ${name}${n % size ? ` ${words(n % size)}` : ''}`;
  }
  return '';
}
// 1179.99 → 'Rupees one thousand one hundred seventy nine and ninety nine paise only'
export function amountInWords(amount) {
  const paise = Math.round(Number(amount) * 100);
  const rest = paise % 100;
  return `Rupees ${words(Math.floor(paise / 100))}${rest ? ` and ${words(rest)} paise` : ''} only`;
}

// The PDF's built-in font has Western letters only (no rupee sign, no Tamil)
export const pdfText = (v) =>
  String(v ?? '').replaceAll('₹', 'Rs. ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—−]/g, '-').replaceAll('…', '...')
    .replaceAll('⌀', 'Ø').replaceAll('Ω', 'ohm').replace(/[\u00a0\u2000-\u200b]/g, ' ');
// eslint-disable-next-line no-control-regex
export const hasUnprintable = (v) => /[^\x00-\xff]/.test(pdfText(v));
