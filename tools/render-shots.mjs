// tools/render-shots.mjs — capture the four bounty screenshots from the
// real game in headless Chromium (DevTools protocol over a pipe), and
// report any console errors on a plain load. Run: node tools/render-shots.mjs
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HOME = homedir();
const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const profile = join(HOME, 'workspace/browser/rkt-shots-profile');
mkdirSync(profile, { recursive: true });
mkdirSync(join(repo, 'screenshots'), { recursive: true });

const chrome = spawn('/opt/hatch/bin/hatch-chromium-sandbox', [
  `--hatch-sandbox-proxy=socks5:${join(HOME, 'temporary/proxy-rkt.sock')}`,
  `--user-data-dir=${profile}`,
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1280,800', '--remote-debugging-pipe', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe', 'pipe', 'pipe'] });

const writeFd = chrome.stdio[3], readFd = chrome.stdio[4];
let buffer = Buffer.alloc(0), nextId = 1;
const pending = new Map(), waiters = [], problems = [];
readFd.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  let at;
  while ((at = buffer.indexOf(0)) >= 0) {
    const raw = buffer.subarray(0, at).toString('utf8');
    buffer = buffer.subarray(at + 1);
    if (!raw) continue;
    const msg = JSON.parse(raw);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    else if (msg.method === 'Runtime.exceptionThrown') problems.push(`exception: ${JSON.stringify(msg.params.exceptionDetails?.exception?.description || msg.params)}`);
    else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') problems.push(`log: ${msg.params.entry.text}`);
    else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') problems.push('console.error call');
    for (let i = waiters.length - 1; i >= 0; i--) {
      if (waiters[i].method === msg.method && waiters[i].sessionId === msg.sessionId) {
        waiters[i].resolve(msg); waiters.splice(i, 1);
      }
    }
  }
});
const send = (method, params = {}, sessionId = undefined) => {
  const id = nextId++;
  const msg = { id, method, params };
  if (sessionId) msg.sessionId = sessionId;
  return new Promise((resolve) => { pending.set(id, resolve); writeFd.write(`${JSON.stringify(msg)}\0`); });
};
const waitEvent = (method, sessionId) => new Promise((resolve) => waiters.push({ method, sessionId, resolve }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const targets = await send('Target.getTargets');
let targetId = targets.result.targetInfos.find((t) => t.type === 'page')?.targetId;
if (!targetId) targetId = (await send('Target.createTarget', { url: 'about:blank' })).result.targetId;
const { sessionId } = (await send('Target.attachToTarget', { targetId, flatten: true })).result;
await send('Page.enable', {}, sessionId);
await send('Runtime.enable', {}, sessionId);
await send('Log.enable', {}, sessionId);
await send('Emulation.setDeviceMetricsOverride',
  { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);

const base = 'http://rkt.local:8942/index.html';
const shots = [
  ['1-cover.jpg', 'cover'], ['2-hint-lens.jpg', 'hint'],
  ['3-sunset.jpg', 'sunset'], ['4-cleared.jpg', 'done'],
];
for (const [name, shot] of shots) {
  const loaded = waitEvent('Page.loadEventFired', sessionId);
  await send('Page.navigate', { url: `${base}?shot=${shot}&v=${Date.now()}` }, sessionId);
  await Promise.race([loaded, sleep(10000)]);
  await sleep(900);
  const info = await send('Runtime.evaluate', {
    expression: "JSON.stringify({title:document.title,w:innerWidth,h:innerHeight,left:document.getElementById('leftNum').textContent,msg:document.getElementById('msg').textContent})",
    returnByValue: true,
  }, sessionId);
  const capture = await send('Page.captureScreenshot',
    { format: 'jpeg', quality: 87, captureBeyondViewport: false }, sessionId);
  const data = capture.result?.data;
  if (!data) throw new Error(`no screenshot data for ${name}`);
  const bytes = Buffer.from(data, 'base64');
  writeFileSync(join(repo, 'screenshots', name), bytes);
  console.log(name, bytes.length, 'bytes', info.result?.result?.value ?? '');
}
// Plain load: console errors + engine smoke (guess a real difference).
const loaded = waitEvent('Page.loadEventFired', sessionId);
await send('Page.navigate', { url: base }, sessionId);
await Promise.race([loaded, sleep(10000)]);
await sleep(800);
const smoke = await send('Runtime.evaluate', {
  expression: `(()=>{const g=window.__rkt; g.guess(428,205,'R'); const afterHit=Object.keys(g.state.found).length;
    g.guess(10,610,'L'); return JSON.stringify({afterHit,misses:g.state.misses,score:g.state.score,playing:g.state.playing});})()`,
  returnByValue: true,
}, sessionId);
console.log('SMOKE', smoke.result?.result?.value ?? JSON.stringify(smoke.result));
console.log(problems.length === 0 ? 'CONSOLE: no errors' : `CONSOLE ERRORS:\n${problems.join('\n')}`);
await send('Browser.close');
await sleep(400);
chrome.kill('SIGTERM');
if (problems.length > 0) process.exit(1);
