// Opening hours: parse, check, group and format them for any locale.
// Day, month and time formats come from Intl, so "Segunda-feira", "الاثنين"
// and "9:00 AM" need no translation tables.

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DASH = ' – '; // en dash between thin spaces: "09:00 – 13:00", "Monday – Friday"
const RANGE = /^([01]\d|2[0-3]):([0-5]\d)\s*-\s*([01]\d|2[0-4]):([0-5]\d)$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Minutes after midnight for "HH:MM". */
const minutes = (h, m) => Number(h) * 60 + Number(m);

/** Parse "09:00-13:00" into { from, to } in minutes; an end before the start runs past midnight. */
export function parseRange(text) {
  const m = RANGE.exec(String(text).trim());
  if (!m) return null;
  const from = minutes(m[1], m[2]);
  let to = minutes(m[3], m[4]);
  if (to === from) return null;
  if (to > 1440) return null;
  const overnight = to < from;
  if (overnight) to += 1440;
  return { from, to, overnight };
}

/** True for a closed day: "closed", null, missing or an empty list. */
export const isClosed = (v) => v === undefined || v === null || v === 'closed' || (Array.isArray(v) && v.length === 0);

/** Check one day's value. Returns a list of problems, each a short sentence. */
export function checkDay(value, where) {
  if (isClosed(value)) return [];
  if (!Array.isArray(value)) return [`${where} must be a list of times such as ["09:00-13:00", "14:30-19:00"], or "closed"`];
  if (value.length > 4) return [`${where} has ${value.length} time ranges; the limit is 4`];
  const problems = [];
  const ranges = [];
  value.forEach((r, i) => {
    const p = typeof r === 'string' ? parseRange(r) : null;
    if (!p) problems.push(`${where}[${i}] is ${JSON.stringify(r)}; write a range such as "09:00-13:00" (24-hour clock)`);
    else ranges.push(p);
  });
  ranges.sort((a, b) => a.from - b.from);
  for (let i = 1; i < ranges.length; i++) {
    if (ranges[i].from < ranges[i - 1].to) problems.push(`${where} has time ranges that overlap; split shifts must not overlap`);
  }
  return problems;
}

export const isTime = (t) => typeof t === 'string' && TIME.test(t);

/** True for a real calendar date "YYYY-MM-DD". */
export function isDate(d) {
  if (typeof d !== 'string' || !DATE.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
}

const fmtCache = new Map();
function fmt(lang, opts) {
  const key = lang + JSON.stringify(opts);
  if (!fmtCache.has(key)) {
    let f;
    try {
      f = new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...opts });
    } catch {
      f = new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...opts });
    }
    fmtCache.set(key, f);
  }
  return fmtCache.get(key);
}

/** Capitalise the first letter for languages that write day names in lower case (pt, es, fr). */
const upperFirst = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);

/** The locale's name for a day key: dayName('mon', 'pt-PT') is "Segunda-feira". */
export function dayName(day, lang = 'en', style = 'long') {
  const i = DAYS.indexOf(day);
  if (i < 0) throw new Error(`unknown day "${day}"`);
  return upperFirst(fmt(lang, { weekday: style }).format(new Date(Date.UTC(2024, 0, 1 + i)))); // 2024-01-01 is a Monday
}

/** Format minutes after midnight in the locale's clock, or a forced "12h" / "24h" clock. */
export function formatTime(mins, lang = 'en', clock) {
  const m = mins % 1440;
  const d = new Date(Date.UTC(2024, 0, 1, Math.floor(m / 60), m % 60)); // 24:00 prints as midnight
  const opts = { hour: 'numeric', minute: '2-digit' };
  if (clock === '12h') opts.hourCycle = 'h12';
  const h24 = clock === '24h' || (!clock && /h2[34]/.test(fmt(lang, opts).resolvedOptions().hourCycle || ''));
  if (h24) Object.assign(opts, { hour: '2-digit', hourCycle: 'h23' }); // 24-hour clocks pad the hour: 07:30
  return fmt(lang, opts).format(d);
}

/** Format a date "YYYY-MM-DD" as "25 December" in the locale. */
export function formatDate(date, lang = 'en', withWeekday = false) {
  const d = new Date(`${date}T00:00:00Z`);
  const opts = { day: 'numeric', month: 'long' };
  if (withWeekday) opts.weekday = 'long';
  return upperFirst(fmt(lang, opts).format(d));
}

/** Format two dates as one range the locale's way: "24 – 26 December", "25–26 de dezembro". */
export function formatDateRange(from, to, lang = 'en') {
  const f = fmt(lang, { day: 'numeric', month: 'long' });
  const a = new Date(`${from}T00:00:00Z`);
  const b = new Date(`${to}T00:00:00Z`);
  return upperFirst(typeof f.formatRange === 'function' ? f.formatRange(a, b) : `${f.format(a)}${DASH}${f.format(b)}`);
}

/** Format a list of ranges, sorted: ["09:00 – 13:00", "14:30 – 19:00"]. */
export function formatRanges(value, lang, clock) {
  return value
    .map(parseRange)
    .sort((a, b) => a.from - b.from)
    .map((r) => `${formatTime(r.from, lang, clock)}${DASH}${formatTime(r.to, lang, clock)}`);
}

/** The week in display order, starting on `weekStart`. */
export function weekFrom(weekStart = 'mon') {
  const i = Math.max(0, DAYS.indexOf(weekStart));
  return [...DAYS.slice(i), ...DAYS.slice(0, i)];
}

/**
 * Group consecutive days with the same hours.
 * Returns [{ days: ['mon', ..., 'fri'], label: 'Monday – Friday', closed, times: [...] }].
 */
export function groupWeek(hours, { lang = 'en', clock, dayStyle = 'long', closedLabel = 'Closed' } = {}) {
  const order = weekFrom(hours.weekStart);
  const key = (d) => (isClosed(hours[d]) ? 'closed' : hours[d].map((r) => r.replace(/\s/g, '')).join('|'));
  const groups = [];
  for (const d of order) {
    const last = groups[groups.length - 1];
    if (last && last.key === key(d)) last.days.push(d);
    else groups.push({ key: key(d), days: [d] });
  }
  return groups.map(({ key: k, days }) => {
    const first = dayName(days[0], lang, dayStyle);
    const label = days.length === 1 ? first : `${first}${DASH}${dayName(days[days.length - 1], lang, dayStyle)}`;
    const closed = k === 'closed';
    return { days, label, closed, times: closed ? [closedLabel] : formatRanges(hours[days[0]], lang, clock) };
  });
}

/** Format the holiday list: [{ label: '25 December', name, closed, times }]. */
export function formatHolidays(list = [], { lang = 'en', clock, closedLabel = 'Closed' } = {}) {
  return list.map((h) => {
    const label = h.to ? formatDateRange(h.date, h.to, lang) : formatDate(h.date, lang);
    const closed = isClosed(h.hours);
    return { label, name: h.name || '', closed, times: closed ? [closedLabel] : formatRanges(h.hours, lang, clock) };
  });
}
