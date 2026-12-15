#!/usr/bin/env node
// Teste de fumaça das páginas: abre cada página num Chrome/Chromium headless e confere
// erros de console, etapas, peças clicáveis, teste rápido e leituras. Sem dependências (Node 22+).
// Uso: node tests/verificar.mjs [--chrome /caminho/do/chrome]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.pdf': 'application/pdf' };

const servidor = http.createServer((req, res) => {
  const p = path.join(raiz, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(raiz) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}`;

const arg = process.argv.indexOf('--chrome');
const candidatos = [arg > 0 && process.argv[arg + 1], process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser', 'chrome'].filter(Boolean);
const porta = 9300 + Math.floor(Math.random() * 500);
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'aulas-test-'));
let chrome, ultimoErro;
for (const exe of candidatos) {
  try {
    chrome = spawn(exe, ['--headless=new', '--no-sandbox', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
    await new Promise((ok, no) => { chrome.once('error', no); setTimeout(ok, 700); });
    break;
  } catch (e) { ultimoErro = e; chrome = null; }
}
if (!chrome) { console.error('Chrome/Chromium não encontrado:', ultimoErro?.message); process.exit(2); }

async function alvo() {
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) return r.json(); } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error('não conectou ao Chrome');
}
const t = await alvo();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let permitirExterno = false;
let id = 0; const pend = new Map(); let erros = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') erros.push('exceção: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push('console.error: ' + m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200));
  if (m.method === 'Network.requestWillBeSent' && !permitirExterno && /^https?:/.test(m.params.request.url) && !m.params.request.url.startsWith(base)) erros.push('pedido externo (a página deve funcionar offline): ' + m.params.request.url);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || '')) erros.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
});
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const avalia = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'erro na avaliação'); return r.result.result.value; };
await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Page.enable'); await cdp('Network.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

async function abrir(url, espera = 1500) {
  erros = [];
  await cdp('Page.navigate', { url });
  await new Promise(r => setTimeout(r, espera));
}

// Roteiro de interação feito dentro da página.
const ROTEIRO = `(async () => {
  const esp = ms => new Promise(r => setTimeout(r, ms));
  const falhas = []; const r = { etapas: 0, pecas: 0, perguntas: 0 };
  const q = s => [...document.querySelectorAll(s)];
  const abas = q('[role=tab]');
  for (const a of abas) { a.click(); await esp(60); if (!(document.getElementById('stepText') || {}).textContent?.trim()) falhas.push('etapa sem texto: ' + a.textContent.trim()); r.etapas++; }
  const pecas = q('#parts button, .partbtn, #partList button, [data-part], #labels .dot');
  for (const p of pecas.slice(0, 30)) { p.dispatchEvent(new MouseEvent('click', { bubbles: true })); await esp(30); if (!(document.getElementById('partInfo') || {}).textContent?.trim()) falhas.push('peça sem texto: ' + p.textContent.trim()); r.pecas++; }
  const qz = document.querySelector('#qz, #quizBody');
  if (qz) {
    const card = document.getElementById('quiz'); if (card) card.hidden = false;
    for (let k = 0; k < 12; k++) {
      const op = [...qz.querySelectorAll('.opts button')]; if (!op.length) break;
      op.find(b => b._ok)?.click(); r.perguntas++;
      if (!/Certo/.test(qz.textContent)) falhas.push('resposta certa não reconhecida (pergunta ' + (k + 1) + ')');
      const nx = [...qz.querySelectorAll('button')].find(b => /Próxima|resultado/.test(b.textContent)); if (!nx) break; nx.click();
    }
    if (!/Você acertou/.test(qz.textContent)) falhas.push('teste não terminou com pontuação');
  }
  if (document.getElementById('side') && !document.getElementById('calculos') && !/12-diagnostico/.test(location.pathname)) falhas.push('sem bloco "Como o cálculo funciona"');
  const tiles = q('#tiles .tile'); if (document.getElementById('tiles') && !tiles.length) falhas.push('sem leituras (tiles)');
  if (/NaN|undefined|Infinity/.test(document.body.innerText)) falhas.push('texto com NaN/undefined/Infinity: ' + (document.body.innerText.match(/.{0,30}(NaN|undefined|Infinity).{0,30}/) || [''])[0]);
  return { r, falhas };
})()`;

const aulas = fs.readdirSync(path.join(raiz, 'aulas')).filter(f => /^\d\d-.*\.html$/.test(f)).sort();
const outras = ['aulas/index.html', 'aulas/glossario.html', 'index.html'];
let ruins = 0;
const linha = (ok, nome, det) => { if (!ok) ruins++; console.log(`${ok ? '✓' : '✗'} ${nome}${det ? '  ' + det : ''}`); };

for (const f of aulas) {
  const nome = 'aulas/' + f;
  try {
    await abrir(`${base}/${nome}`);
    const res = await avalia(ROTEIRO);
    const probs = [...erros, ...res.falhas];
    linha(probs.length === 0, nome, probs.length ? probs.join(' | ') : `${res.r.etapas} etapas, ${res.r.pecas} peças, ${res.r.perguntas} perguntas`);
  } catch (e) { linha(false, nome, e.message); }
}
for (const f of outras) {
  try {
    permitirExterno = f === 'index.html'; // o simulador usa Tailwind e fontes por CDN
    await abrir(`${base}/${f}`, 1200);
    const links = await avalia(`[...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h && !h.startsWith('http') && !h.startsWith('#') && !h.startsWith('mailto'))`);
    const quebrados = [];
    for (const h of [...new Set(links)]) {
      const alvoUrl = new URL(h, `${base}/${f}`); const p = path.join(raiz, decodeURIComponent(alvoUrl.pathname));
      if (!fs.existsSync(p)) quebrados.push(h);
    }
    linha(erros.length === 0 && quebrados.length === 0, f, [...erros, ...quebrados.map(h => 'link quebrado: ' + h)].join(' | ') || `${links.length} links ok`);
  } catch (e) { linha(false, f, e.message); }
}

// Celular: nenhuma aula deve ter rolagem lateral da página.
await cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
for (const f of aulas) {
  try {
    await abrir(`${base}/aulas/${f}`, 1200);
    const w = await avalia('document.documentElement.scrollWidth');
    linha(w <= 376, `celular · aulas/${f}`, w > 376 ? `largura ${w}px passa da tela` : '');
  } catch (e) { linha(false, `celular · aulas/${f}`, e.message); }
}

ws.close(); chrome.kill(); servidor.close();
await new Promise(r => setTimeout(r, 500));
try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
console.log(ruins ? `\n${ruins} problema(s).` : '\nTudo certo.');
process.exit(ruins ? 1 : 0);
