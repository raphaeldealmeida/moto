// A unidade do ABS nas páginas dos dois freios: as mesmas malhas (P89), cada uma na peça dela, e para onde vão ao separar o sistema.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ficha } from '../catalogo';
import { JUNTO_DO_ABS, PARTES_ABS, separarAbs, SOBE_MANGUEIRA } from '../pecas/abs-unidade';
import { referencias, type Geometria } from '../pecas/freio-d';
import { geometriaDaMalha } from '../pecas/simples-da-malha';
import { material, type MaterialDeEstudio } from './estudio';
import { malha, v3 } from './tres';

/** As peças em volta da unidade, para a lista da página. O lugar delas ao separar vem de `separar`, e não da `explosao`. */
export const juntoDoAbs = (): Geometria[] => geometriaDaMalha().filter((g) => (JUNTO_DO_ABS as string[]).includes(g.id)).map((g) => ({ ...g, explosao: [0, 0, 0] as Geometria['explosao'] }));
/** Delas, só a unidade está no grafo; a ficha das outras vem do catálogo. */
export const ABS_NO_CATALOGO = Object.fromEntries(JUNTO_DO_ABS.map((id) => { const f = ficha(id)!; return [id, { nome: f.nome, funcao: id === 'u3.8' ? 'Dois parafusos M6 iguais aos da placa dos balancins: aqui, prendem a unidade do ABS ao suporte.' : id === 'p15.3' ? 'Coxim de borracha: isola a unidade do ABS da vibração do quadro. São dois no suporte.' : id === 'p15.4' ? 'Luva de aço por dentro do coxim: o parafuso aperta nela, sem esmagar a borracha.' : f.funcao }]; }));
export const SOBRE_O_ABS = 'A unidade do ABS e o suporte também têm a forma tirada de fotos; a escala vem do parafuso banjo, de 14 mm, e pode errar uns 6 %. Qual mangueira vai em qual ligação vem do desenho da nota de treinamento da FI USD (versão anterior, com o painel de antes do TFT), que bate com a prancha 37 da UG2. <strong>São supostos</strong> o lugar exato da unidade, o caminho das mangueiras e dos cabos dos sensores perto dela e a altura da guia das mangueiras. O que há dentro da unidade (válvulas, bomba e motor) não é desenhado. ';
export const DO_ABS = new Set<string>(['abs.unidade', ...JUNTO_DO_ABS]);
/** O que o fluido atravessa dentro da unidade: só isto se tinge. */
export const COM_FLUIDO = /^(bloco|banjo_)/;

/** Carrega e entrega cada malha a quem é dono dela (`poe`); os quatro olhais ficam com a unidade, porque não viram com o guidão. Sem o arquivo, entra a forma simples. */
export function absNaCena(simples: Geometria, grupoDe: (id: string) => THREE.Object3D, poe: (id: string, m: THREE.Mesh, me: MaterialDeEstudio, onde: THREE.Object3D, nome?: string) => void, pronto: () => void) {
  const postas: { nome: string; m: THREE.Mesh; olhal: boolean }[] = [], lugar = new THREE.Matrix4().makeBasis(v3([1, 0, 0]), v3([0, 1, 0]), v3([0, 0, 1])).setPosition(v3(referencias().abs));
  const liso = (id: string, me: MaterialDeEstudio) => { me.mat.side = THREE.FrontSide; return id; };
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/abs-unidade.glb`, (gltf) => {
    const lista: THREE.Mesh[] = [], quadros = new Map<string, THREE.Group>(); gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_ABS[o.name]) lista.push(o); });
    for (const o of lista) {
      const p = PARTES_ABS[o.name], dono = DO_ABS.has(p.peca) ? p.peca : 'abs.unidade', me = material(p.cor, p.acab), m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat);
      let q = quadros.get(dono); if (!q) { q = new THREE.Group(); q.applyMatrix4(lugar); grupoDe(dono).add(q); quadros.set(dono, q); }
      poe(liso(dono, me), m, me, q, o.name); postas.push({ nome: o.name, m, olhal: dono !== p.peca });
    }
    pronto();
  }, undefined, () => { for (const f of simples.formas) { const me = material(simples.cor, 'fundido'); poe(liso('abs.unidade', me), malha(f, me.mat), me, grupoDe('abs.unidade')); } pronto(); });
  return {
    /** Quanto o sistema está separado, de 0 a 1: os olhais sobem com as mangueiras. */
    separar(ex: number) { for (const { nome, m, olhal } of postas) { const d = separarAbs(nome, ex); m.position.set(d[0] / 1000, d[1] / 1000, (d[2] + (olhal ? SOBE_MANGUEIRA * ex : 0)) / 1000); } },
  };
}
