// Render a sign document to one self-contained HTML file.
// The output is print-ready: @page matches the sheet, every text level has a
// minimum size worked out from the viewing distance (readability.mjs), and a
// small inline script shrinks the text towards that minimum, never below it,
// until the sign fits. data-fit="ok" or "overflow" on <html> reports the result.

import { esc, langDir, notesToHtml, textDir } from './text.mjs';
import { sheet as makeSheet, DEFAULT_PAPER } from './papers.mjs';
import { requirements, DEFAULT_DISTANCE, DEFAULT_RULE } from './readability.mjs';
import { groupWeek, formatHolidays, formatTime, formatDate } from './hours.mjs';
import { labelsFor } from './i18n.mjs';
import { icon, arrow } from './icons.mjs';
import { qrSvg } from './qr.mjs';
import { wifiPayload } from './validate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME, themeCss } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d6d7d2;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
ul,ol{list-style:none}
.sign{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;overflow-wrap:break-word;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18);
  --scale:1;
  --u:calc(var(--u0) * min(1, max(.6, var(--scale))));
  --fs-title:max(var(--title-min),calc(var(--title-start) * var(--scale)));
  --fs-main:max(var(--main-min),calc(var(--main-start) * var(--scale)));
  --fs-small:max(var(--small-min),calc(var(--small-start) * var(--scale)))}
.sign.is-mirror{transform:scaleX(-1)}
.sign.is-rtl .s-frame *{font-style:normal}
.s-frame{position:relative;height:100%;display:flex;flex-direction:column;overflow:hidden}
.s-frame>*{flex:none;position:relative}
.s-main{flex:1 0 auto;display:flex;flex-direction:column;gap:calc(var(--u) * 3.2)}
.t-title{font-size:var(--fs-title)}
.t-main{font-size:var(--fs-main)}
.t-small{font-size:var(--fs-small)}
.pic{display:block;flex:none;width:1.25em;height:1.25em}
.s-head{display:flex;flex-direction:column}
.s-headline{display:flex;align-items:center;gap:.3em;font-size:var(--fs-title)}
.s-headline .pic{width:1.05em;height:1.05em}
.kind-room .s-head{display:grid;grid-template-columns:auto 1fr;column-gap:calc(var(--u) * 5);align-items:end}
.kind-room .s-head>*{grid-column:2}
.kind-room .s-head>.s-code{grid-column:1;grid-row:1 / span 3;align-self:center}
.s-body{display:flex;flex-direction:column;gap:.5em}
.s-bullets li{position:relative;padding-inline-start:.9em}
.s-bullets li::before{content:"";position:absolute;inset-inline-start:.1em;top:.5em;width:.32em;height:.32em;border-radius:50%;background:currentColor}
.s-hours{display:flex;flex-direction:column;gap:calc(var(--u) * 2.5)}
.s-table{display:flex;flex-direction:column}
.s-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;column-gap:1em}
.s-row dd{display:flex;flex-direction:column;align-items:flex-end;margin-inline-start:auto;text-align:end}
.s-row dt{display:flex;flex-direction:column}
.s-time,.s-price,.s-back-time{white-space:nowrap;font-variant-numeric:tabular-nums}
.s-back{display:flex;flex-direction:column}
.s-ways{display:flex;flex-direction:column}
.s-way{display:flex;align-items:center;gap:.45em;direction:ltr;font-size:var(--fs-main)}
.s-way .pic{width:1.25em;height:1.25em}
.s-way.is-end{flex-direction:row-reverse}
.s-way-text{flex:1;display:flex;flex-direction:column;text-align:left;min-width:0}
.s-way.is-end .s-way-text{text-align:right}
.s-items{display:flex;flex-direction:column}
.s-item{display:flex;align-items:baseline;gap:.5em;font-size:var(--fs-main)}
.s-item.pic-pair{align-items:center}
.s-item .pic{width:1.35em;height:1.35em}
.s-item-text{flex:1;display:flex;flex-direction:column;min-width:0}
.s-wifi{display:flex;flex-direction:column;align-items:flex-start;gap:calc(var(--u) * 5)}
.s-creds{align-self:stretch;display:flex;flex-direction:column;gap:.6em}
.s-cred dd{font-variant-numeric:slashed-zero;overflow-wrap:anywhere}
.s-qr{display:flex;flex-direction:column;align-items:center;gap:.35em;text-align:center}
.s-qr-code{width:calc(var(--u) * 20)}
.s-qr-main .s-qr-code{width:calc(var(--u) * 34)}
.s-qr-code svg{display:block;width:100%;height:auto}
.s-foot{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:calc(var(--u) * 3)}
.s-foot-text{flex:1 1 10em;display:flex;flex-direction:column;gap:.6em}
.s-badges{display:flex;flex-wrap:wrap;gap:.4em 1.2em}
.s-badge{display:flex;align-items:center;gap:.35em;font-size:var(--fs-small)}
.s-badge .pic{width:1.5em;height:1.5em}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .sign{zoom:var(--zoom)}
.preview>figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview>figcaption span{color:#4d5157;font-weight:400}
@media screen{
  .sign.is-overflow{outline:6px solid #c8102e;outline-offset:6px}
  .sign.is-overflow::after{content:"Too much text for this size at this viewing distance. Use a bigger size, a shorter distance, or fewer words.";position:absolute;inset:auto 0 0 0;padding:12px 16px;background:#c8102e;color:#fff;font:600 15px/1.35 system-ui,sans-serif;direction:ltr;text-align:left}
}
@media print{
  html,body{width:var(--page-w);height:var(--page-h)}
  body{background:none;padding:0;display:block;min-height:0}
  .sign{box-shadow:none}
}`;

// Start each sign at 1.4 times its base size, so short signs get big letters,
// then shrink in small steps until it fits. Sizes never drop below the
// readable minimum (CSS max()), so a sign that still overflows is flagged
// instead of printed too small. Runs after web fonts load and before printing.
const FIT_SCRIPT = `(function(){function over(f){if(f.scrollHeight>f.clientHeight+1)return true;var cs=getComputedStyle(f),b=f.getBoundingClientRect(),k=b.width/f.offsetWidth,e=Math.max(2,b.width*0.012),l=b.left+parseFloat(cs.paddingLeft)*k-e,r=b.right-parseFloat(cs.paddingRight)*k+e;var t=f.querySelectorAll('.t-title,.t-main,.t-small');for(var i=0;i<t.length;i++){var x=t[i].getBoundingClientRect();if(x.width&&(x.left<l||x.right>r))return true;}return false}function fit(){var bad=0;document.querySelectorAll('.sign').forEach(function(s){var f=s.querySelector('.s-frame');var k=1.4;s.style.setProperty('--scale','1.4');while(over(f)&&k>0.3){k=Math.round((k-0.03)*100)/100;s.style.setProperty('--scale',String(k));}s.setAttribute('data-scale',String(k));if(over(f)){bad++;s.classList.add('is-overflow');}else s.classList.remove('is-overflow');});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

const TITLE_STEP = 1.3;
const RTL_TEXT =/[\p{Script=Arabic}\p{Script=Hebrew}]/u;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

/** Work out every setting for one render: theme, sheet, distance and the sizes they imply. */
export function resolve(doc, opts = {}) {
  const theme = pickTheme(opts.theme || doc.theme || DEFAULT_THEME);
  const orientation = opts.orientation || doc.orientation || (doc.kind === 'wayfinding' ? 'landscape' : 'portrait');
  const sheet = makeSheet(opts.size || doc.size || DEFAULT_PAPER, orientation);
  const distance = opts.distance ?? doc.distance ?? DEFAULT_DISTANCE[doc.kind] ?? 2;
  const rule = opts.rule || doc.rule || DEFAULT_RULE;
  const req = requirements(distance, rule);
  const mirror = opts.mirror ?? doc.mirror ?? false;
  return { theme, sheet, distance, rule, req, mirror };
}

const mm = (n) => `${Math.round(n * 100) / 100}mm`;

function fontLink(themes, arabic) {
  const families = [...new Set(themes.flatMap((t) => [...(t.fonts || []), ...(arabic && t.arabicFont ? [t.arabicFont] : [])]))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Format a price: numbers in the locale's currency format, text as written. */
function price(value, doc) {
  if (typeof value === 'string') return value;
  const whole = Number.isInteger(value);
  try {
    return new Intl.NumberFormat(doc.lang || 'en', { style: 'currency', currency: doc.currency, minimumFractionDigits: whole ? 0 : 2 }).format(value);
  } catch {
    return `${value} ${doc.currency}`;
  }
}

const qrBlock = (data, label, cls = '') =>
  `<figure class="s-qr${cls}"><div class="s-qr-code">${qrSvg(data, { dark: '#111111', light: '#ffffff' })}</div><figcaption class="s-qr-label t-small" dir="auto">${esc(label)}</figcaption></figure>`;

function hoursHtml(doc, L) {
  const h = doc.hours;
  const lang = doc.lang || 'en';
  const groups = groupWeek(h, { lang, clock: doc.clock, dayStyle: h.dayStyle, closedLabel: L.closed });
  const row = (label, times, closed, extra = '') =>
    `<div class="s-row${closed ? ' is-closed' : ''}"><dt><span class="s-day t-main" dir="auto">${esc(label)}</span>${extra}</dt><dd>${times.map((t) => `<span class="s-time t-main" dir="${closed ? 'auto' : 'ltr'}">${esc(t)}</span>`).join('')}</dd></div>`;
  // Time ranges always read left to right, also on right-to-left signs: "10:00 – 13:00".
  let out = `<dl class="s-table">${groups.map((g) => row(g.label, g.times, g.closed)).join('')}</dl>`;
  if (h.holidays?.length) {
    const hol = formatHolidays(h.holidays, { lang, clock: doc.clock, closedLabel: L.closed });
    out += `<div class="s-special"><h2 class="s-label t-small" dir="auto">${esc(L.holidays)}</h2><dl class="s-table">${hol
      .map((x) => row(x.label, x.times, x.closed, x.name ? `<span class="s-hname t-small" dir="auto">${esc(x.name)}</span>` : ''))
      .join('')}</dl></div>`;
  }
  if (h.note) out += `<p class="s-note t-small" dir="auto">${esc(h.note)}</p>`;
  return `<div class="s-hours">${out}</div>`;
}

function backHtml(doc, L) {
  if (!doc.back) return '';
  const lang = doc.lang || 'en';
  const [hh, mmn] = doc.back.time.split(':').map(Number);
  const time = formatTime(hh * 60 + mmn, lang, doc.clock);
  const date = doc.back.date ? `<span class="s-back-date t-main" dir="auto">${esc(formatDate(doc.back.date, lang, true))}</span>` : '';
  return `<p class="s-back"><span class="s-back-label t-main" dir="auto">${esc(L.backAt)}</span><span class="s-back-time t-title" dir="ltr">${esc(time)}</span>${date}</p>`;
}

const END = new Set(['right', 'up-right', 'down-right']);

/** Arrows that point right sit at the right-hand end of their row, the others at the left. */
function waysHtml(doc) {
  return `<ul class="s-ways">${doc.directions
    .map(
      (w) =>
        `<li class="s-way pic-pair${END.has(w.arrow) ? ' is-end' : ''}" data-arrow="${esc(w.arrow)}">${arrow(w.arrow)}${w.icon ? icon(w.icon, 's-way-icon') : ''}<span class="s-way-text"><span class="s-way-label pic-word t-main" dir="auto">${esc(w.label)}</span>${
          w.note ? `<span class="s-way-note t-small" dir="auto">${esc(w.note)}</span>` : ''
        }</span></li>`,
    )
    .join('')}</ul>`;
}

function itemsHtml(doc) {
  if (!doc.items?.length) return '';
  const hasPrices = doc.items.some((it) => it.price !== undefined);
  return `<ul class="s-items${hasPrices ? ' has-prices' : ''}">${doc.items
    .map((it) => {
      const pic = it.icon ? icon(it.icon, 's-item-icon') : '';
      return `<li class="s-item${pic ? ' pic-pair' : ''}">${pic}<span class="s-item-text"><span class="s-item-name t-main${pic ? ' pic-word' : ''}" dir="auto">${esc(it.name)}</span>${
        it.note ? `<span class="s-item-note t-small" dir="auto">${esc(it.note)}</span>` : ''
      }</span>${it.price !== undefined ? `<span class="s-price t-main" dir="auto">${esc(price(it.price, doc))}</span>` : ''}</li>`;
    })
    .join('')}</ul>`;
}

function wifiHtml(doc, L) {
  const w = doc.wifi;
  const open = w.security === 'nopass';
  const cred = (label, value, cls) => `<div class="s-cred ${cls}"><dt class="s-label t-small" dir="auto">${esc(label)}</dt><dd class="s-cred-val t-main" dir="auto">${esc(value)}</dd></div>`;
  return `<div class="s-wifi"><dl class="s-creds">${cred(L.network, w.network, 's-network')}${open ? cred(L.password, L.open, 's-password') : cred(L.password, w.password, 's-password')}</dl>${qrBlock(wifiPayload(w), L.scan, ' s-qr-main')}</div>`;
}

const bodyHtml = (doc) => (doc.body ? `<div class="s-body">${notesToHtml(doc.body, 't-main')}</div>` : '');

/** The kind-specific middle of the sign. */
function mainHtml(doc, L) {
  switch (doc.kind) {
    case 'hours':
      return hoursHtml(doc, L) + bodyHtml(doc);
    case 'closed':
      return backHtml(doc, L) + bodyHtml(doc);
    case 'wayfinding':
      return waysHtml(doc) + bodyHtml(doc);
    case 'wifi':
      return wifiHtml(doc, L) + bodyHtml(doc);
    case 'notice':
      return bodyHtml(doc) + itemsHtml(doc);
    default:
      return itemsHtml(doc) + bodyHtml(doc);
  }
}

const HERO_ICON = { wifi: 'wifi', access: 'accessible' };

/** One sign. Every user string is escaped here or in notesToHtml. */
function signHtml(doc, r) {
  const { theme, sheet, req } = r;
  const L = labelsFor(doc.lang || 'en', doc.labels);
  const short = Math.min(sheet.w, sheet.h);
  const u = short / 100;
  const s = theme.sizes;
  const vars = {
    '--w': mm(sheet.w),
    '--h': mm(sheet.h),
    '--u0': mm(u),
    // The title stays a step above the main text, even at the minimum size.
    '--title-min': mm(Math.max(req.main / theme.cap.title, (req.main / theme.cap.main) * TITLE_STEP)),
    '--main-min': mm(req.main / theme.cap.main),
    '--small-min': mm(req.small / theme.cap.small),
    '--title-start': mm(short * s.title),
    '--main-start': mm(short * s.main),
    '--small-start': mm(short * s.small),
  };
  const style = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
  const heroIcon = doc.icon || HERO_ICON[doc.kind];
  const title = `<h1 class="s-title t-title${heroIcon ? ' pic-word' : ''}" dir="auto">${esc(doc.title)}</h1>`;
  const head = [
    doc.business ? `<p class="s-business t-small" dir="auto">${esc(doc.business)}</p>` : '',
    doc.code ? `<p class="s-code t-title" dir="auto">${esc(doc.code)}</p>` : '',
    heroIcon ? `<div class="s-headline pic-pair">${icon(heroIcon, 'pic-hero')}${title}</div>` : title,
    doc.subtitle ? `<p class="s-sub t-main" dir="auto">${esc(doc.subtitle)}</p>` : '',
  ].join('');
  const badges = doc.badges?.length
    ? `<ul class="s-badges">${doc.badges.map((b) => `<li class="s-badge pic-pair">${icon(b.icon)}<span class="pic-word t-small" dir="auto">${esc(b.text)}</span></li>`).join('')}</ul>`
    : '';
  const footText = doc.footer ? `<p class="s-footer t-small" dir="auto">${esc(doc.footer)}</p>` : '';
  const qr = doc.qr ? qrBlock(doc.qr.data, doc.qr.label) : '';
  const foot = badges || footText || qr ? `<footer class="s-foot">${badges || footText ? `<div class="s-foot-text">${badges}${footText}</div>` : ''}${qr}</footer>` : '';
  const rtl = langDir(doc.lang) === 'rtl' || textDir(doc.title) === 'rtl';
  const cls = `sign theme-${theme.id} kind-${esc(doc.kind)}${r.mirror ? ' is-mirror' : ''}${rtl ? ' is-rtl' : ''}`;
  return `<article class="${cls}" style="${style}" data-cap-main="${req.main}" data-cap-small="${req.small}" data-distance="${r.distance}" data-rule="${esc(r.rule)}" data-sheet="${esc(sheet.label)}">
<div class="s-frame">
<header class="s-head">${head}</header>
<div class="s-main">${mainHtml(doc, L)}</div>
${foot}
</div>
</article>`;
}

const hasRtl = (doc) => RTL_TEXT.test(JSON.stringify(doc)) || langDir(doc.lang) === 'rtl';

function page({ doc, themes, sheet, body, webfonts }) {
  const lang = doc.lang || 'en';
  const dir = langDir(lang) === 'rtl' || textDir(doc.title) === 'rtl' ? 'rtl' : 'ltr';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${dir}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes, hasRtl(doc)) : ''}
<style>
@page{size:${sheet.w}mm ${sheet.h}mm;margin:0}
:root{--page-w:${sheet.w}mm;--page-h:${sheet.h}mm}
${BASE_CSS}
${themes.map(themeCss).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready sign. Options override the document: theme, size, orientation, distance, rule, mirror. */
export function renderSign(doc, opts = {}) {
  const r = resolve(doc, opts);
  return page({ doc, themes: [r.theme], sheet: r.sheet, body: signHtml(doc, r), webfonts: opts.webfonts ?? true });
}

/** Three themes that suit each kind, for the pick step. */
export const PREVIEW_PICKS = {
  hours: ['chalk', 'boutique', 'municipal'],
  closed: ['punk', 'chalk', 'clinic'],
  wayfinding: ['municipal', 'clinic', 'punk'],
  room: ['clinic', 'municipal', 'boutique'],
  notice: ['municipal', 'clinic', 'punk'],
  prices: ['chalk', 'punk', 'boutique'],
  wifi: ['boutique', 'chalk', 'clinic'],
  aframe: ['chalk', 'punk', 'boutique'],
  access: ['clinic', 'municipal', 'boutique'],
};

/** Render the same sign in several themes side by side, scaled down, for the user to pick one. */
export function renderPreview(doc, opts = {}) {
  const ids = opts.themes || PREVIEW_PICKS[doc.kind] || THEME_IDS.slice(0, 3);
  const list = ids.map(pickTheme);
  let first = null;
  const body = list
    .map((t) => {
      const r = resolve(doc, { ...opts, theme: t.id });
      first ||= r;
      const zoom = Math.min(1, 380 / ((r.sheet.w / 25.4) * 96)).toFixed(4);
      return `<figure class="preview" style="--zoom:${zoom}">${signHtml(doc, r)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
    })
    .join('\n');
  return page({ doc, themes: list, sheet: first.sheet, body, webfonts: opts.webfonts ?? true });
}

