// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<example>.jpg               every example in its own theme
//   site/shots/theme-<theme>.jpg           the theme sample in every theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSign, resolve } from '../skills/sign-md/scripts/lib/render.mjs';
import { validate } from '../skills/sign-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/sign-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/sign-md/';
const THEME_SAMPLE = 'padaria-flor-de-sal';
const SHOT_WIDTH = 640; // CSS px; shots are taken at 2x
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
for (const d of [exDir, shotDir]) rmSync(d, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const own = resolve(doc).theme.id;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSign(doc, { theme }));
    pages.push({ out, name, theme, own: theme === own });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(
  pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`),
);
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
  const shoot = async (p, target) => {
    await openCard(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
    // Zoom the page so every sign comes out SHOT_WIDTH px wide, whatever its paper size.
    await page.evaluate((w) => {
      document.body.style.padding = '0';
      document.body.style.zoom = String(w / document.querySelector('.sign').offsetWidth);
    }, SHOT_WIDTH);
    await (await page.$('.sign')).screenshot({ path: target, type: 'jpeg', quality: 84 });
    await page.evaluate(() => { document.body.style.zoom = ''; document.body.style.padding = ''; });
    console.log(`shot site/shots/${path.basename(target)}`);
  };
  for (const p of pages.filter((x) => x.own)) await shoot(p, path.join(shotDir, `${p.name}.jpg`));
  for (const p of pages.filter((x) => x.name === THEME_SAMPLE)) await shoot(p, path.join(shotDir, `theme-${p.theme}.jpg`));
  await browser.close();
}
