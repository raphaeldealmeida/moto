#!/usr/bin/env node
// P100: comprime e abre os GLB do site (EXT_meshopt_compression, a mesma dos arquivos de pecas/moto/; quem abre no navegador é src/ui/leitor-glb.ts).
//
//   node lab/ferramentas/glb.mjs comprimir <arquivo.glb>...     comprime no lugar; o que já está comprimido não muda
//   node lab/ferramentas/glb.mjs abrir <arquivo.glb> <saida.glb>   o mesmo arquivo sem compressão, para programa que não lê o formato (Blender 4.2, Python)
//   node lab/ferramentas/glb.mjs medir <arquivo.glb>...         tamanhos, com e sem gzip, e o erro, sem gravar nada
//
// Malhas, nomes, materiais e triângulos são os mesmos; muda só a ordem dos triângulos e dos vértices na lista. O que já é inteiro (a casca: posição em 16 bits
// e normal em 8) volta bit a bit. Posição em ponto flutuante fica num passo fixo por malha (BITS) e normal também (BITS_N): o erro de cada uma sai em `medir`.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const EXT = 'EXT_meshopt_compression', TAM = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, NUM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
/** Bits de cada número em ponto flutuante. Nos arquivos de detalhado/, em 01/01/2027, deram erro máximo de 0,009 mm na posição e de 0,05 grau na normal. */
const BITS = 18, BITS_N = 12;

const ler = (b) => { if (b.readUInt32LE(0) !== 0x46546c67) throw new Error('não é GLB'); const n = b.readUInt32LE(12); return { j: JSON.parse(b.subarray(20, 20 + n).toString()), bin: b.subarray(28 + n) }; };
function escrever(j, partes) {
  const t = Buffer.from(JSON.stringify(j)), tj = Buffer.concat([t, Buffer.alloc(-t.length & 3, 32)]), corpo = Buffer.concat(partes), c = Buffer.alloc(28);
  [0x46546c67, 2, 28 + tj.length + corpo.length, tj.length, 0x4e4f534a].forEach((x, i) => c.writeUInt32LE(x, i * 4)); const d = Buffer.alloc(8); d.writeUInt32LE(corpo.length, 0); d.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([c.subarray(0, 20), tj, d, corpo]);
}
const semExt = (l) => (l ?? []).filter((x) => x !== EXT), comprimido = (j) => !!j.extensionsUsed?.includes(EXT);
/** Os dados de um acessor de um GLB aberto, sem folga entre os elementos. */
function dados({ j, bin }, i) {
  const a = j.accessors[i], v = j.bufferViews[a.bufferView], t = TAM[a.componentType] * NUM[a.type], passo = v.byteStride ?? t, de = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), r = new Uint8Array(a.count * t);
  if (a.sparse) throw new Error('acessor esparso'); for (let k = 0; k < a.count; k++) r.set(bin.subarray(de + k * passo, de + k * passo + t), k * t); return { a, t, r };
}
const floats = (r) => new Float32Array(r.buffer, r.byteOffset, r.byteLength / 4);

/** Devolve o arquivo com todas as vistas comprimidas, uma por acessor. */
export function comprimir(b) {
  const g = ler(b), { j } = g; if (comprimido(j)) return b;
  if (j.images?.length || j.animations?.length || j.skins?.length || j.buffers.length !== 1) throw new Error('só malhas: imagem, animação e esqueleto não entram aqui');
  const partes = [], bufferViews = [], accessors = [], feitos = new Map(), usados = new Set(); let fim = 0, solto = 0;
  const guardar = (d, count, byteStride, mode, filter) => {
    const c = MeshoptEncoder.encodeGltfBuffer(d, count, byteStride, mode), folga = -c.length & 3, n = count * byteStride; partes.push(c, Buffer.alloc(folga));
    bufferViews.push({ buffer: 1, byteOffset: solto, byteLength: n, ...(mode === 'ATTRIBUTES' ? { byteStride, target: 34962 } : { target: 34963 }), extensions: { [EXT]: { buffer: 0, byteOffset: fim, byteLength: c.length, byteStride, count, mode, ...(filter ? { filter } : {}) } } });
    fim += c.length + folga; solto += n + (-n & 3); return bufferViews.length - 1;
  };
  const usa = (i) => { usados.add(i); return dados(g, i); }, poe = (a) => accessors.push(a) - 1;
  // Cada malha ganha a sua ordem e os seus acessores (o Blender reparte o mesmo índice entre malhas espelhadas); malha igual em tudo entra uma vez só.
  const malha = (p) => {
    const chave = JSON.stringify([p.attributes, p.indices]); if (!feitos.has(chave)) feitos.set(chave, uma(p)); return { ...p, ...feitos.get(chave) };
  };
  const uma = (p) => {
    if ((p.mode ?? 4) !== 4 || p.indices === undefined || p.targets) throw new Error('só triângulos com índice');
    const ix = usa(p.indices), I = ix.a.componentType === 5125 ? new Uint32Array(ix.r.buffer) : Uint32Array.from(ix.a.componentType === 5123 ? new Uint16Array(ix.r.buffer) : ix.r);
    const [mapa, nv] = MeshoptEncoder.reorderMesh(I, true, true), largo = nv > 65535, attributes = {};
    for (const [nome, i] of Object.entries(p.attributes)) {
      const { a, t, r } = usa(i), s = (t + 3) & ~3, d = new Uint8Array(nv * s); mapa.forEach((para, de) => { if (para !== 0xffffffff) d.set(r.subarray(de * t, de * t + t), para * s); });
      const bits = a.componentType === 5126 ? { POSITION: BITS, NORMAL: BITS_N }[nome] : 0, novo = { ...a, bufferView: 0, count: nv }; delete novo.byteOffset;
      if (bits) { const e = MeshoptEncoder.encodeFilterExp(floats(d), nv, s, bits, 'SharedComponent'); novo.bufferView = guardar(e, nv, s, 'ATTRIBUTES', 'EXPONENTIAL'); if (nome === 'POSITION') { const f = e.slice(); decodificar(f, nv, s, MeshoptEncoder.encodeGltfBuffer(e, nv, s, 'ATTRIBUTES'), 'ATTRIBUTES', 'EXPONENTIAL'); Object.assign(novo, limites(floats(f), 3)); } }
      else novo.bufferView = guardar(d, nv, s, 'ATTRIBUTES');
      attributes[nome] = poe(novo);
    }
    return { attributes, indices: poe({ bufferView: guardar(new Uint8Array((largo ? I : Uint16Array.from(I)).buffer), I.length, largo ? 4 : 2, 'TRIANGLES'), componentType: largo ? 5125 : 5123, count: I.length, type: 'SCALAR' }) };
  };
  const meshes = j.meshes.map((m) => ({ ...m, primitives: m.primitives.map(malha) }));
  if (usados.size !== j.accessors.length) throw new Error('acessor fora das malhas');
  const novo = { ...j, meshes, accessors, bufferViews, extensionsUsed: [...semExt(j.extensionsUsed), EXT], extensionsRequired: [...semExt(j.extensionsRequired), EXT], buffers: [{ byteLength: fim }, { byteLength: solto, extensions: { [EXT]: { fallback: true } } }] };
  return escrever(novo, partes);
}
const limites = (f, n) => { const min = Array(n).fill(Infinity), max = Array(n).fill(-Infinity); for (let i = 0; i < f.length; i++) { min[i % n] = Math.min(min[i % n], f[i]); max[i % n] = Math.max(max[i % n], f[i]); } return { min, max }; };
const decodificar = (saida, count, passo, c, mode, filter) => MeshoptDecoder.decodeGltfBuffer(saida, count, passo, c, mode, filter);

/** O contrário: um GLB comum, com um bloco só, que qualquer programa lê. O que não está comprimido volta como veio. */
export function abrir(b) {
  const { j, bin } = ler(b); if (!comprimido(j)) return b;
  const partes = []; let fim = 0;
  const bufferViews = j.bufferViews.map(({ extensions, ...v }) => {
    const c = extensions?.[EXT], d = new Uint8Array((v.byteLength + 3) & ~3); if (c) decodificar(d.subarray(0, v.byteLength), c.count, c.byteStride, bin.subarray(c.byteOffset ?? 0, (c.byteOffset ?? 0) + c.byteLength), c.mode, c.filter); else d.set(bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength));
    const r = { ...v, buffer: 0, byteOffset: fim }; fim += d.length; partes.push(d);
    const a = j.accessors.filter((x) => j.bufferViews[x.bufferView].byteOffset === v.byteOffset && j.bufferViews[x.bufferView] === j.bufferViews[partes.length - 1]); if (r.byteStride && a.every((x) => TAM[x.componentType] * NUM[x.type] === r.byteStride)) delete r.byteStride;   // sem folga entre os elementos, como o Blender grava
    return r;
  });
  const novo = { ...j, bufferViews, buffers: [{ byteLength: fim }] }; for (const k of ['extensionsUsed', 'extensionsRequired']) { const l = semExt(j[k]); if (l.length) novo[k] = l; else delete novo[k]; }
  return escrever(novo, partes);
}

/** Triângulos de um GLB, um texto por triângulo, começando sempre pelo mesmo canto: dois arquivos iguais dão a mesma lista, em qualquer ordem. */
function triangulos(g, p) {
  const P = dados(g, p.attributes.POSITION), N = dados(g, p.attributes.NORMAL), ix = dados(g, p.indices), I = ix.t === 4 ? new Uint32Array(ix.r.buffer) : new Uint16Array(ix.r.buffer), h = (x, i) => Buffer.from(x.r.buffer, i * x.t, x.t).toString('latin1'), r = new Map();
  for (let i = 0; i < I.length; i += 3) { const c = [0, 1, 2].map((k) => h(P, I[i + k]) + h(N, I[i + k])), t = [c[0] + c[1] + c[2], c[1] + c[2] + c[0], c[2] + c[0] + c[1]].sort()[0]; r.set(t, (r.get(t) ?? 0) + 1); } return r;
}
/** Compara dois GLB malha a malha. Devolve o número de triângulos, se são os mesmos bit a bit e, quando não são, o maior erro de posição (mm) e de normal (graus). */
export function comparar(antes, depois) {
  const A = ler(abrir(antes)), B = ler(abrir(depois)), pa = A.j.meshes.flatMap((m) => m.primitives), pb = B.j.meshes.flatMap((m) => m.primitives), nomes = ({ j }) => JSON.stringify([j.nodes, j.scenes, j.materials, j.asset, j.meshes.map((m) => [m.name, m.primitives.map((p) => [p.material, j.accessors[p.indices].count])])]);
  let mm = 0, graus = 0, tri = 0, iguais = nomes(A) === nomes(B), mesmosNomes = iguais;
  pa.forEach((p, k) => {
    const q = pb[k]; tri += A.j.accessors[p.indices].count / 3; if (A.j.accessors[p.attributes.POSITION].componentType !== 5126) { const a = triangulos(A, p), b = triangulos(B, q); if (a.size !== b.size || [...a].some(([t, n]) => b.get(t) !== n)) iguais = false; return; }
    // Em ponto flutuante: refaz a ordem nova a partir do arquivo de antes e mede canto a canto.
    iguais = false; const ix = dados(A, p.indices), I = Uint32Array.from(ix.t === 4 ? new Uint32Array(ix.r.buffer) : new Uint16Array(ix.r.buffer)), [mapa] = MeshoptEncoder.reorderMesh(I, true, true);
    const [P, N] = ['POSITION', 'NORMAL'].map((n) => [floats(dados(A, p.attributes[n]).r), floats(dados(B, q.attributes[n]).r)]);
    mapa.forEach((para, de) => { if (para === 0xffffffff) return; const d = (x, i) => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]], u = d(P[0], de), v = d(P[1], para), n = d(N[0], de), m = d(N[1], para); mm = Math.max(mm, 1000 * Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2])); const x = Math.hypot(n[1] * m[2] - n[2] * m[1], n[2] * m[0] - n[0] * m[2], n[0] * m[1] - n[1] * m[0]), y = n[0] * m[0] + n[1] * m[1] + n[2] * m[2]; if (x || y) graus = Math.max(graus, (Math.atan2(x, y) * 180) / Math.PI); });
    const J = ((x) => (x.t === 4 ? new Uint32Array(x.r.buffer) : new Uint16Array(x.r.buffer)))(dados(B, q.indices)); for (let i = 0; i < I.length; i += 3) { const a = [I[i], I[i + 1], I[i + 2]], b = [J[i], J[i + 1], J[i + 2]]; if (![0, 1, 2].some((m) => a.every((x, k) => b[(m + k) % 3] === x))) mesmosNomes = false; }
  });
  return { tri, iguais, mesmosNomes, mm, graus };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [fazer, ...arqs] = process.argv.slice(2), mb = (n) => (n / 1e6).toFixed(2).replace('.', ','), gz = (b) => gzipSync(b, { level: 6 }).length;
  if (fazer === 'abrir' && arqs.length === 2) writeFileSync(arqs[1], abrir(readFileSync(arqs[0])));
  else if ((fazer === 'comprimir' || fazer === 'medir') && arqs.length) {
    const t = [0, 0, 0, 0];
    for (const a of arqs) {
      const antes = readFileSync(a), depois = comprimir(antes); if (depois === antes) { console.log(`${basename(a)}: já comprimido`); continue; }
      const c = comparar(antes, depois); if (!c.iguais && !(c.mesmosNomes && c.mm > 0)) throw new Error(`${a}: a conferência não bateu; nada foi gravado`);   // confere antes de gravar
      if (fazer === 'comprimir') writeFileSync(a, depois); const m = [antes.length, depois.length, gz(antes), gz(depois)]; m.forEach((x, i) => { t[i] += x; });
      console.log(`${basename(a)}: ${mb(m[0])} -> ${mb(m[1])} MB (na rede, com gzip: ${mb(m[2])} -> ${mb(m[3])}), ${c.tri} triângulos, ${c.iguais ? 'iguais bit a bit' : `erro máximo ${c.mm.toFixed(5)} mm e ${c.graus.toFixed(3)} graus`}`);
    }
    if (arqs.length > 1) console.log(`total: ${mb(t[0])} -> ${mb(t[1])} MB (na rede: ${mb(t[2])} -> ${mb(t[3])})`);
  } else { console.error('uso: glb.mjs comprimir|medir <arquivo.glb>...   ou   glb.mjs abrir <arquivo.glb> <saida.glb>'); process.exit(2); }
}
