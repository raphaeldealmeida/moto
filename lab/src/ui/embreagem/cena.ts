// A cena do trem de força: do pistão ao pneu, com a embreagem que abre, corta, solta e escorrega. Cada giro sai da conta (./conta.ts); aqui só se desenha.
// Metros na cena: X para a direita da moto, Y para cima, Z para trás.
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CAMINHO as DO_PAR, PARTES as CAMBIO, pose, type Par } from '../../pecas/cambio-viva';
import { deslocar, FORMAS_POR_DISCO, lugaresDetalhe, M } from '../../pecas/embreagem';
import { geometriaTrem } from '../../pecas/trem-forca';
import { CURSO_PARADA, estadoSusp, PARTES as SUSP, quadroDe } from '../../pecas/susp-viva';
import { PARTES_VALV, poseValv } from '../../pecas/valv-viva';
import { esmaecer, suave } from '../deslize';
import { clarao, comCorte, material, type Acabamento, type Estudio, type MaterialDeEstudio } from '../estudio';
import { cortar, seta, type Chamada } from '../mecanismo';
import { tiraDaMoto, type Fantasma } from '../moto-fantasma';
import type { P3 } from '../sistema/definicao';
import { v3 } from '../tres';
import { AMPLIA, AMPLIA_GASTO, brilhoDoCaminho, caminhoAceso, DAS_MOLAS, GASTO, molasAcesas, type Movimento } from './conta';
import type { VerE } from './definicao';
import { NOMES, type NomeE } from './nomes';
import { AJUSTE, ATE_O_PINHAO, CENTRO, COR, CORTE_EIXO, DO_CAMBIO, ELOS, juntar, lc, LUGAR_CAMBIO, LUGAR_MOTOR, partesSimples, pino, pintar as pintura, r, re, TINTAS, Z_PINHAO, type Anda } from './pecas';
import { giroNaEmbreagem, grupoDe, naEmbreagem, noTrem, type FocoE } from './separar';

type Lugar = 'simples' | 'cambio' | 'motor' | 'roda' | 'balanca';
interface Viva { nome: string; id: string; m: THREE.Mesh; me: MaterialDeEstudio; anda: Anda; lugar: Lugar; grupo: string; k?: number; mola?: true; marca?: true; /** a peça que leva a tinta. */ em?: string; vis: number; aceso: number; veu: number }
export interface QuadroE {
  dt: number; quente: boolean; m: Movimento; ver: VerE; corte: string; gasto: number; abre: Record<FocoE, number>; mover: Record<string, P3>; carcaca: '' | 'cilindro' | 'tudo'; selecionada: string;
  /** segundos do caminho da força e da força das molas; nulo: apagados. */ caminho: number | null; molas: number | null; /** a haste empurrando e, com ela, o aperto que ainda chega aos discos; o atrito; o lado que gira agora (0 a 1). */ empurra: number; aperta: number; calor: number; lado: { motor: number; cambio: number }; marcas: boolean; /** onde a tinta está em cada lado da embreagem e no pneu, a partir do lugar de origem (rad). */ tinta: { cesta: number; cubo: number; roda: number }; /** as molas acesas o tempo todo (0 a 1). */ mola: number; /** a roda e o cilindro translúcidos. */ veu: boolean; lista: string; /** o brilho é da cor de cada lado. */ ladosLigados: boolean;
}
/** Que grupos cada escolha de "O que ver" mostra. */
const VISIVEL: Record<Exclude<VerE, 'tudo' | 'caminho'>, string[]> = { embreagem: ['embreagem', 'primaria'], motor: ['pistao', 'biela', 'vira', 'cilindro', 'primaria', 'carcaca'], transmissao: ['primaria', 'embreagem', 'entrada', 'saida', 'pinhao', 'corrente', 'coroa'], roda: ['roda', 'eixo_roda', 'balanca', 'coroa'] };
const AZUIS = { gira: '#5b8fcb', solta: '#8fa6c0', garra: '#345a86', miudo: '#6d7f95' };
const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), X = new THREE.Vector3(1, 0, 0), RAD = Math.PI / 180;

export function cenaTrem(est: Estudio, moto: Fantasma) {
  const { cena, camera } = est, vivas = new Map<string, Viva>(), lugares = {} as Record<Lugar, THREE.Group>, volta = {} as Record<Lugar, THREE.Quaternion>;
  const por = (l: Lugar, m: THREE.Matrix4) => { const g = new THREE.Group(); m.decompose(g.position, g.quaternion, g.scale); cena.add(g); lugares[l] = g; volta[l] = g.quaternion.clone().invert(); };
  const naMoto = (o: P3) => new THREE.Matrix4().makeBasis(v3([1, 0, 0]), v3([0, 1, 0]), v3([0, 0, 1])).setPosition(v3(o)), qb = quadroDe('balanca', estadoSusp(CURSO_PARADA));
  por('simples', new THREE.Matrix4()); por('cambio', LUGAR_CAMBIO); por('motor', LUGAR_MOTOR); por('roda', naMoto(r.eixoTraseiro)); por('balanca', new THREE.Matrix4().makeBasis(v3(qb.x), v3(qb.y), v3(qb.z)).setPosition(v3([qb.o[0] / 1000, qb.o[1] / 1000, qb.o[2] / 1000])));
  const guardar = (nome: string, id: string, anda: Anda, lugar: Lugar, geo: THREE.BufferGeometry, cor: THREE.ColorRepresentation, acab: Acabamento, x: Partial<Viva> & { risco?: number } = {}) => {
    const me = material(cor, acab, x.risco ?? 1), m = new THREE.Mesh(geo, me.mat); me.onda.frente = 9; me.onda.cor.set(COR.forca); m.castShadow = m.receiveShadow = true; lugares[lugar].add(m);
    const v: Viva = { nome, id, m, me, anda, lugar, grupo: grupoDe(nome, id), vis: 0, aceso: 0, veu: 1, k: x.k, mola: x.mola, marca: x.marca, em: x.em }; m.userData.viva = v; vivas.set(nome, v); return v;
  };
  for (const p of partesSimples()) guardar(p.nome, p.id, p.anda, 'simples', p.geo, p.cor, p.acab, { k: p.k, mola: p.mola, risco: p.risco });
  { const f = geometriaTrem().find((g) => g.id === 'motor.carcaca')!.formas; guardar('carcaca', 'motor.carcaca', 'parada', 'simples', juntar(f, [0, 0, 0]), '#9aa3ad', 'fundido'); }

  let faltam = 8; const carrega = (arq: string, quais: (n: string) => boolean, faz: (o: THREE.Mesh) => void) => new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/${arq}.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && quais(o.name)) l.push(o); }); l.forEach(faz); faltam--; });
  for (const a of ['entrada', 'saida'] as const) carrega(`cambio-${a}`, (n) => DO_CAMBIO.includes(n) && CAMBIO[n].arquivo === a, (o) => {
    let g = o.geometry as THREE.BufferGeometry; if (o.name === 'eixo_entrada') g = ateOCorte(g);
    const { anda } = CAMBIO[o.name], miudo = /^(arr|trava|bucha|colar|placa|parafusos)/.test(o.name); guardar(o.name, /^(placa|parafusos)_pinhao/.test(o.name) ? 'trans.pinhao' : a === 'entrada' ? 'cambio.eixo_entrada' : 'cambio.eixo_saida', a, 'cambio', g, /^garras/.test(o.name) ? AZUIS.garra : miudo ? AZUIS.miudo : anda.startsWith('solta') ? AZUIS.solta : AZUIS.gira, 'aco');
  });
  carrega('valv-motor', (n) => ['pistao', 'aneis', 'pino_pistao', 'biela', 'virabrequim', 'cilindro', 'cabecote'].includes(n), (o) => { const n = o.name; guardar(n, n === 'biela' ? 'motor.biela' : n === 'virabrequim' ? 'motor.virabrequim' : n === 'cilindro' || n === 'cabecote' ? 'motor.cilindro' : 'motor.pistao', 'vira', 'motor', o.geometry, n === 'biela' ? '#c98a4a' : n === 'virabrequim' ? '#b87a3c' : n === 'aneis' ? '#4d545f' : n === 'pistao' ? '#d6c3ab' : '#aab2bd', n === 'pistao' || n === 'cilindro' || n === 'cabecote' ? 'fundido' : 'aco'); });
  carrega('susp-t-roda', (n) => ['pneu', 'aro', 'aro_usinado'].includes(n), (o) => { const n = o.name; guardar(n, 'roda.t', 'roda', 'roda', o.geometry, n === 'pneu' ? '#24272c' : n === 'aro' ? '#6b727c' : '#f2f4f7', n === 'pneu' ? 'plastico' : n === 'aro' ? 'fundido' : 'aco'); });
  carrega('susp-t-balanca', (n) => SUSP[n]?.arquivo === 'balanca' && /^(balanca|chapa_ponta|esticador_|espacador_roda|tampa_ponta|calco)/.test(n) && SUSP[n].anda !== 'quadro', (o) => { const eixo = !/^(balanca|chapa)/.test(o.name); guardar(o.name, eixo ? 'roda.t.eixo' : 'quadro.balanca', 'parada', 'balanca', o.geometry, eixo ? '#8f98a4' : '#7d8591', eixo ? 'aco' : 'escuro'); });
  // O platô e o cubo detalhados entram no lugar das formas simples, que são as conferidas contra colisão.
  for (const n of ['plato', 'cubo']) carrega(`embreagem-${n}`, () => true, (o) => { o.updateMatrixWorld(true); vivas.get(n)!.m.geometry = o.geometry.clone().applyMatrix4(o.matrixWorld).rotateY(Math.PI / 2); });
  { // O mesmo com os discos, a placa, os parafusos e os anéis. As molas ficam as simples: a página as comprime.
    const l = lugaresDetalhe(), QUAIS: Record<string, string[]> = { ...Object.fromEntries(Array.from({ length: re.nF - 1 }, (_, i) => [[`disco_${i}`, ['alma']], [`faixa_${i}`, ['faixa']], [`aco_${i}`, ['aco']]]).flat()), [`disco_${re.nF - 1}`]: ['alma_estreita'], [`faixa_${re.nF - 1}`]: ['faixa_estreita'], 'u17.8': ['placa'], 'u17.11': ['parafuso'], 'u17.16': ['assento', 'anel'] };
    const giro = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(lc, 0, 0));
    new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/emb-pecas.glb`, (d) => {
      const g = new Map<string, THREE.BufferGeometry>(); d.scene.traverse((o) => { if (o instanceof THREE.Mesh) g.set(o.name, o.geometry); });
      for (const [nome, malhas] of Object.entries(QUAIS)) vivas.get(nome)!.m.geometry = mergeGeometries(malhas.flatMap((n) => (/_\d$/.test(nome) ? [l[n][l[n].length > 1 ? Number(nome.at(-1)) : 0]] : l[n]).map((p) => g.get(n)!.clone().translate(...p).applyMatrix4(giro))));
      faltam--;
    });
  }
  /** O eixo de entrada do câmbio só até onde começa a ponta que entra na embreagem. */
  function ateOCorte(g0: THREE.BufferGeometry) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.getAttribute('position'), fica: number[] = []; for (let i = 0; i < p.count; i += 3) if ([0, 1, 2].every((j) => p.getX(i + j) * 1000 > CORTE_EIXO - 3)) fica.push(i, i + 1, i + 2); const s = g.clone(); s.setIndex(fica); return s; }

  // ---------- Corrente: rolete, e placas de dentro e de fora ----------
  const P = pino(0).distanceTo(pino(1)), placa = (alto: number, x: number, esp: number) => { const s = new THREE.Shape(), R = alto / 2, c = P / 2; s.absarc(c, 0, R, -Math.PI / 2, Math.PI / 2, false); s.quadraticCurveTo(0, R * 0.62, -c, R); s.absarc(-c, 0, R, Math.PI / 2, Math.PI * 1.5, false); s.quadraticCurveTo(0, -R * 0.62, c, -R); return [1, -1].map((l) => new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, l * x - esp / 2).rotateY(Math.PI / 2)); };
  const grude = (l: THREE.BufferGeometry[]) => { const o = new Float32Array(l.reduce((n, g) => n + g.getAttribute('position').count * 3, 0)), nn = new Float32Array(o.length); let k = 0; for (const g0 of l) { const g = g0.index ? g0.toNonIndexed() : g0; o.set(g.getAttribute('position').array, k); nn.set(g.getAttribute('normal').array, k); k += g.getAttribute('position').count * 3; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); return g; };
  const semIndice = (g: THREE.BufferGeometry) => g.toNonIndexed(), rolo = semIndice(new THREE.CylinderGeometry(0.0051, 0.0051, 0.0066, 16).rotateZ(Math.PI / 2)), haste = semIndice(new THREE.CylinderGeometry(0.0025, 0.0025, 0.0172, 12).rotateZ(Math.PI / 2));
  const matC = material('#ffffff', 'aco'), elos = [{ g: rolo, n: ELOS, dois: 1, cor: '#aeb4bd' }, { g: grude([...placa(0.0142, 0.0045, 0.0018)]), n: ELOS / 2, dois: 2, cor: '#7d8490' }, { g: grude([...placa(0.0134, 0.0066, 0.0018), haste.translate(0, 0, P / 2), haste.clone().translate(0, 0, -P)]), n: ELOS / 2, dois: 2, cor: '#c0a868' }]
    .map((e, q) => { const m = new THREE.InstancedMesh(e.g, matC.mat, e.n); m.frustumCulled = false; m.castShadow = true; m.userData.viva = { id: 'trans.corrente', nome: 'corrente' }; cena.add(m); return { ...e, m, q, base: new THREE.Color(e.cor) }; });
  /** As marcas só entram com todas as peças carregadas: a tinta segue a forma de cada uma. */
  function pintarMarcas() { for (const t of TINTAS) { const v = vivas.get(t.em)!, c = v.lugar === 'cambio' ? pose(t.em, q.m.caixa.estado).c : [0, 0], x = guardar(t.nome, t.id, v.anda, v.lugar, pintura(v.m.geometry.clone().translate(0, -c[0] / 1000, -c[1] / 1000), t, v.lugar === 'roda').translate(0, c[0] / 1000, c[1] / 1000), COR.marca, 'plastico', { marca: true, em: t.em, k: v.k }); x.m.castShadow = false; x.me.mat.side = THREE.FrontSide; } }
  let visC = 0; const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), mat4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1), corI = new THREE.Color(), AMARELO = new THREE.Color(COR.forca).multiplyScalar(1.25), Zc = new THREE.Vector3(0, 0, 1);

  // ---------- Força das molas ----------
  const E = v3(CENTRO.cesta), ponto = (s: number, y: number, z = 0) => new THREE.Vector3(E.x + s / 1000, E.y + y / 1000, E.z + z / 1000);
  const setas = [seta(ponto(37, 28, 10), ponto(59, 28, 10), 0.0013, 0xe0a000), seta(ponto(6, 40, 4), ponto(18, 40, 4), 0.0013, 0xe0a000)], brilhos = Array.from({ length: 4 }, () => { const c = clarao('#ff7a2c', 0.012); cena.add(c); return c; }); for (const x of setas) cena.add(x);
  // As setas das rampas, no corte visto de cima. A do empurrão tem a cor de quem empurra; as amarelas dizem para onde o platô é levado.
  const FORA = [41, -41].map((z) => seta(ponto(18, 31, z), ponto(47, 31, z), 0.0016, 0xffd000)), DENTRO = [41, -41].map((z) => seta(ponto(47, 31, z), ponto(18, 31, z), 0.0016, 0xffd000));
  const RAMPAS = { motor: [seta(ponto(40, 31, -12), ponto(40, 31, 9), 0.002, 0xff8a14), ...FORA], roda: [seta(ponto(30, 31, -41), ponto(30, 31, -20), 0.002, 0x2f8cff), ...DENTRO], haste: [seta(ponto(104, 31), ponto(84, 31), 0.0016, 0xffd000)] }; for (const x of Object.values(RAMPAS).flat()) cena.add(x);
  const toques = [ponto(31, 30, 13), ponto(27, 30, -16.5)].map((p) => { const c = clarao('#ffc400', 0.0075); c.position.copy(p); cena.add(c); return c; });   // onde a torre encosta: na rampa de acelerar, na de reduzir

  // ---------- Cortes ----------
  const PLANOS = [new THREE.Plane(new THREE.Vector3(0, 0, -1), E.z), new THREE.Plane(new THREE.Vector3(0, -1, 0), E.y)], corte = { quarto: 0, meio: 0, rampas: 0 };

  // ---------- Quadro ----------
  const ex: Record<FocoE, number> = { embreagem: 0, trem: 0 }, off = new THREE.Vector3(), aux = new THREE.Vector3(), ang: Record<Anda, number> = { cesta: 0, entrada: 0, acionador: 0, vira: 0, saida: 0, roda: 0, parada: 0 }; let q!: QuadroE, tirou = false;
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };
  const mostra = (v: Viva): boolean => {
    const ver = q.ver, par = DO_PAR[(q.m.marcha || 1) as Par]; if (v.marca && !q.marcas) return false; if (v.nome === 'carcaca') return q.carcaca === 'tudo' && ver !== 'embreagem' && ver !== 'caminho'; if (v.grupo === 'cilindro' && !q.carcaca) return false; if (ver === 'tudo') return true; if (v.nome === 'marca_eixo' || v.nome === 'marca_estrias') return ver !== 'motor' && ver !== 'roda';
    if (q.corte === 'rampas' && (v.grupo === 'primaria' || v.nome === 'eixo_vira')) return false;
    if (ver === 'caminho') return !['balanca', 'eixo_roda', 'cilindro'].includes(v.grupo) && (v.lugar !== 'cambio' || v.grupo === 'pinhao' || (q.m.marcha > 0 && par.includes(v.nome)) || v.nome.startsWith('eixo_'));
    return VISIVEL[ver].includes(v.grupo) || (ver === 'embreagem' && (v.nome === 'eixo_entrada' || v.nome === 'eixo_vira')) || (ver === 'motor' && v.nome === 'eixo_vira');
  };
  /** Quanto a força tinge a peça agora, e com que cor. */
  const quanto = (v: Viva): number => {
    let x = 0; const emb = v.grupo === 'embreagem';
    if (q.caminho !== null) { const c = caminhoAceso(q.caminho), par = DO_PAR[(q.m.marcha || 1) as Par], id = v.grupo === 'primaria' ? 'trans.primaria_motora' : emb ? 'embreagem.cesta' : v.id, passa = v.lugar !== 'cambio' || v.grupo === 'pinhao' || par.includes(v.nome); if (passa && !v.marca && v.nome !== 'cilindro' && v.nome !== 'cabecote') x = Math.max(x, 2.2 * (c[id] ?? 0) * brilhoDoCaminho(q.caminho)); }
    if (q.molas !== null) { const a = molasAcesas(q.molas), i = DAS_MOLAS.findIndex((l) => (l as readonly string[]).includes(v.id)); if (i >= 0 && !(i === 3 && v.id === 'u17.9')) x = Math.max(x, (i === 3 ? 1.5 : 2.2) * a[i]); }
    if (q.mola > 0 && v.id === 'u17.10') x = Math.max(x, 1.6 * q.mola);
    if (q.aperta > 0) { const i = DAS_MOLAS.findIndex((l) => (l as readonly string[]).includes(v.id)); if (i === 0) x = Math.max(x, 1.6); else if (i === 1) x = Math.max(x, 2.2); else if (i >= 2 && v.id !== 'u17.9') x = Math.max(x, 1.9 * (q.aperta - 0.001)); }
    if (q.empurra > 0) { const i = ['p16.6', 'p18.14', 'u17.8', 'u17.11'].indexOf(v.id); if (i >= 0) x = Math.max(x, 2.2 * q.empurra); }
    return x;
  };
  function pintar(novo: QuadroE) {
    q = novo; if (faltam === 0 && !vivas.has('marca_pneu')) pintarMarcas(); const { m, dt } = q, k = q.quente ? 1 : Math.min(1, dt * 6), em = m.embreagem();
    if (!tirou && moto.g.children.length) { tirou = true; tiraDaMoto(moto.g, (a, b) => a[0] > -0.4 && b[0] < 0.6 && b[1] < 0.74 && a[2] > -0.19 && b[2] < 0.19); }
    for (const f of ['embreagem', 'trem'] as const) { const d = q.abre[f] - ex[f]; ex[f] += Math.sign(d) * Math.min(Math.abs(d), q.quente ? 1 : dt / (d > 0 ? 3.6 : 1.8)); }
    for (const f of ['quarto', 'meio', 'rampas'] as const) corte[f] = q.quente ? +(q.corte === f) : Math.max(0, Math.min(1, corte[f] + (q.corte === f ? dt : -dt) / 1.1));
    // O corte entra de fora e avança até o eixo. Ao trocar o quarto pelo meio, o plano de cima se afasta para baixo.
    const c = Math.max(corte.quarto, corte.meio, corte.rampas), fora = 0.16 * (1 - suave(c)); PLANOS[0].constant = E.z + fora - 0.18 * suave(corte.rampas); PLANOS[1].constant = E.y + fora - 0.18 * suave(corte.meio) + 0.029 * suave(corte.rampas);   // o das rampas: um plano deitado, 29 mm acima do eixo
    const cortando = c > 0.004;
    Object.assign(ang, { cesta: m.aCesta, entrada: m.aEntrada, vira: m.theta, saida: m.aSaida, roda: m.aRoda });
    const afast = em.folga * AMPLIA - (q.gasto * GASTO * AMPLIA_GASTO) / 1000, kMola = (re.molaMontada - afast) / re.molaMontada, sA = M.sAlmaFim, lado = em.rp.lado;
    for (const v of vivas.values()) {
      const quer = mostra(v); v.vis = q.quente ? +quer : esmaecer(v.vis, quer, dt); const casca = v.grupo === 'cilindro' || v.nome === 'carcaca'; v.veu += ((casca ? 0.13 : q.veu && v.lugar === 'cambio' && v.grupo !== 'pinhao' && !DO_PAR[(m.marcha || 1) as Par].includes(v.nome) ? 0.22 : q.veu && (v.grupo === 'roda' || v.grupo === 'balanca' || v.grupo === 'eixo_roda') ? 0.3 : q.lista === 'semaforo' && v.grupo === 'balanca' ? 0.14 : 1) - v.veu) * k;
      const op = v.vis * v.veu; v.m.visible = op > 0.02; v.m.castShadow = op > 0.6; if (!v.m.visible) continue; opaco(v.me.mat, op); v.m.renderOrder = op < 0.999 ? 5 : 0;
      const emb = v.grupo === 'embreagem' && v.nome !== 'ponta_entrada' && v.nome !== 'marca_eixo' && v.id !== 'p16.6', cx = emb && cortando; cortar(v.me.mat, cx ? PLANOS : null); comCorte(v.me.mat, !!cx); v.me.mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      // Lugar: o afastamento da peça, na cena, e o giro dela em volta do próprio eixo.
      const d = noTrem(v.grupo, ex.trem), mv = q.mover[v.id]; off.set(d[0], d[1], d[2]); if (mv) off.add(aux.set(...mv)); if (v.grupo === 'embreagem' && v.nome !== 'ponta_entrada' && v.nome !== 'marca_eixo' && v.id !== 'embreagem.cesta') off.x += naEmbreagem(v.id, v.k ?? 0, ex.embreagem) + 1000 * deslocar(v.id, v.k ?? 0, afast, 0, re.nF); off.divideScalar(1000).applyQuaternion(volta[v.lugar]);
      if (v.lugar === 'simples') {
        v.m.position.copy(v3(CENTRO[v.anda])).add(off); v.m.rotation.x = -ang[v.anda] + (v.marca ? (v.anda === 'cesta' ? q.tinta.cesta : v.anda === 'entrada' ? q.tinta.cubo : 0) : 0) + (v.grupo === 'embreagem' ? giroNaEmbreagem(v.id, ex.embreagem, afast, lado) : 0); if (v.mola) { v.m.scale.x = kMola; v.m.position.x += sA * (1 - kMola); }
        if (v.nome.startsWith('faixa_')) { const i = (v.k ?? 0) / FORMAS_POR_DISCO, meio = re.sPack0 + i * (re.ef + re.ea) + re.ef / 2, e = 1 - (q.gasto * GASTO * AMPLIA_GASTO) / (re.nF * re.ef * 1000); v.m.scale.x = e; v.m.position.x += meio * (1 - e); }
      } else if (v.lugar === 'cambio') { const n = v.em ?? v.nome, p = pose(n, { ...m.caixa.estado, A: v.anda === 'entrada' && CAMBIO[n].anda === 'entrada' ? m.aEntrada : m.caixa.A }, 0); quat.setFromAxisAngle(X, p.a - (v.marca ? q.tinta.cubo : 0)); v.m.quaternion.copy(quat); aux.set(0, p.c[0] / 1000, p.c[1] / 1000); v.m.position.copy(aux).sub(aux.clone().applyQuaternion(quat)).add(off); v.m.position.x += (p.o[0] + (AJUSTE[n] ?? 0)) / 1000; v.m.position.y += p.o[1] / 1000; v.m.position.z += p.o[2] / 1000;
      } else if (v.lugar === 'motor') { const p = PARTES_VALV[v.nome].anda === 'parada' ? { a: 0, centro: [0, 0, 0], o: [0, 0, 0] } : poseValv(v.nome, { f: m.theta / RAD }); quat.setFromAxisAngle(Zc, p.a); v.m.quaternion.copy(quat); aux.set(p.centro[0] / 1000, p.centro[1] / 1000, p.centro[2] / 1000); v.m.position.copy(aux).sub(aux.clone().applyQuaternion(quat)).add(off); v.m.position.x += p.o[0] / 1000; v.m.position.y += p.o[1] / 1000; v.m.position.z += p.o[2] / 1000;
      } else { v.m.position.copy(off); if (v.lugar === 'roda') v.m.rotation.y = m.aRoda + (v.marca ? q.tinta.roda : 0); }
      // A força por cima da cor da peça; o atrito, vermelho, nos discos.
      const doMotor = v.anda === 'cesta' || v.grupo === 'primaria' || v.grupo === 'vira', gira = v.marca ? 0 : doMotor ? q.lado.motor : v.anda === 'entrada' ? q.lado.cambio : 0, quente = v.id === 'embreagem.discos' || v.id === 'u17.7' ? q.calor : 0, alvo = quente > 0.02 ? 1.7 * quente : gira > 0 ? 1.5 * gira : quanto(v); v.aceso += (alvo - v.aceso) * (q.quente ? 1 : Math.min(1, dt * 9)); v.me.onda.cor.set(quente > 0.02 ? COR.calor : gira > 0 || q.ladosLigados ? (doMotor ? 0xffa030 : 0x4fc4ff) : COR.forca); v.me.onda.forca = v.aceso < 0.01 ? 0 : v.aceso;
    }
    corrente(k); forcas(em.ap); dasRampas(em.rp, em.ap);
  }
  function corrente(k: number) {
    const { m, dt } = q, quer = ['tudo', 'transmissao', 'caminho'].includes(q.ver); visC = q.quente ? +quer : esmaecer(visC, quer, dt); void k; for (const e of elos) e.m.visible = visC > 0.02; if (visC <= 0.02) return; opaco(matC.mat, visC);
    const anda = (m.aSaida / (2 * Math.PI)) * Z_PINHAO, d = noTrem('corrente', ex.trem), mv = q.mover['trans.corrente'] ?? [0, 0, 0]; off.set(d[0] + mv[0], d[1] + mv[1], d[2] + mv[2]).divideScalar(1000); matC.mat.emissive.copy(q.selecionada === 'trans.corrente' ? REALCE : APAGA);
    const cheia = q.caminho === null ? 0 : caminhoAceso(q.caminho)['trans.corrente'], brilho = q.caminho === null ? 0 : brilhoDoCaminho(q.caminho);
    for (const e of elos) {
      for (let i = 0; i < e.n; i++) {
        const j = i * e.dois + (e.q === 2 ? 1 : 0) + anda; pino(j, p0); if (e.q === 0) mat4.compose(p0.add(off), quat.identity(), um); else { pino(j + 1, p1); quat.setFromUnitVectors(Zc, aux.copy(p1).sub(p0).normalize()); mat4.compose(p0.add(p1).multiplyScalar(0.5).add(off), quat, um); } e.m.setMatrixAt(i, mat4);
        const x = ((((j + 0.5) / ELOS) % 1) + 1) % 1, aceso = cheia > 0 && x <= ATE_O_PINHAO + 0.004 && x >= ATE_O_PINHAO * (1 - cheia) - 0.004 ? brilho : 0; e.m.setColorAt(i, corI.copy(e.base).lerp(AMARELO, 0.85 * aceso));
      }
      e.m.instanceMatrix.needsUpdate = true; if (e.m.instanceColor) e.m.instanceColor.needsUpdate = true;
    }
  }
  function forcas(ap: number) {
    const a = q.molas === null ? [0, 0, 0, 0] : molasAcesas(q.molas); setas.forEach((s, i) => { const op = (i ? a[2] : a[0]) * ap; s.visible = op > 0.02 && corte.meio > 0.95; for (const x of s.children as THREE.Mesh[]) (x.material as THREE.Material).opacity = op; });
    // Onde os discos se esfregam: um clarão em cada face de cima do corte.
    brilhos.forEach((b, i) => { const deCima = corte.rampas > 0.95; b.visible = q.calor > 0.03 && (corte.quarto > 0.95 || deCima); b.material.opacity = 0.6 * q.calor; const s = re.sPack0 * 1000 + 3 + i * 6.6; b.position.copy(deCima ? ponto(s, 30, i % 2 ? 44 : -44) : ponto(s, 0, 52)); });
  }
  /** Cada seta cresce com o empurrão; a da manete, com a haste. */
  function dasRampas(rp: { lado: number }, ap: number) {
    const sim = corte.rampas > 0.95 && ex.embreagem < 0.02, t = ap > 0 ? q.m.torque : 0, poe = (l: THREE.Group[], x: number) => l.forEach((s, i) => { s.visible = sim && x > 0.06; s.scale.setScalar(0.5 + 0.5 * Math.min(1, x)); for (const m of s.children as THREE.Mesh[]) (m.material as THREE.Material).opacity = Math.min(1, x * 3) * (i ? 0.95 : 1); });
    poe(RAMPAS.motor, rp.lado > 0.9 ? t : 0); const r = q.m.embreagem().rp.alivio; poe(RAMPAS.roda.slice(0, 1), rp.lado < -0.9 ? -t : 0); poe(RAMPAS.roda.slice(1), r > 0 ? 0.3 + 0.7 * r : 0); poe(RAMPAS.haste, 1 - ap);
    toques.forEach((c, i) => { const x = i ? (rp.lado < -0.9 ? -t : 0) : rp.lado > 0.9 ? t : 0; c.visible = sim && x > 0.06; c.material.opacity = Math.min(1, 0.35 + 0.65 * x); });
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const alvos: THREE.Object3D[] = [...vivas.values()].filter((v) => v.m.visible && v.vis * v.veu > 0.25).map((v) => v.m); if (elos[0].m.visible) { for (const e of elos) e.m.computeBoundingSphere(); alvos.push(...elos.map((e) => e.m)); }
    const a = ray.intersectObjects(alvos, false).find((o) => { const v = o.object.userData.viva as Viva; return !v.me || !v.me.mat.clippingPlanes?.length || PLANOS.some((p) => p.distanceToPoint(o.point) >= 0); }); if (!a) return null; return { id: (a.object.userData.viva as Viva).id, ponto: a.point };
  }
  const spans = new Map<NomeE, HTMLElement>(); function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(x.id)); spans.set(x, d); } }
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    const e = ex.embreagem, t = ex.trem, lista = e > 0.96 ? (q.lista === 'passo' ? 'passo' : 'aberta') : t > 0.96 ? 'separado' : q.lista === 'passo' ? '' : q.lista; if ((e > 0.02 && e <= 0.96) || (t > 0.02 && t <= 0.96)) return []; if ((lista === 'meio' || lista === 'folgas') && corte.meio < 0.95) return []; if ((lista === 'quarto' || lista === 'lados') && corte.quarto < 0.95) return []; if (lista === 'rampas' && corte.rampas < 0.95) return []; const out: Chamada[] = [];
    for (const x of NOMES) {
      if (!x.l.includes(lista) || (x.largo && estreita)) continue; const v = vivas.get(x.parte); if (x.parte === 'corrente' ? visC < 0.5 : !v?.m.visible || v.vis < 0.5) continue;
      const g = v?.grupo ?? 'corrente', d = noTrem(g, t), mv = q.mover[x.id]; aux.set(d[0], d[1], d[2]); if (mv) aux.add(p0.set(...mv)); if (x.s !== undefined && g === 'embreagem' && x.parte !== 'ponta_entrada' && x.id !== 'embreagem.cesta') aux.x += naEmbreagem(x.id, v?.k ?? 0, e) + 1000 * deslocar(x.id, v?.k ?? 0, q.m.embreagem().folga * AMPLIA, 0, re.nF);
      aux.divideScalar(1000); if (x.loc) { v!.m.localToWorld(aux.set(x.loc[0], x.loc[1], x.loc[2]).divideScalar(1000)); } else if (x.tres !== undefined) { const p = 120 * RAD, a = (((90 + x.tres) * RAD - ang.entrada - 30 * RAD) % p + p) % p + 30 * RAD; aux.add(ponto(x.s!, 28 * Math.sin(a), -28 * Math.cos(a))); } else if (x.s !== undefined) aux.add(ponto(x.s, x.y!, x.z)); else aux.add(p0.set(x.em![0], x.em![1], x.em![2]).divideScalar(1000)); const s = spans.get(x)!; s.classList.toggle('sel', !!q.selecionada && x.id === q.selecionada); out.push(...projeta(s, aux));
    }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, pronta: () => faltam === 0, /** nenhuma marca à vista: dá para pintar em outro lugar. */ semMarcas: () => TINTAS.every((t) => (vivas.get(t.nome)?.vis ?? 0) < 0.02), montada: () => ex.embreagem < 0.02 && ex.trem < 0.02, aberta: () => ex.embreagem, cortada: () => Math.max(corte.meio, corte.quarto, corte.rampas) };
}
