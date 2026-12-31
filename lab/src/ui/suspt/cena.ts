// A cena da suspensão traseira: as peças modeladas das fotos, a mola que se tinge com a força, o óleo que passa pelos furos, a bancada e a lomba.
// O lugar de cada peça vem de ../../pecas/susp-viva.ts; aqui só se desenha. Milímetros da moto [frente, esquerda, cima]: o `v3` de ../tres os leva à cena.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { V3 } from '../../pecas/freio-d';
import { camaras, CURSO_MAX, DESENHO, ENTRADA, estadoSusp, INDICE_MOLA, PARTES, posMola, quadroDe, type Anda, type Arquivo, type EstadoSusp, type P3 } from '../../pecas/susp-viva';
import { num } from '../comum';
import { esmaecer } from '../deslize';
import { clarao, comCorte, material, type Acabamento, type Estudio, type MaterialDeEstudio } from '../estudio';
import { fioAceso, luz } from '../fio-aceso';
import { cortar, type Chamada } from '../mecanismo';
import { tiraDaMoto, type Fantasma } from '../moto-fantasma';
import { v3 } from '../tres';
import { ATE_A_RODA, ATE_O_AMORTECEDOR, E0, F_MAX, LOMBA } from './conta';
import type { VerS } from './definicao';
import { aparece, separar, type FocoS } from './separar';
import { bancada, leque, pista, seta2, tracejado } from './tracos';

const OLEO = 0x2fa39a, GAS = 0xbfe0ff, AZUL = 0x2f6fd0, LARANJA = 0xe07b22, CLARO = 0xdffff8, REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0);
/** Lado (mm, para a direita da moto) em que ficam os traços por cima do desenho. */
const LADO = -168, Rt = ENTRADA.Rt * 1000, FRENTE = ENTRADA.L, EIXO_F = ENTRADA.Rd;

/** De que peça do catálogo cada parte é, e como se chama ao clicar nela. */
const DONO: [RegExp, string][] = [[/^(parafuso_)/, 'p28.2'], [/^(eixo_pivo|porca_pivo|espacador_central|luva_|tampa_pivo)/, 'p28.17'], [/^(eixo_roda|esticador|calco|espacador_roda|tampa_ponta)/, 'roda.t.eixo'], [/^protetor/, 'p28.10'], [/^(pneu|aro)/, 'roda.t'], [/^quadro/, 'p27.1'], [/^(balanca|suporte|rolamento|chapa)/, 'quadro.balanca']];
export const donoDe = (nome: string) => DONO.find(([r]) => r.test(nome))?.[1] ?? 'p28.1';
const COMO: Record<string, string> = { corpo: 'Corpo', tampa_reservatorio: 'Tampa do reservatório', pistao_flutuante: 'Pistão que separa óleo e gás', tubo: 'Tubo do óleo', anel_mola: 'Anel da mola', guia_haste: 'Guia da haste', mola: 'Mola', haste: 'Haste', pistao: 'Pistão com furos', vedacao_pistao: 'Vedação do pistão', batente: 'Batente de borracha', prato: 'Prato da mola', olhal_cima: 'Olhal de cima', bucha_borracha_baixo: 'Bucha de borracha', bucha_aco_baixo: 'Bucha de aço', bucha_borracha_cima: 'Bucha de borracha', bucha_aco_cima: 'Bucha de aço', suporte_amortecedor: 'Suporte do amortecedor', esticador_e: 'Esticador da corrente', esticador_d: 'Esticador da corrente', porca_pivo: 'Porca do eixo', espacador_central: 'Espaçador central', luva_e: 'Luva', luva_d: 'Luva', rolamento_e: 'Rolamento de agulhas', rolamento_d: 'Rolamento de agulhas' };
const ACAB = (n: string): Acabamento => (/borracha|batente|vedacao|pneu|protetor/.test(n) ? 'plastico' : /^(mola|prato|olhal_cima|anel|tampa|quadro)/.test(n) ? 'escuro' : /^(balanca|corpo|suporte|aro$|chapa)/.test(n) ? 'fundido' : /^(pistao$|pistao_flutuante)/.test(n) ? 'latao' : 'aco');
/** Vizinhas no corte: o lado do risco da seção não se repete. */
const RISCO = new Set(['pistao', 'tubo', 'suporte_amortecedor', 'guia_haste', 'pistao_flutuante', 'parafuso_baixo', 'parafuso_cima', 'espacador_central', 'calco_esticador_d', 'calco_esticador_e']);

// ---------- Nomes: a linha toca a parte onde ela está agora ----------
type Lista = 'longe' | 'fora' | 'presos' | 'corte' | 'furos' | 'cortado' | 'aberta' | 'medidas' | 'lomba';
interface Nome { t: string; parte: string; em: P3; l: Lista[]; /** só com espaço de sobra. */ largo?: true }
const NOMES: Nome[] = [
  { t: 'Roda', parte: 'aro', em: [-43, -51, 218], l: ['longe', 'fora'] }, { t: 'Balança', parte: 'balanca', em: [-380, -122, 5], l: ['longe', 'fora', 'aberta'] }, { t: 'Balança', parte: 'balanca', em: [-110, -112, 10], l: ['presos'] }, { t: 'Eixo da balança', parte: 'eixo_pivo', em: [0, -134, 0], l: ['fora'] }, { t: 'Eixo da balança', parte: 'eixo_pivo', em: [0, -40, 0], l: ['aberta'] },
  { t: 'Quadro', parte: 'quadro', em: [22, -125, 110], l: ['longe', 'fora', 'aberta'] }, { t: 'Quadro', parte: 'quadro', em: [40, -125, 200], l: ['presos'] }, { t: 'Eixo da roda', parte: 'eixo_roda', em: [-553, -140, 0], l: ['fora', 'aberta'] }, { t: 'Amortecedor', parte: 'mola', em: [0, -34, 170], l: ['longe', 'fora'] },
  { t: 'Parafuso de cima', parte: 'parafuso_cima', em: [-56, -30, 296], l: ['presos'] }, { t: 'Parafuso de baixo', parte: 'parafuso_baixo', em: [-222, -30, 83], l: ['presos'] }, { t: 'Mola', parte: 'mola', em: [0, -34, 170], l: ['presos', 'aberta', 'cortado'] }, { t: 'Reservatório', parte: 'corpo', em: [0, -88, 62], l: ['presos'], largo: true },
  { t: 'Corpo e reservatório', parte: 'corpo', em: [0, -88, 62], l: ['aberta'] }, { t: 'Tubo do óleo', parte: 'tubo', em: [0, -20, 130], l: ['aberta'] }, { t: 'Haste', parte: 'haste', em: [0, -6, 200], l: ['aberta'] }, { t: 'Pistão com furos', parte: 'pistao', em: [0, -16.5, 151], l: ['aberta'] }, 
  { t: 'Prato da mola', parte: 'prato', em: [0, -34, 254.5], l: ['aberta'], largo: true }, { t: 'Anel da mola', parte: 'anel_mola', em: [0, -33, 66], l: ['aberta'], largo: true }, { t: 'Pistão que separa óleo e gás', parte: 'pistao_flutuante', em: [0, -84, 70], l: ['aberta'], largo: true }, { t: 'Esticador da corrente', parte: 'esticador_d', em: [-583, -128, -10], l: ['aberta'], largo: true }, { t: 'Guia da corrente', parte: 'protetor_corrente', em: [-60, 92, 30], l: ['aberta'], largo: true },
  { t: 'Mola', parte: 'mola', em: [0, 29, 200], l: ['corte'] }, { t: 'Haste', parte: 'haste', em: [0, 0, 212], l: ['corte', 'cortado'] }, { t: 'Pistão', parte: 'pistao', em: [0, 5, 156], l: ['corte'] }, { t: 'Óleo', parte: '_oleo', em: [0, 5, 74], l: ['corte'] }, { t: 'Óleo', parte: '_oleo', em: [0, 0, 80], l: ['cortado', 'lomba'] }, { t: 'Tubo', parte: 'tubo', em: [0, 0, 80], l: ['lomba'] }, { t: 'Mola', parte: 'mola', em: [0, 0, 230], l: ['lomba'] }, { t: 'Gás', parte: '_gas', em: [0, -70, 87], l: ['corte'] }, { t: 'Pistão que separa óleo e gás', parte: 'pistao_flutuante', em: [0, -76, 70], l: ['corte'], largo: true },
  { t: 'Furo do pistão', parte: 'pistao', em: [0, 11.4, 155], l: ['furos'] }, { t: 'Pistão', parte: 'pistao', em: [0, -4, 151], l: ['furos'] }, { t: 'Tubo do óleo', parte: 'tubo', em: [0, 18.5, 122], l: ['furos'] }, { t: 'Pistão', parte: 'pistao', em: [0, 0, 155], l: ['cortado'], largo: true },
];

export type Marca = 'arco' | 'medidas' | 'encurta' | 'presos' | 'mola' | 'oleo';
export interface QuadroS {
  dt: number; quente: boolean; e: EstadoSusp; /** mm por segundo da tela: quanto o amortecedor encurta agora. */ ritmo: number; anda: boolean; /** quanto a traseira subiu (mm) e onde a lomba está (m, à frente do eixo); nulo: sem estrada, na bancada. */ zc: number; lomba: number | null; giro: number; semOleo: boolean;
  /** o que fica em cena: `corte`, o amortecedor sozinho; `aberto`, ele e a balança; `junta`, com a roda em transparência. */ perto: '' | 'corte' | 'aberto' | 'junta'; ver: VerS; corte: string; abre: { sistema: number; amort: number }; mostra: readonly Marca[]; selecionada: string; lista: Lista;
}

export function cenaSuspT(est: Estudio, moto: Fantasma) {
  const { cena, camera } = est, corpo = new THREE.Group(); cena.add(corpo);        // tudo o que se inclina com a moto na lomba
  const p3 = (a: ArrayLike<number>) => new THREE.Vector3(a[0] / 1000, a[1] / 1000, a[2] / 1000), naMoto = (p: P3): THREE.Vector3 => v3([p[0] / 1000, p[1] / 1000, p[2] / 1000] as V3);
  interface Viva { nome: string; m: THREE.Mesh; me: MaterialDeEstudio; id: string; vis: number; veu: number }
  const vivas = new Map<string, Viva>(), grupos = new Map<string, { g: THREE.Group; a: Arquivo; anda: Anda }>();
  const grupoDe = (a: Arquivo, anda: Anda = 'balanca') => { const k = a === 'balanca' && anda === 'quadro' ? 'balanca/quadro' : a; if (!grupos.has(k)) { const g = new THREE.Group(); g.matrixAutoUpdate = false; corpo.add(g); grupos.set(k, { g, a, anda }); } return grupos.get(k)!.g; };
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const p = PARTES[nome], pneu = nome === 'pneu', me = material(pneu ? '#24272c' : nome === 'aro' ? '#6b727c' : p.cor, ACAB(nome), RISCO.has(nome) ? -1 : 1), m = new THREE.Mesh(geo, me.mat); me.onda.frente = 9;
    if (p.borracha) (me.mat.userData.secao as THREE.Color).set(0x3d434c);              // borracha escura na seção, mas não preta
    m.castShadow = true; grupoDe(p.arquivo, p.anda).add(m); const v = { nome, m, me, id: donoDe(nome), vis: 0, veu: 1 }; m.userData.viva = v; vivas.set(nome, v); return m;
  };
  let faltam = 4;
  for (const a of ['amortecedor', 'balanca', 'quadro', 'roda'] as Arquivo[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/susp-t-${a}.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES[o.name]) l.push(o); }); for (const o of l) guardar(o.name, o.geometry as THREE.BufferGeometry); faltam--; });

  // Mola: os vértices são refeitos a cada comprimento.
  const geoMola = new THREE.BufferGeometry(), bufMola = new Float32Array(posMola(DESENHO).length), attMola = new THREE.BufferAttribute(new Float32Array(bufMola.length), 3); geoMola.setAttribute('position', attMola); geoMola.setIndex(INDICE_MOLA);
  const porMola = (L: number) => { posMola(L, bufMola); const a = attMola.array as Float32Array; for (let i = 0; i < bufMola.length; i++) a[i] = bufMola[i] / 1000; attMola.needsUpdate = true; geoMola.computeVertexNormals(); }; porMola(DESENHO); guardar('mola', geoMola).frustumCulled = false;
  const FRACA = new THREE.Color(0xa3121f), FORTE = new THREE.Color(0xff7a1c);

  // Óleo e gás: sólidos de 1 mm de altura, esticados até encher cada câmara.
  const YR = -66, liquido = (cor: number, g: THREE.BufferGeometry) => { const me = material(cor, 'plastico'), m = new THREE.Mesh(g, me.mat); (me.mat.userData.secao as THREE.Color).set(cor); me.mat.userData.liquido = true; grupoDe('amortecedor').add(m); return { m, me }; };
  const cil = (r: number, y = 0) => new THREE.CylinderGeometry(r / 1000, r / 1000, 0.001, 48).rotateX(Math.PI / 2).translate(0, y / 1000, 0), anel = (() => { const s = new THREE.Shape().absarc(0, 0, 0.01695, 0, 2 * Math.PI); s.holes.push(new THREE.Path().absarc(0, 0, 0.00605, 0, 2 * Math.PI, true)); return new THREE.ExtrudeGeometry(s, { depth: 0.001, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -0.0005); })();
  const fluidos = { baixo: liquido(OLEO, cil(16.95)), alto: liquido(OLEO, anel), reserva: liquido(OLEO, cil(17.95, YR)), gas: liquido(GAS, cil(17.95, YR)), desce: liquido(OLEO, cil(3.4)), canal: liquido(OLEO, new THREE.CylinderGeometry(0.0031, 0.0031, 0.047, 24).translate(0, -0.0245, 0.0385)) };
  const furos = Array.from({ length: 6 }, (_, k) => { const t = (2 * Math.PI * (k + 0.5)) / 6, f = liquido(OLEO, cil(2.38)); f.m.position.set((11.4 * Math.cos(t)) / 1000, (11.4 * Math.sin(t)) / 1000, 0.155); f.m.scale.z = 11.9; return f; });
  /** O óleo que passa pelos furos do corte: um fio claro de cada lado, preso ao pistão. */
  const jatos = new THREE.Group(); grupoDe('amortecedor').add(jatos); const LUZ = luz('225,255,248'), olho = { position: new THREE.Vector3() } as THREE.PerspectiveCamera, passa = [-1, 1].flatMap((s) => [-1, 0, 1].map((d) => {   // três fios por furo: vêm espalhados, apertam-se para passar e se abrem de novo
    const p = (fora: number, no: number, z: number): P3 => [-0.35, s * (11.4 + d * (Math.abs(z) > 14 ? fora : no)), z], f = fioAceso(jatos as unknown as THREE.Scene, { cor: '#2fa39a', r: 0.5, p: [p(3.6, 1, -23), p(2.6, 1, -15), p(1, 1.35, -7), p(1, 1.35, 7), p(2.6, 1, 15), p(3.6, 1, 23)] }, 13); f.m.castShadow = false; f.m.material.color.set(OLEO); f.vis = 1; return f; })); let desloca = 0;

  // ---------- Traços por cima: medidas, arco, forças ----------
  const sobre = (cor: number, op = 1) => new THREE.MeshBasicMaterial({ color: cor, depthTest: false, transparent: true, opacity: op }), noAmort = grupoDe('amortecedor');
  const ponto = (al: number, r: number, folga = 0): P3 => [E0.P[0] - r * Math.cos(al + folga), LADO, E0.P[2] - r * Math.sin(al + folga)], FOLGA = Math.atan2(E0.P[2] - E0.D[2], E0.P[0] - E0.D[0]) - E0.al;   // o parafuso de baixo fica acima da linha até a roda
  const linhas = (id: string) => { const g = new THREE.Group(); g.userData.id = id; g.visible = false; corpo.add(g); return g; }, arco = linhas('arco'), medidas = linhas('medidas'), encurta = linhas('encurta');
  const alEm = (m: number) => estadoSusp(m * CURSO_MAX).al, caminho = (r: number, folga: number, cor: number) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => naMoto(ponto(alEm(i / 23), r, folga)))), 40, 0.0028, 8), sobre(cor, 0.9)); 
  { const c = caminho(ATE_A_RODA, 0, AZUL); c.renderOrder = 11; arco.add(c, tracejado(Array.from({ length: 97 }, (_, i) => { const a = (2 * Math.PI * i) / 96; return naMoto([E0.eixo[0] + Rt * Math.cos(a), -70, E0.eixo[2] + Rt * Math.sin(a)]); }), 0.0022, AZUL, 0.026)); for (const m of [0, 1]) arco.add(tracejado([naMoto(ponto(alEm(m), 0)), naMoto(ponto(alEm(m), ATE_A_RODA))], 0.0014, AZUL, 0.02)); }
  /** O giro da balança, em volta do eixo dela. */
  const pino = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0032, 12, 48), sobre(AZUL)); pino.position.copy(naMoto(ponto(0, 0))); pino.rotation.y = Math.PI / 2; pino.renderOrder = 12; corpo.add(pino); const brilhoPino = clarao('#4f8be8', 0.05); brilhoPino.position.copy(pino.position); corpo.add(brilhoPino);
  const lequeRoda = leque(sobre(AZUL, 0.26), sobre(AZUL)), lequeAmort = leque(sobre(LARANJA, 0.5), sobre(LARANJA)); medidas.add(lequeRoda.g, lequeAmort.g);
  const barraRoda = seta2(sobre(AZUL), 0.0062), barraAmort = seta2(sobre(LARANJA), 0.0042), inteiro = tracejado([new THREE.Vector3(), new THREE.Vector3(0, 0, E0.L / 1000)], 0.0012, LARANJA, 0.012); medidas.add(barraRoda.g); encurta.add(barraAmort.g); encurta.add(inteiro);
  /** Onde cada ponta é presa. */
  const presos = [clarao('#ffb347', 0.034), clarao('#ffb347', 0.034)]; for (const c of presos) corpo.add(c);
  const FORCA = 0xffb020, forcas = [-1, 1].map((s) => { const x = seta2(sobre(FORCA), 0.0034, true); noAmort.add(x.g); return { x, s }; });
  const FEITIO = { vai: AZUL, oleo: 0x0d6f66 }, noTubo = (Object.keys(FEITIO) as (keyof typeof FEITIO)[]).map((k) => { const x = seta2(sobre(FEITIO[k]), 0.0014, true); noAmort.add(x.g); return { x, k }; });

  // ---------- Bancada, estrada e altura parada ----------
  const banco = bancada(cena, FRENTE), estrada = pista(cena, LOMBA), nivel = new THREE.Group(), TRAS = -260, ALTO = 868; cena.add(nivel); { const l = tracejado([naMoto([TRAS - 120, -30, ALTO]), naMoto([TRAS + 330, -30, ALTO])], 0.0022, 0x6b7280, 0.028); nivel.add(l); } const barraAlt = seta2(sobre(0x6b7280), 0.0062); nivel.add(barraAlt.g);
  let visB = 0, visE = 0, tirou = false; const visT: Record<string, number> = {};

  // ---------- Cortes ----------
  const CORTE = { tras: { p: new THREE.Plane(), k: 0, fora: 0.12 }, lado: { p: new THREE.Plane(), k: 0, fora: 0.12 } }, suave = (x: number) => x * x * (3 - 2 * x);
  /** O corte que atravessa a peça agora. De trás, leva também a balança; de lado, só o amortecedor. */
  const corteDe = (nome: string) => (CORTE.tras.k > 0.004 && PARTES[nome].arquivo !== 'roda' ? CORTE.tras : CORTE.lado.k > 0.004 && PARTES[nome].arquivo === 'amortecedor' ? CORTE.lado : undefined);

  // ---------- Quadro ----------
  const ex = { sistema: 0, amort: 0 }, mat4 = new THREE.Matrix4(), aux = new THREE.Vector3(), qI = new THREE.Quaternion(), EIXO_X = new THREE.Vector3(1, 0, 0), F = naMoto([FRENTE * 1000, 0, EIXO_F * 1000]), qMoto = moto.g.quaternion.clone(), cor = new THREE.Color(); let Lmola = 0, q!: QuadroS;
  const foco = (): FocoS => (ex.amort > ex.sistema ? 'amort' : 'sistema'), abertura = () => Math.max(ex.sistema, ex.amort);
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };
  function pintar(novo: QuadroS) {
    q = novo; const { e, dt } = q, k = q.quente ? 1 : Math.min(1, dt * 6);
    if (!tirou && moto.g.children.length) { tirou = true; tiraDaMoto(moto.g, (a, b) => a[0] > -0.4 && b[0] < 0.6 && b[1] < 0.74 && a[2] > -0.19 && b[2] < 0.19); }
    for (const n of ['sistema', 'amort'] as const) { const d = q.abre[n] - ex[n]; if (n === 'amort' && d > 0 && ex.amort < 0.02 && !q.quente && (vivas.get('quadro')?.vis ?? 0) > 0.05) continue; ex[n] += Math.sign(d) * Math.min(Math.abs(d), q.quente ? 1 : dt / (d > 0 ? 4.4 : 2.2)); }   // devagar, para se ver a ordem da desmontagem
    const u = abertura(), qual = foco(), fechado = u < 0.02;

    // A moto se inclina em volta da roda da frente: a traseira sobe `zc`, e a roda de trás acompanha a conta.
    corpo.quaternion.setFromAxisAngle(EIXO_X, -q.zc / (FRENTE * 1000)); corpo.position.copy(F).sub(aux.copy(F).applyQuaternion(corpo.quaternion)); moto.g.quaternion.copy(corpo.quaternion).multiply(qMoto); moto.g.position.copy(corpo.position); corpo.updateMatrixWorld();
    for (const { g, a, anda } of grupos.values()) { const c = quadroDe(a, e, anda); g.matrix.copy(mat4.makeBasis(v3(c.x), v3(c.y), v3(c.z)).setPosition(naMoto(c.o))); g.matrixWorldNeedsUpdate = true; }
    if (Math.abs(e.L - Lmola) > 0.02) { Lmola = e.L; porMola(e.L); }
    for (const [n, x] of Object.entries(CORTE)) x.k = q.quente ? +(q.corte === n) : Math.max(0, Math.min(1, x.k + (q.corte === n ? dt : -dt) / 1.1));
    { const c = quadroDe('amortecedor', e), n = v3(c.x).applyQuaternion(corpo.quaternion).normalize(), o = naMoto(c.o).applyMatrix4(corpo.matrixWorld); CORTE.tras.p.setFromNormalAndCoplanarPoint(n, o); CORTE.tras.p.constant += CORTE.tras.fora * (1 - suave(CORTE.tras.k)); CORTE.lado.p.setFromNormalAndCoplanarPoint(v3([0, 1, 0]), o); CORTE.lado.p.constant += CORTE.lado.fora * (1 - suave(CORTE.lado.k)); }

    // Quem aparece, quanto, onde está e com que cor.
    const f = Math.min(1, e.forca / F_MAX);
    for (const v of vivas.values()) {
      const { arquivo } = PARTES[v.nome], roda = arquivo === 'roda', quadro = arquivo === 'quadro', some = (roda && (q.perto === 'corte' || q.perto === 'aberto' || q.ver === 'semRoda' || q.ver === 'amort')) || (quadro && (q.perto === 'corte' || q.perto === 'aberto'));
      v.vis = q.quente ? +!some : esmaecer(v.vis, !some, dt); v.veu += ((roda && (q.perto === 'junta' || q.ver === 'medidas') ? 0.2 : 1) - v.veu) * k;
      const op = v.vis * v.veu * (fechado ? 1 : aparece(v.nome, u, qual)), c = corteDe(v.nome); v.m.visible = op > 0.02; opaco(v.me.mat, op); v.m.renderOrder = op < 0.999 ? 5 : 0; v.m.castShadow = op > 0.6;
      cortar(v.me.mat, c ? [c.p] : null); comCorte(v.me.mat, !!c); v.me.mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      v.m.position.copy(p3(separar(v.nome, e, u, qual))); if (PARTES[v.nome].anda === 'roda') v.m.rotation.y = q.giro;
    }
    { const m = vivas.get('mola')!, x = fechado ? f : 0.1; m.me.mat.color.copy(FRACA).lerp(FORTE, Math.pow(x, 1.2)); (m.me.mat.userData.secao as THREE.Color).copy(m.me.mat.color).lerp(cor.set(0xffffff), 0.25); m.me.onda.cor.set(0xffa032); m.me.onda.forca = 0.75 * x; }

    // Óleo e gás: só com a peça inteira, e só o corte os mostra.
    const cam = camaras(e), corta = CORTE.tras.k > 0.004 ? CORTE.tras : CORTE.lado.k > 0.004 ? CORTE.lado : null, ha = !!corta && fechado && vivas.has('tubo'), oleo = ha && !q.semOleo;
    for (const n of ['baixo', 'alto', 'reserva', 'gas'] as const) { const [a, b] = cam[n]; fluidos[n].m.scale.z = b - a; fluidos[n].m.position.z = (a + b) / 2000; } fluidos.desce.m.scale.z = 9.9; fluidos.desce.m.position.z = 0.0411;
    const dz = e.L - DESENHO; for (const x of furos) x.m.position.z = (155 + dz) / 1000;
    for (const x of [...Object.values(fluidos), ...furos]) { x.m.visible = x === fluidos.gas ? ha : oleo; cortar(x.me.mat, corta ? [corta.p] : null); comCorte(x.me.mat, !!corta); opaco(x.me.mat, 1); }
    // O óleo passando: do lado de baixo para o de cima quando encurta, e de volta quando estica; mais aceso quanto mais depressa.
    const passo = oleo && CORTE.tras.k > 0.9 && q.mostra.includes('oleo'), veloz = Math.min(1, Math.abs(q.ritmo) / 14), sentido = q.ritmo < 0 ? -1 : 1; jatos.visible = passo; jatos.position.z = (155 + dz) / 1000; if (q.anda) desloca += sentido * veloz * 26 * dt;
    if (passo) { jatos.updateWorldMatrix(true, false); olho.position.copy(camera.position); jatos.worldToLocal(olho.position); passa.forEach((x, i) => { x.pintar({ cor: cor.set(CLARO), mapa: () => LUZ, sentido, forca: 0.45 * veloz, clarao: veloz, desloca: desloca + 4 * (i % 3), ate: 1e6 }, olho, 0.0042); }); }

    // Traços por cima: cada um acende e apaga aos poucos.
    const mostra = (n: Marca) => { const quer = q.mostra.includes(n) && fechado; return (visT[n] = q.quente ? +quer : Math.max(0, Math.min(1, (visT[n] ?? 0) + (quer ? dt : -dt) / 0.4))); };
    const pinta = (g: THREE.Object3D, op: number) => { g.visible = op > 0.02; g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m) m.opacity = op * (m.userData.op ??= m.opacity); }); };
    const vArco = mostra('arco'), vMed = mostra('medidas'), vEnc = mostra('encurta'), vPre = mostra('presos'), vMola = mostra('mola'), vOleo = mostra('oleo');
    pinta(arco, vArco); pinta(medidas, vMed); pinta(encurta, vEnc); pinta(pino, Math.max(vArco, vMed)); brilhoPino.visible = Math.max(vArco, vMed) > 0.02; brilhoPino.material.opacity = 0.55 * Math.max(vArco, vMed);
    if (medidas.visible) { const em = (al: number, r: number, g: number) => naMoto(ponto(al, r, g)); lequeRoda.por((al) => em(al, ATE_A_RODA, 0), em(0, 0, 0), E0.al, e.al); lequeAmort.por((al) => em(al, ATE_O_AMORTECEDOR, FOLGA), em(0, 0, 0), E0.al, e.al); const x = E0.eixo[0] - Rt - 34; barraRoda.por(naMoto([x, LADO, E0.eixo[2]]), naMoto([x, LADO, e.eixo[2]])); }
    if (encurta.visible) {   // a ponta de cima não sai do lugar; a medida é o quanto a de baixo já subiu
      const c = quadroDe('amortecedor', e), em = (z: number): P3 => [0, 1, 2].map((i) => c.o[i] + 60 * c.x[i] + (i === 1 ? LADO + 120 : 0) + z * c.z[i]) as P3, baixo = em(e.L - E0.L), topo = em(e.L); barraAmort.por(naMoto(baixo), naMoto(em(0)));
      const a = naMoto(topo); inteiro.position.copy(a); inteiro.quaternion.setFromUnitVectors(aux.set(0, 0, 1), naMoto(baixo).sub(a).normalize());
    }
    presos.forEach((c, i) => { c.visible = vPre > 0.02; c.material.opacity = vPre * (0.35 + 0.45 * f); c.position.copy(naMoto(i ? [e.D[0], -34, e.D[2]] : [e.U[0], -34, e.U[2]])); });
    for (const { x, s } of forcas) { const L = 0.01 + 0.062 * f, z = s > 0 ? 238 + dz : 80; x.g.visible = vMola > 0.02; pinta(x.g, vMola); x.por(p3([-2, 48, z - s * 12]), p3([-2, 48, z - s * 12 + s * L * 1000])); }
    for (const { x, k: qualSeta } of noTubo) { const s = qualSeta === 'vai' ? sentido : -sentido, y = qualSeta === 'vai' ? 36 : -36, L = 5 + 19 * veloz, z = 173 + dz; pinta(x.g, CORTE.tras.k > 0.9 ? vOleo * Math.min(1, veloz * 4) : 0); x.por(p3([-6, y, z - (s * L) / 2]), p3([-6, y, z + (s * L) / 2])); }

    // Bancada, enquanto a roda sobe com o quadro parado; estrada, na lomba.
    const naRua = q.lomba !== null, base = q.perto !== 'corte' && q.perto !== 'aberto' && fechado && q.ver === 'tudo'; visB = q.quente ? +(base && !naRua) : esmaecer(visB, base && !naRua, dt); visE = q.quente ? +(base && naRua) : esmaecer(visE, base && naRua, dt);
    banco.por(e.eixo[2] / 1000 - ENTRADA.Rt, visB); estrada.por(q.lomba ?? 1, visE); est.piso.position.y = -0.162; est.piso.visible = est.piso.visible && visB > 0.5;
    nivel.visible = visE > 0.02; if (nivel.visible) { pinta(nivel, visE); const sobe = (q.zc * (FRENTE * 1000 - TRAS)) / (FRENTE * 1000); barraAlt.por(naMoto([TRAS, -30, ALTO]), naMoto([TRAS, -30, ALTO + sobe])); (barraAlt.mat).color.set(q.semOleo ? 0xd6281e : 0x1f8f86); }
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const alvos = [...vivas.values()].filter((v) => v.m.visible && v.vis * v.veu > 0.25).map((v) => v.m);
    const a = ray.intersectObjects(alvos, false).find((o) => { const c = corteDe((o.object.userData.viva as Viva).nome); return !c || c.p.distanceToPoint(o.point) >= 0; }); if (!a) return null; const v = a.object.userData.viva as Viva; return { id: v.id, nome: COMO[v.nome], ponto: a.point };
  }
  /** Altura (mm) do arame da mola no lado `y` mais perto de `z`: o traço do nome cai no arame, e não no vão entre duas voltas. */
  const naMola = (y: number, z: number) => { let melhor = z, d0 = 1e9; for (let i = 0; i < bufMola.length; i += 3) if (Math.sign(bufMola[i + 1]) === Math.sign(y) && Math.abs(bufMola[i]) < 2.5 && Math.abs(Math.abs(bufMola[i + 1]) - 29.4) < 1.5) { const d = Math.abs(bufMola[i + 2] - z); if (d < d0) { d0 = d; melhor = bufMola[i + 2]; } } return melhor; };
  const spans = new Map<Nome, HTMLElement>(), med: HTMLElement[] = [];
  function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(x.parte.startsWith('_') ? 'p28.1' : donoDe(x.parte))); spans.set(x, d); } for (let i = 0; i < 4; i++) { const d = nome(''); d.style.borderLeft = `4px solid ${i % 2 ? '#e07b22' : '#2f6fd0'}`; med.push(d); } }
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    const aberta = abertura() > 0.94, lista: Lista = aberta ? 'aberta' : q.lista; if (!aberta && abertura() > 0.02) return [];
    if ((lista === 'corte' || lista === 'furos') && CORTE.tras.k < 0.9) return []; if (lista === 'lomba' && (estreita || CORTE.lado.k < 0.9)) return []; const out: Chamada[] = [];   // em tela estreita, o alto é do gráfico
    for (const x of NOMES) {
      if (!x.l.includes(lista) || (x.largo && estreita) || (aberta && foco() === 'amort' && PARTES[x.parte].arquivo !== 'amortecedor')) continue; const v = vivas.get(x.parte), m = v?.m; if (!x.parte.startsWith('_') && (!m?.visible || v!.vis * v!.veu < 0.12)) continue; if ((x.parte === '_oleo' && q.semOleo) || (x.t === 'Tubo' && !q.semOleo)) continue;
      if (x.parte.startsWith('_')) noAmort.localToWorld(aux.copy(p3(x.em))); else if (x.parte === 'aro') m!.parent!.localToWorld(aux.copy(p3(x.em)).add(m!.position)); else if (x.parte === 'mola') m!.localToWorld(aux.copy(p3([x.em[0], x.em[1], naMola(x.em[1], x.em[2])]))); else m!.localToWorld(aux.copy(p3(x.em)));   // a roda gira; o nome não
      const d = spans.get(x)!; d.classList.toggle('sel', !!q.selecionada && (v?.id ?? 'p28.1') === q.selecionada); out.push(...projeta(d, aux));
    }
    if (lista === 'medidas') {
      const t = [`sobe ${num(q.e.curso, 0)} mm`, `encurta ${num(q.e.encurtou, 0)} mm`, `${num(ATE_A_RODA, 0)} mm até o eixo`, `${num(ATE_O_AMORTECEDOR, 0)} mm até o eixo`], em = [naMoto([E0.eixo[0] - Rt - 34, LADO, (E0.eixo[2] + q.e.eixo[2]) / 2]), barraAmort.meio(), naMoto(ponto(q.e.al, ATE_A_RODA * 0.72)), naMoto(ponto(q.e.al, ATE_O_AMORTECEDOR * 0.6, FOLGA))];
      med.forEach((d, i) => { if (d.textContent !== t[i]) d.textContent = t[i]; out.push(...projeta(d, corpo.localToWorld(em[i]))); });
    }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, pronta: () => faltam === 0, /** tudo encaixado: já se pode contar a história. */ montada: () => abertura() < 0.02 };
}
