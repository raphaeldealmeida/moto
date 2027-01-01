#!/usr/bin/env node
// Navegação do site montado, como no Pages (/moto/): abre cada tela em computador e celular e confere barra, erros de console,
// arquivos que faltam, largura no celular, destino dos links e endereços antigos. Sem dependências (Node 22+, Chrome).
// Uso: (cd lab && npx vite build) && bash .github/montar-site.sh <pasta> && node tests/navegacao.mjs <pasta> [--fotos <pasta>]
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const site = path.resolve(process.argv[2] ?? '_site');
const iFotos = process.argv.indexOf('--fotos'), fotos = iFotos > 0 ? path.resolve(process.argv[iFotos + 1]) : null;
if (!fs.existsSync(path.join(site, 'pecas/index.html'))) { console.error(`${site} não tem o site montado`); process.exit(2); }
if (fotos) fs.mkdirSync(fotos, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const arquivoDe = (p) => { p = decodeURIComponent(p); if (!p.startsWith('/moto/')) return null; let a = path.join(site, p.slice(6)); if (p.endsWith('/')) a = path.join(a, 'index.html'); return a.startsWith(site) && fs.existsSync(a) && fs.statSync(a).isFile() ? a : null; };
const servidor = http.createServer((req, res) => {
  const a = arquivoDe(new URL(req.url, 'http://x').pathname);
  if (!a) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(a)] ?? 'application/octet-stream' }); fs.createReadStream(a).pipe(res);
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const origem = `http://127.0.0.1:${servidor.address().port}`, base = `${origem}/moto/`;

const porta = 9900 + Math.floor(Math.random() * 90), perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'nav-'));
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${porta}/json/version`)).ok) break; } catch { await dorme(200); } }

async function aba() {
  const t = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const pend = new Map(), a = { erros: [] };
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data), p = m.params;
    if (m.id) { pend.get(m.id)?.(m); pend.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') a.erros.push(`exceção: ${(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text).split('\n')[0]}`);
    if (m.method === 'Runtime.consoleAPICalled' && p.type === 'error') a.erros.push(`console: ${p.args.map((x) => x.value ?? x.description).join(' ').slice(0, 160)}`);
    if (m.method === 'Network.responseReceived' && p.response.status >= 400 && p.response.url.startsWith(origem) && !p.response.url.endsWith('/favicon.ico')) a.erros.push(`falta ${p.response.url.replace(origem, '')}`);
  });
  a.cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  a.js = async (expression) => { const r = await a.cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
  for (const d of ['Page', 'Runtime', 'Network']) await a.cdp(`${d}.enable`);
  return a;
}

const EXPERIMENTOS = Array.from({ length: 19 }, (_, i) => `E${String(i + 1).padStart(3, '0')}`);
const GUIAS = fs.readdirSync(path.join(site, 'dados/manutencao')).map((f) => f.replace('.json', ''));
const AULAS = fs.readdirSync(path.join(site, 'aulas')).filter((f) => f.endsWith('.html') && f !== 'index.html');
// Uma ficha com foto de manual, para conferir os links de origem (PDF na raiz do site).
const FICHAS = fs.readdirSync(path.join(site, 'dados/catalogo')).flatMap((f) => Object.values(JSON.parse(fs.readFileSync(path.join(site, 'dados/catalogo', f), 'utf8'))).flat()).filter((p) => p?.id && p.fotos?.some((x) => x.documento)).slice(0, 3).map((p) => p.id);
// [endereço, módulo marcado na barra]
const TELAS = [['', 'Início'], ['simuladores/', 'Simuladores'], ['simuladores/cameras/', 'Simuladores'], ['aulas/', 'Aulas'], ['pecas/', 'Peças'], ['manutencao/', 'Manutenção'], ['lab/', 'Laboratório'],
  ...AULAS.map((f) => [`aulas/${f}`, 'Aulas']), ...EXPERIMENTOS.map((e) => [`lab/#${e}`, 'Laboratório']), ['lab/#SENS', 'Laboratório'], ...GUIAS.map((g) => [`manutencao/#MAN/${g}`, 'Manutenção']),
  ...['CAT', 'CAT/lista', ...FICHAS.map((f) => `CAT/${f}`), 'CAT/carburada', 'MOTO', 'F5', 'F5/pinca', 'F5/legada', 'F5/legada/pinca', 'F5-TREM', 'F5-TREM/embreagem', 'F5-TREM/rampas', 'F5-TREM/cambio', 'F5-TREM/valvulas', 'F5-TREM/valvulas/tensor', 'F5-TREM/valvulas/tensor/separado', 'CAT/p05.9', 'CAT/p05.10', 'CAT/p05.12', 'CAT/p05.1', 'CAT/p05.8', 'CAT/p05.15', 'CAT/u4.3', 'CAT/u4.8', ...['p04.4', 'p08.8', 'freio.d.pinca', 'freio.t.pinca', 'p28.1', 'arref.termostato', 'oleo.valvula_alivio', 'injecao.injetor', 'eletrica.estator', 'p23.9', 'u5.2'].map((f) => `CAT/${f}`), 'F5-TREM/legada', 'F5-TREM/legada/embreagem', 'F5-TREM/legada/cambio', 'F5-TREM/legada/valvulas', 'F5-FREIOT', 'F5-FREIOT/pinca', 'F5-FREIOT/nova', 'F5-DIRECAO', 'F5-QUADRO', 'F5-SUSPT', 'F5-SUSPT/passeio', 'F5-SUSPT/legada', 'F5-SUSPT/legada/passeio', 'F5-ARREF', 'F5-ARREF/dentro', 'F5-ARREF/legada', 'F5-ARREF/legada/dentro', 'F5-OLEO', 'F5-OLEO/dentro', 'F5-OLEO/legada', 'F5-OLEO/legada/dentro', 'F5-ELET', 'F5-ELET/dentro', 'F5-ELET/partida', 'F5-ELET/mexer', 'F5-ELET/desmontar', 'F5-ELET/nova', 'F5-INJ', 'F5-INJ/dentro', 'F5-INJ/legada', 'F5-INJ/legada/dentro', 'F5-FOTO'].map((r) => [`pecas/#${r}`, 'Peças'])];
// [endereço antigo, onde deve chegar]
const ANTIGOS = [['lab/#CAT', 'pecas/#CAT'], ['lab/#CAT/lista', 'pecas/#CAT/lista'], ['lab/#MOTO', 'pecas/#MOTO'], ['lab/#MOTO?modo=dentro&sep=0.35', 'pecas/#MOTO?modo=dentro&sep=0.35'], ['lab/#F5-OLEO', 'pecas/#F5-OLEO'], ['lab/#MAN/motor', 'manutencao/#MAN/motor'],
  ['lab/#E005', 'lab/#E005'], ['pecas/#E017', 'lab/#E017'], ['glossario.html', 'aulas/glossario.html'], ['inicio/', '']];

const problemas = [];
const pronto = `new Promise(r=>{const t0=Date.now();(function f(){const c=document.querySelector('#conteudo');if((document.readyState==='complete'&&(!c||c.querySelector('h2')))||Date.now()-t0>12000)setTimeout(r,500);else setTimeout(f,60)})()})`;
async function tela(a, [end, modulo], celular) {
  await a.cdp('Emulation.setDeviceMetricsOverride', { width: celular ? 375 : 1280, height: 800, deviceScaleFactor: 1, mobile: celular });
  await a.cdp('Page.navigate', { url: 'about:blank' }); await dorme(40); a.erros.length = 0;
  await a.cdp('Page.navigate', { url: base + end }); await dorme(120); await a.js(pronto);
  const r = await a.js(`(()=>{const b=document.querySelector('#barra-site');const l=b?[...b.querySelectorAll('a')]:[];const R=l.map(x=>x.getBoundingClientRect());
    return {n:l.length,atual:b?.querySelector('[aria-current]')?.textContent,visivel:R.every(q=>q.width>30&&q.height>=30&&q.left>=0&&q.right<=${celular ? 375 : 'innerWidth'}+1),topo:b?.getBoundingClientRect().top,
    sobra:document.documentElement.scrollWidth-${celular ? 375 : 'innerWidth'},altura:document.documentElement.scrollHeight-innerHeight,h:!!document.querySelector('h1,h2'),links:[...document.querySelectorAll('a[href]')].map(x=>x.href)}})()`);
  const p = [...new Set(a.erros)];
  if (r.n !== 6 || !r.visivel || r.topo !== 0) p.push(`barra incompleta (${r.n} itens, visível ${r.visivel}, topo ${r.topo})`);
  if (r.atual !== modulo) p.push(`barra marca "${r.atual}"`);
  if (r.sobra > 1) p.push(`${r.sobra} px além da largura`);
  if (!r.h) p.push('sem título');
  for (const l of new Set(r.links)) if (l.startsWith(origem) && !arquivoDe(new URL(l).pathname)) p.push(`link quebrado ${l.replace(origem, '')}`);
  if (p.length) problemas.push(`${celular ? 'celular   ' : 'computador'} ${end || '/'}: ${p.slice(0, 6).join(' | ')}`);
  if (fotos) { const f = await a.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(fotos, `${(end || 'raiz').replace(/[^\w-]+/g, '_')}${celular ? '-cel' : ''}.png`), Buffer.from(f.result.data, 'base64')); }
}
async function antigo(a, [de, para]) {
  await a.cdp('Page.navigate', { url: 'about:blank' }); await dorme(40); await a.cdp('Page.navigate', { url: base + de });
  let onde; for (let i = 0; i < 40; i++) { await dorme(150); onde = await a.js('location.href').catch(() => ''); if (onde === base + para) break; }
  if (onde !== base + para) problemas.push(`antigo ${de}: chegou em ${onde}`);
}
const fila = [...TELAS.flatMap((t) => [(a) => tela(a, t, false), (a) => tela(a, t, true)]), ...ANTIGOS.map((t) => (a) => antigo(a, t))];
const total = fila.length, t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(10, Math.max(2, os.cpus().length - 4)) }, async () => { const a = await aba(); for (let f; (f = fila.shift());) await f(a).catch((e) => problemas.push(`falhou: ${e.message}`)); }));
// O Chrome ainda grava no perfil enquanto fecha: esperar ele sair (até 5 s). Sobra de pasta temporária não é falha de tela.
const saiu = new Promise((r) => chrome.once('exit', r)); chrome.kill(); servidor.close(); await Promise.race([saiu, dorme(5000)]);
try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (e) { console.log(`aviso: sobrou ${perfil} (${e.code})`); }
console.log(problemas.sort().join('\n') || 'nenhum problema');
console.log(`${total} conferências (${TELAS.length} telas em 2 tamanhos, ${ANTIGOS.length} endereços antigos), ${problemas.length} com problema, ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(problemas.length ? 1 : 0);
