#!/usr/bin/env node
// Monta o "pacote do juiz": material para uma IA de fora auditar as aulas sem precisar abrir o site.
// Para cada aula: o HTML, capturas de tela (etapas inicial, do meio e final no tema creme; a do meio no escuro),
// o SVG já desenhado e os textos renderizados de cada etapa (com os valores calculados). Os módulos .js usados
// pelas aulas de um lote vão juntos num só arquivo. Cada lote (4 aulas) ganha um PEDIDO.md e um .zip.
// Uso: node tests/pacote-juiz.mjs [--saida juiz] [--so 01,16]      (Chrome/Chromium headless, Node 22+)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const SAIDA = path.resolve(raiz, opt('saida', 'juiz'));
const SO = opt('so', '') ? opt('so', '').split(',') : null;
const SITE = 'https://raphaeldealmeida.github.io/moto/aulas/';

// ---- o que conferir em cada aula (vai para o PEDIDO.md) ----
const FOCO = {
  '01': 'cilindrada, taxa de compressão, geometria pistão–biela–manivela, posição e função dos anéis',
  '02': 'tempos do ciclo nos 720°, abertura das válvulas, diagrama pressão × volume, centelha',
  '03': 'perfil do came, razão do balancim, tempos de válvula, cruzamento, folga de 0,05/0,08 mm, corrente 2:1',
  '04': 'ECU, sensores, pulso do injetor, sonda lambda em malha fechada, avanço, 3 velas',
  '05': 'circuito de óleo, bomba, válvula de alívio, viscosidade 20W50, pressão por rotação e temperatura',
  '06': 'termostato, radiador, ventoinha 98/92 °C, luz a 110 °C, corte a 120 °C, simulação térmica',
  '07': 'discos, molas, embreagem deslizante, relações das 6 marchas',
  '08': 'pinhão, coroa, corrente, relação final, força × velocidade, sentido de rotação',
  '09': 'ângulos dos moentes, ordem e intervalos de ignição de cada arranjo, V90 e boxer, modelo de som',
  '10': 'T = F × r, P = T × ω, curvas, perdas na transmissão, dinamômetro de rolo',
  '11': 'janelas do 2T, cárter pressurizado, palheta, câmara de expansão, comparação com o 4T',
  '12': 'códigos de falha, causas, sintomas e o que verificar',
  '13': 'alternador 14,5 A, regulador 14,4 V, bateria 12 V 8 Ah, partida, balanço de carga',
  '14': 'onda de pressão, comprimento do coletor, contrapressão, catalisador, emissões',
  '15': 'hidráulica, discos de 300/230 mm, pastilhas, DOT 3/4, ciclo do ABS, distância de parada',
  '16': 'sag, amortecimento, meia-moto com arfagem numa lomba (roda da frente primeiro, a de trás entre-eixos ÷ velocidade depois), pneu sem carga, frenagem antes da lomba, mergulho, trail',
  '17': 'quadro perimetral, torção, caminho das forças, cáster e trail (sentido ao virar o guidão), equilíbrio sem causa única, sinais de folga e de quadro torto'
};
const LOTES = [['01', '02', '03', '04'], ['05', '06', '07', '08'], ['09', '10', '11', '12'], ['13', '14', '15', '16', '17']];
const arquivos = fs.readdirSync(path.join(raiz, 'aulas')).filter(f => /^\d\d-.*\.html$/.test(f));
const arqDe = n => arquivos.find(f => f.startsWith(n + '-'));

// módulos locais importados (recursivo), na ordem em que aparecem
function modulos(arq, vistos = new Set()) {
  const txt = fs.readFileSync(path.join(raiz, 'aulas', arq), 'utf8');
  for (const m of txt.matchAll(/(?:from\s+|import\(\s*)['"]\.\/([\w-]+\.js)['"]/g)) {
    if (vistos.has(m[1])) continue;
    vistos.add(m[1]); modulos(m[1], vistos);
  }
  return vistos;
}

// ---- servidor local + Chrome headless (mesmo esquema de tests/capturar.mjs) ----
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css' };
const servidor = http.createServer((req, res) => {
  const p = path.join(raiz, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(raiz) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}`;
const porta = 9800 + Math.floor(Math.random() * 150);
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'aulas-juiz-'));
let chrome;
for (const exe of [process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser'].filter(Boolean)) {
  try {
    chrome = spawn(exe, ['--headless=new', '--no-sandbox', '--disable-gpu', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'], { stdio: 'ignore' });
    await new Promise((ok, no) => { chrome.once('error', no); setTimeout(ok, 700); });
    break;
  } catch { chrome = null; }
}
if (!chrome) { console.error('Chrome/Chromium não encontrado'); process.exit(2); }
let alvo;
for (let i = 0; i < 40 && !alvo; i++) { try { const r = await fetch(`http://127.0.0.1:${porta}/json/new?about:blank`, { method: 'PUT' }); if (r.ok) alvo = await r.json(); } catch {} await new Promise(r => setTimeout(r, 250)); }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let nid = 0; const pend = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result || m); pend.delete(m.id); } });
const cdp = (method, params = {}) => new Promise(r => { const i = ++nid; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const avaliar = async expr => (await cdp('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true })).result?.value;
const espera = ms => new Promise(r => setTimeout(r, ms));
await cdp('Page.enable'); await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });

async function abrir(arq, tema) {
  await avaliar(`localStorage.setItem('aulas-tema', ${JSON.stringify(tema)}); return 1;`).catch(() => {});
  await cdp('Page.navigate', { url: `${base}/aulas/${arq}` });
  await espera(1800);
  await avaliar(`localStorage.setItem('aulas-tema', ${JSON.stringify(tema)}); document.documentElement.dataset.tema = ${JSON.stringify(tema)}; return 1;`);
  await cdp('Page.reload'); await espera(1800);
}
const foto = async saida => { const f = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(saida, Buffer.from(f.data, 'base64')); };
const irEtapa = async i => { await avaliar(`const b = document.querySelectorAll('#steps button'); if (b[${i}]) b[${i}].click(); window.scrollTo(0, 0); return b.length;`); await espera(600); };
// texto visível da etapa (título, texto, leituras, status) — para o juiz ler os valores calculados
const TEXTO = `const t = s => { const e = document.querySelector(s); return e ? e.innerText.trim() : ''; };
  const partes = ['#stepTitle', '#stepText', '#tiles', '#stat', '#readouts', '#info'].map(t).filter(Boolean);
  return (partes.length ? partes : [t('main')]).join('\\n\\n');`;
const SVG = `const s = document.querySelector('#cut') && getComputedStyle(document.querySelector('#cut')).display !== 'none' ? document.querySelector('#cut') : document.querySelector('#sys') || document.querySelector('#stage svg') || document.querySelector('main svg');
  return s ? '<?xml version="1.0" encoding="UTF-8"?>\\n' + s.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"') : '';`;

// apaga só o que este script gera para cada lote pedido (loteN/ e juiz-loteN.zip); o resto da pasta, como as respostas dos juízes, fica
fs.mkdirSync(SAIDA, { recursive: true });
for (const [k, lote] of LOTES.entries()) {
  const nums = lote.filter(n => !SO || SO.includes(n));
  if (!nums.length) continue;
  const dir = path.join(SAIDA, `lote${k + 1}`);
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(path.join(SAIDA, `juiz-lote${k + 1}.zip`), { force: true });
  fs.mkdirSync(dir, { recursive: true });
  const listaArq = [], mods = new Set();
  for (const n of nums) {
    const arq = arqDe(n); if (!arq) continue;
    process.stdout.write(`aula ${n} … `);
    modulos(arq).forEach(m => mods.add(m));
    fs.copyFileSync(path.join(raiz, 'aulas', arq), path.join(dir, `aula${n}-codigo.html.txt`));
    await abrir(arq, 'creme');
    const nEt = await avaliar(`return document.querySelectorAll('#steps button').length;`) || 0;
    const escolha = nEt ? [...new Set([0, Math.floor((nEt - 1) / 2), nEt - 1])] : [null];
    let textos = `# Aula ${n} — textos renderizados (tema creme)\n\nPágina: ${SITE}${arq}\n`;
    for (let e = 0; e < Math.max(1, nEt); e++) {
      if (nEt) await irEtapa(e);
      if (nEt) textos += `\n## Etapa ${e + 1}\n\n${(await avaliar(TEXTO)) || ''}\n`;
      else {
        // página sem etapas (aula 12): texto da página, o detalhe de cada linha da tabela e o exercício
        textos += `\n## Página\n\n${(await avaliar(`const m = document.querySelector('main') || document.body; return m.innerText.trim();`)) || ''}\n`;
        const det = await avaliar(`const rows = [...document.querySelectorAll('#tb tr')], d = document.getElementById('det'); if (!rows.length || !d) return ''; return rows.map(r => { r.click(); return d.innerText.trim(); }).join('\\n\\n');`);
        if (det) textos += `\n## Detalhe de cada código (painel aberto ao tocar na linha)\n\n${det}\n`;
      }
      if (escolha.includes(nEt ? e : null)) await foto(path.join(dir, `aula${n}-etapa${nEt ? e + 1 : 1}-creme.png`));
    }
    const calc = await avaliar(`const d = document.getElementById('calculos'); if (!d) return ''; d.open = true; const s = d.innerText.trim(); d.open = false; return s;`);
    if (calc) textos += `\n## Quadro “Como o cálculo funciona” (com a etiqueta de origem de cada conta)\n\n${calc}\n`;
    fs.writeFileSync(path.join(dir, `aula${n}-textos.md`), textos);
    const meio = escolha[Math.floor(escolha.length / 2)];
    if (meio !== null) await irEtapa(meio);
    // cada gráfico do painel numa imagem própria (ficam fora da área visível da tela)
    const nG = await avaliar(`window.__g = [...new Set(document.querySelectorAll('svg.chart, .card svg, #side svg'))].filter(s => s.getBoundingClientRect().width > 50); return window.__g.length;`) || 0;
    for (let g = 0; g < nG; g++) {
      const b = JSON.parse(await avaliar(`const s = window.__g[${g}]; s.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 250)); const c = (s.closest('.card') || s).getBoundingClientRect(); return JSON.stringify({ x: c.x, y: c.y, width: c.width, height: c.height });`));
      const f = await cdp('Page.captureScreenshot', { format: 'png', clip: { ...b, scale: 1.5 } });
      fs.writeFileSync(path.join(dir, `aula${n}-grafico${g + 1}.png`), Buffer.from(f.data, 'base64'));
    }
    await avaliar(`window.scrollTo(0, 0); document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; }); return 1;`);
    const svg = await avaliar(SVG);
    if (svg) fs.writeFileSync(path.join(dir, `aula${n}-desenho.svg`), svg);
    await abrir(arq, 'escuro'); if (meio !== null) await irEtapa(meio);
    await foto(path.join(dir, `aula${n}-etapa${meio === null ? 1 : meio + 1}-escuro.png`));
    listaArq.push([n, arq]);
    console.log('ok');
  }
  // módulos e estilo comuns do lote num só arquivo
  let mt = `// Módulos JavaScript e CSS usados pelas aulas deste lote (${nums.join(', ')}), na íntegra.\n`;
  for (const m of [...mods, 'aula.css']) mt += `\n\n// ===================== aulas/${m} =====================\n\n` + fs.readFileSync(path.join(raiz, 'aulas', m), 'utf8');
  fs.writeFileSync(path.join(dir, 'modulos-e-estilo.js.txt'), mt);
  fs.writeFileSync(path.join(dir, 'PEDIDO.md'), pedido(listaArq));
  const zip = path.join(SAIDA, `juiz-lote${k + 1}.zip`);
  execFileSync('zip', ['-qj', zip, ...fs.readdirSync(dir).map(f => path.join(dir, f))]);
  console.log(`lote ${k + 1}: ${zip} (${(fs.statSync(zip).size / 1024 / 1024).toFixed(1)} MB)`);
}
ws.close(); chrome.kill(); servidor.close();
try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 3 }); } catch {}
process.exit(0);

function pedido(lista) {
  const aulas = lista.map(([n, arq]) => `${+n}. **${arq.replace(/\.html$/, '')}**: ${FOCO[n]}.
   Arquivos: \`aula${n}-codigo.html.txt\` (código da página), \`aula${n}-textos.md\` (texto de cada etapa com os valores calculados), \`aula${n}-desenho.svg\` (desenho já gerado), \`aula${n}-etapa*-creme.png\` e \`-escuro.png\` (capturas da tela) e \`aula${n}-grafico*.png\` (gráficos do painel na etapa do meio).`).join('\n');
  return `Você é um engenheiro mecânico especialista em motocicletas e professor exigente. Seu papel é de **JUIZ HOSTIL**: encontrar tudo o que está errado, impreciso ou mal ensinado num curso interativo gratuito, em português do Brasil, sobre o funcionamento de motos. A moto de exemplo é a Bajaj Dominar NS200 (monocilíndrico 4T de 199,5 cc, 72 × 49 mm, arrefecido a líquido, injeção eletrônica, SOHC com balancins e 4 válvulas, 24 cv a 9.750 rpm, 18,6 N·m a 8.000 rpm, entre-eixos de 1.363 mm, garfo invertido Ø33 mm, monoamortecedor com Nitrox, ABS).

**Você não precisa acessar a internet: todo o material está nos arquivos anexos.** As páginas são HTML com JavaScript (desenhos técnicos em SVG animados, controles, gráficos e um teste de 4 perguntas no fim). Para cada aula há:
- o código-fonte da página, com o modelo físico, os valores e os textos;
- os textos que a página mostra em cada etapa, já com os números calculados;
- o desenho SVG como ele fica na tela;
- capturas de tela (tema creme e escuro) e uma imagem de cada gráfico.

O arquivo \`modulos-e-estilo.js.txt\` traz, na íntegra, os módulos JavaScript que essas aulas usam (montagem da aula, kit de desenho, cortes técnicos, medidas do motor, teste) e o CSS.
Se quiser ver a página funcionando, ela também está em ${SITE}index.html (opcional).

## Aulas deste lote e o que conferir

${aulas}

## Para cada aula, procure

a) erros de física ou de engenharia: fórmula errada, sinal trocado, unidade errada, valor fora da realidade de uma moto de 200 cc;
b) desenho que contradiz o texto ou a física: peças que não se tocam, sentido de giro errado, proporções absurdas, animação fora de sincronia com o ângulo (use o SVG, as capturas e o código);
c) o que um aluno iniciante aprenderia de errado ou ficaria sem entender;
d) dados do manual da NS200 citados de forma incorreta (aponte só o que você tem certeza; o que for dúvida, marque como "conferir"). Cada aula tem o quadro "Como o cálculo funciona", em que cada conta leva uma etiqueta de origem: fórmula, manual, modelo ou estimativa. Critique uma simplificação marcada como modelo ou estimativa só se ela ensinar algo errado, e aponte também etiquetas que não batem com a origem real do número;
e) perguntas do teste com resposta errada, ambígua ou fácil demais;
f) problemas de leitura: texto sobreposto, contraste ruim no tema creme ou escuro.

## Formato da resposta

**Responda inteiramente em Markdown**, pronto para salvar num arquivo \`.md\`:

1. Um título \`## Aula N — nome\` por aula, seguido de uma tabela Markdown com as colunas: \`Gravidade\` (crítico / importante / menor) | \`Onde\` (etapa, peça, gráfico ou linha do código) | \`Problema\` | \`Correção proposta\`.
2. No fim, \`## As 10 correções mais importantes\`, em lista numerada por prioridade.
3. \`## Notas\`: uma tabela com nota de 0 a 10 por aula para correção técnica e outra para clareza didática, com uma frase de justificativa cada.

Seja duro, específico e técnico. Não elogie. Não invente problemas para preencher a tabela: se uma aula estiver correta num item, escreva "sem problemas encontrados" nele. Diga claramente se algum arquivo anexo não pôde ser lido.
`;
}
