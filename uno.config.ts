// uno.config.ts
import { defineConfig, presetWind4, transformerDirectives } from 'unocss'
import { colors } from '@unocss/preset-wind4/colors'
// Default import only — JSON modules expose no named exports per spec
import pkg from './package.json'

// Tailwind CSS color palette
const colornames = [
  'slate',
  'gray',
  'zinc',
  'neutral',
  'stone',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
  'navy',
]

// Color values to include
const values = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]

const prefixes = ['fill-', 'fg-', 'bg-', 'text-', 'color-', 'border-']

// Per-color hue + chroma for the relational scheme system.
// Each value is the perceptual hue (OKLCH H), a baseline chroma (OKLCH C),
// and an explicit short name (must be unique — no first-2-char collision like
// gray/green both mapping to "gr").
// Mode offsets in styles/theme-tokens.css rotate the hue for text/border/accent.
const schemeHues: Record<string, { hue: number; chroma: number; short: string }> = {
  red: { hue: 25, chroma: 0.18, short: 're' },
  orange: { hue: 45, chroma: 0.17, short: 'or' },
  amber: { hue: 65, chroma: 0.16, short: 'am' },
  yellow: { hue: 90, chroma: 0.16, short: 'ye' },
  lime: { hue: 125, chroma: 0.16, short: 'li' },
  green: { hue: 145, chroma: 0.16, short: 'gn' },
  emerald: { hue: 160, chroma: 0.15, short: 'em' },
  teal: { hue: 175, chroma: 0.12, short: 'te' },
  cyan: { hue: 195, chroma: 0.13, short: 'cy' },
  sky: { hue: 215, chroma: 0.15, short: 'sk' },
  blue: { hue: 245, chroma: 0.18, short: 'bl' },
  indigo: { hue: 265, chroma: 0.18, short: 'in' },
  violet: { hue: 285, chroma: 0.18, short: 'vi' },
  purple: { hue: 305, chroma: 0.17, short: 'pu' },
  fuchsia: { hue: 325, chroma: 0.16, short: 'fu' },
  pink: { hue: 355, chroma: 0.15, short: 'pi' },
  rose: { hue: 15, chroma: 0.16, short: 'ro' },
  // Neutral family — near-achromatic, matching the Tailwind ramps at light
  // shades (slate-100 is ~C 0.014, the rest lower). Higher chromas read as
  // colorful paper in light mode, which defeats the point of a gray scheme.
  slate: { hue: 250, chroma: 0.012, short: 'sl' },
  gray: { hue: 220, chroma: 0.005, short: 'gy' },
  zinc: { hue: 286, chroma: 0.006, short: 'zi' },
  neutral: { hue: 0, chroma: 0.0, short: 'ne' },
  stone: { hue: 70, chroma: 0.006, short: 'st' },
}

// Function to generate classes
const generateColors = (prefixes: string[], colors: string[], values: number[]): string[] => {
  const classes: string[] = []
  colors.forEach((color) => {
    values.forEach((value) => {
      prefixes.forEach((prefix) => {
        classes.push(`${prefix}${color}-${value}`)
      })
    })
  })
  return classes
}

// Build the OKLCH color string for a given scheme + channel.
// `L` may be a number (literal lightness) or a string referencing a CSS var
// (e.g. 'var(--giornata-l-regular-bg)') so the same scheme can retune for
// dark mode via cascade. `hueMode` selects whether the hue gets the mode
// offset applied (text/border/accent) or stays on the scheme's primary hue.
const oklch = (L: number | string, C: number, hueMode: 'primary' | 'text' | 'heading' | 'border') => {
  const hueVar = '--giornata-scheme-hue'
  if (hueMode === 'primary') return `oklch(${L} ${C} var(${hueVar}))`
  const offsetVar =
    hueMode === 'text'
      ? '--giornata-mode-text-offset'
      : hueMode === 'heading'
        ? '--giornata-mode-heading-offset'
        : '--giornata-mode-border-offset'
  return `oklch(${L} ${C} calc(var(${hueVar}) + var(${offsetVar})))`
}

// Heading ramp — h1→h6 derived from the scheme's --giornata-heading-color by
// CSS relative color syntax: value steps per level (toward lower contrast,
// i.e. lighter on light backgrounds / darker on dark ones — the sign of
// --giornata-heading-step flips) and chroma eases off so smaller headings
// sit back. Injected into every scheme by addScheme() because a var()
// reference resolves on the element where it is declared — a :root-level
// ramp would freeze to the root scheme instead of following the slide's.
const headingRamp = {
  '--giornata-h1-color': 'oklch(from var(--giornata-heading-color) calc(L - var(--giornata-heading-step)) C H)',
  '--giornata-h2-color': 'var(--giornata-heading-color)',
  '--giornata-h3-color':
    'oklch(from var(--giornata-heading-color) calc(L + var(--giornata-heading-step)) calc(C * 0.95) H)',
  '--giornata-h4-color':
    'oklch(from var(--giornata-heading-color) calc(L + var(--giornata-heading-step) * 2) calc(C * 0.9) H)',
  '--giornata-h5-color':
    'oklch(from var(--giornata-heading-color) calc(L + var(--giornata-heading-step) * 3) calc(C * 0.85) H)',
  '--giornata-h6-color':
    'oklch(from var(--giornata-heading-color) calc(L + var(--giornata-heading-step) * 4) calc(C * 0.8) H)',
}

const generate_color_schemes = () => {
  const schemes: [string, Record<string, string>][] = []
  const classes: string[] = []

  const addScheme = (longName: string, shortName: string, styles: Record<string, string>) => {
    const withRamp = { ...headingRamp, ...styles }
    schemes.push([longName, withRamp])
    schemes.push([shortName, withRamp])
    classes.push(longName, shortName)
  }

  // Base schemes — no meaningful hue, kept as plain neutrals.
  // Every scheme defines the same var set so layouts can bind
  // --giornata-heading-color / --giornata-text-color / --giornata-muted-color
  // without caring which scheme is active. Dark-background schemes set a
  // negative --giornata-heading-step so the h1→h6 ramp darkens instead of
  // lightening (the :root default assumes a light background).
  addScheme('giornata-black-scheme', 'g-c-bk-scheme', {
    '--giornata-heading-step': '-0.04',
    '--giornata-bg-color': colors['black'],
    '--giornata-bg-code-color': colors['gray'][600],
    '--giornata-fg-code-color': colors['white'],
    '--giornata-heading-color': colors['white'],
    '--giornata-fg-color': colors['white'],
    '--giornata-text-color': colors['white'],
    '--giornata-muted-color': colors['gray'][400],
    '--giornata-border-color': colors['white'],
    '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
    '--giornata-admon-bg-color': colors['black'],
    '--giornata-admon-border-color': colors['white'],
    '--giornata-admon-text-color': colors['white'],
  })

  addScheme('giornata-white-scheme', 'g-c-wh-scheme', {
    '--giornata-bg-color': colors['white'],
    '--giornata-bg-code-color': colors['gray'][100],
    '--giornata-fg-code-color': colors['black'],
    '--giornata-heading-color': colors['gray'][900],
    '--giornata-fg-color': colors['black'],
    '--giornata-text-color': colors['black'],
    '--giornata-muted-color': colors['gray'][500],
    '--giornata-border-color': colors['gray'][950],
    '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
    '--giornata-admon-bg-color': colors['white'],
    '--giornata-admon-border-color': colors['gray'][950],
    '--giornata-admon-text-color': colors['black'],
  })

  addScheme('giornata-dark-scheme', 'g-c-dk-scheme', {
    '--giornata-heading-step': '-0.04',
    '--giornata-bg-color': colors['gray'][800],
    '--giornata-bg-code-color': colors['gray'][600],
    '--giornata-fg-code-color': colors['white'],
    '--giornata-heading-color': colors['gray'][100],
    '--giornata-fg-color': colors['gray'][100],
    '--giornata-text-color': colors['gray'][100],
    '--giornata-muted-color': colors['gray'][400],
    '--giornata-border-color': colors['gray'][100],
    '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
    '--giornata-admon-bg-color': colors['gray'][800],
    '--giornata-admon-border-color': colors['gray'][100],
    '--giornata-admon-text-color': colors['gray'][100],
  })

  addScheme('giornata-light-scheme', 'g-c-lt-scheme', {
    '--giornata-bg-color': colors['gray'][100],
    '--giornata-bg-code-color': colors['gray'][200],
    '--giornata-fg-code-color': colors['gray'][800],
    '--giornata-heading-color': colors['gray'][800],
    '--giornata-fg-color': colors['gray'][800],
    '--giornata-text-color': colors['gray'][800],
    '--giornata-muted-color': colors['gray'][500],
    '--giornata-border-color': colors['gray'][800],
    '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
    '--giornata-admon-bg-color': colors['gray'][100],
    '--giornata-admon-border-color': colors['gray'][800],
    '--giornata-admon-text-color': colors['gray'][800],
  })

  // Navy — brand color, kept as a token reference (not hue-derived).
  addScheme('giornata-navy-scheme', 'g-c-nv-scheme', {
    '--giornata-heading-step': '-0.04',
    '--giornata-bg-color': 'var(--giornata-navy)',
    '--giornata-bg-code-color': colors['gray'][200],
    '--giornata-fg-code-color': colors['gray'][800],
    '--giornata-heading-color': colors['white'],
    '--giornata-fg-color': colors['gray'][300],
    '--giornata-text-color': colors['gray'][300],
    '--giornata-muted-color': colors['gray'][400],
    '--giornata-border-color': colors['gray'][300],
    '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
    '--giornata-admon-bg-color': 'var(--giornata-navy)',
    '--giornata-admon-border-color': colors['gray'][300],
    '--giornata-admon-text-color': colors['gray'][300],
  })

  addScheme('giornata-navy-light-scheme', 'g-c-nv-lt-scheme', {
    '--giornata-bg-color': colors['gray'][50],
    '--giornata-bg-code-color': colors['gray'][400],
    '--giornata-fg-code-color': colors['gray'][50],
    '--giornata-heading-color': 'var(--giornata-navy)',
    '--giornata-fg-color': 'var(--giornata-navy)',
    '--giornata-text-color': 'var(--giornata-navy)',
    '--giornata-muted-color': colors['gray'][500],
    '--giornata-border-color': 'var(--giornata-navy)',
    '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
    '--giornata-admon-bg-color': colors['gray'][50],
    '--giornata-admon-border-color': 'var(--giornata-navy)',
    '--giornata-admon-text-color': 'var(--giornata-navy)',
  })

  // Per-color relational schemes — all derived from hue + chroma.
  // Each color has ONE scheme. In Slidev light mode the L-targets yield a
  // light tinted bg with dark text; in dark mode (html.dark) the same L-target
  // vars are overridden to yield a dark saturated bg with light text.
  // No separate -light variants needed.
  //
  // Three text levels on the scheme hue:
  //   heading  full chroma, hue + mode HEADING offset — h1–h6 (ramp above)
  //   text     chroma * 0.6, hue + mode TEXT offset    — body copy (≈ {color}-900)
  //   muted    chroma * 0.4, lighter L, text offset    — captions, cites
  // Headings follow the heading/accent offset so every color-mode moves
  // them (analogous +30°, triadic +120°); body and muted text keep the
  // text offset so reading copy never goes off-hue. Chroma is a multiple of
  // the scheme's own chroma, so the neutral family stays neutral.
  for (const [colorName, { hue, chroma, short: shortColor }] of Object.entries(schemeHues)) {
    const c = chroma // baseline chroma
    const cSoft = chroma * 0.7 // softer chroma for borders / large fills
    const cText = chroma * 0.6 // body text — tinted dark, readable in long form
    const cMuted = chroma * 0.4 // muted text — captions / secondary

    addScheme(`giornata-${colorName}-scheme`, `g-c-${shortColor}-scheme`, {
      '--giornata-scheme-hue': String(hue),
      '--giornata-bg-color': oklch('var(--giornata-l-bg)', c, 'primary'),
      '--giornata-bg-code-color': oklch('var(--giornata-l-bg-code)', c * 0.9, 'primary'),
      '--giornata-fg-code-color': oklch('var(--giornata-l-text)', c, 'primary'),
      '--giornata-heading-color': oklch('var(--giornata-l-heading)', c, 'heading'),
      '--giornata-fg-color': oklch('var(--giornata-l-text)', cText, 'text'),
      '--giornata-text-color': oklch('var(--giornata-l-text)', cText, 'text'),
      '--giornata-muted-color': oklch('var(--giornata-l-muted)', cMuted, 'text'),
      '--giornata-border-color': oklch('var(--giornata-l-border)', cSoft, 'border'),
      '--giornata-highlight-color': 'var(--giornata-mode-accent-color)',
      '--giornata-admon-bg-color': oklch('var(--giornata-l-bg)', c, 'primary'),
      '--giornata-admon-border-color': oklch('var(--giornata-l-admon-border)', cSoft, 'border'),
      '--giornata-admon-text-color': oklch('var(--giornata-l-text)', cText, 'text'),
    })
  }

  return { classes: classes, schemes: schemes }
}

const generate_text_sizes = () => {
  const classes = Array.from({ length: 10 }, (_, i) => `text-${i + 1}xl`)
  classes.push('text-xs')
  classes.push('text-sm')
  classes.push('text-base')
  classes.push('text-lg')
  classes.push('text-xl')
  return classes
}
const generateColumns = (max: number): string[] => {
  return Array.from({ length: max }, (_, i) => `col-span-${i + 1}`)
}

const generateRows = (max: number): string[] => {
  return Array.from({ length: max }, (_, i) => `row-span-${i + 1}`)
}

const schemes = generate_color_schemes()

console.log(`Loading Giornata ${pkg.version} theme uno.config.ts...`)
export default defineConfig({
  // ...UnoCSS options
  presets: [
    presetWind4({
      preflights: {
        // Tailwind v4 reset, generated internally by wind4
        reset: true,
      },
    }),
  ],
  rules: [...schemes.schemes],
  safelist: [
    ...generateColors(prefixes, colornames, values),
    ...generateColumns(13),
    ...generateRows(13),
    ...generate_text_sizes(),
    ...schemes.classes,
    // color_mode classes — must be in safelist because they're applied
    // at runtime based on frontmatter / props, not statically discoverable.
    ...['g-c-mode-mono', 'g-c-mode-complement', 'g-c-mode-analogous', 'g-c-mode-triadic'],
    ...['text-center', 'text-right', 'text-left', ':root'],
    ...[
      'grid',
      'w-full',
      'grid-cols-2',
      'grid-item',
      'grid-cols-1',
      'grid-col-span-1',
      'mt-10',
      'mb-10',
      'm-10',
      'w-150px',
      'h-150px',
      'z-0',
      'z-100' /* for the docs */,
      'grid-cols-[1fr_max-content]' /* a fix for a uno bug */,
    ],
  ],
  transformers: [transformerDirectives()],
})
