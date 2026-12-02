// Validate a sign document. Zero dependencies: this mirrors schema/sign-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS } from './papers.mjs';
import { charCount } from './text.mjs';
import { ICONS, ARROW_IDS } from './icons.mjs';
import { DAYS, checkDay, isDate, isTime, isClosed } from './hours.mjs';
import { RULES, MIN_DISTANCE, MAX_DISTANCE, isAllCaps } from './readability.mjs';
import { LABEL_KEYS } from './i18n.mjs';

export const KINDS = ['hours', 'closed', 'wayfinding', 'room', 'notice', 'prices', 'wifi', 'aframe', 'access'];
export const LIMITS = { title: 60, subtitle: 90, business: 50, body: 360, footer: 140, code: 10 };
export const REQUIRED = ['kind', 'title'];
export const MAX = { items: 10, directions: 6, badges: 4, holidays: 6 };
const FIELDS = ['$schema', 'kind', 'title', 'subtitle', 'business', 'body', 'footer', 'lang', 'theme', 'size', 'orientation', 'mirror', 'distance', 'rule', 'icon', 'code', 'hours', 'back', 'directions', 'items', 'wifi', 'qr', 'badges', 'currency', 'clock', 'labels'];
// Fields that only make sense for some kinds.
const ONLY = {
  hours: ['hours'],
  back: ['closed'],
  directions: ['wayfinding'],
  code: ['room'],
  wifi: ['wifi'],
  items: ['room', 'notice', 'prices', 'aframe', 'access'],
};
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const QR_BYTES = 213;

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const bytes = (s) => new TextEncoder().encode(s).length;

/** The Wi-Fi join string that phones read from a QR code. */
export function wifiPayload(w) {
  const e = (s) => String(s).replace(/([\\;,:"])/g, '\\$1');
  const t = w.security || 'WPA';
  return `WIFI:T:${t === 'nopass' ? 'nopass' : t};S:${e(w.network)};${t === 'nopass' ? '' : `P:${e(w.password)};`}${w.hidden ? 'H:true;' : ''};`;
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  const err = (m) => errors.push(m);

  // Strings: type, length, no running text in capitals.
  const text = (value, where, max, { required = false, caps = true } = {}) => {
    if (value === undefined) {
      if (required) err(`"${where}" is required and must be non-empty text`);
      return;
    }
    if (typeof value !== 'string') return err(`"${where}" must be text`);
    if (required && value.trim() === '') return err(`"${where}" is required and must be non-empty text`);
    if (max && charCount(value) > max) err(`"${where}" has ${charCount(value)} characters; the limit is ${max}`);
    if (caps && isAllCaps(value)) err(`"${where}" is all in capitals; write it in normal sentence case, because capitals are slower to read`);
  };
  const oneOf = (value, where, allowed) => {
    if (value !== undefined && !allowed.includes(value)) err(`"${where}" is ${JSON.stringify(value)}; use one of: ${allowed.join(', ')}`);
  };
  const list = (value, where, max) => {
    if (value === undefined) return [];
    if (!Array.isArray(value)) return err(`"${where}" must be a list`), [];
    if (value.length > max) err(`"${where}" has ${value.length} entries; the limit is ${max}`);
    return value;
  };
  const known = (obj, where, keys) => {
    for (const k of Object.keys(obj)) if (!keys.includes(k)) err(`unknown field "${where}.${k}" (allowed: ${keys.join(', ')})`);
  };

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (doc.kind === undefined) err(`"kind" is required; use one of: ${KINDS.join(', ')}`);
  else oneOf(doc.kind, 'kind', KINDS);
  const kind = doc.kind;
  for (const [field, kinds] of Object.entries(ONLY)) {
    if (doc[field] !== undefined && KINDS.includes(kind) && !kinds.includes(kind)) {
      err(`"${field}" only works on ${kinds.join(', ')} signs; this sign is "${kind}"`);
    }
  }

  text(doc.title, 'title', LIMITS.title, { required: true, caps: false });
  text(doc.subtitle, 'subtitle', LIMITS.subtitle);
  text(doc.business, 'business', LIMITS.business, { caps: false });
  text(doc.body, 'body', LIMITS.body);
  text(doc.footer, 'footer', LIMITS.footer);
  text(doc.code, 'code', LIMITS.code, { caps: false });
  text(doc.$schema, '$schema', 0, { caps: false });
  oneOf(doc.theme, 'theme', THEME_IDS);
  oneOf(doc.size, 'size', PAPER_IDS);
  oneOf(doc.orientation, 'orientation', ORIENTATIONS);
  oneOf(doc.rule, 'rule', RULES);
  oneOf(doc.icon, 'icon', ICONS);
  oneOf(doc.clock, 'clock', ['12h', '24h']);
  if (doc.mirror !== undefined && typeof doc.mirror !== 'boolean') err('"mirror" must be true or false');
  if (doc.lang !== undefined && (typeof doc.lang !== 'string' || !LANG.test(doc.lang))) {
    err(`"lang" is ${JSON.stringify(doc.lang)}; use a language tag such as "en", "pt-PT" or "ar"`);
  }
  if (doc.currency !== undefined && (typeof doc.currency !== 'string' || !/^[A-Z]{3}$/.test(doc.currency))) {
    err(`"currency" is ${JSON.stringify(doc.currency)}; use a three-letter code such as "EUR", "GBP" or "USD"`);
  }
  if (doc.distance !== undefined && (typeof doc.distance !== 'number' || !(doc.distance >= MIN_DISTANCE && doc.distance <= MAX_DISTANCE))) {
    err(`"distance" is ${JSON.stringify(doc.distance)}; give the viewing distance in metres, from ${MIN_DISTANCE} to ${MAX_DISTANCE}`);
  }
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) err('"labels" must be an object such as { "closed": "Shut" }');
    else {
      known(doc.labels, 'labels', LABEL_KEYS);
      for (const [k, v] of Object.entries(doc.labels)) text(v, `labels.${k}`, 40);
    }
  }

  // Opening hours.
  if (kind === 'hours') {
    const h = doc.hours;
    if (!isObj(h)) err('"hours" is required on an hours sign: { "mon": ["09:00-17:00"], ..., "sun": "closed" }');
    else {
      known(h, 'hours', [...DAYS, 'weekStart', 'dayStyle', 'holidays', 'note']);
      for (const d of DAYS) for (const p of checkDay(h[d], `hours.${d}`)) err(p);
      if (DAYS.every((d) => isClosed(h[d]))) err('"hours" has no open day; give at least one day such as "mon": ["09:00-17:00"]');
      oneOf(h.weekStart, 'hours.weekStart', DAYS);
      oneOf(h.dayStyle, 'hours.dayStyle', ['long', 'short']);
      text(h.note, 'hours.note', 100);
      list(h.holidays, 'hours.holidays', MAX.holidays).forEach((x, i) => {
        const w = `hours.holidays[${i}]`;
        if (!isObj(x)) return err(`"${w}" must be an object: { "date": "2026-12-25", "name": "Christmas Day", "hours": "closed" }`);
        known(x, w, ['date', 'to', 'name', 'hours']);
        if (!isDate(x.date)) err(`"${w}.date" is ${JSON.stringify(x.date)}; use a date such as "2026-12-25"`);
        if (x.to !== undefined && (!isDate(x.to) || x.to <= x.date)) err(`"${w}.to" must be a date after "${w}.date"`);
        text(x.name, `${w}.name`, 40);
        for (const p of checkDay(x.hours, `${w}.hours`)) err(p);
      });
    }
  }

  // Closed, back soon.
  if (kind === 'closed') {
    if (doc.back === undefined && !isText(doc.body)) err('a closed sign needs "back": { "time": "14:30" } or a "body" that says when you return');
    if (doc.back !== undefined) {
      if (!isObj(doc.back)) err('"back" must be an object: { "time": "14:30", "date": "2026-12-03" }');
      else {
        known(doc.back, 'back', ['time', 'date']);
        if (!isTime(doc.back.time)) err(`"back.time" is ${JSON.stringify(doc.back.time)}; use a 24-hour time such as "14:30"`);
        if (doc.back.date !== undefined && !isDate(doc.back.date)) err(`"back.date" is ${JSON.stringify(doc.back.date)}; use a date such as "2026-12-03"`);
      }
    }
  }

  // Wayfinding.
  if (kind === 'wayfinding') {
    const ways = list(doc.directions, 'directions', MAX.directions);
    if (!ways.length) err('a wayfinding sign needs "directions": [{ "arrow": "left", "label": "Toilets", "icon": "toilets" }]');
    ways.forEach((w, i) => {
      const at = `directions[${i}]`;
      if (!isObj(w)) return err(`"${at}" must be an object with "arrow" and "label"`);
      known(w, at, ['arrow', 'label', 'icon', 'note']);
      if (w.arrow === undefined) err(`"${at}.arrow" is required; use one of: ${ARROW_IDS.join(', ')}`);
      else oneOf(w.arrow, `${at}.arrow`, ARROW_IDS);
      text(w.label, `${at}.label`, 40, { required: true });
      text(w.note, `${at}.note`, 50);
      oneOf(w.icon, `${at}.icon`, ICONS);
    });
  }

  // Items: prices, people, features.
  const items = list(doc.items, 'items', MAX.items);
  items.forEach((it, i) => {
    const at = `items[${i}]`;
    if (!isObj(it)) return err(`"${at}" must be an object with a "name"`);
    known(it, at, ['name', 'price', 'note', 'icon']);
    text(it.name, `${at}.name`, 60, { required: true });
    text(it.note, `${at}.note`, 80);
    oneOf(it.icon, `${at}.icon`, ICONS);
    if (it.price !== undefined) {
      const ok = (typeof it.price === 'number' && it.price >= 0 && Number.isFinite(it.price)) || (typeof it.price === 'string' && it.price.trim() && charCount(it.price) <= 16);
      if (!ok) err(`"${at}.price" must be a number such as 4.5, or short text such as "from 12" (16 characters at most)`);
    }
  });
  if (kind === 'prices' && !items.some((it) => isObj(it) && it.price !== undefined)) err('a prices sign needs "items" with prices: [{ "name": "Haircut", "price": 18 }]');
  if (kind === 'access' && !items.length) err('an access sign needs "items": [{ "icon": "accessible", "name": "Step-free entrance" }]');
  if ((kind === 'notice' || kind === 'aframe') && !isText(doc.body) && !items.length) err(`a ${kind} sign needs a "body" or "items"`);
  if (items.some((it) => isObj(it) && typeof it.price === 'number') && !doc.currency) err('"currency" is required when prices are numbers, for example "EUR"');

  // Wi-Fi.
  if (kind === 'wifi') {
    const w = doc.wifi;
    if (!isObj(w)) err('a wifi sign needs "wifi": { "network": "Guest", "password": "..." }');
    else {
      known(w, 'wifi', ['network', 'password', 'security', 'hidden']);
      text(w.network, 'wifi.network', 32, { required: true, caps: false });
      oneOf(w.security, 'wifi.security', ['WPA', 'WEP', 'nopass']);
      if ((w.security || 'WPA') !== 'nopass') text(w.password, 'wifi.password', 63, { required: true, caps: false });
      else if (w.password !== undefined) err('"wifi.password" must be left out when "wifi.security" is "nopass"');
      if (w.hidden !== undefined && typeof w.hidden !== 'boolean') err('"wifi.hidden" must be true or false');
      if (isText(w.network) && bytes(wifiPayload(w)) > QR_BYTES) err('the Wi-Fi name and password are too long for the QR code; shorten them');
    }
  }

  // QR code: always with words.
  if (doc.qr !== undefined) {
    if (!isObj(doc.qr)) err('"qr" must be an object: { "data": "https://example.com", "label": "Scan for the menu" }');
    else {
      known(doc.qr, 'qr', ['data', 'label']);
      text(doc.qr.data, 'qr.data', 0, { required: true, caps: false });
      text(doc.qr.label, 'qr.label', 40, { required: true });
      if (isText(doc.qr.data) && bytes(doc.qr.data) > QR_BYTES) err(`"qr.data" is ${bytes(doc.qr.data)} bytes; a QR code here holds ${QR_BYTES} at most`);
    }
  }

  // Badges: a pictogram plus words, at the foot.
  list(doc.badges, 'badges', MAX.badges).forEach((b, i) => {
    const at = `badges[${i}]`;
    if (!isObj(b)) return err(`"${at}" must be an object: { "icon": "card", "text": "Cards welcome" }`);
    known(b, at, ['icon', 'text']);
    if (b.icon === undefined) err(`"${at}.icon" is required; use one of: ${ICONS.join(', ')}`);
    else oneOf(b.icon, `${at}.icon`, ICONS);
    text(b.text, `${at}.text`, 30, { required: true });
  });

  if (kind === 'wayfinding' && doc.distance !== undefined && doc.distance < 2) {
    warnings.push(`a wayfinding sign read from ${doc.distance} m is unusual; people usually read them from 4 to 10 m`);
  }
  return { errors, warnings };
}
