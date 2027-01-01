// A cena do quadro (P128): o quadro no lugar, com a direção, o garfo, as rodas, a balança e o amortecedor das outras páginas; o motor da moto translúcida no meio; e a força que acende por dentro das peças.
// O lugar de cada coisa vem de ../../pecas; aqui só se desenha. Milímetros da moto [frente, esquerda, cima]: o `v3` de ../tres os leva à cena.
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { lugarDirecao, PARTES_DIR, separarDir } from '../../pecas/direcao-viva';
import { geometriaFreioD, referencias, type V3 } from '../../pecas/freio-d';
import { DO_EIXO, FIXA, giroDaRoda, LOMBADA, NA_RODA, PARTES_Q, SAI_GARFO, SAI_Q, type Sit } from '../../pecas/quadro-vivo';
import { CURSO_PARADA, deslocarSusp, estadoSusp, INDICE_MOLA, PARTES, posMola, quadroDe, type Arquivo, type P3 } from '../../pecas/susp-viva';
import { esmaecer } from '../deslize';
import { grupoDaMoto } from '../direcao/cena';
import { comCorte, type Acabamento, type Estudio } from '../estudio';
import { RODA } from '../freiod/roda';
import { cortar, type Chamada } from '../mecanismo';
import { repartirMoto, type Fantasma } from '../moto-fantasma';
import { donoDe } from '../suspt/cena';
import { malha, v3 } from '../tres';
import type { ListaQ } from './definicao';
import { luzComum, materialDaForca } from './forca';
import { COR_FIXA, COR_FORCA, type DoPassoQ } from './quadro';

const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), FORCA = { claro: new THREE.Color(COR_FORCA), escuro: new THREE.Color('#ff5f8b') };
export type GrupoQ = 'viga' | 'tras' | 'direcao' | 'garfo' | 'roda_d' | 'roda_t' | 'balanca' | 'amortecedor' | 'motor' | 'fixa';
/** Da direção, só o que liga o garfo ao quadro: as miudezas ficam na página dela. */
const DA_DIRECAO = /^(coluna|mesa_superior|mesa_inferior|porca|parafuso|capa)/;
const ACAB = (n: string): Acabamento => (/borracha|batente|pneu|protetor/.test(n) ? 'plastico' : /^(mola|prato|olhal|anel|tampa)/.test(n) ? 'escuro' : /^(balanca|corpo|suporte|aro$|chapa)/.test(n) ? 'fundido' : 'aco');

// ---------- Nomes: a linha toca a peça ----------
export interface NomeQ { t: string; /** mais curto, em tela estreita. */ c?: string; g: GrupoQ; em: P3; l: ListaQ[]; /** só com espaço de sobra. */ largo?: true }
const N = (t: string, g: GrupoQ, em: P3, l: ListaQ[], x: { c?: string; largo?: true } = {}): NomeQ => ({ t, g, em, l, ...x }), FORCAS: ListaQ[] = ['frear', 'acelerar', 'buraco_d', 'buraco_t'], U = referencias().u, NO_GARFO: P3 = [1287.6 - U[0] * 90, 111, 431.6 - U[2] * 90];
export const NOMES: NomeQ[] = [
  N('Quadro', 'viga', [700, 151, 608], ['geral']), N('Garfo', 'garfo', NO_GARFO, ['geral', 'frear', 'buraco_d']), N('Roda da frente', 'roda_d', [1363, 30, 560], ['geral', 'frear', 'buraco_d']), N('Roda de trás', 'roda_t', [0, 40, 575], ['geral', 'acelerar', 'buraco_t']), N('Balança', 'balanca', [220, 140, 350], ['geral', 'acelerar', 'buraco_t']),
  N('Caixa de direção', 'viga', [1064, 24, 824], ['contorno', 'ganha', 'separada']), N('Caixa de direção, atrás do garfo', 'viga', [1030, 24, 862], ['frear', 'buraco_d'], { c: 'Caixa de direção' }), N('Viga esquerda', 'viga', [744, 150, 640], ['contorno']), N('Viga direita', 'viga', [744, -150, 640], ['contorno']), N('Motor, no meio', 'motor', [745, 0, 560], ['contorno'], { c: 'Motor' }), N('Pivô da balança', 'viga', [556, 166, 425], ['contorno', 'acelerar', 'buraco_t', 'ganha'], { c: 'Pivô' }), N('Pivô da balança', 'viga', [556, -166, 425], ['contorno'], { largo: true }), N('Tubos do banco', 'tras', [250, 112, 760], ['contorno', 'separada'], { largo: true }),
  N('Viga', 'viga', [744, 151, 634], FORCAS), N('Motor: aqui está a massa', 'motor', [745, 35, 420], ['frear', 'acelerar'], { c: 'Motor (massa)' }), N('Amortecedor', 'amortecedor', [408, 20, 560], ['buraco_t']), N('Lombada', 'roda_d', [1510, 60, 30], ['buraco_d']), N('Lombada', 'roda_t', [150, 60, 30], ['buraco_t']), N('O amortecedor prende aqui', 'tras', [485, 17.4, 703], ['buraco_t'], { largo: true }),
  N('Motor, na frente', 'fixa', [909, 99, 632.5], ['fixa']), N('Motor, atrás da viga', 'fixa', [619, 89, 458], ['fixa'], { c: 'Motor, atrás' }), N('Balança, no pivô', 'fixa', [563, 170, 401.3], ['fixa', 'separada'], { c: 'Balança' }), N('Amortecedor, atrás do tubo', 'fixa', [499.3, 26, 694.5], ['fixa', 'separada'], { c: 'Amortecedor' }), N('Tanque', 'fixa', [763, 104, 726], ['fixa', 'separada']), N('Banco', 'fixa', [186, 87, 806], ['fixa', 'separada']), N('Pedaleira de trás', 'fixa', [448, 121, 575], ['fixa'], { largo: true }), N('A direção gira aqui dentro', 'viga', [1028, 24, 860], ['fixa'], { c: 'Direção' }),
  N('Caminho direto, da direção ao pivô', 'viga', [850, 149, 700], ['ganha'], { c: 'Caminho direto' }), N('Vigas altas e afastadas: difíceis de torcer', 'viga', [800, -93, 655], ['ganha'], { c: 'Difícil de torcer' }), N('Espaço: o motor fica entre elas', 'motor', [745, 0, 560], ['ganha'], { c: 'Espaço para o motor' }),
  N('A viga fica entre o motor e o joelho', 'viga', [700, 150, 625], ['custa'], { c: 'Largura no joelho' }), N('Pouco espaço para a mão e a ferramenta', 'viga', [800, 93, 670], ['custa'], { c: 'Pouco acesso ao motor' }), N('Motor', 'motor', [745, 0, 560], ['custa']),
  N('Viga esquerda, oca', 'viga', [744, 151, 640], ['corte'], { c: 'Viga, oca' }), N('Viga direita, oca', 'viga', [744, -151, 640], ['corte'], { c: 'Viga, oca' }), N('Motor', 'motor', [745, 0, 500], ['corte']), N('Motor', 'motor', [745, 35, 420], ['separada']), N('Garfo e roda', 'garfo', NO_GARFO, ['separada']), N('Balança e roda', 'balanca', [220, 140, 350], ['separada']),
];

/** Que pedaço da moto translúcida dá lugar às peças da página, e qual é o motor (m: frente, cima, direita). */
export function grupoNoQuadro(a: number[], b: number[]): '' | 'fora' | 'motor' | 'tanque' {
  const dentro = Math.min(Math.abs(a[2]), Math.abs(b[2])), z = Math.max(Math.abs(a[2]), Math.abs(b[2])), umLado = a[2] * b[2] > 0;
  if (a[0] > 0.45 && b[0] < 0.94 && umLado && dentro > 0.07 && z < 0.162 && b[1] > 0.67 && b[1] < 0.79 && a[1] > 0.25) return 'fora';        // a viga da casca e as chapas dela
  if (umLado && dentro > 0.09 && z < 0.12 && a[0] > 0.8 && b[0] < 0.94 && a[1] > 0.57 && b[1] < 0.69) return 'fora';                              // a chapa do motor da casca
  if (a[0] > 0.55 && b[0] < 0.945 && a[1] > 0.185 && b[1] < 0.66 && z < 0.14 && !(umLado && dentro > 0.09 && b[1] < 0.345)) return 'motor';
  if (a[0] > -0.4 && b[0] < 0.6 && b[1] < 0.74 && z < 0.19) return 'fora';                                                                      // roda de trás, balança e amortecedor
  const g = grupoDaMoto(a, b); return g === 'fora' ? 'fora' : g === 'tanque' ? 'tanque' : '';
}

export interface QuadroQ extends DoPassoQ { dt: number; quente: boolean; ate: number; t: number; corte: boolean; abre: number; selecionada: string; escuro: boolean }

export function cenaQuadro(est: Estudio, moto: Fantasma) {
  const { cena, camera } = est, { u, por } = luzComum(), raiz = new THREE.Group(); cena.add(raiz);
  const base = (x: V3, y: V3, z: V3, o: V3) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z)).setPosition(v3(o)), m3 = (p: readonly number[]): V3 => [p[0] / 1000, p[1] / 1000, p[2] / 1000], D_MOTO = base([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]);
  type DaForca = ReturnType<typeof materialDaForca>;
  interface Viva { nome: string; m: THREE.Mesh; me: DaForca; id: string; g: GrupoQ; como?: string; cor: THREE.Color; vis: number; sai: THREE.Vector3; /** até onde do caminho (m) a peça acende agora. */ ateOnde: number; teto: { value: number } }
  const vivas: Viva[] = [], grupos = new Map<GrupoQ, THREE.Group>();
  const guardar = (nome: string, m: THREE.Mesh, me: DaForca, id: string, g: GrupoQ, como?: string, sai: P3 = [0, 0, 0]) => { m.material = me.mat; m.castShadow = g !== 'fixa'; let x = grupos.get(g); if (!x) { grupos.set(g, x = new THREE.Group()); raiz.add(x); } const p = new THREE.Group(); p.add(m); x.add(p); const v: Viva = { nome, m, me, id, g, como, cor: me.mat.color.clone(), vis: 0, sai: v3(m3(sai)), ateOnde: 99, teto: me.teto }; m.userData.viva = v; vivas.push(v); return v; };
  const porMatriz = (m: THREE.Mesh, M: THREE.Matrix4) => { M.decompose(m.position, m.quaternion, m.scale); return m; }, abre = (arq: string, feito: (l: THREE.Mesh[]) => void) => { faltam++; new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/${arq}.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh) l.push(o); }); feito(l); faltam--; }); };
  let faltam = 0;
  abre('quadro', (l) => { for (const o of l) { const p = PARTES_Q[o.name]; if (p) guardar(o.name, porMatriz(new THREE.Mesh(o.geometry as THREE.BufferGeometry), D_MOTO), materialDaForca(p.cor, p.acab, u), 'u25.1', p.grupo, p.nome); } });
  const L = lugarDirecao(), noEixo = base(L.x, L.y, L.z, L.o);
  abre('direcao-conjunto', (l) => { for (const o of l) { const p = PARTES_DIR[o.name]; if (p && DA_DIRECAO.test(o.name)) guardar(o.name, porMatriz(new THREE.Mesh(o.geometry as THREE.BufferGeometry), noEixo), materialDaForca(p.cor, p.acab, u), p.peca, 'direcao', undefined, DO_EIXO(separarDir(o.name, 1))); } });
  const r = referencias(), rodas: { m: THREE.Group; qual: 'd' | 't' }[] = [];
  const naRoda = (o: THREE.Mesh, me: DaForca, id: string, g: 'roda_d' | 'roda_t', c: V3, sai: P3) => { const v = guardar(o.name, new THREE.Mesh(o.geometry as THREE.BufferGeometry), me, id, g, undefined, sai), eixo = new THREE.Group(), p = v.m.parent!; p.remove(v.m); porMatriz(v.m, D_MOTO); eixo.position.copy(v3(c)); eixo.add(v.m); p.add(eixo); rodas.push({ m: eixo, qual: g === 'roda_d' ? 'd' : 't' }); };
  abre('roda-d', (l) => { for (const o of l) if (RODA[o.name]) naRoda(o, materialDaForca(...RODA[o.name], u), 'roda.d', 'roda_d', r.eixoRoda, DO_EIXO(SAI_GARFO)); });
  for (const f of geometriaFreioD().find((g) => g.id === 'garfo.tubos')!.formas) { const me = materialDaForca('#c9a227', 'aco', u); guardar('tubos', malha(f, me.mat), me, 'garfo.tubos', 'garfo', undefined, DO_EIXO(SAI_GARFO)); }
  const e = estadoSusp(CURSO_PARADA);
  for (const a of ['amortecedor', 'balanca', 'roda'] as Arquivo[]) abre(`susp-t-${a}`, (l) => { for (const o of l) { const p = PARTES[o.name]; if (!p) continue; const pneu = o.name === 'pneu', me = materialDaForca(pneu ? '#24272c' : o.name === 'aro' ? '#6b727c' : a === 'balanca' ? (p.cor === '#4f86c6' ? '#a3acb8' : '#c3c9d1') : p.cor, ACAB(o.name), u); if (a === 'roda') { naRoda(o, me, 'roda.t', 'roda_t', m3(e.eixo), SAI_Q.roda_t); continue; } const Q = quadroDe(a, e, p.anda), d = deslocarSusp(o.name, e, 0); guardar(o.name, porMatriz(new THREE.Mesh(o.geometry as THREE.BufferGeometry), base(Q.x, Q.y, Q.z, m3(Q.o)).multiply(new THREE.Matrix4().makeTranslation(...m3(d)))), me, donoDe(o.name), a === 'balanca' ? 'balanca' : 'amortecedor', undefined, a === 'balanca' ? SAI_Q.roda_t : SAI_Q.amortecedor); } });
  { const g = new THREE.BufferGeometry(), Q = quadroDe('amortecedor', e), me = materialDaForca(PARTES.mola.cor, 'escuro', u); g.setAttribute('position', new THREE.BufferAttribute(posMola(e.L).map((x) => x / 1000), 3)); g.setIndex(INDICE_MOLA); g.computeVertexNormals(); guardar('mola', porMatriz(new THREE.Mesh(g), base(Q.x, Q.y, Q.z, m3(Q.o))), me, 'p28.1', 'amortecedor', 'Mola', SAI_Q.amortecedor); }

  // ---------- Onde cada coisa prende: o parafuso ou o eixo, em azul, dentro do furo ----------
  const pino = (c: P3, raio: number, meia: number, deitado: boolean, nome: string) => { const g = new THREE.CylinderGeometry(raio / 1000, raio / 1000, (2 * meia) / 1000, 28), me = materialDaForca(COR_FIXA, 'plastico', u); if (deitado) g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g); m.position.copy(v3(m3(c))); guardar('pino', m, me, 'u25.1', 'fixa', nome); };
  for (const f of FIXA) for (const s of f.id === 'amortecedor' || f.y.length && f.y[0] === 31.5 ? [1] : [1, -1]) {
    if (f.y.length) for (const y of f.y) { pino([f.em[0], s * y, f.em[1]], f.r - 0.3, f.meia, true, `${f.t}: ${f.de}`); if (f.id !== 'pivo') for (const k of f.meia > 20 ? [-1, 1] : [1]) pino([f.em[0], s * (y + k * f.meia), f.em[1]], f.r + 4.5, 3, true, `${f.t}: ${f.de}`); else pino([f.em[0], s * (y + f.meia), f.em[1]], 17, 3, true, `${f.t}: ${f.de}`); }
    else pino([f.em[0], s * f.em[1], f.id === 'tanque' ? 722 : 804], f.r + 2.5, 5, false, `${f.t}: ${f.de}`);
  }

  // ---------- Lombada, encostada no pneu ----------
  const lomba = (c: V3, R: number, x: number) => { const t = (LOMBADA.graus * Math.PI) / 180, ra = LOMBADA.raio / 1000, cx = c[0] + (R + ra) * Math.sin(t), cz = c[2] - (R + ra) * Math.cos(t), meio = Math.sqrt(ra * ra - cz * cz), s = new THREE.Shape(), n = 24, a0 = Math.atan2(-cz, meio); for (let i = 0; i <= n; i++) { const a = a0 + ((Math.PI - 2 * a0) * i) / n; s[i ? 'lineTo' : 'moveTo'](ra * Math.cos(a), cz + ra * Math.sin(a)); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false }); g.translate(0, 0, -0.15); g.rotateY(Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.9, transparent: true })); m.position.copy(v3([cx, x, 0])); raiz.add(m); return m; };
  const lombas = { buraco_d: lomba(r.eixoRoda, r.eixoRoda[2], 0), buraco_t: lomba(m3(e.eixo), e.eixo[2] / 1000, 0) } as Partial<Record<Sit, THREE.Mesh>>;

  // ---------- Corte: um plano de lado a lado, no meio das vigas; sai o que fica à frente ----------
  const X_CORTE = 744, plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); let corte = 0;
  const cortada = (v: Viva) => corte > 0.004 && (v.g === 'viga' || v.g === 'tras');

  // ---------- Quadro ----------
  let sep = 0, forte = 0, sit: Sit | '' = '', lombaVis = { buraco_d: 0, buraco_t: 0 } as Record<string, number>, motorPronto = false, desbota = 0, q!: QuadroQ; const suave = (x: number) => x * x * (3 - 2 * x), CLARA = new THREE.Color(0xd3cfc6), aux = new THREE.Vector3();
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; }, vai = (x: number, alvo: number, dura: number) => (q.quente ? alvo : x + Math.sign(alvo - x) * Math.min(Math.abs(alvo - x), q.dt / dura));
  /** O motor é o da moto translúcida, vestido de peça; sai do grupo dela para continuar quando ela some. */
  function pegarMotor() {
    const g = repartirMoto(moto.g, grupoNoQuadro), m = g.get('motor'); motorPronto = true; if (!m) return; moto.g.updateMatrixWorld(true); raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert(), l: THREE.Mesh[] = []; for (const o of m.children) l.push(o as THREE.Mesh);
    for (const o of l) { const n = new THREE.Mesh(o.geometry as THREE.BufferGeometry); porMatriz(n, inv.clone().multiply(o.matrixWorld)); const me = materialDaForca('#8e959f', 'fundido', u, 1, 1.5); me.mat.side = THREE.DoubleSide; guardar('motor', n, me, 'motor.carcaca', 'motor', 'Motor, da moto translúcida', SAI_Q.motor); } m.removeFromParent();
  }
  const some = (g: GrupoQ) => (corte > 0.004 || q.corte ? !/^(viga|tras|motor)$/.test(g) : g === 'fixa' ? !q.fixa : q.abre > 0 || sep > 0.001 ? false : q.fixa ? /^(roda|garfo|direcao)/.test(g) : q.so && !/^(viga|tras|motor)$/.test(g));
  function pintar(novo: QuadroQ) {
    q = novo; if (!motorPronto && moto.g.children.length) pegarMotor();
    sep = vai(sep, q.abre, q.abre > sep ? 2.6 : 1.6); corte = vai(corte, +q.corte, 0.9); if (q.sit) { sit = q.sit; por(q.sit); } forte = vai(forte, +(!!q.sit && sep < 0.02), 0.35); desbota = vai(desbota, +(!!q.sit && q.sit !== 'contorno'), 0.5);
    u.uForte.value = forte; u.uAte.value = q.ate / 1000; u.uT.value = q.t; u.uCor.value.copy(q.escuro ? FORCA.escuro : FORCA.claro);
    plano.constant = (X_CORTE + 420 * (1 - suave(corte))) / 1000;
    const lombada = sit === 'buraco_d' ? 'd' : sit === 'buraco_t' ? 't' : ''; for (const x of rodas) x.m.rotation.x = -(giroDaRoda(x.qual, lombada === x.qual) * Math.PI) / 180;
    for (const k of ['buraco_d', 'buraco_t'] as const) { lombaVis[k] = vai(lombaVis[k], +(q.sit === k), 0.5); const m = lombas[k]!; m.visible = lombaVis[k] > 0.02; (m.material as THREE.MeshStandardMaterial).opacity = lombaVis[k]; }
    const s = suave(sep), doContorno = (v: Viva) => /^(caixa|viga_)/.test(v.nome), acende = (v: Viva) => (v.g === 'fixa' ? 0 : sit === 'contorno' ? +doContorno(v) * 99 : v.g === 'motor' ? +(sit === 'frear' || sit === 'acelerar') * 99 : v.g === 'roda_d' || v.g === 'roda_t' ? NA_RODA / 1000 : 99);
    for (const v of vivas) {
      v.teto.value = v.ateOnde = acende(v);
      v.vis = q.quente ? +!some(v.g) : esmaecer(v.vis, !some(v.g), q.dt); v.m.visible = v.vis > 0.02; opaco(v.me.mat, v.vis); v.m.renderOrder = v.vis < 0.999 ? 5 : 0; v.m.castShadow = v.vis > 0.6 && v.g !== 'fixa';
      const c = cortada(v); cortar(v.me.mat, c ? [plano] : null); if (v.g !== 'motor') comCorte(v.me.mat, c); v.me.mat.emissive.copy(v.id === q.selecionada && v.g !== 'fixa' ? REALCE : APAGA);
      v.me.mat.color.copy(v.cor).lerp(CLARA, 0.45 * desbota * (v.nome.startsWith('pneu') ? 0 : 1));   // com a força acesa, a peça perde um pouco da cor dela, para o vermelho não se confundir
      const em = v.m.parent!.position; if (v.g === 'roda_d') em.copy(v3(r.eixoRoda)); else if (v.g === 'roda_t') em.copy(v3(m3(e.eixo))); else em.set(0, 0, 0); em.addScaledVector(v.sai, s);
    }
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects(vivas.filter((v) => v.m.visible && v.vis > 0.25).map((v) => v.m), false).find((o) => !cortada(o.object.userData.viva as Viva) || plano.distanceToPoint(o.point) >= 0); if (!a) return null; const v = a.object.userData.viva as Viva; return { id: v.id, nome: v.como, ponto: a.point };
  }
  const spans = new Map<NomeQ, HTMLElement>(), DONO: Record<GrupoQ, string> = { viga: 'u25.1', tras: 'u25.1', fixa: 'u25.1', direcao: 'direcao.coluna', garfo: 'garfo.tubos', roda_d: 'roda.d', roda_t: 'roda.t', balanca: 'quadro.balanca', amortecedor: 'p28.1', motor: 'motor.carcaca' };
  function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(DONO[x.g])); spans.set(x, d); } }
  /** Quanto o conjunto do nome andou ao separar (mm). */
  const SAIU: Partial<Record<GrupoQ, P3>> = { garfo: DO_EIXO(SAI_GARFO), roda_d: DO_EIXO(SAI_GARFO), roda_t: SAI_Q.roda_t, balanca: SAI_Q.roda_t, amortecedor: SAI_Q.amortecedor, motor: SAI_Q.motor };
  const lugarDoNome = (x: NomeQ, em = aux) => { const d = SAIU[x.g] ?? [0, 0, 0], s = suave(sep); return em.copy(v3(m3([x.em[0] + d[0] * s, x.em[1] + d[1] * s, x.em[2] + d[2] * s]))); };
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if ((sep > 0.02 && sep < 0.97) || q.corte !== corte > 0.9) return []; const lista = sep > 0.9 ? 'separada' : q.lista;
    return NOMES.filter((x) => x.l.includes(lista) && !(x.largo && estreita)).flatMap((x) => { const d = spans.get(x)!, t = estreita && x.c ? x.c : x.t; if (d.textContent !== t) d.textContent = t; d.classList.toggle('sel', !!q.selecionada && DONO[x.g] === q.selecionada); return projeta(d, lugarDoNome(x)); });
  }
  return { pintar, acerta, criarNomes, nomes, lugarDoNome, raiz, vivas, pronta: () => faltam === 0, montada: () => sep < 0.02, luz: u };
}
