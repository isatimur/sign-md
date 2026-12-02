---
name: sign-md
description: Make a clear, readable printed sign for a door, window or wall, as one print-ready HTML file in A4, A3, A2, Letter or Tabloid. Covers opening hours (split shifts, closed days, holidays, any language), closed or back-soon notes, wayfinding with arrows and pictograms, room and door signs, notices, price boards, Wi-Fi cards with a join QR code, A-frame chalkboards and access information. Letter height follows the viewing distance and contrast is checked. Use when the user wants a sign, opening-hours sign, back-in-five note, direction sign, price list for a wall, Wi-Fi card or window sticker.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/sign-md/
  repository: https://github.com/isatimur/sign-md
---

# sign-md

Turn what the user says into one printed sign. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

The engine keeps signs readable. It works out the smallest letter people can read from the viewing distance, never prints smaller, and flags a sign that does not fit. Every theme passes contrast checks. Pictograms always come with words.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/sign-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/sign-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/sign-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/sign-md.mjs`.

## Rules

- **Never invent facts.** Use only the times, dates, prices, names, room numbers, network names and passwords the user gives. Ask for what is missing.
- **Keep the user's words.** Fix spelling and tidy lists. Do not add slogans or claims.
- **Write sentences in normal case.** The engine refuses running text in capitals. A short title may be in capitals.
- **Every icon needs words.** Give each direction a label and each badge a text.
- Write the sign in the user's language and set `lang` (for example `pt-PT`, `ar`, `en-US`). Day names, dates and times then follow that locale, and Arabic, Hebrew, Persian and Urdu read right to left.
- Keep the user's files. Do not overwrite or delete their JSON.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- What kind of sign it is (see the table below) and its words.
- Where it hangs and **how far away people stand when they read it**. Default distances: Wi-Fi card 1 m, hours, notice, prices and access 1.5 m, room and back-soon 2 m, A-frame 3 m, wayfinding 5 m.
- The paper size, only if the user cares (default A4; wayfinding defaults to landscape).
- Whether it goes inside a window, read from outside. Then use `"mirror": true` and tell the user to print on clear film.

If the user says "no questions", take the defaults above and say which ones you took.

| `kind` | For | Needs |
| --- | --- | --- |
| `hours` | Opening hours | `hours` |
| `closed` | Closed, back soon | `back` or `body` |
| `wayfinding` | Arrows to places | `directions` |
| `room` | Room or door sign | `code` (optional), `items` for people |
| `notice` | A rule or a message | `body` or `items` |
| `prices` | Price board | `items` with `price`, `currency` |
| `wifi` | Wi-Fi card with a join QR code | `wifi` |
| `aframe` | Chalkboard specials | `items` or `body` |
| `access` | Access information | `items` with icons |

### 2. Write the JSON

Write `sign.json` in the user's folder. Every field is in [references/schema.md](references/schema.md).

```json
{
  "kind": "hours",
  "business": "Padaria Flor de Sal",
  "title": "Horário",
  "lang": "pt-PT",
  "distance": 1.5,
  "hours": {
    "mon": ["07:30-13:00", "15:00-19:30"],
    "tue": ["07:30-13:00", "15:00-19:30"],
    "sat": ["08:00-13:00"],
    "sun": "closed",
    "holidays": [{ "date": "2026-12-25", "name": "Natal", "hours": "closed" }]
  },
  "badges": [{ "icon": "card", "text": "Aceitamos cartão" }]
}
```

Times are on the 24-hour clock in the file; the sign shows them the local way. A day that is missing is closed.

### 3. Validate

```bash
node "ENGINE" validate sign.json
```

Fix every error and run it again. The output also says how tall the capital letters must be at that distance.

### 4. Show three themes

Skip this step when the user named a theme. Otherwise render three themes that suit the kind and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview sign.json --out sign-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render sign.json --theme municipal --size a3 --out sign.html
```

Open `sign.html`. If a red bar says the text does not fit, use a bigger `--size`, a shorter `--distance`, or fewer words. Never shrink the text another way.

To print: margins "None", "Background graphics" on, scale 100%. `node "ENGINE" pdf sign.html --out sign.pdf` writes a PDF when Playwright is installed, and refuses when the text does not fit. If Playwright is missing, tell the user to print from the browser.

## Report back

Tell the user the output path, the theme, the size, the viewing distance and the letter height it gives, and any warnings. Keep it short.

## Troubleshooting

- **"Too much text" bar.** The words do not fit at a readable size. Go up a size (A4 to A3 to A2) or cut words.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips them on purpose.
- **Window sticker reads backwards on screen.** That is right: mirrored signs read correctly through the glass. Most home printers cannot print white, so dark themes print as clear film with coloured letters.
- **US rules.** `--rule ada` uses the US ADA 703.5.5 letter heights, which are larger.
