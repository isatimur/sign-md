# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `sign-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details and the viewing distance, writes a JSON file, validates it, shows three theme previews and renders the sign.
- Nine kinds of sign: `hours`, `closed`, `wayfinding`, `room`, `notice`, `prices`, `wifi`, `aframe` and `access`.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Readability rules, tested: letter height from viewing distance (acuity rule, or `--rule ada`), WCAG contrast 4.5:1 and 7:1 on wayfinding, no running text in capitals, words with every pictogram. `npm run print-check` measures them in Chromium.
- Sizes A4, A3, A2, US Letter and Tabloid, portrait or landscape, and a mirrored mode for clear window film.
- Opening hours with split shifts, overnight ranges, closed days, holidays and date ranges, with day names, dates and clocks from the locale.
- Nine built-in pictograms and eight arrows, drawn in SVG.
- Wi-Fi cards and optional QR codes, from the QR encoder in menu-md, checked with an independent decoder.
- Five themes: `municipal`, `chalk`, `boutique`, `clinic` and `punk`.
- Ten fictional examples, including Portuguese and Arabic signs. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/sign-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/sign-md/releases/tag/v0.1.0
