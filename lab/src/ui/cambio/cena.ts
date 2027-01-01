// A cena do câmbio: as peças dos GLB de sempre, no lugar delas na moto, movidas pela conta de ../../pecas/cambio-viva.ts. Aqui só se desenha.
// Metros na cena: X para a direita da moto, Y para cima, Z para trás. As peças ficam no referencial do câmbio (X para a esquerda, Z para a frente).
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { CAMINHO, CANAL, DIST, EIXO_E, EIXO_S, INDICE_MOLA, noEixos, PAR_X, PARTES, pose, posMola, TAMBOR, UNHA, VARAO, type ArquivoCambio, type Desliza, type Estado, type P3, type Par } from '../../pecas/cambio-viva';
import { DESVIO_CAMBIO, LUGAR_CAMBIO } from '../cambio-no-lugar';
import { esmaecer, suave } from '../deslize';
import { clarao, comCorte, material, type Estudio, type MaterialDeEstudio } from '../estudio';
import { cortar, type Chamada } from '../mecanismo';
import { arredonda, fita, porArco, porForca } from '../sentido';
import { pintar as tinta } from '../tinta';
import { FIM, garfoDe, LARGA, type Elo, type Forca } from './conta';
import { NOMES, type NomeC } from './nomes';
import { aparencia, contato, COR, idDe, MARCAS, naCena, RAIO, X_CORTE, type Marca } from './pecas';
import { separar } from './separar';

/** O que se mostra: a escolha da pessoa, ou o que o passo pede. */
export type Olhar = 'tudo' | 'eixos' | 'caminho' | 'par4' | 'garras' | 'dentes' | 'seletor' | 'sulco' | 'sulcoCorte' | 'trinco' | 'voltas';
interface Viva { nome: string; id: string; m: THREE.Mesh; me: MaterialDeEstudio; op: number; aceso: number }
interface Risco extends Marca { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; feita: boolean; vis: number; a: number }
export interface QuadroC {
  dt: number; quente: boolean; e: Estado; /** marcha que leva força (ou a que se quer mostrar no caminho). */ k: Par | 0; foco: Desliza; olhar: Olhar; abre: number; paredes: boolean; selecionada: string;
  forca: Forca | null; /** quanto cada elo da troca empurra. */ elos: Record<Elo, number> | null; /** que marcas de tinta aparecem. */ marcas: string; /** ponteiros parados, um em cada engrenagem do par. */ ponteiros: Par | 0; lista: string;
  /** par em que os arcos mostram o sentido do giro. */ sentido: Par | 0; /** a seta que segue a força (só com `forca`). */ seta: boolean; /** quanto cada eixo já girou, em voltas, para o arco que cresce. */ girou: { entrada: number; saida: number } | null;
  /** o que se diz ao lado do nome de cada peça: solta, presa, parado. */ estados: Record<string, string>; /** para que lado o pé empurra. */ sobe: number;
}
const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
const DO_PAR4 = ['eixo_entrada', 'eixo_saida', 'e34', 's4', 'arr_s3'], DAS_GARRAS = ['eixo_entrada', 'eixo_saida', 'e2', 'e5', 's2', 's5', 'garras_s5e', 'garras_s5d', 'bucha_s2', 'trava_s2'], DOS_DENTES = [...DAS_GARRAS, 'e34', 's3', 'garras_e3', 'arr_s3b', 'trava_s3', 'arr_e5', 'trava_e5'];
const TRINCO = ['braco_trinco', 'rolete', 'pino_trinco', 'mola_trinco'], DO_TRINCO = ['estrela', 'parafuso_estrela', 'braco_trinco', 'rolete', 'pino_trinco', 'mola_trinco', 'garra', 'mola_garra', 'eixo_troca'], GARFOS = ['garfo_34', 'garfo_6', 'garfo_5'], DESLIZAM: string[] = ['e34', 's6', 's5'];
const ELO: Record<string, Elo> = { pedal: 'pedal', borracha_pedal: 'pedal', tirante: 'haste', braco_externo: 'haste', eixo_troca: 'eixo', chapa_troca: 'eixo', garra: 'unha', estrela: 'tambor', tambor: 'tambor', luva_tambor: 'tambor' };
/** Do eixo de saída para o de entrada (rad, no referencial do câmbio). */
const CIMA = Math.atan2(EIXO_E[1], EIXO_E[0]);
const garrasDe = (d: string) => (d === 'e34' ? ['garras_e3', 'garras_e4'] : [`garras_${d}e`, `garras_${d}d`]);

export function cenaCambio(est: Estudio) {
  const { cena, camera } = est, vivas = new Map<string, Viva>(), g = new THREE.Group(); LUGAR_CAMBIO.decompose(g.position, g.quaternion, g.scale); cena.add(g); g.updateMatrixWorld(true);
  const mm = (p: P3, em = new THREE.Vector3()) => em.set(p[0], p[1], p[2]).divideScalar(1000), noMundo = (p: P3) => mm(naCena(p));
  const guardar = (nome: string, geo: THREE.BufferGeometry) => {
    const { cor, acab, risco } = aparencia(nome), me = material(cor, acab, risco, 0.15), m = new THREE.Mesh(geo, me.mat); me.onda.cor.set(COR.forca); if (acab === 'aco') Object.assign(me.mat, { metalness: 0.6, roughness: 0.47 });   // dente a dente, o brilho duro serrilhava
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    const v: Viva = { nome, id: idDe(nome), m, me, op: 0, aceso: 0 }; m.userData.viva = v; vivas.set(nome, v);
  };
  let faltam = 4; for (const a of ['entrada', 'saida', 'seletor', 'troca'] as ArquivoCambio[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/cambio-${a}.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES[o.name]) l.push(o); }); for (const o of l) guardar(o.name, o.geometry); faltam--; });
  const geoMola = new THREE.BufferGeometry(), molaAt = new THREE.BufferAttribute(posMola(0).map((x) => x / 1000), 3); geoMola.setAttribute('position', molaAt); geoMola.setIndex(INDICE_MOLA); geoMola.computeVertexNormals(); guardar('mola_garra', geoMola);

  // ---------- Cortes: o par da 4ª de frente, um pedaço da 2ª, e o pino do garfo no sulco ----------
  const P = { par4: [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)], garras: [new THREE.Plane(), new THREE.Plane()], sulco: [new THREE.Plane()], voltas: [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)] }, avanco = { par4: 0, garras: 0, sulco: 0, voltas: 0 };
  /** Plano do referencial do câmbio (normal e ponto) para a cena. */
  const plano = (p: THREE.Plane, n: P3, em: P3) => p.setFromNormalAndCoplanarPoint(new THREE.Vector3(-n[0], n[1], -n[2]).normalize(), noMundo(em));
  /** Plano que passa pelo tambor e pelo eixo do garfo, e o lado de quem olha. */
  const doSulco = (d: Desliza) => { const v = VARAO[d], e = new THREE.Vector2(v[0] - TAMBOR[0], v[1] - TAMBOR[1]).normalize(), m: P3 = [0, -e.y, e.x]; return m[1] > 0 ? ([0, e.y, -e.x] as P3) : m; };   // por baixo e por trás, de onde o tambor se vê sem as rodas na frente
  const corta = (nome: string): keyof typeof P | null => (avanco.par4 > 0.004 && DO_PAR4.includes(nome) ? 'par4' : avanco.garras > 0.004 && (nome === 's2' || nome === 'bucha_s2') ? 'garras' : avanco.voltas === 1 && nome === 'eixo_saida' ? 'voltas' : avanco.sulco > 0.004 && (nome === 'tambor' || nome === garfoDe(q.foco)) ? 'sulco' : null);

  // ---------- Marcas de tinta, ponteiros e o clarão do contato ----------
  const riscos = new Map<string, Risco[]>(Object.entries(MARCAS).map(([gr, l]) => [gr, l.map((t) => { const mat = new THREE.MeshStandardMaterial({ color: COR.marca, roughness: 0.45, metalness: 0, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.visible = false; m.frustumCulled = false; g.add(m); return { ...t, m, mat, feita: false, vis: 0, a: 0 }; })]));
  /** Pinta a marca de novo, com a ponta no ângulo `a` do referencial da peça. As que só cabem em certos lugares vão ao mais perto, e devolvem qual foi. */
  function repinta(gr: string, nome: string, a: number): number {
    const x = riscos.get(gr)!.find((r) => r.nome === nome)!, v = vivas.get(x.em)!; if (x.cada) a = x.de! + Math.round((a - x.de!) / x.cada) * x.cada; const c = pose(x.em, q.e).c; x.m.geometry.dispose(); x.a = a;
    if (x.secao) { const w = x.raio[1] - x.raio[0]; x.m.geometry = new THREE.BoxGeometry(0.0005, w / 1000, x.larga / 1000).translate((x.x[0] + x.x[1]) / 2000, (x.raio[0] + x.raio[1]) / 2000, 0).rotateX(a); }
    else x.m.geometry = tinta(v.m.geometry.clone().translate(0, -c[0] / 1000, -c[1] / 1000), { nome, id: v.id, em: x.em, raio: [x.raio[0] / 1000, x.raio[1] / 1000], eixo: [x.x[0] / 1000, x.x[1] / 1000], larga: x.larga / 1000, a: a + Math.PI / 2 });
    x.m.geometry.translate(0, c[0] / 1000, c[1] / 1000); x.feita = true; return a;
  }
  const ponteiro = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(2.6, 6); s.lineTo(-2.6, 6); s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false }).scale(0.001, 0.001, 0.001).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7d8593, roughness: 0.5, transparent: true })); m.visible = false; g.add(m); return m; }, pontas = [ponteiro(), ponteiro()];
  const toque = clarao('#ffb000', 0.008), puxa = clarao('#00c2f0', 0.0055); cena.add(toque, puxa);
  const seta = fita(g, 0.5), arcos = fita(g, 0.12), girados = fita(g, 0.25), olho = new THREE.Vector3();

  // ---------- Quanto de cada peça se vê ----------
  let q!: QuadroC, ex = 0; const RUIDO = /^(parede|rolamentos)/;
  function opacidade(nome: string): number {
    const { arquivo } = PARTES[nome], eixos = arquivo === 'entrada' || arquivo === 'saida', foco = nome === q.foco || garrasDe(q.foco).includes(nome); if (ex > 0.004 || q.abre > 0) return PARTES[nome].fixa ? 0 : 1; if (RUIDO.test(nome)) return q.paredes && q.olhar === 'tudo' ? (nome === 'rolamentos' ? 0.4 : 0.1) : 0;
    switch (q.olhar) {
      case 'eixos': return eixos ? 1 : 0;
      case 'caminho': return !eixos ? 0 : !q.k ? (nome === 'eixo_entrada' ? 1 : 0.2) : CAMINHO[q.k].includes(nome) || nome.startsWith('eixo_') || (nome.startsWith('garras_') && CAMINHO[q.k].some((n) => DESLIZAM.includes(n) && garrasDe(n).includes(nome))) ? 1 : 0.14;
      case 'par4': return DO_PAR4.includes(nome) ? 1 : 0;
      case 'garras': return DAS_GARRAS.includes(nome) ? 1 : 0;
      case 'dentes': return DOS_DENTES.includes(nome) ? 1 : 0;
      case 'seletor': return GARFOS.includes(nome) ? (nome === garfoDe(q.foco) ? 1 : 0.4) : arquivo === 'troca' || arquivo === 'seletor' ? (nome === 'chapa_troca' ? 0.3 : TRINCO.includes(nome) ? 0.22 : 1) : foco ? 1 : DESLIZAM.includes(nome) ? 0.25 : nome.startsWith('garras_') ? 0 : nome.startsWith('eixo_') || nome === 'pinhao' ? 0.3 : /^[es]\d$/.test(nome) ? 0.14 : 0;
      case 'sulco': case 'sulcoCorte': return nome === 'tambor' || nome === 'luva_tambor' || nome === garfoDe(q.foco) || nome === (q.foco === 'e34' ? 'varao_entrada' : 'varao_saida') ? 1 : q.olhar === 'sulcoCorte' ? 0 : foco ? 1 : nome === (q.foco === 'e34' ? 'eixo_entrada' : 'eixo_saida') ? 0.5 : q.foco === 's5' && (nome === 's2' || nome === 's3') ? 0.22 : 0;
      case 'trinco': return nome === 'garra' ? 0.62 : DO_TRINCO.includes(nome) ? 1 : 0;
      case 'voltas': return nome === 'eixo_entrada' || nome === 'eixo_saida' || (q.ponteiros === 6 ? nome === 'e6' || nome === 's6' : nome === 's1') ? 1 : 0;
      default: return eixos ? 1 : 0.24;
    }
  }
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };

  // ---------- Quadro ----------
  const c0 = new THREE.Vector3(), quat = new THREE.Quaternion(), aux = new THREE.Vector3(); let desce = -1;
  function pintar(novo: QuadroC) {
    q = novo; const { dt } = q, { quente } = q, passo = (de: number, ate: number, s: number) => (quente ? ate : de + Math.sign(ate - de) * Math.min(Math.abs(ate - de), dt / s));
    ex = passo(ex, q.abre, q.abre > ex ? 7 : 3); const o = q.olhar; avanco.par4 = passo(avanco.par4, +(o === 'par4'), 1.4); avanco.garras = passo(avanco.garras, +(o === 'garras'), 1.1); avanco.sulco = passo(avanco.sulco, +(o === 'sulcoCorte'), 1.1);
    avanco.voltas = +(o === 'voltas'); P.voltas[0].constant = -(DESVIO_CAMBIO - 48) / 1000;   // o resto do eixo, atrás, apareceria pelas janelas
    // O corte entra de fora e avança até o lugar dele.
    P.par4[0].constant = (DESVIO_CAMBIO - X_CORTE) / 1000 + 0.17 * (1 - suave(avanco.par4));
    { const l = 60 * (1 - suave(avanco.garras)); plano(P.garras[0], [0, -0.25, 1], [0, 0.25 * l, -l]); plano(P.garras[1], [0, -1, -0.15], [0, l, 0.15 * l]); }
    { const m = doSulco(q.foco), l = 40 * (1 - suave(avanco.sulco)); plano(P.sulco[0], [-m[0], -m[1], -m[2]], [0, TAMBOR[0] + m[1] * l, TAMBOR[1] + m[2] * l]); }
    if (Math.abs(q.e.garra - desce) > 0.01) { desce = q.e.garra; posMola(desce).forEach((x, i) => { (molaAt.array as Float32Array)[i] = x / 1000; }); molaAt.needsUpdate = true; geoMola.computeVertexNormals(); }
    for (const v of vivas.values()) {
      const quer = opacidade(v.nome); v.op = quente ? quer : quer > v.op ? Math.min(quer, esmaecer(v.op, true, dt)) : Math.max(quer, esmaecer(v.op, false, dt)); v.m.visible = v.op > 0.02; if (!v.m.visible) { v.aceso = 0; continue; }
      opaco(v.me.mat, v.op); v.m.castShadow = v.op > 0.6; v.m.renderOrder = v.op < 0.999 ? 5 : 0; const cx = corta(v.nome); cortar(v.me.mat, cx ? P[cx] : null); comCorte(v.me.mat, !!cx); v.me.mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      const p = pose(v.nome, q.e), s = ex > 0 ? separar(v.nome, ex) : null; quat.setFromAxisAngle(X, p.a); v.m.quaternion.copy(quat); mm([0, p.c[0], p.c[1]], c0); v.m.position.copy(c0).sub(aux.copy(c0).applyQuaternion(quat)).add(mm(p.o, aux)); if (s) v.m.position.add(mm(s, aux));
      // No corte, o resto do eixo encolhe atrás do plano: a seção não muda, e a ponta distante não aparece pela janela da engrenagem.
      const enc = v.nome.startsWith('eixo_') && (v.nome === 'eixo_entrada' || v.nome === 'eixo_saida') ? 1 - 0.88 * suave(avanco.par4) : 1; v.m.scale.x = enc; v.m.position.x += (X_CORTE / 1000) * (1 - enc);
      forcaNaPeca(v, dt, quente);
    }
    for (const [gr, l] of riscos) for (const r of l) {
      const v = vivas.get(r.em), quer = gr === q.marcas && r.feita && !!v && v.op > 0.7 && (!r.secao || avanco.par4 > 0.98) && (gr !== 'voltas' || (q.ponteiros === 6) !== /1$/.test(r.nome) || r.nome === 'v_eixo_s' || r.nome === 'v_ponta'); r.vis = quente ? +quer : Math.max(0, Math.min(1, r.vis + (quer ? dt : -dt) / 0.3)); r.m.visible = r.vis > 0.02; if (!r.m.visible || !v) continue;
      r.mat.opacity = r.vis; const cx = r.secao ? null : corta(r.em); r.mat.clippingPlanes = cx ? P[cx] : []; r.mat.clipIntersection = true; r.m.quaternion.copy(v.m.quaternion); r.m.position.copy(v.m.position); if (r.secao) r.m.position.x = -0.0004;
    }
    pontas.forEach((m, i) => { const k = q.ponteiros, mat = m.material as THREE.MeshStandardMaterial; mat.opacity = Math.max(0, Math.min(1, mat.opacity + (k ? dt : -dt) / 0.3)); m.visible = mat.opacity > 0.02; if (!k) return; const raio = (i ? RAIO(k).s : RAIO(k).e) + 12; m.userData.r = m.userData.r ? m.userData.r + (raio - m.userData.r) * Math.min(1, dt * 5) : raio; mm(noEixos(k === 6 ? 20 : 3, i ? -m.userData.r : DIST + m.userData.r, 0), m.position); const u = noEixos(0, i ? -1 : 1, 0); m.quaternion.setFromUnitVectors(Y, aux.set(0, u[1], u[2])); });
    sentidos(dt, quente);
    // Onde os dentes do par se encostam, enquanto a força passa.
    const acende = q.forca && q.k ? Math.min(1, 3 * Math.min(...Object.values(Object.fromEntries(Object.entries(q.forca.pecas).filter(([n]) => /^[es]\d/.test(n)))))) : 0; toque.visible = acende > 0.02 && ex === 0; if (toque.visible) { toque.material.opacity = 0.75 * acende; toque.position.copy(noMundo(contato(q.k as Par, PAR_X[q.k as Par]))); }
  }
  /** Como a força caminha e para que lado as peças giram. */
  function sentidos(dt: number, quente: boolean) {
    camera.getWorldDirection(olho); olho.set(olho.x, -olho.y, olho.z); const lado = new THREE.Vector3(0, olho.y, olho.z).normalize().multiplyScalar(13.6), dx = Math.sign(olho.x) || 1, F = q.forca, comSeta = !!F && !!q.k && q.seta && ex === 0;
    if (comSeta) {
      const k = q.k as Par, x = PAR_X[k] + 9 * dx, fim = 179, c: P3[] = [[-120, ...EIXO_E], [x, ...EIXO_E], [x, ...EIXO_S], [fim, ...EIXO_S]], p = arredonda(c.map(([a, y, z]): P3 => [a + lado.x, y + lado.y, z + lado.z])), meio = Object.entries(F.pecas).filter(([n]) => n !== 'pinhao').map(([, v]) => v);
      const l1 = x + 120, l2 = Math.hypot(EIXO_E[0] - EIXO_S[0], EIXO_E[1] - EIXO_S[1]), l3 = fim - x, u = (v: number) => Math.max(0, Math.min(1, v)), ate = l1 * u((F.entra + 90) / (LARGA[k] + 90)) + l2 * (meio.reduce((s, v) => s + v, 0) / meio.length) + l3 * u((F.sai - F.pega) / (FIM - F.pega));
      porForca(seta, p, ate, olho, [78, l1 + l2 / 2 - 4, l1 + l2 + l3 - 62], COR.forca, q.olhar === 'dentes' ? 1.5 : 2.3);
    } seta.mostra(comSeta, dt, quente);
    const comArco = !!q.sentido && ex === 0;
    if (comArco) { const k = q.sentido as Par, r = RAIO(k); arcos.comeca();
      if (q.olhar !== 'par4') { const frente = Math.atan2(olho.z, olho.y), o = { deitado: true, meia: 0.75 }, y = PAR_X[k]; porArco(arcos, EIXO_E, y, r.e + 4, frente + 0.8, -1.5, 0x2b3038, 0xf4f1e8, o); porArco(arcos, EIXO_S, y, r.s + 4, frente - 0.6, 1.5, 0x2b3038, 0xf4f1e8, o); }
      else { porArco(arcos, EIXO_E, X_CORTE - 1.5, r.e + 6.5, CIMA + 0.1, -2.0, 0x2b3038, 0xf4f1e8); porArco(arcos, EIXO_S, X_CORTE - 1.5, r.s + 6.5, CIMA + Math.PI - 2.05, 2.0, 0x2b3038, 0xf4f1e8); } } arcos.mostra(comArco, dt, quente);
    const gi = q.girou, comGiro = !!gi && !!q.ponteiros && ex === 0; if (comGiro) { const k = q.ponteiros as Par, x = k === 6 ? 13 : -3, r = RAIO(k), o = { meia: 1.5, cresce: 4, cauda: false }; girados.comeca(); porArco(girados, EIXO_E, x, r.e + 6.5, CIMA, -2 * Math.PI * gi.entrada, COR.marca, 0xf4f1e8, o); porArco(girados, EIXO_S, x, r.s + 6.5, CIMA + Math.PI, 2 * Math.PI * gi.saida, COR.marca, 0xf4f1e8, o); } girados.mostra(comGiro, dt, quente);
    // Onde a unha empurra o pino da estrela: uma ponta dela na subida das marcha, a outra na descida.
    const p = pose('garra', q.e), au = UNHA.meio + (q.sobe > 0 ? 1 : -1) * UNHA.meia, [ly, lz] = [UNHA.raio * Math.cos(au), UNHA.raio * Math.sin(au)], bate = q.elos && q.olhar === 'trinco' ? Math.min(1, q.elos.tambor) : 0; puxa.visible = bate > 0.02; if (puxa.visible) { puxa.material.opacity = bate; puxa.position.copy(noMundo([-33, p.c[0] + p.o[1] + ly * Math.cos(p.a) - lz * Math.sin(p.a), p.c[1] + p.o[2] + ly * Math.sin(p.a) + lz * Math.cos(p.a)])); }
  }
  /** A força tinge a peça por onde passa: nos eixos, só o trecho entre a entrada e a engrenagem. */
  function forcaNaPeca(v: Viva, dt: number, quente: boolean) {
    let alvo = 0; const o = v.me.onda, F = q.forca, elo = ELO[v.nome] ?? (v.nome === garfoDe(q.foco) ? 'garfo' : v.nome === q.foco || garrasDe(q.foco).includes(v.nome) ? 'engrenagem' : null); o.entra.set(0, 0, 0); o.frente = 9; o.tras = 0; if (v.aceso < 0.02) o.cor.set(q.elos ? COR.empurrao : COR.forca);
    if (q.elos && elo && !v.nome.startsWith('garras_')) alvo = (elo === 'tambor' && q.olhar.startsWith('sulco') ? 0.55 : elo === 'tambor' ? 0.75 : 1.4) * q.elos[elo];
    if (F) {
      if (v.nome === 'eixo_entrada' || v.nome === 'eixo_saida') { const c = v.nome === 'eixo_entrada' ? EIXO_E : EIXO_S; o.entra.copy(noMundo([-1000, c[0], c[1]])); o.frente = 1 + (v.nome === 'eixo_entrada' ? F.entra : F.sai) / 1000; o.tras = v.nome === 'eixo_entrada' ? 0 : 1 + F.pega / 1000; v.aceso = alvo = v.nome === 'eixo_saida' && F.sai <= F.pega ? 0 : 2; }
      else { const dona = Object.keys(F.pecas).find((n) => n === v.nome || (DESLIZAM.includes(n) && garrasDe(n).includes(v.nome)) || (n === 'pinhao' && /_pinhao$/.test(v.nome))); if (dona && !v.nome.startsWith('garras_')) alvo = Math.max(alvo, 2 * F.pecas[dona]); }
    }
    v.aceso += (alvo - v.aceso) * (quente ? 1 : Math.min(1, dt * 9)); o.forca = v.aceso < 0.01 ? 0 : v.aceso;
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects([...vivas.values()].filter((v) => v.m.visible && v.op > 0.25).map((v) => v.m), false).find((h) => { const pl = (h.object.userData.viva as Viva).me.mat.clippingPlanes; return !pl?.length || pl.some((p) => p.distanceToPoint(h.point) >= 0); });
    return a ? { id: (a.object.userData.viva as Viva).id, ponto: a.point } : null;
  }
  const spans = new Map<NomeC, HTMLElement>(); function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(idDe(x.parte))); spans.set(x, d); } }
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if (ex > 0.004 && ex < 0.97) return []; const lista = ex >= 0.97 ? 'aberta' : q.lista, out: Chamada[] = [];
    for (const n of NOMES) {
      const v = vivas.get(n.parte); if (!(n.l.includes(lista) || (lista === 'passo1r' && n.l.includes('passo1'))) || (n.comForca && !q.forca) || (lista.startsWith('passo1') && q.k > 0 && /^s\d$/.test(n.parte) && n.parte !== `s${q.k}`) || (n.so && lista !== 'aberta' && n.so !== q.foco) || (n.largo && estreita) || !v || v.op < 0.2) continue; const { a, c, o } = pose(n.parte, q.e), s = ex > 0 ? separar(n.parte, ex) : [0, 0, 0]; let [, y, z] = n.em; const x = n.em[0];
      if (n.volta5) { const p5 = (2 * Math.PI) / 5, quer = Math.atan2(z - c[1], y - c[0]), t = a + p5 * Math.round((quer - a) / p5), raio = Math.hypot(y - c[0], z - c[1]); y = c[0] + raio * Math.cos(t); z = c[1] + raio * Math.sin(t); }
      else if (n.gira) { const dy = y - c[0], dz = z - c[1]; y = c[0] + dy * Math.cos(a) - dz * Math.sin(a); z = c[1] + dy * Math.sin(a) + dz * Math.cos(a); }
      const d = spans.get(n)!, st = /^(\d|Eixo)/.test(n.t) ? q.estados[n.parte] ?? '' : '';   // a janela e as garras não têm estado: quem prende é a engrenagem
       if (d.dataset.est !== st) { d.dataset.est = st; d.innerHTML = st ? `${n.t}: <b class="cb-est ${st}">${st}</b>` : n.t; } d.classList.toggle('sel', !!q.selecionada && idDe(n.parte) === q.selecionada); out.push(...projeta(d, noMundo([x + o[0] + s[0], y + o[1] + s[1], z + o[2] + s[2]])));
    }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, repinta, pronta: () => faltam === 0, /** nenhuma marca do grupo à vista: dá para pintar em outro lugar. */ semMarcas: (gr: string) => (riscos.get(gr) ?? []).every((r) => r.vis < 0.02), cortada: () => Math.max(avanco.par4, avanco.garras, avanco.sulco), aberta: () => ex, canal: CANAL };
}
