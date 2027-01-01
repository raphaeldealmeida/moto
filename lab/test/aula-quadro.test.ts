// Aula 17, "Quadro e direção" (P127): as contas da aula são as do lab, os sentidos do desenho batem com elas e a Aula 16 não a contradiz.
import { describe, expect, it } from 'vitest';
// @ts-expect-error as aulas são JavaScript puro, sem tipos
import * as conta from '../../aulas/direcao-conta.js';
// @ts-expect-error idem
import { camera, compor, grade, mover, PARADO } from '../../aulas/quadro-desenho.js';
import aula17 from '../../aulas/17-quadro-e-direcao.html?raw';
import aula16 from '../../aulas/16-suspensao.html?raw';
import { esterco, offset } from '../src/modelos/direcao';
import { faixaEstavel, matrizes } from '../src/modelos/whipple';
import { valor, whippleNs200 } from '../src/parametros';

const geo = { caster: valor('dir.caster'), raio: valor('pneu.d.raio'), trail: valor('dir.trail') };
const RAD = Math.PI / 180, S0 = { step: 0, t: 1, tipo: 'perimetral', sit: 'frear', sinal: 'certo', lado: 'ajuda', guidao: 0 };
const ESTADOS: any[] = [];
for (const t of [0, 0.4, 1.1, 2.2, 3.5, 5]) {
  ESTADOS.push({ ...S0, t }, { ...S0, step: 2, t }, { ...S0, step: 2, lado: 'custo', t });
  for (const tipo of ['perimetral', 'berco', 'trelica']) ESTADOS.push({ ...S0, step: 1, tipo, t });
  for (const sit of ['frear', 'acelerar', 'buraco_d', 'buraco_t']) ESTADOS.push({ ...S0, step: 3, sit, t });
  for (const sinal of ['certo', 'folga', 'presa', 'torto']) ESTADOS.push({ ...S0, step: 6, sinal, t });
}
for (const guidao of [-36, -15, 0, 8, 36]) ESTADOS.push({ ...S0, step: 4, guidao });
for (const o of [{ v: 8 }, { v: 8, giro: false }, { v: 4, piloto: true }]) { const s = conta.empurrao(o).s; for (const i of [0, 40, Math.floor(s.length / 2), s.length - 1]) ESTADOS.push({ ...S0, step: 5, eq: s[i], rastro: s.slice(0, i + 1).map((a: any) => [a.x, a.y]), caiu: false }); }

describe('aula 17: contas', () => {
  it('cáster, trail, raio e batente são os dos fatos', () => { expect(conta.GEO).toEqual(geo); expect(conta.BATENTE).toBe(valor('dir.esterco_max')); expect(conta.offset()).toBeCloseTo(offset(geo), 9); });
  it('o esterço é o de modelos/direcao.ts', () => {
    for (let g = -36; g <= 36; g += 3) { const a = conta.esterco(g * RAD), b = esterco(geo, g * RAD); for (const [x, y] of [[a.trail, b.trailSolo], [a.queda, b.queda], [a.contato[0], b.contato[0]], [a.contato[1], b.contato[1]], [a.eixo[0], b.eixoNoSolo[0]], [a.noChao, b.anguloSolo]]) expect(Math.abs(x - y)).toBeLessThan(1e-9); }
  });
  it('as matrizes e as faixas do equilíbrio são as de modelos/whipple.ts', () => {
    const p = whippleNs200(), casos = { tg: p, t: { ...p, IRyy: 0, IFyy: 0 }, g: { ...p, c: 0 }, '-': { ...p, c: 0, IRyy: 0, IFyy: 0 } };
    for (const [k, q] of Object.entries(casos)) {
      const m = matrizes(q) as any; for (const n of ['M', 'C1', 'K0', 'K2']) m[n].flat().forEach((v: number, i: number) => expect(Math.abs(v - conta.MATRIZES[k][n].flat()[i])).toBeLessThan(1e-6));
      const f = faixaEstavel(q, 45); if (!f) expect(conta.FAIXAS[k]).toBeNull(); else { expect(conta.FAIXAS[k][0]).toBeCloseTo(f.vWeave, 4); expect(conta.FAIXAS[k][1]).toBeCloseTo(f.vCapsize, 4); }
    }
  });
  it('ao inclinar, a roda vira para o lado da queda, e o caso completo a 30 km/h se endireita', () => {
    for (const s of [1, -1]) { const r = conta.empurrao({ v: 30 / 3.6, phi0: s * 5 * RAD }); expect(Math.sign(r.s[10].delta)).toBe(s); expect(r.endireitou).toBe(true); expect(Math.sign(r.s[60].y)).toBe(-s); }   // y para a esquerda: a curva vai para o lado da queda
    expect(conta.empurrao({ v: 30 / 3.6, giro: false }).caiu).toBe(true); expect(conta.empurrao({ v: 30 / 3.6, trail: false }).endireitou).toBe(false);
    for (const v of [10, 20, 30, 60, 90]) for (const trail of [true, false]) for (const giro of [true, false]) expect(conta.empurrao({ v: v / 3.6, trail, giro, piloto: true }).endireitou, `${v} ${trail} ${giro}`).toBe(true);
  });
});

describe('aula 17: desenho', () => {
  it('a roda desenhada toca o chão onde a conta diz, dos dois lados', () => {
    for (const g of [-36, -20, 0, 20, 36]) {
      const E = esterco(geo, g * RAD), e = { ...PARADO, delta: g * RAD }; let baixo = [0, 0, 9];
      for (let i = 0; i < 7200; i++) { const a = i / 7200 * 2 * Math.PI, p = mover([geo.raio * Math.cos(a), 0, geo.raio + geo.raio * Math.sin(a)], 'b', e); if (p[2] < baixo[2]) baixo = p; }
      expect(Math.abs(baixo[2] - E.queda)).toBeLessThan(1e-5); expect(Math.abs(baixo[1] - E.contato[1])).toBeLessThan(5e-4); expect(Math.abs(baixo[0] - E.contato[0])).toBeLessThan(5e-4);
    }
  });
  it('de lado, a frente fica à esquerda; por trás, inclinar para a direita vai para a direita do desenho', () => {
    const lado = camera({ psi: 0 }), tras = camera({ psi: -Math.PI / 2 }); expect(lado.pr([0, 0, 0.3])[0]).toBeLessThan(lado.pr([-1.3, 0, 0.3])[0]);
    expect(tras.pr(mover([-1, 0, 1], 'q', { ...PARADO, phi: 0.3 }))[0]).toBeGreaterThan(tras.pr([-1, 0, 1])[0]);
    expect(mover([0.3, 0, 0.3], 'b', { ...PARADO, delta: 0.3 })[1]).toBeGreaterThan(0);                     // guidão para a esquerda: a ponta da roda vai para a esquerda
    expect(mover([0, 0, 0.9], 'q', { ...PARADO, arf: 0.05 })[2]).toBeLessThan(0.9); expect(mover([-1.363, 0, 0.3], 't', { ...PARADO, bal: 0.1 })[2]).toBeGreaterThan(0.3);
  });
  it('nenhum número quebrado, e todo nome cabe no desenho com 10 pixels ou mais num celular de 390', () => {
    expect(15 * Math.min(390 / 560, 0.68 * 800 / 500)).toBeGreaterThanOrEqual(10);
    for (const s of ESTADOS) {
      const C = compor(s), onde = `passo ${s.step + 1}, ${s.tipo}, ${s.sit}, ${s.sinal}, t ${s.t}, guidão ${s.guidao}`; expect(JSON.stringify(C), onde).not.toMatch(/NaN|null,null|undefined/);
      const n = (f: (l: any) => boolean) => C.lin.filter(f).length; expect(n((l) => l.ponto), onde).toBeLessThanOrEqual(6); expect(n((l) => !l.ponto && l.cima), onde).toBeLessThanOrEqual(40); expect(n((l) => !l.ponto && !l.cima), onde).toBeLessThanOrEqual(40); expect(C.fx.length).toBeLessThanOrEqual(6); expect(C.rot.length).toBeLessThanOrEqual(10);
      const caixas = C.rot.map((r: any) => [r.x - r.t.length * 4.3, r.y - 12, r.x + r.t.length * 4.3, r.y + 4, r.t]);
      for (const b of caixas) { expect(b[0], `${onde}: ${b[4]}`).toBeGreaterThanOrEqual(-4); expect(b[2], `${onde}: ${b[4]}`).toBeLessThanOrEqual(564); }
      caixas.forEach((a: any, i: number) => caixas.slice(i + 1).forEach((b: any) => expect(a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], `${onde}: ${a[4]} sobre ${b[4]}`).toBe(false)));
      for (const r of C.rot) { expect(r.a[0], `${onde}: ponta de ${r.t}`).toBeGreaterThan(0); expect(r.a[0], `${onde}: ponta de ${r.t}`).toBeLessThan(560); expect(r.a[1], `${onde}: ponta de ${r.t}`).toBeGreaterThan(0); expect(r.a[1], `${onde}: ponta de ${r.t}`).toBeLessThan(500); }
      for (const x of [C.titulo, C.rodape]) expect(x.length * 8.4, `${onde}: ${x}`).toBeLessThan(560);
    }
    expect(grade()).not.toMatch(/NaN|undefined/);
  });
});

describe('aula 17: texto', () => {
  it('diz de onde vêm o nome, a frase da Bajaj e o cáster', () => {
    expect(aula17).toContain('Perimeter Frame'); expect(aula17).toMatch(/O que a Bajaj afirma<\/b> \(manual de serviço da FI ABS/); expect(aula17).toMatch(/26° e os 85 mm são do manual da <b>carburada/); expect(aula17).toContain('Explicação geral'); expect(aula17).toContain('Não é uma coisa só');
    expect(aula17).not.toMatch(/\d[\d.,]*\s*(kN\/m|N\/mm|N·m\/grau|N·m\/°)/); expect(aula17).not.toMatch(/validad/);
  });
  it('a Aula 16 dá o mesmo cáster e o mesmo trail', () => {
    const n = (k: string) => Number(new RegExp(`${k} = ([\\d.]+)`).exec(aula16)![1]), e = 26 * RAD; expect(aula16).toMatch(/id: 'caster'.*val: 26/);
    expect((n('RW') * Math.sin(e) - n('OFFS')) / Math.cos(e)).toBeCloseTo(geo.trail, 3); expect(Math.abs(geo.caster - e)).toBeLessThan(1e-3);
  });
});
