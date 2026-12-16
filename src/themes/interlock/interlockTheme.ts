// Indus Heaters "Interlock" theme (Option C): pale grey paper, black panels
// that slot together, logo blue for links, flame orange for the main action.
// Brand guide: docs/brand-guidelines-interlock.md. Rebuild after every edit:
//   npx astryx theme build src/themes/interlock/interlockTheme.ts
import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Named colours (contrast on Paper unless noted)
//   Paper #EDEDEE page | White #FFFFFF cards and forms | Ink #0D0E11 text, panels 16.5:1
//   Steel #4C5057 secondary text 6.9:1 | Blue #136FA8 links 4.6:1 (from the logo)
//   Flame #D93A0B main button (White on it 4.6:1), large text only on Paper
//   Flame deep #B92F06 small orange text 5.2:1
export const interlockTheme = defineTheme({
  name: 'interlock',
  extends: neutralTheme,
  palette: themePalette({accent: '#136FA8', neutral: '#5B5F66', recipe: 'astryx-oklch-v2'}),
  typography: {
    scale: {base: 16, ratio: 1.26},
    body: {family: 'Switzer', fallbacks: 'Arial, sans-serif'},
    heading: {family: 'Switzer', fallbacks: 'Arial, sans-serif', weight: '500'},
  },
  radius: {base: 4, multiplier: 0.5},
  motion: {tempo: 0.95, character: 'crisp'},
  tokens: {
    '--color-background-page': ['#EDEDEE', '#EDEDEE'],
    '--color-background-surface': ['#FFFFFF', '#FFFFFF'],
    '--color-text-primary': ['#0D0E11', '#0D0E11'],
    '--color-text-secondary': ['#4C5057', '#4C5057'],
    '--color-border': ['#CFD0D3', '#CFD0D3'],
    '--color-accent': ['#136FA8', '#136FA8'],
    '--color-on-accent': ['#FFFFFF', '#FFFFFF'],
    // Comfortable touch targets
    '--size-element-md': '44px',
    '--size-element-lg': '48px',
    '--text-display-1-leading': '0.95',
    '--text-display-2-leading': '1',
    '--text-display-3-leading': '1',
    '--text-heading-1-leading': '1.05',
    '--text-heading-2-leading': '1.1',
  },
  localTokens: {
    '--ih-paper': '#EDEDEE',
    '--ih-ink': '#0D0E11',
    '--ih-steel': '#4C5057',
    '--ih-ash': '#A9ADB4',
    '--ih-line': '#CFD0D3',
    '--ih-line-dark': '#33363C',
    '--ih-grey-type': '#7A7D82',
    '--ih-blue': '#136FA8',
    '--ih-flame': '#D93A0B',
    '--ih-flame-deep': '#B92F06',
    '--ih-flame-bright': '#FF5A1F',
    // Names the shared components already use
    '--ih-brass': '#136FA8',
    '--ih-ember': '#D93A0B',
    '--ih-mist': '#FFFFFF',
    '--ih-label': '"Barlow", "Arial Narrow", Arial, sans-serif',
  },
  components: {
    heading: {base: {letterSpacing: '-0.025em'}},
    button: {
      'variant:primary': {backgroundColor: 'var(--ih-flame)', color: '#FFFFFF'},
      // Thin outline, like a drawing: turns white on black panels with the text colour
      'variant:secondary': {backgroundColor: 'transparent', border: '1px solid var(--color-text-primary)'},
    },
    section: {'variant:muted': {backgroundColor: '#FFFFFF'}},
    'top-nav': {base: {backgroundColor: 'var(--ih-ink)', borderBlockEnd: '1px solid var(--ih-line-dark)'}},
  },
});

export const colorModes = ['light'];
