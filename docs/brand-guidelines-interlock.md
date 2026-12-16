# Indus Heaters brand guide: Option C "Interlock"

Pale paper and black panels that slot together like machined parts. Same company, voice, content and data as the other options.

## Colour
| Name | Hex | Use | Contrast |
|---|---|---|---|
| Paper | `#EDEDEE` | page | – |
| White | `#FFFFFF` | cards, forms | – |
| Ink | `#0D0E11` | text, black panels, footer | 16.5:1 on Paper |
| Steel | `#4C5057` | secondary text | 6.9:1 on Paper |
| Grey type | `#7A7D82` | second line of large headlines only | 3.5:1 on Paper |
| Blue | `#136FA8` | links, spec sheet, drawing lines (from the logo) | 4.6:1 on Paper, White on it 5.4:1 |
| Flame | `#D93A0B` | main button, closing wedge (from the logo's flame) | White on it 4.6:1 |
| Flame deep | `#B92F06` | small orange text on Paper | 5.2:1 |
| Flame bright | `#FF5A1F` | orange on Ink | 6.2:1 |

One main action per screen is Flame. Blue is for information and links. Everything else is black, white or grey.

## Type
Switzer (Fontshare, free licence) for headings and text; Barlow (bundled) for small labels, never under 14 px. Capitals are for `h1` and `h2` on Home and the closing section, with the last line in grey, blue or flame.

## Shapes
One 45-degree cut, sized by `--cut` (24 to 60 px). `.il-notch` is the stepped panel. Corners soften in browsers that support CSS `shape()`, and stay sharp in others.

## Signature idea: cold steel to red-hot
On black, product photos are recoloured to look like lit steel, and turn red-hot on hover (on touch screens, as they scroll into view). Thermocouples and controllers turn blue instead, because they don't heat. It is done with SVG filters in `src/site/Glow.jsx`, so photos added in the admin panel work without any editing. The large hero versions are pre-made in `public/images/home/`.

- On Home, the hot spot follows the mouse and a gauge climbs to 450 °C, the highest rating in the catalogue (coil heaters).
- The real photo on white is always what buyers see first on product cards and product pages. "See it hot" is optional there.
- The glow is a colour effect, not a photo of a heater at temperature. Don't describe it as one.

## Photos
Real product photos only. No stock people and no AI images. A real team or factory photo can be added to the factories panel or About.

## Page pattern
Inner pages open with `PageHeader`: black, a glowing heater, a big title with its last words in flame, and a step cut into the bottom edge. Specs and contact details sit on solid blue. Every page closes with the flame wedge, except the enquiry pages.

## Motion
One main moment (the hero heating up). Elsewhere: short fades and hover heat. All off under reduced motion.

## Files
Theme: `src/themes/interlock/interlockTheme.ts` (rebuild with `npx astryx theme build` after edits). Page shapes and layout: `src/site/site.css`.
