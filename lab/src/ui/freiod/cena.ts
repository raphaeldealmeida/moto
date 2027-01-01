// A cena do freio dianteiro: as peças modeladas das fotos no lugar delas, o fluido, as mangueiras que acendem, as setas e os cortes.
// O que acontece com cada posição da manete vem de ../../pecas/freio-vivo.ts; aqui só se desenha. Milímetros da cena: o `v3` de ../tres.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { refDirecao } from '../../pecas/direcao';
import { esc, soma, type V3 } from '../../pecas/freio-d';
import { CAUDA, FUNDO_MESTRE, FUNDO_PINCA, MOLA_M, PARTES, PIVO, PONTA_MESTRE, torcao, torce, XP, type Arquivo, type Estado } from '../../pecas/freio-vivo';
import { absNaCena, COM_FLUIDO, DO_ABS } from '../abs-na-cena';
import { esmaecer } from '../deslize';
import { clarao, comCorte, material, type Acabamento, type Estudio, type MaterialDeEstudio } from '../estudio';
import { fioAceso, luz } from '../fio-aceso';
import { cortar, seta, type Chamada } from '../mecanismo';
import type { P3 } from '../sistema/definicao';
import { girarEmYMoto, malha, v3 } from '../tres';
import { N, PRESSAO_MAX, type Valores } from './conta';
import { RODA } from './roda';
import { separar } from './separar';
import { mm, PECAS_D, r, type NomeSeta, type VerD } from './definicao';

const DO_MESTRE = 'freio.d.cilindro_mestre', PINCA = 'freio.d.pinca', M1 = 'freio.d.mangueira_mestre_abs', M2 = 'freio.d.mangueira_abs_pinca';
/** O que o corte da pinça atravessa. */
const DA_PINCA = [PINCA, 'freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa', 'freio.d.disco', 'freio.d.suporte', 'freio.d.pino', 'freio.d.mola', 'freio.d.travas', 'freio.d.sangrador', 'freio.d.banjo'];
const FREIO = PECAS_D.filter((g) => !g.lugar).map((g) => g.id), ABS = [...DO_ABS], DIRECAO = PECAS_D.filter((g) => /^(direcao|garfo)/.test(g.id)).map((g) => g.id);
/** De perto, só isto fica em cena; de longe, o que está aqui fica cheio e o resto, translúcido. */
const PERTO = { pinca: new Set([...DA_PINCA, 'abs.fonica_d', 'abs.sensor_d', 'freio.d.parafusos_pinca', 'garfo.tubos', 'roda.d']), mestre: new Set([DO_MESTRE, 'freio.d.manete', M1]) };
const CHEIO: Record<VerD, Set<string>> = {
  tudo: new Set(FREIO), pinca: PERTO.pinca, mestre: PERTO.mestre, freio: new Set([...FREIO, 'garfo.tubos']), fluido: new Set([DO_MESTRE, 'freio.d.manete', M1, ...ABS, M2, 'freio.d.banjo', PINCA, 'freio.d.pistoes', 'freio.d.sangrador']),
  abs: new Set([DO_MESTRE, 'freio.d.manete', M1, ...ABS, M2, 'abs.sensor_d', 'abs.fonica_d', PINCA]), roda: new Set(['roda.d', 'roda.d.eixo', 'freio.d.disco', 'abs.fonica_d']), direcao: new Set([...DIRECAO, 'roda.d', 'roda.d.eixo', 'quadro.tanque']),
};
const FRACO = 0.12, SOMBRA = 0.05, VIDRO = 0.3, APAGA = new THREE.Color(0), REALCE = new THREE.Color(0x4a2c10), DENTRO_IDS = new Set(['freio.d.pistoes', 'freio.d.pastilha_pistao', 'freio.d.pastilha_fixa']);

/** Nomes de perto: onde a linha toca a peça (mm, no referencial dela), com e sem corte. `largo`: só com espaço de sobra. `perto`: no corte, só bem de perto. */
interface Nome { t: string; parte: string; em: P3; corte?: P3 | null; so?: 'corte' | 'aberta' | 'fechada'; perto?: true; longe?: true; largo?: true; /** só fora do passeio, para não cobrir o que o passo mostra. */ livre?: true; /** a força que passa por aqui agora (N), escrita ao lado do nome. */ forca?: (v: Valores) => number }
const NOMES: Record<'pinca' | 'mestre', Nome[]> = {
  pinca: [
    { t: 'Pinça', parte: 'metade_pistoes', em: [20, 30, 24], corte: [XP, 33, 14], so: 'fechada', longe: true }, { t: 'Metade dos pistões', parte: 'metade_pistoes', em: [20, 30, 24], so: 'aberta' }, { t: 'Metade da roda', parte: 'metade_roda', em: [20, 34, -12], so: 'aberta' },
    { t: 'Parafuso no garfo', parte: 'arruela_0', em: [50.7, -22.4, 41], corte: null, so: 'fechada', largo: true }, { t: 'Suporte', parte: 'suporte', em: [30, -38, 33], corte: [XP, -56, 28] },
    { t: 'Pino-guia', parte: 'guia_0', em: [48, 18, 46], so: 'aberta' }, { t: 'Pino-guia', parte: 'guia_1', em: [-9, -26, 38], so: 'corte', longe: true }, { t: 'Capa do pino-guia', parte: 'capa_0', em: [48, 18, 58], corte: null, so: 'fechada', largo: true },
    { t: 'Disco', parte: 'pista', em: [100, 98, 2.5], so: 'fechada', corte: null }, { t: 'Disco', parte: 'pista', em: [0, 0, 0], corte: [XP, 114, 0], so: 'corte', longe: true }, { t: 'Disco', parte: 'pista', em: [-70, 124, 2.5], so: 'aberta' },
    { t: 'Pastilha do pistão', parte: 'pastilha_pistao_atrito', em: [18, 9, 8], corte: [XP, 6, 8], longe: true }, { t: 'Outra pastilha', parte: 'pastilha_fixa_atrito', em: [18, 9, -8], corte: [XP, 6, -8], longe: true },
    { t: 'Pistões', parte: 'pistao_1', em: [XP, 13, 25], corte: null }, { t: 'Pistão', parte: 'pistao_1', em: [0, 0, 0], corte: [XP, -12.4, 27], so: 'corte', longe: true }, { t: 'Pistão', parte: 'pistao_1', em: [0, 0, 0], corte: [XP, 12, 20], so: 'corte', perto: true },
    { t: 'Borracha que segura o fluido', parte: 'vedador_1', em: [XP, 15.9, 25.5], corte: [XP, 14.7, 25.6], perto: true }, { t: 'Borracha contra poeira', parte: 'guarda_po_0', em: [-XP, -15.5, 20], so: 'aberta', largo: true }, { t: 'Borracha contra poeira', parte: 'guarda_po_1', em: [XP, 15, 20], so: 'corte', perto: true, largo: true },
    { t: 'Canal da borracha', parte: 'metade_pistoes', em: [XP, 15.7, 22.9], so: 'corte', perto: true, largo: true },
    { t: 'Sangrador', parte: 'sangrador', em: [44, 36, 12], corte: null, largo: true }, { t: 'Entrada da mangueira', parte: 'banjo', em: [-43, 32, 6], corte: null, largo: true }, { t: 'Parafuso das metades', parte: 'parafuso_metades_1', em: [27, 30, -10], so: 'aberta', largo: true },
    { t: 'Mola das pastilhas', parte: 'mola', em: [12, 20.3, 0], so: 'aberta', largo: true }, { t: 'Pino das pastilhas', parte: 'pino', em: [-42, 14.8, 0], so: 'aberta', largo: true }, { t: 'Fluido', parte: '_pinca', em: [0, 0, 0], so: 'corte' },
  ],
  mestre: [
    { t: 'Aqui os dedos puxam', parte: 'manete', em: [33, -120, 6], forca: (v) => v.mao }, { t: 'Manete', parte: 'manete', em: [30, -46, 6] }, { t: 'Eixo da manete', parte: 'pivo', em: [20, -20, 12] }, { t: 'Cilindro da manete', parte: 'corpo_mestre', em: [-8.5, 4, -3], corte: [0, 10, -8.5], livre: true },
    { t: 'Pistão da manete', parte: 'pistao_mestre', em: [0, -4, 6], corte: [0, -3, 0], forca: (v) => v.mestre }, { t: 'Reservatório', parte: '_reserva', em: [0, 0, 0], so: 'corte' }, { t: 'Furinho do reservatório', parte: 'corpo_mestre', em: [0, 8.4, 9.5], so: 'corte', livre: true }, { t: 'Tampa do reservatório', parte: 'tampa', em: [0, 20, 32], corte: null, largo: true },
    { t: 'Mola', parte: 'mola_mestre', em: [0, 36, 4.4], so: 'corte', largo: true }, { t: 'Saída para a mangueira', parte: 'saida_mangueira', em: [0, 54, 8], largo: true }, { t: 'Fluido', parte: '_mestre', em: [0, 0, 0], so: 'corte' },
  ],
};
/** Estas só se veem com a peça cortada ou aberta. */
const POR_DENTRO = new Set(['pistao_1', 'vedador_1', 'pastilha_pistao_atrito', 'pastilha_fixa_atrito', 'pistao_mestre']);

export interface QuadroD {
  dt: number; quente: boolean; m: number; s: Estado; v: Valores; /** o ABS está aliviando agora. */ abs: boolean; giro: number; /** quanto a manete anda por segundo. */ ritmo: number; anda: boolean; /** até onde o percurso do fluido já acendeu (0 a 1); nulo: inteiro. */ frente: number | null;
  perto: 'pinca' | 'mestre' | null; ver: VerD; corte: string; /** quanto cada conjunto deve estar aberto, de 0 a 1. */ abre: { pinca: number; mestre: number; sistema: number }; mover: Record<string, P3>; /** guidão virado até o batente. */ esterca: boolean; passeio: boolean;
  setas: readonly NomeSeta[]; selecionada: string;
}

export function cenaFreioD(est: Estudio) {
  const { cena, camera } = est;
  interface Item { grupo: THREE.Group; vis: number; veu: number; anda: THREE.Vector3; explode: THREE.Vector3; lugar: boolean }
  const itens = new Map<string, Item>(), malhas: { m: THREE.Mesh; me: MaterialDeEstudio; id: string; nome?: string }[] = [];
  const base3 = (x: V3, y: V3, z: V3, pos: V3) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z)).setPosition(v3(pos)), Yl: V3 = [0, r.lado, 0];
  const QUADRO: Record<Arquivo, THREE.Matrix4> = { pinca: base3(r.t, r.c, Yl, r.centroPinca), disco: base3(r.t, r.c, Yl, [r.eixoRoda[0], r.yDisco, r.eixoRoda[2]]), mestre: base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.mestre) };
  const naCena = (a: Arquivo, p: P3) => new THREE.Vector3(p[0], p[1], p[2]).multiplyScalar(0.001).applyMatrix4(QUADRO[a]);
  const poe = (id: string, m: THREE.Mesh, me: MaterialDeEstudio, onde: THREE.Object3D, nome?: string) => { m.userData.peca = id; m.castShadow = !itens.get(id)!.lugar; onde.add(m); malhas.push({ m, me, id, nome }); };

  // ---------- Peças simples (lugar, ABS, sensor, parafusos do garfo) e detalhadas ----------
  const VIVAS_IDS = new Set(Object.values(PARTES).map((p) => p.peca));
  const FEITIO: Record<string, [Acabamento, string?]> = { 'garfo.tubos': ['aco'], 'roda.d.eixo': ['aco'], 'freio.d.parafusos_pinca': ['aco'], 'direcao.coluna': ['aco'], 'direcao.rolamentos': ['latao'], 'direcao.mesa_superior': ['fundido', '#565d68'], 'direcao.mesa_inferior': ['fundido', '#565d68'], 'direcao.guidao': ['escuro'] };
  for (const g of PECAS_D) {
    const grupo = new THREE.Group(); cena.add(grupo); itens.set(g.id, { grupo, vis: 0, veu: 1, anda: new THREE.Vector3(), explode: v3(g.explosao), lugar: g.lugar });
    if (g.id === M1 || g.id === M2 || g.id === 'roda.d' || DO_ABS.has(g.id)) continue;   // as mangueiras são fios que acendem; a roda e a unidade do ABS vêm do GLB
    const [acab, cor] = FEITIO[g.id] ?? ['plastico'];
    for (const f of g.formas) { if (VIVAS_IDS.has(g.id) && !(g.id === 'abs.sensor_d' && f.tipo === 'tubo')) continue; const me = material(cor ?? g.cor, acab); me.mat.side = THREE.FrontSide; poe(g.id, malha(f, me.mat), me, grupo); }
  }
  const quadroDe = (a: Arquivo, id: string) => { const q = new THREE.Group(); q.applyMatrix4(QUADRO[a]); itens.get(id)!.grupo.add(q); return q; };
  const vivas = new Map<string, THREE.Mesh>(), ACAB = (nome: string): Acabamento => (/vedador|guarda_po|labio|capa/.test(nome) ? 'plastico' : /atrito|placa|aranha|tampa/.test(nome) ? 'escuro' : /^(metade|suporte|corpo|manete|bracadeira)/.test(nome) ? 'fundido' : 'aco');
  let faltam = 5; const abs = absNaCena(PECAS_D.find((g) => g.id === 'abs.unidade')!, (id) => itens.get(id)!.grupo, poe, () => { faltam--; });
  for (const arquivo of ['pinca', 'disco', 'mestre'] as Arquivo[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/freio-d-${arquivo}.glb`, (gltf) => {
    const quadros = new Map<string, THREE.Group>(), lista: THREE.Mesh[] = []; gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES[o.name]) lista.push(o); });
    for (const o of lista) {
      const p = PARTES[o.name]; if (!quadros.has(p.peca)) quadros.set(p.peca, quadroDe(arquivo, p.peca));
      const me = material(p.cor, ACAB(o.name), ['pistao', 'pastilhaPistao', 'pistaoMestre'].includes(p.anda) || o.name === 'metade_roda' ? -1 : 1), m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat); me.onda.cor.set(0xe0301e);
      if (/vedador|guarda_po|labio/.test(o.name)) (me.mat.userData.secao as THREE.Color).set(0x3d434c);   // borracha escura também na seção, mas não preta: a deformação tem de aparecer
      poe(p.peca, m, me, quadros.get(p.peca)!, o.name); vivas.set(o.name, m);
    }
    faltam--;
  });

  // Roda detalhada (ref/blender/roda_d_ug2.py): já sai girada para as orelhas caírem nos furos da aranha do disco. Se o arquivo não vier, ficam as formas simples.
  const naRoda = (m: THREE.Mesh, [c, acab]: [string, Acabamento], onde: THREE.Object3D) => { const me = material(c, acab); me.mat.side = THREE.FrontSide; m.material = me.mat; poe('roda.d', m, me, onde); };
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/roda-d.glb`, (gltf) => {
    const q = new THREE.Group(), lista: THREE.Mesh[] = []; q.applyMatrix4(base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.eixoRoda)); itens.get('roda.d')!.grupo.add(q);
    gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh && RODA[o.name]) lista.push(o); });
    for (const o of lista) naRoda(new THREE.Mesh(o.geometry as THREE.BufferGeometry), RODA[o.name], q);
    faltam--;
  }, undefined, () => { PECAS_D.find((g) => g.id === 'roda.d')!.formas.forEach((f, i) => naRoda(malha(f, new THREE.MeshStandardMaterial()), RODA[i ? 'aro_d' : 'pneu_d'], itens.get('roda.d')!.grupo)); faltam--; });

  // ---------- Fluido, clarões, setas e o eixo de direção ----------
  const FRIO = new THREE.Color(0xf2b632), QUENTE = new THREE.Color(0xe0301e), cor = new THREE.Color();
  const fluido = (id: string, a: Arquivo, g: THREE.BufferGeometry) => { const me = material(FRIO, 'plastico'), m = new THREE.Mesh(g, me.mat); poe(id, m, me, quadroDe(a, id)); m.castShadow = false; return { m, me }; };
  const cil = (raio: number) => new THREE.CylinderGeometry(raio / 1000, raio / 1000, 0.001, 64), fPinca = [-XP, XP].map((x) => ({ x, ...fluido(PINCA, 'pinca', cil(13.45).rotateX(Math.PI / 2)) })), fMestre = fluido(DO_MESTRE, 'mestre', cil(6.4)), fReserva = fluido(DO_MESTRE, 'mestre', new THREE.BoxGeometry(0.0335, 0.0485, 0.0105)); fReserva.m.position.set(0.0015, 0.017, 0.0175);
  const toques = [2.6, -2.6].map((z) => { const c = clarao('#ff8a2a', 0.014); c.position.copy(naCena('pinca', [XP, 4, z])); cena.add(c); return c; });
  const S = (a: Arquivo, de: P3, ate: P3, raio: number, c?: number) => seta(naCena(a, de), naCena(a, ate), raio, c), setas: Record<NomeSeta, THREE.Group[]> = {
    pistao: [S('pinca', [XP, 0, 36], [XP, 0, 14], 0.0012)], pinca: [S('pinca', [XP, 45, -10], [XP, 45, 22], 0.0011, 0xcf7a30), S('pinca', [XP, -9, -44], [XP, -9, -22], 0.0011, 0xcf7a30)],
    borrachaVai: [S('pinca', [XP, 11.2, 31], [XP, 11.2, 19], 0.0005)], borrachaVolta: [S('pinca', [XP, 11.2, 19], [XP, 11.2, 31], 0.0005, 0x2f6fd0)], manete: [S('mestre', [66, -96, 6], [40, -96, 6], 0.0014)],
  };
  for (const s of Object.values(setas).flat()) { s.visible = false; cena.add(s); }
  // Eixo de direção, tracejado até o chão: mostra a inclinação do garfo (cáster) e a distância até o ponto de contato (trail).
  const eixoDir = (() => { const g = new THREE.BufferGeometry().setFromPoints([v3(refDirecao().pontoNoSolo), v3(soma(refDirecao().pontoNoSolo, esc(r.u, 1.08)))]), l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0x2f7fd0, dashSize: 0.02, gapSize: 0.015, transparent: true })); l.computeLineDistances(); cena.add(l); return l; })();

  // ---------- Mangueiras: o próprio tubo acende com a pressão ----------
  // A primeira sai da conexão do cilindro da manete (a peça modelada); o resto do caminho é o do catálogo de posições.
  const pontos = (id: string): V3[] => { const f = PECAS_D.find((g) => g.id === id)!.formas[0]; if (f.tipo !== 'tubo') throw new Error(id); return f.pontos; }, daConexao = (x: number, y: number, z: number): V3 => soma(r.mestre, [x / 1000, y / 1000, z / 1000]);
  const ENTRE = 170, LUZ = luz('255,90,60'), AZUL = luz('60,155,255'), AMARELA = luz('255,190,50');
  const tubos = [[M1, [daConexao(-17, 53.5, 0), daConexao(-34, 54, -6), daConexao(-52, 60, -45), ...pontos(M1).slice(2)]], [M2, pontos(M2)]].map(([id, p]) => { const f = fioAceso(cena, { cor: '#3a3f47', r: 4.5, p: (p as V3[]).map(mm) }, ENTRE); f.m.userData.peca = id; f.m.material.color.set(0x4a4f58); return { id: id as string, f, desloca: 0 }; });
  const PERCURSO = tubos[0].f.q.L + tubos[1].f.q.L;

  // ---------- Cortes: na pinça, de través pelo meio do pistão de cima (sai o lado de cima); no mestre, ao comprido (sai a metade de trás) ----------
  const plano = (n: V3, em: V3) => new THREE.Plane().setFromNormalAndCoplanarPoint(v3(n).normalize(), v3(em)), CORTE = {
    pinca: { p: plano(esc(r.t, -1), soma(r.centroPinca, esc(r.t, (XP + 0.15) / 1000))), c: 0, k: 0, fora: 0.14, tem: new Set(DA_PINCA) }, mestre: { p: plano([1, 0, 0], r.mestre), c: 0, k: 0, fora: 0.055, tem: new Set([DO_MESTRE]) },
  };
  for (const x of Object.values(CORTE)) x.c = x.p.constant;
  const corteDe = (id: string) => Object.values(CORTE).find((x) => x.k > 0.004 && x.tem.has(id));

  // ---------- Quadro ----------
  const ex = { pinca: 0, mestre: 0, sistema: 0 }, zero = new THREE.Vector3(), qId = new THREE.Quaternion(), aux = new THREE.Vector3(), PE = v3(refDirecao().pontoNoSolo), GARFO = v3(r.u).normalize(), qVira = new THREE.Quaternion(); let torAgora = 0, vira = 0, q!: QuadroD;
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };
  function pintar(novo: QuadroD) {
    q = novo; const { s, v, dt } = q, k = q.quente ? 1 : Math.min(1, dt * 6), aberto = ex.pinca > 0.05 || q.corte === 'pinca' || q.abre.pinca > 0;
    for (const n of ['pinca', 'mestre', 'sistema'] as const) { const d = q.abre[n] - ex[n]; ex[n] += Math.sign(d) * Math.min(Math.abs(d), q.quente ? 1 : dt / (d > 0 ? 3.4 : 1.8)); }   // devagar, para se ver a ordem da desmontagem
    for (const [n, x] of Object.entries(CORTE)) { x.k = q.quente ? +(q.corte === n) : Math.max(0, Math.min(1, x.k + (q.corte === n ? dt : -dt) / 1.1)); x.p.constant = x.c + x.fora * (1 - x.k * x.k * (3 - 2 * x.k)); }
    vira += ((q.esterca ? 0.45 : 0) - vira) * Math.min(1, dt * 2.5); if (vira < 1e-3 && !q.esterca) vira = 0; qVira.setFromAxisAngle(GARFO, vira);

    // Quem aparece, quanto, e para onde vai.
    for (const [id, it] of itens) {
      const mostra = q.perto ? PERTO[q.perto].has(id) && !((id === 'garfo.tubos' || id === 'freio.d.parafusos_pinca') && aberto) && !(id === 'roda.d' && q.corte === 'pinca') : id !== 'quadro.tanque' || q.ver === 'direcao', cheio = q.perto ? !it.lugar : CHEIO[q.ver].has(id);
      it.vis = q.quente ? +mostra : esmaecer(it.vis, mostra, dt); it.veu += ((cheio ? (id === 'quadro.tanque' ? VIDRO : 1) : it.lugar ? SOMBRA + (q.perto ? 0.13 : 0) : FRACO) - it.veu) * k; it.grupo.visible = it.vis > 0.02;
      const m = q.mover[id], simples = !VIVAS_IDS.has(id); aux.copy(it.explode).multiplyScalar(simples ? ex.sistema : 0); if (m) aux.add(new THREE.Vector3(m[0], m[1], m[2]).multiplyScalar(0.001)); it.anda.lerp(aux, k);
      if (id === 'roda.d') girarEmYMoto(it.grupo, r.eixoRoda, q.giro, zero, qId, it.anda); else { it.grupo.position.copy(it.anda); it.grupo.quaternion.identity(); }
      if (vira && id !== 'quadro.tanque' && !DO_ABS.has(id)) { it.grupo.position.sub(PE).applyQuaternion(qVira).add(PE); it.grupo.quaternion.premultiply(qVira); }   // a frente vira inteira em volta do eixo de direção
    }
    for (const { m, me, id, nome } of malhas) {
      const it = itens.get(id)!, c = nome === 'saida_mangueira' ? undefined : corteDe(id); opaco(me.mat, it.vis * it.veu); m.renderOrder = me.mat.opacity < 0.999 ? 5 : 0;
      cortar(me.mat, c ? [c.p] : null); comCorte(me.mat, !!c); me.mat.emissive.copy(id === q.selecionada && !it.lugar ? REALCE : APAGA);
      if (nome?.startsWith('vedador')) me.mat.color.set(CORTE.pinca.k > 0.5 ? 0x5a6068 : 0x3c424b);        // no corte, parede mais clara que a seção, para se ver a borracha entortar
    }
    eixoDir.visible = !q.perto && q.ver === 'direcao';

    // Cada peça com quem ela anda (pecas/freio-vivo.ts).
    const abreDe = (a: Arquivo) => Math.max(ex.sistema, a === 'mestre' ? ex.mestre : ex.pinca);
    for (const [nome, m] of vivas) {
      const p = PARTES[nome], d = separar(nome, s, abreDe(p.arquivo)); m.position.set(d[0], d[1], d[2]).multiplyScalar(0.001);
      if (p.anda === 'roda') m.rotation.z = r.lado * q.giro;
      if (nome === 'manete') { const c = Math.cos(s.angulo), sn = Math.sin(s.angulo), [px, py] = [PIVO[0] / 1000, PIVO[1] / 1000]; m.rotation.z = -s.angulo; m.position.x += px - (c * px + sn * py); m.position.y += py - (c * py - sn * px); }
      if (nome === 'mola_mestre') { const e = (MOLA_M.fim - MOLA_M.ini - s.curso) / (MOLA_M.fim - MOLA_M.ini); m.scale.y = e; m.position.y += (MOLA_M.fim * (1 - e)) / 1000; }
    }
    abs.separar(ex.sistema);
    const tor = abreDe('pinca') > 0.03 ? 0 : torcao(s);
    if (Math.abs(tor - torAgora) > 0.004 && vivas.has('vedador_1')) {
      torAgora = tor; for (const [nome, x] of [['vedador_0', -XP], ['vedador_1', XP]] as const) {
        const m = vivas.get(nome)!, pos = m.geometry.getAttribute('position') as THREE.BufferAttribute, z0 = (m.userData.z0 ??= Float32Array.from({ length: pos.count }, (_, i) => pos.getZ(i))) as Float32Array;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, z0[i] + (tor ? torce(Math.hypot(pos.getX(i) * 1000 - x, pos.getY(i) * 1000), s) / 1000 : 0)); pos.needsUpdate = true;
      }
    }

    // Fluido e força: avermelham com a pressão. A peça por onde a força passa se tinge, e o contato brilha.
    const press = Math.min(1, v.pDepois / 50e5), pressM = Math.min(1, v.pAntes / 50e5), tinge = (f: { m: THREE.Mesh; me: MaterialDeEstudio }, p: number, tem: boolean) => { f.m.visible = tem; f.me.mat.color.copy(cor.copy(FRIO).lerp(QUENTE, p)); (f.me.mat.userData.secao as THREE.Color).copy(cor); };
    const fechada = vivas.has('pistao_1') && abreDe('pinca') <= 0.03, noLugar = vivas.has('pistao_mestre') && abreDe('mestre') <= 0.03;
    { const a = CAUDA - s.pistao, b = FUNDO_PINCA + s.pinca; for (const f of fPinca) { tinge(f, press, fechada); f.m.scale.z = b - a - 0.04; f.m.position.set(f.x / 1000, 0, (a + b) / 2000); } }
    { const a = PONTA_MESTRE + s.curso; tinge(fMestre, pressM, noLugar); fMestre.m.scale.y = FUNDO_MESTRE - a - 0.04; fMestre.m.position.set(0, (a + FUNDO_MESTRE) / 2000, 0); tinge(fReserva, 0, noLugar); }
    const chegou = q.frente === null ? 1 : Math.max(0, q.frente), noAbs = chegou * PERCURSO > tubos[0].f.q.L, naPinca = chegou > 0.985, mostraFluido = !q.perto && q.ver === 'fluido';
    for (const { me, nome, id } of malhas) {
      const quem = !nome ? '' : /^(pistao_[01]|pastilha_(pistao|fixa)_(placa|atrito))$/.test(nome) ? 'aperto' : /^(manete|pistao_mestre)$/.test(nome) ? 'mao' : ''; let forca = quem === 'aperto' ? press * 0.4 : quem === 'mao' ? Math.min(1, v.mao / 150) * 0.4 : 0;
      if (mostraFluido && ((DO_ABS.has(id) && COM_FLUIDO.test(nome ?? '')) || (id === PINCA && nome))) { const aqui = (id === PINCA ? naPinca : noAbs) && s.fase > 0; me.onda.cor.copy(FRIO).lerp(QUENTE, press); forca = aqui ? 0.75 : 0; } else me.onda.cor.copy(QUENTE);
      if (abreDe(quem === 'mao' ? 'mestre' : 'pinca') > 0.03) forca = 0; me.onda.frente = 9; me.onda.forca += (forca - me.onda.forca) * Math.min(1, dt * 8);
    }
    const perna = q.perto === 'pinca' && ex.pinca < 0.03; toques.forEach((t, i) => { const op = perna && s.fase >= (i ? 4 : 3) ? 0.2 + 0.3 * press : 0; t.visible = op > 0; t.material.opacity = op * itens.get(PINCA)!.vis; });

    // Mangueiras: sem pressão, o clarão só anda quando o fluido anda; com pressão, o tubo todo avermelha. O ABS aliviando aparece em azul, para trás.
    let antes = 0;
    for (const x of tubos) {
      const it = itens.get(x.id)!, segundo = x.id === M2, p = segundo ? v.pDepois : v.pAntes, alivia = segundo && q.abs, tem = p > 1e4, corre = s.fase > 0 && s.fase < 4 ? q.ritmo : 0, op = it.vis * it.veu * (vira ? Math.max(0, 1 - vira * 4) : 1);
      opaco(x.f.m.material, op); x.f.vis = it.vis; x.f.veu = it.veu < 0.5 ? 0 : 1; x.f.m.visible = op > 0.02; x.f.desvio.copy(it.anda); x.f.m.material.emissive.copy(x.id === q.selecionada ? REALCE : APAGA);
      if (q.anda) x.desloca += dt * (tem ? (alivia ? -90 : 40 + 160 * Math.min(1, p / PRESSAO_MAX)) : 500 * corre);
      const forca = Math.min(1, p / PRESSAO_MAX), move = Math.min(1, Math.abs(corre) * 5), seguindo = q.frente !== null, ate = seguindo ? q.frente! * PERCURSO - antes : 1e6;
      x.f.pintar({ cor: cor.set(alivia ? 0x3c9bff : 0xf2b632).lerp(alivia ? cor : QUENTE, alivia || !tem ? 0 : 0.6 + 0.4 * forca).clone(), mapa: () => (alivia ? AZUL : tem ? LUZ : AMARELA), sentido: alivia || corre < 0 ? -1 : 1, forca: seguindo ? (ate > 0 && s.fase > 0 ? 0.95 : 0) : tem ? 0.5 + 0.45 * forca : 0.35 * move, clarao: seguindo ? 0 : tem ? 0.8 : move, desloca: x.desloca, ate: Math.max(0, ate) }, camera, seguindo ? 0.05 : undefined);
      antes += x.f.q.L;
    }
    // A seta segue o movimento: puxando, a de ida; soltando, a de volta.
    for (const [n, l] of Object.entries(setas)) for (const x of l) x.visible = q.setas.includes(n as NomeSeta) && (n === 'borrachaVolta' ? q.ritmo < 0 && q.m > 0.02 : n === 'manete' || n === 'borrachaVai' ? q.ritmo > 0 || (q.ritmo === 0 && s.pressiona) : q.ritmo >= 0 && (s.fase === (n === 'pistao' ? 2 : 3) || (n === 'pinca' && s.fase === 4)));
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster(), inteiro = (id: string) => itens.get(id)!.vis * itens.get(id)!.veu > 0.25;
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const alvos = [...malhas.filter((a) => inteiro(a.id) && a.m.visible).map((a) => a.m), ...tubos.filter((t) => inteiro(t.id)).map((t) => t.f.m)];
    const a = ray.intersectObjects(alvos, false).find((o) => { const c = corteDe(o.object.userData.peca as string); return !c || c.p.distanceToPoint(o.point) >= 0; }); return a ? { id: a.object.userData.peca as string, ponto: a.point } : null;
  }
  const spans = new Map<Nome, HTMLElement>(), FLUIDOS: Record<string, THREE.Mesh> = { _pinca: fPinca[1].m, _mestre: fMestre.m, _reserva: fReserva.m };
  function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of [...NOMES.pinca, ...NOMES.mestre]) { const d = nome(x.t); d.addEventListener('click', () => selecionar(x.parte === '_pinca' ? PINCA : x.parte.startsWith('_') ? DO_MESTRE : PARTES[x.parte].peca)); spans.set(x, d); } }
  /** Os nomes de perto, com a linha na peça onde ela está agora. */
  function nomesDePerto(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if (!q.perto) return []; const grupo = q.perto, corta = CORTE[grupo].k > 0.9, aberta = Math.max(ex[grupo], ex.sistema) > 0.6, dePerto = camera.position.distanceTo(aux.copy(naCena('pinca', [XP, 14, 24]))) < 0.12;
    return NOMES[grupo].flatMap((x) => {
      const p = corta ? (x.corte === undefined ? x.em : x.corte) : x.em, m = FLUIDOS[x.parte] ?? vivas.get(x.parte);
      if (!p || !m || (x.largo && estreita) || (x.livre && q.passeio && corta) || (x.so === 'corte' && (!corta || aberta)) || (x.so === 'aberta' && !aberta) || (x.so === 'fechada' && aberta) || (POR_DENTRO.has(x.parte) && !corta && !aberta) || (corta && grupo === 'pinca' && (dePerto ? x.longe : x.perto))) return [];
      if (x.parte.startsWith('_')) m.getWorldPosition(aux); else if (x.parte === 'pista') { aux.copy(naCena('disco', p)); if (aberta) aux.add(itens.get('freio.d.disco')!.anda); } else m.localToWorld(aux.set(p[0] / 1000, p[1] / 1000, p[2] / 1000));   // o disco gira; o nome não
      const d = spans.get(x)!, f = x.forca?.(q.v) ?? 0, t = f > 0.5 ? `${x.t}: ${N(f)}` : x.t; if (d.textContent !== t) d.textContent = t;
      return projeta(d, aux);
    });
  }
  return { pintar, acerta, criarNomes, nomesDePerto, naCena, pronta: () => faltam === 0, /** tudo encaixado: já se pode contar a história. */ montada: () => Math.max(ex.pinca, ex.mestre, ex.sistema) < 0.02, /** 0 para o que está escondido dentro da pinça fechada. */ veuDe: (id: string) => { const i = itens.get(id); return i && !(DENTRO_IDS.has(id) && Math.max(ex.pinca, ex.sistema) < 0.6 && !q.mover[id]) ? i.vis * (id === 'quadro.tanque' ? 1 : i.veu) : 0; }, desvioDe: (id: string) => itens.get(id)?.anda };
}
