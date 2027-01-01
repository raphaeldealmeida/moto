// P91, lote 2: escreve as malhas de "Peças por dentro" aliviadas, um GLB por região da moto. Cada malha guarda o nome `arquivo/malha` e os eixos do arquivo de origem.
// Alívio do meshoptimizer com erro máximo em mm; posições em 16 bits, normais em 8, e os dados comprimidos (EXT_meshopt_compression).
import { bytesDoGlb } from './ler-glb';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

interface Crua { pos: Float32Array; nor: Float32Array; ix: Uint32Array }
/** As malhas de um GLB do projeto, com as normais. */
export function cruas(arquivo: string): Map<string, Crua> {
  const b = bytesDoGlb(new URL(`../../public/${arquivo}`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString()), bin = 28 + n, r = new Map<string, Crua>();
  const ler = (i: number) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType as 5126]!, de = b.byteOffset + bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0), k = a.count * (a.type === 'VEC3' ? 3 : 1); if (v.byteStride && v.byteStride !== 12) throw new Error('intercalado'); return new T(b.buffer.slice(de, de + k * T.BYTES_PER_ELEMENT)); };
  for (const no of j.nodes) { if (no.mesh === undefined) continue; if (no.translation || no.rotation || no.scale || no.matrix || j.meshes[no.mesh].primitives.length > 1) throw new Error(`${arquivo} ${no.name}: fora do padrão`); const p = j.meshes[no.mesh].primitives[0]; r.set(no.name, { pos: ler(p.attributes.POSITION) as Float32Array, nor: ler(p.attributes.NORMAL) as Float32Array, ix: Uint32Array.from(ler(p.indices)) }); }
  return r;
}

/** Erro máximo (m): 0,4 % do tamanho da malha, entre 0,05 e 0,3 mm. */
export const erroDe = (diagonal: number) => Math.min(0.0003, Math.max(0.00005, diagonal * 0.004));
/** O peso da direção da luz no alívio. O meshoptimizer o conta sobre a malha levada ao tamanho 1, e não em metros: um valor de milésimos não faz nada. */
const PESO_DA_NORMAL = 0.015;
/** Malhas em que o alívio vai mais longe, e quantas vezes: as da direção (P126) ficam quase todas escondidas dentro do tubo do quadro ou entre o tanque e o painel, e as mesas vêm de uma rede fina.
 *  Os aros e a caixa do filtro cedem um pouco (até 0,45 mm de desvio) para as peças da direção caberem no limite da tela.
 *  O quadro (P128) fica quase todo atrás do tanque e da carenagem, e as vigas trazem a face de dentro, que não se vê: o dobro.
 *  Para o quadro caber, afrouxou também o que já ficava escondido: a caixa de ar entre as vigas e o núcleo do alternador (P128).
 *  Soldas e flange do tanque e a mola da borboleta são miúdos e escondidos: o triplo de um erro de décimos de milímetro. */
const FROUXAS: [RegExp, number][] = [[/^quadro\//, 2], [/^inj-caixa\/tubo_ligacao$/, 2], [/^inj-caixa\/(duto|elemento_quadro)$/, 2], [/^elet-alternador\/nucleo_estator$/, 1.5], [/^direcao-.*\/(esferas|gaiola|allen)/, 5], [/^direcao-.*\/(pista|retentor|capa|coluna|porca|parafuso)/, 1.5], [/^direcao-/, 3], [/\/(aro|aro_d)$/, 1.5], [/^inj-caixa\/(caixa_baixo|tampa)$/, 1.5], [/^tanque-interno\/(soldas|flange_solda)$|^inj-corpo\/mola_borboleta$/, 3],
   // P135: o câmbio mora inteiro atrás da embreagem e das tampas
   [/^cambio-(troca|seletor)\/(?!pedal|borracha|pino_pedal|tirante|braco_externo)/, 2]];
/** Malhas escondidas em que o alívio pode juntar pontos de um lado e do outro de uma quina: sem isto ele para cedo. A luz é refeita depois, como nas outras (P128). */
const SOLTAS = /^inj-caixa\/(tubo_ligacao|caixa_baixo|tampa|duto)$|^elet-alternador\/nucleo_estator$|^quadro\//;
export const frouxo = (nome: string) => FROUXAS.find(([re]) => re.test(nome))?.[1] ?? 1;
/** Até que ângulo entre duas faces vizinhas a superfície é lisa; daí para cima é quina. */
const QUINA = Math.cos((38 * Math.PI) / 180);
/** As normais da malha já aliviada, refeitas. As da origem valiam para os chanfros finos que o alívio tira: nos triângulos grandes que sobram, uma face plana ficava com a luz torta, como se estivesse amassada.
 *  Cada canto soma as faces em volta do mesmo ponto que fazem menos que a quina com a dele, pelo peso da área e do ângulo. */
export function sombrear(pos: Float32Array, q: Uint32Array): Crua {
  const pontos = new Map<string, number>(), de: number[] = [], id = Array.from(q, (v) => { const k = `${pos[v * 3]},${pos[v * 3 + 1]},${pos[v * 3 + 2]}`; let n = pontos.get(k); if (n === undefined) { pontos.set(k, n = de.length); de.push(v); } return n; });
  const nf = q.length / 3, F = new Float64Array(nf * 3), peso = new Float64Array(q.length), em: number[][] = de.map(() => []), p = (i: number, k: number) => pos[de[id[i]] * 3 + k];
  for (let f = 0; f < nf; f++) {
    const e = [0, 1, 2].map((a) => [0, 1, 2].map((k) => p(f * 3 + ((a + 1) % 3), k) - p(f * 3 + a, k))), n = [0, 1, 2].map((k) => e[0][(k + 1) % 3] * e[1][(k + 2) % 3] - e[0][(k + 2) % 3] * e[1][(k + 1) % 3]), dobro = Math.hypot(...n), L = e.map((x) => Math.hypot(...x)); if (!dobro) continue;
    for (let k = 0; k < 3; k++) { F[f * 3 + k] = n[k] / dobro; const a = (k + 2) % 3; peso[f * 3 + k] = dobro * Math.acos(Math.max(-1, Math.min(1, -(e[k][0] * e[a][0] + e[k][1] * e[a][1] + e[k][2] * e[a][2]) / (L[k] * L[a])))); em[id[f * 3 + k]].push(f * 3 + k); }
  }
  const P: number[] = [], N: number[] = [], novos = new Map<string, number>(), ix: number[] = [];
  for (let f = 0; f < nf; f++) {
    if (!F[f * 3] && !F[f * 3 + 1] && !F[f * 3 + 2]) continue;   // triângulo sem área
    for (let k = 0; k < 3; k++) {
      const i = id[f * 3 + k], s = [0, 0, 0]; for (const c of em[i]) { const g = (c - (c % 3)) / 3; if (F[g * 3] * F[f * 3] + F[g * 3 + 1] * F[f * 3 + 1] + F[g * 3 + 2] * F[f * 3 + 2] >= QUINA) for (let x = 0; x < 3; x++) s[x] += F[g * 3 + x] * peso[c]; }
      const l = Math.hypot(...s), n = s.map((x) => x / l), chave = `${i},${n.map((x) => Math.round(x * 127))}`; let v = novos.get(chave); if (v === undefined) { novos.set(chave, v = P.length / 3); for (let x = 0; x < 3; x++) { P.push(pos[de[i] * 3 + x]); N.push(n[x]); } } ix.push(v);
    }
  }
  return { pos: Float32Array.from(P), nor: Float32Array.from(N), ix: Uint32Array.from(ix) };
}
export function aliviar({ pos, nor, ix }: Crua, vezes: number, f = 1, solta = false): { pos: Float32Array; nor: Float32Array; ix: Uint32Array } {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], pos[i]); hi[i % 3] = Math.max(hi[i % 3], pos[i]); }
  const erro = erroDe(Math.hypot(...hi.map((x, k) => x - lo[k]))) * (vezes > 1 ? 1.5 : 1) * f, peso = PESO_DA_NORMAL / f;
  const [q] = MeshoptSimplifier.simplifyWithAttributes(ix, pos, 3, nor, 3, [peso, peso, peso], null, 0, erro, solta ? ['ErrorAbsolute', 'Permissive'] : ['ErrorAbsolute']);
  const c = sombrear(pos, q), [mapa, usados] = MeshoptEncoder.reorderMesh(c.ix, true, true), P = new Float32Array(usados * 3), N = new Float32Array(usados * 3);
  mapa.forEach((para: number, de: number) => { if (para === 0xffffffff) return; for (let k = 0; k < 3; k++) { P[para * 3 + k] = c.pos[de * 3 + k]; N[para * 3 + k] = c.nor[de * 3 + k]; } });
  return { pos: P, nor: N, ix: c.ix };
}

const nomeCurto = (arquivo: string) => arquivo.replace(/^.*\//, '').replace(/\.glb$/, '');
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
    const { pos, nor, ix } = aliviar(c, vezes, frouxo(`${nomeCurto(arquivo)}/${malha}`), SOLTAS.test(`${nomeCurto(arquivo)}/${malha}`)), n = pos.length / 3; triangulos += (ix.length / 3) * vezes; antes += (c.ix.length / 3) * vezes;
    const lo = [0, 1, 2].map((k) => { let m = Infinity; for (let i = k; i < pos.length; i += 3) m = Math.min(m, pos[i]); return m; }), hi = [0, 1, 2].map((k) => { let m = -Infinity; for (let i = k; i < pos.length; i += 3) m = Math.max(m, pos[i]); return m; });
    const meio = lo.map((x, k) => (x + hi[k]) / 2), esc = Math.max(...hi.map((x, k) => x - lo[k])) / 2 || 1, P = new Int16Array(n * 4), N = new Int8Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[i * 4 + k] = Math.round(((pos[i * 3 + k] - meio[k]) / esc) * 32767); N[i * 4 + k] = Math.round(nor[i * 3 + k] * 127); }
    const min = [0, 1, 2].map((k) => Math.round(((lo[k] - meio[k]) / esc) * 32767)), max = [0, 1, 2].map((k) => Math.round(((hi[k] - meio[k]) / esc) * 32767)), I = n > 65535 ? ix : Uint16Array.from(ix), bytes = (a: ArrayBufferView) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    const vp = guardar(bytes(P), n, 8, 'ATTRIBUTES'), vn = guardar(bytes(N), n, 4, 'ATTRIBUTES'), vi = guardar(bytes(I), I.length, I.BYTES_PER_ELEMENT, 'TRIANGLES');
    nodes.push({ name: `${nomeCurto(arquivo)}/${malha}`, mesh: meshes.length, translation: meio, scale: [esc, esc, esc] });
    meshes.push({ primitives: [{ attributes: { POSITION: acc({ bufferView: vp, componentType: 5122, normalized: true, count: n, type: 'VEC3', min, max }), NORMAL: acc({ bufferView: vn, componentType: 5120, normalized: true, count: n, type: 'VEC3' }) }, indices: acc({ bufferView: vi, componentType: n > 65535 ? 5125 : 5123, count: I.length, type: 'SCALAR' }) }] });
  }
  const ext = ['EXT_meshopt_compression', 'KHR_mesh_quantization'], t0 = new TextEncoder().encode(JSON.stringify({ asset: { version: '2.0', generator: 'moto: lab/test/apoio/aliviar.ts' }, extensionsUsed: ext, extensionsRequired: ext, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors, bufferViews, buffers: [{ byteLength: fim }, { byteLength: solto, extensions: { EXT_meshopt_compression: { fallback: true } } }] }));
  const tj = new Uint8Array(Math.ceil(t0.length / 4) * 4).fill(32); tj.set(t0); const glb = new Uint8Array(28 + tj.length + fim), d = new DataView(glb.buffer);
  [0x46546c67, 2, glb.length, tj.length, 0x4e4f534a].forEach((x, i) => d.setUint32(i * 4, x, true)); glb.set(tj, 20); d.setUint32(20 + tj.length, fim, true); d.setUint32(24 + tj.length, 0x004e4942, true);
  let p = 28 + tj.length; for (const x of partes) { glb.set(x, p); p += x.length; } return { glb, triangulos, antes };
}
