// Indus Heaters "Interlock" theme (Option C): mostly white, then logo blue,
// black in a few places. Gilroy for all text. No orange, no effects on photos.
// Brand guide: docs/brand-guidelines-interlock.md. Rebuild after every edit:
//   npx astryx theme build src/themes/interlock/interlockTheme.ts
import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Named colours (contrast on White unless noted)
//   White #FFFFFF page | Ice #EEF4F9 quiet panels | Ink #0D0E11 text, footer 19.3:1
//   Steel #4C5057 secondary text 8.1:1 (7.3:1 on Ice)
//   Blue #136FA8 buttons, links, panels 5.4:1; White on Blue 5.4:1 (from the logo)
export const interlockTheme = defineTheme({
  name: 'interlock',
  extends: neutralTheme,
  palette: themePalette({accent: '#136FA8', neutral: '#5B5F66', recipe: 'astryx-oklch-v2'}),
  typography: {
    scale: {base: 16, ratio: 1.26},
    body: {family: 'Gilroy', fallbacks: 'Arial, sans-serif'},
    heading: {family: 'Gilroy', fallbacks: 'Arial, sans-serif', weight: '700'},
  },
  radius: {base: 4, multiplier: 0.5},
  motion: {tempo: 0.95, character: 'crisp'},
  tokens: {
    '--color-background-page': ['#FFFFFF', '#FFFFFF'],
    '--color-background-surface': ['#FFFFFF', '#FFFFFF'],
    '--color-text-primary': ['#0D0E11', '#0D0E11'],
    '--color-text-secondary': ['#4C5057', '#4C5057'],
    '--color-border': ['#D3DCE4', '#D3DCE4'],
    '--color-accent': ['#136FA8', '#136FA8'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    // Comfortable touch targets
    '--size-element-md': '44px',
    '--size-element-lg': '48px',
    '--text-display-1-leading': '1',
    '--text-display-2-leading': '1.02',
    '--text-display-3-leading': '1.05',
    '--text-heading-1-leading': '1.08',
    '--text-heading-2-leading': '1.12',
  },
  localTokens: {
    '--ih-ice': '#EEF4F9',
    '--ih-ink': '#0D0E11',
    '--ih-line': '#D3DCE4',
    '--ih-blue': '#136FA8',
    '--ih-blue-dark': '#0E5784',
    // Names the shared components already use
    '--ih-brass': '#136FA8',
    '--ih-mist': '#EEF4F9',
  },
  components: {
    heading: {base: {letterSpacing: '-0.015em'}},
    button: {
      'variant:primary': {backgroundColor: 'var(--ih-blue)', color: '#FFFFFF'},
      // Thin outline: turns white on blue and black panels with the text colour
      'variant:secondary': {backgroundColor: 'transparent', border: '1px solid var(--color-text-primary)'},
    },
    section: {'variant:muted': {backgroundColor: 'var(--ih-ice)'}},
    'top-nav': {base: {backgroundColor: '#FFFFFF', borderBlockEnd: '1px solid var(--ih-line)'}},
  },
});

export const colorModes = ['light'];
