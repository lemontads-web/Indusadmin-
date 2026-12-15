// Indus Heaters "Forge" theme (Option B): dark, editorial, engineering.
// Brand guide: docs/brand-guidelines-forge.md. Rebuild after every edit:
//   npx astryx theme build src/themes/forge/forgeTheme.ts
import {defineTheme} from '@astryxdesign/core/theme';
import {themePalette} from '@astryxdesign/core/palette';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Named colours (contrast on Ink unless noted)
//   Ink #0B0D10 page | Graphite #15181D bands | Line #2A2F37 rules
//   Bone #EDEFF2 text 16.9:1 | Ash #9AA3AE secondary 7.6:1
//   Molten #FF6B2C actions and heat 6.9:1; Ink on Molten 6.9:1
//   Plate #E6E8EB product specimen plates (Ink on Plate 15.9:1)
export const forgeTheme = defineTheme({
  name: 'forge',
  extends: neutralTheme,
  palette: themePalette({accent: '#FF6B2C', neutral: '#5B6470', recipe: 'astryx-oklch-v2'}),
  typography: {
    scale: {base: 16, ratio: 1.28},
    body: {family: 'General Sans', fallbacks: 'Arial, sans-serif'},
    heading: {family: 'Clash Display', fallbacks: 'Arial Narrow, Arial, sans-serif', weight: '600'},
  },
  radius: {base: 2, multiplier: 0.5},
  motion: {tempo: 0.9, character: 'crisp'},
  tokens: {
    '--color-background-page': ['#0B0D10', '#0B0D10'],
    '--color-background-surface': ['#15181D', '#15181D'],
    '--color-text-primary': ['#EDEFF2', '#EDEFF2'],
    '--color-text-secondary': ['#9AA3AE', '#9AA3AE'],
    '--color-border': ['#2A2F37', '#2A2F37'],
    '--color-accent': ['#FF6B2C', '#FF6B2C'],
    '--color-on-accent': ['#0B0D10', '#0B0D10'],
    // Tight, poster-like leading for the uppercase display type
    '--text-display-1-leading': '0.9',
    '--text-display-2-leading': '0.92',
    '--text-display-3-leading': '0.95',
    '--text-heading-1-leading': '1',
    '--text-heading-2-leading': '1.02',
  },
  localTokens: {
    '--ih-ink': '#0B0D10',
    '--ih-graphite': '#15181D',
    '--ih-line': '#2A2F37',
    '--ih-molten': '#FF6B2C',
    '--ih-plate': '#E6E8EB',
    '--ih-ash': '#9AA3AE',
    // Aliases so shared components keep working: eyebrows and heat words are Molten
    '--ih-brass': '#FF6B2C',
    '--ih-ember': '#FF6B2C',
    '--ih-mist': '#15181D',
    '--ih-mono': 'ui-monospace, "SFMono-Regular", Consolas, monospace',
  },
  components: {
    heading: {base: {textTransform: 'uppercase', letterSpacing: '-0.01em'}},
    section: {'variant:muted': {backgroundColor: 'var(--ih-graphite)'}},
    'top-nav': {base: {backgroundColor: 'var(--ih-ink)', borderBlockEnd: '1px solid var(--ih-line)'}},
  },
});

export const colorModes = ['dark'];
