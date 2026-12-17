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
Gilroy for everything, served from this site (`public/fonts`). Bold for headings, Medium for text, Regular for small interface text. All titles and headings are in capitals (with CSS, the text itself is typed normally). Everything else is sentence case.

## Photos
Real product photos in their own colours, whole product visible, on white. No filters, tints or glow. No stock people and no AI images. Large photos for headers are in `public/images/home/`.

## Words only
No icons, symbols, arrows or line drawings, in the top bar or anywhere else. Buttons say what they do. No section numbers, counts or statistics.

## Shapes
One 45-degree cut, sized by `--cut`. Inner pages open with a title, a product photo and a stepped blue line; every page closes with the blue wedge, except the enquiry pages.

## Text motion
Titles rise into place word by word (`Title.jsx`), leads fade up after them (`Reveal.jsx`), one About paragraph brightens as it is scrolled past (`ScrollText.jsx`), and link underlines draw left to right. On Home seven products take turns: each glides in from the left, holds, and leaves to the right (`HeroShowcase.jsx`, photos in `public/images/showcase/`). It waits under the mouse and with keyboard focus. No buttons or progress bar. Forms, prices and phone numbers never move. Nothing moves for visitors who ask for reduced motion.

## Files
Theme: `src/themes/interlock/interlockTheme.ts` (rebuild with `npx astryx theme build` after edits). Page shapes and layout: `src/site/site.css`.
