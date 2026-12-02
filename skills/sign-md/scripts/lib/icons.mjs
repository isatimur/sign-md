// Built-in pictograms, drawn on a 48 x 48 grid in currentColor.
// A pictogram never stands alone: render.mjs always sets it next to words.

const S = (d, w = 3.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d) => `<path d="${d}" fill="currentColor"/>`;

const SHAPES = {
  arrow: F('M5 19.5h22V8.5L44 24 27 39.5v-11H5z'),
  toilets:
    `<circle cx="12" cy="8" r="4.2" fill="currentColor"/>` +
    F('M7.5 14.5h9a3 3 0 0 1 3 3V30h-3v13h-3.4V31h-1.2v12H8.5V30h-4V17.5a3 3 0 0 1 3-3z') +
    `<circle cx="36" cy="8" r="4.2" fill="currentColor"/>` +
    F('M32.5 14.5h7l6 18h-5.5V43h-3.3V32.5h-1.4V43H32V32.5h-5.5z') +
    `<rect x="22.9" y="3" width="2.2" height="42" rx="1.1" fill="currentColor"/>`,
  accessible:
    `<circle cx="21" cy="6.5" r="4.2" fill="currentColor"/>` +
    S('M20 13.5V27h11.5l5 11.5h4.5', 4.4) +
    S('M20 20h10', 4.4) +
    S('M13.5 23.5a11 11 0 1 0 15.8 14.8', 4.2),
  stairs: S('M4 43h9v-8.5h9V26h9v-8.5h9V9h4', 4.4) + S('M10 23 22 11M15 10.5h7.5V18', 3.4),
  lift:
    `<rect x="8" y="4" width="32" height="40" rx="3.5" fill="none" stroke="currentColor" stroke-width="3.6"/>` +
    F('M24 9.5l7.5 9.5h-15z') + F('M24 38.5 16.5 29h15z'),
  exit: S('M22 6H8.5v36H22', 3.8) + S('M17 24h25M33 15l9 9-9 9', 4.4),
  'no-smoking':
    `<rect x="9" y="21" width="22" height="6.5" rx="1" fill="currentColor"/>` +
    `<rect x="32.5" y="21" width="5" height="6.5" rx="1" fill="currentColor"/>` +
    S('M35 9.5c-3 3 3 5.5 0 8.5', 2.6) +
    `<circle cx="24" cy="24" r="19.5" fill="none" stroke="currentColor" stroke-width="4"/>` +
    S('M10.2 10.2l27.6 27.6', 4),
  wifi: S('M5 18.5a27 27 0 0 1 38 0', 4.2) + S('M11.5 25.5a18 18 0 0 1 25 0', 4.2) + S('M18 32.5a8.8 8.8 0 0 1 12 0', 4.2) + `<circle cx="24" cy="39.5" r="3.6" fill="currentColor"/>`,
  card:
    `<rect x="4" y="10" width="40" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="3.6"/>` +
    `<rect x="4" y="16.5" width="40" height="6" fill="currentColor"/>` +
    `<rect x="9.5" y="28.5" width="11" height="4" rx="1" fill="currentColor"/>`,
  info: `<circle cx="24" cy="24" r="19.5" fill="none" stroke="currentColor" stroke-width="4"/>` + `<circle cx="24" cy="14" r="3" fill="currentColor"/>` + S('M24 21.5V35', 4.6),
};

export const ICONS = Object.keys(SHAPES).filter((k) => k !== 'arrow');
export const ARROWS = { right: 0, 'down-right': 45, down: 90, 'down-left': 135, left: 180, 'up-left': 225, up: 270, 'up-right': 315 };
export const ARROW_IDS = Object.keys(ARROWS);

/** An inline SVG pictogram. Decorative to screen readers: the words next to it carry the meaning. */
export function icon(name, cls = '') {
  const shape = SHAPES[name];
  if (!shape) throw new Error(`unknown icon "${name}"; use one of: ${ICONS.join(', ')}`);
  return `<svg class="pic${cls ? ` ${cls}` : ''}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${shape}</svg>`;
}

/** A filled arrow pointing in one of eight directions. */
export function arrow(direction) {
  if (!(direction in ARROWS)) throw new Error(`unknown arrow "${direction}"; use one of: ${ARROW_IDS.join(', ')}`);
  const deg = ARROWS[direction];
  return `<svg class="pic pic-arrow" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g transform="rotate(${deg} 24 24)">${SHAPES.arrow}</g></svg>`;
}
