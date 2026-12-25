// P55: a partida numa linha do tempo. A pose é função do instante, e nada atravessa nada ao longo dela.
import { describe, expect, it } from 'vitest';
import { PARTES, pose, PRESA, SOLTA, type Giros } from '../src/pecas/partida-viva';
import { DURA, EVENTOS, instante, saida, type Falha } from '../src/pecas/partida-viva2';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['motor', 'trem', 'rotor'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/partida-${a}.glb`)]));
const NOMES = Object.keys(PARTES), E = EVENTOS, Z: P = [0, 0, 0], LASCAS = 5;
/** Todas as cópias, duas a duas, com a desmontagem em `u` (como a página desenha). */
function colisoes(g: Giros, u = 0, erro: Record<string, number> = {}): string[] {
  const S: [string, Solido][] = NOMES.flatMap((nome) => Array.from({ length: PARTES[nome].n ?? 1 }, (_, i): [string, Solido] => {
    const t = bruto.get(nome)!.slice(), q = pose(nome, i, g, saida(nome, u)), r = Math.PI / 180;
    const ct = Math.cos(q.tau * r), st = Math.sin(q.tau * r), c = Math.cos(q.a * r), s = Math.sin(q.a * r);
    for (let k = 0; k < t.length; k += 3) {
      const a = t[k] - q.pivo[0], b = t[k + 1] - q.pivo[1], x = ct * a - st * b + q.pivo[0] + q.fora[0], y = st * a + ct * b + q.pivo[1] + q.fora[1];
      t[k] = c * x - s * y + q.o[0] + (erro[nome] ?? 0); t[k + 1] = s * x + c * y + q.o[1]; t[k + 2] += q.o[2];
    }
    return [PARTES[nome].n ? `${nome}#${i}` : nome, solido(t, 0.12, 2)];
  }));
  const out: string[] = [];
  for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const n = penetra(S[a][1], Z, S[b][1], Z) + penetra(S[b][1], Z, S[a][1], Z); if (n > LASCAS) out.push(`${S[a][0]} × ${S[b][0]}: ${n}`); }
  return out;
}
const cena = (t: number, falha?: Falha) => { const s = instante(t, falha); return NOMES.map((n) => pose(n, 1, s.g)); };

describe('linha do tempo da partida (P55)', () => {
  it('o mesmo instante dá a mesma cena, em qualquer ordem de visita', () => {
    const antes = cena(9.3); cena(2); cena(15); cena(8.2, 'naoEscorrega');
    expect(cena(9.3)).toEqual(antes);
  });
  it('a pose não dá saltos', () => {
    for (const falha of ['nenhuma', 'naoSolta', 'naoEscorrega'] as Falha[]) for (let t = 0; t < DURA; t += 0.01) {
      const a = instante(t, falha).g, b = instante(t + 0.01, falha).g;
      // no máximo o que o virabrequim disparado anda em 10 ms de tela (2200 voltas/min, 80 vezes mais devagar)
      expect(Math.abs(b.rotor - a.rotor)).toBeLessThan(1.7); expect(Math.abs(b.eng - a.eng)).toBeLessThan(1.7);
      expect(Math.abs(b.escorrega - a.escorrega)).toBeLessThan(4); expect(Math.abs(b.inclina - a.inclina)).toBeLessThan(2);
    }
  });
  it('causa antes do efeito: a engrenagem anda, as travas se põem em pé, e só então o rotor gira', () => {
    expect(instante(E.botao).g).toMatchObject({ eng: 0, rotor: 0 });
    const s = instante(E.prende); expect(s.g.eng).toBeGreaterThan(3); expect(s.g.rotor).toBe(0); expect(s.g.inclina).toBeCloseTo(PRESA, 6);
    expect(instante(6).presa).toBe(true);
  });
  it('o motor pega e solta; o tranco faz o limitador escorregar e os riscos ficam separados', () => {
    const s = instante(13); expect(s.rpmRotor).toBeGreaterThan(s.rpmEng); expect(s.g.inclina).toBe(SOLTA); expect(s.presa).toBe(false);
    expect(instante(E.tranco - 0.1).g.escorrega).toBe(0); expect(instante(8.4).rpmRotor).toBeLessThan(0);
    const depois = instante(10).g.escorrega % 360; expect(depois).toBeGreaterThan(60); expect(depois).toBeLessThan(300);
  });
  it('os "e se": sem soltar, a engrenagem dispara junto; sem escorregar, os riscos não se separam', () => {
    const s = instante(13, 'naoSolta'); expect(s.rpmEng).toBe(s.rpmRotor); expect(s.rpmMotor).toBeGreaterThan(50000);
    expect(instante(10, 'naoEscorrega').g.escorrega).toBe(0);
  });
  const INSTANTES = [0, 1.2, E.prende, 3, 8.07, 8.4, 9, 11.1, 11.35, 12.5, 14.5, DURA];
  it('nada atravessa nada ao longo da linha do tempo', () => { for (const t of INSTANTES) expect(colisoes(instante(t).g), `t=${t}`).toEqual([]); }, 300000);
  it('nem nos "e se"', () => { expect(colisoes(instante(13, 'naoSolta').g)).toEqual([]); expect(colisoes(instante(8.4, 'naoEscorrega').g)).toEqual([]); }, 120000);
  it('o teste acusa: intermediária 1,5 mm fora do lugar', () => { expect(colisoes(instante(0).g, 0, { intermediaria: -1.5 }).join()).toContain('intermediaria'); }, 60000);
  it('a desmontagem vai de fora para dentro, sem atravessar', () => {
    expect(saida('parafuso_rotor', 0.2)).toBeGreaterThan(saida('rotor', 0.2)); expect(saida('rotor', 0.3)).toBeGreaterThan(saida('engrenagem_embreagem', 0.3));
    expect(saida('virabrequim', 1)).toBe(0); expect(saida('lim_tampa', 1)).toBeCloseTo(1, 9);
    for (const u of [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1]) expect(colisoes(instante(0).g, u), `u=${u}`).toEqual([]);
  }, 300000);
});
