# Indus Heaters brand guide: Option C "Interlock"

Chosen by the owner, 16 Dec 2026: mostly white, then blue, black in a few places. No orange. Products are shown exactly as they are.

## Colour
| Name | Hex | Use |
|---|---|---|
| White | `#FFFFFF` | page, header, cards, forms |
| Ice | `#EEF4F9` | quiet panels |
| Blue | `#136FA8` | buttons, links, highlighted words, solid panels (5.4:1 with White) |
| Ink | `#0D0E11` | text, footer, the factories panel on Home, one panel on About |
| Steel | `#4C5057` | secondary text (8.1:1 on White) |

## Logo
The original full-colour logo, top left on the white header. Never recoloured there. On the black footer it is white, because the black part of the mark would disappear.

## Type
Gilroy for everything, served from this site (`public/fonts`). Bold for headings, Medium for text, Regular for small interface text. Sentence case, no all-caps.

## Photos
Real product photos in their own colours, whole product visible, on white. No filters, tints or glow. No stock people and no AI images. Large photos for headers are in `public/images/home/`.

## Numbers
No section numbers, card numbers, counts or statistics. The only numbered markers are 1 to 4 on the "what to send us" drawing, because they match the list beside it.

## Shapes
One 45-degree cut, sized by `--cut`. Inner pages open with a title, a product photo and a stepped blue line; every page closes with the blue wedge, except the enquiry pages.

## Text motion
Titles rise into place word by word (`Title.jsx`), leads fade up after them (`Reveal.jsx`), one About paragraph brightens as it is scrolled past (`ScrollText.jsx`), and link underlines draw left to right. The Home title is "Engineered to heat, Built to perform": a blue heater coil and a black measuring line draw themselves beside it, once (`HeroTitle.jsx`). Forms, prices and phone numbers never move. Nothing moves for visitors who ask for reduced motion.

## Files
Theme: `src/themes/interlock/interlockTheme.ts` (rebuild with `npx astryx theme build` after edits). Page shapes and layout: `src/site/site.css`.
