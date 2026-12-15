// Clean app screens for the guide videos.
//
// Re-uses Review-BE's own user-guide screenshot scripts (docs/user-guides/tools/screenshots) so the videos show
// exactly the screens the written guides show, but:
//   - nothing is drawn on the picture: every numbered pointer the guide script places is recorded instead, as a box
//     in a JSON file next to the PNG, so GuideVideo can draw its own animated highlight in the same spot;
//   - pictures are taken at a higher resolution (SHOTS_DSF, default 3) with no size cap, so the camera can zoom in.
//
// The scripts are copied to a temp folder and patched there; nothing in Review-BE changes.
//
// Usage (the demo-mode client must be running, see docs/guide-videos.md):
//   node tools/guide-capture/capture.mjs --review-be C:\myStuff\Review\Review-BE-video automations [target ...]
//   node tools/guide-capture/capture.mjs --review-be C:\myStuff\Review\Review-BE-video commerce-connect [target ...]
//   node tools/guide-capture/capture.mjs --review-be C:\myStuff\Review\Review-BE-video selling-in-chat [script:target ...]
//
// Env: PUPPETEER_DIR (a folder whose node_modules has puppeteer), SHOTS_ORIGIN (default http://127.0.0.1:5190),
//      SHOTS_DSF (default 3).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Each guide's screens come from one or more of Review-BE's screenshot scripts: script name → the targets taken by
 * default. The admin-panel targets need the staff admin panel and show staff-only screens: not used in the videos.
 */
const GUIDES = {
  automations: { automations: ['first-run', 'list', 'builder', 'results', 'pages', 'on-hold', 'inbox'] },
  'commerce-connect': {
    'commerce-connect': ['integrations', 'disconnect', 'woocommerce', 'shopify', 'shiprocket', 'ship24', 'couriers', 'wizard', 'builder', 'inbox', 'tracking'],
  },
  // Selling in chat: India (whatsapp-selling.mjs), the US (text-to-buy.mjs, which switches the demo to the US business
  // itself, so one client serves both), and the India Send products step with its Results tiles (automations.mjs).
  'selling-in-chat': {
    'whatsapp-selling': [
      'card', 'connect', 'items', 'stores', 'disconnect', 'origin', 'inbox-cart', 'picker', 'picker-closed', 'ai-suggestion', 'error',
      'checkout', 'cart-changes', 'cart-waiting', 'cart-razorpay', 'cart-paid', 'cart-needs-you',
      'delivery', 'payment-setups', 'cart-paid-in-whatsapp', 'cart-payment-failed', 'cart-refund', 'cart-refunds', 'cart-shipping-needs-you',
    ],
    'text-to-buy': ['card', 'empty', 'items', 'stores', 'inbox', 'picker', 'picker-links', 'picker-blocked', 'ai-suggestion', 'step', 'results'],
    automations: ['selling'],
  },
};

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const at = args.indexOf('--review-be');
if (at === -1 || !args[at + 1]) {
  console.error(`Usage: node tools/guide-capture/capture.mjs --review-be <Review-BE checkout> <${Object.keys(GUIDES).join('|')}> [target ...]`);
  process.exit(1);
}
const reviewBe = path.resolve(args[at + 1]);
const rest = args.filter((_, i) => i !== at && i !== at + 1);
const guide = rest.shift();
if (!GUIDES[guide]) {
  console.error(`Unknown guide "${guide}". Use ${Object.keys(GUIDES).join(', ')}.`);
  process.exit(1);
}
const scripts = Object.keys(GUIDES[guide]);
const targets = rest.length ? rest : scripts.flatMap(s => GUIDES[guide][s].map(t => (scripts.length > 1 ? `${s}:${t}` : t)));
/**
 * The targets each script takes. A guide built from one script takes plain names; a guide built from several takes
 * "script:target" (both whatsapp-selling.mjs and text-to-buy.mjs have a "card"). Names starting "x-" are extras.
 */
const perScript = new Map();
for (const t of targets.filter(t => !t.startsWith('x-'))) {
  const [script, name] = t.includes(':') ? t.split(':') : [scripts.length === 1 ? scripts[0] : null, t];
  if (!script || !GUIDES[guide][script]) {
    console.error(`Target "${t}": write it as script:target, with script one of ${scripts.join(', ')}.`);
    process.exit(1);
  }
  perScript.set(script, [...(perScript.get(script) ?? []), name]);
}

const src = path.join(reviewBe, 'docs', 'user-guides', 'tools', 'screenshots');
// An older checkout may not have every script yet; only the guide's own ones (and lib.mjs) must be there.
const ALL_SCRIPTS = ['automations', 'commerce-connect', 'whatsapp-selling', 'text-to-buy'];
const needed = [...new Set(['lib.mjs', 'automations.mjs', ...scripts.map(s => `${s}.mjs`)])].filter(f => !fs.existsSync(path.join(src, f)));
if (needed.length) {
  console.error(`capture: ${src} has no ${needed.join(', ')} (use a newer Review-BE checkout).`);
  process.exit(1);
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-capture-'));
// Copies with LF line endings (a Windows checkout may have CRLF), so the patches below match.
for (const f of ['lib.mjs', ...ALL_SCRIPTS.map(s => `${s}.mjs`)]) {
  if (fs.existsSync(path.join(src, f))) fs.writeFileSync(path.join(work, f), fs.readFileSync(path.join(src, f), 'utf8').replace(/\r\n/g, '\n'));
}

/** Replaces `from` once, and fails loudly if the upstream script changed so the patch no longer applies. */
function patch(file, from, to) {
  const p = path.join(work, file);
  const js = fs.readFileSync(p, 'utf8');
  if (!js.includes(from)) {
    fs.rmSync(work, { recursive: true, force: true });
    throw new Error(`capture: ${file} changed upstream; can't find:\n  ${from}`);
  }
  fs.writeFileSync(p, js.replace(from, to));
}

// lib.mjs: higher resolution, record the pointers instead of drawing them, and write a JSON next to each picture.
patch('lib.mjs', 'deviceScaleFactor: dsf });', 'deviceScaleFactor: Number(process.env.SHOTS_DSF) || dsf });');
patch('lib.mjs', 'export async function mark(page, marks) {', 'async function drawMarks(page, marks) {');
patch('lib.mjs', 'export const clearMarks = page =>', 'const clearMarksOrig = page =>');
patch('lib.mjs', 'export async function shot(page, file, { clip, sel, margin = 16, fullPage } = {}) {', 'async function shotOrig(page, file, { clip, sel, margin = 16, fullPage } = {}) {');
patch('lib.mjs', '  const viewport = page.viewport();\n  let dsf', '  page.__lastClip = clip;\n  const viewport = page.viewport();\n  let dsf');
fs.appendFileSync(path.join(work, 'lib.mjs'), `
// ---- guide-video capture (added by claude-remotion/tools/guide-capture/capture.mjs) ----
export async function mark(page, marks) {
  const missing = await drawMarks(page, marks);
  // Read back each pointer the guide script placed (box + numbered circle, in page coordinates), then hide them.
  page.__guideMarks = await page.evaluate(() => {
    const out = [];
    let box = null;
    for (const e of document.querySelectorAll('.__mk')) {
      const s = e.style;
      const r = { x: parseFloat(s.left), y: parseFloat(s.top), width: parseFloat(s.width), height: parseFloat(s.height) };
      if (e.textContent) { out.push({ n: Number(e.textContent), box, badge: r }); box = null; } else box = r;
      e.style.visibility = 'hidden';
    }
    return out;
  });
  return missing;
}
export const clearMarks = async page => { page.__guideMarks = []; return clearMarksOrig(page); };
export async function shot(page, file, opts = {}) {
  page.__lastClip = undefined;
  // Links the app builds from its own address (the booking page) show the app's public address, not the local
  // demo server's.
  await page.evaluate((from, to) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.includes(from)) n.nodeValue = n.nodeValue.split(from).join(to);
    for (const i of document.querySelectorAll('input, textarea')) if (i.value.includes(from)) i.value = i.value.split(from).join(to);
  }, ORIGIN, process.env.SHOTS_PUBLIC_ORIGIN || 'https://app.repaxio.com');
  await shotOrig(page, file, opts);
  let clip = page.__lastClip;
  if (!clip) {
    clip = await page.evaluate(full => full
      ? { x: 0, y: 0, width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }
      : { x: scrollX, y: scrollY, width: innerWidth, height: innerHeight }, !!opts.fullPage);
  }
  const png = fs.readFileSync(file);
  const rel = r => r && { x: +(r.x - clip.x).toFixed(1), y: +(r.y - clip.y).toFixed(1), width: +r.width.toFixed(1), height: +r.height.toFixed(1) };
  const marks = (page.__guideMarks || []).map(m => ({ n: m.n, box: rel(m.box), badge: rel(m.badge) }));
  // Every visible piece of text (and every form control) in the picture, with its box and the box of the card it
  // sits in, so a video script can point at "the Save button" or "the card with Indiranagar" by its words.
  const texts = await page.evaluate(clip => {
    const out = [];
    const r4 = r => [+(r.left + scrollX - clip.x).toFixed(1), +(r.top + scrollY - clip.y).toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)];
    const cardOf = el => {
      for (let a = el.parentElement, i = 0; a && a !== document.body && i < 12; a = a.parentElement, i++) {
        const cs = getComputedStyle(a);
        const framed = parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== 'none' || cs.backgroundColor !== 'rgba(0, 0, 0, 0)';
        const r = a.getBoundingClientRect();
        if (framed && parseFloat(cs.borderTopLeftRadius) >= 6 && r.width < clip.width * 0.97 && r.width > 40) return r4(r);
      }
      return null;
    };
    for (const e of document.querySelectorAll('body *')) {
      if (e.classList.contains('__mk')) continue;
      const ctl = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
      let own = '';
      for (const n of e.childNodes) if (n.nodeType === 3) own += n.textContent;
      own = own.replace(/\\s+/g, ' ').trim();
      if (!own && !ctl) continue;
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility === 'hidden') continue;
      const x = r.left + scrollX, y = r.top + scrollY;
      if (x + r.width < clip.x || y + r.height < clip.y || x > clip.x + clip.width || y > clip.y + clip.height) continue;
      const t = ctl ? (e.value || e.placeholder || e.getAttribute('aria-label') || e.tagName.toLowerCase()) : (e.innerText || own);
      out.push({ t: t.replace(/\\s+/g, ' ').trim().slice(0, 140), tag: e.tagName.toLowerCase(), b: r4(r), c: cardOf(e) });
    }
    return out;
  }, clip);
  fs.writeFileSync(file.replace(/\\.png$/, '.json'), JSON.stringify({
    image: path.basename(file), width: png.readUInt32BE(16), height: png.readUInt32BE(20),
    css: { width: +clip.width.toFixed(1), height: +clip.height.toFixed(1) }, marks, texts,
  }) + '\\n');
}
`);

// The "Describe with AI" example text: keep review-gating wording off the screen (videos never show it).
patch('automations.mjs',
  "'After a visit, ask how it went. Send happy customers our Google review link and alert the branch manager about unhappy ones.'",
  "'After a visit, thank the customer and ask how it went. Alert the branch manager if someone needs help.'");

const out = path.join(REPO, 'public', 'guides', guide, 'screens');
fs.mkdirSync(out, { recursive: true });
const env = {
  ...process.env,
  SHOTS_ORIGIN: process.env.SHOTS_ORIGIN || 'http://127.0.0.1:5190',
  SHOTS_DSF: process.env.SHOTS_DSF || '3',
  SHOTS_MAX_KB: '1000000',
  SHOTS_OUT: out,
};
// Targets named "x-…" are this repo's extra screens (extras-<guide>.mjs); the rest are the guide scripts' own.
const here = path.dirname(fileURLToPath(import.meta.url));
const extrasFile = path.join(here, `extras-${guide}.mjs`);
if (fs.existsSync(extrasFile)) fs.copyFileSync(extrasFile, path.join(work, `extras-${guide}.mjs`));
const extraTargets = rest.length ? targets.filter(t => t.startsWith('x-')) : (fs.existsSync(extrasFile) ? ['--all'] : []);

console.log(`capture: ${guide} [${targets.join(', ')}] -> ${path.relative(REPO, out)}`);
let status = 0;
// Every script runs, even after one fails, so one changed screen doesn't hold up the rest.
for (const [script, names] of perScript) {
  const code = spawnSync(process.execPath, [path.join(work, `${script}.mjs`), ...names], { env, stdio: 'inherit', cwd: work }).status ?? 1;
  if (code) console.log(`! ${script}.mjs exited with ${code}`);
  status ||= code;
}
if (extraTargets.length) {
  const argv = extraTargets[0] === '--all' ? [] : extraTargets;
  status ||= spawnSync(process.execPath, [path.join(work, `extras-${guide}.mjs`), ...argv], { env, stdio: 'inherit', cwd: work }).status ?? 1;
}
fs.rmSync(work, { recursive: true, force: true });
process.exit(status);
