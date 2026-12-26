// P63.1: a conta e as declarações do freio dianteiro no molde. As regras comuns estão em sistema.test.ts; as peças e as colisões, em freio3d.test.ts.
import { describe, expect, it } from 'vitest';
import { cadeiaFreio } from '../src/modelos/freio';
import { entradaCadeia } from '../src/parametros';
import { deslocarFreio, estadoFreio, NOMES } from '../src/pecas/freio-vivo';
import { grafo } from '../src/pecas/grafo';
import { ALIVIO, folga, leituras, MAN_100, MAN_200, valorDaPeca, valores } from '../src/ui/freiod/conta';
import { DEFINICAO, PASSOS } from '../src/ui/freiod/definicao';
import { separar } from '../src/ui/freiod/separar';
import { andarCurso, doCurso, mandar } from '../src/ui/sistema/curso';

const FORCAS = [0, 20, 100, 200, 260];
describe('freio dianteiro no molde (P63.1)', () => {
  it('os números são os da versão anterior: a cadeia da E002, e com o ABS só o trecho até a pinça cai a um quarto', () => {
    for (const f of FORCAS) for (const abs of [false, true]) {
      const v = valores(f, abs), a = cadeiaFreio(entradaCadeia(f)), d = cadeiaFreio(entradaCadeia(f * (abs ? 0.25 : 1)));
      const pares: [number, number][] = [[v.mestre, a.forcaMestre], [v.pAntes, a.pressao], [v.pDepois, d.pressao], [v.aperto, d.forcaAperto], [v.atrito, d.forcaAtrito], [v.torque, d.torqueDisco], [v.pneu, d.forcaPneu]];
      for (const [x, y] of pares) expect(Math.abs(x - y)).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(y)));
    }
    expect(ALIVIO).toBe(0.25);
  });
  it('100 N nos dedos: as leituras que a versão anterior mostra', () => {
    expect(Object.fromEntries(leituras(valores(100, false), false))).toEqual({ 'Pistão do mestre': '500 N', 'Pressão antes do ABS': '37,7 bar', 'Pressão na pinça': '37,7 bar', 'Aperto em cada pastilha': '4.098 N', 'Torque no disco': '436 N·m', 'Força no solo': '1.519 N (0,65 g)' });
    expect(Object.fromEntries(leituras(valores(100, true), true))['Pressão na pinça']).toBe('9,4 bar (ABS aliviando)');
  });
  it('a pressão só sobe com a folga em zero, nunca antes', () => {
    for (let i = 0; i <= 200; i++) { const m = i / 200, v = valores(estadoFreio(m).forca, false); expect(folga(m)).toBeGreaterThanOrEqual(-1e-9); if (v.pDepois > 0) expect(folga(m)).toBeCloseTo(0, 6); }
    expect(folga(0)).toBeCloseTo(1, 9); expect(estadoFreio(MAN_100).forca).toBeCloseTo(100, 6); expect(estadoFreio(MAN_200).forca).toBeCloseTo(200, 6);
  });
  it('nenhuma peça salta: ao longo do curso e do separar, o passo de cada uma é pequeno e finito', () => {
    for (const n of NOMES) for (const separa of [false, true]) {
      const onde = (x: number) => (separa ? separar(n, estadoFreio(0), x) : deslocarFreio(n, estadoFreio(x), 0)); let antes = onde(0);
      for (let i = 1; i <= 400; i++) { const d = onde(i / 400); for (let k = 0; k < 3; k++) { expect(Number.isFinite(d[k])).toBe(true); expect(Math.abs(d[k] - antes[k]), `${n} em ${i / 400}`).toBeLessThan(separa ? 6 : 0.3); } antes = d; }
    }
  });
  it('a manete dos passos anda sem saltos, vai de uma ponta à outra e só volta nos passos que ciclam', () => {
    for (const p of PASSOS) {
      const e = { ...doCurso(), tocando: true, ate: null }; mandar(e, p.de); e.m = p.de; let antes = e.m, max = e.m;
      for (let t = 0; t < 30; t += 1 / 60) { andarCurso(e, { dt: 1 / 60, indo: false, k: 1 }, { livre: false, pronta: true, de: p.de, pontas: [p.de, p.ate], cicla: !!p.volta, dura: 3, pausa: 1.6 }); expect(Math.abs(e.m - antes)).toBeLessThan(0.02); antes = e.m; max = Math.max(max, e.m); }
      expect(max).toBeCloseTo(p.ate, 3); if (!p.volta) expect(e.m).toBeCloseTo(p.ate, 3);
    }
  });
  it('toda peça de freio, ABS dianteiro e direção está na página, com os três procedimentos', () => {
    expect(grafo.pecas.map((p) => p.id).filter((id) => /^(freio\.d|direcao|garfo)\./.test(id) && !DEFINICAO.pecas.has(id))).toEqual([]);
    for (const id of ['proc.pastilhas_d', 'proc.pinca_d', 'proc.folga_direcao']) for (const p of grafo.procedimentos.find((x) => x.id === id)!.passos) for (const peca of p.pecas) expect(DEFINICAO.pecas.has(peca), peca).toBe(true);
    expect(valorDaPeca('abs.unidade', valores(100, true), true)).toMatch(/aliviando/);
  });
});
