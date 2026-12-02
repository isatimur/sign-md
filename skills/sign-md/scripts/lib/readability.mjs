// Readability rules. Each rule has a test in test/readability.test.mjs, and
// scripts/print-check.mjs measures the printed result in a real browser.
//
// 1. Letter height from viewing distance.
//    Default rule "acuity": a capital letter must be at least 5.8 mm tall for
//    every metre of viewing distance. Where it comes from:
//      - A Snellen eye-chart letter that a person with 20/20 vision can just read
//        is 5 arcminutes tall (Snellen, 1862; ISO 8596).
//      - Signs must work for people with 20/40 vision, the common driving-licence
//        standard, so double it: 10 arcminutes.
//      - Reading at a glance needs letters about twice the threshold size, the
//        "acuity reserve" (Whittaker & Lovie-Kitchin, "Visual requirements for
//        reading", Optometry and Vision Science 70(1), 1993). So 20 arcminutes.
//      - tan(20') = 0.00582, so cap height = distance x 0.00582: 5.8 mm per metre.
//    Rule "ada" uses the stricter US 2010 ADA Standards for Accessible Design,
//    section 703.5.5 (visual characters): 5/8 inch (15.9 mm) up to 72 inches
//    (1.83 m), plus 1/8 inch (3.2 mm) for every foot (305 mm) beyond.
//    Main text follows the distance. Small print (business name, notes, footer)
//    is read up close: it follows the acuity rule at 1 m, or at the viewing
//    distance when that is shorter.
// 2. Contrast: WCAG 2.2 contrast ratio of at least 4.5:1 for all text, and
//    7:1 (WCAG AAA) on wayfinding signs, which people read on the move.
// 3. No all-caps running text: whole sentences in capitals read slower. Titles,
//    room codes and short labels may be in capitals.
// 4. Pictograms always come with words (ISO 7001 symbols are not universal).

export const RULES = ['acuity', 'ada'];
export const DEFAULT_RULE = 'acuity';
export const MIN_DISTANCE = 0.5;
export const MAX_DISTANCE = 30;
export const SMALL_PRINT_DISTANCE = 1;
export const CONTRAST = { text: 4.5, wayfinding: 7 };

const ACUITY_PER_M = 1000 * Math.tan(((20 / 60) * Math.PI) / 180); // 5.818 mm per metre

/** Minimum capital-letter height in mm for text read from `distance` metres. */
export function minCapHeight(distance, rule = DEFAULT_RULE) {
  if (!(distance > 0)) throw new Error('distance must be a positive number of metres');
  if (rule === 'ada') {
    const mm = distance * 1000;
    return mm <= 1828.8 ? 15.875 : 15.875 + (3.175 * (mm - 1828.8)) / 304.8;
  }
  if (rule !== 'acuity') throw new Error(`unknown rule "${rule}"; use one of: ${RULES.join(', ')}`);
  return distance * ACUITY_PER_M;
}

/** Cap heights in mm for the two text levels on a sign. */
export function requirements(distance, rule = DEFAULT_RULE) {
  return {
    distance,
    rule,
    main: round(minCapHeight(distance, rule)),
    small: round(minCapHeight(Math.min(distance, SMALL_PRINT_DISTANCE), 'acuity')),
  };
}

const round = (n) => Math.round(n * 10) / 10;

/** Relative luminance of a #rgb or #rrggbb colour (WCAG 2.2). */
export function luminance(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`not a hex colour: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours, from 1 to 21. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * True when a piece of running text is set all in capitals: at least two words,
 * at least ten letters that have case, and no lower-case letter among them.
 */
export function isAllCaps(text) {
  const s = String(text ?? '');
  const cased = [...s].filter((c) => c.toLowerCase() !== c.toUpperCase());
  const words = s.trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
  return words.length >= 2 && cased.length >= 10 && cased.every((c) => c === c.toUpperCase());
}

/** Default viewing distance in metres for each kind of sign. */
export const DEFAULT_DISTANCE = {
  hours: 1.5,
  closed: 2,
  wayfinding: 5,
  room: 2,
  notice: 1.5,
  prices: 1.5,
  wifi: 1,
  aframe: 3,
  access: 1.5,
};
