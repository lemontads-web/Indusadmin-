// Turns a product's spec rows into ONE short line for product cards, e.g.
//   "SS304 +6 sheath · MgO insulation"
//   "Up to 450°C · J/K thermocouple"
//   "4 zones · Digital display"
// At most two facts; "custom" facts only fill in when nothing better exists.
// The full spec table stays on the product page.

const isCustom = (v) => /^(any,?\s*)?as (per|required)|^as per customer|^customi[sz]able$/i.test(v.trim());
const clean = (v) => String(v).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
// " / " (with spaces) or ", " separate list items — "80/20" stays one value
const listOf = (v) => clean(v).split(/\s+\/\s+|\s*,\s*|\s*\/\s*(?=[A-Z])/).map((p) => p.trim()).filter(Boolean);
const firstPlus = (items) => (items.length > 1 ? `${items[0]} +${items.length - 1}` : items[0] || '');

// "6 mm, 6.5 mm, 8.5 mm" or "25 mm to 50 mm" → "6–8.5 mm"
const mmRange = (v) => {
  const nums = (clean(v).match(/\d+(\.\d+)?/g) || []).map(Number);
  if (!nums.length) return null;
  const lo = Math.min(...nums), hi = Math.max(...nums);
  return lo === hi ? `${lo} mm` : `${lo}–${hi} mm`;
};

// One readable phrase per spec row. Returns { text, custom } or null to skip.
const phrase = (label, value) => {
  const l = label.trim().toLowerCase();
  const v = clean(value);
  if (isCustom(v)) {
    const what = l.includes('shape') ? 'shape' : l.includes('design') ? 'design' : l.includes('lead') ? 'leads'
      : l.includes('cut') ? 'cut-outs' : l.includes('non-heating') ? 'cold zone' : 'size';
    return { text: `Custom ${what}`, custom: true };
  }
  if (/sheath material|^sheath$|outer sheath/.test(l)) return { text: `${listOf(v).length > 2 ? firstPlus(listOf(v)) : listOf(v).join('/')} sheath` };
  if (l === 'insulation') return { text: `${v.replace(/^(high grade|high purity)\s+/i, '')} insulation` };
  if (l === 'element') return null; // same wire on almost everything — not useful on a card
  if (l === 'operating temperature') return { text: `Up to ${v.replace(/^up to\s*/i, '')}` };
  if (l === 'thermocouple') return { text: `${v.replace(/\s*or\s*/i, '/').replace(/\s*type$/i, '')} thermocouple` };
  if (l === 'standard sizes') return { text: `${firstPlus(listOf(v))} sizes` };
  if (/diameter/.test(l)) { const r = mmRange(v); return r ? { text: `Ø ${r}` } : null; }
  if (l === 'length') { const r = mmRange(v); return r ? { text: `${r} long` } : null; }
  if (l === 'types' || l === 'type') return { text: l === 'types' ? `Type ${listOf(v).join('/')}` : v };
  if (l === 'zones') return { text: `${v} zones` };
  if (l === 'display') return { text: `${v} display` };
  if (l === 'control') return { text: v.replace(/\band\b/i, '&') };
  if (l === 'element protection') return { text: `${listOf(v).join('/')} protected` };
  if (l === 'holder options') return { text: `${listOf(v).length} holder options` };
  if (l === 'full length model') return { text: `Full ${v.split(',')[0]}` };
  if (l === 'half length model') return { text: `Half ${v.split(',')[0]}` };
  if (l === 'mounting') return { text: `${v.replace(/\s*position only$/i, '')} mounting` };
  if (l === 'shape') return { text: v.replace(/\s*to requirement$/i, '') };
  if (l === 'sleeve option') return { text: 'SS sleeve option' };
  if (l === 'heat transfer') return null;
  return { text: v };
};

export const specLine = (specs = [], { maxFacts = 2, maxLength = 42 } = {}) => {
  const phrases = specs.map((s) => phrase(s.label || '', s.value || '')).filter(Boolean);
  const real = phrases.filter((p) => !p.custom);
  const custom = phrases.filter((p) => p.custom);
  const picked = [];
  for (const p of [...real, ...custom.slice(0, 1)]) {
    if (picked.length >= maxFacts) break;
    const next = [...picked, p.text].join(' · ');
    if (picked.length && next.length > maxLength) continue; // keep the line short
    picked.push(p.text);
  }
  return picked.join(' · ');
};

// Full specs as one string (used for the hover title)
export const specText = (specs = []) => specs.map((s) => `${s.label}: ${s.value}`).join('\n');
