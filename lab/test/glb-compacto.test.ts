// P100 · Arquivo publicado sem compressão é erro: o passo é `node lab/ferramentas/glb.mjs comprimir`, que ref/casca_fantasma.py já chama ao gravar a casca.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readdirSync, readFileSync } from 'node:fs';
import { GLTFLoader as DoThree } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { abrir, comparar, comprimir } from '../ferramentas/glb.mjs';
import { GLTFLoader } from '../src/ui/leitor-glb';
import { bytesDoGlb } from './apoio/ler-glb';

const PECAS = new URL('../public/pecas/', import.meta.url), CASCA = new URL('terceiros/ns200-ug2.glb', PECAS);
const json = (b: { readUInt32LE: (i: number) => number; subarray: (a: number, b: number) => Uint8Array }) => JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + b.readUInt32LE(12))));
/** Comprimido de verdade: a extensão é exigida e todas as vistas passam por ela. */
const fechado = (b: Parameters<typeof json>[0]) => { const j = json(b); return !!j.extensionsRequired?.includes('EXT_meshopt_compression') && j.bufferViews.every((v: { extensions?: object }) => v.extensions && 'EXT_meshopt_compression' in v.extensions); };
const glbs = (pasta: string) => (readdirSync(new URL(pasta, PECAS)) as string[]).filter((x) => x.endsWith('.glb'));

describe('GLB comprimidos (P100)', () => {
  it('a casca da moto inteira está comprimida e cabe no limite de 9,5 MB', () => {
    const b = readFileSync(CASCA); expect(fechado(b), 'casca sem compressão: node lab/ferramentas/glb.mjs comprimir lab/public/pecas/terceiros/ns200-ug2.glb').toBe(true); expect(b.length).toBeLessThan(9.5e6);
  });
  it('as peças por dentro também', () => { expect(glbs('moto/').filter((x) => !fechado(readFileSync(new URL(`moto/${x}`, PECAS))))).toEqual([]); });
  it('em detalhado/, ou todos estão comprimidos ou nenhum: um arquivo regravado não volta sem o passo', () => {
    const l = glbs('detalhado/'), sem = l.filter((x) => !fechado(readFileSync(new URL(`detalhado/${x}`, PECAS)))); if (sem.length < l.length) expect(sem, 'rode: node lab/ferramentas/glb.mjs comprimir lab/public/pecas/detalhado/*.glb').toEqual([]);
  });
  it('comprimir e abrir devolvem os mesmos triângulos, bit a bit, e a conferência acusa um vértice mexido', () => {
    const aberta = bytesDoGlb(CASCA), c = comparar(aberta, comprimir(aberta)); expect(c.iguais).toBe(true); expect(c.tri).toBeGreaterThan(5e5); expect(abrir(aberta)).toBe(aberta); const b = readFileSync(CASCA); expect(comprimir(b)).toBe(b);
    const boa = bytesDoGlb(new URL('moto/eletrica.glb', PECAS)), outra = Uint8Array.prototype.slice.call(boa); expect(comparar(boa, outra).iguais).toBe(true); outra[28 + boa.readUInt32LE(12)] ^= 4; expect(comparar(boa, outra).iguais).toBe(false);
  }, 60_000);
  it('peça em ponto flutuante: mesmas malhas, posição exata e normal com menos de 0,01 grau de erro', () => {
    for (const a of ['arref-mangueiras', 'roda-d', 'valv-comando']) { const b = bytesDoGlb(new URL(`detalhado/${a}.glb`, PECAS)), c = comparar(b, comprimir(b)); expect(c.mesmosNomes, a).toBe(true); expect(c.mm, a).toBe(0); expect(c.graus, a).toBeLessThan(0.01); }
  });
  it('o leitor das páginas abre o comprimido igual ao aberto; o do Three.js, sozinho, não', async () => {
    const buf = (b: Uint8Array) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer, le = async (b: Uint8Array) => { const r: [string, number, number, number][] = []; (await new GLTFLoader().parseAsync(buf(b), '')).scene.traverse((o) => { if (o instanceof THREE.Mesh) { const g = o.geometry as THREE.BufferGeometry, p = g.getAttribute('position'); g.computeBoundingBox(); r.push([(o.material as THREE.Material).name, g.index!.count, p.count, g.boundingBox!.max.length()]); } }); return r; };
    const b = readFileSync(CASCA), a = await le(b); expect(a.length).toBe(json(b).meshes[0].primitives.length); expect(a).toEqual(await le(abrir(b))); await expect(new DoThree().parseAsync(buf(b), '')).rejects.toThrow(/setMeshoptDecoder/);
  });
  it('nenhuma página importa o leitor direto do Three.js', () => {
    const src = new URL('../src/', import.meta.url), l = (readdirSync(src, { recursive: true }) as string[]).filter((x) => x.endsWith('.ts') && !x.endsWith('leitor-glb.ts') && readFileSync(new URL(x, src), 'utf8').includes('loaders/GLTFLoader')); expect(l, "troque por: import { GLTFLoader } from '<...>/ui/leitor-glb'").toEqual([]);
  });
});
