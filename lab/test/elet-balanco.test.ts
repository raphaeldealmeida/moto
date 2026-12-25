// P58: o balanço da corrente que as páginas da elétrica mostram, também com o motor parado.
import { describe, expect, it } from 'vitest';
import * as EL from '../src/modelos/eletrica';
import { entradaEletrica } from '../src/parametros';
import { balancoElet, fraseDoBalanco, leiturasDoBalanco, valorDaPeca } from '../src/pecas/elet-balanco';
import { estadoElet } from '../src/pecas/elet-viva';

const e = entradaEletrica(), RPMS = [0, 1400, 4000, 10000], SN = [true, false];
describe('balanço da corrente (P58)', () => {
  it('com o motor parado: só o consumo com a chave, sem farol, e a bateria sozinha', () => {
    for (const f of SN) for (const v of SN) { const b = balancoElet(e, 0, f, v); expect(b).toMatchObject({ parado: true, alt: 0, consumo: e.consumoChave, saldo: -e.consumoChave, farolAceso: false }); expect(b.horas).toBeCloseTo((e.fracUtil * e.cargaBateria) / e.consumoChave / 3600, 9); expect(b.inicio).toBeNaN(); }
    expect(fraseDoBalanco(balancoElet(e, 0, true, false), 0)).toContain('Motor parado');
  });
  it('girando, dá os números da E012 e os da página do alternador na faixa dela', () => {
    for (const rpm of RPMS.slice(1)) for (const f of SN) for (const v of SN) {
      const b = balancoElet(e, rpm, f, v), w = (rpm * Math.PI) / 30; expect(b.alt).toBe(EL.corrente(e, w, e.Vreg)); expect(b.consumo).toBe(EL.consumo(e, f, v));
      const s = estadoElet(rpm, f, v); for (const [x, y] of [[b.alt, s.alternador], [b.consumo, s.consumo], [b.saldo, s.saldo], [b.vazio, s.vazio]]) expect(x).toBeCloseTo(y, 9); expect(b.inicio).toBeCloseTo(s.inicio, 9);
      expect(leiturasDoBalanco(b, rpm)).toHaveLength(6); expect(fraseDoBalanco(b, rpm)).toContain(b.saldo >= 0 ? 'sobram' : 'completa a diferença');
    }
  });
  it('onze peças dizem o que fazem agora, parado e girando', () => {
    const P = ['rotor', 'estator', 'fios_estator', 'regulador', 'cabo_carga', 'rele_partida', 'bateria', 'chicote', 'farol', 'cabo_partida', 'motor_partida'];
    for (const rpm of RPMS) for (const p of P) expect(valorDaPeca(`eletrica.${p}`, e, balancoElet(e, rpm, true, false), rpm, false), p).toBeTruthy(); expect(valorDaPeca('eletrica.painel', e, balancoElet(e, 0, true, false), 0, false)).toBeNull();
  });
});
