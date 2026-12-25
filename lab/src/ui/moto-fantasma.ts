// A moto inteira como fundo translúcido ("raio X"): só a superfície da frente, com a borda mais forte, para situar um mecanismo
// no lugar dele. Serve a qualquer sistema. Casca L0 de terceiros, sem texturas nem logos (ref/casca_fantasma.py; CREDITOS.md).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Ordem de desenho: tudo o que fica dentro da moto vem antes de 8. */
const FUNDO = 8, FRENTE = 9;
const VERT = 'varying vec3 vN; varying vec3 vV; varying vec3 vW; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; vec4 p = viewMatrix * vec4(vW, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }';
/** Uma janela redonda deixa ver o mecanismo por trás da tampa: `janela` é o raio (m), em volta do eixo Z da cena, para `z` acima de `zJanela`. */
const JANELA = 'uniform float janela; uniform float zJanela; varying vec3 vW;\n', FURA = 'if (vW.z > zJanela && length(vW.xy) < janela) discard;';
export interface Fantasma { g: THREE.Group; /** 0: some. */ op: number; janela: number; tema: (escuro: boolean) => void }
export function motoFantasma(cena: THREE.Scene, origem: THREE.Vector3, giroY: number, zJanela = -0.045): Fantasma {
  const g = new THREE.Group(); g.position.copy(origem); g.rotation.y = giroY; g.visible = false; cena.add(g);
  const janela = { value: 0 }, zj = { value: zJanela }, op = { value: 0 }, cor = { value: new THREE.Color(0x5b6675) };
  // Primeiro só a profundidade: sem ela, as peças de dentro da casca somariam camadas e a moto viraria um borrão.
  const fundo = new THREE.ShaderMaterial({ transparent: true, colorWrite: false, uniforms: { janela, zJanela: zj }, vertexShader: VERT, fragmentShader: `${JANELA}void main() { ${FURA} gl_FragColor = vec4(1.0); }` });
  const frente = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, uniforms: { janela, zJanela: zj, op, cor }, vertexShader: VERT,
    fragmentShader: `${JANELA}uniform float op; uniform vec3 cor; varying vec3 vN; varying vec3 vV; void main() { ${FURA} float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(cor, op * (0.10 + 0.55 * f * f)); }` });
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/terceiros/ns200-fantasma.glb`, (d) => {
    const malhas: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh) malhas.push(o); });   // primeiro a lista: acrescentar durante a visita não terminaria
    for (const m of malhas) { m.material = fundo; m.renderOrder = FUNDO; const f = new THREE.Mesh(m.geometry, frente); f.renderOrder = FRENTE; m.add(f); } g.add(d.scene);
  });
  return {
    g, get op() { return op.value; }, set op(v: number) { op.value = v; g.visible = v > 0.02; }, get janela() { return janela.value; }, set janela(v: number) { janela.value = v; },
    tema: (escuro) => { cor.value.set(escuro ? 0x93a6bb : 0x5b6675); },
  };
}
