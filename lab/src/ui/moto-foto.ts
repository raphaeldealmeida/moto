// P68 · A câmera de cada foto do giro da Bajaj, achada pela silhueta (ref/casca/camera_fotos.py), posta no Three.js.
import * as THREE from 'three';
import cameras from '../../../dados/casca-ug2-cameras.json';

export const FOTO_L = 1059, FOTO_A = 706;
/** Ponto da moto para onde as câmeras olham (frente, esquerda, cima; m): o mesmo ALVO do script. */
const ALVO = [0.66, 0, 0.58];
export interface FotoGiro { id: string; nome: string; conferencia: boolean; iou: number; c: number[] }
const NOMES: Record<string, string> = {
  'giro-01': 'Frente', 'giro-02': 'Frente, um pouco à direita', 'giro-03': 'Três quartos de frente, direita', 'giro-04': 'Direita, um pouco de frente', 'giro-05': 'Lado direito', 'giro-06': 'Direita, um pouco de trás', 'giro-07': 'Três quartos de trás, direita',
  'giro-08': 'Traseira', 'giro-09': 'Três quartos de trás, esquerda', 'giro-10': 'Esquerda, um pouco de trás', 'giro-11': 'Lado esquerdo', 'giro-12': 'Esquerda, um pouco de frente', 'giro-13': 'Três quartos de frente, esquerda', 'giro-14': 'Esquerda, mais de frente',
};
export const FOTOS: FotoGiro[] = Object.entries(cameras.cameras).map(([id, x]) => ({ id, nome: NOMES[id] ?? id, conferencia: cameras.conferencia.includes(id), iou: x.iou, c: x.c }));

type P3 = [number, number, number];
/** Posição, base e abertura da câmera, no referencial da moto. A conta é a de `projetar` do script. */
export function daFoto(c: number[]): { pos: P3; frente: P3; cima: P3; fov: number; dx: number; dy: number } {
  const [az, el, ro] = c.map((x) => (x * Math.PI) / 180), [d, s, cx, cy] = c.slice(3), { cos, sin } = Math;
  const f: P3 = [cos(el) * cos(az), cos(el) * sin(az), sin(el)], di0: P3 = [-sin(az), cos(az), 0];
  const ci0: P3 = [f[1] * di0[2] - f[2] * di0[1], f[2] * di0[0] - f[0] * di0[2], f[0] * di0[1] - f[1] * di0[0]];
  const cima = [0, 1, 2].map((i) => ci0[i] * cos(ro) - di0[i] * sin(ro)) as P3;
  return { pos: [0, 1, 2].map((i) => ALVO[i] + f[i] * d) as P3, frente: f, cima, fov: (2 * Math.atan(FOTO_A / 2 / (s * d)) * 180) / Math.PI, dx: FOTO_L / 2 - cx, dy: FOTO_A / 2 - cy };
}
/** Põe a câmera do Three.js no lugar da câmera da foto. `v3` leva da moto para a cena.
 *  `quadro` é largura ÷ altura do painel: fora de 3:2 (tela cheia), a vista ganha margem como a foto (`object-fit: contain`), sem esticar. */
export function cameraDaFoto(camera: THREE.PerspectiveCamera, c: number[], v3: (p: P3) => THREE.Vector3, quadro = FOTO_L / FOTO_A) {
  const k = daFoto(c), pos = v3(k.pos), alvo = v3(ALVO as P3);
  camera.up.copy(v3(k.cima)); camera.position.copy(pos); camera.lookAt(alvo); camera.fov = k.fov; camera.aspect = FOTO_L / FOTO_A;
  const l = Math.max(FOTO_L, FOTO_A * quadro), a = l / quadro;
  camera.setViewOffset(FOTO_L, FOTO_A, k.dx - (l - FOTO_L) / 2, k.dy - (a - FOTO_A) / 2, l, a); camera.updateMatrixWorld();
}
