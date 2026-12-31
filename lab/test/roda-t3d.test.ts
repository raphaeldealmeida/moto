// P86: a roda traseira de liga pelas fotos. Forma geral, raios em Y, furos e janelas do cubo, e o que passa perto dela na moto.
import { describe, expect, it } from 'vitest';
import { dentro, pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const dir = '../public/pecas/detalhado/', bruto = pecasDoGlb(`${dir}susp-t-roda.glb`), O: P = [0, 0, 0];
const S = new Map([...bruto].map(([n, t]) => [n, solido(t, 0.15, 4)])), aro = S.get('aro')!, pneu = S.get('pneu')!;
/** Arestas que não fecham: cada aresta tem de aparecer uma vez em cada sentido. */
function abertas(t: Float64Array): number {
  const id = new Map<string, number>(), a = new Map<string, number>(), v = (i: number) => { const k = `${Math.round(t[i] * 1e4)},${Math.round(t[i + 1] * 1e4)},${Math.round(t[i + 2] * 1e4)}`; let n = id.get(k); if (n === undefined) id.set(k, n = id.size); return n; };
  for (let i = 0; i < t.length; i += 9) { const p = [v(i), v(i + 3), v(i + 6)]; for (let k = 0; k < 3; k++) { const x = p[k], y = p[(k + 1) % 3], s = x < y ? 1 : -1, c = `${Math.min(x, y)}_${Math.max(x, y)}`; if (x !== y) a.set(c, (a.get(c) ?? 0) + s); } }
  return [...a.values()].filter((n) => n !== 0).length;
}
/** Volta de amostras num raio e numa altura do eixo: os centros (graus, a partir de cima, para a frente da moto) e a largura dos trechos cheios ou vazios. */
function trechos(r: number, y: number | number[], cheio: boolean): { meio: number; graus: number }[] {
  const N = 1440, ys = Array.isArray(y) ? y : [y], em = (k: number) => { const a = (2 * Math.PI * k) / N; return ys.some((h) => dentro(aro, r * Math.sin(a), h, r * Math.cos(a))); };
  const m = Array.from({ length: N }, (_, k) => em(k) === cheio), ini = m.findIndex((x, k) => x && !m[(k + N - 1) % N]), out: { meio: number; graus: number }[] = [];
  if (ini < 0) return out;
  for (let k = 0; k < N; k++) if (m[(ini + k) % N]) { let n = 1; while (n < N && m[(ini + k + n) % N]) n++; out.push({ meio: (((ini + k + (n - 1) / 2) * 360) / N) % 360, graus: (n * 360) / N }); k += n; }
  return out.sort((a, b) => a.meio - b.meio);
}
const perto = (v: number[], alvo: number[], tol: number) => { expect(v).toHaveLength(alvo.length); v.forEach((x, i) => expect(Math.abs(x - alvo[i])).toBeLessThan(tol)); };

describe('roda traseira de liga (P86)', () => {
  it('o arquivo traz só o pneu, o aro e as faces usinadas dele, fechados e leves', () => {
    expect([...bruto.keys()].sort()).toEqual(['aro', 'aro_usinado', 'pneu']); for (const [n, t] of bruto) expect([n, abertas(t)]).toEqual([n, 0]);
    expect([...bruto.values()].reduce((s, t) => s + t.length / 9, 0)).toBeLessThan(47000);
  });
  it('o aro e o pneu não se atravessam', () => { expect(penetra(aro, O, pneu, O) + penetra(pneu, O, aro, O)).toBeLessThanOrEqual(5); });
  it('a casca clara das faces usinadas cobre apoios, anel e ressalto, sem entrar no aro', () => {
    const c = S.get('aro_usinado')!, em = (r: number, g: number, y: number, s: Solido) => dentro(s, r * Math.sin((g * Math.PI) / 180), y, r * Math.cos((g * Math.PI) / 180)); expect(penetra(c, O, aro, O) + penetra(aro, O, c, O)).toBeLessThanOrEqual(5);
    for (let k = 0; k < 6; k++) { expect(em(66, 60 * k, -60.8, c)).toBe(true); expect(em(66, 60 * k, -60.8, aro)).toBe(false); expect(em(66, 60 * k, -58, aro)).toBe(true); }
    for (let g = 10; g < 360; g += 30) { expect(em(24.5, g, -68.8, c)).toBe(true); expect(em(20.5, g, 68.8, c)).toBe(true); expect(em(20.5, g, 60, aro)).toBe(true); }
  });
  it('o teste acusa: com o pneu 3 mm de lado, ele entra na aba', () => { expect(penetra(pneu, [0, 3, 0], aro, O) + penetra(aro, O, pneu, [0, 3, 0])).toBeGreaterThan(50); });
  it('o pneu tem o tamanho da medida 130/70-17, e o aro o diâmetro e a largura das fotos', () => {
    expect(pneu.max[2]).toBeCloseTo(306.9, 0); expect(pneu.max[1]).toBeCloseTo(65, 0); expect(aro.max[2]).toBeCloseTo(232, 0);
    const t = bruto.get('aro')!; let a = Infinity, b = -Infinity; for (let i = 0; i < t.length; i += 3) if (Math.hypot(t[i], t[i + 2]) > 220) { a = Math.min(a, t[i + 1]); b = Math.max(b, t[i + 1]); }
    expect(b - a).toBeGreaterThan(99); expect(b - a).toBeLessThan(103); expect(a + b).toBeCloseTo(0, 1);
  });
  it('cinco raios em Y: dez braços e dez vãos no meio, e os dois braços abrem do cubo ao aro', () => {
    const m = trechos(150, -3, true); expect(m).toHaveLength(10); expect(trechos(150, -3, false)).toHaveLength(10);
    const em = (r: number) => trechos(r, -3, true).filter((x) => x.meio < 36 || x.meio > 324).map((x) => (x.meio > 180 ? x.meio - 360 : x.meio)).sort((a, b) => a - b), a = em(130), b = em(185);
    expect(a).toHaveLength(2); expect(b).toHaveLength(2); expect(a[0] + a[1]).toBeCloseTo(0, 0); expect(b[1] - b[0]).toBeGreaterThan(a[1] - a[0] + 20);
  });
  it('o prato tem seis furos redondos, entre os apoios, e o costado cinco janelas, entre os raios', () => {
    const f = trechos(48.5, -34, false); perto(f.map((x) => x.meio), [30, 90, 150, 210, 270, 330], 1); for (const x of f) expect((x.graus * Math.PI * 48.5) / 180).toBeCloseTo(15.5, -0.5);
    perto(trechos(71, -8.5, false).map((x) => x.meio), [36, 108, 180, 252, 324], 1); expect(trechos(71, 30, false)).toHaveLength(0);
  });
  it('do lado do disco, seis apoios com furo; o primeiro na direção de um par de raios', () => {
    perto(trechos(66, -60, true).map((x) => x.meio).map((x) => (x > 359 ? x - 360 : x)).sort((a, b) => a - b), [0, 60, 120, 180, 240, 300], 1);
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; expect(dentro(aro, 61 * Math.sin(a), -58, 61 * Math.cos(a))).toBe(false); }
  });
  it('nada da balança encosta na roda: eixo, espaçadores, braços e esticadores', () => {
    const b: [string, Solido][] = [...pecasDoGlb(`${dir}susp-t-balanca.glb`)].map(([n, t]) => [n, solido(t, 0.15, 4)]), d: P = [553, 0, 0], out: string[] = [];
    for (const [n, s] of b) for (const [m, r] of S) { const q = penetra(s, d, r, O) + penetra(r, O, s, d); if (q > 5) out.push(`${n} × ${m}: ${q}`); }
    expect(out).toEqual([]);
  });
  it('o disco do freio e os parafusos dele, no lugar em que a moto os põe (y = -85), ficam fora da roda', () => {
    const out: string[] = [];
    for (const [n, t] of pecasDoGlb(`${dir}freio-t-disco.glb`)) for (const lado of [1, -1]) {        // no arquivo o eixo do disco é z; confere virado para os dois lados
      const v = t.slice(); for (let i = 0; i < t.length; i += 3) { v[i] = lado * t[i]; v[i + 1] = -85 + lado * t[i + 2]; v[i + 2] = t[i + 1]; }
      const s = solido(v, 0.15, 3), q = penetra(s, O, aro, O) + penetra(aro, O, s, O); if (q > 5) out.push(`${n}: ${q}`);
    }
    expect(out).toEqual([]);
  });
});
