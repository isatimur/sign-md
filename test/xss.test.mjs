// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field of every kind, theme and size;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSign, renderPreview } from '../skills/sign-md/scripts/lib/render.mjs';
import { validate } from '../skills/sign-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/sign-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/sign-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** One document per kind with a setter for every text field. */
function docs(x) {
  return [
    { kind: 'hours', title: x, subtitle: x, business: x, footer: x, body: x, labels: { closed: x, holidays: x }, hours: { mon: ['09:00-17:00'], note: x, holidays: [{ date: '2026-12-25', name: x, hours: 'closed' }] } },
    { kind: 'closed', title: x, body: x, labels: { backAt: x }, back: { time: '14:30', date: '2026-12-03' } },
    { kind: 'wayfinding', title: x, directions: [{ arrow: 'left', label: x, note: x, icon: 'toilets' }, { arrow: 'right', label: x }] },
    { kind: 'room', title: x, code: x, items: [{ name: x, note: x }] },
    { kind: 'notice', title: x, body: x, items: [{ name: x, icon: 'info' }], qr: { data: x, label: x }, badges: [{ icon: 'card', text: x }] },
    { kind: 'prices', title: x, currency: 'EUR', items: [{ name: x, price: x.slice(0, 16), note: x }, { name: x, price: 3 }] },
    { kind: 'wifi', title: x, wifi: { network: x.slice(0, 32), password: x }, labels: { network: x, password: x, scan: x } },
    { kind: 'aframe', title: x, body: x, items: [{ name: x }] },
    { kind: 'access', title: x, items: [{ name: x, icon: 'lift', note: x }] },
  ];
}

/** The only <script> is the fit script; no tag carries an on* handler or a javascript: URL. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<svg onload/i, `${label}: injected svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field of every kind, theme and size are escaped', () => {
  for (const attack of ATTACKS) {
    for (const doc of docs(attack)) {
      for (const theme of THEME_IDS) {
        for (const size of PAPER_IDS) assertSafe(renderSign(doc, { theme, size }), `${doc.kind}/${theme}/${size}: ${attack}`);
      }
    }
  }
});

test('the attack documents are otherwise valid, so the test covers real input', () => {
  for (const doc of docs('Plain text')) assert.deepEqual(validate(doc).errors, [], doc.kind);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSign({ kind: 'notice', title: 'T', body: 'B', lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ kind: 'notice', title: ATTACKS[0], body: ATTACKS[1], business: ATTACKS[2], footer: ATTACKS[3] }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🪧', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const all = docs(text(12));
    const doc = all[i % all.length];
    doc.title = text(12);
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSign(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
