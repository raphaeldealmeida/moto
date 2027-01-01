#!/usr/bin/env node
// Duas versões de uma página de Peças ficaram iguais? Fotografa os mesmos instantes nas duas e compara imagem, texto e câmera (P62).
// O relógio da página é de mentira: só anda quando este script manda. Assim o instante é o mesmo nas duas, em qualquer computador.
//
// Uso: node ref/navegador/igual.mjs capturar <pasta> [--url http://localhost:5173] [--rota F5-ELET] [--tam 1440x900,390x844] [--tema creme,escuro] [--juntos 4]
//      node ref/navegador/igual.mjs comparar <pasta A> <pasta B> [--limite 0.01]      (limite: % de pontos com diferença visível)
// GPU=1 desenha pela placa de vídeo: dez vezes mais rápido, e repetido sem mudança dá a mesma imagem, ponto a ponto. Sem ela, use --juntos 2.
//      node ref/navegador/igual.mjs velocidade <url A> <url B> [--rota F5-ELET] [--tam 1280x800] [--voltas 3]      (relógio de verdade, A e B alternadas)
// Serve antes e depois de trocar as classes: procura `sis-` e, na falta, `alt-` e `el-`.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { abrirChrome, dorme } from './cdp.mjs';

const args = process.argv.slice(2), tira = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args.splice(i, 2)[1]; };
const rota = tira('rota', 'F5-ELET'), tema = tira('tema', 'creme'), url = tira('url', 'http://localhost:5173'), limite = +tira('limite', 0.01), voltas = +tira('voltas', 3), juntos = +tira('juntos', 4);
const [acao, A, B] = [args[0], args[1], args[2]], tam = tira('tam', acao === 'velocidade' ? '1280x800' : '1440x900'), [W, H] = tam.split('x').map(Number);

const RELOGIO = `(()=>{let t=1000,n=0,fila=[];performance.now=()=>t;window.requestAnimationFrame=(f)=>{fila.push([++n,f]);return n};window.cancelAnimationFrame=(k)=>{fila=fila.filter((x)=>x[0]!==k)};
  window.__anda=(vezes,dt)=>{for(let i=0;i<vezes;i++){t+=dt*1000;const a=fila;fila=[];for(const [,f] of a)f(t)}};
  addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*{transition:none!important;animation:none!important;scroll-behavior:auto!important;caret-color:transparent!important}';document.head.append(s)});})()`;
const AJUDA = `window.__q=(x)=>document.querySelector('.sis-'+x)??document.querySelector('.alt-'+x)??document.querySelector('.el-'+x);window.__p=()=>window.__sistema??window.__eletrica;
  window.__modo=(i)=>__q('modos').children[i].click();window.__sel=(rot,v)=>{const l=[...__q('barra').querySelectorAll('label')].find((x)=>x.firstChild.textContent===rot),s=l.querySelector('select,input');s.value=v;s.dispatchEvent(new Event(s.tagName==='SELECT'?'change':'input',{bubbles:true}))};
  window.__desl=(rot,v)=>{const l=[...document.querySelectorAll('.visual label')].find((x)=>x.textContent.startsWith(rot)),s=l.querySelector('input');s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))};
  window.__marca=(rot)=>[...document.querySelectorAll('.visual label.marca')].find((x)=>x.textContent.startsWith(rot)).querySelector('input').click();
  window.__botao=(rot)=>[...document.querySelectorAll('.visual button')].find((x)=>x.textContent.startsWith(rot)&&!x.hidden).click();
  window.__proc=(v)=>{const s=document.querySelector('.procedimento select');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))};
  window.__fazer=()=>{const b=document.querySelector('.procedimento button[data-passo]');if(b)b.click();return !!b};
  window.__clicar=(x,y)=>{const c=document.querySelector('.palco3d canvas'),r=c.getBoundingClientRect(),o={clientX:r.x+x*r.width,clientY:r.y+y*r.height,bubbles:true,pointerId:1};c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointerup',o))};
  window.__le=()=>{const a=__p(),f=(v)=>v.toArray().map((x)=>+x.toFixed(6)),nomes=[...document.querySelectorAll('.rotulos3d span')].filter((x)=>x.offsetParent).map((x)=>x.textContent);
    const campos=[...document.querySelectorAll('.visual input,.visual select')].map((x)=>x.type==='checkbox'?x.checked:x.value);
    return {texto:document.querySelector('.visual').innerText,campos,nomes,camera:f(a.camera.position),alvo:f(a.ctl.target),marcados:[...document.querySelectorAll('[aria-selected=true],[aria-pressed=true],[aria-current]')].map((x)=>x.textContent),links:document.querySelectorAll('.visual a').length}};`;

/** O que fotografar em cada rota: partes que não dependem uma da outra, cada uma numa página nova. Cada item: [nome, código, segundos até a foto]; dentro da parte, o
 *  código acumula. `em`: por onde a parte abre, quando não é a própria rota. */
const passo = (i) => `document.querySelectorAll('.passeio-numeros button')[${i}].click()`, ESE = `[...document.querySelectorAll('.visual button')].find((b)=>/^E se/.test(b.textContent)&&!b.hidden).click()`;
const passos = (lista, comEse = [], primeiro = 2.6) => lista.flatMap((i) => [[`p${i + 1}-caminho`, passo(i), 0.7], [`p${i + 1}`, '', i ? 2.6 : primeiro], ...(comEse.includes(i) ? [[`p${i + 1}-ese`, ESE, 2.5]] : []), [`p${i + 1}-resposta`, `document.querySelector('.passeio [data-r]').click()`, 1.2]]);
const ver = (l) => l.map((v) => [`ver-${v}`, `__sel('O que ver','${v}')`, 2.5]), onde = (l) => l.map((v) => [`onde-${v.replace(':', '-')}`, `__sel('De onde olhar','${v}')`, 2.5]);
const procedimento = (p, n) => [[p, `__modo(2);__proc('${p}')`, 2.5], ...Array.from({ length: n }, (_, i) => [`${p}-${i + 1}`, '__fazer()', 2])];
const CHEIA = [['cheia', `__q('tela').requestFullscreen=undefined;__q('cheia').click()`, 3], ['cheia-controles', `__q('controles').click()`, 1], ['cheia-recolhido', `__q('recolher').click()`, 2]];
const ROTEIROS = {
  'F5-ELET': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]].map((l) => passos(l, [3, 4, 10, 11], 8)),
      [['mexer', '__modo(1)', 3], ...[0, 1400, 4000, 10000].map((n) => [`rpm-${n}`, `__desl('Rotação do motor',${n})`, 1.5]), ['cargas', `__marca('Ventoinha');__marca('Farol de LED')`, 1], ['sem-farol', `__marca('Farol e luzes')`, 1], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['carga', 'partida', 'consumo', 'alternador', 'regulador', 'diodos', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['u:esquerda', 'u:direita', 'u:magneto', 'u:banco', 'u:frente'])],
      [['separar', `__modo(1);__sel('Quanto separar',1)`, 4], ['separar-alternador', `__sel('Separar','alternador')`, 4], ['separar-partida', `__sel('Separar','partida')`, 4], ['junto', `__sel('Quanto separar',0)`, 4]],
      [['dar-partida', `__modo(1);__desl('Rotação do motor',0);__botao('Dar a partida')`, 3], ['dar-partida-2', '', 5], ['dar-partida-3', '', 9], ['desmontar', '__modo(2)', 2.5], ['corte', `__marca('Embreagem')`, 3], ['sem-corte', `__marca('Embreagem')`, 3]],
      [['marco', `${passo(1)};__botao('prende')`, 4], ['arrasta', `__desl('Linha do tempo',0.7)`, 1], ['toca', `__botao('Tocar')`, 1], ['marco-alternador', `${passo(8)};document.querySelectorAll('.passeio-numeros button')[8].focus();__q('linha').lastElementChild.querySelector('button').click()`, 4], ['arrasta-alternador', `__desl('Linha do tempo',0.3)`, 1], ['capitulo', `__botao('3 Regulador')`, 3], ['repete-cabo', `${passo(0)};__botao('a corrente no cabo')`, 2.5]],
      [['partindo', `__modo(1);__sel('O que ver','consumo');__desl('Rotação do motor',0);__botao('Dar a partida')`, 4], ['partindo-desmontar', '__modo(2)', 2], ['partindo-mexer', '__modo(1)', 2], ['partindo-rpm', `__desl('Rotação do motor',3000)`, 3], ['roda-do-mouse', `document.querySelector('.palco3d canvas').dispatchEvent(new WheelEvent('wheel',{deltaY:-240,clientX:500,clientY:300,bubbles:true,cancelable:true}))`, 1], ['automatico', `__sel('De onde olhar','u:magneto');__sel('De onde olhar','')`, 3], ['teclado', `__q('modos').children[1].focus();document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))`, 2.5], ['passeio', `__modo(1);__botao('Fazer o passeio')`, 9], ['sair', `__botao('Sair do passeio')`, 3], ['sem-nomes', `__marca('Nomes das peças')`, 1]],
      procedimento('proc.bateria', 6), procedimento('proc.magneto', 6), [['passo-solto', `${passo(8)};__sel('De onde olhar','u:frente')`, 3], ['de-volta', passo(6), 3], ...CHEIA],
    ],
    enderecos: ['partida', 'dentro', 'mexer', 'desmontar', 'nova', 'nova/dentro'],
  },
  'F5-DIRECAO': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5]].map((l) => passos(l, [4], 7)), [['p7-meio', passo(6), 5], ['p7-fim', '', 6]], [['p2-corte', passo(1), 6], ['p2-rolamento', '', 7], ['p4-fim', passo(3), 9], ['p5-fim', passo(4), 11]],
      [['mexer', '__modo(1)', 4], ['direita', `__desl('Guidão',1)`, 2], ['frouxa', `__botao('Porca frouxa')`, 3], ['puxa', `__botao('Empurrar e puxar o garfo')`, 2], ['apertada', `__botao('Porca apertada demais')`, 3], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['pecas', 'trail', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'frente', 'deCima', 'pecas', 'batente', 'chao'])],
      [['separar', `__modo(2);__sel('Quanto separar',1)`, 6], ['junto', `__sel('Quanto separar',0)`, 4], ['corte', `__marca('Caixa de direção em corte')`, 4]], procedimento('proc.folga_direcao', 7), CHEIA,
    ],
    enderecos: [],
  },
  'F5-QUADRO': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7]].map((l) => passos(l, [4], 9)),
      [['mexer', '__modo(1)', 4], ['frear', `__botao('Frear')`, 5], ['acelerar', `__botao('Acelerar')`, 5], ['lombada-d', `__botao('Lombada, na frente')`, 5], ['lombada-t', `__botao('Lombada, atrás')`, 5], ['contorno', `__botao('O contorno')`, 5], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['quadro', 'fixa', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'direita', 'cima', 'alto', 'fixa', 'joelho'])],
      [['separar', `__modo(2);__sel('Quanto separar',1)`, 6], ['junto', `__sel('Quanto separar',0)`, 4], ['corte', `__marca('As duas vigas em corte')`, 4]], CHEIA,
    ],
    enderecos: [],
  },
  'F5-FREIOT': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5]].map((l) => passos(l, [4], 7)), [['p3-meio', passo(2), 7], ['p3-fim', '', 4], ['p6-meio', passo(5), 5], ['p6-fim', '', 4]],
      [['mexer', '__modo(1)', 5], ['parou', '', 4], ['limite', `__botao('passa do limite')`, 3], ['sem-abs', `__marca('ABS ligado')`, 2], ['solta', `__botao('solto')`, 4], ['arrasta', `__desl('Pedal do freio',0.6)`, 1], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['pinca', 'mestre', 'fluido', 'pedal', 'abs', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'pinca', 'pedal', 'cima'])],
      [['separar', `__modo(2);__sel('Quanto separar',1)`, 5], ['separar-pinca', `__sel('Separar','pinca')`, 5], ['separar-mestre', `__sel('Separar','mestre')`, 5], ['junto', `__sel('Quanto separar',0)`, 4]],
      [['corte-pinca', `__modo(2);__marca('Pinça em corte')`, 4], ['corte-mestre', `__marca('Cilindro mestre em corte')`, 4], ['corte-pisado', `__desl('Pedal do freio',0.8)`, 1], ['sem-corte', `__marca('Cilindro mestre em corte')`, 3]], procedimento('proc.pastilhas_t', 2), CHEIA,
    ],
    enderecos: [],
  },
  F5: {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7]].map((l) => passos(l, [4], 7)), [['p1-meio', passo(0), 6], ['p1-fim', '', 4], ['p2-meio', passo(1), 5], ['p2-fim', '', 5]], [['p3-fim', passo(2), 9], ['p6-meio', passo(5), 9], ['p6-fim', '', 4], ['p7-fim', passo(6), 8], ['p8-aliviando', passo(7), 5]],
      [['mexer', '__modo(1)', 5], ['parou', '', 4], ['abs-alivia', `__marca('ABS aliviando')`, 2], ['duzentos', `__marca('ABS aliviando');__botao('200 N')`, 3], ['solta', `__botao('solta')`, 4], ['arrasta', `__desl('Manete',0.6)`, 1], ['ficha', '__clicar(0.8,0.55)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['pinca', 'mestre', 'freio', 'fluido', 'abs', 'roda', 'direcao', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'frente', 'pinca', 'guidao', 'abs2'])],
      [['separar', `__modo(2);__sel('Quanto separar',1)`, 5], ['separar-pinca', `__sel('Separar','pinca')`, 5], ['separar-mestre', `__sel('Separar','mestre')`, 5], ['junto', `__sel('Quanto separar',0)`, 4]],
      [['corte-pinca', `__modo(2);__marca('Pinça em corte')`, 4], ['corte-mestre', `__marca('Cilindro da manete em corte')`, 4], ['corte-puxada', `__desl('Manete',0.8)`, 1], ['sem-corte', `__marca('Cilindro da manete em corte')`, 3]],
      procedimento('proc.pastilhas_d', 4), procedimento('proc.pinca_d', 4), procedimento('proc.folga_direcao', 7), CHEIA,
    ],
    enderecos: ['pinca'],
  },
  'F5-SUSPT': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7]].map((l) => passos(l, [], 7)), ...[0, 3, 5, 6, 7].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 5]]),
      [['mexer', '__modo(1)', 5], ['fim', `__botao('fim do curso')`, 4], ['solta', `__botao('roda solta')`, 4], ['arrasta', `__desl('Arraste',0.6)`, 1], ['ficha', '__clicar(0.5,0.5)', 1], ['com-oleo', `__botao('Passar na lomba')`, 5], ['sem-oleo', `__botao('Passar na lomba sem')`, 5], ['sem-oleo-depois', '', 25]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['semRoda', 'amort', 'medidas', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'traseira', 'tras', 'amort'])],
      [['separar', `__modo(2);__sel('Quanto separar',1)`, 6], ['separar-amort', `__sel('Separar','amort')`, 6], ['junto', `__sel('Quanto separar',0)`, 4]],
      [['corte-tras', `__modo(2);__marca('Amortecedor em corte, visto por trás')`, 4], ['corte-lado', `__marca('Amortecedor em corte, visto de lado')`, 4], ['corte-curso', `__desl('Arraste',0.9)`, 1], ['sem-corte', `__marca('Amortecedor em corte, visto de lado')`, 3]], CHEIA,
    ],
    enderecos: ['passeio'],
  },
  'F5-TREM': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7], [8, 9]].map((l) => passos(l, [], 7)), ...[0, 2, 3, 4, 5, 6, 7, 8].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 5]]),
      [['rampas-acelerar', `__modo(1);__botao('Acelerando')`, 5], ['rampas-reduzir', `__botao('Reduzindo de uma vez')`, 5], ['rampas-manete', `__botao('Manete puxada')`, 5]],
      [['mexer', '__modo(1)', 5], ['puxada', `__botao('toda puxada')`, 4], ['pega', `__botao('onde ela pega')`, 4], ['solta', `__botao('manete solta')`, 4], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['embreagem', 'motor', 'transmissao', 'roda', 'caminho', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'esquerda', 'fora', 'motor', 'cambio', 'corrente'])],
      [['separar', `__modo(2);__sel('Quanto separar',1)`, 6], ['separar-trem', `__sel('Separar','trem')`, 6], ['junto', `__sel('Quanto separar',0)`, 4]],
      [['corte-quarto', `__modo(2);__marca('Embreagem sem um quarto')`, 4], ['corte-meio', `__marca('Embreagem cortada ao meio, com o motor parado')`, 4], ['sem-corte', `__marca('Embreagem cortada ao meio, com o motor parado')`, 3]], CHEIA,
    ],
    enderecos: ['embreagem', 'rampas'],
  },
  'F5-TREM/cambio': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7]].map((l) => passos(l, [2], 7)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 5]]),
      [['mexer', '__modo(1)', 5], ['quinta', `__botao('5ª')`, 9], ['neutro', `__botao('N')`, 25], ['ficha', '__clicar(0.5,0.4)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['eixos', 'caminho', 'garras', 'seletor', 'trinco', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'esquerda', 'cima', 'dentes', 'seletor'])],
      [['separar-meio', `__modo(2);__sel('Quanto separar',1)`, 4], ['separar', '', 7], ['junto', `__sel('Quanto separar',0)`, 5]],
      [['corte-par', `__modo(2);__marca('Corte no par da 4ª')`, 4], ['corte-garras', `__marca('A 2ª sem um pedaço')`, 4], ['corte-pino', `__marca('O pino do garfo')`, 4], ['sem-corte', `__marca('O pino do garfo')`, 3]], CHEIA,
    ],
    enderecos: [],
  },
  'F5-TREM/valvulas': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7]].map((l) => passos(l, [7], 7)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 5]]),
      [['mexer', '__modo(1)', 5], ['toda-aberta', `__sel('O que ver','ressalto');__botao('Toda aberta')`, 3], ['sem-folga', `__sel('O que ver','folga');__botao('Quente, sem folga')`, 3], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['ressalto', 'tempos', 'folga', 'marcas', 'tudo'])],
      [['separar-meio', `__modo(2);__sel('Quanto separar',1)`, 3], ['separar', '', 7], ['junto', `__sel('Quanto separar',0)`, 5]],
      [['corte-valvula', `__modo(2);__marca('Corte na válvula de escape')`, 4], ['corte-cilindro', `__marca('Corte no cilindro, com as duas válvulas')`, 4], ['sem-corte', `__marca('Corte no cilindro, com as duas válvulas')`, 3]], CHEIA,
    ],
    enderecos: [],
  },
  'F5-ARREF': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6, 7]].map((l) => passos(l, [6], 7)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 5]]),
      [['mexer', '__modo(1)', 5], ['frio', `__botao('Frio')`, 6], ['demais', `__botao('Quente demais')`, 6], ['dia', `__sel('Moto parada em','quente')`, 5], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['circuito', 'bomba', 'termostato', 'radiador', 'tampa', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['lado', 'conjunto', 'frente', 'cima'])],
      [['separar-meio', `__modo(2);__sel('Quanto separar',1)`, 4], ['separar', '', 8], ['junto', `__sel('Quanto separar',0)`, 5]],
      [['corte-termostato', `__modo(2);__marca('Corte no termostato')`, 4], ['corte-bomba', `__marca('Bomba sem a tampa')`, 4], ['sem-corte', `__marca('Bomba sem a tampa')`, 3]], procedimento('proc.radiador', 4), procedimento('proc.termostato', 3), CHEIA,
    ],
    enderecos: ['dentro'],
  },
  'F5-OLEO': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5], [6]].map((l) => passos(l, [6], 7)), ...[0, 1, 2, 3, 4, 5, 6].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 6]]),
      [['mexer', '__modo(1)', 5], ['estrada', `__botao('Estrada')`, 4], ['frio', `__botao('Frio e acelerado')`, 5], ['quente', `__botao('Muito quente')`, 5], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['engrenagens', 'bomba', 'valvula', 'linha', 'filtro', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['motor', 'esquerda', 'baixo', 'cabecote', 'lado'])],
      [['separar-meio', `__modo(2);__sel('Quanto separar',1)`, 4], ['separar', '', 8], ['junto', `__sel('Quanto separar',0)`, 5]],
      [['corte-bomba', `__modo(2);__marca('Bomba aberta')`, 4], ['corte-linha', `__marca('Tela, bomba e filtro')`, 4], ['sem-corte', `__marca('Tela, bomba e filtro')`, 3]], procedimento('proc.filtro_oleo', 2), procedimento('proc.tela_oleo', 2), procedimento('proc.bomba_oleo', 3), CHEIA,
    ],
    enderecos: ['dentro'],
  },
  'F5-INJ': {
    partes: [
      ...[[0, 1], [2, 3], [4, 5]].map((l) => passos(l, [5], 6)), ...[0, 1, 2, 3, 4, 5].map((i) => [[`p${i + 1}-meio`, passo(i), 5], [`p${i + 1}-fim`, '', 6]]),
      [['mexer', '__modo(1)', 5], ['marcha-lenta', `__botao('Marcha lenta')`, 4], ['rapido', `__botao('105 km/h')`, 5], ['jato', `__botao('Jato')`, 4], ['ficha', '__clicar(0.5,0.5)', 1]],
      [['mexer-ver', '__modo(1)', 3], ...ver(['ar', 'gasolina', 'comando', 'evap', 'tubo', 'corpo', 'injetor', 'bomba', 'ciclo', 'tudo'])], [['mexer-onde', '__modo(1)', 3], ...onde(['direita', 'esquerda', 'admissao', 'porTanque', 'cima', 'lado'])],
      [['separar-meio', `__modo(2);__sel('Quanto separar',1)`, 4], ['separar', '', 8], ['junto', `__sel('Quanto separar',0)`, 5]],
      [['corte-tubo', `__modo(2);__marca('Tubo de admissão')`, 4], ['corte-injetor', `__marca('Injetor ao meio')`, 4], ['corte-bomba', `__marca('Tanque e bomba')`, 4]], procedimento('proc.corpo_borboleta', 2), procedimento('proc.injetor', 2), procedimento('proc.bomba', 3), CHEIA,
    ],
    enderecos: ['dentro'],
  },
};

/** Cada parte abre o seu Chrome; `juntos` ao mesmo tempo. */
async function capturar() {
  mkdirSync(A, { recursive: true }); const rot = ROTEIROS[rota], dados = {}, erros = new Set(), inicio = Date.now(), fila = [];
  for (const t of tam.split(',')) for (const tm of tema.split(',')) { const de = `${t.split('x')[0]}-${tm}`; for (const p of rot.partes) fila.push({ t, tm, de, e: rota, lista: p }); if (tm === tema.split(',')[0]) for (const e of rot.enderecos) fila.push({ t, tm, de, e: `${rota}/${e}`, lista: [[`endereco-${e.replace('/', '-')}`, '', 0]] }); }
  const uma = async ({ t, tm, de, e, lista }) => {
    const c = await abrirChrome('igual'); try {
      const [w, hh] = t.split('x').map(Number); await c.tamanho(w, hh); await c.cdp('Page.addScriptToEvaluateOnNewDocument', { source: RELOGIO });
      const calma = async () => { for (let i = 0, n = c.pedidos.length, q = 0; i < 200 && (q < 4 || c.baixando()); i++) { await dorme(60); q = c.pedidos.length === n ? q + 1 : 0; n = c.pedidos.length; } };
      await c.abrir(`${url}/moto/pecas/#${e}`, tm); await c.rodar(AJUDA); for (let i = 0; i < 120; i++) { await c.rodar('__anda(2,0.05)'); if (await c.rodar('!!__p()&&!__p().estado.quente')) break; await dorme(250); } await calma(); await c.rodar('__anda(20,0.1)');
      for (const [nome, js, s] of lista) {
        if (js) { await c.rodar(`(()=>{${js}})()`); await calma(); } await c.rodar(`__anda(${Math.round(s * 10)},0.1)`); const n = `${de}-${nome}`; dados[n] = await c.rodar('__le()'); await dorme(80);
        await c.foto(`${A}/${n}.png`, await c.rodar(`(()=>{const r=(document.querySelector('.cheia')??document.querySelector('.visual')).getBoundingClientRect();return{x:Math.max(0,Math.floor(r.x+scrollX)),y:Math.max(0,Math.floor(r.y+scrollY)),width:Math.min(innerWidth,Math.ceil(r.width)),height:Math.min(Math.ceil(r.height),1500)}})()`));
      }
    } catch (x) { erros.add(`${de} ${lista[0][0]}: ${x.message}`); } finally { for (const x of c.erros) erros.add(x); await c.fechar(); }
  };
  await Promise.all(Array.from({ length: juntos }, async () => { while (fila.length) await uma(fila.shift()); }));
  writeFileSync(`${A}/dados.json`, JSON.stringify(dados, Object.keys(dados).sort().concat(['texto', 'campos', 'nomes', 'camera', 'alvo', 'marcados', 'links']), 1)); console.log(`${Object.keys(dados).length} instantes em ${A}, ${Math.round((Date.now() - inicio) / 1000)} s`); for (const e of erros) console.log('ERRO', e); process.exitCode = erros.size ? 1 : 0;
}

function comparar() {
  const [a, b] = [A, B].map((p) => JSON.parse(readFileSync(`${p}/dados.json`, 'utf8'))), nomes = Object.keys(a); let falhas = 0, pior = 0;
  const falta = [...nomes.filter((n) => !b[n]), ...Object.keys(b).filter((n) => !a[n])]; if (falta.length) { falhas++; console.log('FALHA instantes só de um lado:', falta.join(', ')); }
  for (const n of nomes.filter((x) => b[x])) {
    const dif = Object.keys(a[n]).filter((k) => JSON.stringify(a[n][k]) !== JSON.stringify(b[n][k]));
    const pontos = readFileSync(`${A}/${n}.png`).equals(readFileSync(`${B}/${n}.png`)) ? 0 : (() => { let s; try { s = execFileSync('compare', ['-metric', 'AE', '-fuzz', '2%', `${A}/${n}.png`, `${B}/${n}.png`, 'null:'], { stdio: ['ignore', 'pipe', 'pipe'] }); return 0; } catch (e) { s = String(e.stderr); return parseFloat(s) || (/^0/.test(s) ? 0 : NaN); } })();
    const [w, h] = execFileSync('identify', ['-format', '%w %h', `${A}/${n}.png`]).toString().split(' ').map(Number), pc = (100 * pontos) / (w * h); pior = Math.max(pior, Number.isNaN(pc) ? 100 : pc);
    if (dif.length || !(pc <= limite)) { falhas++; console.log(`FALHA ${n}: ${pc.toFixed(4)} % dos pontos${dif.length ? `; diferente: ${dif.join(', ')}` : ''}`); for (const k of dif.slice(0, 3)) { const [x, y] = [a, b].map((d) => (typeof d[n][k] === 'string' ? d[n][k] : JSON.stringify(d[n][k]))); let i = 0; while (x[i] === y[i]) i++; console.log(`   ${k}: …${x.slice(Math.max(0, i - 30), i + 60).replace(/\n/g, '|')}  →  …${y.slice(Math.max(0, i - 30), i + 60).replace(/\n/g, '|')}`); } }
  }
  console.log(`${nomes.length} instantes, ${readdirSync(A).length - 1} imagens; pior diferença: ${pior.toFixed(4)} %; ${falhas ? `${falhas} falhas` : 'iguais'}`); process.exitCode = falhas ? 1 : 0;
}

/** Quadros por segundo com o relógio de verdade, alternando A e B no mesmo computador e na mesma sessão. */
async function velocidade() {
  const LUGARES = { 'F5-ELET': [['passo 1', 'passeio', 0], ['passo 3', 'passeio', 2], ['passo 7', 'passeio', 6], ['passo 9', 'passeio', 8], ['passo 12', 'passeio', 11], ['Mexer', 'modo', 1]], F5: [1, 2, 3, 5, 7].map((n) => [`passo ${n}`, 'passeio', n - 1]).concat([['Mexer', 'modo', 1]]) }[rota], soma = LUGARES.map(() => [0, 0]);
  const c = await abrirChrome('veloz'); await c.tamanho(W, H);
  for (let v = 0; v < voltas; v++) for (const lado of v % 2 ? [1, 0] : [0, 1]) {
    await c.abrir(`${[A, B][lado]}/moto/pecas/#${rota}`, tema); await c.rodar(AJUDA);
    for (const [i, [, onde, n]] of LUGARES.entries()) { await c.rodar(onde === 'modo' ? `__modo(${n})` : `document.querySelectorAll('.passeio-numeros button')[${n}].click()`); await dorme(i ? 2500 : 8000); soma[i][lado] += await c.quadros(4000) / voltas; }
  }
  let ta = 0, tb = 0; LUGARES.forEach(([nome], i) => { const [a, b] = soma[i]; ta += 1 / a; tb += 1 / b; console.log(`${nome}: ${a.toFixed(1)} → ${b.toFixed(1)} quadros/s (${((100 * b) / a).toFixed(0)} %)`); });
  console.log(`todos juntos, pelo tempo por quadro: ${((100 * ta) / tb).toFixed(1)} %`); await c.fechar();
}
await { capturar, comparar, velocidade }[acao]();
