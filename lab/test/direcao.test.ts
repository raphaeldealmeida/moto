// E009: propriedades físicas do modelo de geometria de direção (além da comparação com a referência Python).
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { anguloNoSolo, compressaoFrenagem, esterco, estercoMaximo, mergulho, offset, raioDeGiro } from '../src/modelos/direcao';
import { entradaMergulho, geoDirecao } from '../src/parametros';
import { refDirecao } from '../src/pecas/direcao';
import { referencias } from '../src/pecas/freio-d';

const g = geoDirecao();
const L = fato('moto.entre_eixos').valor;
const rad = (x: number) => (x * Math.PI) / 180;

describe('geometria de direção', () => {
  it('sem esterço, devolve o trail e o cáster do manual', () => {
    const e = esterco(g, 0);
    expect(e.trailSolo).toBeCloseTo(0.085, 12);
    expect(e.queda).toBeCloseTo(0, 12);
    expect(e.trailNormal).toBeCloseTo(0.085 * Math.cos(g.caster), 12);
  });

  it('offset = R·sen ε − t·cos ε ≈ 53 mm, e o eixo de direção passa a esse offset do eixo da roda', () => {
    expect(offset(g) * 1000).toBeCloseTo(53.3, 1);
    const r = referencias(), rd = refDirecao();
    // distância do eixo da roda à linha do eixo de direção
    const d = [r.eixoRoda[0] - rd.pontoNoSolo[0], 0, r.eixoRoda[2] - rd.pontoNoSolo[2]];
    const ao = d[0] * rd.u[0] + d[2] * rd.u[2];
    expect(Math.hypot(d[0] - ao * rd.u[0], d[2] - ao * rd.u[2])).toBeCloseTo(offset(g), 12);
  });

  it('esterçar baixa a frente e encurta o trail, dos dois lados igual (simetria)', () => {
    let qAnt = 0, tAnt = g.trail;
    for (const graus of [5, 15, 25, 35]) {
      const e = esterco(g, rad(graus)), f = esterco(g, -rad(graus));
      expect(e.queda).toBeGreaterThan(qAnt); qAnt = e.queda;
      expect(e.trailSolo).toBeLessThan(tAnt); tAnt = e.trailSolo;
      expect(f.queda).toBeCloseTo(e.queda, 12);
      expect(f.trailSolo).toBeCloseTo(e.trailSolo, 12);
      expect(f.lateralContato).toBeCloseTo(-e.lateralContato, 12);
    }
  });

  it('virando para a esquerda, o contato (atrás do eixo) vai para a direita', () => {
    expect(esterco(g, rad(20)).lateralContato).toBeLessThan(0);
  });

  it('com cáster zero e trail zero, esterçar não muda nada (eixo vertical passando pelo contato)', () => {
    const e = esterco({ caster: 0, raio: 0.3, trail: 0 }, rad(30));
    expect(e.queda).toBeCloseTo(0, 12);
    expect(e.trailSolo).toBeCloseTo(0, 12);
  });

  it('o ângulo no chão bate com o rumo da roda calculado em 3D', () => {
    for (const graus of [10, 30]) expect(esterco(g, rad(graus)).anguloSolo).toBeCloseTo(anguloNoSolo(g.caster, rad(graus)), 10);
  });

  it('o esterço máximo calibrado devolve o raio mínimo de giro do manual', () => {
    const d = fato('dir.esterco_max').valor;
    expect(raioDeGiro(L, g.caster, d)).toBeCloseTo(fato('teste.raio_giro_minimo').valor, 3);
    expect(estercoMaximo(L, g.caster, 2.5)).toBeCloseTo(d, 4);
  });

  it('mergulho: sem compressão nada muda; comprimindo, cáster, trail e entre-eixos diminuem', () => {
    const m0 = mergulho(g, L, 0);
    expect(m0.trail).toBeCloseTo(g.trail, 12);
    expect(m0.entreEixos).toBeCloseTo(L, 12);
    const m = mergulho(g, L, 0.08);
    expect(m.caster).toBeLessThan(g.caster);
    expect(m.trail).toBeLessThan(g.trail);
    expect(m.entreEixos).toBeLessThan(L);
  });

  it('compressão na freada: proporcional à desaceleração e limitada ao curso', () => {
    const c1 = entradaMergulho(3).c, c2 = entradaMergulho(6).c;
    expect(c2).toBeCloseTo(2 * c1, 12);
    expect(entradaMergulho(50).c).toBeCloseTo(fato('garfo.curso').valor, 12);
    expect(compressaoFrenagem(1, 1, 1, 1, -5, 1)).toBe(0);
  });
});
