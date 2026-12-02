// Prove the print layout and the readability rules in a real browser.
// For every example in every theme, on its own size and on the nearest US size
// (A4 -> Letter, A3 -> Tabloid), plus one mirrored window sticker per theme:
//   - prints to exactly one page, and the text fits without dropping below the minimum;
//   - every capital letter is at least as tall as the distance rule demands
//     (measured from the rendered font with canvas measureText, not from CSS);
//   - every piece of text has WCAG contrast of 4.5:1, or 7:1 on wayfinding signs,
//     against the colour actually behind it;
//   - no running text is set in capitals by CSS;
//   - every pictogram sits next to words.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderSign, resolve } from '../skills/sign-md/scripts/lib/render.mjs';
import { validate } from '../skills/sign-md/scripts/lib/validate.mjs';
import { CONTRAST } from '../skills/sign-md/scripts/lib/readability.mjs';
import { THEME_IDS } from '../skills/sign-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const EXPECTED_PAGES = 1;
const US = { a4: 'letter', a3: 'tabloid', letter: 'a4', tabloid: 'a3' };
// Short labels may be set in capitals; running text may not.
const CAPS_OK = ['s-title', 's-business', 's-label', 's-code', 's-cred'];

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const cases = [];
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const own = resolve(doc).sheet.size;
  for (const theme of THEME_IDS) {
    cases.push({ file, doc, theme, size: own });
    if (US[own]) cases.push({ file, doc, theme, size: US[own] });
  }
}
const sticker = JSON.parse(readFileSync(path.join(root, 'examples', examples.find((f) => f.includes('back-soon')) || examples[0]), 'utf8'));
for (const theme of THEME_IDS) cases.push({ file: 'mirror.json', doc: sticker, theme, size: 'a4', mirror: true });

/** Runs in the page: measure caps, contrast, capitals, pictograms. */
function audit({ minContrastText, minContrastWay, capsOk }) {
  const problems = [];
  const sign = document.querySelector('.sign');
  const pxToMm = 25.4 / 96;
  const need = { 't-title': +sign.dataset.capMain, 't-main': +sign.dataset.capMain, 't-small': +sign.dataset.capSmall };
  const ctx = document.createElement('canvas').getContext('2d');
  let smallestRatio = Infinity;
  for (const el of sign.querySelectorAll('.t-title,.t-main,.t-small')) {
    if (!el.textContent.trim()) continue;
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const cap = ctx.measureText('H').actualBoundingBoxAscent * pxToMm;
    const tier = ['t-title', 't-main', 't-small'].find((t) => el.classList.contains(t));
    if (cap + 0.05 < need[tier]) problems.push(`cap height ${cap.toFixed(2)} mm < ${need[tier]} mm on .${[...el.classList].join('.')}`);
    if (cs.textTransform === 'uppercase' && !capsOk.some((c) => el.closest(`.${c}`))) problems.push(`running text in capitals: .${[...el.classList].join('.')}`);
  }
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => {
    const f = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const minC = sign.classList.contains('kind-wayfinding') ? minContrastWay : minContrastText;
  const walker = document.createTreeWalker(sign, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.trim()) continue;
    const el = node.parentElement;
    if (el.closest('svg')) continue;
    const fg = rgb(getComputedStyle(el).color);
    let bgEl = el;
    let bg = null;
    while (bgEl) {
      const c = rgb(getComputedStyle(bgEl).backgroundColor);
      if (c.length >= 3 && (c.length < 4 || c[3] > 0)) { bg = c; break; }
      bgEl = bgEl.parentElement;
    }
    if (!bg) { problems.push(`no background colour behind "${node.textContent.trim().slice(0, 20)}"`); continue; }
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    smallestRatio = Math.min(smallestRatio, ratio);
    if (ratio < minC) problems.push(`contrast ${ratio.toFixed(2)}:1 < ${minC}:1 for "${node.textContent.trim().slice(0, 24)}"`);
  }
  for (const svg of sign.querySelectorAll('svg.pic')) {
    const word = svg.closest('.pic-pair')?.querySelector('.pic-word')?.textContent.trim();
    if (!word) problems.push('a pictogram without words');
  }
  if (sign.classList.contains('is-mirror') && !getComputedStyle(sign).transform.startsWith('matrix(-1')) problems.push('mirror mode is not flipped');
  return { problems, smallestRatio: Math.round(smallestRatio * 10) / 10 };
}

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
for (const c of cases) {
  const name = `${path.basename(c.file, '.json')}-${c.theme}-${c.size}${c.mirror ? '-mirror' : ''}`;
  const html = path.join(outDir, `${name}.html`);
  writeFileSync(html, renderSign(c.doc, { theme: c.theme, size: c.size, mirror: c.mirror }));
  await openCard(page, html);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const fit = await page.evaluate(() => ({ fit: document.documentElement.dataset.fit, scale: Number(document.querySelector('.sign').dataset.scale) }));
  const report = await page.evaluate(audit, { minContrastText: CONTRAST.text, minContrastWay: CONTRAST.wayfinding, capsOk: CAPS_OK });
  const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  const pages = countPdfPages(pdf);
  const problems = [...report.problems];
  if (pages !== EXPECTED_PAGES) problems.push(`${pages} pages`);
  if (fit.fit !== 'ok') problems.push(`text does not fit (fit=${fit.fit})`);
  if (problems.length) failures++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name}: ${pages} page, scale ${fit.scale}, lowest contrast ${report.smallestRatio}:1${problems.length ? `\n       ${[...new Set(problems)].slice(0, 6).join('\n       ')}` : ''}`);
}
await browser.close();
console.log(
  failures
    ? `${failures} of ${cases.length} layouts failed`
    : `all ${cases.length} layouts print on ${EXPECTED_PAGES} page with readable letter heights, contrast and pictogram words (PDFs in ${path.relative(root, outDir) || outDir})`,
);
process.exit(failures ? 1 : 0);
