// A cena do arrefecimento: as peças dos GLB de sempre no lugar delas na moto, o líquido, o ar e a cera. O que se move vem de ../../pecas/arref-viva.ts e de ./conta.ts; aqui só se desenha.
// Metros na cena: X para a direita da moto, Y para cima, Z para trás. Cada arquivo de peças tem o referencial dele (QUADROS).
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { AGUAS, CENTRO_PAS, curso, deslocar, ESPIRAIS, INDICE_MOLA, MOLA_VERT, NA_CAMARA, naMoto, PARTES, parteRadiador, posMola, QUADROS, TRECHOS, type Arquivo, type P3 } from '../../pecas/arref-viva';
import { fioDoSensor, geometriaArref, refArref } from '../../pecas/arrefecimento';
import { geometriaFreioD, referencias } from '../../pecas/freio-d';
import { poseValv } from '../../pecas/valv-viva';
import { LUGAR_MOTOR } from '../cambio-no-lugar';
import { esmaecer, suave } from '../deslize';
import { comCorte, material, type Estudio } from '../estudio';
import { brilho, luz } from '../fio-aceso';
import { cortar, type Chamada } from '../mecanismo';
import { arredonda, fita, porArco, porForca, type Fita } from '../sentido';
import { girarEmYMoto, malha } from '../tres';
import { CERA, cera, chegouEm, colunaDeCera, COMPRIMENTO, comprimentoDa, type Trecho, type VOLTAS } from './conta';
import type { VerA } from './definicao';
import { agua, deVidro, tuboDeAgua, type Agua, type DeVidro } from './liquido';
import { NOMES, type Agora, type Lista, type NomeA } from './nomes';
import { aparencia, COR, corFria, corT, DO_MOTOR, idDe, lugarDe, naCena } from './pecas';
import { sensorSai, separar } from './separar';

export interface QuadroA extends Agora {
  dt: number; quente: boolean; olhar: VerA; /** qual peça está cortada. */ corte: '' | 'termostato' | 'bomba'; abre: number; mover: Record<string, P3>; selecionada: string; lista: Lista | ''; /** mangueiras transparentes. */ liquido: boolean;
  /** ângulo do motor (rad), da roda, e se o tempo corre. */ giro: number; giroRoda: number; anda: boolean; volta: keyof typeof VOLTAS | null; frente: number; aceso: number; /** o ar passa pelo radiador. */ ar: boolean;
  /** para onde vai o que passa pela tampa: 1, para o reservatório; −1, de volta; 0, parado. */ sobra: number; /** o sinal de trânsito, no passo em que a moto para. */ sinal: '' | 'verde' | 'vermelho'; /** quanto falta até ele, em radianos da roda. */ falta: number; /** a estrada sob as rodas, nos passos em que importa se a moto anda. */ estrada: boolean; sentido: boolean; /** a mola segura; a cera empurra. */ segura: boolean; empurra: boolean; perto: boolean; /** num passo: sem o que a pergunta não usa. */ passeio: boolean;
}
interface Viva { nome: string; id: string; m: THREE.Mesh; me: DeVidro; arquivo: Arquivo | 'motor' | 'solta'; op: number; giz: number }
const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), Zc = new THREE.Vector3(0, 0, 1), RAD = Math.PI / 180;
const VIDRO = new Set(['mangueira_quente', 'mangueira_fria', 'mangueira_derivacao', 'tubo_t', 'bico_entrada', 'bico_saida', 'bico_derivacao', 'tampa_bomba', 'mangueira_ladrao', 'trecho_cabecote', 'tampa_termostato', 'tanque_e', 'tanque_d', 'chapa_e', 'chapa_d', 'tubos', 'reservatorio']);
const CASCA: Record<string, number> = { cilindro: 0.34, cabecote: 0.2, tampa: 0.16, pistao: 0.62, pino_pistao: 0.5, biela: 0.55, virabrequim: 0.55 }, DA_RESERVA = /reservatorio|respiro/, FORA_CORTE = /^parafuso_(tampa|bomba|dreno)/;

/** Onde fica o plano das pás (mm, no referencial do radiador), quanto elas giram por segundo nos passos (rad; devagar, para se ver) e onde começa o arco do giro: embaixo, longe da mangueira. */
const PAS_X = -32, PAS_DEVAGAR = 2.4, ARCO_PAS = -1.25;
/** Uma das cinco pás, para receber tinta: os triângulos dela, um nada maiores. */
function umaPa(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = g.getAttribute('position'), ix = g.getIndex()!, out: number[] = [], y0 = CENTRO_PAS[1] / 1000, dentro = (i: number) => { const y = p.getY(i) - y0, z = p.getZ(i), a = (Math.atan2(z, y) / RAD + 360) % 360; return Math.hypot(y, z) > 0.036 && a > 108 && a < 183; };
  for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (t.every(dentro)) out.push(...t); }
  const n = new THREE.BufferGeometry(); n.setAttribute('position', p.clone()); const nm = g.getAttribute('normal'), q = n.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) q.setXYZ(i, p.getX(i) + nm.getX(i) * 0.0004, p.getY(i) + nm.getY(i) * 0.0004, p.getZ(i) + nm.getZ(i) * 0.0004); n.setIndex(out); return n;
}
/** A estrada sob as rodas, com traços que passam para trás quando a moto anda. Só do desenho. */
function estrada(pai: THREE.Object3D) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { anda: { value: 0 }, op: { value: 0 }, piso: { value: new THREE.Color(0x6a727d) }, traco: { value: new THREE.Color(0xe9edf2) } },
    vertexShader: 'varying vec2 p; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = vec2(w.x, -w.z); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 p; uniform float anda, op; uniform vec3 piso, traco; void main() { float s = fract((p.y + anda) / 0.28), b = fwidth(p.y) / 0.28, l = fwidth(p.x), t = smoothstep(0.0, b, s) * (1.0 - smoothstep(0.5, 0.5 + b, s)) * smoothstep(0.13 - l, 0.13, p.x) * (1.0 - smoothstep(0.2, 0.2 + l, p.x));
      float fim = smoothstep(-0.75, -0.35, p.y) * (1.0 - smoothstep(1.75, 2.1, p.y)) * smoothstep(-0.3, -0.24, p.x) * (1.0 - smoothstep(0.27, 0.3, p.x)); gl_FragColor = vec4(mix(piso, traco, t), op * fim * mix(0.62, 1.0, t)); }` });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 3).rotateX(-Math.PI / 2), mat); m.position.set(0, -0.001, -0.68); m.renderOrder = -1; m.visible = false; pai.add(m);
  return { por(op: number, anda: number) { m.visible = op > 0.02; mat.uniforms.op.value = op; mat.uniforms.anda.value = anda; } };
}
/** O sinal de trânsito onde a moto para, e a faixa de parada no chão. Só do desenho, e menor que um de verdade, para caber no quadro. */
function semaforo(pai: THREE.Object3D) {
  const g = new THREE.Group(), mats: THREE.MeshStandardMaterial[] = [], mt = (cor: number, brilha = false) => { const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, transparent: true, emissive: brilha ? cor : 0, emissiveIntensity: 0 }); mats.push(m); return m; };
  const poe = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }, caixa = mt(0x23272e), luzes = [0xe0251b, 0xf2b01e, 0x1fa34a].map((c) => mt(c, true));
  poe(new THREE.CylinderGeometry(0.013, 0.013, 0.52, 20), mt(0x6b737e), 0, 0.26, 0); poe(new THREE.BoxGeometry(0.1, 0.27, 0.06), caixa, 0, 0.64, 0);
  luzes.forEach((m, i) => { poe(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 32).rotateX(Math.PI / 2), m, 0, 0.722 - i * 0.082, 0.033); poe(new THREE.CylinderGeometry(0.038, 0.038, 0.045, 32, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), caixa, 0, 0.722 - i * 0.082, 0.05); }); caixa.side = THREE.DoubleSide;
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.07).rotateX(-Math.PI / 2), mt(0xf4f6f8)); pai.add(g, faixa); g.visible = faixa.visible = false; let op = 0, cor: '' | 'verde' | 'vermelho' = '';
  return { por(lugar: THREE.Vector3, chao: THREE.Vector3, olho: THREE.Vector3, sinal: '' | 'verde' | 'vermelho', passo: (v: number, a: number, s: number) => number, falta: number) {
    op = passo(op, sinal ? 1 : 0, 0.8); cor = sinal || cor; g.visible = faixa.visible = op > 0.02; if (!g.visible) return; g.position.copy(lugar); g.position.z -= falta; g.rotation.y = Math.atan2(olho.x - lugar.x, olho.z - lugar.z); faixa.position.copy(chao); faixa.position.z -= falta;
    for (const m of mats) { m.opacity = op; m.transparent = op < 0.99; } luzes.forEach((m, i) => { const on = (cor === 'vermelho' && i === 0) || (cor === 'verde' && i === 2); m.emissiveIntensity = on ? 1.1 : 0; m.color.set([0xe0251b, 0xf2b01e, 0x1fa34a][i]).multiplyScalar(on ? 1 : 0.16); });
  } };
}

export function cenaArref(est: Estudio) {
  const { cena, camera } = est, vivas = new Map<string, Viva>(), grupos = new Map<Arquivo, THREE.Group>(), V = (p: P3) => new THREE.Vector3(...p), noMundo = (p: P3) => V(naCena(p)).divideScalar(1000), naTela = (p: P3) => V(naCena(p));
  for (const a of Object.keys(QUADROS) as Arquivo[]) { const g = new THREE.Group(); lugarDe(a).decompose(g.position, g.quaternion, g.scale); cena.add(g); grupos.set(a, g); }
  const gMotor = new THREE.Group(); LUGAR_MOTOR.decompose(gMotor.position, gMotor.quaternion, gMotor.scale); cena.add(gMotor); cena.updateMatrixWorld(true);
  const guardar = (nome: string, m: THREE.Mesh, me: DeVidro, arquivo: Viva['arquivo'], pai: THREE.Object3D, chave = nome) => { m.material = me.mat; m.castShadow = m.receiveShadow = arquivo !== 'motor'; m.frustumCulled = false; pai.add(m); const v: Viva = { nome, id: idDe(nome), m, me, arquivo, op: 0, giz: 0 }; m.userData.viva = v; vivas.set(chave, v); };
  /** A tampa da bomba cortada segue à vista, como vidro: situa o tubo que entra. */
  let sombraTampa: THREE.Mesh | null = null;
  const peca = (nome: string, geo: THREE.BufferGeometry) => { const { cor, acab, risco } = aparencia(nome), me = deVidro(cor, acab, risco), a = PARTES[nome].arquivo; if (acab === 'aco') Object.assign(me.mat, { metalness: 0.6, roughness: 0.42 }); if (/borracha|mangueira|vedacao/.test(nome)) (me.mat.userData.secao as THREE.Color).set(0x2b3037); guardar(nome, new THREE.Mesh(geo), me, a, grupos.get(a)!); if (nome === 'tampa_bomba') { const c = deVidro(cor, acab, risco); c.vidro.value = 1; Object.assign(c.mat, { transparent: true, depthWrite: false }); sombraTampa = new THREE.Mesh(geo, c.mat); sombraTampa.renderOrder = 6; sombraTampa.visible = false; grupos.get(a)!.add(sombraTampa); } if (nome === 'pas') { marcaPa = new THREE.Mesh(umaPa(geo), new THREE.MeshBasicMaterial({ color: COR.tintaPa, side: THREE.DoubleSide, transparent: true })); marcaPa.visible = false; vivas.get(nome)!.m.add(marcaPa); } };

  // ---------- Peças ----------
  const T_: Record<string, Agua> = {}, tubos = (nome: string, a: Agua) => { T_[nome] = a; };
  let faltam = 5;
  for (const a of Object.keys(QUADROS) as Arquivo[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/arref-${a}.glb`, (d) => {
    const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh) l.push(o); });
    for (const o of l) { const g = o.geometry as THREE.BufferGeometry; if (PARTES[o.name]) peca(o.name, g); else if (AGUAS.includes(o.name)) { const p = g.getAttribute('position'), at = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const y = p.getY(i) * 1000; at[2 * i] = 164 - y; at[2 * i + 1] = Math.max(0, Math.min(1, (y + 133) / 266)); } g.setAttribute('agua', new THREE.BufferAttribute(at, 2)); tubos(o.name, agua(grupos.get(a)!, g, COR.parado)); } }
    if (a === 'radiador') encher(); faltam--;
  });
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/valv-motor.glb`, (d) => { const l: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && DO_MOTOR.includes(o.name)) l.push(o); }); for (const o of l) guardar(o.name, new THREE.Mesh(o.geometry), deVidro('#6a7380', 'fundido', 1), 'motor', gMotor); faltam--; });
  const geoMola = new THREE.BufferGeometry(), buf = new Float32Array(MOLA_VERT * 3), atMola = new THREE.BufferAttribute(new Float32Array(MOLA_VERT * 3), 3); let tMola = NaN; geoMola.setAttribute('position', atMola); geoMola.setIndex(INDICE_MOLA);
  const porMola = (T: number) => { if (Math.abs(T - tMola) < 0.02) return; tMola = T; posMola(T, buf).forEach((x, i) => { (atMola.array as Float32Array)[i] = x / 1000; }); atMola.needsUpdate = true; geoMola.computeVertexNormals(); }; porMola(30); peca('mola', geoMola);
  geometriaArref().find((g) => g.id === 'arref.sensor_temperatura')!.formas.forEach((f, i) => guardar('sensor', malha(f, new THREE.MeshBasicMaterial()), deVidro(i ? '#3b4049' : '#c9a56a', i ? 'plastico' : 'latao', 1), 'solta', cena, i ? 'sensor_2' : 'sensor'));
  const fioSensor = malha({ tipo: 'tubo', raio: 0.0025, pontos: fioDoSensor(refArref()) }, new THREE.MeshBasicMaterial()); guardar('sensor', fioSensor, deVidro('#9aa1ab', 'plastico', 1), 'solta', cena, 'sensor_fio');
  const RODA = referencias().eixoRoda, roda = new THREE.Group(), rodaMats: THREE.MeshStandardMaterial[] = []; cena.add(roda); geometriaFreioD().find((g) => g.id === 'roda.d')!.formas.forEach((f, i) => { const { mat } = material(i ? '#8b929c' : '#565d68', i ? 'fundido' : 'plastico'); mat.side = THREE.FrontSide; rodaMats.push(mat); const m = malha(f, mat); m.userData.peca = 'roda.d'; roda.add(m); }); { const f = geometriaFreioD().find((g) => g.id === 'roda.d')!.formas[0]; if (f.tipo === 'toro') { const risca = malha(f, new THREE.MeshBasicMaterial({ color: COR.tinta })); risca.geometry = new THREE.TorusGeometry(f.raio, f.secao * 1.02, 18, 4, 0.09).rotateZ(1.75); roda.add(risca); } } let opRoda = 0;
  const sinal = semaforo(cena), LUGAR_SINAL = noMundo([RODA[0] * 1000 + 585, 175, 0]), FAIXA = noMundo([RODA[0] * 1000 + 400, 0, 1]), chao = estrada(cena), RAIO_RODA = RODA[2]; let marcaPa: THREE.Mesh | null = null;

  // ---------- Líquido ----------
  const curva = (pts: P3[]) => new THREE.CatmullRomCurve3(pts.map(noMundo)), aquece = (u: number) => Math.min(1, Math.max(0, (u - 0.2) / 0.55));   // quem esquenta o líquido é o motor: de 20 % a 75 % da volta na camisa (suposto)
  const CIRCUITO: [Exclude<Trecho, 'rotor' | 'camara' | 'radiador'>, (u: number) => number][] = [['motor', aquece], ['quente', () => 1], ['fria', () => 0], ['volta', () => 0], ['derivacao', () => 1]], curvas = Object.fromEntries(CIRCUITO.map(([t]) => [t, curva(TRECHOS[t].pts)])) as Record<string, THREE.CatmullRomCurve3>;
  for (const [t, q] of CIRCUITO) tubos(t, agua(cena, tuboDeAgua(curvas[t], TRECHOS[t].raio / 1000, COMPRIMENTO[t], q), COR.parado));
  const cSobra = curva(TRECHOS.sobra.pts), Ls = cSobra.getLength() * 1000; tubos('sobra', agua(cena, tuboDeAgua(cSobra, TRECHOS.sobra.raio / 1000, Ls, () => 1), COR.parado));
  /** O que está no reservatório: a mesma forma dele, um pouco menor, cortada na altura do nível. */
  const nivelP = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); let guarda: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; y0: number; y1: number } | null = null;
  function encher() { const r = vivas.get('reservatorio')!.m, g = r.geometry.clone(); g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z).scale(0.9, 0.93, 0.95).translate(c.x, c.y, c.z); const { mat } = material(COR.frio, 'plastico'); (mat.userData.secao as THREE.Color).set(0x5fa3f0); const m = new THREE.Mesh(g, mat); grupos.get('radiador')!.add(m); m.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(m); comCorte(mat, true); cortar(mat, [nivelP]); guarda = { m, mat, y0: b.min.y, y1: b.max.y }; }
  interface Fila { curva: THREE.CatmullRomCurve3; L: number; quem: 'motor' | 'radiador' | 'derivacao' | 'sobra'; trecho: Trecho | null; onde: 'circuito' | 'camara' | 'rotor' | 'nucleo' | 'sobra'; q: (u: number) => number; tam: number; passo: number; raio: number; vel: number; f: number }
  const filas: Fila[] = [], fila = (c: THREE.CatmullRomCurve3, x: Omit<Fila, 'curva' | 'L' | 'f'>) => filas.push({ curva: c, L: c.getLength() * 1000, f: 0, ...x });
  for (const [t, q] of CIRCUITO) fila(curvas[t], { quem: TRECHOS[t].quem, trecho: t, onde: 'circuito', q, tam: 9, passo: 62, raio: TRECHOS[t].raio, vel: 55 });
  fila(cSobra, { quem: 'sobra', trecho: null, onde: 'sobra', q: () => 1, tam: 5, passo: 44, raio: 2.8, vel: 45 });
  for (const e of ESPIRAIS) fila(curva(e), { quem: 'motor', trecho: 'rotor', onde: 'rotor', q: () => 0, tam: 2.6, passo: 19, raio: 1, vel: 26 });
  for (const c of NA_CAMARA) fila(curva(c.pts), { quem: c.quem, trecho: null, onde: 'camara', q: () => 1, tam: 2.7, passo: 17, raio: 14, vel: 15 });
  for (const z of [82, 44, 0, -44, -82]) fila(curva([128, 0, -128].map((y) => naMoto('radiador', [-15, y, z]))), { quem: 'radiador', trecho: 'radiador', onde: 'nucleo', q: (u) => 1 - u, tam: 7.5, passo: 64, raio: 0, vel: 55 });
  const fAgua = fita(cena, 0.3), fDentro = fita(cena, 1), fNucleo = fita(cena, 0), fAr = fita(cena, 0.22), fGiro = fita(cena, 0.15), fPas = fita(grupos.get('radiador')!, 0.15), fCera = fita(grupos.get('termostato')!, 1), fMola = fita(grupos.get('termostato')!, 1), VERM = luz('255,95,70'), AZUL = luz('70,150,255'), halo = brilho(AZUL, 0.05); cena.add(halo);

  // ---------- A cera, na face do corte: a câmara desce com a válvula, e a coluna cresce até a ponta do pino, que não sai do lugar ----------
  const gCera = new THREE.Group(), chapa = (w: number, z0: number, z1: number, y: number, cor: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide, transparent: true })); m.scale.set(w / 1000, 1, (z1 - z0) / 1000); m.position.set(0, y / 1000, (z0 + z1) / 2000); gCera.add(m); return m; }; grupos.get('termostato')!.add(gCera); gCera.visible = false;
  const borda = [chapa(2 * CERA.raio + 0.7, CERA.baixo - 0.35, CERA.alto + 0.35, -0.06, 0x3a3226), chapa(1, 0, 1, -0.06, 0x3a3226)], massa = [chapa(2 * CERA.raio, CERA.baixo, CERA.alto, -0.1, COR.ceraFria), chapa(1, 0, 1, -0.1, COR.ceraFria)], quenteC = new THREE.Color(COR.cera), friaC = new THREE.Color(COR.ceraFria), calor = brilho(luz('255,176,40'), 0.03); calor.position.set(0, -0.002, (CERA.baixo + CERA.alto) / 2000); gCera.add(calor); let opCera = 0;
  function pintarCera(T: number, sim: boolean, passo: (de: number, ate: number, s: number) => number) {
    opCera = passo(opCera, +sim, 0.4); gCera.visible = opCera > 0.02; if (!gCera.visible) return; const c = curso(T), k = cera(T), alt = colunaDeCera(T), z0 = CERA.fundo; gCera.position.z = -c / 1000;
    for (const [m, w, e] of [[borda[1], CERA.furo * 2, 0], [massa[1], CERA.furo * 2 - 0.4, 0]] as const) { m.scale.set(w / 1000, 1, (alt + e) / 1000); m.position.z = (z0 + alt / 2) / 1000; } for (const m of [...borda, ...massa]) (m.material as THREE.MeshBasicMaterial).opacity = opCera; for (const m of massa) (m.material as THREE.MeshBasicMaterial).color.lerpColors(friaC, quenteC, k); calor.visible = k > 0.03; calor.material.opacity = 0.75 * k * opCera; calor.scale.setScalar(0.03 + 0.006 * (c / 6));
  }

  // ---------- Quanto de cada peça se vê ----------
  let q!: QuadroA, ex = 0, kTermo = 0, kBomba = 0, visAgua = 0, visMotor = 0, giroPas = 0, vPas = 0, faseAr = 0, sopro = 0; const planoT = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), planoB = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const mexido = () => Object.keys(q.mover).length > 0;
  function opacidade(v: Viva): number {
    const { nome, arquivo } = v, reserva = DA_RESERVA.test(nome) || nome === 'mangueira_ladrao'; if (ex > 0.004 || q.abre > 0) return arquivo === 'motor' || v.m === fioSensor ? 0 : 1;
    if (arquivo === 'motor') return ['tudo', 'radiador'].includes(q.olhar) && !q.perto && !q.estrada ? CASCA[nome] : 0; if (arquivo === 'solta') return ['tudo', 'circuito'].includes(q.olhar) ? 1 : 0; const vidro = q.liquido && !mexido() && VIDRO.has(nome), T = arquivo === 'termostato';
    switch (q.olhar) {
      case 'termostato': return !T || FORA_CORTE.test(nome) ? 0 : 1;
      case 'bomba': return arquivo === 'bomba' ? nome === 'tampa_bomba' || nome === 'parafuso_dreno' ? 0 : 1 : nome === 'tubo_t' ? 0.3 : 0;
      case 'circuito': if (reserva || ['moldura', 'pas', 'motor_ventoinha'].includes(nome)) return 0; break;
      case 'radiador': if (reserva || (q.estrada && /derivacao|trecho_cabecote/.test(nome))) return 0; if (q.perto && arquivo !== 'radiador' && arquivo !== 'mangueiras') return 0; break;
      case 'tampa': return arquivo !== 'radiador' || ['moldura', 'pas', 'motor_ventoinha'].includes(nome) ? 0 : vidro ? 0.34 : 1;
      default: if (reserva && q.passeio) return 0; if (reserva && q.liquido && !mexido()) return nome === 'reservatorio' ? 0.14 : 0.3;
    }
    return vidro ? (nome === 'trecho_cabecote' ? 0.2 : 0.3) : 1;
  }
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.75; };
  const c0 = new THREE.Vector3(), aux = new THREE.Vector3(), olho = new THREE.Vector3(), inv = new THREE.Quaternion(), zero = new THREE.Vector3(), um = new THREE.Quaternion(), cq = new THREE.Color(), cr = new THREE.Color(), cm = new THREE.Color(), cor = new THREE.Color(), cz = new THREE.Color(COR.parado), andaM = new Map<string, THREE.Vector3>();

  // ---------- Quadro ----------
  function pintar(novo: QuadroA) {
    q = novo; const { dt, quente, T } = q, passo = (de: number, ate: number, s: number) => (quente ? ate : de + Math.sign(ate - de) * Math.min(Math.abs(ate - de), dt / s)); ex = passo(ex, q.abre, q.abre > ex ? 7 : 3); porMola(T);
    kTermo = passo(kTermo, +(q.corte === 'termostato'), 1.1); kBomba = passo(kBomba, +(q.corte === 'bomba'), 1.1); planoT.constant = -QUADROS.termostato.o[1] / 1000 + 0.045 * (1 - suave(kTermo)); planoB.constant = 0.1262 + 0.034 * (1 - suave(kBomba)); vPas += ((q.ligada ? (q.estrada ? PAS_DEVAGAR : 5) : 0) - vPas) * Math.min(1, dt * 2.5); if (q.anda) giroPas -= vPas * dt;
    const a = parteRadiador(T); corT(T, cq); corFria(T, cr); cm.copy(cq).lerp(cr, a); const vivaR = a > 0.02 ? 1 : 0, vivaD = 1 - a > 0.02 ? 1 : 0;
    for (const v of vivas.values()) {
      const quer = opacidade(v); v.op = quente ? quer : quer > v.op ? Math.min(quer, esmaecer(v.op, true, dt)) : Math.max(quer, esmaecer(v.op, false, dt)); v.m.visible = v.op > 0.02; if (!v.m.visible) continue; const { nome, me, arquivo } = v, mat = me.mat;
      opaco(mat, v.op); v.giz = passo(v.giz, +(v.op < 0.75 && (VIDRO.has(nome) || arquivo === 'motor')), 0.4); me.vidro.value = v.giz; v.m.castShadow = v.op > 0.6; v.m.renderOrder = v.op < 0.999 ? 5 : 0; mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      const pl = arquivo === 'termostato' && kTermo > 0.004 && nome !== 'mola' ? planoT : /^parafuso_bomba/.test(nome) && kBomba > 0.004 ? planoB : null; cortar(mat, pl ? [pl] : null); comCorte(mat, !!pl);
      if (arquivo === 'motor') { const p = poseValv(nome, { f: q.giro / RAD }); v.m.quaternion.setFromAxisAngle(Zc, p.a); c0.set(...p.centro).divideScalar(1000); v.m.position.copy(c0).sub(aux.copy(c0).applyQuaternion(v.m.quaternion)).add(aux.set(...p.o).divideScalar(1000)); continue; }
      const md = v.id in q.mover && nome !== 'bico_derivacao' ? q.mover[v.id] : null; let ag = andaM.get(v.id); if (!ag) andaM.set(v.id, (ag = new THREE.Vector3())); if (vivaPrimeira(v)) ag.lerp(md ? aux.set(...md).divideScalar(1000) : zero, quente ? 1 : Math.min(1, dt * 6));
      if (arquivo === 'solta') { const m = v.m; m.userData.p0 ??= m.position.clone(); m.position.copy(m.userData.p0 as THREE.Vector3).add(aux.set(...sensorSai(ex))); continue; }
      const d = deslocar(nome, T, 0), s = ex > 0 ? separar(nome, ex) : null; v.m.position.set(d[0] + (s?.[0] ?? 0), d[1] + (s?.[1] ?? 0), d[2] + (s?.[2] ?? 0)).divideScalar(1000); const anda = PARTES[nome].anda;
      if (anda === 'rotor') v.m.rotation.z = q.giro; if (anda === 'pas') { v.m.rotation.x = giroPas; const R = CENTRO_PAS[1] / 1000; v.m.position.y += R * (1 - Math.cos(giroPas)); v.m.position.z -= R * Math.sin(giroPas); }
      if (nome !== 'bico_derivacao' && ag.lengthSq() > 1e-10) v.m.position.add(aux.copy(ag).applyQuaternion(inv.copy(grupos.get(arquivo as Arquivo)!.quaternion).invert()));
    }
    if (sombraTampa) { const op = 0.14 * suave(kBomba) * +(ex < 0.01); sombraTampa.visible = op > 0.01; (sombraTampa.material as THREE.Material).opacity = op; }
    opRoda = passo(opRoda, q.andando === null ? 0 : 1, 0.8); roda.visible = opRoda > 0.02; if (roda.visible) { for (const m of rodaMats) opaco(m, 0.62 * opRoda); girarEmYMoto(roda, RODA, q.giroRoda, zero, um); }
    chao.por(q.estrada ? opRoda : 0, -q.giroRoda * RAIO_RODA); sinal.por(LUGAR_SINAL, FAIXA, camera.position, q.sinal, passo, q.falta * RAIO_RODA); if (marcaPa) { marcaPa.visible = opRoda > 0.02; (marcaPa.material as THREE.Material).opacity = opRoda; }
    liquido(dt, passo, a, vivaR, vivaD); pintarCera(T, q.olhar === 'termostato' && kTermo > 0.95, passo); camera.getWorldDirection(olho); setas(dt, a);
  }
  const vivaPrimeira = (() => { const feita = new Map<string, string>(); return (v: Viva) => { const k = feita.get(v.id); if (k === undefined) feita.set(v.id, v.nome); return feita.get(v.id) === v.nome; }; })();
  const ate = (t: Trecho) => { if (!q.volta) return 1e6; const s = chegouEm(q.volta, t, q.frente); return s === null ? 1e6 : q.frente >= 1 ? 1e6 : s; }, frenteViva = () => (q.volta && q.frente > 0 && q.frente < 1 ? 1 : 0);
  /** A cor e o clarão de cada trecho. O parado é cinza; o que o clarão ainda não alcançou é pálido. */
  function liquido(dt: number, passo: (de: number, ate: number, s: number) => number, a: number, vivaR: number, vivaD: number) {
    const junto = ex < 0.01 && q.abre === 0 && !mexido(), o = q.olhar; visAgua = passo(visAgua, +(junto && q.liquido), 0.35); visMotor = passo(visMotor, +(['tudo', 'circuito', 'bomba'].includes(o) || (o === 'radiador' && !q.perto)), 0.5);
    const circ = +(o === 'tudo' || o === 'circuito' || o === 'radiador') * visAgua, f = frenteViva(), por = (n: string, qt: THREE.Color, fr: THREE.Color, vivo: number, t: Trecho | null, op: number) => T_[n]?.por({ quente: qt, frio: fr, vivo: vivo * q.aceso + (1 - q.aceso) * vivo * 0.0 + 0, ate: t ? ate(t) : 1e6, frente: f, op });
    const apaga = q.aceso; void apaga;
    por('motor', cq, cm, 1, 'motor', visAgua * visMotor * (o === 'bomba' ? 0.85 : 0.96)); por('volta', cm, cm, 1, 'volta', visAgua * visMotor * 0.96); por('quente', cq, cq, vivaR, 'quente', circ); por('fria', cr, cr, vivaR, 'fria', circ); por('derivacao', cq, cq, vivaD, 'derivacao', o === 'radiador' && (q.perto || q.estrada) ? 0 : circ);
    const rad = +(o !== 'bomba' && o !== 'termostato') * visAgua; for (const n of AGUAS) por(n, cq, cr, vivaR, 'radiador', rad); por('sobra', cq, cq, q.sobra ? 1 : 0, null, +(o === 'tampa') * visAgua);
    if (guarda) { const op = visAgua * (o === 'tampa' ? 1 : 0); guarda.m.visible = op > 0.02; opaco(guarda.mat, op); nivelP.constant = guarda.y0 + (guarda.y1 - guarda.y0) * (0.3 + 0.34 * q.nivel); }
    // Dentro da peça cortada, a parede molhada mostra o líquido.
    const molha = (n: string, c: THREE.Color, k: number, r = 0) => { const v = vivas.get(n); if (!v) return; v.me.molha.value.copy(c); v.me.molhado.value = k * visAgua; v.me.raio.value = r; };
    molha('trecho_cabecote', cq, 0.72); { const v = vivas.get('trecho_cabecote'); if (v) { v.me.molhaB.value.copy(vivaD ? cq : cz); v.me.abaixo.value = -0.0455; } } molha('tampa_termostato', vivaR ? cq : cz, 0.72); molha('bico_derivacao', vivaD ? cq : cz, 0.72); const s = ate('rotor'), L = COMPRIMENTO.rotor, r = s >= L ? 1 : s <= 0 ? 0.0001 : (s < 48 ? (23 * s) / 48 : 23 + (62 * (s - 48)) / (L - 48)) / 1000; molha('carcaca_bomba', cm, o === 'bomba' ? 0.8 : 0, r);
    // O clarão, na frente da volta.
    halo.visible = false; if (f && circ + +(o === 'bomba') > 0.5 && q.volta) { let x = q.frente * comprimentoDa(q.volta); for (const t of ['volta', 'rotor', 'motor', 'camara', 'quente', 'radiador', 'fria', 'derivacao'] as Trecho[]) { const y = chegouEm(q.volta, t, q.frente); if (y === null || y < 0 || y > COMPRIMENTO[t] || !curvas[t]) continue; x = y / COMPRIMENTO[t]; halo.position.copy(curvas[t].getPointAt(Math.min(1, x))); halo.visible = true; const mapa = corT(q.T, cor).r > 0.5 && (t === 'quente' || (t === 'motor' && x > 0.5)) ? VERM : AZUL; if (halo.material.map !== mapa) { halo.material.map = mapa; halo.material.needsUpdate = true; } halo.material.opacity = 0.9 * visAgua; halo.scale.setScalar(o === 'bomba' ? 0.035 : 0.085); break; } }
  }
  /** Uma ponta chata, virada para quem olha, com borda. Com `haste`, vira uma flecha curta. */
  const l = new THREE.Vector3(), p1 = new THREE.Vector3(); function ponta(f: Fita, p: THREE.Vector3, d: THREE.Vector3, w: number, cor: THREE.ColorRepresentation, borda: THREE.ColorRepresentation, haste = 0, grossa = 1) {
    l.crossVectors(d, olho); if (l.length() < 0.12) return; l.normalize(); const at = (s: number, k: number) => p1.copy(p).addScaledVector(d, s).addScaledVector(l, k).clone();
    for (const [e, c] of [[w * 0.26 * grossa, borda], [0, cor]] as const) { f.pinta(c); if (haste) { const h = w * 0.36 + e, a = -haste - e; f.tri(at(a, h), at(a, -h), at(0, h)); f.tri(at(0, h), at(a, -h), at(0, -h)); f.tri(at(-w * 0.5 - e, w + e * 1.5), at(-w * 0.5 - e, -w - e * 1.5), at(w * 1.2 + e * 1.9, 0)); } else { f.tri(at(-w - e, w + e * 1.4), at(-w * 0.62 - e, 0), at(w * 1.15 + e * 1.8, 0)); f.tri(at(-w * 0.62 - e, 0), at(-w - e, -w - e * 1.4), at(w * 1.15 + e * 1.8, 0)); } }
  }
  /** Um risco de vento: fino, comprido, que afina na cauda. `u` é a frente dele no caminho `em` (0 a 1). */
  const VENTO: [number, number][] = [[74, 92], [52, 22], [6, 74], [-36, 20], [-78, 84], [-100, -10], [56, -52], [-6, -86], [-72, -74]];
  function risco(f: Fita, em: (u: number) => THREE.Vector3, u: number) {
    const N = 7, some = Math.min(1, 7 * Math.min(u, 1 - u)), p: THREE.Vector3[] = []; for (let i = 0; i <= N; i++) p.push(em(Math.max(0, u - 0.26 * (1 - i / N)))); const d = p[N].clone().sub(p[0]); if (d.length() < 20 || some < 0.1) return; l.crossVectors(d.normalize(), olho).normalize(); const lado = p.map(() => l.clone());
    for (const [e, c] of [[1.3, COR.bordaAr], [0, COR.ar]] as const) { f.pinta(c); f.tira(p, lado, (i) => (0.5 + 3 * (i / N) + e) * some); }
  }
  /** Dentro do termostato, a ponta some fora dos tubos e na folga entre a válvula e o anel, que é o que se quer ver. */
  const noTermo = new THREE.Vector3(); function foraDaVista(f: Fila, u: number) { if (u < 0.07 || u > 0.86) return true; grupos.get('termostato')!.worldToLocal(f.curva.getPointAt(u, noTermo)).multiplyScalar(1000); return f.quem === 'radiador' && ((noTermo.z > -14 && noTermo.z < 23) || noTermo.z > 32); }
  function setas(dt: number, a: number) {
    const { quente, olhar: o } = q, junto = ex < 0.01 && q.abre === 0 && !mexido() && q.liquido, pontas = junto && !q.estrada, claro = new THREE.Color(COR.claro);
    fAgua.comeca(); fDentro.comeca(); fNucleo.comeca(); for (const f of filas) {
      const parte = f.quem === 'motor' ? 1 : f.quem === 'radiador' ? a : f.quem === 'derivacao' ? 1 - a : Math.abs(q.sobra), dir = f.quem === 'sobra' && q.sobra < 0 ? -1 : 1; if (q.anda) f.f = (((f.f + (dir * dt * f.vel * Math.max(0.35, parte)) / f.L) % 1) + 1) % 1; if (!pontas || parte <= 0.02) continue;
      const dentro = f.onde === 'camara' || f.onde === 'rotor', mostra = f.onde === 'circuito' ? o === 'tudo' || o === 'circuito' || (o === 'radiador' && (!q.perto || f.quem === 'radiador')) || (o === 'bomba' && f.trecho === 'volta') || (o === 'bomba' && f.trecho === 'motor') : f.onde === 'rotor' ? o === 'bomba' && kBomba > 0.9 : f.onde === 'camara' ? o === 'termostato' && kTermo > 0.9 : f.onde === 'nucleo' ? o === 'radiador' || o === 'tudo' || o === 'circuito' : o === 'tampa'; if (!mostra) continue;
      const ate_ = f.trecho ? ate(f.trecho) : 1e6, n = Math.max(1, Math.round(f.L / f.passo)), k = (o === 'bomba' && f.onde === 'circuito' ? 0.62 : 1) * (0.62 + 0.38 * Math.sqrt(parte)) * q.aceso; if (k < 0.1) continue;
      for (let i = 0; i < n; i++) { const u = (f.f + i / n) % 1, s = u * (f.trecho ? COMPRIMENTO[f.trecho] : f.L); if (s > ate_ - 14 || (f.onde === 'camara' && foraDaVista(f, u)) || (o === 'bomba' && f.trecho === 'motor' && u > 0.2)) continue; const some = Math.min(1, 8 * Math.min(u, 1 - u) + 0.3), p = f.curva.getPointAt(u).multiplyScalar(1000).addScaledVector(olho, -f.raio - 4), d = f.curva.getTangentAt(u).multiplyScalar(dir); cor.copy(f.trecho === 'motor' ? cm : f.trecho === 'volta' || f.trecho === 'rotor' ? cm : f.quem === 'radiador' ? cr : cq).lerp(cq, f.q(u)).multiplyScalar(0.8); ponta(dentro ? fDentro : f.onde === 'nucleo' ? fNucleo : fAgua, p, d, f.tam * k * some, cor, claro); }
    }
    const sim = pontas && visAgua > 0.5; fAgua.mostra(sim, dt, quente); fDentro.mostra(sim, dt, quente); fNucleo.mostra(sim, dt, quente);
    // O ar: entra pela frente do radiador e sai atrás. Com a moto andando é o vento: riscos finos e compridos, que chegam de longe em linha reta. Com ela parada, nasce na ventoinha, que o puxa: flechas largas, de outra cor, que crescem dali para os dois lados e afunilam nas pás.
    if (q.anda) { faseAr = (faseAr + dt * (q.andando ? 0.42 : 0.3)) % 1; sopro = q.ar ? Math.min(1, sopro + dt / 1.6) : 0; } const ar = q.ar && junto, puxa = q.estrada && !q.andando;
    if (ar) {
      fAr.comeca(); const [de, ateX] = q.andando ? [330, -170] : [150, puxa ? -210 : -130], emX = ([y, z]: number[], u: number) => { const x = de + (ateX - de) * u, fecha = puxa ? 1 - 0.42 * suave(Math.min(1, Math.max(0, (de - x) / (de - PAS_X)))) : 1; return { x, p: naTela(naMoto('radiador', [x, CENTRO_PAS[1] + (y - CENTRO_PAS[1]) * fecha, z * fecha])) }; };
      if (q.andando) VENTO.forEach((l, i) => { for (const j of [0, 0.5]) risco(fAr, (u) => emX(l, u).p, (faseAr + ((i * 0.37) % 0.5) + j) % 1); });
      else (puxa ? [[6, 90], [-120, 50], [-120, -58], [6, -90]] : [[60, 52], [-14, 62], [-92, 52], [60, -54], [-14, -62], [-92, -54]]).forEach((l, i) => { for (const j of [0, 0.5]) { const u = (faseAr + (i % 3) * 0.17 + j) % 1, a = emX(l, u), b = emX(l, u + 0.02), some = Math.min(1, 6 * Math.min(u, 1 - u) + 0.15); if (puxa && Math.abs(a.x - PAS_X) > 200 * sopro) continue; ponta(fAr, a.p, b.p.sub(a.p).normalize(), (puxa ? 13 : 10) * some, COR.puxado, COR.bordaPuxado, (puxa ? 48 : 40) * some, 0.55); } });
    } fAr.mostra(ar, dt, quente);
    const sB = q.sentido && junto && o === 'bomba' && kBomba > 0.9; if (sB) { fGiro.comeca(); porArco(fGiro, [QUADROS.bomba.o[2], -QUADROS.bomba.o[0]], 144, 47, 0.75, 1.15, COR.sentido, COR.claro, { meia: 1.7 }); } fGiro.mostra(sB, dt, quente);
    const sP = q.sentido && junto && o === 'radiador' && q.ligada; if (sP) { fPas.comeca(); for (const [m, c] of [[7.6, COR.claro], [5.4, COR.sentido]] as const) porArco(fPas, [CENTRO_PAS[1], 0], -52, 107, ARCO_PAS, -2.5, c, c, { meia: m }); } fPas.mostra(sP, dt, quente);
    // Quem empurra: a cera, para baixo, levando a cápsula; a mola, para cima, levando a válvula de volta ao anel.
    const vista = aux.copy(olho).applyQuaternion(inv.copy(grupos.get('termostato')!.quaternion).invert()).clone(), c = curso(q.T), eC = q.empurra && kTermo > 0.95 && cera(q.T) > 0.9; if (eC) for (const x of [0]) porForca(fCera, arredonda([[x, -9, -20 - c], [x, -9, -30 - c], [x, -9, -39 - c]]), 60, vista, [], COR.cera, 1.5, COR.bordaCera); fCera.mostra(eC, dt, quente);
    const eM = q.segura && kTermo > 0.95 && c < 5.9; if (eM) porForca(fMola, arredonda([[11.5, -14, -22], [11.5, -14, -14], [11.5, -14, -5 - c]]), 60, vista, [], COR.mola, 1.2, COR.bordaMola); fMola.mostra(eM, dt, quente);
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects([...vivas.values()].filter((v) => v.m.visible && v.op > 0.12).map((v) => v.m), false).filter((h) => { const pl = (h.object.userData.viva as Viva).me.mat.clippingPlanes; return !pl?.length || pl.some((p) => p.distanceToPoint(h.point) >= 0); });
    const b = a.find((h) => (h.object.userData.viva as Viva).arquivo !== 'motor') ?? a[0]; return b ? { id: (b.object.userData.viva as Viva).id, ponto: b.point } : null;
  }
  const spans = new Map<NomeA, HTMLElement>(); function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(idDe(x.parte))); spans.set(x, d); } }
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    if (ex > 0.004 && ex < 0.97) return []; const lista = ex >= 0.97 ? 'aberta' : q.lista, out: Chamada[] = [];
    for (const n of NOMES) {
      if (!lista || !n.l.includes(lista) || (n.largo && estreita)) continue; const d = spans.get(n)!, s = n.s?.(q) ?? ''; if ((d.dataset.estado ?? '') !== s) { d.dataset.estado = s; d.innerHTML = s ? `${n.t}<i class="ar-estado">: ${s}</i>` : n.t; } d.classList.toggle('sel', !!q.selecionada && idDe(n.parte) === q.selecionada);
      if (n.parte === 'roda') { out.push(...projeta(d, noMundo([RODA[0] * 1000 - 120, -40, RODA[2] * 1000 + 250]))); continue; } if (n.parte === 'sensor') { out.push(...projeta(d, noMundo(n.em))); continue; } const v = vivas.get(n.parte); if (!v || v.op < 0.1) continue; let em = n.em;
      if (v.arquivo === 'motor') { out.push(...projeta(d, gMotor.localToWorld(V(em).divideScalar(1000)))); continue; } if (n.parte === 'mola') em = [11.5, 0, (-3.1 - curso(q.T) - 23.3) / 2]; else { const k = deslocar(n.parte, q.T, 0), sp = ex > 0 ? separar(n.parte, ex) : [0, 0, 0]; em = em.map((x, i) => x + k[i] + sp[i]) as P3; }
      const p = v.m.parent!.localToWorld(V(em).divideScalar(1000)), ag = andaM.get(v.id); if (ag) p.add(ag); out.push(...projeta(d, p));
    }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, pronta: () => faltam === 0, cortada: () => Math.max(kTermo, kBomba), aberta: () => ex };
}
