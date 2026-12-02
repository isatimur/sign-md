# sign-md

[![CI](https://github.com/isatimur/sign-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/sign-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/sign-md)](https://github.com/isatimur/sign-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-111214)](https://isatimur.github.io/sign-md/)

Tell your agent what the sign should say, get a clear, readable sign for the door, the window or the wall.

![A library wayfinding panel made by sign-md: yellow arrows and white pictogram tiles on deep green](site/shots/eastbrook-library-wayfinding.jpg)

sign-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/sign-md/

## What it does

- Makes nine kinds of sign: opening hours, back soon, wayfinding, room, notice, price board, Wi-Fi card, A-frame board and access information.
- Sizes the letters from the viewing distance you give, and never prints smaller. If the words do not fit, it says so.
- Passes WCAG contrast in every theme: 4.5:1, and 7:1 on wayfinding signs.
- Refuses sentences in capitals, and always sets pictograms next to words.
- Prints on A4, A3, A2, Letter or Tabloid, portrait or landscape, or mirrored for clear window film.
- Writes opening hours in any language: split shifts, closed days and holidays, with local day names and clocks. Arabic and Hebrew read right to left.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/sign-md
/plugin install sign-md@sign-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/sign-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/sign-md render sign.json --size a3 --distance 3
```

## Ask your agent

> Make an opening-hours sign for the bakery door. Weekdays 7:30 to 1 and 3 to 7:30, Saturday mornings, closed Sundays and over Christmas. In Portuguese.

The skill asks for what is missing, writes a small JSON file, checks it, shows three themes, and renders the sign. It never invents times, prices or names.

## Themes

| | | | | |
| --- | --- | --- | --- | --- |
| ![Municipal theme](site/shots/theme-municipal.jpg) **municipal** | ![Chalk theme](site/shots/theme-chalk.jpg) **chalk** | ![Boutique theme](site/shots/theme-boutique.jpg) **boutique** | ![Clinic theme](site/shots/theme-clinic.jpg) **clinic** | ![Punk theme](site/shots/theme-punk.jpg) **punk** |

More in [skills/sign-md/references/themes.md](skills/sign-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/sign-md.mjs <command>`.

```text
sign-md validate <sign.json>                     # check, and print the letter heights
sign-md render   <sign.json> [--theme <id>] [--size a4|a3|a2|letter|tabloid]
                 [--orientation portrait|landscape] [--distance <m>] [--rule acuity|ada]
                 [--mirror] [--out sign.html]
sign-md preview  <sign.json> [--themes a,b,c|all] [--out previews.html]
sign-md pdf      <sign.html> [--out sign.pdf]    # only when Playwright is installed
sign-md themes
```

The input format is in [skills/sign-md/references/schema.md](skills/sign-md/references/schema.md) and [schema/sign-md.schema.json](schema/sign-md.schema.json). The ten businesses in [examples/](examples/) are invented.

## How big the letters are

A capital letter gets 5.8 mm of height for every metre of viewing distance. That is a Snellen eye-chart letter (5 arcminutes), doubled for 20/40 vision, and doubled again so people read at a glance (Whittaker and Lovie-Kitchin, 1993). `--rule ada` uses the larger US ADA 703.5.5 heights instead. `npm run print-check` measures the printed letters in a real browser.

## Develop

```bash
npm install          # one dev dependency: jsQR, to decode the QR codes in tests
npm test             # engine, hours, readability, QR, XSS, CLI and repo tests
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x size: one page, letter heights, contrast (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
