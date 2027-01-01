// A cena do freio traseiro: as peças modeladas das fotos no lugar delas, o fluido, as mangueiras acesas, as setas e os cortes.
// O que acontece com cada posição do pedal vem de ../../pecas/freio-t-vivo.ts; aqui só se desenha. Milímetros da cena: o `v3` de ../tres.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { esc, soma, type V3 } from '../../pecas/freio-d';
import { CAUDA_T, deslocarFreioT, estadoFreioT, FUNDO_MESTRE_T, FUNDO_PINCA_T, giroFreioT, MOLA_T, PARTES_T, PONTA_T, torcaoT, torceT, type ArquivoT, type EstadoT } from '../../pecas/freio-t-vivo';
import { refFreioT } from '../../pecas/freio-t';
import { absNaCena, COM_FLUIDO, DO_ABS } from '../abs-na-cena';
import { esmaecer } from '../deslize';
import { clarao, comCorte, material, type Acabamento, type Estudio, type MaterialDeEstudio } from '../estudio';
import { fioAceso, luz } from '../fio-aceso';
import { cortar, seta, type Chamada } from '../mecanismo';
import type { P3 } from '../sistema/definicao';
import { girarEmYMoto, malha, v3 } from '../tres';
import { N, PRESSAO_MAX, type Valores } from './conta';
import { mm, PECAS_F, type VerF } from './definicao';

const DA_PINCA = ['freio.t.pinca', 'freio.t.pistao', 'freio.t.pastilha_pistao', 'freio.t.pastilha_fixa', 'freio.t.disco', 'freio.t.pino', 'freio.t.sangrador', 'freio.t.banjo'], DO_MESTRE = 'freio.t.cilindro_mestre';
const M1 = 'freio.t.mangueira_mestre_abs', M2 = 'freio.t.mangueira_abs_pinca', PEDAL = new Set(['freio.t.pedal', DO_MESTRE, 'freio.t.reservatorio']);
/** De perto, só isto fica em cena; de longe, o que está aqui fica cheio e o resto, translúcido. */
const PERTO = { pinca: new Set([...DA_PINCA, 'abs.fonica_t', 'abs.sensor_t', 'quadro.balanca', 'roda.t.eixo']), mestre: PEDAL };
const CHEIO: Partial<Record<VerF, Set<string>>> = { fluido: new Set(['freio.t.reservatorio', DO_MESTRE, M1, M2, ...DO_ABS, 'freio.t.banjo', 'freio.t.pinca', 'freio.t.pistao', 'freio.t.sangrador']), pedal: PEDAL, abs: new Set([...DO_ABS, 'abs.sensor_t', 'abs.fonica_t']) };
const FRACO = 0.12, VIDRO = 0.42, APAGA = new THREE.Color(0), REALCE = new THREE.Color(0x4a2c10);
type NomeSeta = 'pistao' | 'pinca' | 'borrachaVai' | 'borrachaVolta' | 'pe' | 'haste';

/** Nomes de perto: onde a linha toca a peça (mm, no referencial dela), com e sem corte. `largo`: só com espaço de sobra. */
interface Nome { t: string; parte: string; em: P3; corte?: P3 | null; so?: 'corte' | 'aberta' | 'fechada'; perto?: true; largo?: true; /** a força que passa por aqui agora (N), escrita ao lado do nome. */ forca?: (v: Valores) => number }
const NOMES: Record<'pinca' | 'mestre', Nome[]> = {
  pinca: [
    { t: 'Pinça (desliza)', parte: 'corpo_pinca', em: [-2, 4, 42.5], corte: [-1, 33, 10] }, { t: 'Suporte (parado)', parte: 'suporte', em: [52, -34, 21], corte: [-1, -62, 14] }, { t: 'Eixo da roda passa aqui', parte: 'arruela_eixo', em: [0, -85.5, 34], corte: null, so: 'fechada' },
    { t: 'Pino-guia da frente', parte: 'guia_0', em: [47.5, 17, 30.5], corte: null, largo: true }, { t: 'Pino-guia de baixo', parte: 'guia_1', em: [-4, -33, 40], corte: [-1, -33, 34], so: 'corte', largo: true }, { t: 'Pino-guia de baixo', parte: 'guia_1', em: [0, -33, 22], so: 'aberta', largo: true },
    { t: 'Sensor da roda', parte: 'sensor_t', em: [25, -53.6, 30], corte: null, largo: true }, { t: 'Roda fônica', parte: 'fonica_t', em: [-34, -34, 8], corte: null, so: 'fechada', largo: true }, { t: 'Disco', parte: 'disco', em: [-88, 48, 2], corte: null, so: 'fechada' }, { t: 'Disco', parte: 'disco', em: [0, 0, 0], corte: [-1, 72, 0], so: 'corte' }, { t: 'Disco', parte: 'disco', em: [98, 6, 2], so: 'aberta' },
    { t: 'Pastilha do pistão', parte: 'pastilha_pistao_atrito', em: [18, 6, 8], corte: [-1, 8, 8] }, { t: 'Outra pastilha', parte: 'pastilha_fixa_atrito', em: [18, 6, -8], corte: [-1, 8, -8] },
    { t: 'Pistão (um só)', parte: 'pistao', em: [6, 13.5, 28], corte: [-1, -13, 30] }, { t: 'Borracha que segura o fluido', parte: 'vedador', em: [6, 16.3, 25.5], corte: [-1, 16.3, 25.5], perto: true }, { t: 'Vão para onde a borracha entorta', parte: 'corpo_pinca', em: [-1, 16.4, 23.2], so: 'corte', perto: true },
    { t: 'Borracha contra poeira', parte: 'guarda_po', em: [-4, -16.4, 20], so: 'aberta', largo: true }, { t: 'Borracha contra poeira', parte: 'guarda_po', em: [-1, 16, 20], so: 'corte', perto: true, largo: true },
    { t: 'Sangrador', parte: 'sangrador', em: [13, 42, 38], so: 'fechada', corte: null, largo: true }, { t: 'Entrada da mangueira', parte: 'banjo', em: [35, 27, 38], so: 'fechada', corte: null, largo: true },
    { t: 'Mola das pastilhas', parte: 'mola', em: [16, 21.4, 11], so: 'aberta', largo: true }, { t: 'Pino das pastilhas', parte: 'pino', em: [-32.4, 20, 8], so: 'aberta', largo: true }, { t: 'Fluido', parte: '_pinca', em: [0, 0, 0], so: 'corte' },
  ],
  mestre: [
    { t: 'Pedal', parte: 'pedal', em: [95, -36, -8] }, { t: 'Aqui o pé pisa', parte: 'pedal', em: [184, -52, -25], forca: (v) => v.pe }, { t: 'Eixo do pedal', parte: 'eixo_pedal', em: [37.5, -38, 0], largo: true }, { t: 'Braço curto', parte: 'eixo_pedal', em: [5, -3.2, -2] },
    { t: 'Haste', parte: 'haste', em: [4, -4, 19], forca: (v) => v.haste }, { t: 'Cilindro mestre', parte: 'corpo_mestre', em: [6, -8, 60], corte: [8.6, 0, 74] }, { t: 'Pistão do mestre', parte: 'pistao_mestre', em: [0, 0, 48], corte: [-3, 0, 50] }, { t: 'Reservatório', parte: 'copo_reserva', em: [0, -20, -4] },
    { t: 'Furinho do reservatório', parte: 'corpo_mestre', em: [-7.6, 0, 61.8], so: 'corte' }, { t: 'Mola', parte: 'mola_mestre', em: [5, 0, 84], so: 'corte', largo: true }, { t: 'Mola do pedal', parte: 'mola_pedal', em: [37.5, 25, 10], corte: null, largo: true },
    { t: 'Parafuso que aperta o pedal no eixo', parte: 'parafuso_pedal', em: [22, -29.5, 14], corte: null, largo: true }, { t: 'Saída para a mangueira', parte: 'banjo_mestre', em: [12, 0, 109], corte: null, largo: true }, { t: 'Fluido', parte: '_mestre', em: [0, 0, 0], so: 'corte' },
  ],
};
const DENTRO_IDS = new Set(['freio.t.pistao', 'freio.t.pastilha_pistao', 'freio.t.pastilha_fixa']);
/** Estas só se veem com a peça cortada ou aberta. */
const POR_DENTRO = new Set(['pistao', 'vedador', 'pastilha_pistao_atrito', 'pastilha_fixa_atrito', 'pistao_mestre']);

export interface QuadroF {
  dt: number; quente: boolean; m: number; s: EstadoT; v: Valores; abs: boolean; giro: number; /** quanto o pedal anda por segundo. */ ritmo: number; anda: boolean;
  perto: 'pinca' | 'mestre' | null; ver: VerF; corte: string; /** quanto cada conjunto deve estar aberto, de 0 a 1. */ abre: { pinca: number; mestre: number; sistema: number }; mover: Record<string, P3>;
  setas: readonly NomeSeta[]; selecionada: string;
}

export function cenaFreioT(est: Estudio) {
  const { cena, camera } = est, r = refFreioT();
  interface Item { grupo: THREE.Group; vis: number; veu: number; mats: MaterialDeEstudio[]; anda: THREE.Vector3; explode: THREE.Vector3; contexto: boolean }
  const itens = new Map<string, Item>(), malhas: { m: THREE.Mesh; me: MaterialDeEstudio; id: string; nome?: string; vidro?: true }[] = [];
  const base3 = (x: V3, y: V3, z: V3, pos: V3) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z)).setPosition(v3(pos)), frente = esc(r.t, -1), Yl: V3 = [0, r.lado, 0];
  const QUADRO: Record<ArquivoT, THREE.Matrix4> = {
    pinca: base3(frente, r.c, Yl, r.centroPinca), disco: base3(frente, r.c, Yl, [r.eixo[0], r.yDisco, r.eixo[2]]), mestre: base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.fimBraco), reserva: base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.reservatorio),
  };
  const naCena = (a: ArquivoT, p: P3) => new THREE.Vector3(p[0], p[1], p[2]).multiplyScalar(0.001).applyMatrix4(QUADRO[a]);
  const poe = (id: string, m: THREE.Mesh, me: MaterialDeEstudio, onde: THREE.Object3D, extra: { nome?: string; vidro?: true } = {}) => { m.userData.peca = id; m.castShadow = !itens.get(id)!.contexto; onde.add(m); malhas.push({ m, me, id, ...extra }); };

  // ---------- Peças simples (contexto, ABS, sensor, mangueira do reservatório) e detalhadas ----------
  const VIVAS_IDS = new Set(Object.values(PARTES_T).map((p) => p.peca));
  for (const g of PECAS_F) {
    const grupo = new THREE.Group(); cena.add(grupo); itens.set(g.id, { grupo, vis: 0, veu: 1, mats: [], anda: new THREE.Vector3(), explode: v3(g.explosao), contexto: 'contexto' in g });
    if (g.id === M1 || g.id === M2 || g.id === 'roda.t' || DO_ABS.has(g.id)) continue;                                       // as mangueiras são fios que acendem
    for (const f of g.formas) if (!VIVAS_IDS.has(g.id) || f.tipo === 'tubo') { const me = material(VIVAS_IDS.has(g.id) ? 0x1d1f22 : g.cor, 'plastico'); me.mat.side = THREE.FrontSide; poe(g.id, malha(f, me.mat), me, grupo); }
  }
  const quadroDe = (a: ArquivoT, id: string) => { const q = new THREE.Group(); q.applyMatrix4(QUADRO[a]); itens.get(id)!.grupo.add(q); return q; };
  const vivas = new Map<string, THREE.Mesh>(), ACAB = (nome: string, cor: string): Acabamento => (/vedador|guarda_po|labio|coifa|sanfona|capa|copo|fluido|tampa/.test(nome) ? 'plastico' : /atrito/.test(nome) ? 'escuro' : /^(corpo|suporte|pedal|eixo_pedal)/.test(nome) ? 'fundido' : cor === '#8b8f97' ? 'escuro' : 'aco');
  let faltam = 6; const abs = absNaCena(PECAS_F.find((g) => g.id === 'abs.unidade')!, (id) => itens.get(id)!.grupo, (id, m, me, onde, nome) => poe(id, m, me, onde, { nome }), () => { faltam--; });
  for (const arquivo of ['pinca', 'disco', 'mestre', 'reserva'] as ArquivoT[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/freio-t-${arquivo}.glb`, (gltf) => {
    const quadros = new Map<string, THREE.Group>(), lista: THREE.Mesh[] = []; gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_T[o.name]) lista.push(o); });
    for (const o of lista) {
      const p = PARTES_T[o.name]; if (!quadros.has(p.peca)) quadros.set(p.peca, quadroDe(arquivo, p.peca));
      const me = material(p.cor, ACAB(o.name, p.cor), ['pistao', 'pastilhaPistao', 'pistaoMestre'].includes(p.anda) ? -1 : 1), m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat); me.onda.cor.set(0xe0301e);
      if (/vedador|guarda_po|labio/.test(o.name)) (me.mat.userData.secao as THREE.Color).set(0x15171b);   // borracha escura também na seção
      poe(p.peca, m, me, quadros.get(p.peca)!, { nome: o.name, ...(o.name === 'copo_reserva' ? { vidro: true } : {}) }); vivas.set(o.name, m);
    }
    faltam--;
  });

  // Roda detalhada (ref/blender/roda_t_ug2.py), a mesma da suspensão: os apoios do disco e da roda fônica já caem no lugar. Se o arquivo não vier, ficam as formas simples.
  const naRoda = (m: THREE.Mesh, cor: string, acab: Acabamento, onde: THREE.Object3D) => { const me = material(cor, acab); me.mat.side = THREE.FrontSide; m.material = me.mat; poe('roda.t', m, me, onde); };
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/susp-t-roda.glb`, (gltf) => {
    const onde = new THREE.Group(), lista: THREE.Mesh[] = []; onde.applyMatrix4(base3([1, 0, 0], [0, 1, 0], [0, 0, 1], r.eixo)); itens.get('roda.t')!.grupo.add(onde); gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh) lista.push(o); });
    for (const o of lista) naRoda(new THREE.Mesh(o.geometry as THREE.BufferGeometry), o.name === 'pneu' ? '#24272c' : o.name === 'aro' ? '#6b727c' : '#c4c8cd', o.name === 'pneu' ? 'plastico' : o.name === 'aro' ? 'fundido' : 'aco', onde);
    faltam--;
  }, undefined, () => { PECAS_F.find((g) => g.id === 'roda.t')!.formas.forEach((f, i) => naRoda(malha(f, new THREE.MeshStandardMaterial()), i ? '#6b727c' : '#24272c', 'plastico', itens.get('roda.t')!.grupo)); faltam--; });

  // ---------- Fluido, clarões e setas ----------
  const FRIO = new THREE.Color(0xf2b632), QUENTE = new THREE.Color(0xe0301e), cor = new THREE.Color();
  const fluido = (id: string, a: ArquivoT, raio: number) => { const me = material(FRIO, 'plastico'), g = new THREE.CylinderGeometry(raio / 1000, raio / 1000, 0.001, 64); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, me.mat); poe(id, m, me, quadroDe(a, id)); m.castShadow = false; return { m, me }; };
  const fPinca = fluido('freio.t.pinca', 'pinca', 14.95), fMestre = fluido(DO_MESTRE, 'mestre', 6.9);
  const toques = [clarao('#ff8a2a', 0.016), clarao('#ff8a2a', 0.016)]; [[-1, 6, 2.6], [-1, 6, -2.6]].forEach((p, i) => { toques[i].position.copy(naCena('pinca', p as P3)); cena.add(toques[i]); });
  const S = (a: ArquivoT, de: P3, ate: P3, raio: number, c?: number) => seta(naCena(a, de), naCena(a, ate), raio, c), setas: Record<NomeSeta, THREE.Group[]> = {
    pistao: [S('pinca', [1, -8, 36], [1, -8, 13], 0.0011)], pinca: [S('pinca', [1, 47, -20], [1, 47, 14], 0.0011, 0xcf7a30), S('pinca', [1, -8, -38], [1, -8, -12], 0.0011, 0xcf7a30)],
    borrachaVai: [S('pinca', [-0.5, 12.6, 31], [-0.5, 12.6, 19], 0.0005)], borrachaVolta: [S('pinca', [-0.5, 12.6, 19], [-0.5, 12.6, 31], 0.0005, 0x2f6fd0)], /* finura: a do pé fraca e longa, a da haste forte e curta */ pe: [S('mestre', [160, -44, 34], [160, -44, -10], 0.0011)], haste: [S('mestre', [-19, -9, -8], [-19, -9, 20], 0.0028)],
  };
  for (const s of Object.values(setas).flat()) { s.visible = false; cena.add(s); }

  // ---------- Mangueiras: o próprio tubo acende com a pressão ----------
  const caminho = (id: string) => { const f = PECAS_F.find((g) => g.id === id)!.formas[0]; if (f.tipo !== 'tubo') throw new Error(id); return { cor: '#3a3f47', r: f.raio * 1000, p: f.pontos.map(mm) }; };
  const ENTRE = 170, LUZ = luz('255,90,60'), AZUL = luz('60,155,255'), tubos = new Map([M1, M2].map((id): [string, { f: ReturnType<typeof fioAceso>; desloca: number }] => { const f = fioAceso(cena, caminho(id), ENTRE); f.m.userData.peca = id; f.m.material.color.set(0x4a4f58); return [id, { f, desloca: 0 }]; }));

  // ---------- Cortes: na pinça, de través pelo meio do pistão (sai a metade da frente); no mestre, ao comprido (sai a metade de fora) ----------
  const plano = (n: V3, em: V3) => new THREE.Plane().setFromNormalAndCoplanarPoint(v3(n).normalize(), v3(em)), CORTE = {
    pinca: { p: plano(r.t, soma(r.centroPinca, esc(r.t, 0.001))), c: 0, k: 0, fora: 0.12, tem: new Set(DA_PINCA) }, mestre: { p: plano([0, -r.lado, 0], soma(r.fimBraco, [0, r.lado * 0.00015, 0])), c: 0, k: 0, fora: 0.06, tem: new Set([DO_MESTRE]) },
  };
  for (const x of Object.values(CORTE)) x.c = x.p.constant;
  const corteDe = (id: string) => Object.values(CORTE).find((x) => x.k > 0.004 && x.tem.has(id));

  // ---------- Quadro ----------
  const ex = { pinca: 0, mestre: 0, sistema: 0 }, zero = new THREE.Vector3(), qId = new THREE.Quaternion(), aux = new THREE.Vector3(); let torAgora = 0, q!: QuadroF;
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };
  function pintar(novo: QuadroF) {
    q = novo; const { s, v, dt } = q, k = q.quente ? 1 : Math.min(1, dt * 6), aberto = ex.pinca > 0.05 || q.corte === 'pinca' || q.abre.pinca > 0;
    for (const n of ['pinca', 'mestre', 'sistema'] as const) { const d = q.abre[n] - ex[n]; ex[n] += Math.sign(d) * Math.min(Math.abs(d), q.quente ? 1 : dt / 2.4); }   // devagar, para se ver a ordem da desmontagem
    for (const [n, x] of Object.entries(CORTE)) { x.k = q.quente ? +(q.corte === n) : Math.max(0, Math.min(1, x.k + (q.corte === n ? dt : -dt) / 1.1)); x.p.constant = x.c + x.fora * (1 - x.k * x.k * (3 - 2 * x.k)); }

    // Quem aparece, quanto, e para onde vai.
    for (const [id, it] of itens) {
      const mostra = q.perto ? PERTO[q.perto].has(id) && !(it.contexto && aberto) : true, cheio = !it.contexto && (q.perto || !CHEIO[q.ver] || CHEIO[q.ver]!.has(id));
      it.vis = q.quente ? +mostra : esmaecer(it.vis, mostra, dt); it.veu += ((cheio ? 1 : it.contexto && !q.perto ? 0.07 : FRACO) - it.veu) * k; it.grupo.visible = it.vis > 0.02;
      const m = q.mover[id], simples = !VIVAS_IDS.has(id); aux.copy(it.explode).multiplyScalar(simples ? ex.sistema : 0); if (m) aux.add(new THREE.Vector3(m[0], m[1], m[2]).multiplyScalar(0.001)); it.anda.lerp(aux, k);
      if (id === 'roda.t') girarEmYMoto(it.grupo, r.eixo, q.giro, zero, qId, it.anda); else it.grupo.position.copy(it.anda);
    }
    for (const { m, me, id, vidro, nome } of malhas) {
      const it = itens.get(id)!, c = corteDe(id); opaco(me.mat, it.vis * it.veu * (vidro ? VIDRO : 1)); if (vidro) me.mat.depthWrite = false; m.renderOrder = me.mat.opacity < 0.999 ? 5 : 0;
      cortar(me.mat, c ? [c.p] : null); comCorte(me.mat, !!c); me.mat.emissive.copy(id === q.selecionada && !it.contexto ? REALCE : APAGA);
      if (nome === 'vedador') me.mat.color.set(CORTE.pinca.k > 0.5 ? 0x5a6068 : 0x22262c);        // no corte, parede mais clara que a seção, para se ver a borracha entortar
    }

    // Cada peça com quem ela anda (pecas/freio-t-vivo.ts).
    const abreDe = (a: ArquivoT) => Math.max(ex.sistema, a === 'pinca' || a === 'disco' ? ex.pinca : ex.mestre);
    for (const [nome, m] of vivas) {
      const p = PARTES_T[nome], d = deslocarFreioT(nome, s, abreDe(p.arquivo)), g = giroFreioT(nome, s); m.position.set(d[0], d[1], d[2]).multiplyScalar(0.001);
      if (p.anda === 'roda') m.rotation.z = r.lado * q.giro;
      if (g) { const c = Math.cos(g.a), sn = Math.sin(g.a), [px, pz] = [g.em[0] / 1000, g.em[1] / 1000]; m.rotation.y = g.a; m.position.x += px - (c * px + sn * pz); m.position.z += pz - (c * pz - sn * px); }
      if (nome === 'mola_mestre') { const e = (MOLA_T.fim - MOLA_T.ini - s.curso) / (MOLA_T.fim - MOLA_T.ini); m.scale.z = e; m.position.z += (MOLA_T.fim * (1 - e)) / 1000; }
    }
    abs.separar(ex.sistema);
    const tor = abreDe('pinca') > 0.03 ? 0 : torcaoT(s), bor = vivas.get('vedador');
    if (bor && Math.abs(tor - torAgora) > 0.004) {
      torAgora = tor; const pos = bor.geometry.getAttribute('position') as THREE.BufferAttribute, z0 = (bor.userData.z0 ??= Float32Array.from({ length: pos.count }, (_, i) => pos.getZ(i))) as Float32Array;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, z0[i] + (tor ? torceT(Math.hypot(pos.getX(i), pos.getY(i)) * 1000, s) / 1000 : 0)); pos.needsUpdate = true;
    }

    // Fluido e força: avermelham com a pressão. A peça por onde a força passa se tinge, e o contato brilha.
    const press = Math.min(1, v.pDepois / 30e5); cor.copy(FRIO).lerp(QUENTE, press);
    const enche = (f: typeof fPinca, a: number, b: number, tem: boolean) => { f.m.visible = tem; f.m.scale.z = b - a - 0.04; f.m.position.z = (a + b) / 2000; f.me.mat.color.copy(cor); (f.me.mat.userData.secao as THREE.Color).copy(cor); };
    enche(fPinca, CAUDA_T - s.pistao, FUNDO_PINCA_T + s.pinca, vivas.has('pistao') && abreDe('pinca') <= 0.03); enche(fMestre, PONTA_T + s.curso, FUNDO_MESTRE_T, vivas.has('pistao_mestre') && abreDe('mestre') <= 0.03);
    for (const { me, nome, id } of malhas) if (nome) { if (id !== 'freio.t.pinca' && COM_FLUIDO.test(nome)) { me.onda.cor.copy(cor); me.onda.frente = 9; me.onda.forca = q.ver === 'fluido' && !q.perto && s.fase > 1 ? 0.55 : 0; } const naPinca = /^(pistao|pastilha_(pistao|fixa)_(placa|atrito))$/.test(nome), noPedal = /^(pedal|eixo_pedal|haste|pistao_mestre)$/.test(nome); if (naPinca || noPedal) { me.onda.frente = 9; me.onda.forca = abreDe('pinca') > 0.03 ? 0 : (naPinca ? press : Math.min(1, v.pe / 130)) * 0.4; } }
    const perna = q.perto === 'pinca' && ex.pinca < 0.03; toques.forEach((t, i) => { const op = perna && s.fase >= (i ? 4 : 3) ? 0.2 + 0.3 * press : 0; t.visible = op > 0; t.material.opacity = op * itens.get('freio.t.pinca')!.vis; });

    // Mangueiras: sem pressão, o clarão só anda quando o fluido anda; com pressão, o tubo todo avermelha. O ABS aliviando aparece em azul, para trás.
    for (const [id, x] of tubos) {
      const it = itens.get(id)!, p = id === M2 ? v.pDepois : v.pAntes, alivia = id === M2 && q.abs && v.passou, corre = s.fase > 1 && s.fase < 4 ? q.ritmo : 0; opaco(x.f.m.material, it.vis * it.veu); x.f.vis = it.vis; x.f.veu = it.veu < 0.5 ? 0 : 1; x.f.m.visible = it.vis > 0.02; x.f.desvio.copy(it.anda); x.f.m.material.emissive.copy(id === q.selecionada ? REALCE : APAGA);
      if (q.anda) x.desloca += dt * (p > 1e4 ? (alivia ? -90 : 40 + 160 * Math.min(1, p / PRESSAO_MAX)) : 500 * corre);
      const forca = Math.min(1, p / PRESSAO_MAX), move = Math.min(1, Math.abs(corre) * 5);
      x.f.pintar({ cor: cor.set(alivia ? 0x3c9bff : p > 1e4 ? 0xe0412c : 0xf2b632).clone(), mapa: () => (alivia ? AZUL : LUZ), sentido: alivia || corre < 0 ? -1 : 1, forca: p > 1e4 ? 0.35 + 0.6 * forca : 0.35 * move, clarao: p > 1e4 ? 0.8 : move, desloca: x.desloca, ate: 1e6 }, camera);
    }
    // A seta segue o movimento: pisando, a de ida; soltando, a de volta.
    for (const [n, l] of Object.entries(setas)) for (const x of l) x.visible = q.setas.includes(n as NomeSeta) && (n === 'borrachaVolta' ? q.ritmo < 0 && q.m > 0.02 : ['pe', 'haste', 'borrachaVai'].includes(n) ? q.ritmo > 0 || (q.ritmo === 0 && s.pressiona) : s.fase >= (n === 'pistao' ? 2 : 3));
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const alvos = [...malhas.filter((a) => itens.get(a.id)!.vis * itens.get(a.id)!.veu > 0.5 && a.m.visible).map((a) => a.m), ...[...tubos].filter(([id]) => itens.get(id)!.vis * itens.get(id)!.veu > 0.5).map(([, t]) => t.f.m)];
    const a = ray.intersectObjects(alvos, false).find((o) => { const c = corteDe(o.object.userData.peca as string); return !c || c.p.distanceToPoint(o.point) >= 0; }); return a ? { id: a.object.userData.peca as string, ponto: a.point } : null;
  }
  const spans = new Map<Nome, HTMLElement>();
  function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of [...NOMES.pinca, ...NOMES.mestre]) { const d = nome(x.t); d.addEventListener('click', () => selecionar(x.parte === '_mestre' ? DO_MESTRE : x.parte === '_pinca' ? 'freio.t.pinca' : PARTES_T[x.parte].peca)); spans.set(x, d); } }
  /** Os nomes de perto, com a linha na peça onde ela está agora. */
  function nomesDePerto(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if (!q.perto) return []; const grupo = q.perto, corta = CORTE[grupo].k > 0.9, aberta = Math.max(ex[grupo], ex.sistema) > 0.6, dePerto = camera.position.distanceTo(aux.copy(naCena('pinca', [-1, 14, 24]))) < 0.12;
    return NOMES[grupo].flatMap((x) => {
      const p = corta ? (x.corte === undefined ? x.em : x.corte) : x.em, m = x.parte === '_pinca' ? fPinca.m : x.parte === '_mestre' ? fMestre.m : vivas.get(x.parte);
      if (!p || !m || (x.largo && estreita) || (x.so === 'corte' && (!corta || aberta)) || (x.so === 'aberta' && !aberta) || (x.so === 'fechada' && aberta) || (POR_DENTRO.has(x.parte) && !corta && !aberta) || (x.perto && corta && !dePerto)) return [];
      if (x.parte.startsWith('_')) m.getWorldPosition(aux); else if (x.parte === 'disco' || x.parte === 'fonica_t') aux.copy(naCena('disco', p)); else m.localToWorld(aux.set(p[0] / 1000, p[1] / 1000, p[2] / 1000));   // o disco gira; o nome não
      const d = spans.get(x)!, f = x.forca?.(q.v) ?? 0, t = f > 0.5 ? `${x.t}: ${N(f)}` : x.t; if (d.textContent !== t) d.textContent = t;
      return projeta(d, aux);
    });
  }
  return { pintar, acerta, criarNomes, nomesDePerto, pronta: () => faltam === 0, /** 0 para o que está escondido dentro da pinça fechada. */ veuDe: (id: string) => { const i = itens.get(id); return i && !(DENTRO_IDS.has(id) && Math.max(ex.pinca, ex.sistema) < 0.6 && !q.mover[id]) ? i.vis * (i.contexto ? 1 : i.veu) : 0; }, desvioDe: (id: string) => itens.get(id)?.anda };
}
