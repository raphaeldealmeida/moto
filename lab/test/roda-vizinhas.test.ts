// P87: o que fica em volta das rodas, no lugar da moto. Com a roda girando, nada que gira bate no que está parado; o disco e a roda fônica encostam nos
// apoios do cubo; e o sensor olha para as janelas. Tudo em mm, com a origem no centro da roda e os eixos da moto [frente, esquerda, cima].
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { referencias, type V3 } from '../src/pecas/freio-d';
import { refFreioT } from '../src/pecas/freio-t';
import { deslocarFreioT, estadoFreioT, PARTES_T } from '../src/pecas/freio-t-vivo';
import { deslocarFreio, estadoFreio, PARTES } from '../src/pecas/freio-vivo';
import { CURSO_PARADA, estadoSusp, quadroDe } from '../src/pecas/susp-viva';
import { pecasDoGlb, penetra, solido, type P } from './glb';

type Malhas = Map<string, Float64Array>;
const O: P = [0, 0, 0], LASCAS = 5, glb = (n: string): Malhas => pecasDoGlb(`../public/pecas/detalhado/${n}.glb`), d = referencias(), t = refFreioT();
/** Do referencial do arquivo (colunas x, y, z) para a moto, com a origem do arquivo em `o` (mm, a partir do centro da roda) e a peça deslocada de `m`. */
const leva = (v: Float64Array, x: V3, y: V3, z: V3, o: P, m: P = O) => { const s = v.slice(); for (let i = 0; i < s.length; i += 3) for (let k = 0; k < 3; k++) s[i + k] = o[k] + (v[i] + m[0]) * x[k] + (v[i + 1] + m[1]) * y[k] + (v[i + 2] + m[2]) * z[k]; return s; };
const gira = (v: Float64Array, a: number) => { const s = v.slice(), c = Math.cos(a), n = Math.sin(a); for (let i = 0; i < s.length; i += 3) { s[i] = c * v[i] + n * v[i + 2]; s[i + 2] = c * v[i + 2] - n * v[i]; } return s; };
const de = (c: V3, eixo: V3): P => [0, 1, 2].map((k) => (c[k] - eixo[k]) * 1000) as P, junta = (...l: Malhas[]): Malhas => new Map(l.flatMap((m) => [...m])), so = (m: Malhas, f: (n: string) => boolean): Malhas => new Map([...m].filter(([n]) => f(n)));
const passa = (m: Malhas, f: (v: Float64Array, n: string) => Float64Array): Malhas => new Map([...m].map(([n, v]) => [n, f(v, n)]));
const solidos = (m: Malhas) => [...m].map(([n, v]) => [n, solido(v, 0.15, 3)] as const);
function batem(A: Malhas, B: Malhas | null): string[] {
  const a = solidos(A), b = B ? solidos(B) : a, out: string[] = [];
  for (const [n, s] of a) for (const [m, r] of b) { if (!B && n >= m) continue; const q = penetra(s, O, r, O) + penetra(r, O, s, O); if (q > LASCAS) out.push(`${n} × ${m}: ${q}`); }
  return out;
}
const y = (m: Malhas, n: string) => { const v = m.get(n)!; let a = Infinity, b = -Infinity; for (let i = 1; i < v.length; i += 3) { a = Math.min(a, v[i]); b = Math.max(b, v[i]); } return [a, b]; };
/** Centro da ponta do sensor: raio a partir do eixo e o y da face que lê (a mais perto da roda). */
const ponta = (v: Float64Array) => { let m = -Infinity; for (let i = 1; i < v.length; i += 3) m = Math.max(m, v[i]); let x = 0, z = 0, n = 0; for (let i = 0; i < v.length; i += 3) if (v[i + 1] > m - 0.05) { x += v[i]; z += v[i + 2]; n++; } return { raio: Math.hypot(x / n, z / n), y: m }; };

// ---------- Dianteira ----------
const Yd: V3 = [0, d.lado, 0], DISCO_D = passa(glb('freio-d-disco'), (v) => leva(v, d.t, d.c, Yd, de([d.eixoRoda[0], d.yDisco, d.eixoRoda[2]], d.eixoRoda)));
const giraD = junta(so(glb('roda-d'), (n) => n !== 'espacador_d'), so(DISCO_D, (n) => PARTES[n].anda === 'roda')), paradoD = (m: number) => junta(so(DISCO_D, (n) => PARTES[n].anda !== 'roda'), so(glb('roda-d'), (n) => n === 'espacador_d'), passa(glb('freio-d-pinca'), (v, n) => leva(v, d.t, d.c, Yd, de(d.centroPinca, d.eixoRoda), deslocarFreio(n, estadoFreio(m), 0))));
// ---------- Traseira ----------
const Yt: V3 = [0, t.lado, 0], frente = t.t.map((x) => -x) as V3, DISCO_T = passa(glb('freio-t-disco'), (v) => leva(v, frente, t.c, Yt, de([t.eixo[0], t.yDisco, t.eixo[2]], t.eixo)));
const giraT = junta(glb('susp-t-roda'), DISCO_T), paradoT = (m: number) => {
  const e = estadoSusp(CURSO_PARADA), q = quadroDe('balanca', e), o = [0, 1, 2].map((k) => q.o[k] - e.eixo[k]) as P;
  return { pinca: passa(glb('freio-t-pinca'), (v, n) => leva(v, frente, t.c, Yt, de(t.centroPinca, t.eixo), deslocarFreioT(n, estadoFreioT(m), 0))), balanca: passa(so(glb('susp-t-balanca'), (n) => /^(balanca|espacador_roda|eixo_roda|chapa|esticador|calco|tampa_ponta)/.test(n)), (v) => leva(v, q.x, q.y, q.z, o)) };
};
const VOLTAS = [0, 0.03, 0.07, 0.11, 0.16];

describe('em volta da roda dianteira (P87)', () => {
  it('roda, rolamentos, disco, fônica e parafusos montados, sem uma peça dentro da outra', () => { expect(batem(giraD, null)).toEqual([]); });
  for (const v of VOLTAS) it(`girada ${v} de volta, nada bate na pinça, no sensor nem no espaçador`, () => { const g = passa(giraD, (x) => gira(x, v * 2 * Math.PI)); for (const m of v ? [0] : [0, 1]) expect(batem(g, paradoD(m)), `manete ${m}`).toEqual([]); });
  it('a fônica encosta na aranha do disco, e o sensor olha para o meio das janelas, a cerca de 1 mm', () => {
    expect(Math.abs(y(DISCO_D, 'fonica_d')[1] - y(DISCO_D, 'aranha')[0])).toBeLessThan(0.1); const p = ponta(DISCO_D.get('sensor_d')!);
    expect(p.raio).toBeGreaterThan(67); expect(p.raio).toBeLessThan(75); expect(y(DISCO_D, 'fonica_d')[0] - p.y).toBeCloseTo(1, 0);
  });
  it('o teste acusa: com a fônica 14,75 mm para dentro, onde ela ficava antes, ela entra no cubo', () => { const f = DISCO_D.get('fonica_d')!.slice(); for (let i = 1; i < f.length; i += 3) f[i] += 14.75; expect(batem(new Map([['fonica_d', f]]), so(giraD, (n) => n === 'aro_d'))).not.toEqual([]); });
});

describe('em volta da roda traseira (P87)', () => {
  it('roda, rolamentos, disco, fônica e parafusos montados, sem uma peça dentro da outra', () => { expect(batem(giraT, null)).toEqual([]); });
  for (const v of VOLTAS) it(`girada ${v} de volta, nada bate na pinça, no sensor, no eixo nem na balança`, () => {
    const g = passa(giraT, (x) => gira(x, v * 2 * Math.PI)); for (const m of v ? [0] : [0, 1]) { const p = paradoT(m); expect(batem(g, p.pinca), `pedal ${m}`).toEqual([]); if (!m) expect(batem(g, p.balanca)).toEqual([]); }
  });
  it('a pinça, o suporte e o sensor cabem na balança, com o eixo passando pelo olhal', () => { const p = paradoT(0); expect(batem(p.pinca, p.balanca)).toEqual([]); });
  it('o disco e a fônica encostam nos apoios do cubo, com os parafusos nos furos', () => {
    const face = y(giraT, 'aro_usinado')[0]; expect(Math.abs(y(DISCO_T, 'miolo_disco')[1] + 61)).toBeLessThan(0.15); expect(Math.abs(y(DISCO_T, 'fonica_t')[1] - face)).toBeLessThan(0.15);
    for (let i = 0; i < 6; i++) { const v = DISCO_T.get(`parafuso_disco_${i}`)!; let x = 0, z = 0; for (let k = 0; k < v.length; k += 3) { x += v[k]; z += v[k + 2]; } const a = (Math.atan2(x, z) * 180) / Math.PI; expect(Math.abs(a / 60 - Math.round(a / 60)) * 60).toBeLessThan(0.5); expect(Math.hypot(x, z) / (v.length / 3)).toBeCloseTo(61, 0); }
  });
  it('o sensor, no furo do suporte da pinça, olha para as janelas da fônica, a cerca de 1 mm', () => { const p = ponta(paradoT(0).pinca.get('sensor_t')!); expect(p.raio).toBeGreaterThan(44); expect(p.raio).toBeLessThan(52); expect(y(DISCO_T, 'fonica_t')[0] - p.y).toBeCloseTo(1, 0); });
  it('o teste acusa: com o disco em -85, onde ficava antes, sobra um vão de 22 mm até os apoios, e a pinça entra na balança', () => {
    const p = passa(paradoT(0).pinca, (v) => { const s = v.slice(); for (let i = 1; i < s.length; i += 3) s[i] -= 22; return s; }); expect(batem(p, paradoT(0).balanca)).not.toEqual([]);
  });
});

it('eixos de 15 mm passam nos rolamentos de norma: 6202 na dianteira; 6302 e 6202 na traseira', () => {
  const med = (m: Malhas, n: string) => { const v = m.get(n)!; let r0 = Infinity, r1 = 0; for (let i = 0; i < v.length; i += 3) { const r = Math.hypot(v[i], v[i + 2]); r0 = Math.min(r0, r); r1 = Math.max(r1, r); } const [a, b] = y(m, n); return [2 * r0, 2 * r1, b - a].map(Math.round); };
  const rd = glb('roda-d'), rt = glb('susp-t-roda'); expect(med(rd, 'rolamento_d_dir')).toEqual([15, 35, 11]); expect(med(rd, 'rolamento_d_esq')).toEqual([15, 35, 11]); expect(med(rt, 'rolamento_t_dir')).toEqual([15, 42, 13]); expect(med(rt, 'rolamento_t_esq')).toEqual([15, 35, 11]);
  expect(fato('roda.t.fonica_dentes').valor).toBe(48); void PARTES_T;
});
