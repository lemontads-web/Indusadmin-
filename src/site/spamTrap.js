// Spam trap helpers (the field itself is in Honeypot.jsx).
export const HONEYPOT_NAME = 'ih_hp_field';
// True when the hidden field has a value: a bot filled it in.
export const isBot = (form) => Boolean(form?.querySelector(`[name="${HONEYPOT_NAME}"]`)?.value);
