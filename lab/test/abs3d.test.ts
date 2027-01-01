// P89: a unidade do ABS no lugar dela. Nenhuma peça dentro da outra, montada e separando; nada do tanque, do radiador, do motor nem da direção no caminho; e cada mangueira chega à ligação dela.
// Tudo em mm, nos eixos da moto: [frente, esquerda, cima].
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { BOCA, JUNTO_DO_ABS, LIGACOES, OLHAL, PARTES_ABS, separarAbs, SOBE_MANGUEIRA, type Ligacao } from '../src/pecas/abs-unidade';
import { PARTES as PARTES_ARREF } from '../src/pecas/arref-viva';
import { geometriaArref } from '../src/pecas/arrefecimento';
import { geometriaDirecao } from '../src/pecas/direcao';
import { percurso, solidoFio } from '../src/pecas/elet-viva';
import { geometriaFreioD, referencias, type Forma } from '../src/pecas/freio-d';
import { geometriaFreioT } from '../src/pecas/freio-t';
import { geometriaInjecao } from '../src/pecas/injecao';
import { malha } from '../src/ui/tres';
import { lerGlb, montada } from './apoio/malhas';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const ARQ = 'pecas/detalhado/abs-unidade.glb', GLB = pecasDoGlb(`../public/${ARQ}`), O: P = [0, 0, 0], LASCAS = 5, abs = referencias().abs.map((x) => x * 1000) as P;
const S = new Map([...GLB].map(([n, t]) => [n, solido(t, 0.15, 2.5)])), leva = (t: Float64Array, d: P) => t.map((v, i) => v + d[i % 3]);
/** Triângulos (mm, moto) de um objeto da cena. */
function daCena(o: THREE.Object3D): Map<string, Float64Array> {
  const r = new Map<string, Float64Array>(), v = new THREE.Vector3(); let n = 0; o.updateMatrixWorld(true);
  o.traverse((x) => { if (!(x instanceof THREE.Mesh)) return; const g = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry, p = g.getAttribute('position'), t = new Float64Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld); t.set([-v.z * 1000, -v.x * 1000, v.y * 1000], i * 3); } r.set(`${x.name}#${n++}`, t); });
  return r;
}
const simples = (nome: string, formas: Forma[]) => { const g = new THREE.Group(); for (const f of formas) { const m = malha(f, new THREE.MeshBasicMaterial()); m.name = nome; g.add(m); } return daCena(g); };
const noMundo = new Map([...GLB].map(([n, t]) => [n, solido(leva(t, abs), 0.15, 2.5)]));
const TUBOS = [...geometriaFreioD(), ...geometriaFreioT()].flatMap((g) => (/mangueira_|abs\.sensor/.test(g.id) ? g.formas.filter((f) => f.tipo === 'tubo').map((f) => ({ id: g.id, raio: f.raio * 1000, p: f.pontos.map((p) => p.map((x) => x * 1000) as P) })) : []));
const tubo = (p: P[], r: number): Solido => { const { pos, ix } = solidoFio({ cor: '', r, p }); return solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])), 0.15, 2.5); };
const mangueiras = TUBOS.map((t) => ({ ...t, s: tubo(t.p, t.raio) }));
const bate = (a: Solido, b: Solido, d: P = O) => penetra(a, d, b, O) + penetra(b, O, a, d);

describe('unidade do ABS (P89)', () => {
  it('o arquivo tem exatamente as malhas esperadas, e o bloco tem o comprimento do fato', () => {
    expect([...GLB.keys()].sort()).toEqual(Object.keys(PARTES_ABS).sort()); const b = S.get('bloco')!; expect(b.max[1] - b.min[1]).toBeCloseTo(fato('abs.bloco_comprimento').valor * 1000, 0);
    expect(new Set(Object.values(PARTES_ABS).map((p) => p.peca).filter((x) => x.startsWith('u') || x.startsWith('p')))).toEqual(new Set(JUNTO_DO_ABS));
  });
  const nomes = [...S.keys()], desvio = (n: string, ex: number): P => { const d = separarAbs(n, ex); return /^olhal/.test(n) ? [0, 0, SOBE_MANGUEIRA * ex] : d; };
  const batem = (ex: number, mexe: Record<string, P> = {}) => { const ruim: string[] = []; nomes.forEach((a, i) => nomes.slice(i + 1).forEach((b) => { const da = mexe[a] ?? desvio(a, ex), db = mexe[b] ?? desvio(b, ex), q = penetra(S.get(a)!, da, S.get(b)!, db) + penetra(S.get(b)!, db, S.get(a)!, da); if (q > LASCAS) ruim.push(`${a} × ${b}: ${q}`); })); return ruim; };
  it('montada, nenhuma peça dentro da outra', () => { expect(batem(0)).toEqual([]); });
  it('separando, nenhuma atravessa a outra, em 12 pontos do caminho', () => { const ruim: string[] = []; for (let i = 1; i <= 12; i++) ruim.push(...batem(i / 12).map((x) => `${i}/12 ${x}`)); expect(ruim).toEqual([]); }, 60000);
  it('o teste acusa uma colisão forçada: parafuso 3 mm para o lado, suporte 4 mm para cima', () => { expect(batem(0, { banjo_1: [3, 0, 0] }).length).toBeGreaterThan(0); expect(batem(0, { suporte: [0, 0, 4] }).join()).toMatch(/suporte/); });

  const LIGA: [string, Ligacao, 0 | -1][] = [['freio.d.mangueira_mestre_abs', 'mestreD', -1], ['freio.d.mangueira_abs_pinca', 'pincaD', 0], ['freio.t.mangueira_mestre_abs', 'mestreT', -1], ['freio.t.mangueira_abs_pinca', 'pincaT', 0]];
  it('cada mangueira termina na borda do olhal dela, apontada para o meio, e o olhal da malha está ali', () => {
    LIGA.forEach(([id, l, qual]) => {
      const t = TUBOS.find((x) => x.id === id)!, e = t.p.at(qual)!, v = t.p.at(qual ? -2 : 1)!, c = LIGACOES[l].map((x, k) => x + abs[k]), d = Math.hypot(e[0] - c[0], e[1] - c[1]);
      expect(Math.abs(d - OLHAL.fora), id).toBeLessThan(2); expect(Math.abs(e[2] - c[2]), id).toBeLessThan(0.5);
      const cruz = ((v[0] - e[0]) * (c[1] - e[1]) - (v[1] - e[1]) * (c[0] - e[0])) / Math.hypot(v[0] - e[0], v[1] - e[1]); expect(Math.abs(cruz), id).toBeLessThan(0.5);
      const o = S.get(nomes.find((n) => n.startsWith('olhal') && PARTES_ABS[n].peca === id)!)!; for (const k of [0, 1, 2]) expect((o.min[k] + o.max[k]) / 2, `${id} ${k}`).toBeCloseTo(LIGACOES[l][k], 0);
    });
  });
  it('as ligações da manete e do pedal são as de trás, por fora; as das pinças ficam por dentro (nota de treinamento, p. 126 e 127)', () => {
    const { mestreD, pincaD, pincaT, mestreT } = LIGACOES; expect([mestreD, pincaD, pincaT, mestreT].map((p) => p[1])).toEqual([mestreD, pincaD, pincaT, mestreT].map((p) => p[1]).sort((a, b) => b - a)); expect(Math.max(mestreD[0], mestreT[0])).toBeLessThan(Math.min(pincaD[0], pincaT[0]));
    const k = S.get('pinos')!; expect((k.min[1] + k.max[1]) / 2).toBeCloseTo(BOCA[1], 0);
  });
  it('mangueiras e cabos não entram na unidade, na guia nem no suporte', () => {
    const ruim: string[] = []; for (const t of mangueiras) for (const [n, s] of noMundo) { if (n.startsWith('olhal') && PARTES_ABS[n].peca === t.id) continue; const q = bate(t.s, s); if (q > LASCAS) ruim.push(`${t.id} × ${n}: ${q}`); } expect(ruim).toEqual([]);
  });
  it('mangueiras e cabos não se atravessam', () => {
    const ruim: string[] = []; mangueiras.forEach((a, i) => mangueiras.slice(i + 1).forEach((b) => { const q = bate(a.s, b.s); if (q > LASCAS) ruim.push(`${a.id} × ${b.id}: ${q}`); })); expect(ruim).toEqual([]);
  });
  it('nenhuma mangueira dobra mais fechado que 15 mm de raio perto da unidade', () => {
    for (const t of TUBOS.filter((x) => x.id.includes('mangueira'))) { const { p } = percurso(t.p); for (let i = 3; i < p.length - 3; i++) { if (Math.hypot(...p[i].map((x, k) => x - abs[k])) > 150) continue; const [a, b, c] = [p[i - 3], p[i], p[i + 3]], A = Math.hypot(...a.map((x, k) => x - b[k])), B = Math.hypot(...b.map((x, k) => x - c[k])), C = Math.hypot(...a.map((x, k) => x - c[k])), h = (A + B + C) / 2, area = Math.sqrt(Math.max(1e-9, h * (h - A) * (h - B) * (h - C))); expect((A * B * C) / (4 * area), `${t.id} em ${p[i].map((x, k) => Math.round(x - abs[k]))}`).toBeGreaterThan(15); } }
  });
  it('nem a unidade nem as mangueiras entram no tanque, no radiador, no motor, na caixa do filtro ou na direção', async () => {
    const tudo = async (a: string, f: (n: string) => boolean = () => true) => daCena(await montada(`pecas/detalhado/${a}.glb`, [...lerGlb(`pecas/detalhado/${a}.glb`).keys()].filter(f)));
    const DIR = /^(garfo|direcao\.(mesa_inferior|coluna|rolamentos|mesa_superior))/, vizinhos = new Map<string, Float64Array>([
      ...[...await tudo('tanque-interno')].map(([n, t]): [string, Float64Array] => [`tanque ${n}`, t]), ...[...await tudo('arref-radiador', (n) => n in PARTES_ARREF)].map(([n, t]): [string, Float64Array] => [`radiador ${n}`, t]),
      ...[...await tudo('valv-motor', (n) => /cabecote|^tampa|cilindro/.test(n))].map(([n, t]): [string, Float64Array] => [`motor ${n}`, t]),
      ...[...geometriaDirecao(), ...geometriaFreioD()].filter((g) => DIR.test(g.id)).flatMap((g) => [...simples(g.id, g.formas)]), ...geometriaInjecao().filter((g) => /filtro|caixa/.test(g.id)).flatMap((g) => [...simples(g.id, g.formas)]), ...geometriaArref().filter((g) => /ventoinha/.test(g.id)).flatMap((g) => [...simples(g.id, g.formas)]),
    ]);
    const ruim: string[] = []; for (const [n, t] of vizinhos) { const s = solido(t, 0.15, 4); for (const [m, a] of [...noMundo, ...mangueiras.map((x) => [x.id, x.s] as const)]) { const q = bate(a, s); if (q > LASCAS) ruim.push(`${m} × ${n}: ${q}`); } }
    expect(vizinhos.size).toBeGreaterThan(30); expect(ruim).toEqual([]);
  }, 60000);
});
