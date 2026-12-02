// The readability rules: letter height from distance, contrast for every theme,
// no running text in capitals. scripts/print-check.mjs measures the same rules
// in a real browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { minCapHeight, requirements, contrast, luminance, isAllCaps, CONTRAST, DEFAULT_DISTANCE } from '../skills/sign-md/scripts/lib/readability.mjs';
import { THEMES, paletteFor } from '../skills/sign-md/scripts/themes/index.mjs';
import { KINDS } from '../skills/sign-md/scripts/lib/validate.mjs';
import { renderSign } from '../skills/sign-md/scripts/lib/render.mjs';

const near = (a, b, eps = 0.05) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);

test('acuity rule: 20 arcminutes, about 5.8 mm of capital height per metre', () => {
  near(minCapHeight(1), 5.818, 0.001);
  near(minCapHeight(3), 17.45);
  near(minCapHeight(10), 58.18);
  assert.ok(minCapHeight(2) > minCapHeight(1.5));
  assert.throws(() => minCapHeight(0), /positive/);
  assert.throws(() => minCapHeight(2, 'guess'), /unknown rule/);
});

test('ADA rule: 5/8 inch up to 72 inches, plus 1/8 inch per foot beyond', () => {
  near(minCapHeight(1, 'ada'), 15.875, 0.001);
  near(minCapHeight(1.8288, 'ada'), 15.875, 0.001);
  near(minCapHeight(1.8288 + 0.3048, 'ada'), 15.875 + 3.175, 0.001);
  assert.ok(minCapHeight(5, 'ada') > minCapHeight(5, 'acuity'), 'ADA is the stricter rule');
});

test('small print follows 1 m, or the viewing distance when that is shorter', () => {
  assert.deepEqual(requirements(3), { distance: 3, rule: 'acuity', main: 17.5, small: 5.8 });
  assert.deepEqual(requirements(0.6), { distance: 0.6, rule: 'acuity', main: 3.5, small: 3.5 });
  assert.equal(requirements(3, 'ada').small, 5.8);
});

test('the rendered minimum font size gives the required capital height for the theme font', () => {
  for (const t of Object.values(THEMES)) {
    const html = renderSign({ kind: 'notice', title: 'T', body: 'B' }, { theme: t.id, distance: 4 });
    const main = Number(html.match(/--main-min:([\d.]+)mm/)[1]);
    const title = Number(html.match(/--title-min:([\d.]+)mm/)[1]);
    near(main * t.cap.main, requirements(4).main, 0.05);
    assert.ok(title * t.cap.title >= requirements(4).main, `${t.id}: title below the minimum`);
    assert.ok(title > main, `${t.id}: the title must stay larger than the main text`);
  }
});

test('every kind has a default viewing distance', () => {
  for (const k of KINDS) assert.ok(DEFAULT_DISTANCE[k] >= 0.5, k);
  assert.ok(DEFAULT_DISTANCE.wayfinding > DEFAULT_DISTANCE.hours);
});

test('WCAG contrast maths', () => {
  near(luminance('#ffffff'), 1, 1e-9);
  near(luminance('#000'), 0, 1e-9);
  near(contrast('#000000', '#ffffff'), 21, 1e-9);
  near(contrast('#777777', '#ffffff'), 4.48, 0.01);
  assert.equal(contrast('#123456', '#abcdef'), contrast('#abcdef', '#123456'));
  assert.throws(() => luminance('teal'), /not a hex colour/);
});

test('every theme: every text pair is at least 4.5:1, and 7:1 on wayfinding signs', () => {
  for (const t of Object.values(THEMES)) {
    for (const kind of KINDS) {
      const p = paletteFor(t, kind);
      const min = kind === 'wayfinding' ? CONTRAST.wayfinding : CONTRAST.text;
      for (const [fg, bg] of t.pairs) {
        assert.ok(p[fg] && p[bg], `${t.id}: pair ${fg}/${bg} names a colour the palette lacks`);
        const r = contrast(p[fg], p[bg]);
        assert.ok(r >= min, `${t.id} ${kind}: ${fg} ${p[fg]} on ${bg} ${p[bg]} is ${r.toFixed(2)}:1, needs ${min}:1`);
      }
    }
  }
});

test('every colour a theme sets text in is listed in its pairs', () => {
  for (const t of Object.values(THEMES)) {
    const textColours = new Set([...t.css.matchAll(/(?:^|[;{])color:var\(--c-(\w+)\)/g)].map((m) => m[1]));
    const paired = new Set(t.pairs.map(([fg]) => fg));
    for (const c of textColours) assert.ok(paired.has(c), `${t.id}: text colour --c-${c} has no contrast pair`);
  }
});

test('all-caps detection', () => {
  assert.equal(isAllCaps('PLEASE KEEP THIS DOOR CLOSED'), true);
  assert.equal(isAllCaps('Please keep this door closed'), false);
  assert.equal(isAllCaps('EXIT'), false, 'one short word is a label, not running text');
  assert.equal(isAllCaps('WI-FI ON'), false, 'too few letters');
  assert.equal(isAllCaps('Ask for the PIN at the desk'), false);
  assert.equal(isAllCaps('مرحبا بكم في المتجر'), false, 'scripts without case never count');
});
