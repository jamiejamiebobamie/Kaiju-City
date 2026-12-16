// Phase 4a: memory through a playthrough at a phone's size. Dev server (for the __kaiju handles), headless Edge.
// Walks every campaign section in order (showSection), waits in each, forces a GC, and samples: the JS heap, DOM
// counters, and every Edge process's private memory for this profile (renderer, GPU: decoded pictures live there).
// Then a fresh page straight into the last sections, to compare (growth that a fresh load doesn't have = held over).
// usage (with the dev server on 5199: npx vite --port 5199): node scripts/memwalk.mjs <out.json> [port] [base] [waitMs] [sections, eg 1,14]
// Results so far: media/memory-4a/ (phase 4a, 2026-12-16).
import { spawn, execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const [OUT, PORT = '9340', BASE = 'http://localhost:5199', WAIT = '9000', ONLY = ''] = process.argv.slice(2);
const ONLY_SET = ONLY ? ONLY.split(',').map(Number) : null;
const width = 667, height = 375;
// (its own Edge profile, in the gitignored media folder: never the everyday browser's. Only processes using it are stopped)
const profile = fileURLToPath(new URL('../media/memory-4a/edge-prof-mem', import.meta.url)).replace(/\\/g, '/');
// stops only the Edge processes using this script's own profile (never the everyday browser)
const stopOwnEdge = () => spawnSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*edge-prof-mem*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -ErrorAction SilentlyContinue }"]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const procMem = () => {
  // private bytes of every process of this profile, by its --type (browser has none)
  const ps = `Get-CimInstance Win32_Process | ? { $_.CommandLine -like '*edge-prof-mem*' } | % { $t = if ($_.CommandLine -match '--type=([a-z-]+)') { $matches[1] } else { 'browser' }; $p = Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue; if ($p) { "$t $($p.PrivateMemorySize64)" } }`;
  const out = execSync(`powershell -NoProfile -Command "${ps.replace(/"/g, '\\"')}"`, { encoding: 'utf8' });
  const byType = {};
  out.trim().split(/\r?\n/).filter(Boolean).forEach(line => { const [t, b] = line.trim().split(' '); byType[t] = (byType[t] || 0) + Number(b) / 1e6; });
  Object.keys(byType).forEach(k => { byType[k] = Math.round(byType[k]); });
  return byType;
};

const PROBE = `(() => {
  const live = new Set(); let rafs = 0, rafLive = 0; const ctxs = [];
  const si = window.setInterval, ci = window.clearInterval, raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
  window.setInterval = function (...a) { const id = si.apply(this, a); live.add(id); return id; };
  window.clearInterval = function (id) { live.delete(id); return ci.call(this, id); };
  const pending = new Set();
  window.requestAnimationFrame = function (cb) { rafs++; const id = raf.call(this, t => { pending.delete(id); cb(t); }); pending.add(id); return id; };
  window.cancelAnimationFrame = function (id) { pending.delete(id); return caf.call(this, id); };
  const AC = window.AudioContext; if (AC) window.AudioContext = function (...a) { const c = new AC(...a); ctxs.push(c); return c; }, window.AudioContext.prototype = AC.prototype;
  const canvases = []; let made = 0;
  const ce = Document.prototype.createElement;
  Document.prototype.createElement = function (tag, ...a) { const el = ce.call(this, tag, ...a); if (String(tag).toLowerCase() == 'canvas') { made++; canvases.push(new WeakRef(el)); } return el; };
  window.__probe = () => {
    let alive = 0, aliveMB = 0, detached = 0, detachedMB = 0, attachedMB = 0;
    canvases.forEach(ref => { const c = ref.deref(); if (!c) return; alive++; const mb = c.width * c.height * 4 / 1e6; aliveMB += mb; if (!c.isConnected) { detached++; detachedMB += mb; } else attachedMB += mb; });
    return { intervals: live.size, rafPending: pending.size, rafCalls: rafs, audioContexts: ctxs.length, canvasMade: made, canvasAlive: alive, canvasMB: Math.round(aliveMB), canvasOnPageMB: Math.round(attachedMB), canvasDetached: detached, canvasDetachedMB: Math.round(detachedMB) };
  };
})()`;
const open = async () => {
  const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let k = 0; k < 40 && !targets; k++) { await sleep(250); try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch {} }
  const page = targets.find(t => t.type == 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const waits = new Map();
  ws.addEventListener('message', event => { const msg = JSON.parse(event.data); if (msg.id && waits.has(msg.id)) { waits.get(msg.id)(msg); waits.delete(msg.id); } });
  const send = (method, params = {}) => new Promise(res => { const n = ++id; waits.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
  const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true, screenWidth: width, screenHeight: height });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: PROBE });
  await send('Performance.enable');
  const tap = async (x, y) => {
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await sleep(60);
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const sample = async label => {
    await send('HeapProfiler.collectGarbage');
    await sleep(800);
    const { result: { metrics } } = await send('Performance.getMetrics');
    const m = Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
    const dom = (await send('Memory.getDOMCounters')).result;
    const level = await evaluate('(() => { const gm = window.__kaijuGame; return gm && gm.level ? gm.level.id : null; })()');
    const imgs = await evaluate(`(() => { const all = [...document.images]; const bg = [...document.querySelectorAll('*')].filter(el => (el.style && el.style.backgroundImage || '').includes('url(')).length; return { img: all.length, imgLoaded: all.filter(i => i.complete && i.naturalWidth).length, bgStyled: bg, canvases: document.querySelectorAll('canvas').length, audio: document.querySelectorAll('audio').length }; })()`);
    const p1 = await evaluate('window.__probe ? window.__probe() : null');
    await sleep(2000);
    const p2 = await evaluate('window.__probe ? window.__probe() : null');
    const probe = p1 && p2 ? { intervals: p2.intervals, rafPending: p2.rafPending, rafPerSec: Math.round((p2.rafCalls - p1.rafCalls) / 2), audioContexts: p2.audioContexts, canvasMade: p2.canvasMade, canvasAlive: p2.canvasAlive, canvasMB: p2.canvasMB, canvasOnPageMB: p2.canvasOnPageMB, canvasDetached: p2.canvasDetached, canvasDetachedMB: p2.canvasDetachedMB } : null;
    const sheets = await evaluate('window.__kaijuSheets ? window.__kaijuSheets().map(url => url.split("/").pop()) : null');
    const row = { label, level, sheets, ...probe, jsHeapMB: Math.round(m.JSHeapUsedSize / 1e6), nodes: dom.nodes, listeners: dom.jsEventListeners, documents: dom.documents, ...imgs, proc: procMem() };
    console.log(JSON.stringify(row));
    return row;
  };
  return { edge, ws, send, evaluate, tap, sample };
};
const startGame = async (b, url) => {
  await b.send('Page.navigate', { url });
  for (let k = 0; k < 70; k++) {
    await sleep(500);
    const at = await b.evaluate(`(() => { const gm = window.__kaijuGame; return gm && gm.level ? gm.level.id : null; })()`);
    if (at && k > 50) return;
    await b.evaluate(`(() => { const b = [...document.querySelectorAll('button')].find(el => (el.textContent || '').trim().toUpperCase() == 'PLAY'); if (b) b.click(); window.__kaijuChooseAvatar && window.__kaijuChooseAvatar('guy'); return true; })()`);
    if (k == 12) await b.tap(90, 165);
    if (k == 22) for (const [x, y] of [[155, 70], [250, 85], [315, 245]]) { await b.tap(x, y); await sleep(400); }
    if (k == 28 || k == 34) await b.tap(538, 329);
  }
};
stopOwnEdge(); // (any left from a run before: the profile's in use otherwise)
const rows = { walk: [], fresh: [] };
const SECTIONS = 19;
let b = await open();
try {
  await b.send('Page.navigate', { url: `${BASE}/?device=phone` });
  await sleep(6000);
  rows.walk.push(await b.sample('landing'));
  await startGame(b, `${BASE}/game?device=phone`);
  await sleep(3000);
  rows.walk.push(await b.sample('first fight'));
  for (let index = 1; index < SECTIONS; index++) {
    if (ONLY_SET && !ONLY_SET.includes(index)) continue;
    await b.evaluate(`(() => { window.__kaiju && window.__kaiju.showSection(${index}); return true; })()`);
    // through the call: Continue, the first choice
    for (let k = 0; k < Number(WAIT) / 500; k++) { await sleep(500); if (k % 3 == 0) await b.tap(538, 340); if (k % 3 == 1) await b.tap(200, 345); }
    rows.walk.push(await b.sample(`section ${index}`));
    { const { result } = await b.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${OUT}.s${index}.png`, Buffer.from(result.data, 'base64')); }
    fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
  }
  // a fresh page: straight to the Lab fight and the final battle, for the same numbers without the walk before
  b.edge.kill(); await sleep(1500);
  stopOwnEdge();
  await sleep(1500);
  for (const index of [16, 17]) {
    b = await open();
    await startGame(b, `${BASE}/game?device=phone`);
    await sleep(3000);
    rows.fresh.push(await b.sample('fresh first fight'));
    await b.evaluate(`(() => { window.__kaiju && window.__kaiju.showSection(${index}); return true; })()`);
    for (let k = 0; k < Number(WAIT) / 500; k++) { await sleep(500); if (k % 3 == 0) await b.tap(538, 340); if (k % 3 == 1) await b.tap(200, 345); }
    rows.fresh.push(await b.sample(`fresh section ${index}`));
    b.edge.kill(); await sleep(1500);
    stopOwnEdge();
    await sleep(1500);
  }
  fs.writeFileSync(OUT, JSON.stringify(rows, null, 1));
} finally {
  try { b.edge.kill(); } catch {}
  stopOwnEdge();
}
