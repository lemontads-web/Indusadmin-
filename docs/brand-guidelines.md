# Indus Heaters brand guide: "Workshop"

Chosen 16 Dec 2026. Applies to the public website. The admin panel keeps its own styling for now.

## Positioning
For plant engineers and maintenance buyers in plastics, packaging, rubber and engineering who need a heater that fits their machine, Indus Heaters is the Chennai heater maker that builds to your drawing, because we have made heating elements in our own two factories since 2002.

## Voice
| Trait | We sound like | We never sound like |
|---|---|---|
| Plain-spoken | "Send us your drawing. We reply within one working day." | "We leverage cutting-edge thermal solutions." |
| Specific | "Coil heaters for hot runner nozzles, up to 450 °C." | "High-quality heaters for all your needs." |
| Helpful, not salesy | "Not sure of the watt density? Tell us the machine and we'll advise." | "Best-in-class! Order now!" |

Tone: marketing pages are confident and short. Forms are direct ("Your name", "Phone or WhatsApp number"). Errors say what to do next. Legal text is plain.

Copy rules: second person; numbers and units over adjectives; sentence case for headings and buttons (no all-caps, no tracked eyebrows); one primary action per section; no "unwavering", "cutting-edge", "world-class" or "solutions".

## Messaging
- Tagline: **Heating elements made to your drawing.**
- Value props: 1) Built to your spec: wattage, voltage, sheath, size, terminals. 2) Fast answers: a price within one working day, on the phone or WhatsApp. 3) Made in our own factories in Chennai and Mutlur since 2002.
- Proof points: 20+ years; 500+ custom configurations; 4 locations in Tamil Nadu; 9 product families.
- Boilerplate (25 words): Indus Heaters Private Limited makes industrial heating elements in Chennai and Mutlur, Tamil Nadu. Since 2002 we have built tubular, cartridge, band, coil and hot runner heaters to customers' drawings.

## Visual identity
**Logo.** Use `src/assets/logo-blue.png` in full colour on White or Mist only. Minimum height 28 px on screen. Clear space on every side equals the height of the "I" in INDUS. Never recolour, outline, stretch or place it on a photo.

**Palette** (contrast on White unless noted; every text pair is at least 4.5:1)

| Name | Hex | Role | Contrast |
|---|---|---|---|
| White | `#FFFFFF` | page background | – |
| Mist | `#EDF0F3` | bands, photo backgrounds, footer | – |
| Ink | `#121519` | text, headings | 18.3:1 (16.0:1 on Mist) |
| Slate | `#4A5560` | secondary text | 7.5:1 (6.7:1 on Mist) |
| Blue | `#136FA8` | actions and links (from the logo) | 5.4:1; white on Blue 5.4:1 |
| Brass | `#8A6122` | small detail accents (step numbers, rules), taken from the brass heater terminals | 5.5:1 |

Blue is the only action colour. Brass is never a button or link. No gradients, no dark sections.

**Type.** Chillax by Indian Type Foundry (free licence), loaded from Fontshare in `index.html`, for all text. Headings are semibold (600) and slightly tightened; body is regular (400). Scale: 16 px base, ratio 1.25. Numbers in specs use tabular figures.

**Imagery.** Real product photos only, shot on white and shown borderless: no tile, frame or rounded corners. `mix-blend-mode: multiply` drops the white so parts sit directly on White or Mist. No stock people, no illustrations, no AI art. Every photo has dimensions and specific alt text.

**Icons.** lucide-react, one stroke weight (2), sized by Astryx `Icon` sizes. Icons sit beside text and are never the only label.

**Motion.** Purposeful and quick, timed with the Astryx motion tokens (`--duration-*`, `--ease-*`): the hero headline rises word by word and the product bench settles in; the blueprint drawing draws its lines then pops markers 1 to 4; numbers count up once in about a second; cards and headings fade up as they scroll into view (80 ms stagger); product photos fade when switched and open full screen in a Lightbox; the Enquiry button bumps when the list grows; photos lift on hover. Everything is off under reduced motion (`html.ih-motion` is only set when motion is allowed).

**Signature moment.** On Home, a real heater sits on blueprint paper (Mist with a fine Blue grid) with brass dimension lines and numbered callouts 1-4 for what the buyer specifies: size and shape, sheath, rating, terminals. Use this device only once per page; don't turn it into decoration.

## Tokens
The theme lives in `src/themes/workshop/workshopTheme.ts` and extends Astryx `neutral`. Rebuild it after any edit with `npx astryx theme build src/themes/workshop/workshopTheme.ts`. Colours, type, radius and spacing changes go into the theme, never into page code or `:root`. Brass and Mist are exposed as `var(--ih-brass)` and `var(--ih-mist)`.

## Consistency checklist
- The same thing has the same name everywhere: "enquiry list" (never cart or basket), "Request a quote", "Saved products".
- One icon set (lucide), one radius scale (theme), one spacing scale (theme, 4 px steps).
- Every page: one `h1`, a unique title and description, and photos with width and height.
- Asset names follow `brand-asset-variant-size.ext`.
