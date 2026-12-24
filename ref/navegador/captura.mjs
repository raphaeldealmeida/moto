#!/usr/bin/env node
// Imagem de uma página do laboratório com o Chrome sem interface, para conferir o site quando as ferramentas de navegador
// do Claude Code não estão na sessão. Sem dependências: usa o WebSocket do Node 22 e o protocolo de depuração do Chrome.
//
// Uso: node ref/navegador/captura.mjs <url> <saida.png> [--largura 1100] [--altura 1400] [--espera 8000]
//        [--js "codigo executado depois do carregamento"] [--espera-js 2500] [--selecionar "css"]
// O que o --js devolver é impresso. Erros do console e exceções aparecem no fim (linhas "ERRO").
// A saída deve ficar dentro da pasta do projeto para o Claude Code poder abrir a imagem (use .tmp-borracha/ ou similar).
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

const args = process.argv.slice(2);
const [url, saida] = args;
const opc = (nome, def) => { const i = args.indexOf(`--${nome}`); return i >= 0 ? args[i + 1] : def; };
const largura = +opc('largura', 1100), altura = +opc('altura', 1400), espera = +opc('espera', 8000), esperaJs = +opc('espera-js', 2500);
const js = opc('js', ''), seletor = opc('selecionar', '');
if (!url || !saida) { console.error('uso: captura.mjs <url> <saida.png> [opções]'); process.exit(2); }

const porta = 20000 + process.pid % 12000; // pelo pid: duas capturas ao mesmo tempo não disputam a porta
const perfil = `${process.env.TMPDIR || `${homedir()}/tmp`}/captura-${porta}`; // no home: o /tmp é memória e tem cota
mkdirSync(perfil, { recursive: true });
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', `--remote-debugging-port=${porta}`, '--use-gl=angle',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars', `--window-size=${largura},${altura}`,
  `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const erros = [];
try {
  let alvos;
  for (let i = 0; i < 60; i++) { try { alvos = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json(); if (alvos.length) break; } catch { /* ainda subindo */ } await dorme(250); }
  const ws = new WebSocket(alvos.find((a) => a.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const pend = new Map();
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return; }
    if (d.method === 'Runtime.exceptionThrown') erros.push(`ERRO exceção: ${d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text}`);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') erros.push(`ERRO console: ${d.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') erros.push(`ERRO log: ${d.params.entry.text} ${d.params.entry.url ?? ''}`);
  });
  const cdp = (method, params = {}) => new Promise((r) => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url });
  await dorme(espera);
  if (js) {
    const r = await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true });
    console.log('js =>', JSON.stringify(r.result?.result?.value ?? r.result?.exceptionDetails?.text));
    await dorme(esperaJs);
  }
  if (seletor) await cdp('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(seletor)})?.scrollIntoView({block:'start'})` });
  const png = await cdp('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(saida, Buffer.from(png.result.data, 'base64'));
  console.log('imagem:', saida);
  ws.close();
} finally {
  chrome.kill('SIGKILL');
  await dorme(300);
  try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* o sistema limpa depois */ }   // só o perfil desta captura (até 100 MB)
  for (const e of [...new Set(erros)].slice(0, 12)) console.log(e);
}
process.exit(0);
