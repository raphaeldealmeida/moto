#!/usr/bin/env node
// Mede a disposição do alternador por dentro (P57), com o servidor local ligado (`npm run dev`): o que cabe na janela sem rolar,
// e, na tela cheia, a distância entre o centro da vista e o centro da área que nada cobre, com o painel aberto e recolhido.
// Uso: node ref/navegador/tela-cheia.mjs [pasta das imagens] [larguraxaltura ...] [--tema claro|escuro] [--url http://localhost:5173] [--rota F5-ELET/nova]
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

const args = process.argv.slice(2), tira = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1]; };
const tema = tira('tema', 'escuro'), base = tira('url', 'http://localhost:5173'), rota = tira('rota', 'F5-ELET/dentro'), N = rota.includes('nova') ? 12 : 6, P0 = N - 6;   // na página única, os passos do alternador são os 6 últimos
const tams = args.filter((a) => /^\d+x\d+$/.test(a)), pasta = args.find((a) => !/^\d+x\d+$/.test(a)) ?? `${homedir()}/tmp/tela-cheia`;
if (!tams.length) tams.push('1920x1080', '1440x900', '1280x720', '1024x768', '390x844');
mkdirSync(pasta, { recursive: true });
const porta = 20000 + process.pid % 12000, perfil = `${homedir()}/tmp/telacheia-${porta}`; mkdirSync(perfil, { recursive: true });
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', `--remote-debugging-port=${porta}`, ...(process.env.GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']), '--hide-scrollbars', `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
const espera = +tira('espera', process.env.GPU ? 2000 : 4000);   // GPU=1 usa a placa de vídeo e termina bem antes
const dorme = (ms) => new Promise((r) => setTimeout(r, ms)); let falhas = 0; const erros = new Set();
const diz = (ok, x) => { if (!ok) falhas++; console.log(`${ok ? 'ok   ' : 'FALHA'} ${x}`); };
try {
  let alvos; for (let i = 0; i < 60; i++) { try { alvos = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json(); if (alvos.length) break; } catch { /* subindo */ } await dorme(250); }
  const ws = new WebSocket(alvos.find((a) => a.type === 'page').webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const pend = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } if (d.method === 'Runtime.exceptionThrown') erros.add(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) erros.add(d.params.args.map((a) => a.value ?? a.description).join(' ')); if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') erros.add(`${d.params.entry.text} ${d.params.entry.url ?? ''}`); });
  const cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const rodar = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  const foto = async (nome) => writeFileSync(`${pasta}/${nome}.png`, Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
  const tecla = async (key, code, k) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: k, ...(type === 'keyDown' && key.length === 1 ? { text: key } : {}) }); };
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  const passo = (i) => `[...document.querySelectorAll('.passeio-numeros button')][${i}].click()`;
  const centro = `(()=>{const a=window.__alt,c=a.ctl.target.clone().project(a.camera),q=(s)=>document.querySelector(s).getBoundingClientRect(),P=q('.palco3d'),p=q('.alt-painel'),e=q('.alt-pe'),lado=getComputedStyle(document.querySelector('.alt-painel')).getPropertyValue('--lado').trim()==='1',rec=document.querySelector('.alt-painel').classList.contains('recolhido');
    const x1=lado&&!rec?p.left:P.right,x=P.left+(c.x+1)/2*P.width,y=P.top+(1-c.y)/2*P.height,m=document.querySelector('.el-modos'),b=document.querySelector('.el-barra'),fim=(x)=>x&&x.offsetParent?x.getBoundingClientRect().bottom-P.top+4:0,y0=Math.max(fim(m),fim(b))+(P.width<560?54:0);return [(x-x1/2)/P.width*100,(y-(y0+e.top)/2)/P.height*100,a.estado.t]})()`;
  for (const t of tams) {
    const [w, h] = t.split('x').map(Number); await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 760 });
    await cdp('Page.navigate', { url: `${base}/moto/pecas/?t=${t}${tema}#${rota}` });
    await rodar(`(()=>{const f=()=>{const e=window.__eletrica;if(!e)return setTimeout(f,50);if(!window.__alt){Object.defineProperty(e.estado,'t',{get:()=>e.estado.d.manda==='partida'?e.estado.relogio:e.estado.d.tA});window.__alt=e}};if(${N > 6})f()})()`).catch(() => 0);
    for (let i = 0; i < 80; i++) { await dorme(500); if (await rodar(`!!window.__alt && !__alt.estado.quente`).catch(() => false)) break; }
    await rodar(`document.documentElement.dataset.tema='${tema}'`); console.log(`\n${t}, tema ${tema}`);
    diz(await rodar('document.documentElement.scrollWidth<=innerWidth'), 'sem rolagem para o lado');
    for (let i = 0; i < N; i++) {
      await rodar(passo(i)); await dorme(espera); await rodar('scrollTo(0,0)'); await dorme(150);
      if (w >= 1100 && i > P0 + 1) { const r = await rodar(`(()=>{const b=(s)=>Math.round(document.querySelector(s).getBoundingClientRect().bottom);return {palco:b('.palco3d'),pergunta:b('.passeio'),grafico:b('.alt-graficos'),miolo:b('.alt-miolo'),nav:b('.passeio-nav')}})()`); diz(Math.max(r.palco, r.pergunta, r.nav) <= h && r.grafico <= r.miolo + 1 && r.miolo <= h, `passo ${i + 1} na página cabe sem rolar ${JSON.stringify(r)}`); }
      await foto(`${t}-${tema}-pagina-${i + 1}`);
    }
    await tecla('f', 'KeyF', 70); await dorme(1500); diz(await rodar(`document.querySelector('.alt-tela').classList.contains('cheia')`), 'a tecla F abre a tela cheia');
    if (!(await rodar('!!document.fullscreenElement'))) console.log('aviso o Chrome sem interface recusou a API de tela cheia: medido na janela inteira, com a mesma disposição');
    for (const rec of [false, true]) {
      if (rec) {                                                     // recolhe no meio de um passo, quadro a quadro
        await rodar(passo(P0 + 3)); await dorme(espera);
        const s = await rodar(`(async()=>{const m=()=>{const a=__alt,c=a.ctl.target.clone().project(a.camera);return [(c.x+1)/2*a.palco.clientWidth,a.estado.t,performance.now(),a.camera.position.distanceTo(a.ctl.target)]};const o=[m()];document.querySelector('.alt-recolher').click();for(let i=0;i<60;i++){await new Promise(requestAnimationFrame);o.push(m())}return o})()`);
        const saltos = s.slice(1).map((q, i) => Math.abs(q[0] - s[i][0])), total = Math.abs(s.at(-1)[0] - s[0][0]); diz(s.slice(1).every((q, i) => q[1] >= s[i][1]), 'recolher não reinicia a animação');
        const ms = Math.max(...s.slice(1).map((q, i) => q[2] - s[i][2])); if (total > 20) diz(Math.max(...saltos) < 0.6 * total, `o assunto desliza ${total.toFixed(0)} px; maior quadro ${Math.max(...saltos).toFixed(0)} px (quadro mais lento: ${ms.toFixed(0)} ms)`);
      }
      for (let i = 0; i < N; i++) { await rodar(passo(i)); await dorme(espera); const [dx, dy] = await rodar(centro); diz(Math.abs(dx) <= 2 && Math.abs(dy) <= 2, `passo ${i + 1}, painel ${rec ? 'recolhido' : 'aberto'}: fora do centro ${dx.toFixed(2)} % e ${dy.toFixed(2)} %`); await foto(`${t}-${tema}-cheia-${rec ? 'recolhido' : 'aberto'}-${i + 1}`); }
    }
    diz(await rodar(`document.querySelector('.alt-recolher').getAttribute('aria-expanded')==='false'`), 'o painel continua recolhido ao trocar de passo');
    await rodar(`document.querySelector('.alt-recolher').click()`); await rodar(passo(P0 + 2)); await rodar(`document.querySelector('.alt-opcao').click()`); const antes = await rodar(`[document.querySelector('.passeio').textContent,__alt.estado.t]`);
    await rodar(`document.querySelector('.alt-cheia').click()`); await dorme(1200); const depois = await rodar(`[document.querySelector('.passeio').textContent,__alt.estado.t,!!document.fullscreenElement,document.querySelector('.alt-tela').classList.contains('cheia')]`);
    diz(antes[0] === depois[0] && depois[1] >= antes[1] && !depois[2] && !depois[3], 'sair mantém o passo, o instante e a resposta');
    // Sem a API de tela cheia (iPhone): só pelo estilo, e Esc sai.
    await rodar(`Object.defineProperty(document.querySelector('.alt-tela'),'requestFullscreen',{value:undefined});document.querySelector('.alt-cheia').click()`); await dorme(500); const so = await rodar(`(()=>{const r=document.querySelector('.alt-tela').getBoundingClientRect();return !document.fullscreenElement&&r.width===innerWidth&&r.height===innerHeight})()`); await tecla('Escape', 'Escape', 27); await dorme(300);
    diz(so && !(await rodar(`document.querySelector('.alt-tela').classList.contains('cheia')`)), 'sem a API, a cena ocupa a janela e Esc sai');
    await rodar(`location.hash='#F5-ELET'`); await dorme(1000); diz(!(await rodar(`document.documentElement.classList.contains('alt-trava')`)), 'trocar de página não deixa a rolagem presa');
  }
  ws.close();
} finally { chrome.kill('SIGKILL'); await dorme(300); try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* o sistema limpa depois */ } }
for (const e of [...erros].filter((x) => !/Tela cheia só na janela/.test(x))) { falhas++; console.log('ERRO', e); }
console.log(`\n${falhas ? `${falhas} falhas` : 'tudo certo'}; imagens em ${pasta}`); process.exitCode = falhas ? 1 : 0;
