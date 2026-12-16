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

## Photos
Real product photos only. They sit on Paper or White with `mix-blend-mode: multiply`, never cut out onto black. Greyscale on Home, in colour on hover and on product pages. Home exports live in `public/images/home/`; the large originals stay in git history and are never shipped.

No stock people. A real team or factory photo can replace `stamped-band.webp` in the factories panel, or be added to About.

## Motion
On load, the coil slides in along its lead while the black panel rises to meet it. Elsewhere: short fades and arrows that shift on hover. All off under reduced motion.

## Files
Theme: `src/themes/interlock/interlockTheme.ts` (rebuild with `npx astryx theme build` after edits). Page shapes and layout: `src/site/site.css`.
