// A força por dentro das peças (P128): cada peça do caminho acende onde ele passa, e marcas em ponta andam para onde a força vai. Sem setas soltas.
// A conta é a de ../../pecas/quadro-vivo.ts (`aceso` e `luzEm`), refeita aqui em cada vértice; test/quadro-novo.test.ts confere a de lá.
import * as THREE from 'three';
import { CAMINHOS, FAIXA, type Sit } from '../../pecas/quadro-vivo';
import { material, type Acabamento } from '../estudio';

/** Trechos retos que cabem no programa da placa. */
export const MAX = 52;
/** Os trechos de uma situação, na cena (m): começo com a distância andada, e fim. A cena tem X para a direita, Y para cima e Z para trás; o caminho vale para os dois lados. */
export function trechos(sit: Sit): { a: THREE.Vector4[]; b: THREE.Vector3[]; n: number } {
  const a: THREE.Vector4[] = [], b: THREE.Vector3[] = []; for (const t of CAMINHOS[sit]) { let s = t.s0; for (let i = 1; i < t.p.length; i++) { const p = t.p[i - 1], q = t.p[i]; a.push(new THREE.Vector4(Math.abs(p[1]) / 1000, p[2] / 1000, -p[0] / 1000, s / 1000)); b.push(new THREE.Vector3(Math.abs(q[1]) / 1000, q[2] / 1000, -q[0] / 1000)); s += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); } }
  const n = a.length; if (n > MAX) throw new Error(`caminho com ${n} trechos`); while (a.length < MAX) { a.push(new THREE.Vector4()); b.push(new THREE.Vector3()); } return { a, b, n };
}
/** O que todas as peças do caminho dividem: por onde, até onde (m), o tempo e a cor. */
export function luzComum() {
  const u = { uA: { value: [] as THREE.Vector4[] }, uB: { value: [] as THREE.Vector3[] }, uN: { value: 0 }, uAte: { value: 0 }, uT: { value: 0 }, uCor: { value: new THREE.Color(0xd6114c) }, uClara: { value: new THREE.Color(0xffd0dc) }, uForte: { value: 0 } }; let qual: Sit | '' = '';
  const por = (sit: Sit) => { if (sit === qual) return; qual = sit; const t = trechos(sit); u.uA.value = t.a; u.uB.value = t.b; u.uN.value = t.n; }; por('contorno'); return { u, por };
}
export type LuzComum = ReturnType<typeof luzComum>['u'];
const N = (x: number) => x.toFixed(4);
/** Material de estúdio que acende no caminho da força. `escala`: quanto a faixa se alarga nesta peça (o bloco do motor é largo; o tubo, fino). */
export function materialDaForca(cor: string, acab: Acabamento, u: LuzComum, hachura = 1, escala = 1) {
  const me = material(cor, acab, hachura), antes = me.mat.onBeforeCompile.bind(me.mat), uEsc = { value: escala }, uTeto = { value: 99 };
  me.mat.onBeforeCompile = (sh, r) => {
    antes(sh, r); Object.assign(sh.uniforms, u, { uEsc, uTeto }); const troca = (s: string, de: string, por: string) => { if (!s.includes(de)) throw new Error(`Material sem o trecho "${de}"`); return s.replace(de, por); };
    sh.vertexShader = troca(`uniform vec4 uA[${MAX}]; uniform vec3 uB[${MAX}]; uniform int uN; uniform float uForte; varying vec2 vForca;\n${sh.vertexShader}`, '#include <project_vertex>', `#include <project_vertex>
      vForca = vec2(0.0, 9.0); if (uForte > 0.0) { vec3 q = (modelMatrix * vec4(transformed, 1.0)).xyz; q.x = abs(q.x);
        for (int i = 0; i < ${MAX}; i++) { if (i >= uN) break; vec3 a = uA[i].xyz, ab = uB[i] - a; float L2 = max(dot(ab, ab), 1e-9), h = clamp(dot(q - a, ab) / L2, 0.0, 1.0), e = distance(q, a + h * ab); if (e < vForca.y) vForca = vec2(uA[i].w + h * sqrt(L2), e); } }`);
    sh.fragmentShader = troca(`uniform float uAte; uniform float uT; uniform float uForte; uniform float uEsc; uniform float uTeto; uniform vec3 uCor; uniform vec3 uClara; varying vec2 vForca;\n${sh.fragmentShader}`, '#include <opaque_fragment>', `if (uForte > 0.0) {
      float luz = step(0.001, uTeto) * (1.0 - smoothstep(${N(FAIXA.cheia / 1000)} * uEsc, ${N(FAIXA.fim / 1000)} * uEsc, vForca.y)) * (1.0 - smoothstep(min(uAte, uTeto) - 0.03, min(uAte, uTeto), vForca.x)) * uForte;
      float f = fract((vForca.x + ${N(FAIXA.ponta)} * vForca.y - ${N(FAIXA.anda / 1000)} * uT) / ${N(FAIXA.passo / 1000)}), marca = luz * smoothstep(0.5, 0.62, f) * (1.0 - smoothstep(0.9, 1.0, f));
      float claro = 0.62 + 0.6 * clamp(dot(outgoingLight, vec3(0.33)), 0.0, 1.0);
      outgoingLight = mix(outgoingLight, uCor * claro, 0.86 * luz); outgoingLight = mix(outgoingLight, uClara * claro * 1.15, 0.9 * marca); }\n#include <opaque_fragment>`);
  };
  me.mat.customProgramCacheKey = () => 'forca'; return { ...me, /** até onde do caminho (m) esta peça acende; 0: nunca. */ teto: uTeto };
}
