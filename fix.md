# Website Fix List — Indus Heaters

Issues found in a code review of the public website, ordered by priority.
Each item has a short explanation of the problem and how to fix it.

---

## 1. Broken things (fix first)

### 1.1 Contact form doesn't send anything
- **Issue:** `src/pages/Contact.jsx` (lines 15–19) waits 1.2 seconds and shows "Message Sent", but the message is never sent or saved. Customers think they reached you, but nothing arrives.
- **Fix:** Send the form the same way the Enquiry form does: save it to the Supabase enquiries inbox and/or POST it to the Basin endpoint. Show an error if both fail. Give each field a `name` attribute so its value is sent. The simpler option is to remove the form and point visitors to the Enquiry page and WhatsApp.

### 1.2 Placeholder phone numbers and addresses
- **Issue:** "+91 44 0000 0000", "+91 44 0000 0001" and "123 Industrial Estate, Ambattur" are shown as real contact details in `src/pages/Contact.jsx` (lines 7–8) and `src/pages/About.jsx` (lines 65–66). The About page addresses only say "Tamil Nadu, India". The Mutlur plant has a Chennai (044) area code.
- **Fix:** Replace them with the real addresses, phone numbers and emails. Keep these details in one shared file (e.g. `src/data/company.js`), or in the Supabase `site_settings`, so the Contact, About and Footer sections always match.

### 1.3 Enquiry reference number is fake
- **Issue:** `src/pages/EnquirySuccess.jsx` (line 5) makes up a random "IH-xxxxxx" number. It isn't linked to the saved enquiry, so customers quoting it can't be found in the admin inbox.
- **Fix:** Use the ID (or a short reference) returned when the enquiry is saved, and pass it to the success page, e.g. `navigate('/enquiry/success', { state: { ref } })`. If you don't have a real reference, remove the number.

### 1.4 Privacy Policy and Terms links go nowhere
- **Issue:** Both links in `src/components/layout/Footer.jsx` (lines 83–84) point to `#`.
- **Fix:** Create `/privacy` and `/terms` pages and add the routes in `src/App.jsx`, or remove the links until the pages exist. The enquiry form collects personal data, so a privacy policy is recommended.

### 1.5 Google Map shows the wrong place
- **Issue:** The map on the Contact page searches "Ambattur Industrial Estate, Chennai" instead of showing the actual premises.
- **Fix:** Find your business on Google Maps, choose Share → Embed a map, and paste that link into the `iframe` `src`.

---

## 2. Content that contradicts itself

### 2.1 The years don't add up
- **Issue:** The site says "Since 2002" (24 years). The stats bar says **25+ years** (`src/components/StatsBar.jsx`, line 46) and the About page says **22+ years** (`src/pages/About.jsx`, line 151).
- **Fix:** Use one figure everywhere (e.g. "20+ years"), or work it out from the founding year: `new Date().getFullYear() - 2002`.

### 2.2 The "500+" claims don't match
- **Issue:** The site says "500+ products", "500+ configurations" and "500+ custom products annually", but the catalogue lists 37 products.
- **Fix:** Decide what the number really means (e.g. "500+ custom configurations built") and use the same wording everywhere. Or show the real product count from the catalogue.

### 2.3 "Across 4 locations"
- **Issue:** The timeline in `src/pages/About.jsx` (line 14) says 4 locations, but only 2 are listed anywhere.
- **Fix:** Correct the number or list all the locations.

### 2.4 No phone number in the footer
- **Issue:** The footer shows only an email address.
- **Fix:** Add the main phone number as a `tel:` link, using the shared company details from 1.2.

### 2.5 Claims that can't be backed up
- **Issue:** "India's leading…", "engineered to 0.1% tolerance", "ISO-aligned facilities" and "zero tolerance for failure" are bold claims that may not be true or provable.
- **Fix:** Keep only the claims you can prove (e.g. an actual ISO certificate number). Reword or remove the rest.

---

## 3. Typos and wording

### 3.1 Industries list errors
- **Issue:** In `src/pages/Home.jsx` (lines 21–41):
  - "Chennai industry" isn't an industry.
  - "PET performance blow moulding" should be "PET **preform** blow moulding".
  - "Molds" (US spelling) and "moulding" (UK spelling) are mixed.
- **Fix:** Remove "Chennai industry", correct "preform", and use the UK spellings ("Moulds and dies") throughout.

### 3.2 Unhelpful image descriptions (alt text)
- **Issue:** Hero photos are all described as "Indus Heaters product asset 1/2/3…". The About photo is labelled "manifold heater" without checking.
- **Fix:** Describe what each photo actually shows (e.g. "Ceramic band heaters"). Use `alt=""` for purely decorative images.

### 3.3 Software jargon on a manufacturer's site
- **Issue:** Phrases like "System Catalogue v2.0", "Loaded: 37 SKUs Found", "View Mode", "System Note", "Catalog Access" and "sync within 24 business hours" read like software, not heaters. The catalogue also mentions a "sidebar module" and a "technical specification" filter, which don't exist on mobile or at all.
- **Fix:** Use plain wording, e.g. "Our Products", "37 products", "Browse Products", "Our team will reply within one working day". Remove the mention of filtering by specification.

### 3.4 Mobile category chips are cut short
- **Issue:** `src/pages/Products.jsx` (line 149) uses `label.split(' ')[0]`, so "Low & High Density Cartridge Heaters" shows as "Low", and different chips can look the same.
- **Fix:** Show the full label (allow wrapping or horizontal scrolling), or add a `shortLabel` field to each category.

---

## 4. Usability and accessibility

### 4.1 Products menu only opens on mouse hover
- **Issue:** In `src/components/layout/Navbar.jsx` (lines 46–50), the dropdown opens only on mouse hover. Click, keyboard and touch don't work.
- **Fix:** Add `onClick={() => setProductsOpen(o => !o)}`, `aria-expanded={productsOpen}` and `aria-haspopup="true"` to the button. Close the menu on Escape and when focus leaves it.

### 4.2 Enquiry count badge is invisible
- **Issue:** The badge in `src/components/layout/Navbar.jsx` (line 108) is red on a red button.
- **Fix:** Change it to `bg-white text-accent border border-accent`, or a dark colour such as `bg-primary`.

### 4.3 No "Enquiry" link in the phone menu
- **Issue:** On phones, the Enquiry page is only reachable through the small icon in the header.
- **Fix:** Add `['/enquiry', 'Send Enquiry']` to the mobile menu list.

### 4.4 Contact form labels aren't linked to fields
- **Issue:** The `<label>` elements have no `htmlFor`, and the inputs have no `id` or `name`. Screen readers can't announce the fields, and tapping a label doesn't focus its field.
- **Fix:** Give each input an `id` and `name`, and set `htmlFor` on its label. Add `autoComplete` values (`name`, `organization`, `email`, `tel`).

### 4.5 Industries tiles look clickable but do nothing
- **Issue:** In `src/pages/Home.jsx` (lines 257–258), the tiles have `role="button"`, `tabIndex={0}` and a pointer cursor, but no action.
- **Fix:** Remove `role`, `tabIndex` and `cursor-pointer` (keep them as plain text), or make each tile a link to a relevant page.

### 4.6 404 page problems
- **Issue:** The "Return Home" link uses `<a href="/">`, which reloads the whole site (`src/App.jsx`, line 46). Unknown URLs also return a "200 OK" status, so Google may index them as real pages.
- **Fix:** Use `<Link to="/">`. On the 404 page, add `<meta name="robots" content="noindex">`, e.g. by setting it in a `useEffect`.

---

## 5. Performance and housekeeping

### 5.1 Very large images
- **Issue:** The Home page "Our Approach" photo (`src/assets/products/5.png`) is 5.7 MB. Other PNGs in that folder are 6–12 MB. Pages load slowly on mobile data.
- **Fix:** Convert the photos to WebP or JPEG at about 1600 px wide (aim for under 300 KB each), e.g. with squoosh.app or `sharp`. Delete any PNGs that aren't used.

### 5.2 Huge TIFF files and duplicate images in `public/`
- **Issue:** `public/images` holds about 76 MB of `.tif` files (one is 48 MB), plus an `originals/` folder of duplicates. Browsers can't display TIFF, and everything in `public/` gets uploaded with the site.
- **Fix:** Move the TIFFs and `originals/` out of the project (to a backup or Drive). Keep only the web-ready JPG/WebP files.

### 5.3 Unused leftover files
- **Issue:** `src/assets/react.svg`, `src/assets/vite.svg`, `src/assets/Fonts/__MACOSX/` and the empty `new asserts/` folder aren't used.
- **Fix:** Delete them. Also convert the Gilroy `.ttf` fonts to `.woff2` so they load faster.

### 5.4 README is still the default template
- **Issue:** `README.md` contains the default Vite template text.
- **Fix:** Replace it with project-specific notes: how to run it, the environment variables, how to deploy, and a link to `docs/`.

### 5.5 Missing sharing tags and per-page titles
- **Issue:** Every page has the same browser title and description, and there are no Open Graph tags. Links shared on WhatsApp or LinkedIn show no preview image.
- **Fix:** Add `og:title`, `og:description`, `og:image` and `og:url` to `index.html`. Set `document.title` (React 19 supports a `<title>` tag inside components) on each page, e.g. the product name on product pages.
