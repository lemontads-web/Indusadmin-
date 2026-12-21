# Indus Heaters website: Blueline (Option D)

The structure of the November design, in the logo's blue, with everything that works from the December design.

## Colours
White page, blue `#136FA8` (buttons, links, accent words, the two bands; 5.4:1 with white), ink `#2F3338` for text, steel `#4C5057` for secondary text, lines `#D3DCE4`, ice `#EEF4F9` for the chosen family. No red and no orange outside the logo's flame and the products themselves.

## Type
Gilroy in three steps: Light 300 for the quiet words of a large title, Bold 700 for its key word (blue), names, labels and buttons, Regular 400 for running text. Titles and headings are capitals. Text is Regular, at least 16 px; the smallest label is 14 px.

## Layout
Content 1344 px wide. A 3 px blue line on top of the page and over the footer. Sections are separated by fine lines. Families and facts are grids of joined cells; products are photo first: a large close-up, then name, one sentence and two actions, each in its own thin outline (blue, with a lift, under the mouse) and no line between photo and text.

## Product close-ups
`public/images/closeup/` holds one tight 5:4 photo per product, cut from its best photo. `src/data/closeups.json` names the photo each one comes from; if that photo is removed in the admin panel, the product's first photo is shown instead.

## Words only
No icons, arrows or drawings, except the rising line over the company milestones (`MilestoneGraph.jsx`). Write so that someone who has never bought a heater understands it: "tube", not "sheath"; "power", not "wattage"; codes such as SS304 only in the details table. Say a thing once, in the place it belongs: no labels that repeat a title, no hints that state the obvious, no sales phrases. No counts or statistics; the blue band carries three facts in words.

## Industry pictures
The sixteen pictures in `public/images/industries/` are AI-made illustrations of each industry (Z-Image Turbo, run on the owner's PC, December 2026). They are not customers' sites and must not be described as such. Replace them with real photos when available; keep the names and a square shape.

## Motion
Title words rise, products glide left to right in the hero, industry cards leave a stack one by one and gather again (`IndustryDeck.jsx`), cells fade up, underlines draw. Nothing moves under reduced motion.

## Files
`src/site/site.css`, `src/themes/interlock/interlockTheme.ts` (rebuild with `npx astryx theme build` after edits).
