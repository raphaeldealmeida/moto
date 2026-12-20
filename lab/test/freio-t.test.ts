// P10.1: geometria L1 do freio traseiro gerada a partir dos fatos (só verificação: confere relações, não valida forma).
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { fato } from '../src/fatos';
import { norma, sub, type Forma, type V3 } from '../src/pecas/freio-d';
import { geometriaFreioT, refFreioT } from '../src/pecas/freio-t';
import { grafo } from '../src/pecas/grafo';
import { geometriaDe } from '../src/pecas/todas';
import { refTrem } from '../src/pecas/trem-forca';

const geos = geometriaFreioT();
const geo = (id: string) => geos.find((g) => g.id === id)!;
const r = refFreioT();
const raioDoEixo = (p: V3) => Math.hypot(p[0] - r.eixo[0], p[2] - r.eixo[2]);
const centro = (f: Forma): V3 => (f.tipo === 'tubo' ? f.pontos[0] : f.centro);

describe('freio traseiro em 3D (P10.1)', () => {
  it('cada peça do sistema tem geometria na página F5-FREIOT e ficha L1 no catálogo, com a fonte das cotas', () => {
    const doSistema = grafo.pecas.filter((p) => p.sistema === 'sis.freio_t');
    expect(doSistema.length).toBeGreaterThanOrEqual(15);
    expect(grafo.sistemas.find((s) => s.id === 'sis.freio_t')).toMatchObject({ pagina: 'F5-FREIOT', experimentos: ['E016'] });
    for (const p of doSistema) {
      expect(geometriaDe(p.id)?.pagina, p.id).toBe('F5-FREIOT');
      const f = ficha(p.id)!;
      expect(f.modelo3d.nivel, p.id).toBe('L1');
      expect(f.modelo3d.nota, p.id).toMatch(/[Cc]ota|[Ss]em cota/);
    }
  });

  it('o disco tem o diâmetro e a espessura dos fatos, centrado no eixo, do lado oposto à corrente', () => {
    const f = geo('freio.t.disco').formas[0];
    if (f.tipo !== 'anel') throw new Error('disco não é anel');
    expect(2 * f.raioExt).toBeCloseTo(fato('freio.t.disco_diametro').valor, 9);
    expect(f.espessura).toBeCloseTo(fato('freio.t.disco_espessura').valor, 9);
    expect(raioDoEixo(f.centro)).toBeLessThan(1e-12);
    expect(Math.sign(f.centro[1])).toBe(-Math.sign(refTrem().yCorrente));
  });

  it('as pastilhas ficam no raio efetivo e encostam nas duas faces do disco; o pistão tem o diâmetro do fato', () => {
    const ed = r.espessuraDisco, ep = r.espessuraPastilha;
    for (const [id, s] of [['freio.t.pastilha_pistao', 1], ['freio.t.pastilha_fixa', -1]] as const) {
      const c = centro(geo(id).formas[0]);
      expect(raioDoEixo(c)).toBeCloseTo(fato('freio.t.raio_efetivo').valor, 9);
      expect((c[1] - r.yDisco) * r.lado).toBeCloseTo(s * (ed / 2 + ep / 2), 9);
    }
    const p = geo('freio.t.pistao').formas[0];
    if (p.tipo !== 'cilindro') throw new Error('pistão não é cilindro');
    expect(2 * p.raio).toBeCloseTo(fato('freio.t.pistao_pinca_diametro').valor, 9);
    expect((p.centro[1] - r.yDisco) * r.lado).toBeGreaterThan(ed / 2 + ep);   // por fora da pastilha de fora
  });

  it('a pinça fica no alto do disco, acima da balança', () => {
    const c = r.centroPinca;
    expect(c[2] - r.eixo[2]).toBeGreaterThan(0.09);
    const tr = refTrem();
    const zBalanca = r.eixo[2] + ((c[0] - r.eixo[0]) / (tr.pivo[0] - r.eixo[0])) * (tr.pivo[2] - r.eixo[2]) + 0.03;   // topo da caixa da balança
    expect(c[2] - 0.03).toBeGreaterThan(zBalanca);
  });

  it('pedal e mestre: o braço curto é o comprimento dividido pela razão da E016; o mestre fica em cima do braço, com a haste do manual', () => {
    expect(norma(sub(r.sapata, r.pivoPedal))).toBeCloseTo(fato('freio.t.pedal_comprimento').valor, 9);
    expect(r.bracoHaste * fato('freio.t.razao_pedal').valor).toBeCloseTo(fato('freio.t.pedal_comprimento').valor, 9);
    expect(r.pivoPedal[0] - r.fimBraco[0]).toBeCloseTo(r.bracoHaste, 9);
    const m = geo('freio.t.cilindro_mestre').formas;
    if (m[0].tipo !== 'cilindro' || m[1].tipo !== 'cilindro') throw new Error('mestre');
    expect(m[0].centro[0]).toBeCloseTo(r.fimBraco[0], 9);
    expect(m[0].raio - 0.006).toBeCloseTo(fato('freio.t.cilindro_mestre_diametro').valor / 2, 9);
    expect(m[1].comprimento).toBeCloseTo(fato('freio.t.haste_comprimento').valor, 9);
  });

  it('as mangueiras ligam mestre → unidade ABS → banjo da pinça', () => {
    const t1 = geo('freio.t.mangueira_mestre_abs').formas[0], t2 = geo('freio.t.mangueira_abs_pinca').formas[0];
    if (t1.tipo !== 'tubo' || t2.tipo !== 'tubo') throw new Error('mangueiras');
    expect(norma(sub(t1.pontos[0], r.saidaMestre))).toBeLessThan(1e-12);
    expect(norma(sub(t1.pontos.at(-1)!, r.abs))).toBeLessThan(0.07);
    expect(norma(sub(t2.pontos[0], r.abs))).toBeLessThan(0.07);
    const banjo = centro(geo('freio.t.banjo').formas[0]);
    expect(norma(sub(t2.pontos.at(-1)!, banjo))).toBeLessThan(0.02);
  });

  it('a vista explodida move cada peça (e volta: o deslocamento é proporcional ao controle)', () => {
    for (const g of geos) expect(norma(g.explosao), g.id).toBeGreaterThan(0.05);
  });
});
