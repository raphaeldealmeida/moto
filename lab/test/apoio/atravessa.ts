// P106: que peças de "Peças por dentro" (#MOTO) se atravessam. Monta a tela como ela é (malhas aliviadas, ou a forma simples onde não há malha) e confere todos os pares.
// Coordenadas em mm, nos eixos da moto: [frente, esquerda, cima].
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { Forma } from '../../src/pecas/freio-d';
import { solidoFio } from '../../src/pecas/elet-viva';
import { FICA_O_TUBO, fontesDeDentro, nomeDoArquivo, pecasDeDentro, regiaoDe, REGIOES_DENTRO } from '../../src/pecas/por-dentro';
import { montarSoltas, sistemaDe } from '../../src/ui/pecas-soltas';
import { porArquivo } from '../../src/ui/por-dentro';
import { malha } from '../../src/ui/tres';
import { dentro, solido, type P, type Solido } from '../glb';

/** Recuo dos pontos da casca (mm): encostar, ou entrar menos que isto, não conta. As malhas aliviadas desviam até 0,3 mm. */
export const RECUO = 0.6;
/** Pontos dentro da outra peça a partir dos quais o par conta. */
export const LASCAS = 5;
export interface Corpo { nome: string; s: Solido }

const solidoDe = (g: THREE.BufferGeometry, m: THREE.Matrix4) => {
  const p = g.getAttribute('position'), ix = g.index, n = ix ? ix.count : p.count, t = new Float64Array(n * 3), v = new THREE.Vector3(), avesso = m.determinant() < 0;
  for (let i = 0; i < n; i++) { const j = avesso ? i - (i % 3) + 2 - (i % 3) : i; v.fromBufferAttribute(p, ix ? ix.getX(j) : j).applyMatrix4(m); t[i * 3] = -v.z * 1000; t[i * 3 + 1] = -v.x * 1000; t[i * 3 + 2] = v.y * 1000; }
  return solido(t, RECUO, 2.5);
};
function corpoDaForma(f: Forma): Solido {
  if (f.tipo === 'tubo') { const { pos, ix } = solidoFio({ cor: '', r: f.raio * 1000, p: f.pontos.map((p) => p.map((x) => x * 1000) as P) }); return solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])), RECUO, 2.5); }   // o tubo da cena é aberto nas pontas
  const m = malha(f, new THREE.MeshBasicMaterial()); m.updateMatrix(); return solidoDe(m.geometry, m.matrix);
}

/** Cada peça da tela, com os corpos dela (uma malha ou forma cada). */
export async function corposDeDentro(): Promise<Map<string, Corpo[]>> {
  const r = new Map<string, Corpo[]>(), F = fontesDeDentro(), pecas = pecasDeDentro();
  for (const g of pecas) if (!F.has(g.id)) r.set(g.id, g.formas.map((f, i) => ({ nome: `${f.tipo} ${i}`, s: corpoDaForma(f) })));
  for (const [reg] of REGIOES_DENTRO) {
    const b = readFileSync(new URL(`../../public/pecas/moto/${reg}.glb`, import.meta.url)) as Uint8Array;
    const malhas = porArquivo((await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer, '')).scene);
    for (const g of pecas) {
      const f = F.get(g.id); if (!f || regiaoDe(f.arquivo) !== reg) continue;
      const s = await sistemaDe(f.arquivo), grupo = montarSoltas(s, f.partes, malhas.get(nomeDoArquivo(f.arquivo)) ?? new Map(), true), l: Corpo[] = []; grupo.updateMatrixWorld(true);
      for (const o of grupo.children as THREE.Mesh[]) { const no = o.geometry.userData.no as THREE.Matrix4 | undefined; l.push({ nome: o.name, s: solidoDe(o.geometry, no ? o.matrixWorld.clone().multiply(no) : o.matrixWorld) }); }
      if (FICA_O_TUBO.has(g.id)) for (const t of g.formas) if (t.tipo === 'tubo') l.push({ nome: 'tubo', s: corpoDaForma(t) });
      r.set(g.id, l);
    }
  }
  return r;
}

export interface Par { a: string; b: string; pontos: number; /** Centro e tamanho de onde se atravessam. */ centro: P; caixa: P; corpos: Set<string>; dentroDeB: number[]; dentroDeA: number[] }
/** Pontos da casca de A dentro de B (índices em `amostras`). */
function dentroDe(A: Solido, B: Solido): number[] {
  const r: number[] = [], a = A.amostras; for (let k = 0; k < 3; k++) if (A.min[k] >= B.max[k] - RECUO || A.max[k] <= B.min[k] + RECUO) return r;
  for (let i = 0; i < a.length; i += 3) if (a[i] > B.min[0] && a[i] < B.max[0] && a[i + 1] > B.min[1] && a[i + 1] < B.max[1] && a[i + 2] > B.min[2] && a[i + 2] < B.max[2] && dentro(B, a[i], a[i + 1], a[i + 2])) r.push(i);
  return r;
}
export function cruzam(a: string, A: Corpo[], b: string, B: Corpo[]): Par | null {
  let pontos = 0; const lo: P = [Infinity, Infinity, Infinity], hi: P = [-Infinity, -Infinity, -Infinity], corpos = new Set<string>(), x1: number[] = [], x2: number[] = [];
  for (const c of A) for (const d of B) for (const [X, Y, l] of [[c.s, d.s, x1], [d.s, c.s, x2]] as const) {
    const q = dentroDe(X, Y); if (!q.length) continue; pontos += q.length; corpos.add(`${c.nome} × ${d.nome}`);
    for (const i of q) { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], X.amostras[i + k]); hi[k] = Math.max(hi[k], X.amostras[i + k]); } l.push(...X.amostras.subarray(i, i + 3)); }
  }
  return pontos > LASCAS ? { a, b, pontos, centro: lo.map((v, k) => Math.round((v + hi[k]) / 2)) as P, caixa: lo.map((v, k) => Math.round(hi[k] - v)) as P, corpos, dentroDeB: x1, dentroDeA: x2 } : null;
}
/** Todos os pares que se atravessam, em ordem alfabética dentro do par. */
export function pares(m: Map<string, Corpo[]>): Par[] {
  const ids = [...m.keys()].sort(), r: Par[] = []; for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) { const p = cruzam(a, m.get(a)!, b, m.get(b)!); if (p) r.push(p); } return r;
}

/** Distância (mm) de um ponto à casca de uma peça. */
function distancia(p: readonly number[], B: Corpo[]): number {
  let d = Infinity; const q = new THREE.Vector3(p[0], p[1], p[2]), T = new THREE.Triangle(), o = new THREE.Vector3();
  for (const { s } of B) { const { t } = s; for (let i = 0; i < t.length; i += 9) { let fora = 0; for (let k = 0; k < 3; k++) { const l = Math.min(t[i + k], t[i + 3 + k], t[i + 6 + k]), h = Math.max(t[i + k], t[i + 3 + k], t[i + 6 + k]), e = Math.max(l - p[k], p[k] - h, 0); fora += e * e; } if (fora > d * d) continue; T.a.fromArray(t, i); T.b.fromArray(t, i + 3); T.c.fromArray(t, i + 6); T.closestPointToPoint(q, o); d = Math.min(d, o.distanceTo(q)); } }
  return d;
}
/** Quanto uma peça entra na outra (mm): o maior recuo da casca de uma até a da outra, em até 150 pontos de cada lado. */
export function fundura(p: Par, m: Map<string, Corpo[]>): number {
  let f = 0; for (const [l, B] of [[p.dentroDeB, m.get(p.b)!], [p.dentroDeA, m.get(p.a)!]] as const) { const n = l.length / 3, passo = Math.max(1, Math.floor(n / 150)); for (let i = 0; i < n; i += passo) f = Math.max(f, distancia(l.slice(i * 3, i * 3 + 3), B)); } return f;
}
