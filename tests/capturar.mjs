#!/usr/bin/env node
// Captura de tela de uma página das aulas num Chrome/Chromium headless (sem dependências, Node 22+).
// Uso: node tests/capturar.mjs aulas/02-ciclo-4-tempos.html saida.png [--largura 1440] [--altura 900] [--escala 2]
//      [--tema creme|escuro] [--js "código para rodar antes da foto"] [--seletor "#stage"]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [pagina, saida] = process.argv.slice(2);
if (!pagina || !saida) { console.error('uso: node tests/capturar.mjs <página> <saída.png> [opções]'); process.exit(2); }
const opt = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const largura = +opt('largura', 1440), altura = +opt('altura', 900), escala = +opt('escala', 2), tema = opt('tema', 'creme'), js = opt('js', ''), seletor = opt('seletor', '');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css' };

const servidor = http.createServer((req, res) => {
  const p = path.join(raiz, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(raiz) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}`;
const porta = 9800 + Math.floor(Math.random() * 150);
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'aulas-foto-'));
let chrome;
for (const exe of [process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser'].filter(Boolean)) {
  try {
    chrome = spawn(exe, ['--headless=new', '--no-sandbox', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
    await new Promise((ok, no) => { chrome.once('error', no); setTimeout(ok, 700); });
    break;
  } catch { chrome = null; }
}
if (!chrome) { console.error('Chrome/Chromium não encontrado'); process.exit(2); }
let t;
for (let i = 0; i < 40 && !t; i++) { try { const r = await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) t = await r.json(); } catch {} await new Promise(r => setTimeout(r, 250)); }
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pend = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result || m); pend.delete(m.id); } });
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await cdp('Page.enable'); await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: escala, mobile: largura < 600 });
await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('aulas-tema', ${JSON.stringify(tema)}); } catch (e) {}` });
await cdp('Page.navigate', { url: `${base}/${pagina}` });
await new Promise(r => setTimeout(r, 1800));
if (js) await cdp('Runtime.evaluate', { expression: `(async () => { ${js} })()`, awaitPromise: true });
await new Promise(r => setTimeout(r, 400));
let clip;
if (seletor) {
  const r = await cdp('Runtime.evaluate', { expression: `JSON.stringify(document.querySelector(${JSON.stringify(seletor)}).getBoundingClientRect())`, returnByValue: true });
  const b = JSON.parse(r.result.value); clip = { x: b.x, y: b.y, width: b.width, height: b.height, scale: 1 };
}
const foto = await cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) });
fs.writeFileSync(saida, Buffer.from(foto.data, 'base64'));
console.log('salvo:', saida);
ws.close(); chrome.kill(); servidor.close();
try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 3 }); } catch {}
process.exit(0);
