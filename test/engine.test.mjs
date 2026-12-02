// Engine tests: validation, rendering, kinds, sizes, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, KINDS, wifiPayload } from '../skills/sign-md/scripts/lib/validate.mjs';
import { renderSign, renderPreview, resolve, PREVIEW_PICKS } from '../skills/sign-md/scripts/lib/render.mjs';
import { notesToHtml, textDir, langDir, esc } from '../skills/sign-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS, sheet } from '../skills/sign-md/scripts/lib/papers.mjs';
import { ICONS, ARROW_IDS, icon, arrow } from '../skills/sign-md/scripts/lib/icons.mjs';
import { THEMES, THEME_IDS } from '../skills/sign-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { kind: 'notice', title: 'Wet floor', body: 'Please take care.' };
const errs = (doc) => validate(doc).errors.join('\n');

test('at least five examples, every kind covered, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  const kinds = new Set(examples.map((f) => load(f).kind));
  for (const k of KINDS) assert.ok(kinds.has(k), `no example of kind "${k}"`);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
  assert.ok(examples.some((f) => load(f).lang?.startsWith('pt')), 'a Portuguese example');
  assert.ok(examples.some((f) => load(f).lang === 'ar'), 'an Arabic example');
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(errs({ title: 'x' }), /"kind" is required/);
  assert.match(errs({ kind: 'notice', body: 'x' }), /"title" is required/);
  assert.match(errs({ ...base, colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base, title: 'x'.repeat(61) }), /61 characters; the limit is 60/);
  assert.match(errs({ ...base, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base, size: 'a5' }), /"size" is "a5"/);
  assert.match(errs({ ...base, kind: 'poster' }), /"kind" is "poster"/);
  assert.match(errs({ ...base, lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base, distance: 0.1 }), /viewing distance in metres/);
  assert.match(errs({ ...base, distance: '3' }), /viewing distance in metres/);
  assert.match(errs({ ...base, mirror: 'yes' }), /"mirror" must be true or false/);
  assert.match(errs({ ...base, footer: 5 }), /"footer" must be text/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
});

test('validate: fields that belong to another kind are refused', () => {
  assert.match(errs({ ...base, hours: { mon: ['09:00-17:00'] } }), /"hours" only works on hours signs/);
  assert.match(errs({ ...base, directions: [] }), /only works on wayfinding/);
});

test('validate: each kind asks for what it needs', () => {
  assert.match(errs({ kind: 'hours', title: 'Hours' }), /"hours" is required/);
  assert.match(errs({ kind: 'hours', title: 'Hours', hours: { sun: 'closed' } }), /no open day/);
  assert.match(errs({ kind: 'closed', title: 'Back soon' }), /needs "back"/);
  assert.match(errs({ kind: 'closed', title: 'Back soon', back: { time: '25:00' } }), /"back.time"/);
  assert.match(errs({ kind: 'wayfinding', title: 'Way' }), /needs "directions"/);
  assert.match(errs({ kind: 'wayfinding', title: 'Way', directions: [{ arrow: 'sideways', label: 'X' }] }), /"directions\[0\].arrow"/);
  assert.match(errs({ kind: 'prices', title: 'Prices', items: [{ name: 'Tea' }] }), /needs "items" with prices/);
  assert.match(errs({ kind: 'prices', title: 'Prices', items: [{ name: 'Tea', price: 2 }] }), /"currency" is required/);
  assert.match(errs({ kind: 'wifi', title: 'Wi-Fi' }), /needs "wifi"/);
  assert.match(errs({ kind: 'wifi', title: 'Wi-Fi', wifi: { network: 'Guest' } }), /"wifi.password" is required/);
  assert.deepEqual(validate({ kind: 'wifi', title: 'Wi-Fi', wifi: { network: 'Guest', security: 'nopass' } }).errors, []);
  assert.match(errs({ kind: 'access', title: 'Access' }), /needs "items"/);
  assert.match(errs({ kind: 'aframe', title: 'Specials' }), /needs a "body" or "items"/);
});

test('validate: opening hours catch bad ranges, overlaps and dates', () => {
  const h = (hours) => errs({ kind: 'hours', title: 'Hours', hours: { mon: ['09:00-17:00'], ...hours } });
  assert.match(h({ tue: ['9-5'] }), /hours.tue\[0\]/);
  assert.match(h({ tue: ['09:00-09:00'] }), /hours.tue\[0\]/);
  assert.match(h({ tue: ['09:00-13:00', '12:00-18:00'] }), /overlap/);
  assert.match(h({ tue: 'open' }), /must be a list of times/);
  assert.match(h({ holidays: [{ date: '2026-02-30', hours: 'closed' }] }), /"hours.holidays\[0\].date"/);
  assert.match(h({ holidays: [{ date: '2026-12-25', to: '2026-12-24' }] }), /must be a date after/);
  assert.equal(h({ tue: ['22:00-02:00'], wed: ['09:00-13:00', '14:00-18:00'] }), '');
});

test('readability: running text in capitals is refused, titles and codes may shout', () => {
  assert.match(errs({ ...base, body: 'PLEASE KEEP THIS DOOR CLOSED' }), /"body" is all in capitals/);
  assert.match(errs({ ...base, footer: 'THANK YOU FOR VISITING' }), /"footer" is all in capitals/);
  assert.match(errs({ kind: 'wayfinding', title: 'Way', directions: [{ arrow: 'left', label: 'CHILDREN\'S LIBRARY' }] }), /all in capitals/);
  assert.deepEqual(validate({ ...base, title: 'NO SMOKING', body: 'Thank you.' }).errors, []);
  assert.deepEqual(validate({ ...base, body: 'Ask for the PIN at the desk.' }).errors, []);
});

test('readability: a pictogram never comes without words', () => {
  assert.match(errs({ ...base, badges: [{ icon: 'card' }] }), /"badges\[0\].text" is required/);
  assert.match(errs({ kind: 'wayfinding', title: 'Way', directions: [{ arrow: 'left', icon: 'toilets' }] }), /"directions\[0\].label" is required/);
  assert.match(errs({ ...base, qr: { data: 'https://example.com' } }), /"qr.label" is required/);
  for (const f of examples) {
    const html = renderSign(load(f));
    const pics = html.match(/<svg class="pic/g) || [];
    // Every pictogram sits inside a .pic-pair that also holds a .pic-word.
    const pairs = [...html.matchAll(/class="[^"]*pic-pair[^"]*"[^>]*>([\s\S]*?)<\/(li|div)>/g)];
    const inPairs = pairs.reduce((n, m) => n + (m[1].match(/<svg class="pic/g) || []).length, 0);
    assert.equal(inPairs, pics.length, `${f}: a pictogram outside a word pair`);
    for (const m of pairs) assert.match(m[1], /class="[^"]*pic-word[^"]*"[^>]*>[^<]+</, `${f}: a pair without words`);
  }
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/sign-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/sign-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/sign-md.schema.json to skills/sign-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.size.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.kind.enum, KINDS);
  assert.deepEqual(schema.$defs.icon.enum, ICONS);
  assert.deepEqual(schema.properties.directions.items.properties.arrow.enum, ARROW_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('sizes: A4, A3, A2, Letter and Tabloid, portrait and landscape', () => {
  assert.deepEqual(PAPER_IDS, ['a4', 'a3', 'a2', 'letter', 'tabloid']);
  assert.deepEqual(sheet('a3', 'landscape'), { w: 420, h: 297, label: 'A3 landscape', size: 'a3', orientation: 'landscape' });
  for (const size of PAPER_IDS) {
    for (const orientation of ['portrait', 'landscape']) {
      const s = sheet(size, orientation);
      const html = renderSign(base, { size, orientation });
      assert.match(html, new RegExp(`@page\\{size:${s.w}mm ${s.h}mm;margin:0\\}`));
      assert.equal(orientation === 'landscape', s.w > s.h, `${size} ${orientation}`);
    }
  }
  assert.equal(resolve({ kind: 'wayfinding' }).sheet.orientation, 'landscape', 'wayfinding defaults to landscape');
  assert.throws(() => sheet('a5'), /unknown size/);
});

test('mirror mode flips the sheet for window film', () => {
  assert.match(renderSign(base, { mirror: true }), /class="sign theme-municipal kind-notice is-mirror"/);
  assert.match(renderSign({ ...base, mirror: true }), /is-mirror/);
  assert.doesNotMatch(renderSign(base), /class="sign[^"]*is-mirror/);
  assert.match(renderSign(base), /\.sign\.is-mirror\{transform:scaleX\(-1\)\}/);
});

test('render: one sign, theme CSS, the minimum sizes and the fit script', () => {
  for (const theme of THEME_IDS) {
    const html = renderSign(base, { theme, distance: 3 });
    assert.equal((html.match(/<article class="sign /g) || []).length, 1);
    assert.match(html, new RegExp(`class="sign theme-${theme} kind-notice"`));
    assert.match(html, /data-cap-main="17.5" data-cap-small="5.8" data-distance="3"/);
    assert.match(html, /--main-min:[\d.]+mm/);
    assert.match(html, /data-fit="pending"/);
    assert.match(html, /<title>Wet floor<\/title>/);
  }
  assert.throws(() => renderSign(base, { theme: 'neon' }), /unknown theme/);
  assert.doesNotMatch(renderSign(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSign(base), /fonts\.googleapis/);
});

test('render: every kind and every example renders in every theme', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const theme of THEME_IDS) assert.match(renderSign(doc, { theme }), new RegExp(`kind-${doc.kind}`), `${f} ${theme}`);
  }
});

test('render: opening hours group days and use the locale', () => {
  const html = renderSign(load('padaria-flor-de-sal.json'));
  assert.match(html, /Segunda-feira\s–\sSexta-feira/);
  assert.match(html, /07:30\s–\s13:00/);
  assert.match(html, /15:00\s–\s19:30/);
  assert.match(html, /Domingo/);
  assert.match(html, /Fechado/);
  assert.match(html, /25–26 de dezembro/);
  const en = renderSign({ kind: 'hours', title: 'Hours', lang: 'en-US', hours: { mon: ['09:00-17:30'] } });
  assert.match(en, /9:00\sAM\s–\s5:30\sPM/);
  assert.match(en, /Tuesday\s–\sSunday/);
});

test('render: wifi signs carry a QR code with the join string', () => {
  const w = { network: 'Café; "Guest"', password: 'a:b\\c', security: 'WPA' };
  assert.equal(wifiPayload(w), 'WIFI:T:WPA;S:Café\\; \\"Guest\\";P:a\\:b\\\\c;;');
  assert.equal(wifiPayload({ network: 'Open', security: 'nopass' }), 'WIFI:T:nopass;S:Open;;');
  const html = renderSign(load('larkspur-wifi.json'));
  assert.match(html, /class="qr-svg"/);
  assert.match(html, /Scan to join/);
});

test('render: right-pointing arrows sit at the end of their row', () => {
  const html = renderSign(load('eastbrook-library-wayfinding.json'));
  assert.match(html, /class="s-way pic-pair is-end" data-arrow="right"/);
  assert.match(html, /class="s-way pic-pair" data-arrow="left"/);
  assert.match(arrow('up'), /rotate\(270 24 24\)/);
  assert.throws(() => arrow('sideways'), /unknown arrow/);
  assert.throws(() => icon('rocket'), /unknown icon/);
});

test('preview: three themes that suit the kind, with labels, scaled down', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview"/g) || []).length, 3);
  for (const id of PREVIEW_PICKS.notice) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.match(html, /--zoom:0\.\d+/);
  assert.equal((renderPreview(base, { themes: ['punk'] }).match(/<figure/g) || []).length, 1);
  for (const picks of Object.values(PREVIEW_PICKS)) for (const id of picks) assert.ok(THEMES[id], id);
});

test('notes: paragraphs, lists and line breaks', () => {
  const html = notesToHtml('First line\nsecond line\n\n- one\n- two\n\nLast.');
  assert.equal(html, '<p dir="auto">First line<br>second line</p>\n<ul class="s-bullets"><li dir="auto">one</li><li dir="auto">two</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(notesToHtml('a', 't-main'), '<p class="t-main" dir="auto">a</p>');
  assert.equal(notesToHtml(''), '');
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const html = renderSign(load('oud-al-nada-hours.json'));
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /class="sign theme-boutique kind-hours is-rtl"/);
  assert.match(html, /السبت\s–\sالأربعاء/);
  assert.match(html, /<span class="s-time t-main" dir="ltr">10:00\s–\s13:00<\/span>/, 'time ranges read left to right');
  assert.match(html, /Noto\+Naskh\+Arabic/, 'loads an Arabic web font');
  const jp = renderSign({ kind: 'notice', title: '足元注意', body: '床が濡れています。', lang: 'ja' });
  assert.match(jp, /足元注意/);
  assert.match(jp, /<html lang="ja" dir="ltr"/);
  const ru = renderSign({ kind: 'notice', title: 'Осторожно', body: 'Мокрый пол.' });
  assert.match(ru, /Мокрый пол/);
});

test('every theme has an id, label, mood, fonts, sizes, palette and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const k of ['title', 'main', 'small']) {
      assert.ok(t.cap[k] > 0.5 && t.cap[k] < 0.8, `${id}.cap.${k}`);
      assert.ok(t.sizes[k] > 0, `${id}.sizes.${k}`);
    }
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      for (const sel of rule.split('{')[0].split(',')) {
        assert.match(sel.trim(), new RegExp(`^\\.theme-${id}\\b`), `${id}: scope every selector to .theme-${id}: ${sel.slice(0, 60)}`);
      }
    }
  }
  const fonts = new Set(Object.values(THEMES).map((t) => t.fonts[0]));
  assert.equal(fonts.size, 5, 'each theme leads with its own typeface');
});

test('themes never set running text in capitals', () => {
  // Uppercase is allowed only on titles, room codes, the business name and short labels.
  const allowed = /\.s-(title|code|business|label)\b|\.s-cred dt/;
  for (const t of Object.values(THEMES)) {
    for (const rule of t.css.split('}')) {
      if (!/text-transform:\s*uppercase/.test(rule)) continue;
      for (const sel of rule.split('{')[0].split(',')) assert.match(sel, allowed, `${t.id}: uppercase on ${sel.trim()}`);
    }
  }
});

test('page sizes in the papers table are in millimetres', () => {
  assert.deepEqual(PAPERS.a4, { w: 210, h: 297, label: 'A4' });
  assert.deepEqual(PAPERS.tabloid, { w: 279.4, h: 431.8, label: 'Tabloid' });
});
