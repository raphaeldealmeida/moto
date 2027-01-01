// Sólidos do trem de força para a conferência de colisão (embreagem-nova.test.ts), em mm: as formas da embreagem e, por grupo, as peças dos GLB no lugar em que a cena as põe.
import * as THREE from 'three';
import { PARTES as CAMBIO, pose, Caixa } from '../src/pecas/cambio-viva';
import { AJUSTE, CENTRO, CORTE_EIXO, DO_CAMBIO, LUGAR_CAMBIO, LUGAR_MOTOR, partesSimples, r } from '../src/ui/embreagem/pecas';
import { poseValv } from '../src/pecas/valv-viva';
import { grupoDe } from '../src/ui/embreagem/separar';
import { v3 } from '../src/ui/tres';
import { pecasDoGlb, solido, type Solido } from './glb';

const DETALHE: Record<string, string> = { plato: 'plato', cubo: 'cubo' }, SIMPLES = partesSimples(), daGeo = (g: THREE.BufferGeometry, c = new THREE.Vector3()) => { const p = (g.index ? g.toNonIndexed() : g).getAttribute('position'), t = new Float64Array(p.count * 3); for (let i = 0; i < p.count; i++) { t[i * 3] = (p.getX(i) + c.x) * 1000; t[i * 3 + 1] = (p.getY(i) + c.y) * 1000; t[i * 3 + 2] = (p.getZ(i) + c.z) * 1000; } return t; };
/** O platô e o cubo do Blender, como a cena os põe: a forma simples deles é em fatias, e nas rampas as fatias se tocariam antes das peças. Milímetros, em volta do eixo. */
function malhaDaPagina(nome: string): Float64Array {
  const t = [...pecasDoGlb(`../public/pecas/detalhado/embreagem-${nome}.glb`).values()][0], o = new Float64Array(t.length), m = new THREE.Matrix4().makeRotationY(Math.PI / 2), v = new THREE.Vector3();
  for (let i = 0; i < t.length; i += 3) { v.set(t[i], t[i + 1], t[i + 2]).applyMatrix4(m); o[i] = v.x; o[i + 1] = v.y; o[i + 2] = v.z; } return o;
}
/** As partes da embreagem que se conferem uma contra a outra, em volta do eixo dela. */
export const SOLIDAS = SIMPLES.filter((p) => ['cesta', 'entrada', 'acionador'].includes(p.anda)).map((p) => ({ nome: p.nome, id: p.id, k: p.k ?? 0, t: DETALHE[p.nome] ? malhaDaPagina(DETALHE[p.nome]) : daGeo(p.geo) }));
export const girada = (t: Float64Array, a: number) => { if (!a) return t; const o = t.slice(), c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < t.length; i += 3) { o[i + 1] = t[i + 1] * c - t[i + 2] * s; o[i + 2] = t[i + 1] * s + t[i + 2] * c; } return o; };
const aplica = (t: Float64Array, m: THREE.Matrix4) => { const v = new THREE.Vector3(), o = t.slice(); for (let i = 0; i < t.length; i += 3) { v.set(t[i] / 1000, t[i + 1] / 1000, t[i + 2] / 1000).applyMatrix4(m); o[i] = v.x * 1000; o[i + 1] = v.y * 1000; o[i + 2] = v.z * 1000; } return o; };
/** Cada grupo que o separar do trem leva junto, num sólido só. */
export function caixaDe(): Map<string, Solido> {
  const G = new Map<string, Float64Array[]>(), mais = (g: string, t: Float64Array) => { if (g === 'cilindro' || g === 'balanca') return; if (!G.has(g)) G.set(g, []); G.get(g)!.push(t); };
  for (const p of SIMPLES) if (p.nome !== 'eixo_roda') mais(grupoDe(p.nome, p.id), daGeo(p.geo, v3(CENTRO[p.anda])));
  const cx = new Caixa(1).estado, gira = (a: number, eixo: THREE.Vector3, c: THREE.Vector3, o: THREE.Vector3) => new THREE.Matrix4().makeTranslation(o.x + c.x, o.y + c.y, o.z + c.z).multiply(new THREE.Matrix4().makeRotationAxis(eixo, a)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  for (const a of ['entrada', 'saida'] as const) for (const [n, t0] of pecasDoGlb(`../public/pecas/detalhado/cambio-${a}.glb`)) {
    if (!DO_CAMBIO.includes(n) || CAMBIO[n].arquivo !== a) continue; let t = t0; if (n === 'eixo_entrada') { const f: number[] = []; for (let i = 0; i < t.length; i += 9) if ([0, 3, 6].every((j) => t[i + j] > CORTE_EIXO - 3)) f.push(...t.slice(i, i + 9)); t = new Float64Array(f); }
    const p = pose(n, cx), m = LUGAR_CAMBIO.clone().multiply(gira(p.a, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, p.c[0], p.c[1]).divideScalar(1000), new THREE.Vector3(p.o[0] + (AJUSTE[n] ?? 0), p.o[1], p.o[2]).divideScalar(1000))); mais(grupoDe(n, /_pinhao$/.test(n) ? 'trans.pinhao' : a === 'entrada' ? 'cambio.eixo_entrada' : 'cambio.eixo_saida'), aplica(t, m));
  }
  for (const [n, t] of pecasDoGlb('../public/pecas/detalhado/valv-motor.glb')) { if (!['pistao', 'biela', 'virabrequim'].includes(n)) continue; const p = poseValv(n, { f: 0 }); mais(n === 'virabrequim' ? 'vira' : n, aplica(t, LUGAR_MOTOR.clone().multiply(gira(p.a, new THREE.Vector3(0, 0, 1), new THREE.Vector3(...p.centro).divideScalar(1000), new THREE.Vector3(...p.o).divideScalar(1000))))); }
  const roda = new THREE.Matrix4().makeBasis(v3([1, 0, 0]), v3([0, 1, 0]), v3([0, 0, 1])).setPosition(v3(r.eixoTraseiro)); for (const [, t] of pecasDoGlb('../public/pecas/detalhado/susp-t-roda.glb')) mais('roda', aplica(t, roda));
  return new Map([...G].map(([g, l]) => { const t = new Float64Array(l.reduce((n, x) => n + x.length, 0)); let k = 0; for (const x of l) { t.set(x, k); k += x.length; } return [g, solido(t, 0.2, 5)]; }));
}
/** Montado, só se tocam os vizinhos que já se tocavam na versão anterior: dentes que engrenam e eixos que entram na peça que levam. */
export const CORRENTE_OK = (pares: Set<string>) => { const pode = [/embreagem.*primaria|primaria.*embreagem/, /primaria.*vira|vira.*primaria/, /embreagem.*entrada|entrada.*embreagem/, /entrada.*saida|saida.*entrada/, /pinhao.*saida|saida.*pinhao/, /biela.*vira|vira.*biela/, /pistao.*biela|biela.*pistao/]; for (const p of pares) if (!pode.some((x) => x.test(p))) throw new Error(`montados, e um dentro do outro: ${p}`); };
