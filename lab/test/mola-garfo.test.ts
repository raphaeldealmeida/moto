// P133: a rigidez do garfo é um número só. A Aula 16 (HTML sem build, com constantes próprias) usa o fato que o E009 e o E010 usam, e a conta dela dá o sag dos fatos.
import { describe, expect, it } from 'vitest';
import aula16 from '../../aulas/16-suspensao.html?raw';
import contexto from '../../aulas/contexto.js?raw';
import { fato } from '../src/fatos';
import { cgTotal, entradaMergulho, valor } from '../src/parametros';
import { mergulho } from '../src/modelos/direcao';

const BASE = { rider: 75, notch: 2, clicks: 5, h: 60, v: 40, a: 6, caster: 26, pax: false, brk: false };
const conta = new Function(`${aula16.slice(aula16.indexOf('const G = 9.81'), aula16.indexOf('// Coordenadas da moto em mm'))}\nreturn { model, KF, PREF, TF, H, L };`)();
const aula = (m: object = {}) => conta.model({ ...BASE, ...m });
const K = valor('garfo.rigidez');

describe('mola do garfo: um valor só (P133)', () => {
  it('a aula usa a rigidez, o curso e o sag dos fatos', () => {
    expect(conta.KF).toBe(K); expect(conta.TF).toBeCloseTo(valor('garfo.curso') * 1000, 6);
    expect(Math.abs(aula().P.sagF / conta.TF - valor('suspensao.sag_dianteiro'))).toBeLessThan(0.01);
    expect(contexto).toContain(`Molas de ${K / 1000} N/mm (garfo, as duas pernas juntas`);
    for (const t of [aula16, contexto]) expect(t).not.toMatch(/28 N\/mm|28 e 30 N\/mm|KF = 28000/);
  });
  it('o fato é do par de pernas, suposto e com faixa', () => { const f = fato('garfo.rigidez'); expect(f.nome).toMatch(/duas pernas juntas/); expect(f.metodo).toBe('suposicao'); expect(f.faixa![0]).toBeLessThan(K); expect(f.faixa![1]).toBeGreaterThan(K); });
  it('o que ainda separa o mergulho da aula do mergulho do E009 é só a massa e a altura do centro de gravidade', () => {
    const cg = cgTotal(), a = 6, e009 = entradaMergulho(a).c * 1000, m = aula({ a });
    expect(m.dive * ((cg.massa * cg.h) / (m.P.mt * conta.H)) * (conta.L / valor('moto.entre_eixos'))).toBeCloseTo(e009, 1);
  });
  it('o garfo da aula não passa do fim do curso', () => { for (const rider of [50, 75, 120]) for (const pax of [false, true]) for (const a of [0, 6, 9]) expect(aula({ rider, pax, a }).totD).toBeLessThanOrEqual(conta.TF + 1e-9); });
  it('os números do caderno do E009', () => {
    const geo = { caster: valor('dir.caster'), raio: valor('pneu.d.raio'), trail: valor('dir.trail') }, L = valor('moto.entre_eixos'), G = valor('const.g'), cg = cgTotal(), c = entradaMergulho(G).c, r = (k: number) => mergulho(geo, L, (c * K) / k);
    const porG = (cg.massa * cg.h * G) / L, fim = (sag: number) => ((1 - sag) * valor('garfo.curso') * K) / porG;
    const n = [c * 1000, r(K).trail * 1000, (c * 1000) / 2, r(28000).trail * 1000, (r(28000).caster * 180) / Math.PI, fim(0), fim(valor('suspensao.sag_dianteiro')), entradaMergulho(6).c * 1000, cg.massa, cg.h];
    expect(n.map((x) => +x.toFixed(2))).toEqual([86.21, 65.72, 43.1, 75.39, 24.35, 1.51, 1.06, 52.74, 238, 0.7]);
  });
});
