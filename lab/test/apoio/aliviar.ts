// P91, lote 2: escreve as malhas de "Peças por dentro" aliviadas, um GLB por região da moto. Cada malha guarda o nome `arquivo/malha` e os eixos do arquivo de origem.
// Alívio do meshoptimizer com erro máximo em mm; posições em 16 bits, normais em 8, e os dados comprimidos (EXT_meshopt_compression).
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

interface Crua { pos: Float32Array; nor: Float32Array; ix: Uint32Array }
/** As malhas de um GLB do projeto, com as normais. */
export function cruas(arquivo: string): Map<string, Crua> {
  const b = readFileSync(new URL(`../../public/${arquivo}`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString()), bin = 28 + n, r = new Map<string, Crua>();
  const ler = (i: number) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType as 5126]!, de = b.byteOffset + bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), k = a.count * (a.type === 'VEC3' ? 3 : 1); if (v.byteStride && v.byteStride !== 12) throw new Error('intercalado'); return new T(b.buffer.slice(de, de + k * T.BYTES_PER_ELEMENT)); };
  for (const no of j.nodes) { if (no.mesh === undefined) continue; if (no.translation || no.rotation || no.scale || no.matrix || j.meshes[no.mesh].primitives.length > 1) throw new Error(`${arquivo} ${no.name}: fora do padrão`); const p = j.meshes[no.mesh].primitives[0]; r.set(no.name, { pos: ler(p.attributes.POSITION) as Float32Array, nor: ler(p.attributes.NORMAL) as Float32Array, ix: Uint32Array.from(ler(p.indices)) }); }
  return r;
}

/** Erro máximo (m): 0,4 % do tamanho da malha, entre 0,05 e 0,3 mm. */
export const erroDe = (diagonal: number) => Math.min(0.0003, Math.max(0.00005, diagonal * 0.004));
function aliviar({ pos, nor, ix }: Crua, vezes: number): { pos: Float32Array; nor: Float32Array; ix: Uint32Array } {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
  const erro = erroDe(Math.hypot(...hi.map((x, k) => x - lo[k]))) * (vezes > 1 ? 1.5 : 1);
  const [q] = MeshoptSimplifier.simplifyWithAttributes(ix, pos, 3, nor, 3, [erro / 1.2, erro / 1.2, erro / 1.2], null, 0, erro, ['ErrorAbsolute']);   // uma virada de normal pesa como um desvio de forma
  const novo = Uint32Array.from(q), [mapa, usados] = MeshoptEncoder.reorderMesh(novo, true, true), P = new Float32Array(usados * 3), N = new Float32Array(usados * 3);
  mapa.forEach((para: number, de: number) => { if (para === 0xffffffff) return; for (let k = 0; k < 3; k++) { P[para * 3 + k] = pos[de * 3 + k]; N[para * 3 + k] = nor[de * 3 + k]; } });
  return { pos: P, nor: N, ix: novo };
}

/** Um GLB com as malhas pedidas. `vezes`: quantos exemplares de cada uma a moto mostra (a que se repete é aliviada um pouco mais). */
export async function glbAliviado(pedidas: { arquivo: string; malha: string; vezes: number }[]): Promise<{ glb: Uint8Array; triangulos: number; antes: number }> {
  await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  const nodes: object[] = [], meshes: object[] = [], accessors: object[] = [], bufferViews: object[] = [], partes: Uint8Array[] = []; let fim = 0, solto = 0, triangulos = 0, antes = 0;
  const guardar = (d: Uint8Array, count: number, byteStride: number, mode: 'ATTRIBUTES' | 'TRIANGLES') => {
    const c = MeshoptEncoder.encodeGltfBuffer(d, count, byteStride, mode), folga = (4 - (c.length % 4)) % 4; partes.push(c, new Uint8Array(folga));
    bufferViews.push({ buffer: 1, byteOffset: solto, byteLength: d.length, ...(mode === 'ATTRIBUTES' ? { byteStride, target: 34962 } : { target: 34963 }), extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: fim, byteLength: c.length, byteStride, count, mode } } });
    fim += c.length + folga; solto += d.length + ((4 - (d.length % 4)) % 4); return bufferViews.length - 1;
  };
  const acc = (x: object) => accessors.push(x) - 1, lidos = new Map<string, Map<string, Crua>>();
  for (const { arquivo, malha, vezes } of pedidas) {
    if (!lidos.has(arquivo)) lidos.set(arquivo, cruas(arquivo)); const c = lidos.get(arquivo)!.get(malha); if (!c) throw new Error(`sem malha: ${arquivo} ${malha}`);
    const { pos, nor, ix } = aliviar(c, vezes), n = pos.length / 3; triangulos += (ix.length / 3) * vezes; antes += (c.ix.length / 3) * vezes;
    const lo = [0, 1, 2].map((k) => { let m = Infinity; for (let i = k; i < pos.length; i += 3) m = Math.min(m, pos[i]); return m; }), hi = [0, 1, 2].map((k) => { let m = -Infinity; for (let i = k; i < pos.length; i += 3) m = Math.max(m, pos[i]); return m; });
    const meio = lo.map((x, k) => (x + hi[k]) / 2), esc = Math.max(...hi.map((x, k) => x - lo[k])) / 2 || 1, P = new Int16Array(n * 4), N = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 4 + k] = Math.round(((pos[i * 3 + k] - meio[k]) / esc) * 32767); N[i * 4 + k] = Math.round(nor[i * 3 + k] * 127); }
    const min = [0, 1, 2].map((k) => Math.round(((lo[k] - meio[k]) / esc) * 32767)), max = [0, 1, 2].map((k) => Math.round(((hi[k] - meio[k]) / esc) * 32767)), I = n > 65535 ? ix : Uint16Array.from(ix), bytes = (a: ArrayBufferView) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    const vp = guardar(bytes(P), n, 8, 'ATTRIBUTES'), vn = guardar(bytes(N), n, 4, 'ATTRIBUTES'), vi = guardar(bytes(I), I.length, I.BYTES_PER_ELEMENT, 'TRIANGLES');
    nodes.push({ name: `${arquivo.replace(/^.*\//, '').replace(/\.glb$/, '')}/${malha}`, mesh: meshes.length, translation: meio, scale: [esc, esc, esc] });
    meshes.push({ primitives: [{ attributes: { POSITION: acc({ bufferView: vp, componentType: 5122, normalized: true, count: n, type: 'VEC3', min, max }), NORMAL: acc({ bufferView: vn, componentType: 5120, normalized: true, count: n, type: 'VEC3' }) }, indices: acc({ bufferView: vi, componentType: n > 65535 ? 5125 : 5123, count: I.length, type: 'SCALAR' }) }] });
  }
  const ext = ['EXT_meshopt_compression', 'KHR_mesh_quantization'], t0 = new TextEncoder().encode(JSON.stringify({ asset: { version: '2.0', generator: 'moto: lab/test/apoio/aliviar.ts' }, extensionsUsed: ext, extensionsRequired: ext, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors, bufferViews, buffers: [{ byteLength: fim }, { byteLength: solto, extensions: { EXT_meshopt_compression: { fallback: true } } }] }));
  const tj = new Uint8Array(Math.ceil(t0.length / 4) * 4).fill(32); tj.set(t0); const glb = new Uint8Array(28 + tj.length + fim), d = new DataView(glb.buffer);
  [0x46546c67, 2, glb.length, tj.length, 0x4e4f534a].forEach((x, i) => d.setUint32(i * 4, x, true)); glb.set(tj, 20); d.setUint32(20 + tj.length, fim, true); d.setUint32(24 + tj.length, 0x004e4942, true);
  let p = 28 + tj.length; for (const x of partes) { glb.set(x, p); p += x.length; } return { glb, triangulos, antes };
}
