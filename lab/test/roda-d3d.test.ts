// P86: a roda dianteira detalhada (ref/blender/roda_d_ug2.py) no lugar dela: nada bate no disco nem na pinça ao girar, e as orelhas casam com a aranha.
import { describe, expect, it } from 'vitest';
import { referencias, type V3 } from '../src/pecas/freio-d';
import { fato } from '../src/fatos';
import { deslocarFreio, estadoFreio, PARTES } from '../src/pecas/freio-vivo';
import { pecasDoGlb, penetra, solido, type P } from './glb';

const RODA = pecasDoGlb('../public/pecas/detalhado/roda-d.glb'), DISCO = pecasDoGlb('../public/pecas/detalhado/freio-d-disco.glb'), PINCA = pecasDoGlb('../public/pecas/detalhado/freio-d-pinca.glb');
const r = referencias(), O: P = [0, 0, 0], LASCAS = 5, NOMES = ['aro_d', 'bico_valvula_d', 'bucha_d', 'espacador_d', 'face_usinada_d', 'luva_d', 'pneu_d', 'retentor_d', 'rolamento_d_dir', 'rolamento_d_esq', 'valvula_d'];
/** O que a cena faz com a pinça e o disco (QUADRO, em freiod/cena.ts), em mm e com a origem no centro da roda. */
const naRoda = (t: Float64Array, centro: V3, d: P = O) => { const s = t.slice(); for (let i = 0; i < s.length; i += 3) for (let k = 0; k < 3; k++) s[i + k] = (centro[k] - r.eixoRoda[k]) * 1000 + (t[i] + d[0]) * r.t[k] + (t[i + 1] + d[1]) * r.c[k] + (k === 1 ? r.lado * (t[i + 2] + d[2]) : 0); return s; };
const gira = (t: Float64Array, a: number) => { const s = t.slice(), c = Math.cos(a), n = Math.sin(a); for (let i = 0; i < s.length; i += 3) { s[i] = c * t[i] + n * t[i + 2]; s[i + 2] = c * t[i + 2] - n * t[i]; } return s; };
const noDisco: V3 = [r.eixoRoda[0], r.yDisco, r.eixoRoda[2]], disco = new Map([...DISCO].map(([n, t]) => [n, naRoda(t, noDisco)])), S = new Map([...RODA].map(([n, t]) => [n, solido(t)]));
const batem = (a: ReturnType<typeof solido>, b: ReturnType<typeof solido>) => penetra(a, O, b, O) + penetra(b, O, a, O);
/** Raios (mm) dos pontos da malha numa faixa de y. */
const raios = (t: Float64Array, y0: number, y1: number) => { const l: number[] = []; for (let i = 0; i < t.length; i += 3) if (t[i + 1] >= y0 && t[i + 1] <= y1) l.push(Math.hypot(t[i], t[i + 2])); return l; };
/** Centros dos furos a cerca de 54,5 mm do eixo, pelos pontos da parede deles numa face: [x, z]. */
function furos(t: Float64Array, y: number): [number, number][] {
  let g: [number, number][][] = []; const vistos = new Set<string>();
  for (let i = 0; i < t.length; i += 3) {
    const x = t[i], z = t[i + 2], R = Math.hypot(x, z); if (Math.abs(t[i + 1] - y) > 0.05 || R < 49 || R > 60) continue;
    const ch = `${x.toFixed(2)} ${z.toFixed(2)}`; if (vistos.has(ch)) continue; vistos.add(ch);
    const perto = g.filter((l) => l.some((p) => Math.hypot(p[0] - x, p[1] - z) < 1.6)); g = [...g.filter((l) => !perto.includes(l)), [...perto.flat(), [x, z]]];
  }
  return g.filter((l) => l.length >= 12).map((l) => { const m = (k: 0 | 1) => (Math.min(...l.map((p) => p[k])) + Math.max(...l.map((p) => p[k]))) / 2; return { c: [m(0), m(1)] as [number, number], l }; }).filter(({ c, l }) => { const d = l.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])); return Math.max(...d) - Math.min(...d) < 0.5; }).map(({ c }) => c);   // redondo: os rasgos da aranha ficam de fora
}

describe('roda dianteira detalhada (P86)', () => {
  it('traz as peças da lista, dentro do teto de triângulos', () => { expect([...RODA.keys()].sort()).toEqual(NOMES); expect([...RODA.values()].reduce((n, t) => n + t.length / 9, 0)).toBeLessThan(48500); });
  it('todas as malhas são fechadas: cada aresta tem ida e volta', () => {
    for (const [n, t] of RODA) {
      const ch = (i: number) => `${t[i].toFixed(3)},${t[i + 1].toFixed(3)},${t[i + 2].toFixed(3)}`, saldo = new Map<string, number>();
      for (let i = 0; i < t.length; i += 9) for (let k = 0; k < 3; k++) { const a = ch(i + 3 * k), b = ch(i + 3 * ((k + 1) % 3)); if (a === b) continue; const [c, s] = a < b ? [`${a}|${b}`, 1] : [`${b}|${a}`, -1]; saldo.set(c, (saldo.get(c) ?? 0) + s); }
      expect([...saldo.values()].filter((x) => x !== 0).length, n).toBe(0);
    }
  });
  it('nenhuma peça da roda atravessa outra, e o eixo passa', () => {
    for (const a of NOMES) for (const b of NOMES) if (a < b) expect(batem(S.get(a)!, S.get(b)!), `${a} × ${b}`).toBeLessThanOrEqual(LASCAS);
    for (const n of NOMES) expect(Math.min(...raios(RODA.get(n)!, -100, 100)), n).toBeGreaterThan(7.5);
  });
  for (const volta of [0, 0.05, 0.1, 0.13, 0.17]) it(`girada ${volta} de volta, o aro não bate na pinça (solta e apertada); o disco gira junto e não toca nele`, () => {
    const a = volta * 2 * Math.PI, aro = solido(gira(RODA.get('aro_d')!, a)), usinada = solido(gira(RODA.get('face_usinada_d')!, a));
    for (const [n, t] of disco) for (const x of [aro, usinada]) expect(batem(x, solido(gira(t, a))), n).toBeLessThanOrEqual(LASCAS);
    for (const m of [0, 1]) for (const [n, t] of PINCA) if (PARTES[n]) expect(batem(aro, solido(naRoda(t, r.centroPinca, deslocarFreio(n, estadoFreio(m), 0)))), `${n}, manete ${m}`).toBeLessThanOrEqual(LASCAS);
  });
  it('o teste acusa: com o aro 12 mm para o lado do disco, ele bate', () => { const t = RODA.get('aro_d')!.slice(); for (let i = 1; i < t.length; i += 3) t[i] -= 12; expect(batem(solido(t), solido(disco.get('aranha')!))).toBeGreaterThan(50); });
  it('as cinco orelhas casam com os furos da aranha e encostam nela', () => {
    const face = solido(disco.get('aranha')!).max[1], f = furos(disco.get('aranha')!, face), u = S.get('face_usinada_d')!, o = furos(RODA.get('face_usinada_d')!, u.min[1]);
    expect(f).toHaveLength(5); expect(o).toHaveLength(5); expect(Math.abs(u.min[1] - face)).toBeLessThan(0.1); expect(S.get('aro_d')!.min[1] - u.max[1]).toBeGreaterThanOrEqual(0); expect(S.get('aro_d')!.min[1] - u.max[1]).toBeLessThan(0.05);
    for (const [x, z] of o) expect(Math.min(...f.map((p) => Math.hypot(p[0] - x, p[1] - z)))).toBeLessThan(1);
  });
  it('medidas do aro e do pneu: aba de 464 mm, assento de 17 polegadas, canal, largura e raio do pneu', () => {
    const t = RODA.get('aro_d')!, s = S.get('aro_d')!, p = S.get('pneu_d')!;
    expect(Math.max(...raios(t, -60, 60))).toBeCloseTo(232, 0); expect(2 * Math.max(...raios(t, 20, 30))).toBeCloseTo(436.6, 0); expect(2 * Math.max(...raios(t, -4, 4))).toBeCloseTo(411, 0);
    const aba = (sinal: 1 | -1) => { let y = 0; for (let i = 0; i < t.length; i += 3) if (Math.hypot(t[i], t[i + 2]) > 215) y = Math.max(y, sinal * t[i + 1]); return y; };
    expect(aba(1) + aba(-1)).toBeGreaterThan(74); expect(aba(1) + aba(-1)).toBeLessThan(80); expect(s.min[1]).toBeCloseTo(-57.3, 1);
    expect(p.max[2]).toBeCloseTo(fato('pneu.d.raio').valor * 1000, 0); expect(p.max[1] - p.min[1]).toBeCloseTo(100, 0);
  });
});
