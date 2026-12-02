// Punk: a photocopied record-shop flyer. Rubik Mono One headline with a hard
// pink offset, IBM Plex Mono for everything else, black on acid yellow,
// gaffer-tape strips and thick black rules.

export default {
  id: 'punk',
  label: 'Punk shop',
  mood: 'Record-shop flyer: mono headline with a pink offset, black on acid yellow, gaffer tape.',
  fonts: ['Rubik+Mono+One', 'IBM+Plex+Mono:wght@500;700'],
  arabicFont: 'Noto+Kufi+Arabic:wght@500;800',
  cap: { title: 0.695, main: 0.69, small: 0.69 }, // Rubik Mono One 0.700, IBM Plex Mono 0.698
  sizes: { title: 0.105, main: 0.058, small: 0.032 },
  palette: { bg: '#efff2e', fg: '#0a0a0a', muted: '#262626', panel: '#0a0a0a', onpanel: '#efff2e', hot: '#ff4fa3', line: '#0a0a0a' },
  wayfinding: { hot: '#ff7ab6' },
  pairs: [['fg', 'bg'], ['muted', 'bg'], ['onpanel', 'panel'], ['hot', 'panel'], ['bg', 'panel']],
  css: `
.theme-punk{background-color:var(--c-bg);color:var(--c-fg);font-family:"IBM Plex Mono","Courier New","Noto Kufi Arabic",monospace;font-weight:500}
.theme-punk .s-frame{padding:calc(var(--u) * 10) calc(var(--u) * 7) calc(var(--u) * 6.5)}
.theme-punk .s-frame::before{content:"";position:absolute;top:calc(var(--u) * -1.2);inset-inline-start:calc(var(--u) * 5);width:calc(var(--u) * 28);height:calc(var(--u) * 6.4);background-color:var(--c-hot);transform:rotate(-4deg)}
.theme-punk .s-frame::after{content:"";position:absolute;top:calc(var(--u) * 1.2);inset-inline-end:calc(var(--u) * -3);width:calc(var(--u) * 24);height:calc(var(--u) * 5.6);background-color:var(--c-panel);transform:rotate(7deg)}
.theme-punk .s-head{gap:calc(var(--u) * 2.2);margin-bottom:calc(var(--u) * 5)}
.theme-punk .s-business{align-self:flex-start;background-color:var(--c-panel);color:var(--c-onpanel);font-weight:700;text-transform:uppercase;letter-spacing:.08em;line-height:1.1;padding:.3em .6em .25em;transform:rotate(-2deg)}
.theme-punk .s-title{font-family:"Rubik Mono One","Arial Black",Impact,"Noto Kufi Arabic",sans-serif;font-weight:400;line-height:1.04;letter-spacing:-.03em;text-shadow:calc(var(--u) * .8) calc(var(--u) * .8) 0 var(--c-hot)}
.theme-punk .s-sub{font-weight:700;line-height:1.15;border-inline-start:calc(var(--u) * 1.4) solid var(--c-fg);padding-inline-start:.4em}
.theme-punk .s-code{font-family:"Rubik Mono One","Arial Black",sans-serif;font-size:calc(var(--fs-title) * 1.5);line-height:1;text-shadow:calc(var(--u) * .8) calc(var(--u) * .8) 0 var(--c-hot)}
.theme-punk .s-row{padding:.32em 0 .26em;border-top:calc(var(--u) * .9) solid var(--c-line)}
.theme-punk .s-day{font-weight:700;line-height:1.1}
.theme-punk .s-time{font-weight:700;line-height:1.15}
.theme-punk .is-closed .s-time{background-color:var(--c-panel);color:var(--c-hot);padding:.02em .3em}
.theme-punk .s-special{padding-top:calc(var(--u) * 1)}
.theme-punk .s-label,.theme-punk .s-cred dt{align-self:flex-start;display:inline-block;background-color:var(--c-panel);color:var(--c-onpanel);font-weight:700;text-transform:uppercase;letter-spacing:.1em;padding:.2em .5em;margin-bottom:.4em}
.theme-punk .s-hname,.theme-punk .s-note,.theme-punk .s-item-note,.theme-punk .s-way-note,.theme-punk .s-back-date,.theme-punk .s-footer{color:var(--c-muted)}
.theme-punk .s-body{font-weight:700;line-height:1.25}
.theme-punk .s-bullets li::before{border-radius:0}
.theme-punk .s-way{padding:.28em 0;border-top:calc(var(--u) * .9) solid var(--c-line)}
.theme-punk .pic-arrow{background-color:var(--c-panel);color:var(--c-bg);padding:.16em}
.theme-punk .s-way-label{font-weight:700;line-height:1.05}
.theme-punk .s-item{padding:.28em 0;border-top:calc(var(--u) * .9) solid var(--c-line)}
.theme-punk .s-item-name{font-weight:700;line-height:1.12}
.theme-punk .s-price{background-color:var(--c-panel);color:var(--c-onpanel);font-weight:700;padding:.04em .32em;transform:rotate(-2deg)}
.theme-punk .s-back-label{font-weight:700}
.theme-punk .s-back-time{font-family:"Rubik Mono One","Arial Black",sans-serif;font-size:calc(var(--fs-title) * 1.9);line-height:1.08;text-shadow:calc(var(--u) * 1) calc(var(--u) * 1) 0 var(--c-hot)}
.theme-punk .s-creds{gap:.9em}
.theme-punk .s-cred-val{font-weight:700;line-height:1.1}
.theme-punk .s-qr-code{background-color:#ffffff;border:calc(var(--u) * 1) solid var(--c-panel);transform:rotate(2deg)}
.theme-punk .s-qr-label{font-weight:700}
.theme-punk .s-foot{margin-top:calc(var(--u) * 3);padding-top:calc(var(--u) * 2.5);border-top:calc(var(--u) * .9) solid var(--c-line)}
.theme-punk .s-badge{font-weight:700}
.theme-punk .s-badge .pic{background-color:var(--c-panel);color:var(--c-bg);padding:.14em}
`,
};
