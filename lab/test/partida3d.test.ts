// P54: a partida que trabalha. Nada atravessa nada, os dentes engrenam sem se furar, e os giros saem dos dentes.
import { describe, expect, it } from 'vitest';
import { angulos, COTAS, DENTES, momento, PARTES, pose, PRESA, REDUCAO, RPM_PARTIDA, rpmLenta, SOLTA, type Giros } from '../src/pecas/partida-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['motor', 'trem', 'rotor'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/partida-${a}.glb`)]));
const NOMES = Object.keys(PARTES);
function posta(nome: string, i: number, g: Giros, ex: number, erro: P = [0, 0, 0]): Float64Array {
  const t = bruto.get(nome)!.slice(), q = pose(nome, i, g, ex), r = Math.PI / 180;
  const ct = Math.cos(q.tau * r), st = Math.sin(q.tau * r), c = Math.cos(q.a * r), s = Math.sin(q.a * r);
  for (let k = 0; k < t.length; k += 3) {
    const u = t[k] - q.pivo[0], v = t[k + 1] - q.pivo[1], x = ct * u - st * v + q.pivo[0] + q.fora[0], y = st * u + ct * v + q.pivo[1] + q.fora[1];
    t[k] = c * x - s * y + q.o[0] + erro[0]; t[k + 1] = s * x + c * y + q.o[1] + erro[1]; t[k + 2] += q.o[2] + erro[2];
  }
  return t;
}
const Z: P = [0, 0, 0], LASCAS = 5;
/** Todas as cópias de todas as peças, duas a duas. */
function colisoes(g: Giros, ex = 0, erro: Record<string, P> = {}, so = NOMES, fino = false): string[] {
  const S: [string, Solido][] = so.flatMap((n) => Array.from({ length: PARTES[n].n ?? 1 }, (_, i): [string, Solido] => [PARTES[n].n ? `${n}#${i}` : n, solido(posta(n, i, g, ex, erro[n]), fino ? 0.08 : 0.12, fino ? 0.6 : 2)]));
  const out: string[] = [];
  for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { const n = penetra(S[a][1], Z, S[b][1], Z) + penetra(S[b][1], Z, S[a][1], Z); if (n > LASCAS) out.push(`${S[a][0]} × ${S[b][0]}: ${n}`); }
  return out;
}
const ENGRENAM = ['pinhao_motor', 'lim_roda', 'lim_cubo', 'intermediaria', 'engrenagem_embreagem'];

describe('partida que trabalha (P54)', () => {
  it('os GLB trazem exatamente as peças da lista', () => { expect([...bruto.keys()].sort()).toEqual([...NOMES].sort()); });
  const casos: [string, Giros][] = [
    ['parado', { eng: 0, rotor: 0, escorrega: 0, inclina: PRESA }],
    ['partindo', { eng: 17, rotor: 17, escorrega: 0, inclina: PRESA }],
    ['partindo, mais adiante', { eng: 133.3, rotor: 133.3, escorrega: 0, inclina: PRESA }],
    ['pegando: travas a meio caminho', { eng: 41, rotor: 75, escorrega: 0, inclina: (PRESA + SOLTA) / 2 }],
    ['solta: rotor bem à frente', { eng: 62, rotor: 301, escorrega: 0, inclina: SOLTA }],
    ['botão solto', { eng: 250, rotor: 11, escorrega: 0, inclina: SOLTA }],
    ['tranco: limitador escorregado', { eng: -23, rotor: -23, escorrega: 97, inclina: PRESA }],
  ];
  for (const [nome, g] of casos) it(`nada atravessa nada: ${nome}`, () => { expect(colisoes(g)).toEqual([]); }, 60000);
  it('nem na vista explodida, inteira e a meio caminho', () => { for (const e of [0.5, 1]) expect(colisoes(casos[1][1], e)).toEqual([]); }, 60000);
  it('os dentes engrenam sem se furar em 24 posições (amostra fina)', () => {
    for (let k = 0; k < 24; k++) expect(colisoes({ eng: (360 / DENTES.embreagem) * (k / 6), rotor: 0, escorrega: 0, inclina: PRESA }, 0, {}, ENGRENAM, true)).toEqual([]);
  }, 120000);
  it('o teste acusa: intermediária 1,5 mm mais perto, e trava 1 mm para dentro', () => {
    const g = casos[0][1];
    expect(colisoes(g, 0, { intermediaria: [-0.63, -1.36, 0] }, ['intermediaria', 'engrenagem_embreagem'], true).join()).toContain('intermediaria × engrenagem_embreagem');
    expect(colisoes(g, 0, { trava: [-1, 0, 0] }, ['trava', 'engrenagem_embreagem']).join()).toContain('engrenagem_embreagem');
  });
  it('a redução sai dos dentes, e os eixos giram nas razões e sentidos certos', () => {
    expect(REDUCAO).toBeCloseTo((60 / 14) * (20 / 13) * (45 / 10), 9);
    const a = angulos({ eng: 0, rotor: 0, escorrega: 0, inclina: PRESA }), b = angulos({ eng: 1, rotor: 1, escorrega: 0, inclina: PRESA });
    expect(b.inter - a.inter).toBeCloseTo(-60 / 14, 9); expect(b.roda - a.roda).toBeCloseTo((60 / 14) * (20 / 13), 9); expect(b.pinhao - a.pinhao).toBeCloseTo(-REDUCAO, 9);
  });
  it('prende enquanto o motor de partida leva o virabrequim e solta quando o motor passa à frente', () => {
    expect(momento(0).presa).toBe(false); expect(momento(1).presa).toBe(true); expect(momento(1).virabrequim).toBe(RPM_PARTIDA);
    expect(momento(2).presa).toBe(false); expect(momento(2).virabrequim).toBeGreaterThan(momento(2).engrenagem);
    expect(momento(3).engrenagem).toBe(0); expect(momento(3).virabrequim).toBeCloseTo(rpmLenta(), 9); expect(rpmLenta()).toBeCloseTo(1400, 0);
  });
  it('na intermediária o pinhão pequeno fica na frente da roda grande', () => {
    const t = bruto.get('intermediaria')!; let frente = 0, tras = 0;
    for (let k = 0; k < t.length; k += 3) { const r = Math.hypot(t[k], t[k + 1]); if (t[k + 2] > -45.7 && t[k + 2] < -38.4) frente = Math.max(frente, r); if (t[k + 2] < -46.9) tras = Math.max(tras, r); }
    expect(frente).toBeLessThan(tras);
  });
  it('o que não tem fonte aparece como suposto', () => { expect(COTAS.filter((c) => c.origem.startsWith('suposto')).length).toBeGreaterThanOrEqual(6); });
});
