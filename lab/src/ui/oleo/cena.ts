// A cena da lubrificação: as peças dos GLB de sempre no lugar delas na moto, o óleo que se enche, os vãos, as marcas e as setas. O que se move vem de ../../pecas/oleo-viva.ts
// e de ./conta.ts; aqui só se desenha. Metros na cena: X para a direita da moto, Y para cima, Z para trás. As peças ficam num grupo no referencial dos GLB (LUGAR_GLB).
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { CAMINHOS, giroOleo, INDICE_MOLA_OLEO, PARTES_OLEO, PONTOS_VAO, posMolaOleo, poseOleo, RASGOS, ROTOR, TELA, VALVULA, vaos, type ArquivoOleo, type P3, type Vao } from '../../pecas/oleo-viva';
import { geometriaOleo, refOleo } from '../../pecas/lubrificacao';
import { PARTES_VALV, poseValv } from '../../pecas/valv-viva';
import { LUGAR_MOTOR } from '../cambio-no-lugar';
import { esmaecer } from '../deslize';
import { comCorte, material, type Estudio, type MaterialDeEstudio } from '../estudio';
import { cortar, type Chamada } from '../mecanismo';
import { arredonda, fita, porArco, porForca, type Fita } from '../sentido';
import { malha } from '../tres';
import { PUXA, EMPURRA, S } from './conta';
import type { VerO } from './definicao';
import { oleo, peloCaminho, regua } from './liquido';
import { NOMES, type Lista, type NomeO } from './nomes';
import { aparencia, COR, doGlb, idDe, LUGAR_GLB, naCena } from './pecas';
import { separar } from './separar';

export interface QuadroO {
  dt: number; quente: boolean; olhar: VerO; /** quanto separar (0 a 1). */ abre: number; mover: Record<string, P3>; selecionada: string; lista: Lista | '';
  /** voltas do virabrequim já dadas, e quanto o pistão da válvula recuou (0 a 1). */ voltas: number; recuo: number; /** até onde o óleo chegou na régua. */ ate: number; anda: boolean;
  /** o vão acompanhado em destaque. */ marcado: boolean; /** quanto da sujeira já ficou presa (0 a 1), ou parada em −1. */ sujeira: number; marcas: boolean; /** setas de força e de caminho. */ setas: boolean; alivio: number; /** cresce de 0 a 1: o canal de volta acende até a entrada. */ volta: number;
}
interface Viva { nome: string; id: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial; op: number; onde: 'glb' | 'motor' | 'solta'; p0: THREE.Vector3 }
const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0);
const MOTOR = ['cilindro', 'cabecote', 'tampa', 'pistao', 'pino_pistao', 'biela', 'virabrequim'].filter((n) => PARTES_VALV[n]);
const CASCA_MOTOR: Record<string, number> = { cilindro: 0.14, cabecote: 0.1, tampa: 0.08, pistao: 0.45, pino_pistao: 0.45, biela: 0.6, virabrequim: 0.6 };
/** A tela fica mais baixa que a bomba e o filtro: o corte desce um degrau para passar pelo meio dela. */
const PLANO: Record<'bomba' | 'linha' | 'degrau', THREE.Plane> = { degrau: new THREE.Plane(new THREE.Vector3(0, -1, 0), doGlb([0, TELA[1] + 0.05, 0])[1] / 1000), bomba: new THREE.Plane(new THREE.Vector3(-1, 0, 0), doGlb([0, 0, VALVULA.z])[0] / 1000), linha: new THREE.Plane(new THREE.Vector3(0, -1, 0), doGlb([0, 0.05, 0])[1] / 1000) };
/** Que volumes de óleo são do filtro, depois do papel. */
const LIMPO = new Set(['oleo_filtro_dentro', 'oleo_boca', 'oleo_saida']);
const F = 90;   // eixo do filtro (mm, X dos GLB)

/** O lugar de cada ponto do óleo na régua, por volume. */
const REGUA: Record<string, (x: number, y: number, z: number) => number> = {
  oleo_entrada: (x) => S.tela + Math.max(0, x - (TELA[0] - 27)), oleo_tela: (_x, _y, z) => 8 + Math.max(0, Math.min(1, (z + 168) / 116)) * 115, oleo_tela_saida: () => S.puxa - 6,
  oleo_succao: peloCaminho(PUXA, S.puxa), oleo_rasgo_succao: () => S.bomba, oleo_rasgo_recalque: () => S.bomba + 14, oleo_retorno: () => S.bomba, oleo_alivio: () => S.empurra - 4,
  oleo_recalque: peloCaminho(EMPURRA, S.empurra), oleo_filtro_fora: (_x, _y, z) => S.fora + Math.max(0, Math.min(1, (z + 9) / 70)) * (S.pregas - S.fora),
  oleo_pregas: (x, y) => S.pregas + Math.max(0, Math.min(1, (20 - Math.hypot(x - F, y)) / 10)) * (S.dentro - S.pregas), oleo_filtro_dentro: (_x, _y, z) => S.dentro + Math.max(0, Math.min(1, (58 - z) / 65)) * 25,
  oleo_boca: () => S.sai - 6, oleo_saida: peloCaminho(CAMINHOS.sai.p, S.sai),
};

export function cenaOleo(est: Estudio) {
  const { cena, camera } = est, vivas = new Map<string, Viva>(), gG = new THREE.Group(), ate = { value: 1e6 };
  LUGAR_GLB.decompose(gG.position, gG.quaternion, gG.scale); cena.add(gG);
  const gMotor = new THREE.Group(); LUGAR_MOTOR.decompose(gMotor.position, gMotor.quaternion, gMotor.scale); cena.add(gMotor); cena.updateMatrixWorld(true);
  const guardar = (nome: string, m: THREE.Mesh, mat: THREE.MeshStandardMaterial, onde: Viva['onde'], pai: THREE.Object3D, id = idDe(nome), chave = nome) => {
    m.material = mat; m.frustumCulled = false; m.castShadow = m.receiveShadow = onde === 'glb' && !nome.startsWith('oleo'); pai.add(m); const v: Viva = { nome, id, m, mat, op: 0, onde, p0: m.position.clone() }; m.userData.viva = v; vivas.set(chave, v); return v;
  };
  const corDoOleo = (nome: string) => (LIMPO.has(nome) ? COR.limpo : COR.sujo);
  const peca = (nome: string, geo: THREE.BufferGeometry) => {
    if (PARTES_OLEO[nome].oleo) { regua(geo, REGUA[nome]); guardar(nome, new THREE.Mesh(geo), oleo(corDoOleo(nome), ate).mat, 'glb', gG); return; }
    const { cor, acab, risco } = aparencia(nome), me: MaterialDeEstudio = material(cor, acab, risco); if (PARTES_OLEO[nome].borracha) (me.mat.userData.secao as THREE.Color).set(0x15171b); if (nome.startsWith('rotor')) (me.mat.userData.secao as THREE.Color).set(cor); guardar(nome, new THREE.Mesh(geo), me.mat, 'glb', gG);
  };
  let faltam = 5;
  for (const a of ['bomba', 'motor', 'filtro', 'tela'] as ArquivoOleo[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/oleo-${a}.glb`, (g) => {
    const l: THREE.Mesh[] = []; g.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_OLEO[o.name]) l.push(o); }); for (const o of l) peca(o.name, o.geometry as THREE.BufferGeometry);
    if (!--faltam) marcar();
  });
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/valv-motor.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && MOTOR.includes(o.name)) l.push(o); });
    for (const o of l) { const me = material('#7b8491', 'fundido', 1); comCorte(me.mat, false); guardar(o.name, new THREE.Mesh(o.geometry), me.mat, 'motor', gMotor, o.name === 'pistao' || o.name === 'pino_pistao' ? 'motor.pistao' : o.name === 'biela' || o.name === 'virabrequim' ? `motor.${o.name}` : 'motor.cilindro', `motor_${o.name}`); } if (!--faltam) marcar(); });

  // ---------- Mola da válvula e o óleo que ocupa o lugar do pistão ----------
  const geoMola = new THREE.BufferGeometry(), atMola = new THREE.BufferAttribute(new Float32Array(posMolaOleo(0).length), 3); geoMola.setAttribute('position', atMola); geoMola.setIndex(INDICE_MOLA_OLEO);
  let molaEm = NaN; const porMola = (ab: number) => { if (Math.abs(ab - molaEm) < 0.002) return; molaEm = ab; posMolaOleo(ab).forEach((x, i) => { (atMola.array as Float32Array)[i] = x / 1000; }); atMola.needsUpdate = true; geoMola.computeVertexNormals(); }; porMola(0);
  peca('mola_alivio', geoMola);
  const geoAbre = new THREE.CylinderGeometry(0.0055, 0.0055, 1, 48).rotateZ(Math.PI / 2); regua(geoAbre, () => S.empurra - 4);
  const abre = new THREE.Mesh(geoAbre, oleo(COR.sujo, ate).mat); abre.position.set(0, VALVULA.y / 1000, VALVULA.z / 1000); abre.frustumCulled = false; gG.add(abre);

  // ---------- Os cinco vãos ----------
  const cheios = Array.from({ length: ROTOR.N + 1 }, () => {
    const g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(PONTOS_VAO * 12), 3), ix: number[] = [];
    for (let i = 0; i < PONTOS_VAO - 1; i++) { const a = 4 * i, b = a + 4; ix.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2, a, b + 1, a + 1, a, b, b + 1, a + 1, b + 1, b + 3, a + 1, b + 3, a + 3, a, a + 2, b + 2, a, b + 2, b); }
    g.setAttribute('position', at); g.setIndex(ix); regua(g, () => S.bomba + 8); const o = oleo(COR.puxa, ate), m = new THREE.Mesh(g, o.mat); m.frustumCulled = false; gG.add(m); return { at, mat: o.mat, m };
  });
  const pintaVao = (v: Vao, k: number, estadoDoVao: boolean, destaque: boolean, semDestaque: boolean) => {
    const { at, mat } = cheios[k], z0 = ROTOR.z0 / 1000, z1 = (ROTOR.z0 + ROTOR.h) / 1000;
    for (let i = 0; i < PONTOS_VAO; i++) { const [a, b] = v.dentro[i], [c, d] = v.fora[i]; at.setXYZ(4 * i, a / 1000, b / 1000, z0); at.setXYZ(4 * i + 1, c / 1000, d / 1000, z0); at.setXYZ(4 * i + 2, a / 1000, b / 1000, z1); at.setXYZ(4 * i + 3, c / 1000, d / 1000, z1); }
    at.needsUpdate = true; mat.color.set(estadoDoVao ? (v.oleo === 'puxado' ? COR.puxa : COR.empurra) : COR.sujo); if (semDestaque && !destaque) mat.color.lerp(BRANCO, 0.55); (mat.userData.secao as THREE.Color).copy(mat.color);
  };
  const BRANCO = new THREE.Color(0xeef0f4);
  /** O contorno preto do vão acompanhado, por cima de tudo. */
  const contorno = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PONTOS_VAO * 12), 3)); const ix: number[] = []; for (let i = 0; i < 2 * PONTOS_VAO; i++) { const a = 2 * i, b = 2 * ((i + 1) % (2 * PONTOS_VAO)); ix.push(a, b, b + 1, a, b + 1, a + 1); } g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COR.contorno, depthTest: false, transparent: true, side: THREE.DoubleSide })); m.renderOrder = 6; m.frustumCulled = false; gG.add(m); return m; })();
  function contornar(v: Vao) {
    const P = [...v.dentro, ...v.fora.slice().reverse()], at = contorno.geometry.getAttribute('position') as THREE.BufferAttribute, [cx, cy] = v.centro;
    P.forEach(([x, y], i) => { const d = Math.hypot(x - cx, y - cy) || 1, k = 1 + 0.55 / d; at.setXYZ(2 * i, x / 1000, y / 1000, 0.0084); at.setXYZ(2 * i + 1, (cx + (x - cx) * k) / 1000, (cy + (y - cy) * k) / 1000, 0.0084); }); at.needsUpdate = true;
  }
  // Os dois rasgos da face do motor, atrás dos rotores: tracejado.
  const rasgos = (['puxado', 'empurrado'] as const).map((k) => {
    const c = new THREE.CatmullRomCurve3(RASGOS[k].map(([x, y]) => new THREE.Vector3(x / 1000, y / 1000, 0.0086))), n = 40, lados: THREE.Vector3[][] = [[], []];
    for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), t = c.getTangentAt(i / n); lados[0].push(new THREE.Vector3(q.x - t.y * 0.0022, q.y + t.x * 0.0022, q.z)); lados[1].unshift(new THREE.Vector3(q.x + t.y * 0.0022, q.y - t.x * 0.0022, q.z)); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([...lados[0], ...lados[1], lados[0][0]]), new THREE.LineDashedMaterial({ color: COR.sentido, dashSize: 0.0016, gapSize: 0.001, depthTest: false, transparent: true })); l.computeLineDistances(); l.renderOrder = 5; gG.add(l); return l;
  });

  // ---------- As marcas de tinta nas três engrenagens e o arco do giro de cada uma ----------
  interface Marca { nome: string; m: THREE.Mesh; op: number }
  const marcas: Marca[] = [];
  let zero_ = 0.05;
  function marcar() {
    for (const [nome, r0, r1, z] of [['engrenagem_motor', 11.6, 21, 33.4], ['engrenagem_embreagem', 22, 55, 33], ['engrenagem_bomba', 9, 32.5, 32]] as const) {
      const g = new THREE.BoxGeometry((r1 - r0) / 1000, 0.0052, 0.0008).translate((r0 + r1) / 2000, 0, 0), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COR.tinta, transparent: true })); m.position.z = z / 1000; m.renderOrder = 2; vivas.get(nome)!.m.add(m); marcas.push({ nome, m, op: 0 });
    }
    alinhar(zero_);
  }
  /** Volta as três marcas para cima, com o giro em `voltas`. */
  function alinhar(voltas: number) { zero_ = voltas; const g = giroOleo(voltas); for (const x of marcas) x.m.rotation.z = Math.PI / 2 - poseOleo(x.nome, g, 0, 0).a; }
  const gArcos = new THREE.Group(); gArcos.rotation.y = -Math.PI / 2; gG.add(gArcos);
  const fArcos = [0, 1, 2].map(() => fita(gArcos, 1)), ARCOS: [nome: string, r: number, z: number, a0: number, anda: number][] = [['engrenagem_motor', 28, 45, -0.15, -1.9], ['engrenagem_embreagem', 73, 61, -0.15, 1.05], ['engrenagem_bomba', 40, 34, 3.0, -1.75]];

  // ---------- Setas dos caminhos e das forças (no referencial dos GLB) ----------
  const olho = new THREE.Vector3(), inv = new THREE.Quaternion();
  const caminho = (pts: P3[]) => arredonda(pts, 7);
  const F_ = {
    entrada: { f: fita(gG, 1), p: caminho([[-27, -20, 11], [-20, -16, 11], [-12, -9, 11], [-9.6, 0, 11]]), m: 1.15 }, saida: { f: fita(gG, 1), p: caminho([[10.5, 12, 11], [17, 9, 11], [22, 8, 11], [27, 8, 11]]), m: 1.15 },
    retorno: { f: fita(gG, 1), p: caminho([[2.8, 27.4, 11], [0.2, 26.5, 11], [-0.5, 22, 11], [-6, 17, 11], [-9.6, 10, 11], [-10.4, 2, 11]]), m: 1.25 },
    puxa: { f: fita(gG, 1), p: caminho(CAMINHOS.puxa.p.map(([x, y, z]) => [x, y + 4, z] as P3)), m: 1.3 }, empurra: { f: fita(gG, 1), p: caminho(CAMINHOS.empurra.p.map(([x, y, z]) => [x, y + 3.2, z] as P3)), m: 1.3 }, tela: { f: fita(gG, 1), p: caminho(([[0, 0.5, -132], [0, 0.5, -110], [-9, 0.5, -101], [-15, 0.5, -90]] as P3[]).map(([x, y, z]) => [x + TELA[0], y + TELA[1], z] as P3)), m: 1.3 }, sai: { f: fita(gG, 1), p: caminho([[90, 0.5, 40], [90, 0.5, 22], [90, 0.5, 4], [90, 0.5, -12]]), m: 1.3 },
  };
  const cruza = [[1, 18], [1, 44], [-1, 18], [-1, 44]].map(([s, z]) => ({ f: fita(gG, 1), p: caminho([[90 + 23.5 * s, 0.6, z], [90 + 16 * s, 0.6, z], [90 + 7 * s, 0.6, z]]) }));
  const fPistao = fita(gG, 1), fMola = fita(gG, 1);

  // ---------- A sujeira: pontos que chegam com o óleo, entram no filtro e param no lado de fora do papel ----------
  const NP = 90, pontos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.00105, 8, 6), new THREE.MeshBasicMaterial({ color: COR.particula, transparent: true, depthTest: false }), NP); pontos.renderOrder = 4; pontos.frustumCulled = false; gG.add(pontos);
  const M = new THREE.Matrix4(), chegada = new THREE.CatmullRomCurve3([[67.4, 0.4, -4], [67.4, 0.4, 8], [67.4, 0.4, 18], [67.6, 0.4, 26]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), acaso = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  let relogioSujeira = 0;
  function sujeira(dt: number, q: number, anda: boolean) {
    pontos.visible = q >= 0; if (!pontos.visible) { relogioSujeira = 0; return; } if (anda) relogioSujeira += dt;
    for (let i = 0; i < NP; i++) {
      const nasce = (i / NP) * 8, u = relogioSujeira - nasce, lado = i % 3 ? -1 : 1, z = 4 + 52 * acaso(i, 1), r = 20.1 + 1.1 * acaso(i, 2), rf = 22 + 2 * acaso(i, 3);
      let p: [number, number, number] | null = null;
      // Do lado de cá, vêm pelo canal e correm ao longo do papel; do outro lado chegam por trás, pela volta que o corte não mostra.
      if (lado < 0 && u > 0 && u < 0.9) { const c = chegada.getPoint(u / 0.9); p = [c.x, c.y, c.z]; }
      else if (u >= 0.9 && u < 2.3) { const k = (u - 0.9) / 1.4; p = [F + lado * rf, 0.4, lado < 0 ? 26 + (z - 26) * k : z]; }
      else if (u >= 2.3) { const k = Math.min(1, (u - 2.3) / 1.1); p = [F + lado * (rf + (r - rf) * k), 0.4, z]; }
      M.makeScale(p ? 1 : 0, p ? 1 : 0, p ? 1 : 0); if (p) M.setPosition(p[0] / 1000, p[1] / 1000, p[2] / 1000); pontos.setMatrixAt(i, M);
    }
    pontos.instanceMatrix.needsUpdate = true;
  }

  // ---------- As galerias depois do filtro, até quem precisa de óleo, e o interruptor ----------
  const R = refOleo(), iso = ([x, y, z]: number[]): P3 => naCena([x * 1000, y * 1000, z * 1000]), L1 = geometriaOleo();
  const tubo = (id: string) => (L1.find((g) => g.id === id)!.formas.find((f) => f.tipo === 'tubo') as { pontos: number[][] }).pontos.map(iso);
  const saida = doGlb([108, 62, -22.5]), K = iso(R.virabrequim), E_ = iso(R.embreagem), cab = tubo('oleo.galeria_cabecote'), bico = iso(R.bico);
  const GALERIAS: [id: string, chave: string, pts: P3[]][] = [
    ['oleo.galeria_virabrequim', 'virabrequim', [saida, [K[0] + 55, K[1] - 24, K[2] + 8], [K[0] + 82, K[1], K[2]], [K[0] + 40, K[1], K[2]]]],
    ['oleo.galeria_cabecote', 'cabecote', [saida, ...cab.slice(2)]],
    ['oleo.galeria_cambio', 'cambio', [saida, [saida[0] - 5, K[1] - 55, K[2]], [-35, K[1] - 45, -720], [E_[0] - 55, E_[1], E_[2]], [E_[0] - 20, E_[1], E_[2]]]],
    ['oleo.bico_pistao', 'bico', [[-35, K[1] - 45, -720], [-32, bico[1] - 38, bico[2] - 8], [bico[0], bico[1] - 8, bico[2]], [bico[0], bico[1] + 8, bico[2]]]],
  ];
  for (const [id, chave, pts] of GALERIAS) {
    const curva = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0] / 1000, p[1] / 1000, p[2] / 1000))), geo = new THREE.TubeGeometry(curva, 80, 0.0058, 14), L = curva.getLength() * 1000, a = new Float32Array(geo.attributes.position.count), base = S.resto + (chave === 'bico' ? 120 : 0);
    for (let i = 0; i < a.length; i++) a[i] = base + (Math.floor(i / 15) / 80) * L; geo.setAttribute('aS', new THREE.BufferAttribute(a, 1));
    guardar(chave, new THREE.Mesh(geo), oleo(COR.limpo, ate).mat, 'solta', cena, id);
  }
  L1.find((g) => g.id === 'oleo.interruptor')!.formas.forEach((f, i) => { const me = material(i > 1 ? '#3b4049' : '#c9a56a', i > 1 ? 'plastico' : 'latao', 1); guardar('interruptor', malha(f, new THREE.MeshBasicMaterial()), me.mat, 'solta', cena, 'oleo.interruptor', `interruptor_${i}`); });

  // ---------- Quanto de cada peça se vê ----------
  let q!: QuadroO, ex = 0, kBomba = 0, kLinha = 0;
  const mexido = () => Object.keys(q.mover).length > 0;
  const perto = (o: VerO) => o === 'bomba' || o === 'valvula', aoLongo = (o: VerO) => o === 'linha' || o === 'filtro';
  function opacidade(v: Viva): number {
    const { nome, onde } = v, o = q.olhar, solto = ex > 0.004 || q.abre > 0, eOleo = nome.startsWith('oleo');
    if (onde === 'motor') return solto || perto(o) || aoLongo(o) || (o === 'engrenagens' && /tampa|cabecote|cilindro/.test(nome)) ? 0 : CASCA_MOTOR[nome] * (o === 'engrenagens' ? 0.45 : 1);
    if (onde === 'solta') return solto || mexido() || q.lista === 'desmonta' || o !== 'tudo' ? 0 : 1;
    const a = PARTES_OLEO[nome].arquivo;
    if (solto) return eOleo ? 0 : 1;
    if ((mexido() || q.lista === 'desmonta') && eOleo) return 0;
    if (o === 'engrenagens') return a === 'motor' || (a === 'bomba' && !eOleo) ? 1 : 0;
    if ((a as string) === 'motor') return mexido() || q.lista === 'desmonta' ? 0.22 : 0;   // no caminho do óleo, as engrenagens grandes o esconderiam
    if (perto(o)) return a !== 'bomba' || /^parafuso|^oleo_recalque$|^oleo_succao$/.test(nome) || nome === 'trava' || nome === 'engrenagem_bomba' || (nome === 'oleo_retorno' && q.recuo < 0.28) ? 0 : 1;
    if (aoLongo(o)) return a === 'motor' ? 0 : 1;
    if (nome === 'alojamento_filtro' || nome === 'alojamento_tela' || nome === 'tampa_filtro') return mexido() ? 1 : 0.2;
    return 1;
  }
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.75; };
  const c0 = new THREE.Vector3(), aux = new THREE.Vector3(), zero = new THREE.Vector3(), Zc = new THREE.Vector3(0, 0, 1), andaM = new Map<string, THREE.Vector3>();

  function pintar(novo: QuadroO) {
    q = novo; const { dt, quente, olhar: o } = q, passo = (de: number, ateV: number, s: number) => (quente ? ateV : de + Math.sign(ateV - de) * Math.min(Math.abs(ateV - de), dt / s));
    ex = passo(ex, q.abre, q.abre > ex ? 6 : 3); ate.value = q.ate; porMola(q.recuo);
    const solto = ex > 0.004, corte = solto ? '' : perto(o) ? 'bomba' : aoLongo(o) ? 'linha' : ''; kBomba = passo(kBomba, +(corte === 'bomba'), 0.9); kLinha = passo(kLinha, +(corte === 'linha'), 0.9);
    // O corte avança: o plano vem de fora até o lugar dele.
    const P = PLANO; P.bomba.constant = doGlb([0, 0, VALVULA.z + 40 * (1 - kBomba)])[0] / 1000; P.linha.constant = doGlb([0, 0.05 + 45 * (1 - kLinha), 0])[1] / 1000; P.degrau.constant = P.linha.constant + TELA[1] / 1000;
    const g = giroOleo(q.voltas), ab = q.recuo;
    for (const v of vivas.values()) {
      const quer = opacidade(v); v.op = quente ? quer : quer > v.op ? Math.min(quer, esmaecer(v.op, true, dt)) : Math.max(quer, esmaecer(v.op, false, dt)); v.m.visible = v.op > 0.02; if (!v.m.visible) continue;
      const { nome, mat, onde } = v, eOleo = nome.startsWith('oleo') || onde === 'solta' && !nome.startsWith('interruptor'); opaco(mat, v.op); v.m.renderOrder = v.op < 0.999 ? 5 : 0; if (!eOleo) mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      if (onde === 'motor') { const p = poseValv(nome, { f: q.voltas * 360 }); v.m.quaternion.setFromAxisAngle(Zc, p.a); c0.set(...p.centro).divideScalar(1000); v.m.position.copy(c0).sub(aux.copy(c0).applyQuaternion(v.m.quaternion)).add(aux.set(...p.o).divideScalar(1000)); v.m.castShadow = false; continue; }
      const md = q.mover[v.id]; let ag = andaM.get(nome); if (!ag) andaM.set(nome, (ag = new THREE.Vector3())); ag.lerp(md && !/^alojamento|^face/.test(nome) ? aux.set(...md).divideScalar(1000) : zero, quente ? 1 : Math.min(1, dt * 6));
      if (onde === 'solta') continue;
      const planos = nome === 'malha_tela' ? null : kBomba > 0.001 && PARTES_OLEO[nome].arquivo === 'bomba' && !/^parafuso/.test(nome) ? [P.bomba] : kLinha > 0.001 && PARTES_OLEO[nome].arquivo !== 'motor' ? [PARTES_OLEO[nome].arquivo === 'tela' ? P.degrau : P.linha] : null; cortar(mat, planos); comCorte(mat, !!planos || nome.startsWith('oleo'));
      const pose = poseOleo(nome, g, ab, 0), d = ex > 0 ? separar(nome, ex) : null; v.m.rotation.z = pose.a; v.m.position.set((pose.o[0] + (d?.[0] ?? 0)) / 1000, (pose.o[1] + (d?.[1] ?? 0)) / 1000, (pose.o[2] + (d?.[2] ?? 0)) / 1000);
      if (ag.lengthSq() > 1e-10) v.m.position.add(aux.copy(ag).applyQuaternion(inv.copy(gG.quaternion).invert()));
    }
    // Os vãos, o contorno do que se acompanha e os rasgos.
    const V5 = vaos(q.voltas), ver = !solto && !mexido() && (perto(o) || aoLongo(o) || o === 'tudo'), estadoVao = perto(o);
    V5.forEach((v, k) => { const c = cheios[k]; c.m.visible = ver; if (!ver) return; pintaVao(v, k, estadoVao, k === 0, q.marcado); cortar(c.mat, kBomba > 0.001 ? [P.bomba] : kLinha > 0.001 ? [P.linha] : null); comCorte(c.mat, true); });
    contorno.visible = q.marcado && o === 'bomba' && kBomba > 0.95 && ver; if (contorno.visible) contornar(V5[0]);
    rasgos.forEach((l) => { l.visible = perto(o) && kBomba > 0.95 && ver; });
    abre.visible = ver && ab > 0.01; if (abre.visible) { abre.scale.x = Math.max(1e-5, (VALVULA.curso * ab) / 1000); abre.position.x = (VALVULA.frente - (VALVULA.curso * ab) / 2) / 1000; const m = abre.material as THREE.MeshStandardMaterial; cortar(m, kBomba > 0.001 ? [P.bomba] : kLinha > 0.001 ? [P.linha] : null); comCorte(m, true); opaco(m, 1); }
    // Marcas e arcos.
    for (const x of marcas) { x.op = passo(x.op, +(q.marcas && !solto), 0.4); x.m.visible = x.op > 0.02; (x.m.material as THREE.Material).opacity = x.op; }
    const arcos = q.marcas && !solto && !mexido(); ARCOS.forEach(([nome, r, z, a0, anda], i) => { const f = fArcos[i]; if (arcos) { f.comeca(); const c = poseOleo(nome, g, 0, 0).o; porArco(f, [c[1], -c[0]], z, r, a0, anda, COR.sentido, COR.claro, { meia: 2.4 }); } f.mostra(arcos, dt, quente); });
    camera.getWorldDirection(olho).applyQuaternion(inv.copy(gG.quaternion).invert());
    // Setas: cada uma só depois que o óleo chegou ali.
    const vivo = !solto && !mexido() && q.setas, seta = (x: { f: Fita; p: THREE.Vector3[]; m?: number }, sim: boolean, cor: number = COR.claro, borda: number = COR.sentido, ateMm = 1e4) => { if (sim) porForca(x.f, x.p, ateMm, olho, [], cor, x.m ?? 1.3, borda); x.f.mostra(sim, dt, quente); };
    const b = vivo && o === 'bomba' && kBomba > 0.95; seta(F_.entrada, b, COR.sujo, COR.claro); seta(F_.saida, b, COR.sujo, COR.claro);
    seta(F_.retorno, vivo && perto(o) && q.volta > 0, COR.sujo, COR.claro, q.volta * 34);
    const l = vivo && o === 'linha' && kLinha > 0.95; seta(F_.tela, l && q.ate > S.puxa - 30); seta(F_.puxa, l && q.ate > S.bomba); seta(F_.empurra, l && q.ate > S.fora); seta(F_.sai, vivo && aoLongo(o) && kLinha > 0.95 && q.ate > S.resto);
    for (const x of cruza) { const sim = vivo && o === 'filtro' && kLinha > 0.95; if (sim) porForca(x.f, x.p, 1e4, olho, [], COR.claro, 1.1, COR.sentido); x.f.mostra(sim, dt, quente); }
    const fz = vivo && o === 'valvula' && kBomba > 0.95, frente = VALVULA.frente - VALVULA.curso * ab, forca = 7 + 6 * q.alivio;
    // As duas forças desenhadas no próprio pistão: o óleo empurra a frente dele, a mola empurra o fundo.
    if (fz) { porForca(fPistao, arredonda([[frente + forca, VALVULA.y, 11], [frente - 0.5, VALVULA.y, 11]]), 100, olho, [], COR.forca, 1.05, COR.claro); porForca(fMola, arredonda([[frente - 17, VALVULA.y, 11], [frente - 4.5, VALVULA.y, 11]]), 100, olho, [], COR.mola, 1.05, COR.claro); }
    fPistao.mostra(fz, dt, quente); fMola.mostra(fz, dt, quente);
    sujeira(dt, o === 'filtro' && !solto && !mexido() && kLinha > 0.95 ? q.sujeira : -1, q.anda);
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects([...vivas.values()].filter((v) => v.m.visible && v.op > 0.3).map((v) => v.m), false).filter((h) => { const pl = (h.object.userData.viva as Viva).mat.clippingPlanes; return !pl?.length || pl.some((p) => p.distanceToPoint(h.point) >= 0); });
    const b = a.find((h) => (h.object.userData.viva as Viva).onde !== 'motor') ?? a[0]; return b ? { id: (b.object.userData.viva as Viva).id, ponto: b.point } : null;
  }
  const spans = new Map<NomeO, HTMLElement>(); function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => { const id = idNome(x); if (id) selecionar(id); }); spans.set(x, d); } }
  const SOLTOS: Record<string, string> = { '@entrada': 'oleo.galeria_succao', '@saida': 'oleo.galeria_recalque', '@furo': 'oleo.valvula_alivio', '@retorno': 'oleo.valvula_alivio', '@porta': 'oleo.valvula_alivio', '@sujo': 'oleo.filtro', '@limpo': 'oleo.filtro', '@boca': 'oleo.filtro', '@filtro': 'oleo.filtro', '@bomba': 'oleo.bomba', '@tela': 'oleo.tela', '@virabrequim': 'oleo.galeria_virabrequim', '@cabecote': 'oleo.galeria_cabecote', '@cambio': 'oleo.galeria_cambio', '@bico': 'oleo.bico_pistao', '@interruptor': 'oleo.interruptor' };
  const idNome = (n: NomeO) => SOLTOS[n.parte] ?? idDe(n.parte);
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if (ex > 0.004 && ex < 0.97) return []; const lista = ex >= 0.97 ? 'aberta' : q.lista, out: Chamada[] = [];
    for (const n of NOMES) {
      if (!lista || !n.l.includes(lista) || (n.largo && estreita)) continue; const d = spans.get(n)!, s = n.s?.({ aberta: q.recuo > 0.3 }) ?? ''; if ((d.dataset.estado ?? '') !== s) { d.dataset.estado = s; d.innerHTML = s ? `${n.t}<i class="ol-estado">: ${s}</i>` : n.t; } d.classList.toggle('sel', !!q.selecionada && idNome(n) === q.selecionada);
      let em = n.em;
      if (n.l.includes('motor') || n.l.includes('desmonta')) { if (lista === 'desmonta') { const md = q.mover[idNome(n)]; if (md) em = [em[0] + md[0], em[1] + md[1], em[2] + md[2]]; } out.push(...projeta(d, new THREE.Vector3(em[0] / 1000, em[1] / 1000, em[2] / 1000))); continue; }
      if (!n.parte.startsWith('@')) {
        const v = vivas.get(n.parte); if (!v || v.op < 0.1) continue; const k = ex > 0 ? separar(n.parte, ex) : [0, 0, 0], x = n.parte === 'pistao_alivio' ? -VALVULA.curso * q.recuo : 0; em = [em[0] + k[0] + x, em[1] + k[1], em[2] + k[2]];
        if (n.parte === 'trava') { const a = giroOleo(q.voltas).eixo; em = [n.em[0] * Math.cos(a), n.em[0] * Math.sin(a), em[2]]; }
      }
      out.push(...projeta(d, gG.localToWorld(new THREE.Vector3(em[0] / 1000, em[1] / 1000, em[2] / 1000))));
    }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, alinhar, pronta: () => faltam === 0, aberta: () => ex, cortada: () => Math.max(kBomba, kLinha) };
}
