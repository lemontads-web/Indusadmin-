// Close-up photos: one per product, cut tight from the best photo it has (often a
// single piece out of a group photo). closeups.json names that photo, so a
// close-up is used only while the product still has it: when the photo is
// changed in the admin panel, the new photo is shown as it is.
// Files: public/images/closeup/<slug>-<width>.webp, all 5:4 on white.
import closeups from '../data/closeups.json';

export function closeupOf(product) {
  const entry = closeups[product.slug];
  if (!entry || !product.images?.some((src) => src.endsWith(`/${entry.from}`))) return null;
  const url = (w) => `/images/closeup/${product.slug}-${w}.webp`;
  return {
    src: url(entry.widths.at(-1)),
    srcSet: entry.widths.map((w) => `${url(w)} ${w}w`).join(', '),
    small: url(entry.widths[0]),
  };
}

// Photos for the product page: the close-up first, then the product's own photos
export function photosOf(product) {
  const alt = (i) => product.imageAlts?.[i] || `${product.name}, photo ${i + 1}`;
  const own = product.images.map((src, i) => ({ src, small: src, alt: alt(i) }));
  const closeup = closeupOf(product);
  return closeup ? [{ ...closeup, alt: `${product.name}, close up` }, ...own] : own;
}
