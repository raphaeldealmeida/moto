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
  fosco: [0x2c2d31, 0.15, 0.55], mascara: [0x26272b, 0.2, 0.4], grafite: [0x64676c, 0.5, 0.42], brilho: [0x17181a, 0.2, 0.32], banco: [0x1a1a1c, 0, 0.85], motor: [0x26282b, 0.35, 0.45], radiador: [0x111214, 0.4, 0.55],
  escape: [0x2a2826, 0.6, 0.5], protetor: [0x121315, 0.3, 0.3], corrente: [0x6a655c, 0.8, 0.45], pneu: [0x18181a, 0, 0.9], aro: [0x34363a, 0.45, 0.42], borracha: [0x141415, 0, 0.85], prata: [0xa9adb2, 0.85, 0.35], metal: [0x7f8388, 0.8, 0.4],
  disco: [0xb9bdc2, 0.9, 0.3], cromado: [0xd5d8dc, 1, 0.12], garfo: [0x6f7175, 0.75, 0.32], mola: [0xc4161d, 0.1, 0.4], led: [0xf4f8ff, 0, 0.3, 0.55], lente: [0x8d99a6, 0.35, 0.12], lanterna: [0x7d0a10, 0.05, 0.25], lente_lanterna: [0xc01018, 0, 0.2, 0.25],
  visor: [0xa9bdb8, 0.1, 0.3, 0.35], fume: [0x0c0d10, 0.3, 0.08], refletor: [0xc8261c, 0.1, 0.35], pisca: [0xd2d4d6, 0.2, 0.25], vermelho: [0xc81a1a, 0, 0.5], espelho: [0xcfdbe6, 1, 0.05], placa: [0x4a4d52, 0.1, 0.6], tela: [0x101113, 0, 0.9], faixa2: [0xa9adb2, 0.3, 0.4],
};
/** Todo acabamento que a casca pode trazer. */
export const ACABAMENTOS = [...Object.keys(FIXOS), ...Object.keys(CORES.vermelha.partes)];

const PINTADOS = new Set(['pintura', 'quilha', 'faixa_tanque', 'faixa_bico', 'faixa_rabeta', 'faixa_baixa', 'faixa_mascara', 'quilha_frente']);
export function materialDe(acabamento: string): THREE.MeshStandardMaterial {
  const [cor, metalness, roughness, luz] = FIXOS[acabamento] ?? [0x8a8f96, 0.2, 0.5];
  const m = PINTADOS.has(acabamento) ? new THREE.MeshPhysicalMaterial({ clearcoat: 0.8, clearcoatRoughness: 0.12, roughness: 0.42 }) : new THREE.MeshStandardMaterial({ color: cor, metalness, roughness });
  if (luz) { m.emissive.set(cor); m.emissiveIntensity = luz; }
  m.side = THREE.DoubleSide;   // faixas e chapas finas têm um lado só
  m.name = acabamento; return m;
}
export function pintar(mats: Iterable<THREE.MeshStandardMaterial>, cor: Cor) {
  const v = CORES[cor];
  for (const m of mats) { const c = v.partes[m.name]; if (c === undefined) continue; m.color.set(c); if (m.name === 'pintura' || m.name === 'quilha') m.metalness = v.metalica; }
}
