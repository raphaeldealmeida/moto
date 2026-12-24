// P36: a embreagem em 3D. Pilha contra a altura publicada, nada atravessa nada em nenhuma posição da manete, e a lógica da manete.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { afastamento, AMPLIA, aperto, deslocar, geometriaEmbreagem, LADO, passoCubo, PECAS_EMBREAGEM, refEmbreagem } from '../src/pecas/embreagem';
import type { Forma } from '../src/pecas/freio-d';
import { refTrem } from '../src/pecas/trem-forca';

const r = refTrem(), g = geometriaEmbreagem(r), e = refEmbreagem(), lc = r.ladoCorrente;
const I = r.eixoEntrada;
const NA = 720, NR = 280, DR = 0.00025;            // malha polar: 0,5° × 0,25 mm

const noPoligono = (c: [number, number][], x: number, z: number) => {
  let d = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > z) !== (c[j][1] > z) && x < ((c[j][0] - c[i][0]) * (z - c[i][1])) / (c[j][1] - c[i][1]) + c[i][0]) d = !d;
  return d;
};
interface Solido { id: string; k: number; s0: number; s1: number; mapa: Uint8Array; raios: Uint8Array }
function solido(id: string, k: number, f: Forma): Solido {
  let s0: number, s1: number, dentro: (x: number, z: number) => boolean;
  if (f.tipo === 'prisma') {
    const a = -lc * f.y0, b = -lc * f.y1; s0 = Math.min(a, b); s1 = Math.max(a, b);
    dentro = (x, z) => noPoligono(f.contorno, x, z) && !(f.furos ?? []).some((h) => noPoligono(h, x, z));
  } else if (f.tipo === 'engrenagem') {
    s0 = -f.largura / 2; s1 = f.largura / 2; dentro = (x, z) => { const q = Math.hypot(x, z); return q > f.furo! && q < f.raio * (1 + 2 / f.dentes); };
  } else if (f.tipo === 'tubo') {                   // mola: a coroa que ela ocupa em volta da coluna
    const ss = f.pontos.map((p) => -lc * (p[1] - r.yPrimaria)); s0 = Math.min(...ss) - f.raio; s1 = Math.max(...ss) + f.raio;
    const n = f.pontos.length, cx = f.pontos.slice(0, n - 1).reduce((a, p) => a + p[0] - I[0], 0) / (n - 1), cz = f.pontos.slice(0, n - 1).reduce((a, p) => a + p[2] - I[2], 0) / (n - 1);
    const rm = Math.hypot(f.pontos[0][0] - I[0] - cx, f.pontos[0][2] - I[2] - cz);
    dentro = (x, z) => Math.abs(Math.hypot(x - cx, z - cz) - rm) < f.raio;
  } else throw new Error(`forma sem conferência: ${f.tipo}`);
  const mapa = new Uint8Array(NA * NR), raios = new Uint8Array(NR);
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) {
    const q = (i + 0.5) * DR, a = ((j + 0.5) * 2 * Math.PI) / NA;
    if (dentro(q * Math.cos(a), q * Math.sin(a))) { mapa[i * NA + j] = 1; raios[i] = 1; }
  }
  return { id, k, s0, s1, mapa, raios };
}
const solidos = g.flatMap((x) => x.formas.map((f, k) => solido(x.id, k, f)));

function colisoes(afast: number, ex: number): string[] {
  const out: string[] = [], tol = 2e-5;
  const pos = solidos.map((s) => { const d = deslocar(s.id, s.k, afast, ex, e.nF); return [s.s0 + d, s.id === 'u17.10' && ex === 0 ? s.s1 - afast : s.s1 + d]; });
  for (let a = 0; a < solidos.length; a++) for (let b = a + 1; b < solidos.length; b++) {
    const A = solidos[a], B = solidos[b];
    if (A.id === B.id || Math.min(pos[a][1], pos[b][1]) - Math.max(pos[a][0], pos[b][0]) < tol) continue;
    // Mesmo lado: giram juntos, comparo ponto a ponto. Lados diferentes: um gira contra o outro, então nem o raio pode coincidir;
    // a exceção são as abas dos discos nas fendas da cesta, que são do mesmo lado.
    const juntos = LADO[A.id] === LADO[B.id];
    let n = 0;
    if (juntos) for (let i = 0; i < A.mapa.length; i++) n += A.mapa[i] & B.mapa[i];
    else for (let i = 0; i < NR; i++) n += A.raios[i] & B.raios[i];
    if (n) out.push(`${A.id}[${A.k}] × ${B.id}[${B.k}]: ${n}`);
  }
  return out;
}

/** Pontos (x, z, s) do GLB em ISO: vértices, meios das arestas e centros dos triângulos. glTF (x, y, z) = ISO (x, −z, y); s = −y. */
function pontosDoGlb(nome: string): [number, number, number][] {
  const b = readFileSync(new URL(`../public/pecas/detalhado/embreagem-${nome}.glb`, import.meta.url)), nj = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + nj).toString()), bin = 20 + nj + 8, pr = j.meshes[0].primitives[0];
  const inicio = (a: { bufferView: number; byteOffset?: number }) => bin + (j.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0);
  const ap = j.accessors[pr.attributes.POSITION], ai = j.accessors[pr.indices], ip = inicio(ap), ii = inicio(ai), tam = ai.componentType === 5125 ? 4 : 2;
  const v = (i: number) => [0, 4, 8].map((o) => b.readFloatLE(ip + i * 12 + o));
  const out: [number, number, number][] = [];
  for (let i = 0; i < ai.count; i += 3) {
    const [p, q, w] = [0, 1, 2].map((n) => v(tam === 4 ? b.readUInt32LE(ii + (i + n) * 4) : b.readUInt16LE(ii + (i + n) * 2)));
    for (const [c0, c1, c2] of [[1, 0, 0], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [1 / 3, 1 / 3, 1 / 3]]) out.push([0, 1, 2].map((n) => c0 * p[n] + c1 * q[n] + c2 * w[n]) as [number, number, number]);
  }
  return out;
}
/** Quantos pontos do GLB ficam a mais de `folga` do modelo simples, que é o conferido contra colisão. */
function foraDoSimples(nome: string, id: string, folga = 0.00015): number {
  const formas = g.find((x) => x.id === id)!.formas.map((f) => {
    if (f.tipo !== 'prisma') throw new Error(f.tipo);
    const a = -lc * f.y0, b = -lc * f.y1;
    return { f, s0: Math.min(a, b) - folga, s1: Math.max(a, b) + folga };
  });
  const viz = [[0, 0], [folga, 0], [-folga, 0], [0, folga], [0, -folga]];
  return pontosDoGlb(nome).filter(([x, z, s]) => !formas.some(({ f, s0, s1 }) => s >= s0 && s <= s1
    && viz.some(([dx, dz]) => noPoligono(f.contorno, x + dx, z + dz) && !(f.furos ?? []).some((h) => noPoligono(h, x + dx, z + dz))))).length;
}

describe('embreagem em 3D (P36)', () => {
  it('o platô e o cubo detalhados (Blender) cabem no modelo simples, com 0,15 mm de folga; trocados, não cabem', () => {
    expect(lc).toBe(1);                              // os GLB são feitos para a embreagem à direita
    expect(foraDoSimples('cubo', 'u17.9')).toBe(0);
    expect(foraDoSimples('plato', 'u17.5')).toBe(0);
    expect(foraDoSimples('plato', 'u17.9')).toBeGreaterThan(100);
  });
  it('6 discos de fricção e 5 de aço dão a altura publicada do pacote; com 5 de fricção não daria', () => {
    const [min, max] = fato('embreagem.altura_pacote').faixa;
    expect(e.pilha).toBeGreaterThanOrEqual(min); expect(e.pilha).toBeLessThanOrEqual(max);
    expect(e.pilha - e.ef).toBeLessThan(min);
  });
  it('tem as peças da lista, 3 molas e 3 parafusos (prancha 17 da UG2)', () => {
    expect(new Set(g.map((x) => x.id))).toEqual(new Set(PECAS_EMBREAGEM));
    expect(g.find((x) => x.id === 'u17.10')!.formas).toHaveLength(3);
    expect(g.find((x) => x.id === 'u17.7')!.formas).toHaveLength(5);
  });
  it('nenhuma peça atravessa outra com a manete solta, no meio e puxada', () => {
    const curso = fato('embreagem.curso_afastamento').valor;
    for (const m of [0, 0.42, 0.7, 1]) expect(colisoes(afastamento(m, curso) * AMPLIA, 0), `manete ${m}`).toEqual([]);
  });
  it('o teste acusa: com o platô 20 mm para dentro, ele bate na cesta', () => { expect(colisoes(0.02, 0).join()).toContain('embreagem.cesta'); });
  it('nem na vista explodida', () => { expect(colisoes(0, 1)).toEqual([]); });
  it('fechada, as faces do pacote se encostam; aberta, a folga é igual nas 12 faces', () => {
    const faces = (afast: number) => {
      const d = (id: string, k: number) => deslocar(id, k, afast, 0, 6);
      const p: [number, number][] = [[0.0185 + d('u17.5', 0), e.sPack0 + d('u17.5', 0)]];
      for (let i = 0; i < 6; i++) {
        const a = e.sPack0 + i * (e.ef + e.ea);
        p.push([a + d('embreagem.discos', 3 * i), a + e.ef + d('embreagem.discos', 3 * i)]);
        if (i < 5) p.push([a + e.ef + d('u17.7', i), a + e.ef + e.ea + d('u17.7', i)]);
      }
      p.push([e.sPack1, e.sPack1 + 0.004]);
      return p.slice(1).map((x, i) => x[0] - p[i][1]);
    };
    expect(faces(0)).toHaveLength(12);
    for (const f of faces(0)) expect(f).toBeCloseTo(0, 12);
    for (const f of faces(0.006)) expect(f).toBeCloseTo(0.0005, 12);
  });
  it('a manete primeiro alivia o aperto e só depois afasta os discos', () => {
    expect(aperto(0)).toBe(1); expect(aperto(1)).toBe(0);
    for (let m = 0; m <= 1; m += 0.01) expect(aperto(m) > 1e-9 && afastamento(m, 0.0015) > 1e-9).toBe(false);
    expect(afastamento(1, 0.0015)).toBeCloseTo(0.0015, 12);
  });
  it('o cubo para com a embreagem aberta, acelera patinando e nunca passa da cesta', () => {
    const c = { capacidade: 60, pedido: 40, inercia: 0.3, freio: 240, neutro: false };
    let w = 96;
    for (let i = 0; i < 60; i++) w = passoCubo(w, 96, { ...c, aberta: true }, 1 / 60);
    expect(w).toBe(0);
    w = passoCubo(0, 96, { ...c, aberta: false }, 0.1);
    expect(w).toBeCloseTo((40 / 0.3) * 0.1, 9);
    for (let i = 0; i < 200; i++) w = passoCubo(w, 96, { ...c, aberta: false }, 1 / 60);
    expect(w).toBe(96);
  });
});
