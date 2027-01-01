// P90 · Esconder o que tapa. A casca vem agrupada por acabamento; aqui ela volta a ser pedaços soltos (o que se toca é um pedaço só), e o pedaço que fica
// entre a câmera e o ponto em foco some aos poucos, deixando um vulto. Parafusos, faixas e sulcos somem junto com o pedaço em que estão.
import * as THREE from 'three';

/** Uma amostra da superfície a cada `PASSO` metros, mais ou menos; é com elas que se decide o que tapa. */
const PASSO = 0.011, PEQUENO = 0.012, ENCOSTA = 0.02, FRESTA = 0.06;
export interface Pedacos { /** quantos. */ n: number; /** pedaço em que cada um está preso (ele mesmo, se solto). */ dono: Uint16Array; area: Float32Array; /** amostras na cena: x, y, z, área. */ am: Float32Array; de: Uint16Array }
export interface Cone { olho: THREE.Vector3; alvo: THREE.Vector3; /** raio (m) da janela em volta do foco. */ raio: number; /** quanto (m) antes do foco a janela acaba: o que está nessa faixa faz parte do que se quer ver. */ folga: number; /** donos que nunca somem: a peça tocada. */ fica: ReadonlySet<number> }

/** Junta os vértices que se tocam. Devolve o pedaço de cada vértice, contando a partir de `base`. */
function separar(g: THREE.BufferGeometry, base: number): { ids: Uint16Array; n: number } {
  const pos = g.getAttribute('position'), n = pos.count, ix = g.index!, pai = new Int32Array(n), raiz = (i: number) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  const x = new Int32Array(n), y = new Int32Array(n), z = new Int32Array(n); for (let i = 0; i < n; i++) { pai[i] = i; x[i] = Math.round(pos.getX(i) * 32767); y[i] = Math.round(pos.getY(i) * 32767); z[i] = Math.round(pos.getZ(i) * 32767); }
  // O mesmo ponto aparece repetido onde a normal muda: junta pela posição, numa tabela de espalhamento simples (rápida também no celular).
  let tam = 1024; while (tam < n * 2) tam *= 2; const mesa = new Int32Array(tam).fill(-1);
  for (let i = 0; i < n; i++) { let k = (Math.imul(x[i], 73856093) ^ Math.imul(y[i], 19349663) ^ Math.imul(z[i], 83492791)) & (tam - 1); for (;;) { const j = mesa[k]; if (j < 0) { mesa[k] = i; break; } if (x[j] === x[i] && y[j] === y[i] && z[j] === z[i]) { pai[i] = raiz(j); break; } k = (k + 1) & (tam - 1); } }
  for (let i = 0; i < ix.count; i += 3) { const a = raiz(ix.getX(i)); pai[raiz(ix.getX(i + 1))] = a; pai[raiz(ix.getX(i + 2))] = raiz(a); }
  const nome = new Int32Array(n).fill(-1), ids = new Uint16Array(n); let q = 0; for (let i = 0; i < n; i++) { const r = raiz(i); if (nome[r] < 0) nome[r] = q++; ids[i] = base + nome[r]; }
  return { ids, n: q };
}

/** Separa as malhas em pedaços e põe em cada vértice o atributo `pedaco`. */
export function pedacosDe(malhas: THREE.Mesh[]): Pedacos {
  let n = 0; const am: number[] = [], de: number[] = [], areas: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3();
  const sobra: number[] = []; let semente = 7; const acaso = () => (semente = (Math.imul(semente, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const m of malhas) {
    const g = m.geometry as THREE.BufferGeometry, ix = g.index!, pos = g.getAttribute('position'), s = separar(g, n); n += s.n; g.setAttribute('pedaco', new THREE.BufferAttribute(s.ids, 1)); m.updateWorldMatrix(true, false);
    while (areas.length < n) { areas.push(0); sobra.push(PASSO * PASSO / 2); }
    for (let i = 0; i < ix.count; i += 3) {
      const i0 = ix.getX(i), id = s.ids[i0]; a.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, ix.getX(i + 1)).applyMatrix4(m.matrixWorld).sub(a); c.fromBufferAttribute(pos, ix.getX(i + 2)).applyMatrix4(m.matrixWorld).sub(a);
      const ar = ab.crossVectors(b, c).length() / 2; areas[id] += ar; sobra[id] += ar;   // a área acumula até valer uma amostra: triângulo miúdo e triângulo grande pesam pelo tamanho
      while (sobra[id] >= PASSO * PASSO) { sobra[id] -= PASSO * PASSO; let u = acaso(), v = acaso(); if (u + v > 1) { u = 1 - u; v = 1 - v; } ac.copy(a).addScaledVector(b, u).addScaledVector(c, v); am.push(ac.x, ac.y, ac.z, PASSO * PASSO); de.push(id); }
    }
  }
  if (n > 65535) throw new Error(`Pedaços demais: ${n}`);
  const P: Pedacos = { n, dono: new Uint16Array(n).map((_, i) => i), area: Float32Array.from(areas), am: Float32Array.from(am), de: Uint16Array.from(de) }; prender(P, malhas); return P;
}

/** Peça miúda ou faixa encostada numa maior fica presa a ela. */
function prender(P: Pedacos, malhas: THREE.Mesh[]) {
  const chave = (x: number, y: number, z: number) => (Math.floor(x / ENCOSTA) + 512) * 1048576 + (Math.floor(y / ENCOSTA) + 512) * 1024 + Math.floor(z / ENCOSTA) + 512, caixas = new Map<number, number[]>();
  for (let i = 0; i < P.de.length; i++) { const k = chave(P.am[4 * i], P.am[4 * i + 1], P.am[4 * i + 2]), l = caixas.get(k); if (l) l.push(i); else caixas.set(k, [i]); }
  const faixa = new Uint8Array(P.n), pontos = new Map<number, THREE.Vector3[]>(), v = new THREE.Vector3();
  for (const m of malhas) {
    const nome = (m.userData.acabamento as string | undefined) ?? '', ids = (m.geometry as THREE.BufferGeometry).getAttribute('pedaco'), pos = (m.geometry as THREE.BufferGeometry).getAttribute('position'), fx = /^faixa|^sulco$|^banco_liso$/.test(nome), quantos = new Map<number, number>();
    for (let i = 0; i < ids.count; i++) quantos.set(ids.getX(i), (quantos.get(ids.getX(i)) ?? 0) + 1);
    const visto = new Map<number, number>();
    for (let i = 0; i < ids.count; i++) { const id = ids.getX(i); if (fx) faixa[id] = 1; if (!fx && P.area[id] > PEQUENO) continue; const k = visto.get(id) ?? 0; visto.set(id, k + 1); if (k % Math.max(1, Math.floor(quantos.get(id)! / 8))) continue; v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); const l = pontos.get(id); if (l) l.push(v.clone()); else pontos.set(id, [v.clone()]); }
  }
  for (const [id, l] of pontos) {
    const votos = new Map<number, number>();
    for (const p of l) {
      let perto = ENCOSTA * ENCOSTA, quem = -1;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const s of caixas.get(chave(p.x + i * ENCOSTA, p.y + j * ENCOSTA, p.z + k * ENCOSTA)) ?? []) {
        const o = P.de[s]; if (o === id || faixa[o] || P.area[o] < 2 * P.area[id]) continue; const d = (P.am[4 * s] - p.x) ** 2 + (P.am[4 * s + 1] - p.y) ** 2 + (P.am[4 * s + 2] - p.z) ** 2; if (d < perto) { perto = d; quem = o; }
      }
      if (quem >= 0) votos.set(quem, (votos.get(quem) ?? 0) + 1);
    }
    const [melhor] = [...votos].sort((a, b) => b[1] - a[1]); if (melhor && melhor[1] * 2 >= l.length) P.dono[id] = melhor[0];
  }
  for (let i = 0; i < P.n; i++) { let d = P.dono[i]; while (P.dono[d] !== d) d = P.dono[d]; P.dono[i] = d; }   // sempre para um maior: não dá volta
}

/** Conta quanto cada dono cobre da janela entre o olho e o foco. `am` guarda x, y, z e área; `de`, de quem é cada amostra. */
export function cobertura(am: Float32Array, dono: (i: number) => number, n: number, c: Cone, desloca?: THREE.Vector3): Float32Array {
  const q = new Float32Array(n), e = c.alvo.clone().sub(c.olho), D = e.length(); e.divideScalar(D); const ox = c.olho.x - (desloca?.x ?? 0), oy = c.olho.y - (desloca?.y ?? 0), oz = c.olho.z - (desloca?.z ?? 0), cheio = Math.PI * c.raio * c.raio;
  for (let i = 0; i < am.length; i += 4) {
    const x = am[i] - ox, y = am[i + 1] - oy, z = am[i + 2] - oz, t = x * e.x + y * e.y + z * e.z; if (t < 0.01 || t > D - c.folga) continue;
    const k = D / t, r2 = (x * x + y * y + z * z - t * t) * k * k, R2 = c.raio * c.raio; if (r2 > R2) continue;
    q[dono(i >> 2)] += (am[i + 3] / 2) * k * k / cheio * (r2 < R2 / 6 ? 3 : 1);   // metade da área: as chapas têm frente e costas; o miolo da janela pesa mais
  }
  return q;
}
/** Donos que tapam o foco agora. Quem já sumiu só volta com folga (`antes`), para não piscar no limite. */
export function quemTapa(P: Pedacos, c: Cone, antes?: Set<number>): Set<number> {
  const q = cobertura(P.am, (i) => P.dono[P.de[i]], P.n, c), out = new Set<number>();
  for (let i = 0; i < P.n; i++) if (!c.fica.has(i) && q[i] > (antes?.has(i) ? FRESTA * 0.4 : FRESTA)) out.add(i); return out;
}

/** Donos que cabem quase inteiros (9 em 10 amostras) numa região: o disco, por exemplo, visto de quina, não pode sumir por tapar a si mesmo. */
export function donosEm(P: Pedacos, dentro: (x: number, y: number, z: number) => boolean): Set<number> {
  const tem = new Uint32Array(P.n), cabe = new Uint32Array(P.n); for (let i = 0; i < P.de.length; i++) { if (P.dono[P.de[i]] !== P.de[i]) continue; const d = P.de[i]; tem[d]++; if (dentro(P.am[4 * i], P.am[4 * i + 1], P.am[4 * i + 2])) cabe[d]++; }
  return new Set([...tem.keys()].filter((d) => tem[d] > 0 && cabe[d] >= 0.9 * tem[d]));
}

/** O dono do pedaço cuja superfície passa mais perto do ponto (na cena): acha de novo a peça tocada quando só se sabe onde foi o toque (P120). */
export function donoPerto(malhas: THREE.Mesh[], P: Pedacos, p: THREE.Vector3): number {
  const tri = new THREE.Triangle(), q = new THREE.Vector3(), l = new THREE.Vector3(), caixa = new THREE.Box3(); let d = Infinity, quem = 0;
  for (const m of malhas) {
    const g = m.geometry as THREE.BufferGeometry, pos = g.getAttribute('position'), ids = g.getAttribute('pedaco'), ix = g.index!, escala = m.matrixWorld.getMaxScaleOnAxis(); l.copy(p).applyMatrix4(m.matrixWorld.clone().invert());
    if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox!.distanceToPoint(l) * escala >= d) continue;
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); tri.a.fromBufferAttribute(pos, a); tri.b.fromBufferAttribute(pos, ix.getX(i + 1)); tri.c.fromBufferAttribute(pos, ix.getX(i + 2)); if (caixa.setFromPoints([tri.a, tri.b, tri.c]).distanceToPoint(l) * escala >= d) continue; const k = tri.closestPointToPoint(l, q).distanceTo(l) * escala; if (k < d) { d = k; quem = P.dono[ids.getX(a)]; } }
  }
  return quem;
}

/** O quanto cada pedaço aparece (1: inteiro; 0: sumiu), numa textura lida pelos materiais. */
export class Sumico {
  readonly dados: Uint8Array; readonly tex: THREE.DataTexture; private k: Float32Array; alvo = new Set<number>(); private largura = 256;
  constructor(readonly P: Pedacos) { const alto = Math.ceil(P.n / this.largura); this.dados = new Uint8Array(this.largura * alto).fill(255); this.k = new Float32Array(P.n).fill(1); this.tex = new THREE.DataTexture(this.dados, this.largura, alto, THREE.RedFormat, THREE.UnsignedByteType); this.tex.needsUpdate = true; }
  /** Um passo da transição. Devolve se algo ainda muda. */
  anda(dt: number): boolean {
    let mudou = false; for (let i = 0; i < this.P.n; i++) { const a = this.alvo.has(this.P.dono[i]) ? 0 : 1, k = this.k[i]; if (k === a) continue; this.k[i] = a > k ? Math.min(a, k + dt / 0.3) : Math.max(a, k - dt / 0.3); this.dados[i] = Math.round(this.k[i] * 255); mudou = true; }
    if (mudou) this.tex.needsUpdate = true; return mudou;
  }
  get algum() { return this.alvo.size > 0 || this.k.some((x) => x < 1); }
  aparece(id: number) { return this.k[id] > 0.5; }
}
const LE = 'attribute float pedaco; uniform sampler2D some; varying float vPed;\n', PED = 'vPed = texelFetch(some, ivec2(int(pedaco + 0.5) % 256, int(pedaco + 0.5) / 256), 0).r;';
/** Faz o material obedecer ao sumiço: o pedaço se desfaz em pontos (sem mexer na ordem de desenho) até sair. */
export function obedece(m: THREE.Material, some: { value: THREE.Texture | null }) {
  const antes = m.onBeforeCompile, chave = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r); sh.uniforms.some = some; const troca = (s: string, de: string, por: string) => { if (!s.includes(de)) throw new Error(`Material sem o trecho "${de}"`); return s.replace(de, por); };
    sh.vertexShader = troca(LE + sh.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>\n${PED}`);
    sh.fragmentShader = troca(`varying float vPed;\n${sh.fragmentShader}`, '#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vPed < 0.999 && vPed <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) discard;');
  };
  m.customProgramCacheKey = () => `${chave} some`; m.needsUpdate = true;
}
/** O vulto de quem sumiu: só a borda, bem leve. Fora de quem sumiu, nem chega a ser desenhado. */
export const vulto = (some: { value: THREE.Texture | null }, cor: { value: THREE.Color }) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { some, cor },
  vertexShader: `${LE}varying vec3 vN; varying vec3 vV; void main() { ${PED} vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = vPed > 0.995 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * p; }`,
  fragmentShader: 'uniform vec3 cor; varying vec3 vN; varying vec3 vV; varying float vPed; void main() { float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(cor, (1.0 - vPed) * (0.015 + 0.20 * f * f * f)); }' });
/** Amostras (x, y, z, área) da superfície de um grupo de malhas, na cena, para as peças de dentro. */
export function amostrasDe(g: THREE.Object3D): Float32Array {
  const am: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(); g.updateWorldMatrix(true, true);
  g.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return; const geo = o.geometry as THREE.BufferGeometry, pos = geo.getAttribute('position'), ix = geo.index, q = ix ? ix.count : pos.count, le = (v: THREE.Vector3, i: number) => v.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld);
    for (let i = 0; i < q; i += 3) {
      le(a, i); le(b, i + 1).sub(a); le(c, i + 2).sub(a); const ar = n.crossVectors(b, c).length() / 2, k = Math.min(400, Math.max(1, Math.ceil(ar / (PASSO * PASSO))));
      for (let j = 0; j < k; j++) { let u = (0.5 + j) / k, v = (0.5 + j * 0.618034) % 1; if (u + v > 1) { u = 1 - u; v = 1 - v; } n.copy(a).addScaledVector(b, u).addScaledVector(c, v); am.push(n.x, n.y, n.z, ar / k); }
    }
  }); return Float32Array.from(am);
}
export const TAPA = FRESTA;
