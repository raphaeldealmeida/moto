// Um Chrome sem interface, controlado pelo protocolo de depuração, para os scripts de conferência desta pasta.
// GPU=1 usa a placa de vídeo; sem isso, desenha por software (o mesmo caminho em todas as medições).
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

export const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
let abertosAqui = 0;                                                      // cada Chrome aberto pelo mesmo processo tem a sua porta
/** Às vezes a porta está ocupada e o Chrome sobe sem responder: fecha e tenta outra. */
export async function abrirChrome(nome = 'conferencia', tentativa = 1) {
  const porta = 20000 + (process.pid + 607 * abertosAqui++) % 12000, perfil = `${homedir()}/tmp/${nome}-${porta}`; mkdirSync(perfil, { recursive: true });   // abaixo das portas que o sistema dá sozinho
  const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', `--remote-debugging-port=${porta}`, ...(process.env.GPU ? ['--use-angle=gl', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']), '--hide-scrollbars', `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
  let pagina; for (let i = 0; i < 60 && !pagina; i++) { try { pagina = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((a) => a.type === 'page'); } catch { /* subindo */ } if (!pagina) await dorme(250); }
  if (!pagina) { chrome.kill('SIGKILL'); if (tentativa >= 3) throw new Error('o Chrome não abriu em três tentativas'); return abrirChrome(nome, tentativa + 1); }
  const ws = new WebSocket(pagina.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0, rede = Date.now(); const pend = new Map(), erros = new Set(), pedidos = [], abertos = new Set();
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data), p = d.params; if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); return; }
    if (d.method === 'Runtime.exceptionThrown') erros.add(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') erros.add(p.args.map((a) => a.value ?? a.description).join(' '));
    if (d.method === 'Log.entryAdded' && p.entry.level === 'error') erros.add(`${p.entry.text} ${p.entry.url ?? ''}`);
    if (d.method === 'Network.requestWillBeSent') { pedidos.push(p.request.url); abertos.add(p.requestId); rede = Date.now(); }
    if (d.method === 'Network.loadingFinished' || d.method === 'Network.loadingFailed') { abertos.delete(p.requestId); rede = Date.now(); }
  });
  const cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  const rodar = async (expression) => { const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result.result.value; };
  for (const x of ['Page', 'Runtime', 'Log', 'Network']) await cdp(`${x}.enable`);
  return {
    cdp, rodar, erros, pedidos, /** quantos arquivos ainda estão vindo. */ baixando: () => abertos.size,
    tamanho: (w, h) => cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 760 }),
    /** Abre a página do zero e espera a rede parar. */
    async abrir(url, tema = 'creme') {
      const s = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('aulas-tema','${tema}')}catch(e){}` });
      await cdp('Page.navigate', { url: 'about:blank' }); await dorme(150); abertos.clear(); pedidos.length = 0; rede = Date.now(); await cdp('Page.navigate', { url });
      for (let i = 0; i < 300; i++) { await dorme(200); if (!abertos.size && Date.now() - rede > 1200 && await rodar(`!!document.querySelector('.palco3d canvas')`).catch(() => false)) break; }
      await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: s.result.identifier });
    },
    async foto(arquivo, clip) { const r = await cdp('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 }, captureBeyondViewport: true } : {}) }); writeFileSync(arquivo, Buffer.from(r.result.data, 'base64')); },
    palco: () => rodar(`(()=>{const r=document.querySelector('.palco3d').getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height}})()`),
    tecla: async (key, code, k) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: k, ...(type === 'keyDown' && key.length === 1 ? { text: key } : {}) }); },
    quadros: (ms = 4000) => rodar(`new Promise((ok)=>{let n=0;const i=performance.now();(function f(){n++;const t=performance.now();t-i<${ms}?requestAnimationFrame(f):ok(+((n-1)*1000/(t-i)).toFixed(1))})()})`),
    async fechar() { ws.close(); chrome.kill('SIGKILL'); await dorme(300); try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* o sistema limpa depois */ } },
  };
}
