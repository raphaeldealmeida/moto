#!/usr/bin/env node
// Assuntos ligados entre os módulos: percorre os passos e as peças de cada aula, abre o destino de cada link e confere a volta.
// Uso: depois de montar o site (.github/montar-site.sh), node tests/assuntos.mjs <pasta> [--fotos <pasta>]
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { ASSUNTOS, AULAS, PONTOS, TRECHOS, enderecoRota, ligacoesDe } from '../comum/assuntos.js';
const D = path.resolve(process.argv[2] ?? '_site'), iF = process.argv.indexOf('--fotos'), FOTOS = iF > 0 ? path.resolve(process.argv[iF + 1]) : null;
if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const sv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const a = path.join(D, p.replace('/moto/', '')); if (!fs.existsSync(a) || !fs.statSync(a).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(a)] ?? 'application/octet-stream' }); fs.createReadStream(a).pipe(r); });
await new Promise((r) => sv.listen(0, '127.0.0.1', r));
const B = `http://127.0.0.1:${sv.address().port}/moto/`, porta = 20000 + process.pid % 12000, dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const ch = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${porta}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'assuntos-'))}`, 'about:blank'], { stdio: 'ignore' });
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${porta}/json/version`)).ok) break; } catch { await dorme(150); } }
let falhas = 0, conferidos = 0; const ok = (b, t) => { conferidos++; if (!b) { falhas++; console.log('✗', t); } };
async function aba() {
  const t = await (await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const P = new Map(), erros = [];
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { P.get(m.id)?.(m); P.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description ?? 'erro'); });
  const c = (method, params = {}) => new Promise((r) => { const id = ++n; P.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await c('Page.enable'); await c('Runtime.enable'); await c('Emulation.setDeviceMetricsOverride', { width: 375, height: 800, deviceScaleFactor: 1, mobile: true });
  const js = async (x) => { const r = await c('Runtime.evaluate', { expression: `(async()=>{const espera=async(f,ms=12000)=>{const t=Date.now();while(Date.now()-t<ms){const v=f();if(v)return v;await new Promise(r=>setTimeout(r,60))}return null};${x}})()`, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return { erro: r.result.exceptionDetails.exception?.description }; return r.result?.result.value; };
  return { js, erros, ir: async (u) => { erros.length = 0; await c('Page.navigate', { url: 'about:blank' }); await c('Page.navigate', { url: B + u }); await dorme(250); },
    foto: async (f) => FOTOS && fs.writeFileSync(`${FOTOS}/${f}.png`, Buffer.from((await c('Page.captureScreenshot', { format: 'png' })).result.data, 'base64')) };
}
const hrefs = (ls) => ls.map(([r, t]) => `${enderecoRota(r, '/moto/')}|${t}`);
const LER = `[...document.querySelectorAll(SEL)].map(a=>new URL(a.href).pathname+new URL(a.href).hash+'|'+a.textContent)`;
const tarefas = [];
for (const n of Object.keys(AULAS)) tarefas.push(async (a) => {
  const l = ligacoesDe({ aula: n === 'motor' ? n : Number(n) }), total = l.pecas.length + l.guias.length + l.testes.length, p = PONTOS[n];
  await a.ir(`aulas/${AULAS[n][0]}`);
  const r = await a.js(`await espera(()=>document.querySelector('.fim-aula,#fim-aula'));await espera(()=>document.querySelector('.assuntos')||${!total},4000);await new Promise(r=>setTimeout(r,500));
    const ler=(SEL)=>${LER},o={faixa:document.querySelectorAll('.assuntos a').length,passos:{},pecas:{},larg:document.documentElement.scrollWidth};
    const st=document.querySelector('#steps');if(${!!p}){for(let i=0;i<st.children.length;i++){st.children[i].click();await new Promise(r=>setTimeout(r,60));o.passos[i+1]=ler('#stepText + .no-ponto a')}
    for(const nome of ${JSON.stringify(Object.keys(p?.pecas ?? {}))}){const e=[...document.querySelectorAll('[data-part],[aria-label],.dot,#chips button,svg [data-id],svg g')].find(x=>x.getAttribute('aria-label')===nome||x.textContent.replace(/^\\d+/,'')===nome);if(!e){o.pecas[nome]=null;continue}
      e.dispatchEvent(new MouseEvent('click',{bubbles:true}));await new Promise(r=>setTimeout(r,60));o.pecas[nome]=ler('.no-ponto.da-peca a')}}return o`);
  if (r?.erro || !r) return ok(false, `aula ${n}: ${r?.erro}`);
  ok(r.faixa === total, `aula ${n}: faixa com ${r.faixa} links, esperados ${total}`); ok(r.larg <= 375, `aula ${n}: largura ${r.larg}`);
  if (p) { for (const [i, v] of Object.entries(r.passos)) ok(String(v) === String(hrefs(p.passos[i] ?? [])), `aula ${n}, passo ${i}: ${v}`); for (const [k, v] of Object.entries(r.pecas)) ok(String(v) === String(hrefs(p.pecas[k])), `aula ${n}, peça ${k}: ${v}`); }
  ok(!a.erros.length, `aula ${n}: ${a.erros[0]}`);
  if (['6', '12', 'motor'].includes(n)) { await a.js(`document.querySelector('.assuntos')?.scrollIntoView({block:'center'})`); await a.foto(`aula-${n}`); if (n === '6') { await a.js(`document.querySelector('#steps').children[3].click();document.querySelector('#stepText').scrollIntoView({block:'center'})`); await dorme(200); await a.foto('aula-6-passo'); } }
});
tarefas.push(async (a) => {   // sair do passo 4 e voltar, pelo botão Voltar e pelo link "Aula 6"
  const passo = `await new Promise(r=>setTimeout(r,600));return [...document.querySelectorAll('#steps>*')].findIndex(b=>b.classList.contains('on'))+1`;
  const sair = async () => { await a.js(`await espera(()=>document.querySelector('.no-ponto'));document.querySelectorAll('#steps>*')[3].click();await new Promise(r=>setTimeout(r,100));setTimeout(()=>document.querySelector('#stepText + .no-ponto a').click(),30)`); await dorme(1500); };
  await a.ir('aulas/06-arrefecimento.html'); await sair(); await a.js(`setTimeout(()=>history.back(),30)`); await dorme(1200); ok(await a.js(passo) === 4, 'Voltar não devolve ao passo 4');
  await sair(); await a.js(`(await espera(()=>document.querySelector('.ver3d a'))).click()`); await dorme(1200); ok(await a.js(passo) === 4, '"Aula 6" não devolve ao passo 4');
  await a.js(`(document.querySelector('[data-part="radiator"],[aria-label="Radiador"]')||[...document.querySelectorAll('#chips button')].find(b=>b.textContent==='Radiador'))?.dispatchEvent(new MouseEvent('click',{bubbles:true}));await new Promise(r=>setTimeout(r,200));document.querySelector('.da-peca').scrollIntoView({block:'center'})`); await a.foto('aula-6-peca');
});
const rotas = [...new Set([...ASSUNTOS.flatMap((x) => [...x.pecas, ...x.guias, ...x.testes]), ...Object.values(PONTOS).flatMap((p) => [...Object.values(p.passos), ...Object.values(p.pecas)].flat().map(([r]) => r)), 'CAT/arref.radiador', 'CAT/p04.2'])];
for (const rota of rotas) tarefas.push(async (a) => {
  const l = ligacoesDe(rota), total = Object.values(l).flat().length;
  await a.ir(enderecoRota(rota, ''));
  const r = await a.js(`const e=await espera(()=>[...document.querySelectorAll('.ver3d')].find(x=>x.textContent.includes('Entenda antes')));return {topo:e?.querySelectorAll('a[href*="/aulas/"]').length??0,faixa:document.querySelectorAll('.assuntos a').length,destaque:${rota.startsWith('MOTO/')}?!!(await espera(()=>/Em destaque/.test(document.body.textContent))):true,larg:document.documentElement.scrollWidth,ruins:[...document.querySelectorAll('.assuntos a')].filter(x=>x.getAttribute('href').startsWith('#')&&!x.hash).length}`);
  if (r?.erro || !r) return ok(false, `${rota}: ${r?.erro}`);
  ok(r.topo === l.aulas.length && r.topo > 0, `${rota}: ${r.topo} aulas no topo`); ok(r.faixa === total, `${rota}: faixa ${r.faixa}/${total}`); ok(r.destaque, `${rota}: peça não aparece em destaque`); ok(r.larg <= 375, `${rota}: largura ${r.larg}`); ok(!a.erros.length, `${rota}: ${a.erros[0]}`);
  if (/^MAN\/.*\//.test(rota)) { const y = await a.js(`await new Promise(r=>setTimeout(r,500));return [...document.querySelectorAll('.ficha-secao')].find(s=>s.querySelector('h3').textContent===${JSON.stringify(TRECHOS[rota.split('/')[2]])}).getBoundingClientRect().top`); ok(y >= 0 && y < 300, `${rota}: o trecho abre a ${y}px do topo`); }
  if (rota === 'MOTO/p22.1') await a.foto('moto-p22');
  if (['F5-TREM', 'E017', 'MAN/trem_forca', 'CAT/arref.radiador'].includes(rota)) { await a.foto(`topo-${rota.replace(/\W/g, '_')}`); await a.js(`document.querySelector('.assuntos').scrollIntoView({block:'center'})`); await dorme(300); await a.foto(`fim-${rota.replace(/\W/g, '_')}`); }
});
const t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, async () => { const a = await aba(); for (let t; (t = tarefas.shift());) await t(a); }));
console.log(`${conferidos} conferências (${Object.keys(AULAS).length} aulas, ${rotas.length} destinos), ${falhas} com problema, ${Math.round((Date.now() - t0) / 1000)} s`);
ch.kill(); sv.close(); process.exit(falhas ? 1 : 0);
