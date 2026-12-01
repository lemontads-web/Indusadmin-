# Website Audit & Improvement Plan — Indus Heaters (public site)

Audited 1 Dec 2026 on the local build (after the blue rebrand and all fix.md items), at 1280 px desktop and 390 px phone.
Tools: hands-on walkthrough as a buyer, the **web-design-guidelines** skill (Vercel's Web Interface Guidelines, 100+ rules), and the **frontend-design** skill (visual/design critique).
Admin panel not audited (left for later, as agreed).

**Who the site is for:** maintenance engineers and purchase managers at plastic, packaging and engineering plants, often on a phone, who need to find the right heater and send a quote request with sizes — or just WhatsApp you.
**The site's main job:** turn "I need a heater like this, this size" into an enquiry you can quote on.

---

## Part A — Issues a regular user would hit

| # | Where | What the user experiences | Severity |
|---|---|---|---|
| U1 | Product page | The photo fills the whole first screen. The product name, specs and the **Add to Enquiry** button are all below the fold — you must scroll just to learn what you're looking at. | High |
| U2 | Product page (phone) | **Add to Enquiry** appears *above* the Quantity / Sizes / Notes boxes. People tap it first, then the sizes they type afterwards are not in the enquiry. | High |
| U3 | Product page | "Custom measurements" boxes are labelled **A, B, C, D** with placeholders that repeat the spec names (Sheath material, Element…). There's no drawing showing what A or B means, so buyers guess or skip it. | High |
| U4 | After "Add to Enquiry" | Only the button text changes to "Added". No message, no "View enquiry list / Keep browsing" choice. The count badge is small and easy to miss. | Medium |
| U5 | Enquiry page | Feels like an online shop: "Order summary", "Clear cart", "Buyer name". It's a quote request, not a purchase. **Clear Cart** empties everything instantly with no confirm or undo. | Medium |
| U6 | Enquiry page | **Company name** and **Delivery address** are required just to ask for a price — extra friction for a first contact. There's **no email field**, so you can only reply by phone. | Medium |
| U7 | Product page | Jargon and odd codes: "UNIT ID: 1024-0FLANGE-IMMERSION-HEATERS", "Datasheet v0.8", "System Advantages", "Active Sectors". Feature list uses ticked checkboxes that look clickable. | Medium |
| U8 | Product cards / list | Cards show only a name — no one-line description, size range or "Add to enquiry". To compare two heaters you must open each page. | Medium |
| U9 | Products filter | Sidebar labels cut off ("TEMPERATURE CONTR…"); search placeholder cut off ("E.G. IMMERSION HEATER, THERM"). "All Products" is in normal case, the rest in capitals. | Low |
| U10 | Breadcrumb (phone) | Wraps to 4–5 lines and pushes the photo down. | Low |
| U11 | Everywhere | Text is thin and pale: Gilroy **Light** in grey, small capital labels at 12–13 px, faded text (`/60`, `/80`) — hard to read on phones outdoors or on older screens. | High |
| U12 | Home | Hero photos change every 3.5 s with no pause. The 19 industry tiles are long ALL-CAPS text with numbers 01–18 that mean nothing. | Low |
| U13 | Floating WhatsApp button | Covers the bottom-right of content (cards, buttons, footer links) on phone and desktop. | Low |
| U14 | Contact / About | Still no street address or landline (correctly hidden until you add them in `src/data/company.js`) — a buyer who wants to visit or call can't. | Medium (needs your data) |

---

## Part B — Issues a designer would flag

### B1. Accessibility & code quality (web-design-guidelines findings)

```text
## Contrast (brand level)
src/index.css            - accent #1682c4 on white 4.2:1 → fails AA for small text (labels 12–13px, links, prices)
src/index.css            - white text on accent buttons 4.2:1 → fails AA at 14px light
src/pages/*.jsx          - text-primary/60, /70, /80, placeholder:text-primary/50 → below 4.5:1
src/pages/*.jsx          - form inputs border-muted/15 (≈1.2:1) → fails 3:1 non-text contrast; boxes nearly invisible

## Forms
src/pages/Enquiry.jsx:196-214      - inputs lack autocomplete (name, organization, tel, street-address)
src/pages/Enquiry.jsx:174          - "Clear Cart" destructive, no confirm/undo
src/pages/ProductDetail.jsx:264    - quantity <input type=number> has no label ("Quantity" is a <div>)
src/pages/ProductDetail.jsx:295    - placeholder used as the only label for measurement fields
src/pages/ProductDetail.jsx:310    - "Add note..." → "Add note…"

## Focus
src/pages/Enquiry.jsx:198,203,209,214      - focus:outline-none, only border colour changes (weak)
src/pages/ProductDetail.jsx:270,296,311    - same
src/pages/Products.jsx:67                  - same
(only 2 public files use focus-visible styles; there is no skip-to-content link)

## Animation
src/pages/Home.jsx, About.jsx, Products.jsx, ProductDetail.jsx, StatsBar.jsx, EnquirySuccess.jsx
                         - framer-motion entrances ignore prefers-reduced-motion (no <MotionConfig reducedMotion="user">)
src/pages/Home.jsx:77    - hero slideshow autoplays with no pause/stop control
29 places                - transition-all → list the properties (e.g. HeroButton.jsx:11, Products.jsx:86, Footer.jsx:37)

## Images
15 <img> tags            - no width/height → layout shift while loading (Navbar.jsx:38, Products.jsx:190, Home.jsx:188, ProductDetail.jsx:162 …)
src/pages/Home.jsx:102   - first hero image: add fetchpriority="high"

## Icons / semantics
many lucide icons       - decorative icons missing aria-hidden="true" (Products.jsx filter/search icons, ProductDetail +/- icons)
src/pages/ProductDetail.jsx - feature list drawn as checked checkboxes (reads as form controls)

## Typography
headings                - no text-wrap: balance (widows on long product names)
index.html              - Gilroy fonts are .ttf, not preloaded (slow first text paint)

## Touch
src/index.css           - no touch-action: manipulation; tap highlight not set
```

### B2. Visual design (frontend-design critique)

1. **Template chrome everywhere.** Every section opens with a tracked-out ALL-CAPS "— EYEBROW" label above an ALL-CAPS heading where one word is coloured blue ("OUR **PRODUCTS**", "CONTACT **US**", "INDUSTRIES WE **SERVE**"). Used on every section, it stops carrying information and makes the site look generic.
2. **Numbers that aren't a sequence.** Industries 01–18 and Values 01–04 aren't steps — the numbering is decoration. (The About timeline *is* a sequence; keep numbers there.)
3. **Motion everywhere, so nothing stands out.** Fade-and-slide on every section, lift-on-hover on every card and tile, counters, slideshow. There's no single moment.
4. **Gilroy Light only.** One weight for everything flattens hierarchy and hurts legibility at small sizes. Gilroy Regular/Medium are already in the project.
5. **The brand's own idea is unused.** The new assets say *engineered* and show heaters on white — but the site never shows engineering: no dimensions, no drawings, no wattage/voltage ranges on cards. The A/B/C measurement boxes (U3) are the one place begging for a drawing, and they're the weakest UI on the site.
6. **Flame yellow isn't used at all.** It's in the palette and the logo, but nowhere on the page.
7. **Product photos are inconsistent** (different crops, shadows, backgrounds, some tiny in the card) so the grid looks uneven.
8. **Copy still reads like a template** in places: "System Advantages", "Active Sectors", "Order Overview", "Request Received", "Corporate Milestone".

---

## Part C — Solution plan

### Design direction (frontend-design pass 1, reviewed against the brief)

- **Subject / audience / job:** industrial heater maker → plant engineers & buyers → find the heater and send sizes fast.
- **Colour (5 tokens):** Brand Blue `#1682c4` (actions, links on large text) · Deep Blue `#136fa8` (small text, button fills — passes AA with white) · Graphite `#3f4044` (new: body text, 10.3:1) · Steel Grey `#818285` (borders at full strength 3.8:1 for inputs, dividers) · Flame `#ecbc45` (one use only: the "heat" moment and dimension callouts). White background.
- **Type:** Gilroy only, three weights with jobs — **Light 300** for large display (hero, page titles ≥ 32 px), **Regular 400** for body and labels, **Medium 500** for buttons, prices, spec values. Sentence case for labels, buttons and most headings; keep capitals only for the hero line and logo lock-up. Scale: 13 / 16 / 19 / 24 / 32 / 48 / 72 (at the +20% public scale).
- **The one bold idea — "dimension lines":** borrow the vernacular of a technical drawing. Each product type gets a simple line drawing with A / B / C dimension callouts in Flame yellow; the same A/B/C labels sit next to the size boxes. Echo it once on Home: the hero photo carries two thin dimension callouts ("Ø 6–25 mm", "up to 3 m"). Everything else stays quiet.
- **Layout:** left-aligned, generous white space, square corners kept (brand), borders only where they separate real groups.

```text
Product page (desktop)                      Product page (phone)
┌──────────────┬─────────────────────┐      ┌─────────────────────┐
│  Photo       │ Tubular heaters      │      │ Name                │
│  (max 60vh)  │ Name (h1)            │      │ one-line summary    │
│  thumbnails  │ one-line summary     │      │ Photo + thumbs      │
│              │ ┌─ drawing A B C ──┐ │      │ drawing A B C       │
│              │ │ A [  ] B [  ]    │ │      │ A[ ] B[ ] C[ ]      │
│              │ │ Qty [-1+] Note   │ │      │ Qty  Note  Files    │
│              │ └──────────────────┘ │      │ [Add to enquiry]    │ ← sticky bar
│              │ [Add to enquiry][WA] │      │ Specs table         │
├──────────────┴─────────────────────┤      └─────────────────────┘
│ Specifications table · Features · Applications · Related          │
└───────────────────────────────────────────────────────────────────┘
```

**Review against generic defaults:** the first draft kept the eyebrow + one-blue-word headings "for brand consistency" — that's trait 5 on the calibration list, so it's cut except on the hero. The first draft also had stat counters on Home; kept but static (no count-up), because the numbers are real content.

### Work packages (in suggested order)

| # | Package | Fixes | Size |
|---|---|---|---|
| P1 ✅ done | **Legibility & contrast** — new Graphite text colour, Deep Blue for small text and buttons, Regular weight for body, full-strength input borders, drop faded `/50–/80` text | U11, B1 contrast, B2.4 | M |
| P2 ✅ done | **Product page rebuild** — name + summary + enquiry box above the fold, options *before* the button, sticky "Add to enquiry" on phone, confirmation toast with "View list / Keep browsing", plain labels, no Unit ID, features as a plain list | U1, U2, U4, U7, B1 forms | L |
| P3 ⏸ skipped for now | **Dimension drawings** — one SVG line drawing per category (9) with A/B/C callouts in Flame; measurement boxes labelled to match; admin field later to pick the drawing | U3, B2.5, B2.6 | L (needs your input on which dimensions matter per type) |
| P4 ✅ done | **Enquiry flow** — rename to "Quote request", optional company, address optional ("only needed for delivery quotes"), add email, autocomplete, "Remove all" with undo | U5, U6, B1 forms | M |
| P5 ✅ done | **Catalogue** — cards with one-line summary + key range + "Add" button, full category names (wrap, no truncation), consistent photo framing, fix placeholder | U8, U9, B2.7 | M |
| P6 ✅ done | **Motion & a11y pass** — `MotionConfig reducedMotion="user"`, pause button on hero, remove section fade-ins, list transition properties, img width/height, aria-hidden icons, skip link, focus-visible rings, touch-action | U12, B1 animation/images/focus, B2.3 | M |
| P7 ✅ done | **De-template the chrome** — remove eyebrow labels and one-word colour accents (keep hero), drop 01–18 numbering, sentence-case headings, rewrite leftover jargon copy | B2.1, B2.2, B2.8 | S–M |
| P8 | **Small layout fixes** — breadcrumb collapses to "← Tubular heaters" on phone, WhatsApp button smaller and clear of content, text-wrap: balance on headings, preload Gilroy (+ convert to .woff2) | U10, U13, B1 typography | S |
| — | **Your data** — fill `src/data/company.js` (street addresses, phones), confirm "500+ configurations" and business hours | U14 | — |

**Suggested first slice:** P1 + P2 + P4 (legibility, product page, enquiry flow) — they touch the path every buyer takes and give the biggest jump in enquiries per visit. P3 next, once you tell me the key dimensions for each heater type.

---

## Appendix — fix.md status (done before this audit)

All fix.md items are done except where real data is needed:

- **Done:** Contact form now saves to the enquiries inbox + sends the Basin email copy (not test-sent, to avoid a fake enquiry in the live inbox); fake reference number removed; Privacy page added, dead Terms link removed; placeholder phones/addresses removed (details now in `src/data/company.js`, empty fields hidden); map removed; years now computed ("20+") everywhere; "4 locations" fixed; unprovable claims (0.1% tolerance, ISO-aligned, India's leading, zero tolerance) reworded; Industries typos fixed; real alt text on hero and photos; jargon copy replaced; full category names on phone chips; Products menu works with click/keyboard/Escape; enquiry badge visible; Enquiry link in phone menu; Contact labels linked + autocomplete; Industries tiles no longer fake buttons; 404 page uses in-app links + noindex; About/Home photos 5.7 MB PNG → ~80 KB JPG; ~124 MB of unused TIFF/JPG/PNG moved to `_image-backup/` (not deployed; deploy size now 7.8 MB); leftover files moved; README rewritten; per-page titles/descriptions; Open Graph + Twitter sharing tags with a 1200×630 image.
- **Not done:** real addresses/phones/map location (need your data); fonts not converted to .woff2 (no converter installed — part of P8).
