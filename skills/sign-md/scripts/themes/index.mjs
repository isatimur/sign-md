// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.
//
// A theme is { id, label, mood, fonts, arabicFont, cap, sizes, palette,
// wayfinding, pairs, css }:
//   cap        cap height / font size of the font each text level uses, so the
//              engine can turn a minimum cap height into a font size
//   sizes      starting font sizes as a share of the sheet's short side
//   palette    colours, exposed to the CSS as --c-<name>
//   wayfinding palette overrides on wayfinding signs (they need 7:1 contrast)
//   pairs      [text colour, background colour] pairs the theme sets text in;
//              test/readability.test.mjs checks each one for contrast

import municipal from './municipal.mjs';
import chalk from './chalk.mjs';
import boutique from './boutique.mjs';
import clinic from './clinic.mjs';
import punk from './punk.mjs';

export const THEMES = Object.fromEntries([municipal, chalk, boutique, clinic, punk].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'municipal';

const vars = (palette) => Object.entries(palette).map(([k, v]) => `--c-${k}:${v}`).join(';');

/** The theme's CSS with its palette as custom properties. Every rule is scoped to .theme-<id>. */
export function themeCss(theme) {
  return `.theme-${theme.id}{${vars(theme.palette)}}
.theme-${theme.id}.kind-wayfinding{${vars(theme.wayfinding || {})}}
${theme.css}`;
}

/** The palette a sign uses: the theme palette, with the wayfinding overrides on wayfinding signs. */
export function paletteFor(theme, kind) {
  return kind === 'wayfinding' ? { ...theme.palette, ...(theme.wayfinding || {}) } : theme.palette;
}
