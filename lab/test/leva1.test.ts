// F7, leva 1 (E012 a E015): verificações físicas e o veredito das regras escritas antes de rodar.
import { describe, expect, it } from 'vitest';
import * as EL from '../src/modelos/eletrica';
import * as EM from '../src/modelos/embreagem';
import * as CI from '../src/modelos/ciclo';
import * as CO from '../src/modelos/corrente';
import { entradaCiclo, entradaCorrente, entradaEletrica, entradaEmbreagem } from '../src/parametros';
import { tornado, tornadoExtra } from '../src/sensibilidade';

describe('E012 elétrica', () => {
  it('a calibração devolve os dois dados publicados: 55 V em vazio e 17,2 A a 4000 rpm em 14 V', () => {
    const e = entradaEletrica();
    const w = (4000 * Math.PI) / 30;
    expect(e.k * w * Math.sqrt(3)).toBeCloseTo(55, 9);
    expect(EL.corrente(e, w, 14)).toBeCloseTo(17.2, 9);
  });

  it('a corrente cresce com a rotação e satura (a reatância cresce junto com a tensão)', () => {
    const e = entradaEletrica();
    const c = EL.curva(e, 40, 12000).corrente;
    for (let i = 1; i < c.length; i++) expect(c[i]).toBeGreaterThanOrEqual(c[i - 1]);
    expect(c[c.length - 1] / c[Math.floor(c.length / 2)]).toBeLessThan(1.2);
  });

  it('regra escrita antes: a faixa RSS da rotação de início de carga cruza 1500 rpm (inconclusivo); a base fica abaixo', () => {
    const t = tornado('E012');
    expect(t.base).toBeLessThan(1500);
    expect(t.faixaRss[0]).toBeLessThan(1500);
    expect(t.faixaRss[1]).toBeGreaterThan(1500);
  }, 120000);
});

describe('E013 embreagem (só verificação)', () => {
  it('no limite de desgaste sobra ~58 % da capacidade, e isso não depende do atrito nem dos raios', () => {
    const a = EM.resumo(entradaEmbreagem());
    const b = EM.resumo(entradaEmbreagem({ 'embreagem.mu': 0.15, 'embreagem.raio_externo': 0.068 }));
    expect(a.fracaoNoLimite).toBeCloseTo(b.fracaoNoLimite, 12);
    expect(a.fracaoNoLimite).toBeGreaterThan(0.5);
    expect(a.fracaoNoLimite).toBeLessThan(0.65);
    expect(a.perdaPilha * 1000).toBeCloseTo(2.33, 2);   // 6 × 0,28 mm + 5 × 0,13 mm
  });
});

describe('E014 motor pelo ciclo', () => {
  it('nenhum dado de potência ou torque da moto entra no modelo', () => {
    const e = entradaCiclo() as unknown as Record<string, number>;
    for (const v of Object.values(e)) {
      expect(v).not.toBeCloseTo(17650, 0);
      expect(v).not.toBeCloseTo(18.6, 3);
    }
  });

  it('regra escrita antes: pela faixa RSS, potência e torque publicados ficam dentro (a base fica ~20 % abaixo)', () => {
    const t = tornado('E014'), x = tornadoExtra('E014')!;
    expect(t.validacao!.dentro).toBe(true);
    expect(x.validacao!.dentro).toBe(true);
    expect(t.base / 17650).toBeLessThan(0.85);
  }, 120000);

  it('o torque máximo sai em rotação bem abaixo dos 8000 rpm publicados (achado, não validado)', () => {
    expect(CI.resumo(entradaCiclo()).rpmTorque).toBeLessThan(7000);
  });
});

describe('E015 corrente (só verificação)', () => {
  it('com o pinhão na linha eixo–pivô, o caminho da corrente quase não muda ao longo do curso', () => {
    const e = entradaCorrente();
    const naLinha = CO.resumo(entradaCorrente({ 'trans.angulo_balanca': e.al0 }));
    expect(Math.abs(naLinha.excessoMin - naLinha.excessoInicial)).toBeLessThan(0.0005);
  });

  it('com a geometria da E010, a corrente teria de esticar ao comprimir a suspensão', () => {
    const r = CO.resumo(entradaCorrente());
    expect(r.estica).toBe(true);
    expect(r.excessoMin).toBeLessThan(-0.01);
  });
});
