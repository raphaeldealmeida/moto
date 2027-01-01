// A moto inteira como fundo translúcido ("raio X"): só a superfície da frente, com a borda mais forte, para situar um mecanismo
// no lugar dele. Serve a qualquer sistema. Casca L0 de terceiros, sem texturas nem logos (a mesma da página da moto, como a UG2: ref/blender/casca_ug2.py; CREDITOS.md).
import * as THREE from 'three';
import { GLTFLoader } from './leitor-glb';

/** Ordem de desenho: tudo o que fica dentro da moto vem antes de 8. */
const FUNDO = 8, FRENTE = 9;
const VERT = 'varying vec3 vN; varying vec3 vV; varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; vec4 p = viewMatrix * vec4(vW, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }';
/** Uma janela redonda deixa ver o mecanismo por trás da tampa: `janela` é o raio (m), em volta do eixo Z da cena, para `z` acima de `zJanela`. */
const JANELA = 'uniform float janela; uniform float zJanela; varying vec3 vW;\n', FURA = 'if (vW.z > zJanela && length(vW.xy) < janela) discard;';
export interface Fantasma { g: THREE.Group; /** 0: some. */ op: number; janela: number; tema: (escuro: boolean) => void }
/** Os dois materiais do raio X, para vestir a casca. */
export function raioX(zJanela = -0.045) {
  const janela = { value: 0 }, zj = { value: zJanela }, op = { value: 0 }, cor = { value: new THREE.Color(0x5b6675) };
  // Primeiro só a profundidade: sem ela, as peças de dentro da casca somariam camadas e a moto viraria um borrão.
  const fundo = new THREE.ShaderMaterial({ transparent: true, colorWrite: false, uniforms: { janela, zJanela: zj }, vertexShader: VERT, fragmentShader: `${JANELA}void main() { ${FURA} gl_FragColor = vec4(1.0); }` });
  const frente = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, uniforms: { janela, zJanela: zj, op, cor }, vertexShader: VERT,
    fragmentShader: `${JANELA}uniform float op; uniform vec3 cor; varying vec3 vN; varying vec3 vV; void main() { ${FURA} float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(cor, op * (0.10 + 0.55 * f * f)); }` });
  return { fundo, frente, janela, op, cor };
}
/** Desenha cada malha duas vezes: a profundidade e, por cima, só a primeira superfície. */
export function vestirRaioX(malhas: THREE.Mesh[], { fundo, frente }: ReturnType<typeof raioX>) {
  return malhas.map((m) => { m.material = fundo; m.renderOrder = FUNDO; const f = new THREE.Mesh(m.geometry, frente); f.renderOrder = FRENTE; m.add(f); return f; });
}
export function motoFantasma(cena: THREE.Scene, origem: THREE.Vector3, giroY: number, zJanela = -0.045): Fantasma {
  const g = new THREE.Group(); g.position.copy(origem); g.rotation.y = giroY; g.visible = false; cena.add(g);
  const raio = raioX(zJanela), { janela, op, cor } = raio;
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/terceiros/ns200-ug2.glb`, (d) => {
    const malhas: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh) malhas.push(o); });   // primeiro a lista: acrescentar durante a visita não terminaria
    vestirRaioX(malhas, raio); g.add(d.scene);
  });
  return {
    g, get op() { return op.value; }, set op(v: number) { op.value = v; g.visible = v > 0.02; }, get janela() { return janela.value; }, set janela(v: number) { janela.value = v; },
    tema: (escuro) => { cor.value.set(escuro ? 0x93a6bb : 0x5b6675); },
  };
}

/** Os pedaços soltos de uma malha: de que pedaço é cada vértice e a caixa de cada um (m, no referencial da moto: frente, cima, direita). */
function pedacosSoltos(g: THREE.BufferGeometry, L: THREE.Matrix4) {
  const pos = g.getAttribute('position'), ix = g.index!, n = pos.count, v = new THREE.Vector3(), pai = new Int32Array(n).map((_, i) => i), raiz = (i: number) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  // O mesmo ponto aparece repetido onde a normal muda: junta pela posição, para o pedaço ser um só.
  const quem = new Map<string, number>(); for (let i = 0; i < n; i++) { const k = `${pos.getX(i).toFixed(5)},${pos.getY(i).toFixed(5)},${pos.getZ(i).toFixed(5)}`, j = quem.get(k); if (j === undefined) quem.set(k, i); else pai[raiz(i)] = raiz(j); }
  for (let i = 0; i < ix.count; i += 3) { const a = raiz(ix.getX(i)); pai[raiz(ix.getX(i + 1))] = a; pai[raiz(ix.getX(i + 2))] = raiz(a); }
  const caixas = new Map<number, [number[], number[]]>();
  for (let i = 0; i < n; i++) { const r = raiz(i); v.fromBufferAttribute(pos, i).applyMatrix4(L); let c = caixas.get(r); if (!c) caixas.set(r, (c = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]])); [v.x, v.y, v.z].forEach((x, k) => { c![0][k] = Math.min(c![0][k], x); c![1][k] = Math.max(c![1][k], x); }); }
  return { raiz, caixas };
}
/** Tira da moto translúcida os pedaços soltos que cabem inteiros numa região (m, no referencial dela: frente, cima, direita): ali entram as peças da página. */
export function tiraDaMoto(moto: THREE.Object3D, dentro: (min: number[], max: number[]) => boolean) {
  moto.updateMatrixWorld(true); const inv = moto.matrixWorld.clone().invert(), feitas = new Set<THREE.BufferGeometry>();
  moto.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || feitas.has(o.geometry)) return; const g = o.geometry as THREE.BufferGeometry, ix = g.index; if (!ix) return; feitas.add(g);
    const { raiz, caixas } = pedacosSoltos(g, inv.clone().multiply(o.matrixWorld)), fora = new Set([...caixas].filter(([, [a, b]]) => dentro(a, b)).map(([r]) => r)), fica: number[] = []; for (let i = 0; i < ix.count; i += 3) if (!fora.has(raiz(ix.getX(i)))) fica.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); g.setIndex(fica);
  });
}
/** Reparte a moto translúcida em grupos que se movem separados do resto (a frente, que vira com o guidão). `qual` diz o grupo de cada pedaço solto, pela caixa dele: vazio fica onde está; `fora` some.
 *  Cada grupo tem os mesmos eixos da moto. */
export function repartirMoto(moto: THREE.Object3D, qual: (min: number[], max: number[]) => string): Map<string, THREE.Group> {
  moto.updateMatrixWorld(true); const inv = moto.matrixWorld.clone().invert(), grupos = new Map<string, THREE.Group>(), malhas: THREE.Mesh[] = [];
  moto.traverse((o) => { if (o instanceof THREE.Mesh && !(o.parent instanceof THREE.Mesh)) malhas.push(o); });
  for (const m of malhas) {
    const g = m.geometry as THREE.BufferGeometry, ix = g.index!, L = inv.clone().multiply(m.matrixWorld), { raiz, caixas } = pedacosSoltos(g, L), de = new Map([...caixas].map(([r, [a, b]]) => [r, qual(a, b)])), indices = new Map<string, number[]>();
    for (let i = 0; i < ix.count; i += 3) { const k = de.get(raiz(ix.getX(i)))!; let l = indices.get(k); if (!l) indices.set(k, l = []); l.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); }
    for (const [k, l] of indices) if (k && k !== 'fora') {
      let grupo = grupos.get(k); if (!grupo) { grupos.set(k, grupo = new THREE.Group()); moto.add(grupo); }
      const geo = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, a); geo.setIndex(l); const nova = new THREE.Mesh(geo, m.material); nova.renderOrder = m.renderOrder; L.decompose(nova.position, nova.quaternion, nova.scale);
      for (const f of m.children) if (f instanceof THREE.Mesh) { const x = new THREE.Mesh(geo, f.material); x.renderOrder = f.renderOrder; nova.add(x); } grupo.add(nova);
    }
    g.setIndex(indices.get('') ?? []);
  }
  return grupos;
}
