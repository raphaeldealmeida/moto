#!/usr/bin/env node
// Tela cheia da moto em 3D (P69): entra e sai em "Só a moto", "Peças por dentro" e na comparação, no computador e em 390 px, com toque de verdade
// (tela cheia do navegador) e onde o navegador não oferece (iPhone: só pelo estilo). Uso: node tests/moto-cheia.mjs <endereço base, com /moto/>
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const B = process.argv[2] ?? 'http://localhost:5173/moto/', porta = 20000 + process.pid % 12000, perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'cheia-')), d = (ms) => new Promise((r) => setTimeout(r, ms));
const ch = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
let t, falhas = 0; for (let i = 0; i < 60 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((x) => x.type === 'page'); } catch { /* subindo */ } await d(200); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let n = 0; const P = new Map(), erros = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { P.get(m.id)?.(m); P.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push(m.params.args.map((a) => a.value ?? a.description).join(' ')); });
const c = (method, params = {}) => new Promise((r) => { const id = ++n; P.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (x) => { const r = await c('Runtime.evaluate', { expression: `(()=>{${x}})()`, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
const ok = (b, x) => { if (!b) falhas++; console.log(b ? '✓' : '✗', x); };
const tocar = async (sel) => { const [x, y] = await js(`const b=document.querySelector('${sel}');b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`); for (const type of ['mousePressed', 'mouseReleased']) await c('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await d(700); };
const esc = async () => { for (const type of ['keyDown', 'keyUp']) await c('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await d(500); };
const estado = () => js(`const m=document.querySelector('.moto-tela'),r=m.getBoundingClientRect(),p=document.querySelector('.palco-moto').getBoundingClientRect(),v=document.querySelector('.palco-moto canvas').getBoundingClientRect(),b=document.querySelector('.moto-cheia-b').getBoundingClientRect();return {cheia:m.classList.contains('moto-cheia'),nativa:!!document.fullscreenElement,cobre:r.x<=0&&r.y<=0&&r.right>=innerWidth&&r.bottom>=innerHeight,parte:p.height/innerHeight,tela:Math.abs(v.width-p.width)<4,botao:b.x>=0&&b.right<=innerWidth&&b.y>=0,larga:document.documentElement.scrollWidth<=innerWidth}`);
await c('Page.enable'); await c('Runtime.enable');
for (const [w, h] of [[1300, 880], [390, 844]]) for (const nativa of [true, false]) {
  await c('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }); await c('Page.navigate', { url: 'about:blank' }); await c('Page.navigate', { url: `${B}pecas/#MOTO` });
  for (let i = 0; i < 40; i++) { await d(300); if (await js(`return !!document.querySelector('.moto-cheia-b')&&!!document.querySelector('.palco-moto canvas')`)) break; } await d(1500);
  if (!nativa) await js('Element.prototype.requestFullscreen=undefined');
  for (const [nome, antes] of [['Só a moto', '[data-modo="moto"]'], ['Peças por dentro', '[data-modo="pecas"]'], ['Comparar com a foto', '[data-compara]']]) {
    if (nome.startsWith('Comparar')) await tocar('[data-modo="moto"]'); await tocar(antes); await d(900); await tocar('.moto-cheia-b'); await d(600); const e = await estado(), min = nome.startsWith('Comparar') ? (w < 500 ? 0.25 : 0.6) : 0.5;
    ok(e.cheia && e.cobre && e.nativa === nativa && e.parte > min && e.tela && e.botao && e.larga, `${w} px, ${nativa ? 'tela cheia do navegador' : 'sem ela (iPhone)'}, ${nome}: entra ${JSON.stringify(e)}`);
    if (nativa || nome === 'Só a moto') await tocar('.moto-cheia-b'); else await esc(); for (let k = 0; k < 20 && (await estado()).cheia; k++) await d(150); const s = await estado(); ok(!s.cheia && !s.nativa && s.larga, `   sai ${nativa || nome === 'Só a moto' ? 'pelo botão' : 'com Esc'}`);
  }
}
ok(erros.length === 0, `console sem erros ${erros.slice(0, 3).join(' | ')}`); ws.close(); ch.kill(); await d(500); fs.rmSync(perfil, { recursive: true, force: true }); console.log(falhas ? `${falhas} falhas` : 'tudo certo'); process.exit(falhas ? 1 : 0);
