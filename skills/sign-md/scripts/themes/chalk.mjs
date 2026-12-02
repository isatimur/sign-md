// Chalk: a café blackboard in a wooden frame. Caveat Brush for the
// signwriter's headline, Patrick Hand for the rest, chalk white with yellow
// and pink, a wavy underline and dashed chalk rules.

export default {
  id: 'chalk',
  label: 'Café chalkboard',
  mood: 'Blackboard in a wooden frame: brush headline, hand lettering, chalk yellow and pink.',
  fonts: ['Caveat+Brush', 'Patrick+Hand'],
  arabicFont: 'Noto+Kufi+Arabic:wght@400;600',
  cap: { title: 0.655, main: 0.655, small: 0.655 }, // Caveat Brush 0.661, Patrick Hand 0.662
  sizes: { title: 0.14, main: 0.07, small: 0.04 },
  palette: { bg: '#1d2925', fg: '#f6f3ea', muted: '#cfdad4', accent: '#f7da6e', pink: '#f9b8c9', line: '#6b7d76', wood: '#7a4f2c', panel: '#f6f3ea', onpanel: '#1d2925' },
  wayfinding: {},
  pairs: [['fg', 'bg'], ['muted', 'bg'], ['accent', 'bg'], ['pink', 'bg'], ['onpanel', 'panel']],
  css: `
.theme-chalk{background-color:var(--c-bg);color:var(--c-fg);font-family:"Patrick Hand","Comic Neue","Noto Kufi Arabic",cursive;
  background-image:radial-gradient(ellipse 55% 30% at 22% 18%,rgba(255,255,255,.06),transparent 70%),radial-gradient(ellipse 45% 28% at 80% 62%,rgba(255,255,255,.045),transparent 70%),radial-gradient(ellipse 60% 22% at 45% 96%,rgba(255,255,255,.05),transparent 70%)}
.theme-chalk .s-frame{padding:calc(var(--u) * 9) calc(var(--u) * 9.5) calc(var(--u) * 7.5)}
.theme-chalk .s-frame::before{content:"";position:absolute;inset:0;border:calc(var(--u) * 3.2) solid var(--c-wood);border-image:linear-gradient(135deg,#8d5d35,#6a4223 22%,#9b6b3f 48%,#5d391d 74%,#87582f) 1;box-shadow:inset 0 0 0 calc(var(--u) * .6) rgba(0,0,0,.35);pointer-events:none}
.theme-chalk .s-head{align-items:center;text-align:center;gap:calc(var(--u) * 1.2);margin-bottom:calc(var(--u) * 5)}
.theme-chalk .s-business{color:var(--c-accent);letter-spacing:.05em}
.theme-chalk .s-headline{justify-content:center}
.theme-chalk .s-title{font-family:"Caveat Brush","Patrick Hand",cursive,"Noto Kufi Arabic";font-weight:400;line-height:1.02;text-decoration:underline wavy var(--c-accent);text-decoration-thickness:calc(var(--u) * .5);text-underline-offset:.16em;text-decoration-skip-ink:none}
.theme-chalk .s-sub{color:var(--c-muted)}
.theme-chalk .s-code{font-family:"Caveat Brush",cursive;color:var(--c-accent);font-size:calc(var(--fs-title) * 1.4);line-height:1}
.theme-chalk .pic-hero{color:var(--c-accent)}
.theme-chalk .s-row{padding:.28em 0;border-bottom:calc(var(--u) * .35) dashed var(--c-line)}
.theme-chalk .s-row:last-child{border-bottom:0}
.theme-chalk .s-day{line-height:1.1}
.theme-chalk .s-time{color:var(--c-accent);line-height:1.12}
.theme-chalk .is-closed .s-time{color:var(--c-pink)}
.theme-chalk .s-special{padding-top:calc(var(--u) * 2.5)}
.theme-chalk .s-label,.theme-chalk .s-cred dt{font-family:"Caveat Brush",cursive;color:var(--c-pink);font-size:calc(var(--fs-small) * 1.25);margin-bottom:.1em}
.theme-chalk .s-hname,.theme-chalk .s-note,.theme-chalk .s-item-note,.theme-chalk .s-way-note,.theme-chalk .s-back-date{color:var(--c-muted)}
.theme-chalk .s-note{text-align:center}
.theme-chalk .s-body{text-align:center;line-height:1.2}
.theme-chalk .s-bullets li{padding-inline-start:0}
.theme-chalk .s-bullets li::before{display:none}
.theme-chalk .s-way{padding:.25em 0;border-bottom:calc(var(--u) * .35) dashed var(--c-line)}
.theme-chalk .s-way:last-child{border-bottom:0}
.theme-chalk .pic-arrow{color:var(--c-accent)}
.theme-chalk .s-item{padding:.22em 0;border-bottom:calc(var(--u) * .35) dashed var(--c-line)}
.theme-chalk .s-item:last-child{border-bottom:0}
.theme-chalk .s-item-icon{color:var(--c-accent)}
.theme-chalk .s-item-name{line-height:1.1}
.theme-chalk .s-price{font-family:"Caveat Brush",cursive;color:var(--c-pink);font-size:calc(var(--fs-main) * 1.12)}
.theme-chalk .s-back{align-items:center;text-align:center}
.theme-chalk .s-back-time{font-family:"Caveat Brush",cursive;color:var(--c-accent);font-size:calc(var(--fs-title) * 2.1);line-height:1}
.theme-chalk .s-cred-val{line-height:1.1}
.theme-chalk .s-wifi{align-items:center}
.theme-chalk .s-creds{text-align:center}
.theme-chalk .s-qr-code{background-color:#ffffff;padding:calc(var(--u) * .9);transform:rotate(-2deg);box-shadow:0 calc(var(--u) * .5) calc(var(--u) * 1.2) rgba(0,0,0,.4)}
.theme-chalk .s-qr-label{color:var(--c-accent)}
.theme-chalk .s-foot{margin-top:calc(var(--u) * 3);justify-content:center;text-align:center}
.theme-chalk .s-foot-text{align-items:center}
.theme-chalk .s-badges{justify-content:center}
.theme-chalk .s-badge .pic{color:var(--c-accent)}
.theme-chalk .s-footer{color:var(--c-muted)}
`,
};
