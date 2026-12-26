#!/usr/bin/env node
// Captura de uma vez todos os passos de um passeio 3D, em vários tamanhos e temas, com um só Chrome.
// O captura.mjs abre um navegador por imagem e espera um tempo fixo; aqui a página carrega uma vez por tamanho e tema.
//
// Uso: node ref/navegador/passeio.mjs '<rota>' <pasta> [--tamanhos 1280x980,390x844] [--temas creme,escuro] [--passos 6]
//        [--assentar 2500] [--ocultar 'css'] [--extras estados.json] [--filme 6] [--intervalo 700] [--base http://localhost:5173]
// Saída, para cada passo N: <pasta>/p<N>[-<largura>][-escuro].png (janela; o sufixo falta no primeiro tamanho e no tema creme),
// t<N>… (página inteira) e q<N>… (só o palco 3D, sem o texto do passo).
// --antes: arquivo .js que roda na página logo depois de ela abrir (por exemplo, para esconder a linha junto com o nome).
// --ocultar: seletor do que some nos q* e nos extras (por exemplo, a faixa de frase que responde a uma pergunta do juiz).
// --filme N: além das telas, N quadros seguidos do palco em cada passo (f<passo>-<quadro>.png), para julgar o movimento. Imprime também
//   os quadros por segundo da página em cada tamanho.
// --so-filme: pula as telas e grava só o filme. GPU=1 no ambiente usa a placa de vídeo (o filme sai fluido; não serve para medir quadros por segundo).
// --intervalo: ms entre os quadros do filme; um só para todos os passos ou um por passo (700,700,700,700,700,2000).
// --extras: [{"nome":"q7","js":"s(0)","passo":3}] captura estados a mais no primeiro tamanho e tema, só o palco.
//   Com "passo", parte daquele passo; sem ele, sai do passeio antes. No js, s(v) move o primeiro controle deslizante do palco.
// Imprime as linhas "ERRO" do console e sai com código 1 se houver alguma ou se a cena não abrir.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

const args = process.argv.slice(2);
const [rota, pasta] = args;
const opc = (nome, def) => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1] : def; };
if (!rota || !pasta || rota.startsWith('--')) { console.error("uso: passeio.mjs '<rota>' <pasta> [opções]"); process.exit(2); }
const tamanhos = opc('tamanhos', '1280x980,390x844').split(',').map((t) => t.split('x').map(Number));
const temas = opc('temas', 'creme,escuro').split(',');
const passos = +opc('passos', 6), assentar = +opc('assentar', 2500), base = opc('base', 'http://localhost:5173'), ocultar = opc('ocultar', ''), antes = opc('antes', '') && readFileSync(opc('antes'), 'utf8'), filme = +opc('filme', 0), intervalos = String(opc('intervalo', 700)).split(',').map(Number);
const extras = opc('extras', '') ? JSON.parse(readFileSync(opc('extras', ''), 'utf8')) : [];
const soFilme = args.includes('--so-filme'), inicio = Date.now(), erros = new Set();
mkdirSync(pasta, { recursive: true });

const porta = 20000 + process.pid % 12000;
const perfil = `${process.env.TMPDIR || `${homedir()}/tmp`}/passeio-${porta}`;
mkdirSync(perfil, { recursive: true });
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', `--remote-debugging-port=${porta}`, ...(process.env.GPU ? ['--use-angle=gl'] : ['--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist', '--hide-scrollbars', `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
let feitas = 0;
try {
  let alvos;
  for (let i = 0; i < 60; i++) { try { alvos = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json(); if (alvos.length) break; } catch { /* subindo */ } await dorme(250); }
  const ws = new WebSocket(alvos.find((a) => a.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0, ultimaRede = Date.now(); const pend = new Map(), abertos = new Set();
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return; }
    if (d.method === 'Network.requestWillBeSent') { abertos.add(d.params.requestId); ultimaRede = Date.now(); }
    if (d.method === 'Network.loadingFinished' || d.method === 'Network.loadingFailed') { abertos.delete(d.params.requestId); ultimaRede = Date.now(); }
    if (d.method === 'Runtime.exceptionThrown') erros.add(`ERRO exceção: ${d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text}`);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.add(`ERRO console: ${d.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') erros.add(`ERRO log: ${d.params.entry.text} ${d.params.entry.url ?? ''}`);
  });
  const cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const rodar = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) erros.add(`ERRO js: ${r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text}`);
    return r.result?.result?.value;
  };
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Network.enable');

  // Cena aberta: o palco e o passeio existem e a rede parou (os GLB chegaram).
  const abrir = async (larg, alt, tema) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width: larg, height: alt, deviceScaleFactor: 1, mobile: false });
    const s = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('aulas-tema','${tema}')}catch(e){}` });
    await cdp('Page.navigate', { url: 'about:blank' }); await dorme(200); abertos.clear();
    await cdp('Page.navigate', { url: `${base}/moto/pecas/${rota}` });
    const limite = Date.now() + 90000;
    for (;;) {
      await dorme(300);
      const ok = await rodar(`!!document.querySelector('.palco3d canvas') && !!document.querySelector('.passeio:not([hidden])')`);
      if (ok && !abertos.size && Date.now() - ultimaRede > 1000) break;
      if (Date.now() > limite) { erros.add(`ERRO a cena não abriu em ${larg}x${alt} (${tema})`); return false; }
    }
    await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: s.result.identifier });
    if (antes) await rodar(antes);
    return true;
  };
  const enquadrar = `document.querySelector('.palco3d').scrollIntoView();window.scrollBy(0,-14);`;
  const salvar = async (nome, clip) => {
    const r = await cdp('Page.captureScreenshot', { format: 'png', fromSurface: true, ...(clip ? { clip: { ...clip, scale: 1 }, captureBeyondViewport: true } : {}) });
    writeFileSync(`${pasta}/${nome}.png`, Buffer.from(r.result.data, 'base64')); feitas++;
  };
  const palco = () => rodar(`(()=>{const r=document.querySelector('.palco3d').getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height}})()`);

  // Por folha de estilo: texto recriado durante o filme continua escondido.
  const esconder = (sim) => ocultar && rodar(`(()=>{let s=document.getElementById('ocultar-juiz');if(!s){s=document.createElement('style');s.id='ocultar-juiz';document.head.append(s)}s.textContent=${JSON.stringify(ocultar)}&&${sim}?${JSON.stringify(`${ocultar}{visibility:hidden!important}`)}:''})()`);
  for (const [i, [larg, alt]] of tamanhos.entries()) for (const tema of temas) {
    const sufixo = `${i ? `-${larg}` : ''}${tema === 'escuro' ? '-escuro' : ''}`;
    if (!await abrir(larg, alt, tema)) continue;
    for (let p = 1; p <= passos; p++) {
      if (p > 1) await rodar(`(document.querySelector('.passeio .principal')??document.querySelector('.passeio-nav .principal')).click()`);
      await rodar(enquadrar); await dorme(assentar);
      if (!soFilme) {
      await salvar(`p${p}${sufixo}`);
      await esconder(true); await salvar(`q${p}${sufixo}`, await palco()); await esconder(false);
      const t = await rodar(`({x:0,y:0,width:innerWidth,height:document.documentElement.scrollHeight})`);
      await salvar(`t${p}${sufixo}`, t);
      }
      if (filme) {
        if (p === 1) console.log(`quadros/s ${larg}px ${tema}:`, await rodar(`new Promise((ok)=>{let n=0;const i=performance.now();(function f(t){n++;t-i<4000?requestAnimationFrame(f):ok(+(n*1000/(t-i)).toFixed(1))})(i)})`));
        await rodar(enquadrar); await esconder(true);
        for (let k = 1; k <= filme; k++) { await esconder(true); await salvar(`f${p}-${k}${sufixo}`, await palco()); await dorme(intervalos[p - 1] ?? intervalos.at(-1)); }
        await esconder(false);
      }
    }
  }
  for (const e of extras) {
    if (!await abrir(...tamanhos[0], temas[0])) break;
    const ir = e.passo ? `for(let i=1;i<${+e.passo};i++)(document.querySelector('.passeio .principal')??document.querySelector('.passeio-nav .principal')).click();`
      : `[...document.querySelectorAll('.passeio button')].find((b)=>b.textContent==='Sair').click();`;
    await rodar(`(()=>{${ir}})()`); await dorme(assentar);
    await rodar(`(()=>{const s=(v)=>{const r=document.querySelector('.comando3d input[type=range]');r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))};${e.js ?? ''}})()`);
    await rodar(enquadrar); await dorme(assentar);
    await esconder(true); await salvar(e.nome, await palco());
  }
  ws.close();
} finally {
  chrome.kill('SIGKILL');
  await dorme(300);
  try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* o sistema limpa depois */ }
}
console.log(`${feitas} imagens em ${pasta}, ${Math.round((Date.now() - inicio) / 1000)} s`);
for (const e of [...erros].slice(0, 12)) console.log(e);
process.exit(erros.size ? 1 : 0);
