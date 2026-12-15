// Indus Heaters "Workshop" theme: photo-led, tactile, light only.
// Brand guide: docs/brand-guidelines.md. Rebuild after every edit:
//   npx astryx theme build src/themes/workshop/workshopTheme.ts
import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Named colours (contrast measured on White unless noted)
//   White #FFFFFF page | Mist #EDF0F3 bands | Ink #121519 text 18.3:1
//   Blue  #136FA8 actions 5.4:1 (logo blue) | Brass #8A6122 detail accent 5.5:1
//   Slate #4A5560 secondary text 6.7:1 on Mist
export const workshopTheme = defineTheme({
  name: 'workshop',
  extends: neutralTheme,
  palette: themePalette({
    accent: '#136FA8',
    neutral: '#5A6672',
    recipe: 'astryx-oklch-v2',
  }),
  typography: {
    scale: {base: 16, ratio: 1.25},
    body: {family: 'Chillax', fallbacks: 'Arial, sans-serif'},
    heading: {family: 'Chillax', fallbacks: 'Arial, sans-serif', weight: '600'},
  },
  radius: {base: 6, multiplier: 1},
  motion: {tempo: 1, character: 'crisp'},
  tokens: {
    '--color-accent': ['#136FA8', '#136FA8'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    '--color-background-page': ['#FFFFFF', '#FFFFFF'],
    '--color-text-primary': ['#121519', '#121519'],
    '--color-text-secondary': ['#4A5560', '#4A5560'],
  },
  localTokens: {
    '--ih-mist': '#EDF0F3',
    '--ih-brass': '#8A6122',
    // Heat accent: one word per big statement only (6.0:1 on White)
    '--ih-ember': '#B4371A',
    // Blueprint paper grid on the Home drawing: Blue at 10% (major) and 5% (minor)
    '--ih-grid-major': 'rgb(19 111 168 / 0.10)',
    '--ih-grid-minor': 'rgb(19 111 168 / 0.05)',
  },
  components: {
    // Chillax headings: semibold, slightly tightened at display sizes.
    heading: {base: {letterSpacing: '-0.015em'}},
    // Borderless thumbnails, to match the borderless product photos.
    thumbnail: {base: {borderWidth: '0'}},
    // Mist bands (footer, "how ordering works") use Section's muted variant.
    section: {'variant:muted': {backgroundColor: 'var(--ih-mist)'}},
    // The site header is sticky: give it a solid surface and a hairline.
    // Sticky header is frosted glass: translucent here, blur in site.css
    // (the theme pipeline does not emit backdrop-filter).
    'top-nav': {base: {
      backgroundColor: 'rgb(255 255 255 / 0.72)',
      borderBlockEnd: '1px solid rgb(18 21 25 / 0.08)',
    }},
  },
});

export const colorModes = ['light'];
