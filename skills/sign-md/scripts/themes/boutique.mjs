// Boutique: a gilded shopfront card. Gloock display serif over Newsreader,
// ivory on near-black, a double gold keyline, small capitals spaced wide,
// a centred composition with a gilt dot between two rules.

export default {
  id: 'boutique',
  label: 'Boutique serif',
  mood: 'Gilded shopfront: display serif, ivory on black, double gold keyline, centred.',
  fonts: ['Gloock', 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400'],
  arabicFont: 'Noto+Naskh+Arabic:wght@400;600;700',
  cap: { title: 0.74, main: 0.67, small: 0.67 }, // Gloock 0.750, Newsreader 0.676
  sizes: { title: 0.12, main: 0.062, small: 0.033 },
  palette: { bg: '#15120f', fg: '#f3ede2', muted: '#c9bfae', accent: '#d6b472', line: '#5a4d38', panel: '#f3ede2', onpanel: '#15120f' },
  wayfinding: {},
  pairs: [['fg', 'bg'], ['muted', 'bg'], ['accent', 'bg'], ['onpanel', 'panel']],
  css: `
.theme-boutique{background-color:var(--c-bg);color:var(--c-fg);font-family:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic",serif;font-variant-numeric:lining-nums}
.theme-boutique .s-frame{padding:calc(var(--u) * 11) calc(var(--u) * 10.5) calc(var(--u) * 9)}
.theme-boutique .s-frame::before{content:"";position:absolute;inset:calc(var(--u) * 3);border:calc(var(--u) * .3) solid var(--c-accent);pointer-events:none}
.theme-boutique .s-frame::after{content:"";position:absolute;inset:calc(var(--u) * 4.2);border:calc(var(--u) * .12) solid var(--c-accent);pointer-events:none}
.theme-boutique .s-head{align-items:center;text-align:center;gap:calc(var(--u) * 1.6);margin-bottom:calc(var(--u) * 5)}
.theme-boutique .s-head::after{content:"";display:block;width:calc(var(--u) * 26);height:calc(var(--u) * 2.4);margin-top:calc(var(--u) * 2);background:linear-gradient(var(--c-accent),var(--c-accent)) left center/42% calc(var(--u) * .22) no-repeat,linear-gradient(var(--c-accent),var(--c-accent)) right center/42% calc(var(--u) * .22) no-repeat,radial-gradient(circle,var(--c-accent) 0 42%,transparent 48%) center/calc(var(--u) * 2.2) calc(var(--u) * 2.2) no-repeat}
.theme-boutique .s-business{color:var(--c-accent);text-transform:uppercase;letter-spacing:.32em;font-weight:600;padding-inline-start:.32em}
.theme-boutique .s-headline{justify-content:center}
.theme-boutique .s-title{font-family:"Gloock","Bodoni 72",Didot,Georgia,"Noto Naskh Arabic",serif;font-weight:400;line-height:1.04;letter-spacing:.005em}
.theme-boutique .s-sub{font-style:italic;color:var(--c-muted);line-height:1.15}
.theme-boutique .s-code{font-family:"Gloock",Georgia,serif;color:var(--c-accent);font-size:calc(var(--fs-title) * 1.5);line-height:1}
.theme-boutique .pic-hero{color:var(--c-accent)}
.theme-boutique .s-row{padding:.3em 0;border-bottom:calc(var(--u) * .14) solid var(--c-line)}
.theme-boutique .s-row:last-child{border-bottom:0}
.theme-boutique .s-day{font-style:italic;line-height:1.1}
.theme-boutique .s-time{line-height:1.15;font-variant-numeric:lining-nums tabular-nums}
.theme-boutique .is-closed .s-time{color:var(--c-accent);font-style:italic}
.theme-boutique .s-special{padding-top:calc(var(--u) * 2)}
.theme-boutique .s-label,.theme-boutique .s-cred dt{color:var(--c-accent);text-transform:uppercase;letter-spacing:.28em;font-weight:600;text-align:center;margin-bottom:.4em}
.theme-boutique .s-hname,.theme-boutique .s-note,.theme-boutique .s-item-note,.theme-boutique .s-way-note,.theme-boutique .s-back-date{color:var(--c-muted);font-style:italic}
.theme-boutique .s-note,.theme-boutique .s-body{text-align:center}
.theme-boutique .s-body{line-height:1.25}
.theme-boutique .s-bullets li{padding-inline-start:0}
.theme-boutique .s-bullets li::before{display:none}
.theme-boutique .s-way{padding:.3em 0;border-bottom:calc(var(--u) * .14) solid var(--c-line)}
.theme-boutique .s-way:last-child{border-bottom:0}
.theme-boutique .pic-arrow,.theme-boutique .s-way-icon,.theme-boutique .s-item-icon{color:var(--c-accent)}
.theme-boutique .s-way-label{font-family:"Gloock",Georgia,serif;line-height:1.05}
.theme-boutique .s-item{padding:.3em 0;border-bottom:calc(var(--u) * .14) solid var(--c-line)}
.theme-boutique .s-item:last-child{border-bottom:0}
.theme-boutique .s-item-name{line-height:1.12}
.theme-boutique .s-price{font-family:"Gloock",Georgia,serif;color:var(--c-accent)}
.theme-boutique .s-back{align-items:center;text-align:center}
.theme-boutique .s-back-label{font-style:italic}
.theme-boutique .s-back-time{font-family:"Gloock",Georgia,serif;color:var(--c-accent);font-size:calc(var(--fs-title) * 2);line-height:1.05}
.theme-boutique .s-wifi{align-items:center}
.theme-boutique .s-creds{text-align:center}
.theme-boutique .s-cred dt{margin-bottom:.15em}
.theme-boutique .s-cred-val{font-family:"Gloock",Georgia,"Noto Naskh Arabic",serif;line-height:1.1}
.theme-boutique .s-qr-code{background-color:#ffffff;padding:calc(var(--u) * .8);outline:calc(var(--u) * .3) solid var(--c-accent);outline-offset:calc(var(--u) * 1)}
.theme-boutique .s-qr{gap:calc(var(--u) * 2.4)}
.theme-boutique .s-qr-label{font-style:italic}
.theme-boutique .s-foot{margin-top:calc(var(--u) * 3);justify-content:center;text-align:center}
.theme-boutique .s-foot-text{align-items:center}
.theme-boutique .s-badges{justify-content:center}
.theme-boutique .s-badge .pic{color:var(--c-accent)}
.theme-boutique .s-footer{color:var(--c-muted);font-style:italic}
`,
};
