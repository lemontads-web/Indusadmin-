// The first usable phone number in what the customer typed, or null.
// "98765.43210 / 044 2345 6789" → "98765 43210". Same rule as
// private.clean_phone in the database (npm run test:db checks that they agree),
// so the form never accepts a number the enquiries inbox would refuse.
export function cleanPhone(raw) {
  for (const part of String(raw || '').split(/[/,;|&]|\p{L}+/u)) {
    const digits = part.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) continue;
    const clean = part.replace(/[^0-9+() -]+/g, ' ').replace(/\s+/g, ' ').replace(/^[ -]+|[ -]+$/g, '');
    return clean.length <= 20 ? clean : `${clean.startsWith('+') ? '+' : ''}${digits}`;
  }
  return null;
}

export const PHONE_HELP = 'Enter one full phone number, at least 10 digits.';

// Form check: a full number is at least 10 digits
export const isFullPhone = (raw) => (cleanPhone(raw) || '').replace(/\D/g, '').length >= 10;
