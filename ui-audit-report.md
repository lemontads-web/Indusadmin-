# Indus Heaters — UI/UX audit

**Date:** 1 December 2026
**Scope:** public website (Home, Products, Product page, Enquiry, Contact, About, header, footer). Admin panel not included.
**Method:** source review against the **Vercel Web Interface Guidelines** (`web-design-guidelines` skill) and the **Anthropic `frontend-design`** principles, plus live checks in the browser at 1440px desktop and 375px phone width.

> **Status (1 Dec 2026):** all items below are fixed except deleting the unused font files and `src/components/Reveal.jsx` (no longer used anywhere, left in place). By the owner's choice, the hero slideshow now always loops, with no pause button.

## Overall score: **73 / 100** (before fixes)

The site is in good shape on the basics. Labels, live regions, focus rings, the skip link, reduced-motion support and real `<Link>`s all already pass. Most of the points are lost in visual polish and in the motion style, which looks generic. Three layout bugs show up in real use.

| Area | Score | Summary |
|---|---|---|
| Accessibility | **8 / 10** | Strong base. Problems: a looping animation that ignores reduced motion, faint text in two places, and hover effects on things that can't be clicked. (The hero slideshow has no pause button by the owner's choice; it already rests on hover and stays still for reduced-motion users.) |
| Forms & interaction | **8.5 / 10** | Very good autocomplete, input modes, undo and error messages. Required/optional fields are marked two different ways, and the category filter uses buttons where it should use links |
| Layout & responsiveness | **6.5 / 10** | Grey blocks fill empty grid cells, some borders break on the Home category grid at tablet width, and the WhatsApp button covers a CTA on phones |
| Visual design & brand | **6.5 / 10** | The palette is clean and consistent. Two border strengths are used at random, every card lifts on hover, and the logo block is repeated on several pages |
| Typography | **7 / 10** | One family with real weights is a good choice, and the hero type treatment is distinctive. Some text uses hard-coded px sizes, so it misses the site-wide +20% type scale |
| Motion | **6 / 10** | Reduced motion is respected. But nearly every block fades and slides in, and a 3-second count-up on the stats looks generic, the opposite of a single orchestrated moment |
| Content & copy | **7.5 / 10** | Plain, specific and in the second person. The stats are weak ("100% built to your specification"), the 18 industry tiles all look the same, and the tagline is repeated 3 times |
| Performance | **6.5 / 10** | Images have dimensions and lazy loading. Fonts ship as TTF (~145 KB each) with no preload, and the hero slideshow loads 1.8 MB of JPEGs |

---

## High priority: visible bugs

| # | Issue | Where | Fix |
|---|---|---|---|
| H1 | **Grey blocks in the product grid.** The grid draws its 1px lines with `gap-px` on a grey background, so when the last row isn't full the empty cells show as solid grey blocks. Confirmed on *Cartridge Heaters* (4 products in 3 columns). | `src/pages/Products.jsx:176` | Drop the `gap-px bg-muted/40` trick and give each card `border-r border-b` instead (or `outline: 1px solid` with a negative margin) |
| H2 | **WhatsApp button covers "Request a quote"** on phones (375px home hero). | `src/components/WhatsAppFloat.jsx:18` | Add bottom padding to the page on phones (`pb-20 sm:pb-0` on `<main>`), or move the button above the hero CTAs |
| H3 | **Borders on the Home category grid break at tablet width.** Every 3rd card loses its right border (`(idx+1) % 3`), but at `sm` the grid has 2 columns, so borders end up doubled or missing. | `src/pages/Home.jsx:194` | Use the same border approach as the fix for H1, not a JS column count |
| H4 | **Industry tiles and About "values" cards look clickable but aren't.** They turn blue and lift on hover. | `Home.jsx:292`, `About.jsx` (values grid) | Remove the hover effects, or make each tile link to the matching filtered products |

## Medium priority: accessibility and guideline gaps

| # | Rule | Where | Fix |
|---|---|---|---|
| M2 | Looping animations must stop when the visitor has asked for reduced motion | `About.jsx:236` (`animate-ping`) | `motion-safe:animate-ping` |
| M3 | `transition: all` | `index.css:183` (`.btn-industrial`) | `transition: color .3s, transform .3s` |
| M4 | Text contrast is too low: timeline step numbers at `text-primary/40` are about 2:1 | `About.jsx` (timeline `0{i+1}`) | Use `text-grey`, or remove them, since the years already show the order |
| M5 | Input borders need 3:1 contrast against the background. Contact fields use `border-muted/40` (about 1.5:1), while Enquiry uses solid `border-muted` | `Contact.jsx:26` | Use the same `inputClass` as Enquiry and the Product page |
| M6 | Navigation should use links, not buttons. The category filters change the URL but are `<button>`s, so you can't Ctrl/Cmd-click a category into a new tab | `Products.jsx:107, 133-139` | Make them `<Link to="?category=…">` with `aria-current` |
| M7 | Required and optional fields are marked differently: Contact uses `*` / "(optional)", Enquiry marks only optional fields | `Contact.jsx:91` | Use one style everywhere: mark only the optional fields |
| M8 | The quantity box can't be cleared to type a new number (`Math.max(1, …)` runs on every keystroke) | `ProductDetail.jsx:192` | Store the raw text and clamp it to 1 or more on blur |
| M9 | Fonts: TTF files with no preload | `index.css:6-45`, `index.html` | Convert to WOFF2 (about 70% smaller), add `<link rel="preload" as="font">` for Regular, and delete the 6 unused weights plus Roboto from the repo |
| M10 | Hero images: 8 JPEGs, 1.8 MB in total | `src/image-animation/` | Export as WebP/AVIF at 1200px (likely under 400 KB in total) |

## Design direction (frontend-design review)

The brand system is good to start from: blue on graphite, square corners, one confident hero type treatment, plenty of white space. What makes it look generic is the motion and hover layer on top:

1. **Every block slides in.** `Reveal` wraps headings, every category card, every industry tile and every stat. Keep **one** orchestrated moment (the hero), and let the rest of the page simply be there.
2. **Every card lifts on hover** (`-translate-y-1 shadow-xl`) on Home, Products and About, including cards that aren't interactive. Use a single, quieter hover state (border turns blue) and only on things you can click.
3. **Two border strengths are used at random.** Home, About and Contact use `muted/15`, while Products, Product page and Enquiry use `muted/40`. Pick one token for each purpose, for example hairline `/15` for section dividers and `/40` for card and field edges, and apply it everywhere.
4. **The stats bar is the weakest section.** "100% built to your specification" isn't a statistic, and the 3-second count-up delays the only real number. Show only facts that can be checked (years in business, product count, the 2 locations) without counting up, or replace the bar with a row of customer logos or certifications.
5. **Repetition.** "Engineered to heat. Built to perform." appears in the hero, the footer and the logo blocks on Contact and About. Locations appear on About, Contact and in the footer. Remove the logo blocks at the bottom of Contact and About.
6. **The industries section is 18 identical tiles.** Group them (Plastics & packaging / Process & fluids / Engineering & automotive / Domestic & HVAC), or link each one to the matching products, which also fixes H4.

## What already passes (keep as is)

- Skip link, landmarks, `aria-live` on add-to-list, results count and errors, and `role="alert"` on form errors
- Visible `:focus-visible` ring everywhere, with no bare `outline-none`
- Correct `autocomplete`, `inputMode`, `type="tel|email"` and `spellCheck={false}` on enquiry fields
- Filters and search are kept in the URL, and the back button works
- "Remove all" has an undo, and the empty and no-results states give a next step
- Images have `width`/`height`; the hero uses `fetchpriority="high"`, the rest are lazy
- `MotionConfig reducedMotion="user"`, and the count-up is skipped for reduced-motion users
- `…` and curly quotes used correctly; `tabular-nums` on counts and quantities

## Suggested order

1. H1–H4 (layout bugs, about an hour)
2. M2, M3, M5 (accessibility quick wins)
3. Design items 1–3 (remove the motion and hover noise, standardise borders); this has the biggest effect on how polished the site feels
4. M9–M10 (performance)
5. Stats, industries and copy cleanup
