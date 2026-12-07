// Mercusuar Senja — Playwright self-check (serial, one browser).
// Serves the repo, screenshots 4 staged states, then plays the whole puzzle
// chain end-to-end with real clicks and asserts the win. 0 console errors.
import http from 'node:http';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { globSync } from 'node:fs';

const require = createRequire('/home/hatch/workspace/makefun/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = join(ROOT, 'screenshots');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

const errors = [];
const results = { shots: {}, playthrough: {}, consoleErrors: 0 };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      const path = join(ROOT, url === '/' ? 'game/index.html' : url);
      if (!path.startsWith(ROOT) || !existsSync(path) || !statSync(path).isFile()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
      createReadStream(path).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function shellPath() {
  const hits = globSync('/home/hatch/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell');
  if (!hits.length) throw new Error('no headless shell found');
  return hits[0];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function shot(page, name, url) {
  await page.goto(url, { waitUntil: 'load' });
  await sleep(1200);
  const file = join(SHOTS, name);
  await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
  const bytes = statSync(file).size;
  results.shots[name] = bytes;
  console.log(`shot ${name}: ${bytes} bytes${bytes > 262144 ? '  *** OVER 256 KiB ***' : ''}`);
}

async function main() {
  const server = await serve();
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}/game/index.html`;
  const browser = await chromium.launch({
    executablePath: shellPath(),
    args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') { errors.push('console: ' + m.text()); console.log('CONSOLE ERROR:', m.text()); } });
  page.on('pageerror', (e) => { errors.push('pageerror: ' + e.message); console.log('PAGE ERROR:', e.message); });
  page.on('requestfailed', (r) => { errors.push('requestfailed: ' + r.url()); console.log('REQUEST FAILED:', r.url()); });

  // Staged screenshots (real renders of the game's own code, staged states).
  await shot(page, '1-play.jpg', base + '?shot=dialogue');
  await shot(page, '2-start.jpg', base);
  await shot(page, '3-beam.jpg', base + '?shot=beam');
  await shot(page, '4-end.jpg', base + '?shot=win');

  // Full playthrough with real clicks, no staging.
  await page.goto(base, { waitUntil: 'load' });
  await sleep(800);
  const flag = async (name) => page.evaluate((n) => window.__game.state.flags[n], name);
  const phase = async () => page.evaluate(() => window.__game.state.phase);
  const click = async (x, y) => { await page.mouse.click(x, y); await sleep(350); };
  const waitFlag = async (name, timeout = 15000) => {
    await page.waitForFunction((n) => window.__game.state.flags[n] === true, name, { timeout });
  };

  const waitDialogue = async (open, timeout = 20000) => {
    await page.waitForFunction((o) => (window.__game.state.dialogue !== null) === o, open, { timeout });
  };
  // Click a dialogue option by its label (positions are computed from the live layout).
  const clickOption = async (label) => {
    const pos = await page.evaluate((lbl) => {
      const s = window.__game.state;
      const idx = s.dialogue.options.findIndex((o) => o.label === lbl);
      if (idx < 0) return null;
      return { x: 880, y: window.dialogueOptionsTop(s) + idx * 42 + 17 };
    }, label);
    if (!pos) throw new Error('option not found: ' + label);
    await click(pos.x, pos.y);
  };
  console.log('play: title ->', await phase());
  await click(640, 360); // begin
  console.log('play: after begin ->', await phase());
  await click(640, 525); // oil drum (has the can, no item selected)
  await waitFlag('oilFilled');
  console.log('play: oil filled');
  await click(204, 682); // select the lens cloth
  await click(940, 145); // the lamp room: Nara climbs, cleans the lens
  await waitFlag('lensClean', 20000);
  console.log('play: lens clean, beam on');
  await sleep(1500);
  await click(882, 552); // optional glint: brass button by the tower
  await waitFlag('buttonFound');
  console.log('play: button found');
  await click(1022, 532); // optional glint: message in a bottle by the rocks
  await waitFlag('bottleFound');
  console.log('play: bottle found');
  await click(1126, 548); // the glint under the jetty
  await waitFlag('pageFound');
  console.log('play: page found');
  await click(360, 480); // Bahar, first meeting (Nara walks over first)
  await waitDialogue(true);
  await clickOption('Not now.');
  await waitDialogue(false);
  await click(360, 480); // Bahar again — now the page option exists
  await waitDialogue(true);
  await clickOption('Show him the torn page.');
  await waitFlag('hasKey');
  console.log('play: key from Bahar');
  await waitDialogue(true);
  await clickOption('Thank you, Pak.');
  await waitDialogue(false);
  await click(360, 480); // Bahar again — show the brass button
  await waitDialogue(true);
  await clickOption('Show the brass button.');
  await waitFlag('buttonShown');
  console.log('play: button shown');
  await waitDialogue(true);
  await clickOption('Thank you, Pak.');
  await waitDialogue(false);
  await click(360, 480); // Bahar again — show the message in a bottle
  await waitDialogue(true);
  await clickOption('Show the message in a bottle.');
  await waitFlag('bottleShown');
  console.log('play: bottle shown');
  await waitDialogue(true);
  await clickOption('Thank you, Pak.');
  await waitDialogue(false);
  await click(267, 530); // the chest (has the key)
  await waitFlag('hasWick');
  console.log('play: wick from chest');
  await click(940, 506); // lamp-room door: fit the wick
  await waitFlag('wickFitted');
  await click(940, 506); // pour the oil
  await waitFlag('oilPoured');
  await click(940, 506); // light the lamp
  await page.waitForFunction(() => window.__game.state.phase === 'win', null, { timeout: 10000 });
  console.log('play: WIN, phase =', await phase());
  const log = await page.evaluate(() => window.__game.state.log);
  console.log('play: ledger steps =', log.length, JSON.stringify(log));
  results.playthrough = { won: (await phase()) === 'win', steps: log.length, log };

  await browser.close();
  server.close();
  results.consoleErrors = errors.length;
  results.errors = errors;
  const ok = errors.length === 0 && results.playthrough.won && results.playthrough.steps === 12
    && Object.values(results.shots).every((b) => b <= 262144);
  console.log(ok ? 'VERIFY: PASS' : 'VERIFY: FAIL');
  writeFileSync(join(ROOT, 'tools', 'verify-result.json'), JSON.stringify(results, null, 2));
  process.exit(ok ? 0 : 1);
}
main().catch((e) => { console.error('VERIFY CRASH:', e.message); process.exit(2); });
