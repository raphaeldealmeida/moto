#!/usr/bin/env node
// Desenho da aula 17 em SVG solto, sem navegador: as mesmas funções da página, com as cores do tema no lugar das variáveis.
// Uso: node ref/navegador/aula17-svg.mjs <pasta> [nome...]   (depois: convert arquivo.svg arquivo.png)
import fs from 'node:fs'; import path from 'node:path';
import { aplicar, cena, compor, CORES, grade } from '../../aulas/quadro-desenho.js';
import { empurrao } from '../../aulas/direcao-conta.js';
const css = fs.readFileSync(new URL('../../aulas/aula.css', import.meta.url), 'utf8'), vars = (bloco) => Object.fromEntries([...bloco.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
const partes = css.split('html[data-tema="escuro"] {'), TEMA = { creme: vars(partes[0]), escuro: vars(partes[1].split('}')[0]) };
export function svg(S, tema = 'creme') {
  let corpo;
  if (S.grade) corpo = grade();
  else {
    const at = {}, tx = {}; let ids = []; const tela = cena();
    aplicar(compor(S), (id, a) => { const { texto, cor, tinta, vis, op, ...r } = a; at[id] = { ...at[id], ...r, ...(cor ? { fill: cor } : {}), ...(tinta ? { stroke: tinta } : {}), ...(vis === false ? { display: 'none' } : {}), ...(op !== undefined ? { opacity: op } : {}) }; if (texto !== undefined) tx[id] = texto; }, (o) => { ids = o; });
    const grupos = Object.fromEntries([...tela.matchAll(/<g id="(q\d+)"[\s\S]*?<\/g>/g)].map((m) => [m[1], m[0]]));
    corpo = tela.replace(/<g id="pecas17">[\s\S]*?<\/g><\/g>/, `<g id="pecas17">${ids.map((i) => grupos[i]).join('')}</g>`);
    corpo = corpo.replace(/<(g|path|circle|text) id="([\w-]+)"([^>]*?)(\/?)>/g, (m, t, id, resto, f) => { const a = at[id] ?? {}; for (const k of Object.keys(a)) resto = resto.replace(new RegExp(` ${k}="[^"]*"`), ''); return `<${t} id="${id}"${resto}${Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('')}${f}>${tx[id] ?? ''}`; });
  }
  const c = { ...TEMA[tema], ...Object.fromEntries(Object.entries(CORES[tema]).map(([k, v]) => [`q-${k}`, v])) };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 524" width="1120" height="1048" font-family="DejaVu Sans, sans-serif" font-weight="600"><rect width="560" height="500" fill="${c.stage}"/><g fill="${c['k-ink']}">${corpo}</g></svg>`.replace(/var\(--([\w-]+)\)/g, (_, k) => c[k] ?? 'magenta');
}
export function estadoEq(v, op, t) { const r = empurrao({ v: v / 3.6, ...op }), i = Math.min(r.s.length - 1, Math.round(t / 0.02)); return { eq: r.s[i], rastro: r.s.slice(0, i + 1).map((a) => [a.x, a.y]), caiu: r.caiu && i === r.s.length - 1 }; }
const B = { step: 0, t: 0, tipo: 'perimetral', sit: 'frear', sinal: 'certo', guidao: 0 };
export const QUADROS = {
  'p1-junto': { ...B, t: 0 }, 'p1-separado': { ...B, t: 3.5 }, 'p2-lado': { ...B, step: 1, t: 8.6 }, 'p2-cima': { ...B, step: 1, t: 2.4 }, 'p2-berco': { ...B, step: 1, t: 8.6, tipo: 'berco' }, 'p2-trelica': { ...B, step: 1, t: 8.6, tipo: 'trelica' }, 'p2-tres': { grade: true },
  'p3-a': { ...B, step: 2, t: 1.05 }, 'p3-b': { ...B, step: 2, t: 3.14 }, 'p3-custo': { ...B, step: 2, lado: 'custo' }, 'p4-frear': { ...B, step: 3, t: 1.6 }, 'p4-acelerar': { ...B, step: 3, t: 1.6, sit: 'acelerar' }, 'p4-buraco-frente': { ...B, step: 3, t: 0.37, sit: 'buraco_d' }, 'p4-buraco-tras': { ...B, step: 3, t: 0.37, sit: 'buraco_t' },
  'p5-reto': { ...B, step: 4 }, 'p5-esquerda': { ...B, step: 4, guidao: 30 }, 'p5-direita': { ...B, step: 4, guidao: -30 },
  'p6-comeco': { ...B, step: 5, ...estadoEq(30, {}, 0.3) }, 'p6-meio': { ...B, step: 5, ...estadoEq(30, {}, 1.2) }, 'p6-fim': { ...B, step: 5, ...estadoEq(30, {}, 5) }, 'p6-sem-giro': { ...B, step: 5, ...estadoEq(30, { giro: false }, 6) }, 'p6-piloto': { ...B, step: 5, piloto: true, ...estadoEq(12, { piloto: true }, 0.3) },
  'p7-certo': { ...B, step: 6, t: 3 }, 'p7-folga': { ...B, step: 6, t: 0.37, sinal: 'folga' }, 'p7-presa': { ...B, step: 6, t: 1.5, sinal: 'presa' }, 'p7-torto': { ...B, step: 6, t: 3, sinal: 'torto' },
};
if (process.argv[1]?.endsWith('aula17-svg.mjs')) {
  const pasta = path.resolve(process.argv[2] ?? '.'), so = process.argv.slice(3); fs.mkdirSync(pasta, { recursive: true });
  for (const [n, S] of Object.entries(QUADROS)) for (const tema of ['creme', 'escuro']) if (!so.length || so.includes(n)) fs.writeFileSync(path.join(pasta, `${n}${tema === 'escuro' ? '-escuro' : ''}.svg`), svg(S, tema));
}
