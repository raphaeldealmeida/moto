// P116: o lugar do motor sai de um ponto só (refTrem), e o que é preso ao motor anda com ele. Só verificação: as figuras que deram o lugar entraram na montagem.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { QUADROS } from '../src/pecas/arref-viva';
import { refArref } from '../src/pecas/arrefecimento';
import { MOTO } from '../src/pecas/elet-moto';
import { refEletrica } from '../src/pecas/eletrica';
import { refInjecao } from '../src/pecas/injecao';
import { BOCA_CABECOTE, DA_BOCA, TOMBO } from '../src/pecas/lugar-motor';
import { EIXO_EMBREAGEM, EIXO_MOTOR } from '../src/pecas/oleo-viva';
import { EIXOS } from '../src/pecas/partida-viva';
import { refTrem } from '../src/pecas/trem-forca';

const r = refTrem(), K = r.virabrequim, G = 180 / Math.PI, inclina = Math.atan2(r.cilindro[0], r.cilindro[2]) * G;
describe('lugar do motor (P116)', () => {
  it('virabrequim e cilindro são os dos fatos, dentro das faixas lidas nas figuras', () => {
    const z = fato('motor.virabrequim_altura'), i = fato('motor.inclinacao_cilindro'); expect(K[2]).toBeCloseTo(z.valor, 9); expect(inclina).toBeCloseTo(i.valor * G, 9);
    expect(K[0]).toBeGreaterThan(0.748); expect(K[0]).toBeLessThan(0.7725); expect(K[2]).toBeGreaterThan(0.366); expect(K[2]).toBeLessThan(0.386); expect(inclina).toBeGreaterThan(8); expect(inclina).toBeLessThan(12);
  });
  it('o câmbio não andou: primária, entrada e pinhão com as distâncias dos fatos, e o pinhão à distância da corrente de 108 elos', () => {
    const d = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[2] - b[2]); expect(d(K, r.eixoEntrada)).toBeCloseTo(fato('trans.distancia_primaria').valor, 9); expect(d(r.eixoEntrada, r.pinhao)).toBeCloseTo(fato('trans.distancia_eixos_cambio').valor, 9);
    expect(d(r.pinhao, [0, 0, fato('pneu.t.raio').valor])).toBeCloseTo(fato('trans.distancia_pinhao_coroa').valor, 9); expect(fato('trans.distancia_pinhao_coroa').valor).toBeCloseTo(0.6438, 4);
  });
  it('as malhas presas ao motor andam com ele: bomba e termostato, engrenagem da primária, elétrica, partida e admissão', () => {
    const a = refArref(), q = QUADROS.termostato, t = [q.o[0] / 1000 - K[0], q.o[2] / 1000 - K[2]], f = [r.cilindro[2], -r.cilindro[0]];
    QUADROS.bomba.o.forEach((x, i) => expect(x / 1000).toBeCloseTo(a.bomba[i], 9)); expect(a.bomba[0] - K[0]).toBeCloseTo(0.0674, 9); expect(a.bomba[2] - K[2]).toBeCloseTo(-0.007, 9);
    expect(t[0] * r.cilindro[0] + t[1] * r.cilindro[2]).toBeCloseTo(0.2055, 6); expect(t[0] * f[0] + t[1] * f[1]).toBeCloseTo(0.0798, 6);
    expect(EIXO_MOTOR[0] - EIXO_EMBREAGEM[0]).toBeCloseTo(1000 * (K[0] - r.eixoEntrada[0]), 6); expect(EIXO_MOTOR[1] - EIXO_EMBREAGEM[1]).toBeCloseTo(1000 * (K[2] - r.eixoEntrada[2]), 6);
    expect(Math.abs(MOTO[0])).toBeCloseTo(1000 * K[0], 6); expect(refEletrica().virabrequim).toEqual(K); expect(Math.atan2(EIXOS.inter[1], EIXOS.inter[0]) * G - 65).toBeCloseTo(inclina - 20.05, 6);
    const i = refInjecao(); expect(TOMBO * G).toBeCloseTo(fato('injecao.admissao_inclinacao').valor * G - inclina, 9); expect(Math.hypot(i.corpo[0] - K[0] - (BOCA_CABECOTE.aoLongo * r.cilindro[0] - BOCA_CABECOTE.atras * f[0]), i.corpo[2] - K[2] - (BOCA_CABECOTE.aoLongo * r.cilindro[2] - BOCA_CABECOTE.atras * f[1]))).toBeCloseTo(Math.hypot(DA_BOCA.vao, DA_BOCA.abaixo), 6);
  });
  it('os scripts das malhas usam os mesmos números (ref/blender/lugar_motor.py)', () => {
    const py = readFileSync(new URL('../../ref/blender/lugar_motor.py', import.meta.url), 'utf8') as string, m = py.match(/BOCA_AO_LONGO, BOCA_ATRAS, VAO, ABAIXO = ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)/)!.slice(1).map(Number);
    [BOCA_CABECOTE.aoLongo, BOCA_CABECOTE.atras, DA_BOCA.vao, DA_BOCA.abaixo].forEach((x, i) => expect(x * 1000).toBeCloseTo(m[i], 9));
  });
});
