// Clinic: calm, clean and very legible. Atkinson Hyperlegible (made by the
// Braille Institute for low-vision readers), a deep teal header band with a
// rounded corner, soft mint rows, pictograms in teal discs.

export default {
  id: 'clinic',
  label: 'Clinic clean',
  mood: 'Healthcare calm: hyperlegible type, teal header band, soft mint rows, round icon discs.',
  fonts: ['Atkinson+Hyperlegible:wght@400;700'],
  arabicFont: 'Noto+Kufi+Arabic:wght@400;700',
  cap: { title: 0.665, main: 0.665, small: 0.665 }, // Atkinson Hyperlegible 0.668
  sizes: { title: 0.112, main: 0.06, small: 0.034 },
  palette: { bg: '#ffffff', fg: '#0c2a33', muted: '#3a5660', accent: '#0a5f66', panel: '#0a5f66', onpanel: '#ffffff', soft: '#e5f3f0', line: '#c5e1dc' },
  wayfinding: { muted: '#2b4650', accent: '#08484e', panel: '#08484e' },
  pairs: [['fg', 'bg'], ['muted', 'bg'], ['accent', 'bg'], ['onpanel', 'panel'], ['fg', 'soft'], ['muted', 'soft'], ['accent', 'soft'], ['panel', 'bg']],
  css: `
.theme-clinic{background-color:var(--c-bg);color:var(--c-fg);font-family:"Atkinson Hyperlegible",Verdana,"Noto Kufi Arabic",sans-serif}
.theme-clinic .s-frame{padding:0 calc(var(--u) * 7) calc(var(--u) * 6.5)}
.theme-clinic .s-head{background-color:var(--c-panel);color:var(--c-onpanel);margin:0 calc(var(--u) * -7) calc(var(--u) * 5.5);padding:calc(var(--u) * 7.5) calc(var(--u) * 7) calc(var(--u) * 5.5);gap:calc(var(--u) * 1.4);border-end-end-radius:calc(var(--u) * 12)}
.theme-clinic .s-business{font-weight:700;letter-spacing:.02em}
.theme-clinic .s-title{font-weight:700;line-height:1.04;letter-spacing:-.01em}
.theme-clinic .s-sub{line-height:1.15}
.theme-clinic .s-code{align-self:flex-start;background-color:var(--c-bg);color:var(--c-panel);font-weight:700;font-size:calc(var(--fs-title) * 1.25);line-height:1;padding:.12em .3em .06em;border-radius:.16em}
.theme-clinic .pic-hero{background-color:var(--c-bg);color:var(--c-panel);border-radius:50%;padding:.14em}
.theme-clinic .s-table{gap:calc(var(--u) * .8)}
.theme-clinic .s-row{padding:.28em .5em .22em;border-radius:.3em;background-color:var(--c-soft)}
.theme-clinic .s-day{font-weight:700;line-height:1.12}
.theme-clinic .s-time{line-height:1.18}
.theme-clinic .is-closed{background-color:var(--c-bg);box-shadow:inset 0 0 0 calc(var(--u) * .35) var(--c-line)}
.theme-clinic .is-closed .s-time{color:var(--c-muted);font-weight:700}
.theme-clinic .s-label,.theme-clinic .s-cred dt{color:var(--c-accent);font-weight:700;letter-spacing:.02em;margin-bottom:.3em}
.theme-clinic .s-hname,.theme-clinic .s-note,.theme-clinic .s-item-note,.theme-clinic .s-way-note,.theme-clinic .s-back-date,.theme-clinic .s-footer{color:var(--c-muted)}
.theme-clinic .s-body{line-height:1.3}
.theme-clinic .s-ways{gap:calc(var(--u) * 1.4)}
.theme-clinic .s-way{background-color:var(--c-soft);border-radius:.3em;padding:.24em .3em}
.theme-clinic .pic-arrow{background-color:var(--c-panel);color:var(--c-onpanel);border-radius:50%;padding:.2em}
.theme-clinic .s-way-icon{color:var(--c-accent)}
.theme-clinic .s-way-label{font-weight:700;line-height:1.08}
.theme-clinic .s-items{gap:calc(var(--u) * 1)}
.theme-clinic .s-item{padding:.24em .4em;border-radius:.3em;background-color:var(--c-soft)}
.theme-clinic .s-item-icon{background-color:var(--c-panel);color:var(--c-onpanel);border-radius:50%;padding:.18em}
.theme-clinic .s-item-name{font-weight:700;line-height:1.15}
.theme-clinic .s-price{font-weight:700;color:var(--c-accent)}
.theme-clinic .s-back-label{font-weight:700;color:var(--c-accent)}
.theme-clinic .s-back-time{font-weight:700;font-size:calc(var(--fs-title) * 1.9);line-height:1.02;color:var(--c-fg)}
.theme-clinic .s-creds{background-color:var(--c-soft);border-radius:calc(var(--u) * 3);padding:calc(var(--u) * 4)}
.theme-clinic .s-cred-val{font-weight:700;line-height:1.1}
.theme-clinic .s-qr-code{padding:calc(var(--u) * 1);border:calc(var(--u) * .5) solid var(--c-line);border-radius:calc(var(--u) * 2.4);background-color:#ffffff}
.theme-clinic .s-qr-label{color:var(--c-accent);font-weight:700}
.theme-clinic .s-foot{margin-top:calc(var(--u) * 3.5);padding-top:calc(var(--u) * 3);border-top:calc(var(--u) * .4) solid var(--c-line)}
.theme-clinic .s-badge{font-weight:700}
.theme-clinic .s-badge .pic{background-color:var(--c-panel);color:var(--c-onpanel);border-radius:50%;padding:.2em}
`,
};
