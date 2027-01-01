// A cena das válvulas: as peças dos GLB de sempre, no lugar delas na moto, movidas pela conta de ../../pecas/valv-viva.ts. Aqui só se desenha.
// Metros na cena: X para a direita da moto, Y para cima, Z para trás. As peças ficam no referencial do motor (X para a frente, Y ao longo do cilindro, Z para a direita).
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { CAMINHOS, COROA, D, descida, elo, ELOS, INDICE_MOLAS, LADOS, LEVANTAMENTO, PARTES_VALV, PASSO, poseValv, posMolas, Y_GAXETA, Z_CORRENTE, type ArquivoValv, type EstadoValv, type LadoId, type P2, type P3 } from '../../pecas/valv-viva';
import { arcoDoGiro, doTensor, EIXO_T, emCenaT, INDICE_FITA, posFita, poseT, separarT, type EstadoT } from '../../pecas/tensor-vivo';
import { LUGAR_MOTOR } from '../cambio-no-lugar';
import { esmaecer, suave } from '../deslize';
import { comCorte, material, type Estudio, type MaterialDeEstudio } from '../estudio';
import { cortar, type Chamada } from '../mecanismo';
import { arredonda, fita, porArco, porForca, type Fita } from '../sentido';
import { caminhoDaMola, caminhoDoEmpurrao, daMola, detalheDa, doComando, empurrao, sobra, type Folga } from './conta';
import { NOMES, type NomeV } from './nomes';
import { aparencia, COR, idDe, MARCAS, naCena, risco, TROCA } from './pecas';
import { aperto, FORA, separar } from './separar';

/** O que se mostra: a escolha da pessoa, ou o que o passo pede. */
export type Olhar = 'tudo' | 'conjunto' | 'metade' | 'ressalto' | 'tempos' | 'folga' | 'marcas' | 'tensor';
interface Viva { nome: string; id: string; m: THREE.Mesh; me: MaterialDeEstudio; /** a cor dela, sem força. */ cor: THREE.Color; op: number; aceso: number; /** quanto cada elo está aceso (0 a 1), só na corrente. */ elos?: THREE.InstancedMesh }
export interface QuadroVl {
  dt: number; quente: boolean; /** ângulo do ciclo (graus) e dentes que a corrente pulou (pode estar no meio do pulo). */ f: number; salto: number; olhar: Olhar; abre: number; selecionada: string; lista: string;
  /** de 0 a 1: até onde a força já foi, do virabrequim ao comando; nulo: não se mostra. */ corrente: number | null; /** mostrar o empurrão do ressalto, e a mola que devolve. */ empurra: boolean; mola: boolean;
  /** voltas desde a partida, para os arcos que crescem. */ girou: number | null; /** arcos de sentido nas duas rodas. */ sentido: boolean; /** ar, gases, seta do pistão e queima. */ tempos: boolean; /** folga desenhada; nulo: a de verdade. */ folga: Folga | null; bateu: boolean;
  /** o que se separa. */ foco: 'tudo' | 'tensor'; /** o tensor: a haste, a chave e o tampão. */ tensor: EstadoT; /** no tensor: a mola empurra, ou a corrente empurra de volta. */ mostraT: 'avanca' | 'segura' | null;
}
export interface Lente { em: P3; /** para onde fica o alto da lente, no referencial do motor. */ alto: P2; /** a ponta do parafuso, lisa: a malha dela tem facetas que só esta lente vê. */ ponta: boolean; /** lado do quadro visto (mm). */ campo: number; /** vista da ponta do tensor, só com as peças dele, cortadas em `em`; senão, vista do lado da corrente. */ daPonta?: boolean; x: number; y: number; L: number }
const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), Z = new THREE.Vector3(0, 0, 1), X = new THREE.Vector3(1, 0, 0), RAD = Math.PI / 180, PLANO_Z = 13.5;
const CORTADAS = /^(cabecote|torre|cilindro|pistao|aneis|pino_pistao|eixo_comando|rolamento|sedes|guias|retentores|assentos|pratos|travas|molas|eixo_balancim|arruelas)/, CORTADAS_T = /^(tensor|placa_tensor|anel_tensor|haste_tensor|ponta_tensor|tampa_tensor|anelo_tensor|junta_tensor|mola_tensor|cilindro)$/, CASCA: Record<string, number> = { cabecote: 0.13, tampa: 0.1, cilindro: 0.1, torre_esquerda: 0.2, torre_direita: 0.12, pistao: 0.5, aneis: 0.5, pino_pistao: 0.4, biela: 0.5 };
/** A frente da corrente, a que puxa: do alto da roda pequena ao lado da grande (mm ao longo do laço). */
const RETA = 220;

export function cenaValvulas(est: Estudio) {
  const { cena, camera, renderer } = est, vivas = new Map<string, Viva>(), g = new THREE.Group(), g2 = new THREE.Group(); LUGAR_MOTOR.decompose(g.position, g.quaternion, g.scale); cena.add(g); TROCA.decompose(g2.position, g2.quaternion, g2.scale); g.add(g2); g.updateMatrixWorld(true);
  const mm = (p: P3, em = new THREE.Vector3()) => em.set(p[0], p[1], p[2]).divideScalar(1000), noMundo = (p: P3) => mm(naCena(p)), claro = new THREE.Color(COR.elo), rosa = new THREE.Color(COR.marca), amarelo = new THREE.Color(0xffc400);
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const { cor, acab, risco: r } = aparencia(nome), me = material(cor, acab, r, 0.15), corrente = nome.startsWith('elo_'), m = corrente ? new THREE.InstancedMesh(geo, me.mat, ELOS / 2) : new THREE.Mesh(geo, me.mat); me.onda.cor.set(COR.forca); if (acab === 'aco') Object.assign(me.mat, { metalness: 0.6, roughness: 0.45 });
    if (corrente) { me.mat.color.set(0xffffff); for (let i = 0; i < ELOS / 2; i++) (m as THREE.InstancedMesh).setColorAt(i, claro); }
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); const v: Viva = { nome, id: idDe(nome), m, me, cor: new THREE.Color(cor), op: 0, aceso: 0, elos: corrente ? (m as THREE.InstancedMesh) : undefined }; m.userData.viva = v; vivas.set(nome, v);
  };
  let faltam = 3; for (const a of ['comando', 'valvulas', 'motor'] as ArquivoValv[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/valv-${a}.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_VALV[o.name]) l.push(o); }); for (const o of l) guardar(o.name, o.geometry); faltam--; if (!faltam) riscar(); });
  const molas = (['adm', 'esc'] as LadoId[]).map((id) => { const geo = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(posMolas(id, 0).map((x) => x / 1000), 3); geo.setAttribute('position', at); geo.setIndex(INDICE_MOLAS); geo.computeVertexNormals(); guardar(`molas_${id}`, geo); return { id, geo, at, ab: 0 }; });
  const fitaT = (() => { const geo = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(posFita(6).map((x) => x / 1000), 3); geo.setAttribute('position', at); geo.setIndex(INDICE_FITA); geo.computeVertexNormals(); guardar('mola_tensor', geo); return { geo, at, d: 6 }; })();
  /** A haste quente fica mais comprida: a malha da válvula de escape estica a partir da sede, ao longo da haste. */
  let esticada = 0; const esticar = (n: number) => {
    const v = vivas.get('valvulas_esc'); if (!v || Math.abs(n - esticada) < 0.005) return; const at = v.m.geometry.getAttribute('position') as THREE.BufferAttribute, l = LADOS.esc, k = (1 + n / 88) / (1 + esticada / 88) - 1; esticada = n;
    for (let i = 0; i < at.count; i++) { const s = (at.getX(i) * 1000 - l.P[0]) * l.u[0] + (at.getY(i) * 1000 - l.P[1]) * l.u[1]; if (s > 0) at.setXY(i, at.getX(i) + (l.u[0] * s * k) / 1000, at.getY(i) + (l.u[1] * s * k) / 1000); } at.needsUpdate = true;
  };

  // ---------- Tinta, arcos, fitas, ar e queima ----------
  const tintas: { em: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial; vis: number }[] = [];
  const riscar = () => { for (const r of MARCAS) { const mat = new THREE.MeshStandardMaterial({ color: COR.marca, roughness: 0.45, metalness: 0, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), m = new THREE.Mesh(risco(vivas.get(r.em)!.m.geometry, r), mat); m.visible = false; m.frustumCulled = false; g.add(m); tintas.push({ em: r.em, m, mat, vis: 0 }); } };
  const crescem = fita(g2, 0.25), sentidos = fita(g2, 0.12), seta = fita(g, 0.55), setaMola = fita(g, 0.7), ar = fita(g, 0.9), pistao = fita(g, 0.9), alto = fita(g, 1), giroT = fita(g, 0.35), setaT = fita(g, 0.7);
  const contornos = (['adm', 'esc'] as LadoId[]).map((id) => { const pts = LADOS[id].perfil(120).map(([x, y]) => mm([x, y, 15])), m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.0007, 6, true), new THREE.MeshBasicMaterial({ color: COR[id], depthTest: false, transparent: true })); m.renderOrder = 6; m.visible = false; g.add(m); return m; });
  const fogo = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.001, 0.001), new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, depthWrite: false })); fogo.renderOrder = 6; fogo.visible = false; g.add(fogo);
  const estrela = new THREE.Shape(); for (let i = 0; i < 20; i++) { const r = i % 2 ? 0.003 : 0.008, a = (i * Math.PI) / 10; estrela[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } const faisca = new THREE.Mesh(new THREE.ShapeGeometry(estrela), new THREE.MeshBasicMaterial({ color: 0xffe14a, depthTest: false, transparent: true })); faisca.position.copy(mm([0, Y_GAXETA + 3, 20])); faisca.renderOrder = 12; faisca.visible = false; g.add(faisca);

  // ---------- Quanto de cada peça se vê ----------
  let q!: QuadroVl, ex = 0, exT = 0, corte = 0, planoZ = PLANO_Z, fluxo = 0; const planos = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)];
  const GIRAM = /^(virabrequim|roda_virabrequim|elo_|roda_comando|marcas_roda|parafuso_comando|eixo_comando|ressalto_|espacador)/;
  function opacidade(nome: string): number {
    const p = PARTES_VALV[nome], t = doTensor(nome), noT = exT > 0.004 || (q.abre > 0 && q.foco === 'tensor');
    if (t && !emCenaT(nome, q.tensor)) return 0;
    if (noT) return t ? 1 : nome === 'cilindro' ? 0.22 : /^(guia_|elo_|roda_|parafuso_pivo)/.test(nome) ? 0.6 : 0;
    if (q.olhar === 'tensor') return t ? 1 : nome === 'cilindro' ? 0.32 : nome === 'guia_movel' || nome.startsWith('elo_') ? 1 : /^(guia_|roda_|parafuso_pivo)/.test(nome) ? 0.8 : 0;
    if (ex > 0.004 || q.abre > 0) return FORA(nome) ? 0 : nome === 'cabecote' ? 0.3 : 1;
    switch (q.olhar) {
      case 'conjunto': case 'tudo': return CASCA[nome] ?? 1;
      case 'metade': return GIRAM.test(nome) ? 1 : p.grupo === 'corrente' ? (nome.startsWith('tampa') ? 0 : 0.22) : 0;
      case 'marcas': return ['tampa', 'tampa_tensor', 'anelo_tensor', 'torre_esquerda', 'biela', 'virabrequim'].includes(nome) ? 0 : { cabecote: 0.13, cilindro: 0.12, torre_direita: 0.1, pistao: 0.8, aneis: 0.8 }[nome] ?? 1;
      default: {
        if (p.grupo === 'corrente' || ['tampa', 'virabrequim', 'espacador', 'anel_trava', 'biela'].includes(nome) || nome.includes('placa')) return 0;
        if (q.olhar === 'tempos') return nome === 'ressalto_esc' ? 0.45 : 1; return p.lado === 'adm' || p.grupo === 'motor' || nome.startsWith('torre') || nome === 'cilindro' ? 0 : 1;
      }
    }
  }
  const comPlano = (nome: string) => corte > 0.004 && (q.olhar === 'tensor' ? CORTADAS_T.test(nome) : CORTADAS.test(nome) || (q.olhar === 'folga' && /^(balancim|porcas)/.test(nome)));
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };

  // ---------- Quadro ----------
  const c0 = new THREE.Vector3(), aux = new THREE.Vector3(), olho = new THREE.Vector3(), mElo = new THREE.Matrix4(), MAIOR = new THREE.Vector3(1.05, 1.5, 1.35), corElo = new THREE.Color();
  const estadoDe = (): EstadoValv => ({ f: q.f, salto: q.salto, detalhe: q.folga ? detalheDa(q.folga, doComando(q.f, q.salto)) : undefined });
  function pintar(novo: QuadroVl) {
    q = novo; const { dt, quente } = q, passo = (de: number, ate: number, s: number) => (quente ? ate : de + Math.sign(ate - de) * Math.min(Math.abs(ate - de), dt / s)); const a1 = q.foco === 'tudo' ? q.abre : 0, a2 = q.foco === 'tensor' ? q.abre : 0; ex = passo(ex, a1, a1 > ex ? 7 : 3); exT = passo(exT, a2, a2 > exT ? 9 : 3);
    corte = passo(corte, +(['ressalto', 'tempos', 'folga', 'tensor'].includes(q.olhar) && q.abre === 0), 1.2); { const alvo = q.olhar === 'tensor' ? EIXO_T[2] : PLANO_Z; planoZ = corte < 0.01 ? alvo : passo(planoZ, alvo, 1 / 40); } planos[0].constant = (planoZ + 75 * (1 - suave(corte))) / 1000;
    const e = estadoDe(), fc = doComando(q.f, q.salto), cresce = q.folga?.cresce ?? 0, abre = e.detalhe?.esc?.abre ?? 0; esticar(cresce);
    for (const x of molas) { const ab = LADOS[x.id].abertura(fc) + (x.id === 'esc' ? abre - cresce * 0.9 : 0) + aperto(ex); if (Math.abs(ab - x.ab) > 0.004) { x.ab = ab; posMolas(x.id, ab).forEach((v, i) => { (x.at.array as Float32Array)[i] = v / 1000; }); x.at.needsUpdate = true; x.geo.computeVertexNormals(); } }
    if (Math.abs(fitaT.d - q.tensor.d) > 0.003) { fitaT.d = q.tensor.d; posFita(fitaT.d).forEach((v, i) => { (fitaT.at.array as Float32Array)[i] = v / 1000; }); fitaT.at.needsUpdate = true; fitaT.geo.computeVertexNormals(); }
    for (const v of vivas.values()) {
      const quer = opacidade(v.nome); v.op = quente ? quer : quer > v.op ? Math.min(quer, esmaecer(v.op, true, dt)) : Math.max(quer, esmaecer(v.op, false, dt)); v.m.visible = v.op > 0.02; if (!v.m.visible) { v.aceso = 0; continue; }
      opaco(v.me.mat, v.op); v.m.castShadow = v.op > 0.6; v.m.renderOrder = v.op < 0.999 ? 5 : 0; const cx = comPlano(v.nome); cortar(v.me.mat, cx ? planos : null); comCorte(v.me.mat, cx); v.me.mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      if (v.elos) { corrente(v.elos, v.nome === 'elo_par' ? 0 : 1); continue; }
      if (doTensor(v.nome)) { const t = exT > 0 ? separarT(v.nome, exT) : poseT(v.nome, q.tensor); mm(EIXO_T, c0); v.m.scale.set(1, t.abre, t.abre); v.m.quaternion.setFromAxisAngle(X, t.giro); v.m.position.copy(c0).sub(aux.copy(c0).multiply(v.m.scale).applyQuaternion(v.m.quaternion)); v.m.position.x += t.x / 1000; acende(v, fc); continue; }
      const p = poseValv(v.nome, e), s = ex > 0 ? separar(v.nome, ex) : null; v.m.quaternion.setFromAxisAngle(Z, p.a); mm(p.centro, c0); v.m.position.copy(c0).sub(aux.copy(c0).applyQuaternion(v.m.quaternion)).add(mm(p.o, aux)); if (s) v.m.position.add(mm(s, aux));
      if (cresce && /^(pratos|travasb?)_esc/.test(v.nome)) v.m.position.add(mm([LADOS.esc.u[0] * cresce * 0.9, LADOS.esc.u[1] * cresce * 0.9, 0], aux)); acende(v, fc);
    }
    for (const t of tintas) { const v = vivas.get(t.em)!, quer = q.girou !== null && ex === 0; t.vis = passo(t.vis, +quer, 0.3); t.m.visible = t.vis > 0.02 && v.m.visible; t.mat.opacity = t.vis; t.m.quaternion.copy(v.m.quaternion); t.m.position.copy(v.m.position); }
    camera.getWorldDirection(olho); olho.transformDirection(g.matrixWorld.clone().invert()); setas(fc);
  }
  /** Os elos: três rosa, para seguir com os olhos; os que puxam acendem de baixo para cima, até onde a força chegou. */
  function corrente(m: THREE.InstancedMesh, par: number) {
    const puxa = q.corrente === null ? 0 : Math.max(0, Math.min(1, (q.corrente - 0.25) / 0.45)), andou = (q.f / 360) * 17 * PASSO; for (let k = 0; k < ELOS / 2; k++) {
      const i = 2 * k + par, { em, a } = elo(i, q.f), s = (((andou + i * PASSO) % (ELOS * PASSO)) + ELOS * PASSO) % (ELOS * PASSO), acesa = puxa > 0 && s < RETA && s > RETA * (1 - puxa); mElo.makeRotationZ(a).setPosition(em[0] / 1000, em[1] / 1000, Z_CORRENTE / 1000); if (i < 3 && !acesa && q.olhar !== 'marcas') mElo.scale(MAIOR);
      m.setMatrixAt(k, mElo); m.setColorAt(k, corElo.copy(i < 3 && q.olhar !== 'marcas' ? rosa : acesa ? amarelo : claro)); } m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  /** A cor de quem empurra vai na própria peça: amarelo da força do motor, verde da mola, vermelho do calor e da batida. */
  function acende(v: Viva, fc: number) {
    let alvo = 0, cor: number = COR.forca; const base = v.nome.replace(/_esc$/, ''), F = q.corrente;
    if (F !== null) { const u = (de: number) => Math.max(0, Math.min(1, (F - de) / 0.12)); alvo = 1.5 * (/^(virabrequim|roda_virabrequim)$/.test(v.nome) ? u(0.05) : v.nome === 'roda_comando' ? u(0.7) : /^(eixo_comando|ressalto_)/.test(v.nome) ? u(0.86) : 0); }
    if (q.empurra && v.nome.endsWith('_esc')) { const E = empurrao('esc', fc), k = { ressalto: E.ressalto, rolete: E.rolete, balancim: E.balancim, porcas: E.parafuso, parafusos: E.parafuso, valvulas: E.valvula }[base]; if (k) alvo = 1.6 * k; }
    if (q.mola && base === 'molas') { alvo = 1.7 * daMola('esc', fc); cor = COR.empurraMola; }
    if (q.mostraT && v.nome === 'mola_tensor') { alvo = 1.5; cor = COR.empurraMola; }
    if (q.folga && v.nome === 'valvulas_esc' && q.folga.cresce > 0) { alvo = 1.4 * Math.min(1, q.folga.cresce / 3.1); cor = COR.quente; }
    if (q.bateu && /^(valvulas_esc|pistao)$/.test(v.nome)) { alvo = 2; cor = COR.quente; }
    const o = v.me.onda; if (alvo > 0.02 || v.aceso < 0.02) o.cor.set(cor); o.entra.set(0, 0, 0); o.frente = 9; o.tras = 0; v.aceso += (alvo - v.aceso) * (q.quente ? 1 : Math.min(1, q.dt * 10)); o.forca = v.aceso < 0.01 ? 0 : v.aceso; v.me.mat.color.copy(v.nome === 'marcas_roda' && q.olhar === 'marcas' ? rosa : v.cor).lerp(o.cor, 0.5 * Math.min(1, v.aceso));
  }
  /** Pontas chatas que correm por um caminho, viradas para quem olha do lado direito. */
  function correm(f: Fita, pts: P2[], z: number, k: number, cor: number, passa: (y: number) => boolean) {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, z))), L = c.getLength(), n = Math.max(2, Math.round(L / 17)); for (let i = 0; i < n; i++) {
      const t = ((i + fluxo) / n) % 1, p = c.getPointAt(t); if (!passa(p.y)) continue; const d = c.getTangentAt(t), l = new THREE.Vector3(-d.y, d.x, 0), w = 5.6 * k * Math.min(1, 6 * Math.min(t, 1 - t) + 0.35);
      for (const [e, x] of [[1.1, 0x20262e], [0, cor]] as const) { f.pinta(x); const b = p.clone().addScaledVector(d, -w - e), m = p.clone().addScaledVector(d, -w * 0.75); f.tri(b.clone().addScaledVector(l, w + e * 1.4), m, p.clone().addScaledVector(d, w + e * 1.8)); f.tri(m, b.clone().addScaledVector(l, -w - e * 1.4), p.clone().addScaledVector(d, w + e * 1.8)); } }
  }
  function setas(fc: number) {
    const { dt, quente } = q, inteira = ex === 0 && exT === 0, l = LADOS.esc, x = l.abertura(fc), o = { meia: 1.8, cauda: false }, s0 = Math.PI / 2;
    const cr = q.girou !== null && inteira; if (cr) { crescem.comeca(); porArco(crescem, [0, 0], Z_CORRENTE + 5, 45, s0, -Math.PI * q.girou!, COR.marca, COR.claro, o); porArco(crescem, [0, -D], Z_CORRENTE + 5, 51, s0, -2 * Math.PI * q.girou!, COR.marca, COR.claro, { ...o, cresce: 7 }); } crescem.mostra(cr, dt, quente);
    const se = q.sentido && inteira; if (se && q.olhar === 'ressalto') { sentidos.comeca(); porArco(sentidos, [0, 0], 24, 27, -0.5, -2.1, COR.sentido, COR.claro, { meia: 1.2 }); } else if (se) { sentidos.comeca(); porArco(sentidos, [0, 0], Z_CORRENTE + 5, 44, 2.5, -1.9, COR.sentido, COR.claro, { meia: 1.2 }); porArco(sentidos, [0, -D], Z_CORRENTE + 5, 50, 2.5, -1.9, COR.sentido, COR.claro, { meia: 1.2 }); } sentidos.mostra(se, dt, quente);
    const E = empurrao('esc', fc), quanto = (E.ressalto + E.rolete + E.balancim + E.parafuso + E.valvula) / 5, em = q.empurra && quanto > 0.12 && inteira; if (em) { const c = arredonda(caminhoDoEmpurrao('esc', fc, 26), 14); let L = 0; for (let i = 1; i < c.length; i++) L += c[i].distanceTo(c[i - 1]); porForca(seta, c, L * quanto, olho, [], COR.forca, 1.05); } seta.mostra(em, dt, quente);
    const mo = q.mola && daMola('esc', fc) > 0.3 && inteira; if (mo) porForca(setaMola, arredonda(caminhoDaMola('esc', x, 17, 26)), 60, olho, [], COR.empurraMola, 1.5, 0x083d20); setaMola.mostra(mo, dt, quente);
    // No tensor: para que lado o parafuso gira, e quem empurra a haste.
    const [tx, ty, tz] = EIXO_T, av = q.olhar === 'tensor' && inteira && q.mostraT === 'avanca', emp = q.olhar === 'tensor' && inteira && q.mostraT !== null;
    if (av) {   // um arco quase fechado em volta do eixo, inclinado para quem olha, com a fita sempre de frente: de perfil ele pareceria uma reta
      giroT.comeca(); const P = arcoDoGiro([olho.x, olho.y, olho.z]).map((p) => new THREE.Vector3(...p)), n = P.length - 1, ponta = 7, N = P.map((_, i) => new THREE.Vector3().subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).cross(olho).normalize());
      for (const [cor, k, e] of [[COR.claro, 1.5, 0.5], [COR.sentido, 0.95, 0]] as const) { giroT.pinta(cor); const w = (i: number) => k * (0.3 + 0.7 * Math.min(1, i / 12)); giroT.tira(P.slice(0, n - ponta + 1), N, w); giroT.tira(P.slice(n - ponta), N.slice(n - ponta), (i) => (2.6 * (ponta - i)) / ponta + e); }
    } giroT.mostra(av, dt, quente);
    if (emp) { const x = tx + 36 + q.tensor.d, y = ty - 12, s = q.mostraT === 'avanca' ? 1 : -1; porForca(setaT, arredonda([[x - 11 * s, y, tz + 2], [x, y, tz + 2], [x + 11 * s, y, tz + 2]]), 22, olho, [], s > 0 ? COR.empurraMola : COR.forca, 1.5, s > 0 ? 0x083d20 : undefined); } setaT.mostra(emp, dt, quente);
    // Ar, gases e o pistão.
    const te = q.tempos && inteira && corte > 0.9, vaza = !!q.folga && sobra(q.folga).abre > 1 && inteira, chao = COROA - descida(q.f) + 5; fluxo = (fluxo + dt * 1.6) % 1; ar.comeca();
    if (te) for (const id of ['adm', 'esc'] as const) { const k = LADOS[id].abertura(fc) / LEVANTAMENTO; if (k < 0.03) continue; for (const onde of ['duto', 'cilindro'] as const) { const pts = [...CAMINHOS[id][onde]]; if (id === 'esc') pts.reverse(); correm(ar, pts, 20, 0.55 + 0.45 * k, id === 'adm' ? COR.mistura : COR.queimado, (y) => onde === 'duto' || y > chao); } }
    if (vaza) correm(ar, [l.no(-13, 19), l.no(-1, 15.5), l.no(9, 9), l.no(24, 9)], 20, 0.5, COR.quente, () => true); if (vaza) correm(ar, [l.no(-13, -19), l.no(-1, -15.5), l.no(9, -9), l.no(24, -9)], 20, 0.5, COR.quente, () => true);
    ar.mostra(te || vaza, dt, quente);
    const g360 = ((q.f % 360) + 360) % 360, desce = g360 < 180, anda = Math.sin((g360 % 180) * RAD) > 0.18, pi = te && anda; if (pi) { const y = COROA - descida(q.f) - 22, a = desce ? 15 : -15; porForca(pistao, arredonda([[0, y + a, 24], [0, y, 24], [0, y - a, 24]]), 30, olho, [], COR.sentido, 2.6, COR.claro); } pistao.mostra(pi, dt, quente);
    const f = ((q.f % 720) + 720) % 720, arde = te && f >= 362 && f < 515, h = Y_GAXETA - (COROA - descida(f)); fogo.visible = arde; faisca.visible = te && f >= 350 && f < 392; if (arde) { fogo.scale.y = h; fogo.position.copy(mm([0, Y_GAXETA - h / 2, 12.5])); (fogo.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - (f - 360) / 185); }
    contornos.forEach((m) => { m.visible = te; m.rotation.z = -(fc / 2) * RAD; });
    // A linha do alto do cabeçote, onde os dois riscos da roda têm de cair.
    const li = q.olhar === 'marcas' && inteira; if (li) { alto.comeca(); for (const [cor, w] of [[COR.claro, 1.3], [COR.sentido, 0.7]] as const) for (const s of [-1, 1]) { alto.pinta(cor); const P = [new THREE.Vector3(s * 35, 0, Z_CORRENTE + 6), new THREE.Vector3(s * 60, 0, Z_CORRENTE + 6)], Y = new THREE.Vector3(0, 1, 0); alto.tira(P, [Y, Y], () => w); } } alto.mostra(li, dt, quente);
  }

  // ---------- Lente: a mesma cena de bem perto, num quadro ao lado ----------
  // Longe e com zoom, como uma luneta: de perto, a perspectiva mudaria a altura do que está um milímetro à frente.
  const LONGE = 0.3, camL = new THREE.PerspectiveCamera(1, 1, LONGE - 0.09, LONGE + 0.2), cima = new THREE.Vector3(), eixoZ = new THREE.Vector3();
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.003, 720, 160, 0, 2 * Math.PI, 0, 0.42), new THREE.MeshStandardMaterial({ color: 0x9aa1ad, metalness: 0.2, roughness: 0.55 })); bola.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-LADOS.esc.u[0], -LADOS.esc.u[1], 0)); bola.visible = false; g.add(bola);
  /** Desenha a lente depois da cena; `fundo`: a cor atrás. */
  function lente(x: Lente, fundo: string, comSetas: boolean) {
    const alvo = noMundo(x.em), H = renderer.domElement.clientHeight, h = H - x.y - x.L; camL.fov = (2 * Math.atan(x.campo / 2000 / LONGE)) / RAD; camL.updateProjectionMatrix(); eixoZ.set(x.daPonta ? 1 : 0, 0, x.daPonta ? 0 : 1).transformDirection(g.matrixWorld); cima.set(x.alto[0], x.alto[1], 0).transformDirection(g.matrixWorld); camL.up.copy(cima); camL.position.copy(eixoZ).multiplyScalar(LONGE).add(alvo); camL.lookAt(alvo); camL.updateMatrixWorld();
    const some = comSetas ? [] : g.children.concat(g2.children).filter((o) => o.visible && (o as THREE.Mesh).material instanceof THREE.MeshBasicMaterial); if (x.daPonta) for (const v of vivas.values()) if (v.m.visible && !doTensor(v.nome)) some.push(v.m); some.forEach((o) => { o.visible = false; }); const plano = planos[0].clone(); if (x.daPonta) planos[0].setFromNormalAndCoplanarPoint(aux.copy(eixoZ).negate(), alvo); if (x.ponta) { const p = poseValv('parafusos_esc', estadoDe()), l = LADOS.esc, dx = l.S0[0] - p.centro[0], dy = l.S0[1] - p.centro[1], c = Math.cos(p.a), k = Math.sin(p.a); bola.position.set((p.centro[0] + c * dx - k * dy) / 1000, (p.centro[1] + k * dx + c * dy) / 1000, PLANO_Z / 1000); bola.visible = true; bola.updateMatrixWorld(); }
    const auto = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.setScissorTest(true); renderer.setScissor(x.x, h, x.L, x.L); renderer.setViewport(x.x, h, x.L, x.L); renderer.setClearColor(new THREE.Color(fundo), 1); renderer.clear(); renderer.setClearColor(0xffffff, 0); renderer.autoClear = false; renderer.render(cena, camL);
    renderer.autoClear = true; renderer.setScissorTest(false); renderer.setViewport(0, 0, renderer.domElement.clientWidth, H); renderer.shadowMap.needsUpdate = auto; some.forEach((o) => { o.visible = true; }); planos[0].copy(plano); bola.visible = false;
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects([...vivas.values()].filter((v) => v.m.visible && v.op > 0.25).map((v) => v.m), false).find((h) => { const pl = (h.object.userData.viva as Viva).me.mat.clippingPlanes; return !pl?.length || pl.some((p) => p.distanceToPoint(h.point) >= 0); });
    return a ? { id: (a.object.userData.viva as Viva).id, ponto: a.point } : null;
  }
  const spans = new Map<NomeV, HTMLElement>(); function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(idDe(x.parte))); spans.set(x, d); } }
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if ((ex > 0.004 && ex < 0.97) || (exT > 0.004 && exT < 0.97)) return []; const lista = exT >= 0.97 ? 'abertaT' : ex >= 0.97 ? 'aberta' : q.lista, out: Chamada[] = [], e = estadoDe();
    for (const n of NOMES) {
      const v = vivas.get(n.parte); if (!n.l.includes(lista) || (n.largo && estreita) || !v || v.op < 0.09 || (n.se === 'folga' && (!q.folga || sobra(q.folga).espaco < 0.5))) continue; let [x, y] = n.em, z = n.em[2];
      if (doTensor(n.parte)) { const t = exT > 0 ? separarT(n.parte, exT) : poseT(n.parte, q.tensor); x += t.x; } else if (!v.elos) { const p = poseValv(n.parte, e), s = ex > 0 ? separar(n.parte, ex) : [0, 0, 0], anda = PARTES_VALV[n.parte].anda, roda = n.gira || anda === 'balancim' || anda === 'parafuso'; if (roda) { const dx = x - p.centro[0], dy = y - p.centro[1], c = Math.cos(p.a), k = Math.sin(p.a); x = p.centro[0] + c * dx - k * dy; y = p.centro[1] + k * dx + c * dy; } x += p.o[0] + s[0]; y += p.o[1] + s[1]; z += p.o[2] + s[2]; }
      const d = spans.get(n)!; d.classList.toggle('sel', !!q.selecionada && idDe(n.parte) === q.selecionada); out.push(...projeta(d, noMundo([x, y, z])));
    }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, lente, naCena: noMundo, pronta: () => faltam === 0, cortada: () => corte, aberta: () => Math.max(ex, exT) };
}
