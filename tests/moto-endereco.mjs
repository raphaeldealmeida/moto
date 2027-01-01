#!/usr/bin/env node
// O endereço que guarda a visão da moto inteira (P120), no Chrome: mexe na tela, espera o endereço, abre esse endereço em outra página do mesmo tamanho e compara
// câmera e imagem, ponto a ponto; depois janela de outra proporção, colar na mesma aba, botão "voltar", endereço estragado e "Copiar link desta visão".
// Uso: node tests/moto-endereco.mjs <endereço base, com /moto/> [1300|390] [--fotos <pasta>]. GPU=1 usa a placa de vídeo, bem mais rápido.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arg = process.argv.slice(2), iF = arg.indexOf('--fotos'), FOTOS = iF >= 0 ? path.resolve(arg.splice(iF, 2)[1]) : null, B = arg[0] ?? 'http://localhost:5173/moto/', SO = +arg[1] || 0; if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
const porta = 20000 + process.pid % 12000, perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'endereco-')), d = (ms) => new Promise((r) => setTimeout(r, ms));
const ch = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--hide-scrollbars', ...(process.env.GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']), `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => ch.kill()); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
let alvo, falhas = 0; for (let i = 0; i < 60 && !alvo; i++) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((x) => x.type === 'page'); } catch { /* subindo */ } await d(200); }
const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r)); let n = 0; const P = new Map(), erros = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { P.get(m.id)?.(m); P.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push(m.params.args.map((a) => a.value ?? a.description).join(' ')); });
const c = (method, params = {}) => new Promise((r) => { const id = ++n; P.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (x) => { const r = await c('Runtime.evaluate', { expression: `(async()=>{${x}})()`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
const ok = (b, x) => { if (!b) falhas++; console.log(b ? '✓' : '✗', x); };
const hash = () => js('return location.hash');
/** Espera carregar e parar: a casca e as malhas chegaram, e câmera, endereço e cena ficaram 45 quadros sem mudar (conta quadros, e não tempo: por software são poucos por segundo). */
const parada = () => js(`const P=()=>document.querySelector('.palco-moto'),t0=Date.now();let a='',q=0;while(Date.now()-t0<120000){await new Promise(requestAnimationFrame);const p=P();if(!p||!p.dataset.camera||/Carregando a moto/.test(p.closest('.moto-tela').textContent)||p.dataset.dentro==='chegando'){q=0;continue}const b=p.dataset.camera+location.hash;q=b===a?q+1:0;a=b;if(q===1)p.__t=performance.now();if(q>=45&&performance.now()-p.__t>1500)return p.dataset.camera.split(' ').map(Number)}throw new Error('a cena não parou')`);
const tamanho = (w, h) => c('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
const abrir = async (h) => { await c('Page.navigate', { url: 'about:blank' }); await c('Page.navigate', { url: `${B}pecas/${h}` }); await d(300); return parada(); };
/** Foto da janela, com o palco no meio e sem o ponteiro em cima. */
const foto = async (nome) => { await c('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 1 }); await js(`document.querySelector('.moto-tela').scrollIntoView({block:'start',behavior:'instant'});await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)`); const x = (await c('Page.captureScreenshot', { format: 'png' })).result.data; if (FOTOS) fs.writeFileSync(path.join(FOTOS, `${nome}.png`), Buffer.from(x, 'base64')); return x; };
/** % de pontos com diferença visível (mais de 2 % em alguma cor), contada no próprio Chrome. */
/** Compara a um quarto do tamanho: o arredondamento do endereço (centésimos de mm) acende pontos soltos na borda dos contornos; uma peça a mais ou fora do lugar continua aparecendo. */
const diferenca = (a, b) => js(`const le=async(s)=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const k=document.createElement('canvas');k.width=i.width>>2;k.height=i.height>>2;const g=k.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,k.width,k.height);return g.getImageData(0,0,k.width,k.height)};const A=await le('${a}'),B=await le('${b}');if(A.width!==B.width||A.height!==B.height)return 100;let q=0;for(let i=0;i<A.data.length;i+=4)if(Math.max(Math.abs(A.data[i]-B.data[i]),Math.abs(A.data[i+1]-B.data[i+1]),Math.abs(A.data[i+2]-B.data[i+2]))>5)q++;return 400*q/A.data.length`);
const clicar = (s) => js(`document.querySelector('${s}').click()`), regua = (k, v) => js(`const e=document.querySelector('[data-k="${k}"]');e.value='${v}';e.dispatchEvent(new Event('input',{bubbles:true}))`);
const palco = () => js(`const e=document.querySelector('.palco-moto canvas');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]`), rato = (type, x, y, o = {}) => c('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...o });
const girar = async (dx, dy) => { const [x, y, w, h] = await palco(), X = x + w / 2, Y = y + h / 2; await rato('mousePressed', X, Y); for (let i = 1; i <= 5; i++) await rato('mouseMoved', X + (dx * i) / 5, Y + (dy * i) / 5, { buttons: 1 }); await rato('mouseReleased', X + dx, Y + dy); };
const dois = async (fx, fy) => { await parada(); const [x, y, w, h] = await palco(); for (const k of [1, 2]) { await rato('mousePressed', x + fx * w, y + fy * h, { clickCount: k }); await rato('mouseReleased', x + fx * w, y + fy * h, { clickCount: k }); await d(60); } };
await c('Page.enable'); await c('Runtime.enable'); const origem = new URL(B).origin;
const CASOS = [
  ['montada, preta e girada', '#MOTO', async () => { await clicar('[data-cor="preta"]'); await girar(90, 25); }],
  ['por dentro, separada, transparente e girada', '#MOTO', async () => { await clicar('[data-modo="pecas"]'); await parada(); await regua('ex', 0.35); await regua('op', 0.2); await girar(-80, 20); }],
  ['motor de perto', '#MOTO', async () => { await clicar('[data-perto="motor"]'); }],
  ['dois cliques na roda traseira', '#MOTO', async () => { await clicar('[data-vista="dir"]'); await dois(0.25, 0.68); }],
  ['peça em destaque, girada e separada', '#MOTO/u17.5', async () => { await regua('ex', 0.6); await girar(70, -20); }],
  ['peça em destaque, montada', '#MOTO/u15.1', async () => { await regua('ex', 0); }],
  ['comparando com a foto', '#MOTO', async () => { await clicar('[data-compara]'); await clicar('[data-passo="1"]'); }],
];
for (const [w, h] of [[1300, 880], [390, 844]].filter(([x]) => !SO || x === SO)) {
  await tamanho(w, h); console.log(`${w} px`); const feitos = {};
  for (const r of ['#MOTO', '#MOTO/u17.5']) { await abrir(r); ok(await hash() === r, `${r} aberta e parada: o endereço não muda`); }
  for (const [i, [nome, de, mexer]] of CASOS.entries()) {
    await abrir(de); const voltas = await js('return history.length'); await mexer(); const a = await parada(), fa = await foto(`${w}-${i + 1}-mexida`), H = await hash(); feitos[nome] = H;
    ok(H.startsWith(`${de}?`) && await js('return history.length') === voltas, `${nome}: ${H} (${H.length} letras, sem parada nova no "voltar")`);
    const b = await abrir(H), fb = await foto(`${w}-${i + 1}-aberta`), dist = Math.hypot(...[0, 1, 2].map((k) => a[k] - b[k])), dif = await diferenca(fa, fb); ok(dist < 0.001 && await hash() === H && dif < 0.5, `   aberta pelo endereço: câmera a ${(1000 * dist).toFixed(2)} mm, ${dif.toFixed(3)} % dos pontos diferentes`);
  }
  const V = feitos['por dentro, separada, transparente e girada'], U = feitos['peça em destaque, girada e separada'], ini = await abrir(V);
  await tamanho(w < 500 ? 844 : 700, w < 500 ? 390 : 900); await d(1200); const o = await parada();   // a janela leva uns quadros para mudar
  ok(o.slice(0, 6).every((x, k) => Math.abs(x - ini[k]) < 0.001) && Math.abs(o[7] - ini[7]) > 0.1, `outra proporção de janela (${ini[7]} → ${o[7]}): mesma câmera, mesmo ponto no centro`); await tamanho(w, h);
  // colar na mesma aba, trocar de página e voltar
  await abrir(V); const mesma = async (h2) => { await js(`document.querySelector('.palco-moto').__velho=1;location.hash=${JSON.stringify(h2)}`); await d(300); const p = await parada(); return { p, nova: await js(`return !document.querySelector('.palco-moto').__velho`) }; };
  const um = await mesma(U), so = await abrir(U); ok(um.nova && await hash() === U && Math.hypot(...[0, 1, 2].map((k) => um.p[k] - so[k])) < 0.001, 'colar outro endereço de visão na mesma aba abre a outra visão');
  await js(`document.querySelector('.moto-tela').__velho=1`); await girar(40, 0); await parada(); ok(await js(`return !!document.querySelector('.moto-tela').__velho`), 'o endereço que a própria página escreve não a remonta');
  const antes = await hash(); await js(`location.hash='#CAT/lista'`); await d(1500); ok(await hash() === '#CAT/lista', 'trocar de página: a visão velha não vai junto'); await js('history.back()'); await d(300); await parada(); ok(await hash() === antes, 'voltar: a visão que estava aberta');
  // endereço estragado
  const normal = await abrir('#MOTO'); for (const r of ['?cam=1,2', '?sep=7&modo=dentro', '?%E0%A4', `${V.slice(5).split('&alvo')[0]}`]) { const p = await abrir(`#MOTO${r}`); ok(await hash() === '#MOTO' && p.slice(0, 6).every((x, k) => Math.abs(x - normal[k]) < 0.001), `estragado (${r.slice(0, 40)}): a tela normal`); }
  // copiar: com permissão, em tela cheia, e sem permissão
  await abrir(U); await c('Browser.grantPermissions', { origin: origem, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }); await c('Emulation.setFocusEmulationEnabled', { enabled: true });
  const apertar = async () => { const [x, y] = await js(`const b=document.querySelector('.moto-copia-b');b.scrollIntoView({block:'nearest',behavior:'instant'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`); await rato('mousePressed', x, y); await rato('mouseReleased', x, y); await d(400); };
  const botoes = () => js(`const q=(s)=>document.querySelector(s).getBoundingClientRect(),a=q('.moto-copia-b'),b=q('.moto-cheia-b'),s=document.querySelector('.selo-destaque')?.getBoundingClientRect();return a.x>=0&&b.right<=innerWidth&&a.right<=b.x&&a.height>=${w < 500 ? 44 : 36}&&(!s||s.right<=a.x)&&document.documentElement.scrollWidth<=innerWidth`);
  for (const cheia of [false, true]) { if (cheia) { await clicar('.moto-cheia-b'); await parada(); } await apertar(); const r = await js(`return {lido:await navigator.clipboard.readText().catch((e)=>String(e)),href:location.href,aviso:document.querySelector('.moto-aviso').textContent}`); ok(r.lido === r.href && r.aviso === 'Link copiado' && await botoes(), `Copiar link${cheia ? ', em tela cheia' : ''}: ${r.aviso}; botões no lugar, sem cobrir o nome da peça`); await foto(`${w}-copiado${cheia ? '-cheia' : ''}`); }
  await js(`navigator.clipboard.writeText=()=>Promise.reject(new Error('negado'))`); await apertar(); ok(await js(`const e=document.querySelector('.moto-endereco'),i=e.querySelector('input'),r=e.getBoundingClientRect();return !e.hidden&&i.value===location.href&&document.activeElement===i&&i.selectionStart===0&&i.selectionEnd===i.value.length&&r.x>=0&&r.right<=innerWidth`), 'sem permissão: o endereço aparece, já selecionado'); await foto(`${w}-sem-permissao`);
  // tema escuro
  await js(`document.documentElement.dataset.tema='escuro'`); await d(300); await parada(); ok(await js(`const k=(e,p)=>getComputedStyle(document.querySelector(e))[p];return k('.moto-copia-b','color')!==k('.moto-copia-b','backgroundColor')&&k('.moto-endereco input','color')!==k('.moto-endereco input','backgroundColor')`), 'tema escuro: botão e endereço legíveis (olhe a foto)'); await foto(`${w}-escuro`);
}
ok(erros.length === 0, `console sem erros ${erros.slice(0, 3).join(' | ')}`); const saiu = new Promise((r) => ch.once('exit', r)); ws.close(); ch.kill(); await Promise.race([saiu, d(5000)]);
try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* sobra de pasta temporária não é falha */ } console.log(falhas ? `${falhas} falhas` : 'tudo certo'); process.exit(falhas ? 1 : 0);
