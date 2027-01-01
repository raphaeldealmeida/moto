// A cena da injeção: as peças dos GLB no lugar delas na moto, o ar, a gasolina, os fios de sinal, o punho com o cabo e o virabrequim por baixo do pistão.
// O que se move vem de ../../pecas/inj-viva.ts e de ./conta.ts; aqui só se desenha. Metros na cena: X para a direita da moto, Y para cima, Z para trás.
// As peças dos GLB ficam num grupo no referencial deles (X para a frente, Y para cima, Z para a direita), com o eixo da borboleta no lugar dele na moto e a inclinação da admissão (P101).
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { CAMINHOS, caminhoCabo, CAPA_CABO, CILINDRO, CURSO, doMotor, giraMotor, gota, INDICE_MOLA_INJ, JATO, noDuto, noInjetor, noMotor, NOMES_INJ, PARTES_INJ, PONTA, posMolaInj, VALVULAS, type Movimento, type P3, type Regime } from '../../pecas/inj-viva';
import { naBarra, rumoDaBarra } from '../../pecas/freio-d';
import { caboAoPunho, geometriaInjecao, refInjecao } from '../../pecas/injecao';
import { dentroDaCaixa, DUTO_AR, FICHAS_CAIXA, PARTES_CAIXA } from '../../pecas/inj-caixa';
import { ADMISSAO, aoGlb, DO_FILTRO, ESCALA_MODULO, INCLINA_GLB, lisa, MANGUEIRA, MANGUEIRA_FILTRO, nivelDe, NO_MODULO, noModulo, ORIGEM_TANQUE, PELO_FILTRO } from '../../pecas/inj-tanque';
import { TOMBO } from '../../pecas/lugar-motor';
import { esmaecer } from '../deslize';
import { comCorte, clarao, material, type Estudio, type MaterialDeEstudio } from '../estudio';
import { brilho, luz } from '../fio-aceso';
import { cortar, type Chamada } from '../mecanismo';
import { arredonda, fita, porArco, porForca, type Fita } from '../sentido';
import { malha, v3 } from '../tres';
import { comBordas, soProfundidade } from '../vidro';
import { avancoDoAr } from './conta';
import type { VerI } from './definicao';
import { NOMES, type Lista, type NomeI } from './nomes';
import { aparencia, BIELA, COR, dirGlb, doGlb, EIXO_VIRA, FORA, idDe, LEVA_ROTOR, MANIVELA, ORIGEM, paraGlb, PINO } from './pecas';
import { COMECO, posta, separar } from './separar';

/** A face cortada: grafite, para se separar das superfícies das peças. */
const SECAO = '#959dab';
/** Do tanque detalhado, só a boca e as roscas têm cor própria: o resto é preto na moto, aqui azul-acinzentado para se ver por dentro. */
const COR_TANQUE: Record<string, string> = { boca: '#a9adb2', sede_bomba: '#b8ab93', buchas_rosca: '#8a5a3c', soldas: '#3f4d63', flange_solda: '#4a5b75' };
/** As peças de inj-bomba.glb que só servem à versão anterior: aqui o tanque é o da ficha u41.1 e o que o liga à injeção está em inj-tanque.glb. */
const DA_ANTERIOR = new Set(['tanque', 'boia', 'placa_bomba', 'parafusos_bomba', 'mangueira', 'gas_mangueira']);
export interface QuadroI {
  dt: number; quente: boolean; olhar: VerI; /** quanto separar (0 a 1) e o quê. */ abre: number; foco: string; mover: Record<string, P3>; selecionada: string; lista: Lista | '';
  regime: Regime; mov: Movimento; /** graus acumulados do virabrequim (cresce sem parar). */ fase: number; /** 0 a 1. */ agulha: number; comando: boolean; bobina: boolean;
  /** o jato: pelo ciclo (gotas até a válvula), solto (sai enquanto a agulha está aberta) ou nenhum. */ jato: 'ciclo' | 'solto' | 'nao';
  /** o ar anda pela válvula (ciclo) ou sem parar (quanto mais aberta a borboleta, mais). */ ar: 'ciclo' | 'continuo';
  /** O "e se" do bico entupido: uma crosta nos furinhos. */ entupido: boolean; enche: number; regulador: number; retorno: number; /** os sensores que mudaram, 0 a 1. */ muda: number; /** gota de jato anterior ao começo da história não aparece. */ semSobra: boolean; /** grau do ciclo em que a marca do virabrequim está no risco. */ zero: number; sinais: number; ordem: number; punho: -1 | 0 | 1; /** o motor e a bomba andam. */ gira: boolean; litros: number; setas: boolean; /** segundos que passaram, para o que só corre. */ relogio: number;
}
interface Viva { nome: string; id: string; m: THREE.Mesh; mat: THREE.MeshStandardMaterial; op: number; onde: 'glb' | 'vira' | 'solta'; /** só escreve a profundidade, quando a peça está transparente. */ antes?: THREE.Mesh }

const NA_SOMBRA = new THREE.Color('#333d4b'), REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), Zc = new THREE.Vector3(0, 0, 1), Xc = new THREE.Vector3(1, 0, 0), Yc = new THREE.Vector3(0, 1, 0);
/** O corte ao meio: fica o lado esquerdo (atrás), visto do lado direito. */
const PLANO = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
export const INTEIRA = new Set(['inj_agulha', 'inj_mola', 'inj_pinos', 'valvula_admissao', 'valvula_escape', 'regulador_esfera', 'regulador_mola', 'pino_passo', 'sonda', 'sensor_temperatura', 'sensor_virabrequim', 'rotor', 'bomba_roda', 'polia', 'porca_eixo', 'mola_borboleta']);
const CORTAM = new Set<VerI>(['tubo', 'injetor', 'bomba', 'ciclo']);
const GOTAS = 260, AR = 44, AR_LONGO = 180;

export function cenaInjecao(est: Estudio) {
  const { cena, camera } = est, vivas = new Map<string, Viva>(), gG = new THREE.Group();
  gG.position.set(ORIGEM[0] / 1000, ORIGEM[1] / 1000, ORIGEM[2] / 1000); gG.rotation.set(0, Math.PI / 2, -ADMISSAO, 'YXZ'); cena.add(gG); cena.updateMatrixWorld(true);
  const V = ([x, y, z]: P3) => new THREE.Vector3(x / 1000, y / 1000, z / 1000);
  /** Onde está, na cena, um ponto dado no referencial dos GLB. */
  const mundo = (p: P3) => V(doGlb(p));
  const guardar = (nome: string, m: THREE.Mesh, mat: THREE.MeshStandardMaterial, onde: Viva['onde'], pai: THREE.Object3D, id = idDe(nome), chave = nome) => {
    m.material = mat; m.frustumCulled = false; m.castShadow = m.receiveShadow = !nome.startsWith('gas'); pai.add(m); const v: Viva = { nome, id, m, mat, op: 0, onde }; m.userData.viva = v; m.name = chave; vivas.set(chave, v); return v;
  };
  const peca = (nome: string, geo: THREE.BufferGeometry, pai: THREE.Object3D = gG) => {
    const p = PARTES_INJ[nome], { cor, acab, risco } = p?.gas ? { cor: p.gas === 'pressao' ? '#f2a200' : '#f6cd5a', acab: 'plastico' as const, risco: 1 as const } : aparencia(nome), me: MaterialDeEstudio = material(cor, acab, risco);
    if (p?.gas) { (me.mat.userData.secao as THREE.Color).set(cor); me.mat.emissive.set(cor).multiplyScalar(0.3); me.mat.metalness = 0; }
    if (p?.borracha) (me.mat.userData.secao as THREE.Color).set(0x353a44); else if (!p?.gas && nome !== 'inj_bobina' && !INTEIRA.has(nome)) (me.mat.userData.secao as THREE.Color).set(SECAO);
    guardar(nome, new THREE.Mesh(geo), me.mat, 'glb', pai);
  };
  /** O módulo da bomba tem o referencial dele: encaixado na sede, no fundo do tanque. */
  const gModulo = new THREE.Group(); gModulo.position.copy(V(noModulo([0, 0, 0]))); gModulo.rotation.z = -INCLINA_GLB; gModulo.scale.setScalar(ESCALA_MODULO); gG.add(gModulo);
  /** O tanque detalhado: X para a frente, Y para a esquerda, Z para cima, com a origem na boca. */
  const gTanque = new THREE.Group(); gTanque.position.copy(V(ORIGEM_TANQUE)); gTanque.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(Math.cos(INCLINA_GLB), -Math.sin(INCLINA_GLB), 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(Math.sin(INCLINA_GLB), Math.cos(INCLINA_GLB), 0))); gG.add(gTanque);
  const TANQUE: Viva[] = [];
  /** O que fica à vista por trás da parede some nela: transparente, a peça mostra só a camada da frente, com as bordas fechadas. */
  const deVidro = (nome: string, geo: THREE.BufferGeometry, cor: string, acab: 'escuro' | 'plastico' | 'aco', id: string, pai: THREE.Object3D, chave: string, onde: Viva['onde'] = 'glb') => {
    const me = comBordas(material(cor, acab)); (me.mat.userData.secao as THREE.Color).set(SECAO); const v = guardar(nome, new THREE.Mesh(geo), me.mat, onde, pai, id, chave); v.antes = soProfundidade(v.m); return v;
  };
  // ---------- Gasolina no tanque: a forma de dentro dele, cortada na altura do nível ----------
  const NIVEL = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), matGas = new THREE.MeshBasicMaterial({ color: COR.solta, transparent: true, side: THREE.DoubleSide, forceSinglePass: true, clippingPlanes: [NIVEL] });
  const uGas = { uNivel: { value: 0 }, uMeio: { value: 0 } };
  // O avesso da casca, visto pelo corte, pinta a face cortada; se o olhar entra pela superfície, ela sai mais clara.
  matGas.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uGas); sh.vertexShader = `varying vec3 vOnde;\n${sh.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\nvOnde = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vOnde; uniform float uNivel; uniform float uMeio;\n${sh.fragmentShader}`.replace('#include <opaque_fragment>', `vec3 raio = vOnde - cameraPosition; float aoNivel = (uNivel - cameraPosition.y) / raio.y, aoMeio = uMeio > 0.5 ? -cameraPosition.x / raio.x : -1.0;
      if (gl_FrontFacing) { vec3 n = normalize(cross(dFdx(vOnde), dFdy(vOnde))); outgoingLight *= 0.72 + 0.28 * abs(n.y) + 0.1 * abs(n.x); } else outgoingLight = raio.y < 0.0 && aoNivel > 0.0 && aoNivel > aoMeio ? mix(outgoingLight, vec3(1.0, 0.93, 0.7), 0.45) : outgoingLight * 0.94;\n#include <opaque_fragment>`);
  };
  let gas: THREE.Mesh | null = null, gasAntes: THREE.Mesh | null = null;
  const poeGas = (geo: THREE.BufferGeometry) => { gas = new THREE.Mesh(geo, matGas); gas.frustumCulled = false; gas.renderOrder = 3; gasAntes = soProfundidade(gas); gasAntes.renderOrder = 2; Object.assign(gasAntes.material as THREE.Material, { side: THREE.DoubleSide, clippingPlanes: [NIVEL] }); gG.add(gas); };
  let litrosVis = 1;

  let faltam = 7;
  const carregar = (arquivo: string, usar: (o: THREE.Mesh, geo: THREE.BufferGeometry) => void) => new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/${arquivo}.glb`, (g) => { const l: THREE.Mesh[] = []; g.scene.traverse((o) => { if (o instanceof THREE.Mesh) l.push(o); }); for (const o of l) usar(o, o.geometry as THREE.BufferGeometry); faltam--; });
  for (const a of ['injetor', 'corpo', 'bomba', 'motor'] as const) carregar(`inj-${a}`, (o, geo) => { if (PARTES_INJ[o.name] && !FORA.has(o.name) && !DA_ANTERIOR.has(o.name)) peca(o.name, geo, NO_MODULO.has(o.name) ? gModulo : gG); });
  carregar('inj-tanque', (o, geo) => {
    if (o.name === 'gasolina') poeGas(geo);
    else if (/^sensor_|^mangueira_filtro/.test(o.name) || DO_FILTRO.test(o.name)) { const { cor, acab } = aparencia(o.name); guardar(o.name, new THREE.Mesh(geo), material(cor, acab).mat, 'glb', gG); }
    else peca(o.name, geo);
  });
  carregar('tanque-interno', (o, geo) => { TANQUE.push(deVidro('tanque', geo, COR_TANQUE[o.name] ?? '#5b6f8a', o.name === 'boca' ? 'aco' : 'escuro', idDe('tanque'), gTanque, `tanque_${o.name}`)); });
  carregar('inj-caixa', (o, geo) => {
    const p = PARTES_CAIXA[o.name]; if (!p) return; if (p.vidro) deVidro(o.name, geo, p.cor, p.acab, p.ficha, gG, o.name); else peca(o.name, geo);
  });
  // ---------- Mola da agulha ----------
  const geoMola = new THREE.BufferGeometry(), atMola = new THREE.BufferAttribute(new Float32Array(posMolaInj(0).length), 3); geoMola.setAttribute('position', atMola); geoMola.setIndex(INDICE_MOLA_INJ);
  let molaEm = NaN; const porMola = (ab: number) => { if (Math.abs(ab - molaEm) < 0.002) return; molaEm = ab; posMolaInj(ab).forEach((x, i) => { (atMola.array as Float32Array)[i] = x / 1000; }); atMola.needsUpdate = true; geoMola.computeVertexNormals(); }; porMola(0);
  peca('inj_mola', geoMola);

  // ---------- O virabrequim, o pino e a biela (formas simples) ----------
  /** O motor simples é contado com o cilindro em pé e pende menos que a admissão (P116). */
  const gMotor = new THREE.Group(); gMotor.position.copy(V(doMotor([0, 0, 0]))); gMotor.rotation.z = TOMBO; gG.add(gMotor);
  const forma = (chave: string, id: string, geo: THREE.BufferGeometry, cor: string, acab: 'aco' | 'fundido' = 'aco') => guardar(chave, new THREE.Mesh(geo), material(cor, acab, -1).mat, 'vira', gMotor, id, chave);
  const cil = (r: number, h: number) => new THREE.CylinderGeometry(r / 1000, r / 1000, h / 1000, 40).rotateX(Math.PI / 2);
  const gVira = new THREE.Group(); gVira.position.copy(V(EIXO_VIRA)); gMotor.add(gVira);
  const disco = forma('vira_disco', 'motor.virabrequim', cil(33, 9), '#7d8694', 'fundido'), eixoVira = forma('vira_eixo', 'motor.virabrequim', cil(9, 46), '#c3cad3'), pinoVira = forma('vira_pino', 'motor.virabrequim', cil(7, 18), '#d5dae2');
  disco.m.position.set(0, 0, -0.012); eixoVira.m.position.set(0, 0, -0.014); gVira.add(disco.m, eixoVira.m, pinoVira.m);
  /** A marca de tinta no disco: aponta para cima quando o ciclo começa. */
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.0062, 0.031, 0.0012).translate(0, -0.0165, 0), new THREE.MeshBasicMaterial({ color: COR.tinta, transparent: true })); marca.position.z = -0.0068; gVira.add(marca);
  const riscoFixo = new THREE.Mesh(new THREE.BoxGeometry(0.0034, 0.011, 0.0012), new THREE.MeshBasicMaterial({ color: COR.sentido, transparent: true })); riscoFixo.position.copy(V([EIXO_VIRA[0], EIXO_VIRA[1] - 40, -7])); gMotor.add(riscoFixo);
  const biela = forma('biela', 'motor.biela', new THREE.BoxGeometry(0.011, BIELA / 1000, 0.008), '#a9b0bb'), pinoBiela = forma('biela_pino', 'motor.biela', cil(6, 30), '#e3e7ee');
  const olhal = forma('biela_olhal', 'motor.biela', cil(10.5, 9), '#a9b0bb');

  // ---------- Peças em forma simples que os GLB não têm (no lugar delas na moto) ----------
  /** Cinzas: azul e violeta, na página, são do ar e do sinal. */
  const SOLTA_COR: Record<string, string> = { 'injecao.ecu': '#39414f', 'injecao.canister': '#4c525c', 'injecao.valvula_purga': '#777e89' };
  const L1 = geometriaInjecao(), SOLTAS = ['injecao.ecu', 'injecao.canister', 'injecao.valvula_purga'];
  for (const g of L1) if (SOLTAS.includes(g.id)) g.formas.forEach((f, i) => { const me = material(SOLTA_COR[g.id], 'plastico'); const m = malha(f, new THREE.MeshBasicMaterial()); guardar(g.id.split('.')[1], m, me.mat, 'solta', cena, g.id, `${g.id}_${i}`); });

  // ---------- O jato: cone e gotas ----------
  const rumo = new THREE.Vector3(JATO[3][0] - PONTA[0], JATO[3][1] - PONTA[1], 0).normalize();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.0095, 0.033, 32, 1, true).translate(0, -0.0165, 0), new THREE.MeshBasicMaterial({ color: COR.gas, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), rumo); cone.position.copy(V(noInjetor(-0.6))); cone.renderOrder = 6; gG.add(cone);
  const sujeira = new THREE.Mesh(new THREE.DodecahedronGeometry(0.0021), new THREE.MeshStandardMaterial({ color: '#4a3420', roughness: 0.95 })); sujeira.position.copy(V(noInjetor(-0.4))); sujeira.scale.set(1.25, 0.8, 1.25); sujeira.quaternion.setFromAxisAngle(Zc, Math.PI / 4); sujeira.visible = false; gG.add(sujeira);
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.00115, 8, 6), new THREE.MeshBasicMaterial({ color: COR.gas, transparent: true }), GOTAS); gotas.frustumCulled = false; gotas.renderOrder = 7; gG.add(gotas);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), UM = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Vector3(), ESC = new THREE.Vector3();
  const ponha = (im: THREE.InstancedMesh, i: number, p: P3 | null, e = 1) => { if (!p) M.compose(ZERO, Q.identity(), ZERO); else M.compose(P.set(p[0] / 1000, p[1] / 1000, p[2] / 1000), Q.identity(), ESC.set(e, e, e)); im.setMatrixAt(i, M); };
  const naLinha = (L: number[], pts: P3[], s: number): P3 => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = Math.max(0, Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1] || 1))), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
  const medir = (pts: P3[]) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); return L; };
  const acaso = (i: number, k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const jatoL = medir(JATO);
  function pintarJato(q: QuadroI, ver: boolean, soPonta: boolean) {
    gotas.visible = ver && q.jato !== 'nao' && !q.semSobra; cone.visible = gotas.visible && q.agulha > 0.45; if (cone.visible) cone.scale.set(1, soPonta ? 0.55 : 1, 1).multiplyScalar(Math.min(1, (q.agulha - 0.45) * 3 + 0.4));
    if (!gotas.visible) return;
    for (let i = 0; i < GOTAS; i++) {
      let p: P3 | null = null, e = 1;
      if (q.jato === 'ciclo') { const g = gota(i, GOTAS, q.fase, q.regime); if (g) { p = g.em; e = g.onde === 'cilindro' ? 0.85 : 1.1; } }
      else if (q.agulha > 0.45 && i < 130) { const u = (acaso(i, 1) + q.relogio * 1.3) % 1, s = 1 + u * (soPonta ? 17 : jatoL[3] + 6), j = naLinha(jatoL, JATO, s), a = acaso(i, 2) * Math.PI, r = Math.sqrt(acaso(i, 3)) * (0.6 + s * 0.27); p = [j[0] + Math.cos(a) * r * 0.6, j[1] + Math.cos(a) * r * 0.8, -0.6 - Math.abs(Math.sin(a)) * r]; e = soPonta ? 0.55 : 1; }
      ponha(gotas, i, p, e);
    }
    gotas.instanceMatrix.needsUpdate = true;
  }

  // ---------- O ar: traços azuis que passam pela borboleta (ou pelo desvio, com ela fechada) até o cilindro ----------
  const ar = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.0012, 0.0032, 3, 8), new THREE.MeshBasicMaterial({ color: COR.ar, transparent: true }), AR_LONGO); ar.frustumCulled = false; ar.renderOrder = 6; gG.add(ar);
  const caminhoAr = (lado: number, abre: number): P3[] => {
    const y = Math.min(13.5, 8.5 + 7.5 * Math.cos((abre * Math.PI) / 180)) * lado;
    return [...[[-84, 0.55 * y, -3], [-38, 0.7 * y, -3], [-17, y, -3], [17, y, -3], [36, 0.7 * y, -3]] as P3[], ...([[54, 6.3 + 0.45 * y, -3], [76, 6.4 + 0.35 * y, -3], [93, 4 + 0.25 * y, -3], [105, -2 + 0.15 * y, -3], [112, -11, -3], [115, -21, -3]] as P3[]).map(doMotor)].map((p, i): P3 => (i ? noDuto(p, 2) : p))
      .concat(([[116 + 9 * lado, -31, -3], [128 + 10 * lado, -44, -3], [135 + 16 * lado, -47, -3]] as P3[]).map(doMotor));
  };
  const desvio: P3[] = [[-84, 4, -5], [-44, 4, -5], ...CAMINHOS.desvio, ...([[52, 6, -4], [64, 6.4, -4], [80, 6, -4], [94, 4, -4], [105, -2, -4], [112, -12, -4], [115, -22, -4], [120, -35, -3], [132, -47, -3]] as P3[]).map(doMotor)];
  /** Com a caixa do filtro à vista, o ar vem de longe: pelo duto da tampa, através do papel, até o corpo de borboleta. */
  const ANTES = [1, -1].map((lado) => [...DUTO_AR.map(([x, y, z]): P3 => [x, y + 5 * lado, z]), ...dentroDaCaixa(lado)]);
  const daqui = (pts: P3[], lado: number): P3[] => [...lisa(ANTES[lado]), ...pts.slice(1)];
  let correnteza = 0;
  function pintarAr(q: QuadroI, ver: boolean) {
    ar.visible = ver; if (!ver) return;
    const fechada = q.mov.borboleta < 10, passa = fechada ? 0 : Math.min(1, 0.35 + q.regime.enchimento * 0.75), entra = q.mov.admissao / VALVULAS.curso;
    const ciclos = avancoDoAr(q.fase), topo = CILINDRO.pistao - q.mov.pistao + 2;
    if (q.ar === 'continuo' && q.gira) correnteza += q.dt * (0.05 + 0.5 * (q.mov.borboleta / 80) ** 1.1);
    const off = q.ar === 'ciclo' ? ciclos * 0.9 : correnteza, longe = vivas.get('tampa') ? vivas.get('tampa')!.op > 0.1 : false, curtos = [caminhoAr(1, q.mov.borboleta), caminhoAr(-1, q.mov.borboleta)], caminhos = longe ? curtos.map(daqui) : curtos, medidas = caminhos.map(medir), voltas = longe ? [0, 1].map((l) => daqui(desvio, l)) : [desvio, desvio], dL = voltas.map(medir);
    const quantos = longe ? AR_LONGO : AR, encurta = longe ? medir(curtos[0])[curtos[0].length - 1] / medidas[0][medidas[0].length - 1] : 1, maior = longe ? 1.5 : 1; ar.count = quantos; ar.renderOrder = longe ? 3 : 6;   // antes das paredes de vidro da caixa
    for (let i = 0; i < quantos; i++) {
      const lado = i % 2, n = i >> 1, meios = quantos / 2, peloDesvio = fechada && n % 4 === 0;
      const pts = peloDesvio ? voltas[lado] : caminhos[lado], L = peloDesvio ? dL[lado] : medidas[lado], total = L[L.length - 1], u = (((n / meios + off * encurta) % 1) + 1) % 1, s = u * total;
      let p = naLinha(L, pts, s) as P3 | null; const t = naLinha(L, pts, Math.min(total, s + 4));
      // Fechada: o ar de fora para antes do disco. O de dentro do cilindro só aparece com a válvula aberta, acima do pistão.
      if (fechada && !peloDesvio && p && p[0] < -4 && !longe) p = n % 3 ? null : p;
      if (fechada && !peloDesvio && longe && p && p[0] > -8 && s > total * 0.7) p = null;
      const fechadaV = q.ar === 'ciclo' ? entra < 0.12 : false;
      const nm = p && noMotor(p);       // o mesmo ponto, com o cilindro em pé
      if (nm && nm[0] > 96 && nm[1] < -20 && fechadaV) p = null;   // o ar para antes da cabeça da válvula fechada
      if (p && nm && nm[1] < CILINDRO.teto && nm[0] > 90 && (q.ar !== 'ciclo' || nm[1] < topo)) p = null;
      if (!p || (!fechada && acaso(i, 9) > passa + 0.25)) { M.compose(ZERO, Q.identity(), ZERO); ar.setMatrixAt(i, M); continue; }
      const d = P.set(t[0] - p[0], t[1] - p[1], t[2] - p[2]); if (d.lengthSq() < 1e-6) d.set(1, 0, 0); Q.setFromUnitVectors(Yc, d.normalize()); const e = maior * Math.min(1, (longe ? 30 : 6) * Math.min(u, 1 - u) + 0.3);
      M.compose(P.set(p[0] / 1000, p[1] / 1000, p[2] / 1000), Q, ESC.set(e, e, e)); ar.setMatrixAt(i, M);
    }
    ar.instanceMatrix.needsUpdate = true;
  }

  // ---------- A gasolina nas linhas: contas que correm, e a sobra que cai no tanque ----------
  const bola = (cor: number, r: number, n: number) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r / 1000, 10, 8), new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthTest: false }), n); im.frustumCulled = false; im.renderOrder = 8; gG.add(im); return im; };
  const IDA: P3[] = [...[...CAMINHOS.tela, ...CAMINHOS.bomba, ...CAMINHOS.desce].map(noModulo), ...lisa(MANGUEIRA_FILTRO), ...lisa(PELO_FILTRO), ...lisa(MANGUEIRA), ...CAMINHOS.injetor], idaL = medir(IDA), IDA_FIM = idaL[idaL.length - 1], contasIda = bola(0x7a4600, 1.9, 64);
  const contorno = bola(COR.gas, 2.7, 26), contas = bola(0x7a4600, 1.2, 26);
  const VOLTA: P3[] = ([[26, 216, 0], ...CAMINHOS.regula.slice(1), ...CAMINHOS.volta, [80, 210, 0], [83, 192, 0]] as P3[]).map(noModulo);
  let andou = 0;
  function pintarGas(q: QuadroI, ver: boolean) {
    contasIda.visible = contorno.visible = contas.visible = ver; if (!ver) return; if (q.gira) andou += q.dt;
    for (let i = 0; i < 64; i++) { const s = ((i / 64) * IDA_FIM + andou * 34) % IDA_FIM; ponha(contasIda, i, s < q.enche * IDA_FIM ? naLinha(idaL, IDA, s) : null); } contasIda.instanceMatrix.needsUpdate = true;
    const pts = VOLTA, L = medir(pts), fim = L[L.length - 1];
    for (let i = 0; i < 26; i++) { const s = ((i / 26) * fim + andou * 30) % fim, p = s < q.retorno * fim ? naLinha(L, pts, s) : null, cai = !!p && p[0] > noModulo([66, 236, 0])[0]; ponha(contorno, i, p, cai ? 1 : 0.8); ponha(contas, i, p, cai ? 1 : 0.8); } contorno.instanceMatrix.needsUpdate = contas.instanceMatrix.needsUpdate = true;
  }

  // ---------- Setas: o caminho da gasolina, as forças na agulha e no regulador, o cabo, e para que lado gira ----------
  const olho = new THREE.Vector3(), inv = new THREE.Quaternion(), F = { volta: fita(gG, 1), ima: fita(gG, 1), mola: fita(gG, 1), reg: fita(gG, 1), cabo: fita(cena, 1), punho: fita(gG, 1), ar: fita(gG, 1), vira: fita(gG, 1), pistao: fita(gG, 1) };
  const gArco = new THREE.Group(); gArco.rotation.y = -Math.PI / 2; gArco.position.copy(V(EIXO_VIRA)); gMotor.add(gArco); const arcoVira = fita(gArco, 1);
  const gPunhoArco = new THREE.Group(); cena.add(gPunhoArco); const arcoPunho = fita(gPunhoArco, 1);
  const seta = (f: Fita, sim: boolean, dt: number, quente: boolean, pts: P3[], cor: number, meia: number, borda: number = COR.claro, ate = 1e5, o = olho) => { if (sim) porForca(f, arredonda(pts, 7), ate, o, [], cor, meia, borda); f.mostra(sim, dt, quente); };

  // ---------- Regulador ----------
  // ---------- Fios de sinal: dos sensores à central, e da central ao injetor ----------
  const C: P3 = paraGlb([-60, 768, -369]);   // a central, no lugar dela na moto
  const SINAIS: P3[][] = [
    [[0, -34, 44], [-30, -30, 66], [-110, 40, 20], [-230, 90, -40], C], [[-14, 42, 30], [-70, 80, 10], [-220, 110, -40], C],
    [doMotor([37, -14.7, 32]), [14, -32, 46], [-60, -14, 52], [-200, 70, 0], C], [[47 + LEVA_ROTOR[0], -89 + LEVA_ROTOR[1], -24], [LEVA_ROTOR[0] - 35, LEVA_ROTOR[1] - 82, -50], [-60, -90, -56], [-230, 40, -60], C], [doMotor([195, 37, 0]), doMotor([184, 118, -24]), [60, 122, -40], [-120, 140, -55], C],
  ];
  const ORDEM: P3[] = [C, [-220, 80, -34], [-90, 70, -12], [-28, 68, -4], noInjetor(33, 21)];
  const mapaLuz = luz('176,86,232');
  /** Um fio com a ponta para onde o sinal vai. O de entrada é fino; o da ordem, grosso. */
  const fio = (pts: P3[], raio: number) => {
    const curva = new THREE.CatmullRomCurve3(pts.map(V)), mat = new THREE.MeshBasicMaterial({ color: COR.sinal, transparent: true, depthTest: false }), m = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, raio, 8), mat); m.renderOrder = 7; gG.add(m);
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(raio * 3.4, raio * 9, 16), mat); ponta.renderOrder = 8; curva.getPointAt(0.93, ponta.position); ponta.quaternion.setFromUnitVectors(Yc, curva.getTangentAt(0.93)); gG.add(ponta);
    const pulsos = [0, 1, 2].map(() => { const b = brilho(mapaLuz, raio * 13); b.material.depthTest = false; b.renderOrder = 8; gG.add(b); return b; }), halo = brilho(mapaLuz, 0.075); halo.material.depthTest = false; halo.renderOrder = 6; halo.position.copy(V(pts[0])); gG.add(halo);
    return { pintar(ver: boolean, ate: number, anda: number, forte = 0) { m.visible = ponta.visible = ver; const liga = ate > 0.01; mat.color.set(liga ? COR.sinal : 0x8a8494); mat.opacity = !liga ? 0.3 : ate > 0.99 ? 0.5 + 0.5 * forte : 0.9;
      halo.visible = ver && forte > 0.02; halo.material.opacity = forte;
      pulsos.forEach((b, i) => { const u = ate < 0.99 ? (i ? -1 : ate) : (anda * 0.55 + i / 3) % 1; b.visible = ver && liga && u >= 0; if (b.visible) { curva.getPointAt(u, b.position); b.scale.setScalar(raio * 13 * (1 + 0.8 * forte)); } }); } };
  };
  // Os três primeiros da lista que mudam quando a borboleta abre: ela, a pressão do ar no tubo e o giro.
  const MUDAM = new Set([0, 1, 3]), fios = SINAIS.map((p) => fio(p, 0.0012)), ordem = fio(ORDEM, 0.0021), ordemDePerto = fio(ORDEM, 0.0007);

  // ---------- Punho do acelerador e cabo (desenho: formas simples na barra do guidão, a mesma das outras páginas) ----------
  const solto = (chave: string, geo: THREE.BufferGeometry, cor: string, acab: 'aco' | 'escuro' | 'plastico', pai: THREE.Object3D) => guardar(chave, new THREE.Mesh(geo), material(cor, acab).mat, 'solta', pai, 'injecao.cabo_acelerador', `punho_${chave}`);
  const cx = (r: number, h: number) => new THREE.CylinderGeometry(r / 1000, r / 1000, h / 1000, 32).rotateZ(Math.PI / 2);
  // X do grupo vai pela barra, para fora; a origem é o meio do punho.
  const gBarra = new THREE.Group(), noPunho = (fora: number) => v3(naBarra(-0.3115)).addScaledVector(v3(rumoDaBarra(-1)), fora / 1000); gBarra.position.copy(noPunho(0)); gBarra.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), v3(rumoDaBarra(-1)).normalize()); cena.add(gBarra);
  solto('guidao', cx(11, 165), '#aab1bb', 'aco', gBarra).m.position.x = -0.1455;
  solto('caixa', new THREE.BoxGeometry(0.058, 0.062, 0.054), '#656c78', 'aco', gBarra).m.position.x = -0.0933;
  const gPunho = new THREE.Group(); gBarra.add(gPunho);
  solto('manopla', cx(19, 122), '#59606c', 'plastico', gPunho); solto('ponta', cx(16.5, 30), '#aab1bb', 'aco', gPunho).m.position.x = 0.0765;
  for (const [k, cor] of [[0, '#e0218a'], [1, '#e8ecf2'], [2, '#e8ecf2']] as const) { const g = new THREE.BoxGeometry(0.108, 0.007, 0.003).translate(0, 0, 0.0197); g.rotateX((-k * 2 * Math.PI) / 3 - 0.9); solto(`risco${k}`, g, cor, 'plastico', gPunho); }
  const ARCO = noPunho(70), caboMat = material('#7c8591', 'plastico'), cabo = new THREE.Mesh(new THREE.BufferGeometry(), caboMat.mat), vCabo = guardar('cabo', cabo, caboMat.mat, 'solta', cena, 'injecao.cabo_acelerador', 'punho_cabo');
  const ANTES_POLIA = caboAoPunho().reverse().map((p) => v3(p).multiplyScalar(1000).toArray() as P3);
  let caboDe = NaN, caboPts: P3[] = [];
  function porCabo(graus: number) {
    if (Math.abs(graus - caboDe) < 0.3) return; caboDe = graus; caboPts = [...ANTES_POLIA, ...[...CAPA_CABO.slice().reverse(), ...caminhoCabo(graus)].map(doGlb)];
    cabo.geometry.dispose(); cabo.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(caboPts.map(V)), 160, 0.0028, 8);
  }

  // ---------- Faísca na queima, e a bobina que liga ----------
  const faisca = clarao('#ffb020', 0.02); faisca.position.copy(V(doMotor([135, -28, -2]))); gG.add(faisca);

  // ---------- Luz e sombra: a sombra se ajusta ao que se olha, e um apoio escuro, embaixo, dá o chão nos cortes ----------
  const sol = cena.children.find((o): o is THREE.DirectionalLight => o instanceof THREE.DirectionalLight && o.castShadow)!; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -0.0003; sol.intensity = 2.5;
  const ALVO: Partial<Record<VerI, [P3, number]>> = { tubo: [[40, 4, 0], 0.11], injetor: [noInjetor(18, 6), 0.045], bomba: [[75, 190, 0], 0.26], ciclo: [doMotor([70, -50, 0]), 0.18], corpo: [[0, 10, 0], 0.1] };
  let solEm = '';
  function porSol(o: VerI) {
    if (o === solEm) return; solEm = o; const [c, r] = ALVO[o] ?? [[0, 40, 0] as P3, 0.4]; sol.target.position.copy(mundo(c)); sol.position.copy(sol.target.position).add(new THREE.Vector3(0.42, 0.55, 0.36)); sol.target.updateMatrixWorld();
    Object.assign(sol.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); sol.shadow.camera.updateProjectionMatrix(); est.renderer.shadowMap.needsUpdate = true;
  }
  const tela = document.createElement('canvas'); tela.width = tela.height = 128; const cx2 = tela.getContext('2d')!, grad = cx2.createRadialGradient(64, 64, 0, 64, 64, 64); grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(0.55, 'rgba(0,0,0,.55)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); cx2.fillStyle = grad; cx2.fillRect(0, 0, 128, 128);
  const mapaSombra = new THREE.CanvasTexture(tela);
  const apoios = ([['tubo', [60, -112, -4], 230, 90], ['ciclo', doMotor([110, -205, -4]), 180, 90]] as [VerI, P3, number, number][]).map(([ver, em, l, f]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l / 1000, f / 1000), new THREE.MeshBasicMaterial({ map: mapaSombra, transparent: true, depthWrite: false })); const pai = new THREE.Group(); pai.rotation.y = Math.PI / 2; pai.position.copy(mundo(em)); pai.add(m); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; cena.add(pai); return { ver, m };   // no chão da cena, e não no da admissão
  });

  // ---------- Quanto de cada peça se vê ----------
  let q!: QuadroI, ex = 0, kCorte = 0;
  /** Separando só o injetor ou só a bomba, a peça não espera as outras, que nem aparecem. */
  const quantoSepara = (nome: string) => { const f = q.foco, c = f === 'bomba' || f === 'injetor' ? COMECO[f] : 0; return c && ex > 0 && PARTES_INJ[nome]?.arquivo === f ? c + (1 - c) * ex : ex; };
  const mexido = () => Object.keys(q.mover).length > 0;
  const AR_IDS = new Set([...FICHAS_CAIXA, 'injecao.corpo_borboleta', 'injecao.borboleta', 'injecao.coletor', 'injecao.motor_passo', 'motor.cilindro', 'motor.pistao']);
  const GAS_IDS = new Set(['injecao.bomba', 'injecao.tela_bomba', 'injecao.mangueira_combustivel', 'injecao.filtro_gasolina', 'injecao.injetor', 'injecao.boia', 'u41.1']);
  const EVAP_IDS = new Set(['injecao.canister', 'injecao.valvula_purga', 'u41.1', 'injecao.corpo_borboleta']);
  const SENSORES = /^(tps|tmap|sensor_temperatura|sensor_virabrequim|sonda|rotor|ecu)$/;
  function opacidade(v: Viva): number {
    const { nome, id, onde } = v, o = q.olhar, p = PARTES_INJ[nome], arq = p?.arquivo ?? (/^sensor_(base|braco)$|^mangueira_filtro$/.test(nome) || DO_FILTRO.test(nome) ? 'bomba' : undefined), separado = ex > 0.004 || q.abre > 0, gas = !!p?.gas, doPunho = v.m.parent === gPunho || /^(guidao|caixa|cabo)$/.test(nome), motorSimples = arq === 'motor' && !/^(sonda|sensor|rotor)/.test(nome);
    const daCaixa = PARTES_CAIXA[nome];
    // O corpo do filtro é de plástico claro, que deixa ver o papel; a gasolina de dentro dele só aparece com tudo no lugar.
    if (nome === 'gas_filtro') return !separado && !mexido() && q.lista !== 'desmonta' && ['tudo', 'gasolina', 'bomba'].includes(o) ? 0.24 : 0;
    if (nome === 'filtro_corpo' && (separado ? q.foco === 'tudo' || q.foco === 'bomba' : mexido() || q.lista === 'desmonta' || ['tudo', 'gasolina', 'bomba'].includes(o))) return 0.34;
    if (separado && daCaixa) return +(q.foco === 'tudo' || q.foco === 'caixa'); if (separado && q.foco === 'caixa') return 0;
    if (separado) return onde !== 'glb' || gas ? 0 : q.foco === 'injetor' ? +(arq === 'injetor') : q.foco === 'bomba' ? +(arq === 'bomba' && nome !== 'tanque' && !/^sensor_/.test(nome)) : 1;
    if (daCaixa) { const sai = q.mover['injecao.caixa_filtro_ar']; if (mexido() || q.lista === 'desmonta') return sai ? 1 : daCaixa.vidro ? 0.2 : 0.35; return o === 'tudo' || o === 'ar' ? (!daCaixa.vidro ? (o === 'ar' ? 1 : 0.8) : nome === 'tubo_ligacao' ? 0.35 : 0.16) : 0; }
    if (mexido() || q.lista === 'desmonta') return onde === 'vira' || gas || doPunho && nome !== 'cabo' ? 0 : nome === 'tanque' ? 0.25 : motorSimples ? 0.3 : 1;
    if (kCorte > 0.3 && /^tanque_(suportes|reforcos_lado)$/.test(v.m.name)) return 0;   // por dentro, no corte, só apareceriam as pontas soldadas deles
    switch (o) {
      case 'tudo': return doPunho ? 1 : nome === 'tanque' ? 0.2 : nome === 'cabecote' || nome === 'cilindro' ? 0.4 : /^mangueira/.test(nome) ? 0.55 : onde === 'vira' ? 0 : 1;
      case 'ar': return AR_IDS.has(id) && onde !== 'vira' ? (nome === 'cabecote' || nome === 'cilindro' || nome === 'corpo_borboleta' || onde === 'solta' ? 0.35 : 1) : 0.06 * +(onde === 'glb');
      case 'gasolina': return GAS_IDS.has(id) ? (nome === 'tanque' ? 0.2 : /^mangueira/.test(nome) ? 0.4 : 1) : 0.06 * +(onde === 'glb' && !gas);
      case 'evap': return EVAP_IDS.has(id) && !doPunho && !gas ? (nome === 'tanque' ? 0.4 : 1) : 0;
      case 'comando': return SENSORES.test(nome) || nome === 'ecu' ? 1 : arq === 'injetor' ? 1 : arq === 'bomba' || doPunho || onde === 'solta' ? 0 : motorSimples || onde === 'vira' ? (/valvula/.test(nome) ? 0.6 : 0.26) : /luva|abracadeira/.test(nome) ? 0.2 : nome === 'corpo_borboleta' ? 0.5 : 1;
      case 'corpo': return arq === 'injetor' ? +(nome !== 'presilha') : /^(mangueira|gas_mangueira|engate|filtro_)/.test(nome) ? 1 : doPunho ? 1 : arq === 'corpo' ? (nome === 'corpo_borboleta' ? 0.75 : /luva|abracadeira/.test(nome) ? 0.12 : /passo/.test(nome) ? 0.35 : /tmap|tps/.test(nome) ? 0.3 : 1) : 0;
      case 'tubo': return arq === 'injetor' ? 1 : motorSimples ? +!/tubo_escape/.test(nome) : arq === 'corpo' ? +/^(corpo_borboleta|disco|eixo|luva|abracadeira|motor_passo|pino_passo|porca_eixo)/.test(nome) : 0;
      case 'injetor': return +(arq === 'injetor' && nome !== 'presilha');
      case 'bomba': return arq === 'bomba' ? (/^mangueira/.test(nome) ? 0.45 : 1) : arq === 'injetor' ? 1 : 0;
      case 'ciclo': return arq === 'injetor' ? 1 : onde === 'vira' || motorSimples || nome === 'rotor' || nome === 'sensor_virabrequim' ? 1 : arq === 'corpo' ? +/^(corpo_borboleta|disco|eixo|luva|abracadeira|porca_eixo)/.test(nome) : 0;
    }
  }
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.75; };
  const c0 = new THREE.Vector3(), aux = new THREE.Vector3(), andaM = new Map<string, THREE.Vector3>();
  const inv2 = gG.quaternion.clone().invert(), invModulo = gModulo.quaternion.clone().invert(), invTanque = gTanque.quaternion.clone().invert();

  function pintar(novo: QuadroI) {
    q = novo; const { dt, quente, olhar: o } = q, passo = (de: number, ate: number, s: number) => (quente ? ate : de + Math.sign(ate - de) * Math.min(Math.abs(ate - de), dt / s));
    ex = passo(ex, q.abre, q.abre > ex ? 6 : 3); porMola(q.agulha); porCabo(q.mov.borboleta);
    const solto_ = ex > 0.004, corta = !solto_ && !mexido() && CORTAM.has(o) && q.lista !== 'desmonta'; kCorte = passo(kCorte, +corta, 0.9);
    PLANO.constant = 0.09 * (1 - kCorte) + 0.00002;   // o corte avança: o plano vem de fora até o meio
    litrosVis = passo(litrosVis, q.litros / 12, 0.6);
    const planos = kCorte > 0.001 ? [PLANO] : null;
    for (const v of vivas.values()) {
      const quer = opacidade(v); v.op = quente ? quer : quer > v.op ? Math.min(quer, esmaecer(v.op, true, dt)) : Math.max(quer, esmaecer(v.op, false, dt)); v.m.visible = v.op > 0.02; if (!v.m.visible) continue; if (v.antes) v.antes.visible = v.op < 0.999;
      const { nome, mat, onde } = v, p = PARTES_INJ[nome]; opaco(mat, v.op);
      // Dentro do tanque transparente, o módulo branco sumiria na gasolina: escurece, e volta à cor dele no corte e separado.
      if (v.m.parent === gModulo && nome.startsWith('bomba_')) mat.color.copy((mat.userData.cor ??= mat.color.clone()) as THREE.Color).lerp(NA_SOMBRA, solto_ || mexido() || q.lista === 'desmonta' || document.documentElement.dataset.tema === 'escuro' ? 0 : 0.95 * (1 - kCorte)); v.m.renderOrder = v.op < 0.999 ? 5 : 0; if (v.antes) v.antes.renderOrder = 4; v.m.castShadow = v.op > 0.6;
      if (!p?.gas) mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      cortar(mat, onde === 'vira' || INTEIRA.has(nome) || (onde === 'solta') ? null : planos); comCorte(mat, onde !== 'vira' && onde !== 'solta' && !INTEIRA.has(nome) && !!planos);
      const md = q.mover[v.id] ?? (PARTES_CAIXA[nome] ? q.mover['injecao.caixa_filtro_ar'] : undefined); let ag = andaM.get(v.id + nome); if (!ag) andaM.set(v.id + nome, (ag = new THREE.Vector3())); ag.lerp(md ? aux.set(...md).divideScalar(1000) : ZERO, quente ? 1 : Math.min(1, dt * 6));
      if (onde === 'vira') continue;
      if (onde === 'solta') { if (v.m.parent === cena) { const b = (v.m.userData.p0 ??= v.m.position.clone()) as THREE.Vector3; v.m.position.copy(b).add(ag); } continue; }
      const pose = posta(nome, q.mov, quantoSepara(nome), q.relogio * 5, q.regulador, litrosVis * 12);
      v.m.scale.y = pose.escala; v.m.quaternion.setFromAxisAngle(pose.eixo === 'z' ? Zc : Xc, pose.a); c0.set(...pose.centro).divideScalar(1000);
      v.m.position.copy(c0).sub(aux.copy(c0).multiply(v.m.scale).applyQuaternion(v.m.quaternion)).add(aux.set(...pose.o).divideScalar(1000));
      if (ag.lengthSq() > 1e-10) { aux.copy(ag).applyQuaternion(inv2); if (v.m.parent === gModulo) aux.applyQuaternion(invModulo).divideScalar(ESCALA_MODULO); v.m.position.add(aux); }
      if (v.m.parent === gTanque) v.m.position.applyQuaternion(invTanque);
    }
    const junto = !solto_ && !mexido() && q.lista !== 'desmonta', livre = junto && kCorte > 0.95;
    porSol(solto_ || mexido() ? 'tudo' : o);
    const escuro = document.documentElement.dataset.tema === 'escuro';
    for (const a of apoios) { a.m.visible = junto && a.ver === o; (a.m.material as THREE.MeshBasicMaterial).opacity = (escuro ? 0.6 : 0.3) * kCorte; }
    // Virabrequim e biela: a mesma conta do pistão.
    const a = (q.fase * Math.PI) / 180, yP = PINO[1] - q.mov.pistao, pino: P3 = [EIXO_VIRA[0] + MANIVELA * Math.sin(a), EIXO_VIRA[1] + MANIVELA * Math.cos(a), 0];
    gVira.rotation.set(0, 0, 0); const R = -a; disco.m.quaternion.setFromAxisAngle(Zc, R); marca.quaternion.setFromAxisAngle(Zc, R + (q.zero * Math.PI) / 180); pinoVira.m.position.set((MANIVELA * Math.sin(a)) / 1000, (MANIVELA * Math.cos(a)) / 1000, -0.004); pinoVira.m.quaternion.setFromAxisAngle(Xc, 0);
    biela.m.position.set((pino[0] + PINO[0]) / 2000, (pino[1] + yP) / 2000, 0.001); biela.m.quaternion.setFromUnitVectors(Yc, aux.set(PINO[0] - pino[0], yP - pino[1], 0).normalize()); pinoBiela.m.position.set(PINO[0] / 1000, yP / 1000, -0.006); olhal.m.position.set(pino[0] / 1000, pino[1] / 1000, 0.001);
    const vv = vivas.get('vira_disco')!.op; marca.visible = riscoFixo.visible = vv > 0.02; (marca.material as THREE.Material).opacity = (riscoFixo.material as THREE.Material).opacity = vv;
    // Gasolina no tanque.
    if (gas) {
      const t = TANQUE[0], sim = junto && !!t?.m.visible && t.op > 0.08 && litrosVis > 0.004; gas.visible = sim;
      if (sim) { const y = (nivelDe(litrosVis * 12) + ORIGEM[1]) / 1000; NIVEL.constant = y; uGas.uNivel.value = y; uGas.uMeio.value = planos ? 1 : 0; matGas.clippingPlanes = (gasAntes!.material as THREE.Material).clippingPlanes = planos ? [NIVEL, PLANO] : [NIVEL]; matGas.opacity = (o === 'bomba' ? 0.55 : o === 'evap' ? 0.45 : 0.28) * Math.min(1, t.op / 0.2); }
    }
    const comGas = junto && ['tubo', 'injetor', 'ciclo', 'corpo', 'comando', 'gasolina', 'bomba', 'tudo'].includes(o);
    pintarJato(q, comGas && o !== 'bomba' || junto && o === 'bomba', o === 'injetor');
    pintarAr(q, junto && ['tubo', 'ciclo', 'corpo', 'comando', 'ar', 'tudo'].includes(o));
    pintarGas(q, junto && (o === 'bomba' || o === 'gasolina' || o === 'tudo'));
    // Sinais elétricos.
    const comSinal = junto && o === 'comando', comOrdem = junto && ['comando', 'injetor', 'corpo', 'ciclo'].includes(o);
    fios.forEach((f, i) => f.pintar(comSinal, q.sinais, q.relogio + i * 0.21, MUDAM.has(i) ? q.muda : 0)); const dePerto = q.olhar === 'injetor'; ordem.pintar(comOrdem && !dePerto, q.comando ? Math.max(q.ordem, 0.02) : 0, q.relogio); ordemDePerto.pintar(comOrdem && dePerto, q.comando ? Math.max(q.ordem, 0.02) : 0, q.relogio);
    sujeira.visible = junto && q.entupido && o === 'injetor';
    // Bobina: liga e fica violeta.
    const bob = vivas.get('inj_bobina'); if (bob) { bob.mat.emissive.set(q.bobina ? COR.sinal : bob.id === q.selecionada ? 0x4a2c10 : 0); bob.mat.emissiveIntensity = q.bobina ? 0.9 : 1; (bob.mat.userData.secao as THREE.Color).set(q.bobina ? 0xc061ff : 0xc9906a); }
    // Faísca, no alto da compressão.
    const f = ((q.fase % 720) + 720) % 720; faisca.visible = junto && o === 'ciclo' && f >= 352 && f < 420; if (faisca.visible) { faisca.scale.setScalar(0.03 + 0.04 * Math.sin((Math.PI * (f - 352)) / 68)); }
    // Setas.
    camera.getWorldDirection(olho); const mundo = olho.clone(); olho.applyQuaternion(inv.copy(gG.quaternion).invert());
    const s = junto && q.setas;
    seta(F.volta, s && o === 'bomba' && q.retorno > 0.3, dt, quente, ([[36, 250, 5], [66, 249, 5], [92, 236, 5], [94, 210, 5]] as P3[]).map(noModulo), COR.gas, 1.8, 0x5a3a00);
    seta(F.reg, s && o === 'bomba' && q.regulador > 0.5, dt, quente, ([[14, 228, 8], [14, 247, 8]] as P3[]).map(noModulo), COR.forca, 1.1);
    const N = (at: number, x: number): P3 => noInjetor(at, x, 4), inj = s && o === 'injetor' && livre;
    seta(F.ima, inj && q.bobina, dt, quente, [N(10, 13), N(18, 13)], COR.forca, 0.65);
    seta(F.mola, inj && !q.bobina, dt, quente, [N(18, 13), N(10, 13)], COR.forca, 0.65);
    // O cabo puxa: uma seta ao longo dele, da polia para o punho (ou de volta).
    const puxa = s && o === 'corpo' && q.punho !== 0;
    caboMat.mat.color.set(puxa ? COR.forca : 0x7c8591); caboMat.mat.emissive.set(puxa ? 0x0d4a28 : vCabo.id === q.selecionada ? 0x4a2c10 : 0);
    const trecho = ANTES_POLIA.slice(3, 7).map(([x, y, z]) => [x + 2, y + 16, z] as P3); seta(F.cabo, puxa, dt, quente, q.punho > 0 ? trecho.slice().reverse() : trecho, COR.forca, 2.6, COR.borda, 1e5, mundo);
    // Para que lado gira: o punho e o virabrequim.
    gPunho.rotation.x = ((q.mov.borboleta - 3) * Math.PI) / 180 * 1.1;
    if (s && o === 'corpo' && q.punho !== 0) { arcoPunho.comeca(); porArco(arcoPunho, [ARCO.y * 1000, ARCO.z * 1000], ARCO.x * 1000, 40, q.punho > 0 ? -0.5 : 1.7, q.punho > 0 ? 2.2 : -2.2, COR.forca, COR.borda, { meia: 3.6 }); } arcoPunho.mostra(s && o === 'corpo' && q.punho !== 0, dt, quente);
    const giraV = s && o === 'ciclo' && livre && q.gira; if (giraV) { arcoVira.comeca(); porArco(arcoVira, [0, 0], 2, 45, 0.55, 1.7, COR.sentido, COR.claro, { meia: 2 }); } arcoVira.mostra(giraV, dt, quente);
    // O ar entra: uma seta na boca do corpo.
    seta(F.ar, s && (o === 'tubo' || o === 'corpo') && livreOu(o), dt, quente, o === 'tubo' ? [[-64, -14, 2], [-38, -10, 2]] : [[-86, 0, 0], [-46, 0, 0]], COR.ar, o === 'tubo' ? 1.4 : 1.2 + 2.4 * (q.mov.borboleta / 80), 0x0a2c55);
    const sobe = Math.sin(a) < -0.25 ? 1 : Math.sin(a) > 0.25 ? -1 : 0;
    seta(F.pistao, s && o === 'ciclo' && livre && q.gira && sobe !== 0, dt, quente, (sobe > 0 ? [[184, -75, 0], [184, -39, 0]] as P3[] : [[184, -39, 0], [184, -75, 0]] as P3[]).map(doMotor), COR.sentido, 1.6);
  }
  const livreOu = (o: VerI) => o !== 'tubo' || kCorte > 0.95;

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects([...vivas.values()].filter((v) => v.m.visible && v.op > 0.3).map((v) => v.m), false).filter((h) => { const pl = (h.object.userData.viva as Viva).mat.clippingPlanes; return !pl?.length || pl.some((p) => p.distanceToPoint(h.point) >= 0); });
    const b = a.find((h) => (h.object.userData.viva as Viva).op > 0.8) ?? a[0]; return b ? { id: (b.object.userData.viva as Viva).id, ponto: b.point } : null;
  }
  const spans = new Map<NomeI, HTMLElement>(); function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => { const id = idNome(x); if (id) selecionar(id); }); spans.set(x, d); } }
  const SOLTOS: Record<string, string> = { '@ar': 'injecao.corpo_borboleta', '@jato': 'injecao.injetor', '@vira': 'motor.virabrequim', '@volta': 'injecao.bomba', '@punho': 'injecao.cabo_acelerador', '@cabo': 'injecao.cabo_acelerador', '@central': 'injecao.ecu', '@canister': 'injecao.canister', '@purga': 'injecao.valvula_purga' };
  const SEM_GLB = new Set(['@central', '@canister', '@purga']);
  const idNome = (n: NomeI) => SOLTOS[n.p] ?? idDe(n.p);
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean, estado: (n: NomeI) => string): Chamada[] {
    if (ex > 0.004 && ex < 0.97) return []; const lista: Lista | '' = ex >= 0.97 ? (q.foco === 'injetor' ? 'abertaInj' : q.foco === 'bomba' ? 'abertaBomba' : q.foco === 'caixa' ? 'abertaCaixa' : 'aberta') : q.lista, out: Chamada[] = [];
    for (const n of NOMES) {
      if (!lista || !n.l.includes(lista) || (n.largo && estreita) || (n.p === '@jato' && q.agulha < 0.45)) continue;
      const d = spans.get(n)!, s = estado(n); if ((d.dataset.estado ?? '') !== s) { d.dataset.estado = s; d.innerHTML = s ? `${n.t}<i class="ol-estado">: ${s}</i>` : n.t; } d.classList.toggle('sel', !!q.selecionada && idNome(n) === q.selecionada);
      let em = n.em;
      if (!n.p.startsWith('@')) {
        const v = vivas.get(n.p === 'tanque' ? 'tanque_casco_cima' : n.p); if (!v || v.op < 0.1) continue; const k = ex > 0 ? separar(n.p, quantoSepara(n.p)) : [0, 0, 0]; const ds = n.p === 'pistao' ? giraMotor([0, -q.mov.pistao, 0]) : [0, 0, 0]; em = [em[0] + k[0] + ds[0], em[1] + k[1] + ds[1], em[2] + k[2]]; if (NO_MODULO.has(n.p)) em = noModulo(em);
        const md = q.mover[v.id] ?? (PARTES_CAIXA[n.p] ? q.mover['injecao.caixa_filtro_ar'] : undefined); if (md) { const g = aoGlb([-md[2], md[1], md[0]]); em = [em[0] + g[0], em[1] + g[1], em[2] + g[2]]; }
      } else if (ex > 0.004 || (SEM_GLB.has(n.p) && ![...vivas.values()].some((v) => v.id === SOLTOS[n.p] && v.op > 0.1))) continue;
      out.push(...projeta(d, gG.localToWorld(V(em))));
    }
    return out;
  }
  /** Antes de desenhar a lente do injetor, e depois: as contas da mangueira e o apoio de sombra ficam de fora. */
  const antesDaLente: boolean[] = [], some = () => [contasIda, ...apoios.map((a) => a.m)];
  const naLente = (sim: boolean) => some().forEach((m, i) => { if (sim) { antesDaLente[i] = m.visible; m.visible = false; } else m.visible = antesDaLente[i]; });
  return { naLente, pintar, acerta, criarNomes, nomes, mundo, pronta: () => faltam === 0 && vivas.size > 40 && NOMES_INJ.length > 0, aberta: () => ex, cortada: () => kCorte, dir: dirGlb, ref: refInjecao, curso: CURSO, v3 };
}
