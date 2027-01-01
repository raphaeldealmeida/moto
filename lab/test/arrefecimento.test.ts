// P10.2: geometria L1 do arrefecimento gerada a partir dos fatos (só verificação: confere relações, não valida forma).
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { fato } from '../src/fatos';
import { norma, sub, type Forma, type V3 } from '../src/pecas/freio-d';
import { geometriaArref, refArref } from '../src/pecas/arrefecimento';
import { grafo } from '../src/pecas/grafo';
import { geometriaDe } from '../src/pecas/todas';
import { geometriaTrem } from '../src/pecas/trem-forca';
import { valor } from '../src/parametros';

const geos = geometriaArref();
const geo = (id: string) => geos.find((g) => g.id === id)!;
const r = refArref();
const ponta = (f: Forma, fim = false): V3 => (f.tipo === 'tubo' ? (fim ? f.pontos.at(-1)! : f.pontos[0]) : f.centro);
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

describe('arrefecimento em 3D (P10.2)', () => {
  it('cada peça do sistema tem geometria na página F5-ARREF e ficha L1 no catálogo, com a fonte das cotas', () => {
    const doSistema = grafo.pecas.filter((p) => p.sistema === 'sis.arrefecimento');
    expect(doSistema.length).toBeGreaterThanOrEqual(13);
    expect(grafo.sistemas.find((s) => s.id === 'sis.arrefecimento')).toMatchObject({ pagina: 'F5-ARREF', experimentos: ['E017'] });
    for (const p of doSistema) {
      expect(geometriaDe(p.id)?.pagina, p.id).toBe('F5-ARREF');
      const f = ficha(p.id)!;
      expect(f.modelo3d.nivel, p.id).toBe('L1');
      expect(f.modelo3d.nota, p.id).toMatch(/[Cc]ota|[Ss]em cota/);
      expect(f.fotos.length, p.id).toBeGreaterThan(0);
    }
  });

  it('o núcleo do radiador tem as cotas dos fatos e fica entre o cabeçote e o pneu dianteiro', () => {
    const f = geo('arref.radiador').formas[0];
    if (f.tipo !== 'caixa') throw new Error('núcleo não é caixa');
    expect(f.dims[0]).toBeCloseTo(fato('arrefecimento.radiador_espessura').valor, 12);
    expect(f.dims[1]).toBeCloseTo(fato('arrefecimento.radiador_largura').valor, 12);
    expect(f.dims[2]).toBeCloseTo(fato('arrefecimento.radiador_altura').valor, 12);
    // Cantos do núcleo (no plano xz): à frente da face do cabeçote, fora do pneu dianteiro.
    const L = valor('moto.entre_eixos'), Rf = valor('pneu.d.raio');
    const face = Math.max(...[1, -1].map((s) => r.cabecote[0] + s * 0.075 * r.f[0] + 0.045 * r.e[0]));
    for (const sw of [1, -1]) for (const sn of [1, -1]) {
      const p: V3 = [r.radiador[0] + sw * (r.altura / 2) * r.w[0] + sn * (r.espessura / 2) * r.n[0], 0, r.radiador[2] + sw * (r.altura / 2) * r.w[2] + sn * (r.espessura / 2) * r.n[2]];
      expect(Math.hypot(p[0] - L, p[2] - Rf), 'longe do pneu').toBeGreaterThan(Rf + 0.03);
      expect(p[0], 'à frente do cabeçote').toBeGreaterThan(face);
    }
  });

  it('a ventoinha fica atrás do núcleo, com o diâmetro do fato, e cabe na altura do radiador', () => {
    const v = geo('arref.ventoinha').formas.at(-1)!;
    if (v.tipo !== 'anel') throw new Error('moldura não é anel');
    expect(dot(sub(v.centro, r.radiador), r.n)).toBeLessThan(-r.espessura / 2);
    expect(2 * (v.raioInt - 0.004)).toBeCloseTo(fato('arrefecimento.ventoinha_diametro').valor, 12);
    expect(v.raioExt).toBeLessThan(r.altura / 2 + 0.03);
  });

  it('as mangueiras fecham o circuito: termostato → radiador (em cima) → T → bomba, e a derivação chega ao T', () => {
    const quente = geo('arref.mangueira_termostato_radiador').formas[0];
    const fria = geo('arref.mangueira_radiador_t').formas[0];
    const t = geo('arref.tubo_t').formas[0];
    const der = geo('arref.mangueira_derivacao').formas[0];
    if (quente.tipo !== 'tubo' || fria.tipo !== 'tubo' || t.tipo !== 'tubo' || der.tipo !== 'tubo') throw new Error('mangueiras');
    const bico = geo('arref.tampa_termostato').formas[2];
    expect(norma(sub(ponta(quente), ponta(bico)))).toBeLessThan(0.03);
    expect(norma(sub(ponta(quente, true), r.entradaRadiador))).toBeLessThan(0.02);
    expect(norma(sub(ponta(fria), r.saidaRadiador))).toBeLessThan(0.02);
    expect(dot(sub(r.entradaRadiador, r.saidaRadiador), r.w)).toBeGreaterThan(r.altura / 2);   // entra em cima, sai embaixo
    expect(norma(sub(ponta(fria, true), ponta(t)))).toBeLessThan(0.01);
    expect(norma(sub(ponta(t, true), r.entradaBomba))).toBeLessThan(1e-12);
    expect(norma(sub(ponta(der, true), r.juncaoT))).toBeLessThan(0.04);
    expect(quente.raio * 2).toBeCloseTo(fato('arrefecimento.mangueira_diametro').valor, 12);
  });

  it('termostato no alto do cabeçote; bomba do lado direito, na carcaça, abaixo do cilindro', () => {
    const cil = geometriaTrem().find((g) => g.id === 'motor.cilindro')!;
    const caixa = cil.formas[1];
    if (caixa.tipo !== 'caixa') throw new Error('cabeçote');
    expect(norma(sub(caixa.centro, r.cabecote))).toBeLessThan(1e-12);   // mesmo cabeçote do trem de força
    expect(dot(sub(r.termostato, r.cabecote), r.e)).toBeGreaterThan(0.02);
    expect(r.bomba[1]).toBeCloseTo(-0.053, 9);   // lado direito, à frente da tampa da embreagem, e não por fora dela: fotos do giro (P112)
    expect(r.bomba[2]).toBeLessThan(r.cabecote[2] - 0.15);
  });

  it('o reservatório cabe o volume do manual; a vista explodida move cada peça', () => {
    const [dx, dy, dz] = r.dimsReservatorio;
    expect(dx * dy * dz).toBeGreaterThan(fato('arrefecimento.volume_reservatorio').faixa[1]);
    for (const g of geos) expect(norma(g.explosao), g.id).toBeGreaterThan(0.05);
  });
});
