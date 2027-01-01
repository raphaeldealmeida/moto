// P91, lote 2: as malhas detalhadas de "Peças por dentro" (#MOTO). Chegam aliviadas, um arquivo por região da moto (test/moto-por-dentro.test.ts os escreve), e cada peça
// vira uma malha só, já no lugar dela, com a cor em cada vértice: assim são tantos desenhos por quadro quantas peças, e não quantas malhas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Geometria } from '../pecas/freio-d';
import { FICA_O_TUBO, fontesDeDentro, nomeDoArquivo, regiaoDe, REGIOES_DENTRO } from '../pecas/por-dentro';
import { NA_MOTO } from '../pecas/simples-da-malha';
import { montarSoltas, sistemaDe, type Sistema } from './pecas-soltas';
import { malha } from './tres';

const B = new THREE.Color(), hsl = { h: 0, s: 0, l: 0 };
/** A cor da malha em #MOTO. Nas páginas quase tudo é metal cinza; aqui dezenas de peças se encostam, e cada uma puxa para a cor com que já aparecia, que é só dela. O que tem cor própria na página muda pouco; as peças que já apareciam com a malha (NA_MOTO) ficam com a cor de lá. */
export function corNaMoto(daPagina: THREE.Color, daPeca: string, em = new THREE.Color()): THREE.Color {
  daPagina.getHSL(hsl, THREE.SRGBColorSpace); const t = hsl.s > 0.3 && hsl.l > 0.2 ? 0.25 : 0.62; return em.copy(daPagina).convertLinearToSRGB().lerp(B.set(daPeca).convertLinearToSRGB(), t).convertSRGBToLinear();
}

/** Junta as malhas de um grupo numa só, no referencial da cena. Posições em 32 bits, cores (lineares) em 16, normais em 8. */
export function fundir(partes: { geo: THREE.BufferGeometry; m: THREE.Matrix4; cor: THREE.Color }[]): THREE.BufferGeometry {
  let nv = 0, ni = 0; for (const { geo } of partes) { nv += geo.getAttribute('position').count; ni += geo.index ? geo.index.count : geo.getAttribute('position').count; }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint16Array(nv * 4).fill(65535), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let a = 0, b = 0;
  for (const { geo, m, cor } of partes) {
    const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), ix = geo.index, q = ix ? ix.count : p.count, avesso = m.determinant() < 0; nm.getNormalMatrix(m); const c = [cor.r, cor.g, cor.b].map((x) => Math.round(x * 65535));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m); P[(a + i) * 3] = v.x; P[(a + i) * 3 + 1] = v.y; P[(a + i) * 3 + 2] = v.z;
      v.fromBufferAttribute(n, i).applyNormalMatrix(nm); N[(a + i) * 4] = v.x * 127; N[(a + i) * 4 + 1] = v.y * 127; N[(a + i) * 4 + 2] = v.z * 127; for (let k = 0; k < 3; k++) C[(a + i) * 4 + k] = c[k];
    }
    for (let i = 0; i < q; i += 3) for (let k = 0; k < 3; k++) { const j = i + (avesso ? 2 - k : k); I[b + i + k] = a + (ix ? ix.getX(j) : j); }
    a += p.count; b += q;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}

/** O sistema de cada arquivo, aberto uma vez só: várias peças vêm do mesmo. */
const abertos = new Map<string, Promise<Sistema>>(), sistema = (arquivo: string) => { let s = abertos.get(arquivo); if (!s) abertos.set(arquivo, s = sistemaDe(arquivo)); return s; };

/** A malha de uma peça, no lugar dela na moto, com o que a página do sistema ainda desenha por fora do arquivo (cabo do sensor, mangueira do reservatório). */
export async function pecaDeDentro(g: Geometria, doArquivo: Map<string, THREE.BufferGeometry>): Promise<{ geo: THREE.BufferGeometry; doisLados: boolean }> {
  const f = fontesDeDentro().get(g.id)!, grupo = montarSoltas(await sistema(f.arquivo), f.partes, doArquivo, true), partes: Parameters<typeof fundir>[0] = []; let doisLados = false; grupo.updateMatrixWorld(true);
  for (const o of grupo.children as THREE.Mesh[]) { const mat = o.material as THREE.MeshStandardMaterial, no = o.geometry.userData.no as THREE.Matrix4 | undefined; doisLados ||= mat.side === THREE.DoubleSide; partes.push({ geo: o.geometry, m: no ? o.matrixWorld.clone().multiply(no) : o.matrixWorld, cor: g.id in NA_MOTO ? mat.color : corNaMoto(mat.color, g.cor) }); }
  if (FICA_O_TUBO.has(g.id)) for (const t of g.formas) if (t.tipo === 'tubo') { const m = malha(t, new THREE.MeshBasicMaterial()); m.updateMatrix(); partes.push({ geo: m.geometry, m: m.matrix, cor: new THREE.Color(0x24272c) }); }
  return { geo: fundir(partes), doisLados };
}

/** Um GLB de região, aberto: as malhas por arquivo de origem. O nó guarda a escala e o centro com que a malha foi escrita em 16 bits. */
export function porArquivo(cena: THREE.Object3D): Map<string, Map<string, THREE.BufferGeometry>> {
  const r = new Map<string, Map<string, THREE.BufferGeometry>>(); cena.updateMatrixWorld(true);
  cena.traverse((o) => { if (!(o instanceof THREE.Mesh)) return; const [arq, nome] = (o.userData.name as string ?? o.name).split('/'); const g = o.geometry as THREE.BufferGeometry; g.userData.no = o.matrixWorld.clone(); if (!r.has(arq)) r.set(arq, new Map()); r.get(arq)!.set(nome, g); }); return r;
}

/** Busca as regiões ao mesmo tempo e entrega as peças uma a uma, devolvendo a vez ao navegador entre elas para a tela não travar. `primeiro`: a peça em destaque. */
export async function carregarPorDentro(pecas: Geometria[], chegou: (id: string, x: { geo: THREE.BufferGeometry; doisLados: boolean }) => void, segue: () => boolean, primeiro?: string) {
  const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js'), abre = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), F = fontesDeDentro(), dela = primeiro && F.get(primeiro) ? regiaoDe(F.get(primeiro)!.arquivo) : '';
  const ordem = REGIOES_DENTRO.map(([r]) => r).sort((a, b) => Number(b === dela) - Number(a === dela)), vez = () => new Promise<void>((r) => { setTimeout(r); });
  const chegam = ordem.map((r) => { const p = abre.loadAsync(`${import.meta.env.BASE_URL}pecas/moto/${r}.glb`); p.catch(() => { /* tratado na vez dela */ }); return p; }); let t = performance.now();
  for (const [i, r] of ordem.entries()) {
    try {
      const malhas = porArquivo((await chegam[i]).scene); await vez(); t = performance.now();
      for (const g of pecas.filter((x) => { const f = F.get(x.id); return f && regiaoDe(f.arquivo) === r; }).sort((a, b) => Number(b.id === primeiro) - Number(a.id === primeiro))) {
        if (!segue()) return; chegou(g.id, await pecaDeDentro(g, malhas.get(nomeDoArquivo(F.get(g.id)!.arquivo)) ?? new Map())); if (performance.now() - t > 8) { await vez(); t = performance.now(); }
      }
    } catch (e) { console.warn(`As formas detalhadas da região "${r}" não abriram; ficam as simples:`, e); }
  }
}
