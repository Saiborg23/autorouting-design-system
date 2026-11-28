// Drive headless Chrome over CDP: approval stills, scrub checks, MP4. Usage: node verify.mjs stills|scrub|video [--full|--quiet]
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const HERE = path.dirname(new URL(import.meta.url).pathname);
const mode = process.argv[2] || 'scrub', tone = process.argv.includes('--full') ? '-full' : process.argv.includes('--quiet') ? '-quiet' : '';
const PAGE = `file://${HERE}/dist/autorouting-demo${tone}.html?still`;
const STILLS = [['01a_landing_board', 0, .52], ['01b_landing_side_b', 0, .95], ['02_account', 1, .7], ['03a_upload_drop', 2, .36], ['03b_upload_parsed', 2, .9],
  ['04_estimate', 3, .8], ['05a_route_mid', 4, .4], ['05b_route_done', 4, .9], ['06a_studio_move', 5, .22], ['06b_studio_reroute', 5, .69], ['06c_studio_saved', 5, .92],
  ['07a_export_layers', 6, .42], ['07b_export_file', 6, .84], ['07c_lockup', 6, 1]];
const port = 9400 + Math.floor(Math.random() * 400);
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
const sleep = t => new Promise(r => setTimeout(r, t)); await sleep(2500);
const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}, errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
  if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console.error ' + JSON.stringify(d.params.args).slice(0, 200)); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.result.exceptionDetails) errs.push('eval: ' + r.result.exceptionDetails.text); return r.result.result?.value; };
const size = async (w, h, dpr) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: false });
const shot = async (file, fmt = 'png') => { const r = await send('Page.captureScreenshot', { format: fmt, quality: 95 }); fs.writeFileSync(file, Buffer.from(r.result.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
// Text checks: overlapping text boxes and text cut off by its own box, for visible text only.
const CHECK = `(() => { const out = []; const els = [...document.querySelectorAll('#stage *')].filter(n => n.children.length === 0 && n.textContent.trim() && !(n instanceof SVGElement));
  const eff = n => { let o = 1; for (let e = n; e && e.id !== 'stage'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; o *= +cs.opacity; } return o; };
  const vr = document.getElementById('view').getBoundingClientRect();
  const vis = els.filter(n => eff(n) > .6).map(n => ({ n, r: n.getBoundingClientRect() })).filter(o => o.r.width > 0);
  for (const o of vis) { const n = o.n; if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflow !== 'visible' && n.id !== 'url') out.push('cut off: ' + n.textContent.slice(0, 40)); }
  const inView = n => n.closest('#view'), scr = n => n.closest('.screen');
  for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const a = vis[i], b = vis[j]; if (a.n.contains(b.n) || b.n.contains(a.n)) continue;
    if (inView(a.n) && inView(b.n) && scr(a.n) !== scr(b.n)) continue;
    const clip = o => inView(o.n) ? { left: Math.max(o.r.left, vr.left), right: Math.min(o.r.right, vr.right), top: Math.max(o.r.top, vr.top), bottom: Math.min(o.r.bottom, vr.bottom) } : o.r;
    const A = clip(a), Bx = clip(b); const w = Math.min(A.right, Bx.right) - Math.max(A.left, Bx.left), h = Math.min(A.bottom, Bx.bottom) - Math.max(A.top, Bx.top);
    if (w > 2 && h > 2) out.push('overlap: "' + a.n.textContent.slice(0, 28) + '" x "' + b.n.textContent.slice(0, 28) + '"'); }
  return out; })()`;
await size(1440, 900, mode === 'stills' ? 2 : 1); await send('Page.navigate', { url: PAGE });
for (let i = 0; i < 50 && !(await ev('window.READY===true')); i++) await sleep(100);
const D = JSON.parse(await ev('JSON.stringify(window.DEMO)'));
const problems = [];
if (mode === 'stills') {
  const dir = `${HERE}/stills${tone}`; fs.mkdirSync(dir, { recursive: true });
  for (const [name, b, p] of STILLS) { const t = D.beats[b].start + D.beats[b].len * p; await ev(`window.seek(${t})`); await sleep(60); (await ev(CHECK)).forEach(x => problems.push(`${name}: ${x}`)); await shot(`${dir}/${name}.png`); }
  console.log('stills', STILLS.length, '->', dir);
} else if (mode === 'scrub') {
  const dir = `${HERE}/scrub${tone}`; fs.mkdirSync(dir, { recursive: true }); let n = 0;
  for (let t = 0; t < D.total; t += .75) { await ev(`window.seek(${t})`); await sleep(30); (await ev(CHECK)).forEach(x => problems.push(`t=${t.toFixed(2)}: ${x}`)); await shot(`${dir}/s${String(n++).padStart(3, '0')}.jpg`, 'jpeg'); }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', `${dir}/s*.jpg`, '-vf', 'scale=480:-1,tile=6x6', `${dir}/sheet_%d.jpg`]);
  console.log('scrub frames', n);
} else if (mode === 'video') {
  await size(1920, 1080, 1); await send('Page.navigate', { url: PAGE }); for (let i = 0; i < 50 && !(await ev('window.READY===true')); i++) await sleep(100);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ardemo-')); const N = Math.round(D.total * 30);
  for (let f = 0; f < N; f++) { await ev(`window.seek(${f / 30})`); await shot(`${tmp}/f${String(f).padStart(5, '0')}.png`); if (f % 300 === 0) console.log('frame', f, '/', N); }
  const out = `${HERE}/dist/autorouting-demo${tone}.mp4`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', `${tmp}/f%05d.png`, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', 'scale=1920:1080', '-movflags', '+faststart', out]);
  console.log('video ->', out, 'frames', N, 'tmp', tmp);
}
console.log('console errors:', errs.length ? errs : 'none'); console.log('text problems:', problems.length ? [...new Set(problems)].slice(0, 40) : 'none', problems.length);
ch.kill(); process.exit(0);
