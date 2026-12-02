# Contributing

Thanks for helping. Bug reports, theme ideas and small fixes are all welcome.
For a big change, open an issue first so we can agree on the plan.

## Set up

You need Node 20 or newer.

```bash
git clone https://github.com/isatimur/sign-md.git
cd sign-md
npm install   # one dev dependency: jsQR, which decodes our QR codes in the tests
npm test
```

The engine has no runtime dependencies. Keep it that way.

## Where things live

- `skills/sign-md/`: the skill. `SKILL.md`, `references/`, `schema.json` and the engine in `scripts/`. This folder is all that `npx skills add` copies, so the engine must work from here alone.
- `cli/sign-md.mjs`: a thin wrapper for `npx github:isatimur/sign-md`. Do not add a top-level `bin/` or `themes/` folder; they break plugin install.
- `schema/sign-md.schema.json`: the public schema. `skills/sign-md/schema.json` is a copy, and a test keeps them equal.
- `scripts/`: repo tools (site, shots, og image, print check, repo check). They are not shipped to npm.

## Run the checks

```bash
npm test             # unit tests
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x size: one page, letter heights, contrast, pictogram words
```

`print-check`, `site`, `og` and `shots` need Playwright. The scripts look for it in this order:
the `PLAYWRIGHT_PATH` environment variable, a local `playwright` install, then the global install of your Node.

```bash
npm install --no-save playwright && npx playwright install chromium
```

## Add a theme

1. Copy a theme in `skills/sign-md/scripts/themes/` to `<id>.mjs`.
2. Set `id`, `label`, `mood`, `fonts`, `palette` and `pairs`, and write the CSS. Scope every rule to `.theme-<id>`. Use only `--c-*` palette colours for text, and list every text colour in `pairs` so the contrast test checks it.
3. Measure the cap height of your fonts (cap height divided by font size) and set `cap`. The print check fails if the real letters come out smaller than the rule.
4. Register it in `themes/index.mjs`, and in `PREVIEW_PICKS` in `lib/render.mjs` if it suits a kind.
5. Add the id to the `theme` enum in `schema/sign-md.schema.json`, then copy that file to `skills/sign-md/schema.json`.
6. Add a row to `skills/sign-md/references/themes.md`.
7. Run `npm test`, `npm run print-check` and `npm run site`. Look at the shots.

The tests render every theme, so a new theme gets the XSS checks for free.

## Pull requests

- Keep each pull request to one change, squashed to one commit.
- Add or update a test for any change to the engine.
- Write docs in short, plain sentences.
- Add a line to `CHANGELOG.md` under **Unreleased**.
