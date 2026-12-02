#!/usr/bin/env node
// sign-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, KINDS } from './lib/validate.mjs';
import { renderSign, renderPreview, resolve, PREVIEW_PICKS } from './lib/render.mjs';
import { PAPER_IDS, DEFAULT_PAPER, ORIENTATIONS } from './lib/papers.mjs';
import { RULES, MIN_DISTANCE, MAX_DISTANCE } from './lib/readability.mjs';
import { ICONS, ARROW_IDS } from './lib/icons.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `sign-md ${VERSION}: a clear, readable sign for the door, the window or the wall

Usage:
  sign-md validate <sign.json> [options]     check the file and print the size rules
  sign-md render   <sign.json> [options] [--out sign.html]
  sign-md preview  <sign.json> [options] [--themes a,b,c|all] [--out previews.html]
  sign-md pdf      <sign.html> [--out sign.pdf]      (needs Playwright)
  sign-md themes   [--json]
  sign-md help | --version

Options (each overrides the same field in the file):
  --theme <id>          ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
  --size <id>           ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
  --orientation <o>     portrait or landscape (wayfinding defaults to landscape)
  --distance <metres>   how far away people read the sign, ${MIN_DISTANCE} to ${MAX_DISTANCE}
  --rule <id>           letter-height rule: acuity (default) or ada (stricter)
  --mirror              print mirrored, for clear film stuck inside a window
  --no-webfonts         do not link Google Fonts; use local fonts only

Kinds: ${KINDS.join(', ')}
Icons: ${ICONS.join(', ')}
Arrows: ${ARROW_IDS.join(', ')}

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'mirror']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the sign JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: sign.json -> sign.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** Read the render options shared by render, preview and validate. */
function renderOptions(args) {
  const opts = {
    theme: option(args.theme, THEME_IDS, 'theme'),
    size: option(args.size, PAPER_IDS, 'size'),
    orientation: option(args.orientation, ORIENTATIONS, 'orientation'),
    rule: option(args.rule, RULES, 'rule'),
    webfonts: !args['no-webfonts'],
  };
  if (args.mirror) opts.mirror = true;
  if (args.distance !== undefined) {
    const d = Number(args.distance);
    if (args.distance === true || !(d >= MIN_DISTANCE && d <= MAX_DISTANCE)) {
      throw new UsageError(`--distance needs a number of metres from ${MIN_DISTANCE} to ${MAX_DISTANCE}, such as --distance 3`);
    }
    opts.distance = d;
  }
  return opts;
}

/** One line on what the sign needs to stay readable. */
function sizeLine(r) {
  return `read from ${r.distance} m (${r.rule} rule): capitals at least ${r.req.main} mm tall, small print ${r.req.small} mm`;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  switch (cmd) {
    case 'validate': {
      const opts = renderOptions(args);
      const doc = checked(file);
      const r = resolve(doc, opts);
      process.stdout.write(`ok: ${file} is valid\n${r.sheet.label}, ${sizeLine(r)}\n`);
      return;
    }
    case 'render': {
      const opts = renderOptions(args);
      const doc = checked(file);
      const r = resolve(doc, opts);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderSign(doc, opts));
      process.stdout.write(`wrote ${out}: theme ${r.theme.id}, ${r.sheet.label}${r.mirror ? ', mirrored for window film' : ''}\n${sizeLine(r)}\n`);
      return;
    }
    case 'preview': {
      const opts = renderOptions(args);
      const doc = checked(file);
      let themes;
      if (args.themes === 'all') themes = THEME_IDS;
      else if (typeof args.themes === 'string') themes = args.themes.split(',').map((s) => s.trim()).filter(Boolean);
      else themes = [...new Set([doc.theme, ...(PREVIEW_PICKS[doc.kind] || [])].filter(Boolean))].slice(0, 3);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { ...opts, theme: undefined, themes }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages, fit } = await htmlToPdf(file, out);
      if (fit === 'overflow') {
        throw new Error(`${file}: the text does not fit at a readable size, so no PDF was written. Use a bigger --size, a shorter --distance, or fewer words.`);
      }
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
