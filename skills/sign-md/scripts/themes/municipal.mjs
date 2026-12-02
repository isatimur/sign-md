// Municipal: an enamel wayfinding panel. Overpass (drawn from the US highway
// alphabet), white on deep green, signal-yellow arrows, white pictogram tiles,
// a rounded keyline like a pressed-steel sign.

export default {
  id: 'municipal',
  label: 'Municipal wayfinding',
  mood: 'Enamel street-sign panel: highway lettering, white on deep green, yellow arrows.',
  fonts: ['Overpass:wght@400;600;700;800'],
  arabicFont: 'Noto+Kufi+Arabic:wght@400;600;800',
  cap: { title: 0.695, main: 0.695, small: 0.695 }, // Overpass 0.700, measured in Chromium
  sizes: { title: 0.118, main: 0.064, small: 0.034 },
  palette: { bg: '#123d30', fg: '#ffffff', muted: '#d2e3da', accent: '#ffd23f', panel: '#ffffff', onpanel: '#123d30', line: '#4c7a6a' },
  wayfinding: {},
  pairs: [['fg', 'bg'], ['muted', 'bg'], ['accent', 'bg'], ['onpanel', 'panel']],
  css: `
.theme-municipal{background-color:var(--c-bg);color:var(--c-fg);font-family:"Overpass","Helvetica Neue",Arial,"Noto Kufi Arabic",sans-serif}
.theme-municipal .s-frame{padding:calc(var(--u) * 8) calc(var(--u) * 8.5) calc(var(--u) * 7)}
.theme-municipal .s-frame::before{content:"";position:absolute;inset:calc(var(--u) * 2.4);border:calc(var(--u) * .75) solid var(--c-fg);border-radius:calc(var(--u) * 3.4);pointer-events:none}
.theme-municipal .s-head{gap:calc(var(--u) * 1.8);padding-bottom:calc(var(--u) * 3.6);margin-bottom:calc(var(--u) * 4.2);border-bottom:calc(var(--u) * .75) solid var(--c-fg)}
.theme-municipal .s-business{align-self:flex-start;background-color:var(--c-panel);color:var(--c-onpanel);font-weight:800;letter-spacing:.09em;text-transform:uppercase;line-height:1;padding:.42em .62em .3em;border-radius:.22em}
.theme-municipal .s-title{font-weight:800;line-height:1;letter-spacing:-.018em}
.theme-municipal .s-sub{font-weight:600;color:var(--c-muted);line-height:1.15}
.theme-municipal .s-code{font-weight:800;color:var(--c-accent);font-size:calc(var(--fs-title) * 1.55);line-height:.92;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.theme-municipal .pic-hero{color:var(--c-accent)}
.theme-municipal .s-row{padding:.34em 0 .26em;border-bottom:calc(var(--u) * .3) solid var(--c-line)}
.theme-municipal .s-row:last-child{border-bottom:0}
.theme-municipal .s-day{font-weight:700;line-height:1.1}
.theme-municipal .s-time{font-weight:600;line-height:1.15}
.theme-municipal .is-closed .s-time{color:var(--c-accent);font-weight:800}
.theme-municipal .s-special{padding-top:calc(var(--u) * 2);border-top:calc(var(--u) * .75) solid var(--c-fg)}
.theme-municipal .s-label{font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--c-accent);margin-bottom:.2em}
.theme-municipal .s-hname{color:var(--c-muted);font-weight:600}
.theme-municipal .s-note{color:var(--c-muted)}
.theme-municipal .s-body{font-weight:600;line-height:1.22}
.theme-municipal .s-way{padding:.3em 0;border-bottom:calc(var(--u) * .45) solid var(--c-line)}
.theme-municipal .s-way:last-child{border-bottom:0}
.theme-municipal .pic-arrow{color:var(--c-accent);width:1.55em;height:1.55em}
.theme-municipal .s-way-icon{background-color:var(--c-panel);color:var(--c-onpanel);border-radius:.14em;padding:.13em}
.theme-municipal .s-way-label{font-weight:800;line-height:1.02;letter-spacing:-.01em}
.theme-municipal .s-way-note{color:var(--c-muted);font-weight:600;margin-top:.15em}
.theme-municipal .s-item{padding:.32em 0;border-bottom:calc(var(--u) * .3) solid var(--c-line)}
.theme-municipal .s-item:last-child{border-bottom:0}
.theme-municipal .s-item-icon{background-color:var(--c-panel);color:var(--c-onpanel);border-radius:.14em;padding:.12em}
.theme-municipal .s-item-name{font-weight:700;line-height:1.12}
.theme-municipal .s-item-note{color:var(--c-muted);font-weight:600}
.theme-municipal .s-price{font-weight:800;color:var(--c-accent)}
.theme-municipal .s-back-label{font-weight:700}
.theme-municipal .s-back-time{font-weight:800;color:var(--c-accent);font-size:calc(var(--fs-title) * 2);line-height:1;letter-spacing:-.03em}
.theme-municipal .s-back-date{font-weight:600;color:var(--c-muted)}
.theme-municipal .s-label,.theme-municipal .s-cred dt{font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--c-accent)}
.theme-municipal .s-cred-val{font-weight:700;line-height:1.1}
.theme-municipal .s-qr-code{background-color:#ffffff;padding:calc(var(--u) * .8);border-radius:calc(var(--u) * 1.6)}
.theme-municipal .s-qr-label{font-weight:700}
.theme-municipal .s-foot{margin-top:calc(var(--u) * 3);padding-top:calc(var(--u) * 3);border-top:calc(var(--u) * .3) solid var(--c-line)}
.theme-municipal .s-footer{color:var(--c-muted);font-weight:600}
.theme-municipal .s-badge{font-weight:700}
.theme-municipal .s-badge .pic{background-color:var(--c-panel);color:var(--c-onpanel);border-radius:.14em;padding:.12em}
`,
};
