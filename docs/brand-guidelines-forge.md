# Indus Heaters brand guide: Option B "Forge"

The alternative to Option A "Workshop" (docs/brand-guidelines.md, on branch `option-a`). Same company, voice and content; a different visual system. Dark, editorial, engineering.

## Idea
An engineering datasheet set as a poster. Heat is the one colour: molten orange, the colour of an element at temperature, used for actions, index numbers and one hot word per headline.

## Palette (contrast on Ink unless noted; every text pair at least 4.5:1)
| Name | Hex | Role | Contrast |
|---|---|---|---|
| Ink | `#0B0D10` | page | – |
| Graphite | `#15181D` | alternate bands, form surfaces | – |
| Line | `#2A2F37` | hairline rules between rows and sections | – |
| Bone | `#EDEFF2` | text, headings | 16.9:1 |
| Ash | `#9AA3AE` | secondary text, mono labels | 7.6:1 (7.0:1 on Graphite) |
| Molten | `#FF6B2C` | actions, index numbers, heat word | 6.9:1; Ink on Molten 6.9:1 |
| Plate | `#E6E8EB` | product specimen plates | Ink on Plate 15.9:1 |

Near-black with a single hot accent is a common template look; here it is justified because the accent is literal (heater glow), and it is never used as a background except the closing quote block.

## Type
Clash Display (headings, uppercase, tight leading 0.9–1.0) and General Sans (body), both by Indian Type Foundry via Fontshare (free licence), loaded in `index.html`. Index numbers, eyebrows and spec lines use the system monospace in uppercase, like a datasheet.

## Layout grammar
- Numbered sections: `01 / The range`, `02 / Made to your drawing` ...
- Hairline rules instead of cards and shadows. Corners are sharp (radius 2).
- Products are "specimens": an index (`S-01`, `01`), a light plate, the name in caps, one mono spec line.
- The range is a numbered index of families; on desktop a photo follows the pointer.

## Motion
Mask wipes (content uncovers upward), poster headline lines rising out of masks, a slow spec ticker, the X-ray blueprint drawing itself, a molten wipe between pages, the Enquiry button bump. No tilt, glass or floating. Everything is off under reduced motion.

## Logo
White version (the blue logo inverted) on Ink. Minimum height 24 px.

## Tokens
`src/themes/forge/forgeTheme.ts` (extends Astryx neutral). Rebuild after edits: `npx astryx theme build src/themes/forge/forgeTheme.ts`, then run `npx astryx doctor` (it fails on a stale build).
