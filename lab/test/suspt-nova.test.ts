// P63.2: a conta, a história da lomba e o separar da suspensão traseira no molde. As regras comuns estão em sistema.test.ts; as peças, em susp3d.test.ts.
import { describe, expect, it } from 'vitest';
import { CURSO_MAX, CURSO_PARADA, estadoSusp, INDICE_MOLA, PARTES, passarLomba, posMola, quadroDe, RAZAO } from '../src/pecas/susp-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';
import { ficha } from '../src/catalogo';
import { andarHistoria, daLinha, instante, kgN, leituras, naLinha, noInstante, PARADA, T0, T1, valorDaPeca, type Historia } from '../src/ui/suspt/conta';
import { donoDe } from '../src/ui/suspt/cena';
import { DEFINICAO, PASSOS } from '../src/ui/suspt/definicao';
import { aparece, separar, type FocoS } from '../src/ui/suspt/separar';
import { andarCurso, doCurso, mandar } from '../src/ui/sistema/curso';

const NOMES = Object.keys(PARTES), FOCOS: FocoS[] = ['sistema', 'amort'];
const bruto = new Map((['amortecedor', 'balanca', 'quadro', 'roda'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/susp-t-${a}.glb`)])), GRANDES = new Set(['pneu', 'aro', 'balanca', 'quadro']);
{ const v = posMola(estadoSusp(CURSO_PARADA).L), t = new Float64Array(INDICE_MOLA.length * 3); INDICE_MOLA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); bruto.set('mola', t); }
/** Quem atravessa quem num ponto do separar, com a moto parada. A peça que está escondida não conta; ao abrir só o amortecedor, a cena tira o quadro antes. */
function colisoes(foco: FocoS, u: number, erro: Record<string, P> = {}): string[] {
  const e = estadoSusp(CURSO_PARADA), S = new Map<string, Solido>(), o: P = [0, 0, 0], out: string[] = [];
  for (const n of NOMES) {
    if (aparece(n, u, foco) < 0.02 || (foco === 'amort' && u > 0 && PARTES[n].arquivo === 'quadro')) continue; const t = bruto.get(n)!.slice(), q = quadroDe(PARTES[n].arquivo, e, PARTES[n].anda), d = separar(n, e, u, foco), x = erro[n] ?? o;
    for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i] + d[0] + x[0], t[i + 1] + d[1] + x[1], t[i + 2] + d[2] + x[2]]; for (let k = 0; k < 3; k++) t[i + k] = q.o[k] + a * q.x[k] + b * q.y[k] + c * q.z[k]; }
    S.set(n, solido(t, 0.15, GRANDES.has(n) ? 5 : 2.5));
  }
  const l = [...S.keys()]; for (const a of l) for (const b of l) if (a < b && penetra(S.get(a)!, o, S.get(b)!, o) + penetra(S.get(b)!, o, S.get(a)!, o) > 5) out.push(`${a} × ${b}`); return out;
}
describe('suspensão traseira no molde (P63.2)', () => {
  it('moto parada e fim do curso: as leituras que a versão anterior mostra, com a balança de 571 mm (P111)', () => {
    expect(Object.fromEntries(leituras(estadoSusp(CURSO_PARADA)))).toEqual({ 'Roda subiu': '36 mm', 'Amortecedor encurtou': '13,8 mm', 'Comprimento do amortecedor': '300 mm', 'Balança girou': '3,7°', 'Força da mola (suposta)': '300 kg de força (2.900 N)', 'Roda ÷ amortecedor': '2,6 para 1' });
    const e = estadoSusp(CURSO_MAX); expect(Object.fromEntries(leituras(e))['Força da mola (suposta)']).toBe(kgN(e.forca)); expect(e.curso / e.encurtou).toBeCloseTo(RAZAO, 1); expect(PARADA * CURSO_MAX).toBeCloseTo(CURSO_PARADA, 9);
  });
  it('a lomba da cena é a da conta, com e sem óleo, em todos os pontos da tabela', () => {
    for (const [caso, oleo] of [['com', true], ['sem', false]] as const) { const P = passarLomba(oleo); P.t.forEach((t, i) => { const x = instante(caso, t); expect(x.zc).toBeCloseTo(P.carroceria[i], 6); expect(x.zr).toBeCloseTo(P.roda[i], 6); expect(x.curso).toBeCloseTo(Math.min(CURSO_MAX, Math.max(0, P.curso[i])), 6); }); }
    const depois = (c: 'com' | 'sem') => Math.max(...Array.from({ length: 100 }, (_, i) => Math.abs(instante(c, 1.5 + i / 50).zc))); expect(depois('com')).toBeLessThan(2); expect(depois('sem')).toBeGreaterThan(20);
  });
  it('a história da lomba não salta, nem quando volta ao começo', () => {
    for (const caso of ['com', 'sem'] as const) {
      const h: Historia = { caso, t: T0, volta: 0 }; let antes = noInstante(h), voltas = 0;
      for (let i = 0; i < 60 * 40; i++) { if (andarHistoria(h, 1 / 60, true)) voltas++; const x = noInstante(h); for (const k of ['zc', 'zr', 'curso'] as const) { expect(Number.isFinite(x[k])).toBe(true); expect(Math.abs(x[k] - antes[k]), `${caso} ${k} em ${h.t}`).toBeLessThan(4.5); } antes = x; }
      expect(voltas).toBeGreaterThan(1);
    }
    for (const t of [T0, 0, 1, T1]) expect(daLinha(naLinha(t))).toBeCloseTo(t, 9);
  });
  it('nenhuma peça salta ao separar, a não ser a que está escondida, e ela aparece inteira nas duas pontas', () => {
    const e = estadoSusp(CURSO_PARADA), saltos: string[] = [];
    for (const f of FOCOS) for (const n of NOMES) {
      let antes = separar(n, e, 0, f); expect(aparece(n, 0, f)).toBe(1); expect(aparece(n, 1, f)).toBe(1);
      for (let i = 1; i <= 1000; i++) { const d = separar(n, e, i / 1000, f), some = aparece(n, i / 1000, f) < 0.02; const salto = Math.max(...d.map((x, k) => Math.abs(x - antes[k]))); if (Number.isNaN(salto) || (!some && salto >= 9)) saltos.push(`${f}: ${n} em ${i / 1000}`); antes = d; }
    }
    expect(saltos).toEqual([]);
  });
  for (const f of FOCOS) it(`separar (${f}): nada atravessa nada no caminho, e o teste acusa quando atravessa`, () => {
    for (let i = 0; i <= 24; i++) expect(colisoes(f, i / 24), `em ${i / 24}`).toEqual([]);
    expect(colisoes(f, 0, { pistao: [1, 0, 0] }).join()).toContain('pistao × tubo');
  }, 120000);
  it('a roda dos passos anda sem saltos e vai de uma ponta à outra', () => {
    for (const p of PASSOS.filter((x) => !x.lomba)) {
      const e = { ...doCurso(), tocando: true, ate: null }; mandar(e, p.de); e.m = p.de; let antes = e.m, max = e.m;
      for (let t = 0; t < 30; t += 1 / 60) { andarCurso(e, { dt: 1 / 60, indo: false, k: 1 }, { livre: false, pronta: true, de: p.de, pontas: [p.de, p.ate], cicla: p.de !== p.ate, dura: 2.6, pausa: 1.1 }); expect(Math.abs(e.m - antes)).toBeLessThan(0.05); antes = e.m; max = Math.max(max, e.m); }
      expect(max).toBeCloseTo(p.ate, 2);
    }
  });
  it('toda parte modelada abre uma ficha, com o valor de agora em quem se mexe', () => {
    for (const n of NOMES) { const id = donoDe(n); expect(DEFINICAO.pecas.has(id) || (!!DEFINICAO.soNoCatalogo?.[id] && !!ficha(id)), `${n}: ${id}`).toBe(true); }
    expect(valorDaPeca('roda.t', estadoSusp(CURSO_MAX))).toMatch(/subiu 120 mm/); expect(valorDaPeca('p27.1', estadoSusp(0))).toMatch(/parado/);
  });
});
