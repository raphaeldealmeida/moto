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
    expect(t.barras.some((i) => i.id === 'eletrica.farol_led')).toBe(false);
  }, 120000);

  it('P59 e P60: com LED de 15 a 36 W (suposto) a ventoinha pesa mais que o farol; a 1500 rpm (UG2), com tudo ligado, a H4 descarrega e o LED de 24 W empata', () => {
    const base = entradaEletrica();
    expect(base.farol).toBe(55);
    for (const w of [15, 24, 36]) {
      const e = entradaEletrica({ 'eletrica.farol_led': w }, 'eletrica.farol_led'), r = EL.resumo(e);
      expect(e.farol).toBe(w);
      expect(r.sobraLentaTudo).toBeGreaterThan(EL.resumo(base).sobraLentaTudo);
      expect((e.farol + e.posicao) / e.Vreg).toBeLessThan(e.ventoinha);
    }
    expect((base.farol + base.posicao) / base.Vreg).toBeGreaterThan(base.ventoinha);
    const sobra = (w: number, rpm: number) => { const e = { ...entradaEletrica({ 'eletrica.farol_led': w }, 'eletrica.farol_led'), w_lenta: (rpm * Math.PI) / 30 }; return EL.resumo(e).sobraLentaTudo; };
    expect((base.w_lenta * 30) / Math.PI).toBeCloseTo(1500, 2);
    expect(EL.resumo(base).sobraLentaTudo).toBeCloseTo(-2.08, 2); expect(Math.abs(sobra(24, 1500))).toBeLessThan(0.5);
    for (const w of [15, 24, 36]) expect(sobra(w, 1400)).toBeLessThan(0);   // o que a P59 tinha achado, a 1400 rpm
  });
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

  it('com o pinhão e o pivô das fotos do giro, falta menos de 2 mm de corrente ao comprimir; com o pinhão de antes da P121 (0,06 rad), faltavam mais de 10', () => {
    const r = CO.resumo(entradaCorrente());
    expect(r.estica).toBe(true);
    expect(r.excessoMin).toBeGreaterThan(-0.002);
    expect(CO.resumo(entradaCorrente({ 'trans.angulo_balanca': 0.06, 'balanca.comprimento': 0.553, 'balanca.angulo_pivo': 0.134 })).excessoMin).toBeLessThan(-0.01);
  });
});

describe('outras perguntas (esforço baixo)', () => {
  it('E012: com a chave ligada e o motor parado, as horas são a carga útil ÷ consumo', () => {
    const e = entradaEletrica();
    const r = EL.bateriaParada(e);
    expect(r.horas * 3600 * e.consumoChave).toBeCloseTo(e.fracUtil * e.cargaBateria, 9);
    expect(r.horas).toBeGreaterThan(1);
  });

  it('E013: a perda de força se divide entre a pilha de discos e a mola, na proporção dos milímetros', () => {
    const r = EM.resumo(entradaEmbreagem());
    expect(r.perdaPilha / r.perdaMola).toBeGreaterThan(2);
    expect(1 - r.fracaoNoLimite).toBeCloseTo((r.perdaPilha + r.perdaMola) / entradaEmbreagem().x0, 9);
  });

  it('E015: corrente no limite (+1,8 %) pede o eixo ~metade do comprimento extra mais para trás', () => {
    const r = CO.recuoEsticador(entradaCorrente());
    expect(r.alongamento).toBeCloseTo(0.3232 / 0.3175 - 1, 12);
    expect(r.recuo / r.comprimentoExtra).toBeGreaterThan(0.45);
    expect(r.recuo / r.comprimentoExtra).toBeLessThan(0.55);
  });
});
