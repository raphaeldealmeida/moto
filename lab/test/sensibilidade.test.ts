// Sensibilidade um fator por vez e a regra de validação (docs/margens.md).
import { describe, expect, it } from 'vitest';
import { experimentos, fato } from '../src/fatos';
import { SAIDAS, SEMENTE, distribuicaoDe, fatosVariaveis, gerador, monteCarlo, normalDuasMetades, phi, phiInv, sortear, tornado, triangular, tornadoExtra, monteCarloExtra } from '../src/sensibilidade';

describe('sensibilidade', () => {
  it('todo experimento ativo tem uma saída principal', () => {
    for (const x of experimentos) if (x.estado === 'ativo') expect(SAIDAS[x.id], x.id).toBeDefined();
  });

  it('não varia constantes, dados de teste nem o que é recalibrado', () => {
    for (const id of Object.keys(SAIDAS)) {
      const fs = fatosVariaveis(id);
      for (const f of fs) {
        expect(f.startsWith('const.') || f.startsWith('teste.')).toBe(false);
        expect(fato(f).faixa[1]).toBeGreaterThan(fato(f).faixa[0]);
      }
    }
    expect(fatosVariaveis('E005')).not.toContain('aero.cda');
    expect(fatosVariaveis('E009')).not.toContain('dir.esterco_max');
  });

  for (const id of ['E001', 'E002', 'E003', 'E004', 'E008', 'E009']) {
    it(`${id}: a base é o modelo com os fatos da base, e a faixa RSS fica dentro do pior caso`, () => {
      const t = tornado(id);
      expect(t.base).toBeCloseTo(SAIDAS[id].f({}), 12);
      expect(t.barras).toHaveLength(fatosVariaveis(id).length);
      expect(t.faixaRss[0]).toBeLessThanOrEqual(t.base);
      expect(t.faixaRss[1]).toBeGreaterThanOrEqual(t.base);
      expect(t.faixaSoma[0]).toBeLessThanOrEqual(t.faixaRss[0] + 1e-12);
      expect(t.faixaSoma[1]).toBeGreaterThanOrEqual(t.faixaRss[1] - 1e-12);
      // ordenadas pelo efeito
      const ef = t.barras.map((b) => Math.max(Math.abs(b.vBaixo - t.base), Math.abs(b.vAlto - t.base)));
      for (let i = 1; i < ef.length; i++) expect(ef[i]).toBeLessThanOrEqual(ef[i - 1] + 1e-12);
    });
  }

  it('E001: piloto mais pesado põe mais carga na frente freando', () => {
    const b = tornado('E001').barras.find((x) => x.id === 'piloto.massa')!;
    expect(b.vAlto).toBeGreaterThan(b.vBaixo);
  });

  it('E003: o teste de 80 a 0 publicado cai dentro da faixa do modelo (validação passa)', () => {
    expect(tornado('E003').validacao!.dentro).toBe(true);
  });

  it('E005, na moto do teste: o 0 a 100 publicado cai dentro da faixa do modelo (validação passa)', () => {
    const t = tornado('E005');
    expect(t.validacao!.dentro).toBe(true);
    expect(fatosVariaveis('E005')).not.toContain('moto.massa_ordem_de_marcha');
    expect(fatosVariaveis('E005')).toContain('carb.massa_ordem_de_marcha');
  }, 60000);

  it('E005, segundo dado (regra escrita antes): o 0 a 60 da Autocar cai dentro da faixa do modelo', () => {
    const t = tornadoExtra('E005')!;
    expect(t.validacao!.id).toBe('teste.zero_a_sessenta');
    expect(t.validacao!.dentro).toBe(true);
    expect(t.base).toBeGreaterThan(3.9);
    expect(t.base).toBeLessThan(4.5);
  }, 60000);
});

describe('Monte Carlo', () => {
  it('a triangular fica na faixa e tem a moda certa', () => {
    const rnd = gerador(1);
    const v = Array.from({ length: 20000 }, () => triangular(rnd(), 1, 2, 5));
    expect(Math.min(...v)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...v)).toBeLessThanOrEqual(5);
    // média da triangular = (a + b + c) / 3
    expect(v.reduce((a, b) => a + b, 0) / v.length).toBeCloseTo(8 / 3, 1);
  });

  it('é reproduzível com a mesma semente, e fatos inteiros saem inteiros', () => {
    const a = monteCarlo('E002', 200), b = monteCarlo('E002', 200);
    expect(a.valores).toEqual(b.valores);
    // Os pistões da pinça foram fechados em 2 (duas fontes); a coroa foi conferida na moto (40); o inteiro que ainda varia é o pinhão, na E010.
    const s = sortear('E010', gerador(SEMENTE));
    expect(Number.isInteger(s['trans.z_pinhao'])).toBe(true);
  });

  it('o intervalo de 90 % fica dentro do pior caso, para os modelos rápidos', () => {
    for (const id of ['E001', 'E003', 'E004', 'E009']) {
      const m = monteCarlo(id, 500), t = tornado(id);
      expect(m.invalidos).toBe(0);
      expect(m.p5).toBeGreaterThanOrEqual(t.faixaSoma[0]);
      expect(m.p95).toBeLessThanOrEqual(t.faixaSoma[1]);
      expect(m.p5).toBeLessThan(m.p50);
      expect(m.p50).toBeLessThan(m.p95);
    }
  });

  it('distribuições pela fonte: suposição uniforme, literatura normal, documento triangular', () => {
    expect(distribuicaoDe('piloto.massa')).toBe('uniforme');
    expect(distribuicaoDe('pneu.mu_pico_seco')).toBe('normal');
    expect(distribuicaoDe('moto.entre_eixos')).toBe('triangular');
    const rnd = gerador(3);
    const v = Array.from({ length: 40000 }, () => normalDuasMetades(rnd(), 0.9, 1.0, 1.25));
    expect(Math.min(...v)).toBeGreaterThanOrEqual(0.9);
    expect(Math.max(...v)).toBeLessThanOrEqual(1.25);
    // chance abaixo da moda = σb / (σb + σc) = 0,05 / 0,175
    expect(v.filter((x) => x < 1.0).length / v.length).toBeCloseTo(0.05 / 0.175, 2);
    expect(phiInv(phi(1.3))).toBeCloseTo(1.3, 6);
  });

  it('pela fonte, os intervalos alargam em relação à triangular (registro de 20/12/2026)', () => {
    for (const id of ['E001', 'E003', 'E004', 'E009']) {
      const a = monteCarlo(id, 2000, SEMENTE, 'triangular'), b = monteCarlo(id);
      expect(b.p95 - b.p5).toBeGreaterThan(a.p95 - a.p5);
    }
    // E003 segue com o publicado dentro do intervalo de 90 %.
    const e3 = monteCarlo('E003');
    expect(fato('teste.frenagem_80_0').valor).toBeGreaterThan(e3.p5);
    expect(fato('teste.frenagem_80_0').valor).toBeLessThan(e3.p95);
  });

  it('E005: o 0 a 60 publicado fica dentro do intervalo de 90 % do Monte Carlo (mesmos sorteios do 0 a 100)', () => {
    const m = monteCarloExtra('E005')!;
    expect(m.invalidos).toBe(0);
    expect(m.p5).toBeLessThan(4.11);
    expect(m.p95).toBeGreaterThan(4.11);
    // Desde 20/12/2026 os picos de potência e torque são só de validação (E014) e saíram dos sorteios da E005
    // (não influíam nela); a sequência de sorteios mudou: era 3,70 a 5,37 s.
    expect(m.p5).toBeCloseTo(3.67, 1);
    expect(m.p95).toBeCloseTo(5.29, 1);
  }, 120000);

  it('E005: mesmo passando pela regra, o 0 a 100 publicado fica abaixo do percentil 5 do Monte Carlo', () => {
    const m = monteCarlo('E005');
    expect(fato('teste.zero_a_cem').valor).toBeLessThan(m.p5);
    expect(m.p50).toBeGreaterThan(11.5);
  }, 120000);
});
