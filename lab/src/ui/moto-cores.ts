// P68 · As quatro cores da Dominar NS200 no site da Bajaj, aplicadas aos acabamentos da casca (ref/blender/casca_ug2.py).
// Cada pedaço da casca traz o nome do acabamento no material; aqui se diz a cor e o brilho dele. Sem logos, nomes nem o "200".
import * as THREE from 'three';

export type Cor = 'vermelha' | 'preta' | 'branca' | 'cinza';
interface Versao { nome: string; bajaj: string; amostra: string; metalica: number; partes: Record<string, number> }
const PRATA = 0xc9cccf, VERM = 0xd4161c;
/** Tons lidos das fotos do lado direito de cada cor (lab/public/pecas/ug2/cor-*.png). */
export const CORES: Record<Cor, Versao> = {
  vermelha: { nome: 'Vermelha', bajaj: 'Wine Red', amostra: '#c8161d', metalica: 0.1, partes: { pintura: 0xc8161d, faixa_tanque: PRATA, faixa_bico: PRATA, faixa_rabeta: PRATA, faixa_baixa: 0x8d0f16, faixa_mascara: VERM, quilha_frente: PRATA, quilha: VERM, faixa_aro: 0x6b6f75 } },
  preta: { nome: 'Preta', bajaj: 'Ebony Black', amostra: '#15161a', metalica: 0.3, partes: { pintura: 0x101114, faixa_tanque: VERM, faixa_bico: VERM, faixa_rabeta: VERM, faixa_baixa: 0x9a948c, faixa_mascara: VERM, quilha_frente: VERM, quilha: 0x15161a, faixa_aro: VERM } },
  branca: { nome: 'Branca', bajaj: 'Pearl Metallic White', amostra: '#f1f2f3', metalica: 0, partes: { pintura: 0xf1f2f3, faixa_tanque: VERM, faixa_bico: VERM, faixa_rabeta: VERM, faixa_baixa: 0xa3a6aa, faixa_mascara: VERM, quilha_frente: VERM, quilha: 0xe4e5e7, faixa_aro: VERM } },
  cinza: { nome: 'Cinza', bajaj: 'Pewter Grey', amostra: '#7a7f84', metalica: 0.55, partes: { pintura: 0x7a7f84, faixa_tanque: 0x0a4fd0, faixa_bico: 0x0a6be0, faixa_rabeta: 0x0a4fd0, faixa_baixa: 0xc3b9b0, faixa_mascara: 0x0a4fd0, quilha_frente: 0x0a4fd0, quilha: 0x7a7f84, faixa_aro: 0x0a4fd0 } },
};
/** Acabamentos que não mudam com a cor: [cor, metal, aspereza, luz própria]. */
const FIXOS: Record<string, [number, number, number, number?]> = {
  fosco: [0x2c2d31, 0.15, 0.55], mascara: [0x26272b, 0.2, 0.4], grafite: [0x64676c, 0.5, 0.42], brilho: [0x17181a, 0.2, 0.32], banco: [0x3a3c40, 0, 0.8], banco_liso: [0x3a3c40, 0, 0.55], motor: [0x26282b, 0.35, 0.45], radiador: [0x111214, 0.4, 0.55],
  escape: [0x4b453f, 0.65, 0.42], protetor: [0x121315, 0.3, 0.3], corrente: [0x6a655c, 0.8, 0.45], pneu: [0x1f1f22, 0, 0.88], aro: [0x34363a, 0.45, 0.42], borracha: [0x141415, 0, 0.85], prata: [0xa9adb2, 0.85, 0.35], metal: [0x7f8388, 0.8, 0.4],
  disco: [0xb9bdc2, 0.9, 0.3], cromado: [0xd5d8dc, 1, 0.12], garfo: [0x6f7175, 0.75, 0.32], mola: [0xc4161d, 0.1, 0.4], led: [0xf4f8ff, 0, 0.3, 0.55], lente: [0xe8f0f6, 0, 0.04], refletor_farol: [0xc3c9d0, 0.9, 0.2], lanterna: [0x8f8184, 0.1, 0.18],
  visor: [0x0a0c10, 0.1, 0.08], fume: [0x0c0d10, 0.3, 0.08], sulco: [0x050506, 0, 0.95], coroa: [0x1d1e21, 0.6, 0.4], esticador: [0x33353a, 0.6, 0.42], placa_clara: [0xd9dde2, 0, 0.4], refletor: [0xc8261c, 0.1, 0.35], pisca: [0xd2d4d6, 0.2, 0.25], vermelho: [0xc81a1a, 0, 0.5], espelho: [0xcfdbe6, 1, 0.05], placa: [0x4a4d52, 0.1, 0.6], tela: [0x101113, 0, 0.9], faixa2: [0xa9adb2, 0.3, 0.4],
};
/** Todo acabamento que a casca pode trazer. */
export const ACABAMENTOS = [...Object.keys(FIXOS), ...Object.keys(CORES.vermelha.partes)];

const VIDROS: Record<string, number> = { lente: 0.22, fume: 0.8 };
const PINTADOS = new Set(['pintura', 'quilha', 'faixa_tanque', 'faixa_bico', 'faixa_rabeta', 'faixa_baixa', 'faixa_mascara', 'quilha_frente']);
/** Tecido sintético do banco: trama procedural, sem imagem nem coordenadas de textura. Pontos em fileiras desencontradas a cada 1,8 mm (lido na foto do anúncio JL191004),
 *  projetados pelos três eixos; mexe na normal e no tom, não na malha. Some quando o ponto fica menor que uns 3 pixels, para não cintilar. */
const PASSO_TRAMA = 0.0018;
export function tecido(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (sh) => {
    const troca = (s: string, de: string, por: string) => { if (!s.includes(de)) throw new Error(`Tecido do banco sem o trecho "${de}"`); return s.replace(de, por); };
    sh.vertexShader = troca(`varying vec3 vTecP; varying vec3 vTecN;\n${sh.vertexShader}`, '#include <project_vertex>', '#include <project_vertex>\nvTecP = (modelMatrix * vec4(transformed, 1.0)).xyz; vTecN = mat3(modelMatrix) * objectNormal;');
    let f = `varying vec3 vTecP; varying vec3 vTecN;
vec3 pontoTrama(vec2 p) { vec2 q = p * ${(Math.PI / PASSO_TRAMA).toFixed(2)}, c = cos(q), s = sin(q); return vec3(-s.x * c.y, -c.x * s.y, c.x * c.y) * (c.x * c.y); }\n${sh.fragmentShader}`;
    f = troca(f, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 nT = normalize(vTecN), w = pow(abs(nT), vec3(6.0)); w /= w.x + w.y + w.z;
  vec3 a = pontoTrama(vTecP.yz), b = pontoTrama(vTecP.xz), c = pontoTrama(vTecP.xy);
  vec3 g = vec3(0.0, a.xy) * w.x + vec3(b.x, 0.0, b.y) * w.y + vec3(c.xy, 0.0) * w.z; float alto = a.z * w.x + b.z * w.y + c.z * w.z;
  float perto = 1.0 - smoothstep(0.16, 0.38, length(fwidth(vTecP)) / ${PASSO_TRAMA.toFixed(4)});
  normal = normalize(normal - mat3(viewMatrix) * (g - nT * dot(g, nT)) * 0.7 * perto);
  diffuseColor.rgb *= mix(1.0, 0.81 + 0.75 * alto, perto); }`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'tecido do banco';
}
export function materialDe(acabamento: string): THREE.MeshStandardMaterial {
  const [cor, metalness, roughness, luz] = FIXOS[acabamento] ?? [0x8a8f96, 0.2, 0.5];
  const m = PINTADOS.has(acabamento) ? new THREE.MeshPhysicalMaterial({ clearcoat: 0.8, clearcoatRoughness: 0.12, roughness: 0.42 }) : new THREE.MeshStandardMaterial({ color: cor, metalness, roughness });
  if (luz) { m.emissive.set(cor); m.emissiveIntensity = luz; }
  const vidro = VIDROS[acabamento]; if (vidro) { m.transparent = true; m.opacity = vidro; m.depthWrite = false; }   // a lente deixa ver o refletor; o para-brisa, o miolo escuro
  m.side = THREE.DoubleSide;   // faixas e chapas finas têm um lado só
  if (acabamento === 'banco') tecido(m);
  if (acabamento === 'banco_liso') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }   // a tira fica no nível da espuma
  m.name = acabamento; return m;
}
export function pintar(mats: Iterable<THREE.MeshStandardMaterial>, cor: Cor) {
  const v = CORES[cor];
  for (const m of mats) { const c = v.partes[m.name]; if (c === undefined) continue; m.color.set(c); if (m.name === 'pintura' || m.name === 'quilha') m.metalness = v.metalica; }
}
