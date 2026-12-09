// Renders share.png (1200x630 link preview) and apple-touch-icon.png (180x180) into site/,
// using the game's own CSS and avatars in headless Chrome. Run: node tools/art.mjs
// With --gamepix it also writes dist/gamepix/{cover-1360x850,cover-600x800,icon-256}.png (GamePix asks for 1360x850 + 256x256)
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const ROOT = path.join(path.dirname(path.dirname(new URL(import.meta.url).pathname)), 'site');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((res, rej) => { let b = ''; chrome.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) res(m[0]); }); setTimeout(() => rej(new Error('chrome did not start')), 15000); });
const port = new URL(wsUrl).port;
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) wait[m.id]?.(m); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = m => r(m.result || m); ws.send(JSON.stringify({ id: i, method, params })); });
const sleep = t => new Promise(r => setTimeout(r, t));
const ev = async s => { const r = await send('Runtime.evaluate', { expression: s, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
const size = (w, h, dpr = 1) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: false });
const GPX = process.argv.includes('--gamepix');
const GPX_DIR = path.join(ROOT, '..', 'dist', 'gamepix'); if (GPX) fs.mkdirSync(GPX_DIR, { recursive: true });
const png = async (f, dir = ROOT) => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(dir, f), Buffer.from(r.data, 'base64')); console.log('wrote', path.relative(path.join(ROOT, '..'), path.join(dir, f))); };
const ENVELOPE = (px, fill) => '<svg viewBox="0 0 64 64" style="width:' + px + 'px;height:' + px + 'px;transform:rotate(-8deg);filter:drop-shadow(' + Math.max(4, Math.round(px / 45)) + 'px ' + Math.max(4, Math.round(px / 45)) + 'px 0 #1c1640)"><rect x="5" y="13" width="54" height="38" rx="8" fill="' + fill + '" stroke="#1c1640" stroke-width="5"/><path d="M8 17 L32 36 L56 17" fill="none" stroke="#1c1640" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>';

await send('Page.enable'); await send('Runtime.enable');
await size(1200, 630);
await send('Page.navigate', { url: 'file://' + path.join(ROOT, 'index.html') + '?day=1' });
for (let i = 0; i < 40 && !(await ev("document.readyState==='complete' && !!window.RA").catch(() => false)); i++) await sleep(250);
await ev('document.fonts.ready.then(()=>1)'); await sleep(400);

// ---- share image ----
await ev(`(() => {
  const A = k => RA_AV.avatar(k);
  const card = (k, name, role, text, ok, rot) => '<div class="rule ' + (ok ? 'pass' : 'fail') + '" style="width:520px;transform:rotate(' + rot + 'deg);grid-template-columns:58px 1fr 44px">' +
    '<div class="av" style="width:58px;height:58px">' + A(k) + '</div><div class="body"><div class="who"><span class="name" style="font-size:18px">' + name + '</span><span class="role" style="font-size:15px">' + role + '</span></div>' +
    '<div class="text" style="font-size:19px">' + text + '</div></div><div class="status">' + (ok ? '✓' : '✗') + '</div></div>';
  document.body.innerHTML = '<div id="art" style="width:1200px;height:630px;overflow:hidden;padding:0 46px 0 58px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between">' +
    '<div style="width:560px">' +
      '<div style="display:flex;align-items:center;gap:14px"><svg viewBox="0 0 64 64" style="width:84px;height:84px;transform:rotate(-8deg);filter:drop-shadow(4px 4px 0 #1c1640)"><rect x="5" y="13" width="54" height="38" rx="8" fill="#fff" stroke="#1c1640" stroke-width="5"/><path d="M8 17 L32 36 L56 17" fill="none" stroke="#1c1640" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>' +
      '<h1 class="title" style="font-size:84px;line-height:.95;text-align:left">Can I Leave<br><b>Early?</b></h1></div>' +
      '<div class="quote" style="font-size:36px;margin:24px 0 0;padding:2px 18px">“Can I leave early on Friday?”</div>' +
      '<p style="font-family:var(--display);font-weight:800;font-size:34px;line-height:1.15;margin:30px 0 0">24 approvers. One email.<br><span style="color:#ff4f9a;text-shadow:2px 2px 0 #1c1640">New rules every day.</span></p>' +
      '<div style="display:flex;margin:28px 0 0 4px">' + ['priya','tomasz','mei','noor','felix','yuki','dee','printer','margot'].map(k => '<span class="mini-av" style="width:54px;height:54px;margin-right:-8px">' + A(k) + '</span>').join('') + '</div>' +
      '<p style="font-weight:900;font-size:20px;margin:18px 0 0;opacity:.75">A daily puzzle by Little Mischief Studio</p>' +
    '</div>' +
    '<div style="display:flex;flex-direction:column;gap:22px;align-items:flex-end">' +
      card('ines', 'Inès Duarte', 'Legal', '<b>No word may start with S.</b> Don\\'t ask.', false, 2) +
      card('biscuit', 'Biscuit', 'The CEO\\'s dog', 'Email must contain <b>🐶</b>.', true, -1.5) +
      card('tick', 'Tick', 'The wall clock', 'Include the <b>current minute</b>. It changes. So must you.', false, 1.5) +
      card('olu', 'Olu Adeyemi', 'Finance', 'All the <b>digits</b> must add up to exactly <b>38</b>.', true, -2) +
    '</div></div>';
})()`);
await sleep(500); await png('share.png');

if (GPX) {
  // landscape cover 1360x850: same artwork laid out at 1200x750, rendered at 1.1333x
  await size(1200, 750, 1360 / 1200);
  await ev(`(() => { const a = document.getElementById('art'); a.style.width = '1200px'; a.style.height = '750px'; a.style.padding = '0 52px 0 64px'; })()`);
  await sleep(300); await png('cover-1360x850.png', GPX_DIR);
  await size(600, 800);
  // portrait cover
  await ev(`(() => {
    const A = k => RA_AV.avatar(k);
    const card = (k, name, role, text, ok, rot) => '<div class="rule ' + (ok ? 'pass' : 'fail') + '" style="width:500px;transform:rotate(' + rot + 'deg);grid-template-columns:54px 1fr 42px;margin:0 auto;text-align:left">' +
      '<div class="av" style="width:54px;height:54px">' + A(k) + '</div><div class="body"><div class="who"><span class="name" style="font-size:17px">' + name + '</span><span class="role" style="font-size:14px">' + role + '</span></div>' +
      '<div class="text" style="font-size:18px">' + text + '</div></div><div class="status">' + (ok ? '✓' : '✗') + '</div></div>';
    document.body.innerHTML = '<div style="width:600px;height:800px;overflow:hidden;box-sizing:border-box;padding:44px 40px 0;text-align:center">' +
      '<div style="display:flex;align-items:center;justify-content:center;gap:16px">${ENVELOPE(96, '#fff')}' +
      '<h1 class="title" style="font-size:72px;line-height:.92;text-align:left;margin:0">Can I Leave<br><b>Early?</b></h1></div>' +
      '<div class="quote" style="font-size:30px;margin:28px auto 0;display:inline-block;padding:2px 16px">“Can I leave early on Friday?”</div>' +
      '<p style="font-family:var(--display);font-weight:800;font-size:30px;line-height:1.15;margin:24px 0 26px">24 approvers. One email.<br><span style="color:#ff4f9a;text-shadow:2px 2px 0 #1c1640">New rules every day.</span></p>' +
      '<div style="display:flex;flex-direction:column;gap:18px">' +
        card('biscuit', 'Biscuit', 'The CEO\\'s dog', 'Email must contain <b>🐶</b>.', true, -1.5) +
        card('tick', 'Tick', 'The wall clock', 'Include the <b>current minute</b>. It changes. So must you.', false, 1.5) +
      '</div>' +
      '<div style="display:flex;justify-content:center;margin:30px 0 0">' + ['priya','tomasz','mei','noor','felix','yuki','dee','printer','margot'].map(k => '<span class="mini-av" style="width:52px;height:52px;margin-right:-8px">' + A(k) + '</span>').join('') + '</div>' +
    '</div>';
  })()`);
  await sleep(400); await png('cover-600x800.png', GPX_DIR);
  // square icon
  await size(256, 256);
  await ev(`document.body.style.background='#3d5afe';document.body.style.backgroundImage='none';document.body.innerHTML='<div style="width:256px;height:256px;display:grid;place-items:center">${ENVELOPE(196, '#ffe45c')}</div>'`);
  await sleep(300); await png('icon-256.png', GPX_DIR);
}

// ---- home-screen icon ----
await size(180, 180);
await ev(`document.body.style.background='#3d5afe';document.body.style.backgroundImage='none';document.body.innerHTML='<div style="width:180px;height:180px;display:grid;place-items:center"><svg viewBox="0 0 64 64" style="width:138px;height:138px;transform:rotate(-8deg);filter:drop-shadow(5px 5px 0 #1c1640)"><rect x="5" y="13" width="54" height="38" rx="8" fill="#ffe45c" stroke="#1c1640" stroke-width="5"/><path d="M8 17 L32 36 L56 17" fill="none" stroke="#1c1640" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg></div>'`);
await sleep(300); await png('apple-touch-icon.png');

ws.close(); chrome.kill('SIGKILL'); await sleep(300);
fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
process.exit(0);
