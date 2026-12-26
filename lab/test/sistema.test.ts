// Teste do molde (P62): vale para todo sistema que tenha `lab/src/ui/<sistema>/definicao.ts`, sem precisar ser citado aqui.
// Cada conferência também acusa um erro posto de propósito no exemplo.
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { grafo, peca } from '../src/pecas/grafo';
import type { Definicao, P3 } from '../src/ui/sistema/definicao';
import { DEFINICAO as EXEMPLO } from '../src/ui/exemplo/definicao';
import { carenagem, type P } from './glb';

const modulos = import.meta.glob<{ DEFINICAO?: Definicao }>('../src/ui/*/definicao.ts', { eager: true });
const SISTEMAS = Object.entries(modulos).filter(([, m]) => m.DEFINICAO).map(([c, m]) => [c.split('/').at(-2)!, m.DEFINICAO!] as const);
const cru = import.meta.glob<string>('../src/ui/**/*.ts', { eager: true, query: '?raw', import: 'default' });

/** As perguntas têm 3 opções diferentes, uma certa, e resposta. */
const perguntas = (d: Definicao) => d.perguntas.flatMap((p, i) => [p.pergunta.trim() ? '' : 'sem pergunta', new Set(p.opcoes).size === 3 && p.opcoes.length === 3 ? '' : 'não tem 3 opções diferentes', Number.isInteger(p.certa) && p.certa >= 0 && p.certa < 3 ? '' : 'nenhuma opção certa', p.resposta.trim() ? '' : 'sem resposta', p.cam.length && p.cam[0][0] === 0 && p.cam.every(([f], j) => !j || f > p.cam[j - 1][0]) ? '' : 'câmera fora de ordem'].filter(Boolean).map((x) => `passo ${i + 1}: ${x}`));
/** Toda vista citada existe, larga e estreita. */
const vistas = (d: Definicao) => {
  const citadas = new Set([...d.perguntas.flatMap((p) => p.cam.map(([, v]) => v)), ...d.deOnde.map(([v]) => v), ...d.oQueVer.map((x) => x.vista), ...d.separar.map((x) => x.vista), ...d.cortes.map((x) => x.vista)]);
  for (const pr of [{ id: '', passos: [] as { id: string }[] }, ...grafo.procedimentos.filter((x) => x.passos.every((p) => p.pecas.every((q) => d.pecas.has(q))))]) for (let n = 0; n <= pr.passos.length; n++) citadas.add(d.vistaDoProc(pr.id, pr.passos.slice(0, n).map((x) => x.id)));
  return [...citadas].filter((n) => [false, true].some((estreita) => { try { const v = d.vistas(n, estreita); return ![...v.a, ...v.d].every(Number.isFinite) || !(v.w > 0 && v.h > 0 && v.moto >= 0 && v.moto <= 1) || !v.d.some(Boolean); } catch { return true; } }));
};
/** Todo id de peça existe no grafo ou, declarado à parte, no catálogo. */
const ids = (d: Definicao) => {
  const movidas = grafo.procedimentos.filter((x) => x.passos.every((p) => p.pecas.every((q) => d.pecas.has(q)))).flatMap((x) => x.passos.flatMap((p) => Object.keys(d.mover(p))));
  const fora = Object.keys(d.soNoCatalogo ?? {}), falta = (id: string) => { try { peca(id); return false; } catch { return true; } };
  // As que só estão no catálogo têm ficha lá, e não estão no grafo (senão a ficha de sempre serviria).
  return [...new Set([...d.pecas, ...d.nomes.map((n) => n.id), ...d.sobACarenagem.map((x) => x.id), ...movidas])].filter((id) => falta(id) && !fora.includes(id)).concat(fora.filter((id) => !ficha(id) || !falta(id)));
};
/** Peça "sob a carenagem" não aparece por fora, de nenhum lado. A carenagem é lida com o giro de meia volta; os pontos vão para esse referencial. */
let casca: ReturnType<typeof carenagem> | undefined;
const aparecem = (d: Definicao) => {
  casca ??= carenagem('../public/pecas/terceiros/ns200-fantasma.glb', [0, 0, 0], [-1800, 600, 0, 1300]);
  const a = Math.PI - d.moto.giro, c = Math.cos(a), s = Math.sin(a), leva = (p: P3): P => { const [x, y, z] = p.map((v, i) => v - d.moto.origem[i]); return [c * x + s * z, y, -s * x + c * z]; };
  return d.sobACarenagem.filter((x) => x.pontos.some((p) => casca!.descoberto(leva(p)))).map((x) => x.id);
};

describe.each(SISTEMAS)('molde: %s', (_, d) => {
  it('cada pergunta tem 3 opções, uma certa, resposta e caminho de câmera', () => expect(perguntas(d)).toEqual([]));
  it('toda vista citada existe', () => expect(vistas(d)).toEqual([]));
  it('toda peça citada existe no grafo', () => expect(ids(d)).toEqual([]));
  it('o que fica sob a carenagem não aparece por fora', () => expect(aparecem(d)).toEqual([]), 60000);
});

describe('molde', () => {
  it('acha os sistemas sozinho', () => expect(SISTEMAS.map(([n]) => n)).toEqual(expect.arrayContaining(['eletrica', 'exemplo'])));
  it('cada conferência acusa um erro posto de propósito', () => {
    const E = EXEMPLO as unknown as Definicao, p = E.perguntas[0], com = (x: Partial<typeof p>): Definicao => ({ ...E, perguntas: [{ ...p, ...x }] });
    expect(perguntas(com({ opcoes: ['a', 'b'] }))).toHaveLength(1); expect(perguntas(com({ opcoes: ['a', 'b', 'b'] }))).toHaveLength(1); expect(perguntas(com({ certa: 3 }))).toHaveLength(1); expect(perguntas(com({ resposta: ' ' }))).toHaveLength(1); expect(perguntas(com({ cam: [[0.2, 'lado']] }))).toHaveLength(1);
    expect(vistas(com({ cam: [[0, 'nada']] }))).toEqual(['nada']); expect(vistas({ ...E, deOnde: [['nada', '']] })).toEqual(['nada']); expect(vistas({ ...E, oQueVer: [{ v: 'x', t: '', vista: 'nada' }] })).toEqual(['nada']); expect(vistas({ ...E, vistaDoProc: () => 'nada' })).toEqual(['nada']);
    expect(ids({ ...E, pecas: new Set(['roda.x']) })).toEqual(['roda.x']); expect(ids({ ...E, nomes: [{ id: 'roda.y', t: '', em: [0, 0, 0] }] })).toEqual(['roda.y']);
    expect(ids({ ...E, soNoCatalogo: { 'p0.0': { nome: '', funcao: '' }, 'roda.t': { nome: '', funcao: '' }, 'p28.1': { nome: '', funcao: '' } } })).toEqual(['p0.0', 'roda.t']);
    expect(aparecem({ ...E, sobACarenagem: [{ id: 'roda.t', pontos: [[0, 60, 400]] }] })).toEqual(['roda.t']);   // entre as rodas, rente ao chão, nada cobre
  }, 60000);
  it('o molde não cita sistema nenhum, e nenhum sistema copia o molde', () => {
    const molde = Object.entries(cru).filter(([c]) => c.includes('/ui/sistema/')), PROIBIDAS = /el[eé]tric|alternador|partida|freio|pastilha|bateria|regulador|pedal/i;
    expect(molde.length).toBeGreaterThanOrEqual(5); expect(molde.flatMap(([c, t]) => t.split('\n').filter((l) => PROIBIDAS.test(l)).map((l) => `${c}: ${l.slice(0, 120)}`))).toEqual([]);
    // Quem usa o molde: as pastas com `definicao.ts` e as páginas que chamam `pagina`. As que ainda não migraram têm código próprio.
    const pastas = SISTEMAS.map(([n]) => `/ui/${n}/`), deQuemUsa = Object.entries(cru).filter(([c, t]) => !c.includes('/ui/sistema/') && (pastas.some((p) => c.includes(p)) || /from '\.{1,2}\/sistema\/pagina'/.test(t))); expect(deQuemUsa.length).toBeGreaterThan(8);
    const linhas = new Set(molde.flatMap(([, t]) => t.split('\n').map((l) => l.trim()).filter((l) => l.length > 70)));
    expect(deQuemUsa.flatMap(([c, t]) => t.split('\n').filter((l) => linhas.has(l.trim())).map((l) => `${c}: ${l.trim().slice(0, 100)}`))).toEqual([]);
  });
});
