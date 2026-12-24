// P40: a suspensão traseira que se mexe. Nada atravessa nada, o amortecedor tem o comprimento do modelo, e a mola encurta por espira.
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { comprimento } from '../src/modelos/monoshock';
import { COTAS_SUSP, CURSO_MAX, CURSO_PARADA, deslocarSusp, estadoSusp, FIO_MOLA, INDICE_MOLA, MONO, NOMES, PARTES, passarLomba, passosMola, posMola, quadroDe, RAZAO, type EstadoSusp } from '../src/pecas/susp-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['amortecedor', 'balanca', 'quadro', 'roda'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/susp-t-${a}.glb`)]));
const molaEm = (L: number) => { const v = posMola(L), t = new Float64Array(INDICE_MOLA.length * 3); INDICE_MOLA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
/** Triângulos da peça na moto (mm), no estado e na explosão. */
function naMoto(nome: string, e: EstadoSusp, ex: number, erro: P = [0, 0, 0]): Float64Array {
  const t = (nome === 'mola' ? molaEm(e.L) : bruto.get(nome)!).slice(), q = quadroDe(PARTES[nome].arquivo, e, PARTES[nome].anda), d = deslocarSusp(nome, e, ex);
  for (let i = 0; i < t.length; i += 3) {
    const a = t[i] + d[0] + erro[0], b = t[i + 1] + d[1] + erro[1], c = t[i + 2] + d[2] + erro[2];
    for (let k = 0; k < 3; k++) t[i + k] = q.o[k] + a * q.x[k] + b * q.y[k] + c * q.z[k];
  }
  return t;
}
/** Lascas de quina quebrada: até 5 pontos por par não contam. */
const LASCAS = 5, GRANDES = new Set(['pneu', 'aro', 'balanca', 'quadro']);
function colisoes(curso: number, ex = 0, erro: Record<string, P> = {}): string[] {
  const e = estadoSusp(curso), S = new Map<string, Solido>(NOMES.map((n) => [n, solido(naMoto(n, e, ex, erro[n]), 0.15, GRANDES.has(n) ? 5 : 2.5)])), out: string[] = [], o: P = [0, 0, 0];
  for (const a of NOMES) for (const b of NOMES) if (a < b) {
    const n = penetra(S.get(a)!, o, S.get(b)!, o) + penetra(S.get(b)!, o, S.get(a)!, o);
    if (n > LASCAS) out.push(`${a} × ${b}: ${n}`);
  }
  return out;
}
const centro = (nome: string, e: EstadoSusp): P => { const s = solido(naMoto(nome, e, 0)); return [0, 1, 2].map((k) => (s.min[k] + s.max[k]) / 2) as P; };

describe('suspensão traseira que se mexe (P40)', () => {
  it('os GLB trazem exatamente as peças da lista (a mola é gerada em código)', () => { expect([...bruto.keys(), 'mola'].sort()).toEqual([...NOMES].sort()); });
  for (const c of [0, 0.25, 0.5, 0.75, 1]) it(`nada atravessa nada com ${c * 100} % do curso`, () => { expect(colisoes(c * CURSO_MAX)).toEqual([]); });
  it('nem na vista explodida', () => { expect(colisoes(CURSO_PARADA, 1)).toEqual([]); });
  it('o teste acusa: com o pistão 1 mm de lado, ele entra no tubo', () => { expect(colisoes(60, 0, { pistao: [1, 0, 0] }).join()).toContain('pistao × tubo'); });
  it('o amortecedor desenhado, de olhal a olhal, tem o comprimento do modelo com menos de 0,5 mm de erro, e os dois olhais estão nos parafusos', () => {
    for (let k = 0; k <= 12; k++) {
      const e = estadoSusp((k / 12) * CURSO_MAX), a = centro('bucha_aco_baixo', e), b = centro('bucha_aco_cima', e);
      expect(Math.abs(Math.hypot(b[0] - a[0], b[2] - a[2]) - comprimento(MONO, e.al)[0] * 1000)).toBeLessThan(0.5);
      const f = centro('parafuso_baixo', e), g = centro('parafuso_cima', e);
      expect(Math.hypot(f[0] - a[0], f[2] - a[2])).toBeLessThan(0.5); expect(Math.hypot(g[0] - b[0], g[2] - b[2])).toBeLessThan(0.5);
      const r = centro('eixo_roda', e); expect(Math.hypot(r[0] - e.eixo[0], r[2] - e.eixo[2])).toBeLessThan(1.5);
    }
  });
  it('a mola encurta fechando os vãos: a volta nunca encosta, o arame não engrossa e ela fica entre os dois pratos', () => {
    const [a, b] = [0, CURSO_MAX].map((c) => estadoSusp(c));
    const pa = passosMola(a.L), pb = passosMola(b.L);
    expect(pa.reduce((x, y) => x + y) - pb.reduce((x, y) => x + y)).toBeCloseTo(b.encurtou, 3);
    pb.forEach((q, i) => { expect(q).toBeGreaterThan(FIO_MOLA); expect(q).toBeLessThanOrEqual(pa[i]); });
    expect(pa[3] - pb[3]).toBeGreaterThan(3 * (pa[8] - pb[8]));                          // os vãos largos fecham mais
  });
  it('a roda sobe 120 mm e o amortecedor encurta bem menos', () => {
    expect(CURSO_MAX).toBeCloseTo(fato('balanca.curso').valor * 1000, -0.5); expect(RAZAO).toBeGreaterThan(2); expect(estadoSusp(CURSO_MAX).forca).toBeGreaterThan(estadoSusp(0).forca);
  });
  it('lomba: com óleo a traseira assenta em 2 s; sem óleo continua balançando', () => {
    const pico = (o: boolean, de: number) => { const r = passarLomba(o); return Math.max(...r.carroceria.filter((_, i) => r.t[i] > de).map(Math.abs)); };
    expect(Math.max(...passarLomba(true).carroceria)).toBeGreaterThan(5); expect(pico(true, 2)).toBeLessThan(1); expect(pico(false, 2)).toBeGreaterThan(5);
  });
  it('na lomba, a conta fecha: a traseira menos a roda é o que o amortecedor abre, pela alavanca; e a tela sabe quando a roda está no ar', () => {
    for (const o of [true, false]) { const r = passarLomba(o); r.t.forEach((_, i) => { expect(r.curso[i]).toBeCloseTo(CURSO_PARADA + r.roda[i] - r.carroceria[i], 6); }); }
    const r = passarLomba(false); r.t.forEach((t, i) => { if (t < 0) expect(r.folga[i]).toBe(0); });
  });
  it('o amortecedor inclina para a frente, como na prancha 26 da UG2, e o suporte fica no ponto do fato', () => {
    const e = estadoSusp(CURSO_PARADA); expect(e.U[0] - e.D[0]).toBeGreaterThan(100);
    const s = bruto.get('parafuso_baixo')!; let x = 0, z = 0; for (let i = 0; i < s.length; i += 3) { x += s[i]; z += s[i + 2]; }
    expect((-3 * x) / s.length).toBeCloseTo(fato('monoshock.dist_pivo').valor * 1000, -0.5); expect((3 * z) / s.length).toBeCloseTo(fato('monoshock.altura_balanca').valor * 1000, -0.5);
  });
  it('o reservatório sai na direção do parafuso, para o lado direito da moto', () => { const c = centro('tampa_reservatorio', estadoSusp(CURSO_PARADA)), e = estadoSusp(CURSO_PARADA); expect(c[1]).toBeLessThan(-60); const q = quadroDe('amortecedor', e); expect(Math.abs((c[0] - e.D[0]) * q.x[0] + (c[2] - e.D[2]) * q.x[2])).toBeLessThan(20); });
  it('parada, a moto fica no lugar (o equilíbrio do cenário é o do modelo)', () => { const r = passarLomba(true); r.t.forEach((t, i) => { if (t < 0) expect(Math.abs(r.carroceria[i])).toBeLessThan(0.05); }); });
  it('o que não tem fonte aparece como suposto', () => { expect(COTAS_SUSP.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(5); });
});
