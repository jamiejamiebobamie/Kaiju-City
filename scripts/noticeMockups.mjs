// The /notices tool's Submit (Jamie, 2026-12-15 playthrough): a mock-up of every notice on every device it shows on, its
// small and its large example (one where its words never change), as saved in noticeLooks.json. Each device's game opened
// once (/game?notices: the last fight, held), then each notice held in it and the screen taken.
// usage (the dev server running): node scripts/noticeMockups.mjs <out folder> [base, eg http://localhost:5173] [debug port]
// Started by the dev server's /__notice-mockups/make; writes <device>-<notice>-<example>.png and README.md into the folder.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [OUT, BASE = 'http://localhost:5173', PORT = '9350'] = process.argv.slice(2);
if (!OUT) { console.error('usage: node scripts/noticeMockups.mjs <out folder> [base] [port]'); process.exit(1); }
const root = fileURLToPath(new URL('..', import.meta.url));
const saved = JSON.parse(fs.readFileSync(path.join(root, 'src/Game/ReactComponents/Notices/noticeLooks.json'), 'utf8'));
// (the notices and devices, read from the game's own list: noticeLooks.ts, without running it)
const source = fs.readFileSync(path.join(root, 'src/Game/ReactComponents/Notices/noticeLooks.ts'), 'utf8');
const KINDS = [...source.matchAll(/\{ id: "(\w+)", label: "([^"]+)", samples: \{ small: "([^"]*)", large: "([^"]*)" \}, platforms: \[([^\]]+)\]/g)]
  .map(([, id, label, small, large, platforms]) => ({ id, label, small, large, platforms: platforms.match(/\w+/g) }));
const DEVICES = [
  { id: 'desktop', label: 'Desktop', width: 1422, height: 800, url: '/game?notices&device=desktop' },
  { id: 'smallPhone', label: 'Small phone', width: 667, height: 375, url: '/game?notices&device=phone&preset=smallPhone' },
  { id: 'phone', label: 'Standard phone', width: 844, height: 390, url: '/game?notices&device=phone&preset=phone' },
  { id: 'largePhone', label: 'Large phone', width: 932, height: 430, url: '/game?notices&device=phone&preset=largePhone' },
  { id: 'tablet', label: 'Tablet', width: 1180, height: 820, url: '/game?notices&device=tablet&preset=tablet' }
];
// (its own Edge profile, in the gitignored media folder: never the everyday browser's. Only processes using it are stopped)
const PROFILE_NAME = 'edge-prof-notices';
const profile = path.join(root, 'media/notice-mockups', PROFILE_NAME).replace(/\\/g, '/');
const stopOwnEdge = () => spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*${PROFILE_NAME}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -ErrorAction SilentlyContinue }`]);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const open = async device => {
  const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, `--window-size=${device.width},${device.height}`, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let k = 0; k < 60 && !targets; k++) { await sleep(250); try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch { /* (not up yet) */ } }
  const page = targets.find(target => target.type == 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(resolve => ws.addEventListener('open', resolve));
  let id = 0;
  const waits = new Map();
  ws.addEventListener('message', event => { const message = JSON.parse(event.data); if (message.id && waits.has(message.id)) { waits.get(message.id)(message); waits.delete(message.id); } });
  const send = (method, params = {}) => new Promise(resolve => { const n = ++id; waits.set(n, resolve); ws.send(JSON.stringify({ id: n, method, params })); });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  const isTouch = device.id != 'desktop';
  await send('Emulation.setDeviceMetricsOverride', { width: device.width, height: device.height, deviceScaleFactor: isTouch ? 2 : 1, mobile: isTouch, screenWidth: device.width, screenHeight: device.height });
  if (isTouch) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.enable');
  return { edge, send, evaluate };
};

const rows = [];
stopOwnEdge();
try {
  for (const device of DEVICES) {
    const kinds = KINDS.filter(kind => kind.platforms.includes(device.id == 'desktop' ? 'desktop' : 'touch'));
    const browser = await open(device);
    try {
      await browser.send('Page.navigate', { url: `${BASE}${device.url}` });
      let isReady = false;
      for (let k = 0; k < 120 && !isReady; k++) { await sleep(500); isReady = !!(await browser.evaluate('!!(window.__kaijuNotices && window.__kaijuNotices.isReady())')); }
      if (!isReady) { console.log(`${device.id}: the game never came up`); continue; }
      await sleep(2500); // (its HUDs in)
      for (const kind of kinds) {
        const sizes = kind.small == kind.large ? ['small'] : ['small', 'large'];
        for (const size of sizes) {
          await browser.evaluate(`(window.__kaijuNotices.apply(${JSON.stringify({ looks: saved.looks || {}, show: { id: kind.id, size } })}), true)`);
          await sleep(900);
          const { result } = await browser.send('Page.captureScreenshot', { format: 'png' });
          const name = `${device.id}-${kind.id}-${size}.png`;
          fs.writeFileSync(path.join(OUT, name), Buffer.from(result.data, 'base64'));
          rows.push({ device: device.label, notice: kind.label, size, words: size == 'small' ? kind.small : kind.large, name });
          console.log(name);
        }
      }
    } finally {
      browser.edge.kill();
      await sleep(1200);
      stopOwnEdge();
      await sleep(800);
    }
  }
} finally {
  stopOwnEdge();
  const lines = [
    `# Notice mock-ups (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`,
    '',
    'Every notice on every device it shows on, as saved in noticeLooks.json, over the last fight held (/game?notices).',
    'Made by the /notices tool\'s Submit (scripts/noticeMockups.mjs).',
    '',
    '| Device | Notice | Example | Words | Picture |',
    '| --- | --- | --- | --- | --- |',
    ...rows.map(row => `| ${row.device} | ${row.notice} | ${row.size} | ${row.words.replace(/\|/g, '\\|')} | [${row.name}](${row.name}) |`)
  ];
  fs.writeFileSync(path.join(OUT, 'README.md'), `${lines.join('\n')}\n`);
  console.log(`done: ${rows.length} mock-ups`);
}
