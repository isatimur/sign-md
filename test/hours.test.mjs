// Opening hours: parsing, grouping, split shifts, overnight, holidays, locales.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRange, checkDay, dayName, formatTime, formatDate, formatDateRange, groupWeek, formatHolidays, weekFrom, isDate } from '../skills/sign-md/scripts/lib/hours.mjs';

// Intl and the engine use thin and narrow no-break spaces; compare with plain ones.
const sp = (s) => s.replace(/\s/g, ' ');
const S = (v) => JSON.parse(sp(JSON.stringify(v)));

test('parse ranges, including overnight and midnight', () => {
  assert.deepEqual(parseRange('09:00-13:00'), { from: 540, to: 780, overnight: false });
  assert.deepEqual(parseRange('22:00 - 02:00'), { from: 1320, to: 1560, overnight: true });
  assert.deepEqual(parseRange('18:00-24:00'), { from: 1080, to: 1440, overnight: false });
  for (const bad of ['9-5', '09:00', '09:00-09:00', '25:00-26:00', '09:60-10:00']) assert.equal(parseRange(bad), null, bad);
});

test('check a day: closed, split shifts, overlaps', () => {
  assert.deepEqual(checkDay('closed', 'x'), []);
  assert.deepEqual(checkDay([], 'x'), []);
  assert.deepEqual(checkDay(['09:00-13:00', '14:30-19:00'], 'x'), []);
  assert.match(checkDay(['09:00-13:00', '12:30-19:00'], 'x').join(), /overlap/);
  assert.match(checkDay(['a', 'b', 'c', 'd', 'e'], 'x').join(), /limit is 4/);
});

test('day names come from the locale', () => {
  assert.equal(dayName('mon', 'en'), 'Monday');
  assert.equal(dayName('mon', 'pt-PT'), 'Segunda-feira');
  assert.equal(dayName('sun', 'es'), 'Domingo');
  assert.equal(dayName('fri', 'ar'), 'الجمعة');
  assert.match(dayName('wed', 'de', 'short'), /^Mi\.?$/);
  assert.throws(() => dayName('xyz'), /unknown day/);
});

test('times follow the locale clock, or a forced one', () => {
  assert.equal(formatTime(450, 'en-GB'), '07:30');
  assert.equal(sp(formatTime(450, 'en-US')), '7:30 AM');
  assert.equal(formatTime(450, 'pt-PT'), '07:30');
  assert.equal(formatTime(900, 'en-US', '24h'), '15:00');
  assert.equal(sp(formatTime(900, 'en-GB', '12h')).toLowerCase(), '3:00 pm');
  assert.equal(formatTime(1440, 'en-GB'), '00:00', 'midnight at the end of the day');
});

test('dates and date ranges follow the locale', () => {
  assert.equal(formatDate('2026-12-25', 'en-GB'), '25 December');
  assert.equal(formatDate('2026-12-25', 'pt-PT'), '25 de dezembro');
  assert.equal(formatDateRange('2026-12-25', '2026-12-26', 'pt-PT'), '25–26 de dezembro');
  assert.match(sp(formatDateRange('2026-12-24', '2026-12-26', 'en-GB')), /^24 ?– ?26 December$/);
  assert.equal(isDate('2026-02-29'), false);
  assert.equal(isDate('2028-02-29'), true);
});

test('group consecutive days with the same hours', () => {
  const week = { mon: ['09:00-17:00'], tue: ['09:00-17:00'], wed: ['09:00-17:00'], thu: ['09:00-17:00'], fri: ['09:00-17:00'], sat: ['10:00-14:00'] };
  const g = groupWeek(week, { lang: 'en-GB' });
  assert.deepEqual(S(g.map((x) => x.label)), ['Monday – Friday', 'Saturday', 'Sunday']);
  assert.deepEqual(S(g[0].times), ['09:00 – 17:00']);
  assert.equal(g[2].closed, true);
  assert.deepEqual(g[2].times, ['Closed']);
});

test('split shifts keep every range, sorted', () => {
  const g = groupWeek({ mon: ['15:00-19:30', '07:30-13:00'] }, { lang: 'pt-PT', closedLabel: 'Fechado' });
  assert.deepEqual(S(g[0].times), ['07:30 – 13:00', '15:00 – 19:30']);
  assert.deepEqual(g[1].times, ['Fechado']);
  assert.equal(sp(g[1].label), 'Terça-feira – Domingo');
});

test('the week can start on another day', () => {
  assert.deepEqual(weekFrom('sat'), ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri']);
  const g = groupWeek({ weekStart: 'sat', sat: ['10:00-22:00'], sun: ['10:00-22:00'], fri: ['16:00-23:00'] }, { lang: 'ar', clock: '24h' });
  assert.equal(sp(g[0].label), 'السبت – الأحد');
  assert.equal(g[g.length - 1].label, 'الجمعة');
});

test('holidays: single days, ranges, closed or special hours', () => {
  const h = formatHolidays(
    [
      { date: '2026-12-24', name: 'Christmas Eve', hours: ['08:00-14:00'] },
      { date: '2026-12-25', to: '2026-12-26', hours: 'closed' },
    ],
    { lang: 'en-GB' },
  );
  assert.deepEqual(S(h[0]), { label: '24 December', name: 'Christmas Eve', closed: false, times: ['08:00 – 14:00'] });
  assert.match(sp(h[1].label), /^25 ?– ?26 December$/); // spacing varies between ICU versions
  assert.deepEqual({ ...h[1], label: '' }, { label: '', name: '', closed: true, times: ['Closed'] });
});
