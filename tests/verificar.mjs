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

// --so 06 (ou --so 06,13): testa só essas aulas, sem índice, glossário e simulador
const so = process.argv.indexOf('--so') > 0 ? process.argv[process.argv.indexOf('--so') + 1].split(',') : null;
const aulas = fs.readdirSync(path.join(raiz, 'aulas')).filter(f => /^\d\d-.*\.html$/.test(f) && (!so || so.some(n => f.startsWith(n)))).sort();
const outras = so ? [] : ['aulas/index.html', 'aulas/glossario.html', 'index.html', 'simuladores/index.html', 'simuladores/cameras/index.html'];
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
    permitirExterno = f === 'simuladores/cameras/index.html'; // o simulador usa Tailwind e fontes por CDN
    await abrir(`${base}/${f}`, 1200);
    const links = await avalia(`[...document.querySelectorAll('a[href]')].filter(a => !a.closest('#barra-site, .modulos')).map(a => a.getAttribute('href')).filter(h => h && !h.startsWith('http') && !h.startsWith('#') && !h.startsWith('mailto'))`);
    const quebrados = [];
    for (const h of [...new Set(links)]) {
      const alvoUrl = new URL(h, `${base}/${f}`); const p = path.join(raiz, decodeURIComponent(alvoUrl.pathname));
      if (!fs.existsSync(p)) quebrados.push(h);
    }
    linha(erros.length === 0 && quebrados.length === 0, f, [...erros, ...quebrados.map(h => 'link quebrado: ' + h)].join(' | ') || `${links.length} links ok`);
  } catch (e) { linha(false, f, e.message); }
}


// Valores: confere números-chave de cada modelo contra o manual (ou contra valores já validados).
// Cada caso: página, ajustes (inputs por id, atalho por rótulo) e o que esperar (número ± tolerância).
const CASOS = [
  { pag: '01-cilindro-e-pistao', obs: 'cilindrada da NS200 no cabeçalho', texto: { '#subtitle': /199,5 cc/ } },
  { pag: '02-ciclo-4-tempos', obs: 'cilindrada da NS200 no cabeçalho', texto: { '#subtitle': /199,5 cc/ } },
  { pag: '03-valvulas-e-comando', obs: 'perfil NS200: tempos de válvula do manual', campos: { tIvo: 0, tIvc: 30, tEvo: 35, tEvc: 0 } },
  { pag: '04-alimentacao-e-ignicao', obs: 'carga e rotação padrão', tiles: { 'Pressão MAP': [63, 2], 'Ar por ciclo': [104, 4], 'Pulso do injetor': [6.3, 0.4], 'Lambda real (λ)': [1.0, 0.03], 'Avanço': [17, 1.5] } },
  { pag: '04-alimentacao-e-ignicao', obs: 'furo pequeno no coletor em lenta: o motor de passo compensa, mistura e rotação iguais', set: { rThr: 0, rRpm: 1500, rLeak: 1.2 }, tiles: { 'Marcha lenta': [1500, 1], 'Lambda real (λ)': [1.0, 0.02], 'Pressão MAP': [28, 1] } },
  { pag: '04-alimentacao-e-ignicao', obs: 'furo grande no coletor: MAP mede o ar, mistura igual, marcha lenta alta e P0507', set: { rThr: 0, rRpm: 1500, rLeak: 3 }, tilesMin: { 'Marcha lenta': 1800 }, tiles: { 'Lambda real (λ)': [1.0, 0.02] }, texto: { '#stat': /P0507/ } },
  { pag: '04-alimentacao-e-ignicao', obs: 'furo no coletor fora da lenta: a pressão sobe e a ECU injeta para o ar a mais', set: { rLeak: 3 }, tilesMin: { 'Pressão MAP': 65 }, tiles: { 'Lambda real (λ)': [1.0, 0.02] } },
  { pag: '04-alimentacao-e-ignicao', obs: 'furo no escape antes da sonda em lenta: a ECU enriquece e a mistura real fica rica', set: { rThr: 0, rRpm: 1500, rExh: 3 }, tilesMax: { 'Lambda real (λ)': 0.95 }, tilesMin: { 'Correção da sonda': 5 } },
  { pag: '05-lubrificacao', obs: 'ignição ligada e motor parado: sem pressão, luz acesa (manual)', set: { off: true }, tilesMax: { 'Pressão (galeria)': 0.01 }, texto: { '#stat': /luz acesa/ } },
  { pag: '05-lubrificacao', obs: 'manual da versão injetada: acima de 1 bar a 1.400 rpm (óleo a 50 °C, suposição)', set: { rpm: 1400, temp: 50 }, tilesMin: { 'Pressão (galeria)': 1.0 }, tilesMax: { 'Pressão (galeria)': 1.5 } },
  { pag: '05-lubrificacao', obs: 'óleo quente em marcha lenta: pressão baixa, mas acima do limite da luz', set: { rpm: 1500, temp: 100 }, tilesMin: { 'Pressão (galeria)': 0.15 } },
  { pag: '06-arrefecimento', obs: 'potência no máximo do manual: 24 cv = 17,65 kW a 9.750 rpm, acelerador todo', set: { rpm: 9750, thr: 100 }, tiles: { 'Potência mec.': [17.65, 0.15] } },
  { pag: '07-embreagem-e-cambio', obs: 'torque na roda em 1ª = motor × 3,273 × 2,833 × 40/14 × 0,9', tiles: { 'Na roda': [330, 5] }, texto: { '#stepText': /./ } },
  { pag: '08-transmissao-final', obs: '14/40: relação final 2,86 e total 8,57 na 6ª', tiles: { 'Relação final': [2.86, 0.01], 'Relação total': [8.6, 0.1], '6ª no limitador': [142, 3] } },
  { pag: '08-transmissao-final', obs: 'pinhão de 14 e coroa de 45: 3,21', set: { front: 14, rear: 45 }, tiles: { 'Relação final': [3.21, 0.01] } },
  { pag: '09-configuracoes-de-cilindros', obs: 'monocilíndrico: 25 explosões/s a 3.000 rpm (a rotação viva leva ~2 s para chegar)', espera: 3000, set: { rpm: 3000 }, tiles: { 'Explosões/s': [25, 0.5], 'Cilindros': [1, 0] } },
  { pag: '09-configuracoes-de-cilindros', obs: 'crossplane da R1: ordem de ignição 1-3-2-4', set: { cfg: 'cp4' }, texto: { '#sys': /ignição 1-3-2-4/ } },
  { pag: '09-configuracoes-de-cilindros', obs: '4 em linha: 100 explosões/s a 3.000 rpm', espera: 3000, set: { rpm: 3000 }, preset: '4 em linha', tiles: { 'Explosões/s': [100, 1], 'Cilindros': [4, 0], 'Irregularidade': [1.6, 0.3] } },
  { pag: '13-sistema-eletrico', obs: 'partida com bateria boa: a moto pega', clicar: ['Dar partida'], espera: 2600, texto: { '#stat': /A moto pegou/ } },
  { pag: '13-sistema-eletrico', obs: 'a 4.000 rpm o alternador dá 17,2 A (nota de treinamento da FI) e o regulador segura 14,4 V', clicar: ['Dar partida'], set: { rpm: 4000 }, espera: 2600, tiles: { 'Corrente do alternador': [17.2, 0.2], 'Tensão no barramento': [14.4, 0.05] } },
  { pag: '13-sistema-eletrico', obs: 'bateria a 25%: só o clique, não pega', clicar: ['Bateria a 25%', 'Dar partida'], espera: 2600, texto: { '#stat': /clique/ } },
  { pag: '14-escape', obs: 'com o catalisador já quente, o CO cai a poucos % do valor sem tratamento', clicar: ['Catalisador já quente'], set: { rpm: 6000, thr: 60, lam: 1 }, espera: 600, tiles: { 'Catalisador': [95, 1.5] } },
  { pag: '15-freios-e-abs', obs: 'pânico no seco a 60 km/h com ABS: 93% de μ × g = 8,2 m/s², ~17 m de freio + ~17 m de reação', set: { v0: 60, lever: 100 }, tiles: { 'Desaceleração': [8.2, 0.2], 'Limite do pneu': [8.8, 0.1], 'Distância total (reação + freio)': [33, 2] } },
  { pag: '15-freios-e-abs', obs: 'sem ABS no molhado: roda trava e a distância aumenta', set: { v0: 60, lever: 100, abs: false, surf: 'molhado' }, texto: { '#stat': /Roda travada/ } },
  { pag: '16-suspensao', obs: 'padrão: piloto de 75 kg, sag de 30% na frente e 29% atrás; mola do garfo igual à do E009', tiles: { 'Sag dianteiro': [39, 1.5], 'Sag traseiro': [35, 1.5], 'Mergulho na frenagem': [45, 1.5], 'Trail (parado → frenando)': [85, 1] } },
  { pag: '16-suspensao', obs: 'lomba baixa e devagar: traseira chega 245 ms depois e nenhum pneu fica sem carga', set: { v: 20, h: 40 }, tiles: { 'Atraso frente → trás': [245, 2] }, tilesMax: { 'Pneu sem carga (D / T)': 0 } },
  { pag: '16-suspensao', obs: 'freando na lomba: a roda de trás, aliviada, sai do chão', set: { brk: true, v: 30, h: 60 }, texto: { '#stat': /de trás sai|a de trás saem/ } },
  { pag: '16-suspensao', obs: 'mole demais, lomba de 100 mm a 60 km/h: bate no fim do curso', set: { notch: 1, clicks: 1, h: 100, v: 60 }, texto: { '#stat': /Bateu no fim/ } },
  { pag: '17-quadro-e-direcao', obs: 'abre no passo 1, com o nome do quadro nos dois idiomas', texto: { '#tiles': /Perimetral.*Perimeter Frame/s } },
  { pag: '10-potencia-e-torque', obs: 'manual: 18,6 N·m a 8.000 rpm', set: { rpm: 8000 }, tiles: { 'Torque': [18.6, 0.05] } },
  { pag: '10-potencia-e-torque', obs: 'manual: 24 cv a 9.750 rpm', set: { rpm: 9750 }, tiles: { 'Potência': [24, 0.4] } },
  { pag: '10-potencia-e-torque', obs: 'pico de potência no ponto do manual (9.750 rpm), não depois', texto: { '#stat': /pico de potência: 24,0 cv a 9\.750 rpm/ } },
  { pag: '10-potencia-e-torque', obs: 'velocidade máxima e 0–100 plausíveis', tilesMin: { 'Vel. máx. estimada': 110 }, tilesMax: { 'Vel. máx. estimada': 170 } }
];
const num = t => parseFloat(String(t).replace(/\./g, '').replace(',', '.').match(/-?\d+(\.\d+)?/)?.[0]);
const LER = `(() => {
  const tiles = {}; document.querySelectorAll('#tiles .tile').forEach(t => { const k = t.querySelector('small')?.textContent.trim(); tiles[k] = t.querySelector('strong')?.textContent.trim(); });
  return tiles; })()`;
for (const c of CASOS.filter(c => !so || so.some(n => c.pag.startsWith(n)))) {
  const nome = `valores · ${c.pag} · ${c.obs}`;
  try {
    await abrir(`${base}/aulas/${c.pag}.html`, 1400);
    await avalia(`(async () => {
      const esp = ms => new Promise(r => setTimeout(r, ms));
      const set = (id, v) => { const tg = document.getElementById('tg_' + id), se = document.getElementById('se_' + id); if (tg) { tg.checked = !!v; tg.dispatchEvent(new Event('change', { bubbles: true })); return; } if (se) { se.value = v; se.dispatchEvent(new Event('change', { bubbles: true })); return; } const e = document.getElementById('in_' + id) || document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
      ${c.preset ? `[...document.querySelectorAll('[data-preset]')].find(b => b.textContent.trim() === ${JSON.stringify(c.preset)}).click(); await esp(100);` : ''}
      ${Object.entries(c.set || {}).map(([k, v]) => `set(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')}
      ${(c.clicar || []).map(t => `[...document.querySelectorAll('[data-btn]')].find(b => b.textContent.includes(${JSON.stringify(t)})).click(); await esp(150);`).join(' ')}
      await esp(${c.espera || 300}); })()`);
    const falhas = [];
    const tiles = await avalia(LER);
    for (const [k, [v, tol]] of Object.entries(c.tiles || {})) {
      const real = num(tiles[k]); if (!(Math.abs(real - v) <= tol)) falhas.push(`${k}: esperado ${v} ± ${tol}, veio "${tiles[k]}"`);
    }
    for (const [k, min] of Object.entries(c.tilesMin || {})) { const real = num(tiles[k]); if (!(real >= min)) falhas.push(`${k}: esperado ≥ ${min}, veio "${tiles[k]}"`); }
    for (const [k, max] of Object.entries(c.tilesMax || {})) { const real = num(tiles[k]); if (!(real <= max)) falhas.push(`${k}: esperado ≤ ${max}, veio "${tiles[k]}"`); }
    for (const [sel, re] of Object.entries(c.texto || {})) { const t = await avalia(`document.querySelector(${JSON.stringify(sel)})?.textContent || ''`); if (!re.test(t)) falhas.push(`${sel}: "${t}" não casa com ${re}`); }
    for (const [id, v] of Object.entries(c.campos || {})) { const real = await avalia(`+document.getElementById(${JSON.stringify(id)}).value`); if (real !== v) falhas.push(`${id}: esperado ${v}, veio ${real}`); }
    linha(falhas.length === 0 && erros.length === 0, nome, [...erros, ...falhas].join(' | '));
  } catch (e) { linha(false, nome, e.message); }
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
