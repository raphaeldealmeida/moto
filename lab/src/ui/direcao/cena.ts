// A cena da direção: o que gira em volta do eixo inclinado, o que fica parado no quadro, o corte, a folga da porca e o trail no chão.
// O lugar e o movimento de cada peça vêm de ../../pecas/direcao-viva.ts, e o esterço, de ./conta.ts; aqui só se desenha. Milímetros do arquivo: X para a frente, Y para a esquerda, Z no eixo.
import * as THREE from 'three';
import { GLTFLoader } from '../leitor-glb';
import { valor } from '../../parametros';
import { refDirecao } from '../../pecas/direcao';
import { ABRE, lugarDirecao, naPilha, PARTES_DIR, separarDir, SO_EMBAIXO, SOBE, TOMBA, Z_BAIXO, Z_CIMA, type ArquivoDir, type P3 } from '../../pecas/direcao-viva';
import { geometriaFreioD, referencias, type V3 } from '../../pecas/freio-d';
import { esmaecer } from '../deslize';
import { clarao, comCorte, material, type Estudio, type MaterialDeEstudio } from '../estudio';
import { RODA } from '../freiod/roda';
import { cortar, type Chamada } from '../mecanismo';
import { repartirMoto, type Fantasma } from '../moto-fantasma';
import { tracejado } from '../suspt/tracos';
import { malha, v3 } from '../tres';
import { D_MAX, mm, type EstadoDir, type Folga } from './conta';
import { ERGUE } from './definicao';

const REALCE = new THREE.Color(0x4a2c10), APAGA = new THREE.Color(0), AZUL = new THREE.Color(0x4f8fd0), VERMELHO = new THREE.Color(0xe0301e), LARANJA = 0xe07b22, EIXO = 0x2f7fd0, TOQUE = 0xd6281e;
const COMO: Record<string, string> = { caixa: 'Tubo do quadro', retentor: 'Anel de borracha', pista_mesa: 'Pista de baixo, que gira', pista_quadro_baixo: 'Pista de baixo, presa ao quadro', pista_porca: 'Pista de cima, que gira', pista_quadro_cima: 'Pista de cima, presa ao quadro', gaiola_baixo: 'Gaiola das esferas de baixo', gaiola_cima: 'Gaiola das esferas de cima', esferas_baixo: 'Esferas de baixo', esferas_cima: 'Esferas de cima', mesa_inferior_usinada: 'Face usinada', mesa_superior_usinada: 'Face usinada' };
/** Vizinhas no corte: o lado do risco da seção não se repete. */
const RISCO = new Set(['coluna', 'pista_quadro_baixo', 'pista_quadro_cima', 'porca', 'mesa_inferior', 'esferas_baixo', 'esferas_cima']);
/** O que aparece na vista dos batentes, por baixo. */
const NO_BATENTE = /^(caixa|mesa_inferior|retentor|pista_mesa|coluna|allen)/;

// ---------- Nomes: a linha toca a peça onde ela está agora ----------
export type ListaDir = 'longe' | 'frente' | 'garfo' | 'pecas' | 'corte' | 'cima' | 'baixo' | 'separada' | 'batente' | 'chao' | 'sem' | '';
/** `parte`: com quem o nome anda; `tubos` e `roda` andam com o guidão. */
export interface NomeDir { t: string; parte: string; em: P3; l: ListaDir[]; /** só com espaço de sobra. */ largo?: true; /** só com a porca assim. */ so?: Folga }
/** Ponta da viga esquerda do quadro: de longe, o tubo fica escondido atrás do garfo. */
const VIGA: P3 = [-50, 46, 88];
/** Onde a coluna encosta no tubo quando só o rolamento de cima a segura. */
const RASPA: P3 = [18.8, 0, 9];
export const NOMES: NomeDir[] = [
  { t: 'Guidão', parte: 'barra_e', em: [25, 198, 332], l: ['longe', 'frente', 'garfo'] }, { t: 'Mesa de cima', parte: 'mesa_superior', em: [55, 62, 192], l: ['longe', 'frente', 'garfo'], largo: true }, { t: 'Mesa de cima', parte: 'mesa_superior', em: [55, 62, 192], l: ['pecas'] }, { t: 'Tubo do quadro (parado)', parte: 'caixa', em: [14, 24, 90], l: ['pecas'] }, { t: 'Quadro (parado)', parte: 'caixa', em: VIGA, l: ['longe', 'garfo'] }, { t: 'Quadro (parado)', parte: 'caixa', em: [21, 21, 78], l: ['frente'] }, { t: 'Mesa de baixo', parte: 'mesa_inferior', em: [60, 48, -20], l: ['longe', 'frente', 'garfo'], largo: true }, { t: 'Mesa de baixo', parte: 'mesa_inferior', em: [60, 48, -20], l: ['pecas'] },
  { t: 'Garfo', parte: 'tubos', em: [55, 116, -170], l: ['longe', 'frente', 'garfo'] }, { t: 'Roda', parte: 'roda', em: [250, 40, -560], l: ['longe', 'frente', 'garfo'] },
  { t: 'Porca de ajuste', parte: 'porca', em: [11, 22, 169], l: ['pecas'] }, { t: 'Capa', parte: 'capa', em: [12, 25, 158], l: ['pecas'], largo: true },
  { t: 'Rolamento de cima', parte: 'pista_quadro_cima', em: [21.3, 0, 152], l: ['corte'] }, { t: 'Rolamento de baixo', parte: 'pista_quadro_baixo', em: [23.5, 0, 4.5], l: ['corte'] }, { t: 'Coluna (gira)', parte: 'coluna', em: [0, 0, 96], l: ['corte'] }, { t: 'Tubo do quadro (parado)', parte: 'caixa', em: [-25, 0, 70], l: ['corte'] }, { t: 'Mesa de cima', parte: 'mesa_superior', em: [-19, 0, 186], l: ['corte', 'cima'], largo: true }, { t: 'Mesa de baixo', parte: 'mesa_inferior', em: [-20, 0, -22], l: ['corte', 'baixo'], largo: true }, { t: 'Porca de ajuste', parte: 'porca', em: [20, 0, 169.5], l: ['corte', 'cima'] },
  { t: 'Esferas', parte: 'caixa', em: [19.5, 0, 155.1], l: ['cima'] }, { t: 'a pista se afastou, balança e bate aqui', parte: 'caixa', em: [-18.5, 0, 157.6], l: ['cima'], so: 'frouxa' }, { t: 'esferas espremidas entre as pistas', parte: 'caixa', em: [-19.5, 0, 155.1], l: ['cima'], so: 'apertada' }, { t: 'Pista que gira', parte: 'pista_porca', em: [18, 0, 160.5], l: ['cima'] }, { t: 'Pista presa ao quadro', parte: 'pista_quadro_cima', em: [22, 0, 150.6], l: ['cima'], largo: true }, { t: 'Capa', parte: 'capa', em: [-27.4, 0, 158], l: ['cima'], largo: true }, { t: 'Coluna', parte: 'coluna', em: [-6, 0, 138], l: ['cima'], largo: true }, { t: 'Parafuso de cima', parte: 'parafuso', em: [0, 0, 190], l: ['cima'], largo: true },
  { t: 'Esferas', parte: 'caixa', em: [21.5, 0, 1.1], l: ['baixo'] }, { t: 'Pista que gira', parte: 'pista_mesa', em: [19, 0, -4], l: ['baixo'] }, { t: 'Pista presa ao quadro', parte: 'pista_quadro_baixo', em: [24, 0, 5.5], l: ['baixo'] }, { t: 'Coluna', parte: 'coluna', em: [-5, 0, 22], l: ['baixo'] }, { t: 'Tubo do quadro', parte: 'caixa', em: [25.5, 0, 26], l: ['baixo'], largo: true }, { t: 'Anel de borracha', parte: 'retentor', em: [-27, 0, -4.5], l: ['baixo'], largo: true },
  { t: 'Parafuso de cima', parte: 'parafuso', em: [6, 14, 205], l: ['separada'], largo: true }, { t: 'Mesa de cima', parte: 'mesa_superior', em: [50, 62, 190], l: ['separada'], largo: true }, { t: 'Porca de ajuste', parte: 'porca', em: [11, 22, 169], l: ['separada'] }, { t: 'Capa', parte: 'capa', em: [12, 25, 158], l: ['separada'], largo: true }, { t: 'Pista que gira', parte: 'pista_porca', em: [10, 20, 160], l: ['separada'], largo: true }, { t: 'Esferas, na gaiola', parte: 'gaiola_cima', em: [9, 18, 155], l: ['separada'] }, { t: 'Pista presa ao tubo', parte: 'pista_quadro_cima', em: [10, 21, 152.5], l: ['separada'], largo: true },
  { t: 'Tubo do quadro', parte: 'caixa', em: [14, 24, 80], l: ['separada'] }, { t: 'Pista presa ao tubo', parte: 'pista_quadro_baixo', em: [11, 22, 3.5], l: ['separada'], largo: true }, { t: 'Esferas, na gaiola', parte: 'gaiola_baixo', em: [10, 20, 1], l: ['separada'], largo: true }, { t: 'Pista que gira', parte: 'pista_mesa', em: [11, 22, -5], l: ['separada'], largo: true }, { t: 'Anel de borracha', parte: 'retentor', em: [12, 25, -4.5], l: ['separada'], largo: true }, { t: 'Mesa de baixo, com a coluna', parte: 'mesa_inferior', em: [60, 48, -20], l: ['separada'], largo: true },
  { t: 'Ressalto da mesa', parte: 'mesa_inferior', em: [-25, 33, -12], l: ['batente'] }, { t: 'Ressalto da mesa', parte: 'mesa_inferior', em: [-25, -33, -12], l: ['batente'] }, { t: 'Dente do quadro (parado)', parte: 'caixa', em: [-37, 0, -21], l: ['batente'] }, { t: 'Mesa de baixo', parte: 'mesa_inferior', em: [61, 23, -30], l: ['batente'] },
  { t: 'Rolamento de cima', parte: 'pista_quadro_cima', em: [21.3, 0, 152], l: ['sem'] }, { t: 'Coluna (gira)', parte: 'coluna', em: [0, 0, 96], l: ['sem'] }, { t: 'sem o rolamento de baixo', parte: 'caixa', em: [25.5, 0, 3.5], l: ['sem'] }, { t: 'Tubo do quadro (parado)', parte: 'caixa', em: [-25, 0, 70], l: ['sem'] }, { t: 'a coluna tomba e raspa no tubo', parte: 'caixa', em: RASPA, l: ['sem'] },
];
const TRAIL = ['a linha da coluna chega ao chão aqui', 'o pneu toca o chão aqui', 'trail'] as const;

export interface QuadroDir {
  dt: number; quente: boolean; e: EstadoDir; folga: Folga; /** a coluna inclinada (rad), no teste da folga ou sem o rolamento de baixo. */ balanca: number; /** sem o rolamento de baixo, para se ver o que ele faz. */ semBaixo: boolean; /** a roda no ar: quanto (0 a 1). */ ergue: boolean;
  /** só as mesas, a coluna e o tubo; `batente`: só o que se vê por baixo. */ perto: '' | 'pecas' | 'sem' | 'batente'; corte: boolean; abre: number; gira: boolean; trail: boolean; batente: boolean; /** tanque fora do lugar; parafuso de cima solto. */ tanque: boolean; solto: boolean; selecionada: string; lista: ListaDir;
}

/** Que pedaços da moto translúcida viram com o guidão, quais dão lugar às peças da página e qual é o tanque (m: frente, cima, direita; `d` e `s`: à frente do eixo de direção e ao longo dele). */
export function grupoDaMoto(a: number[], b: number[]): '' | 'fora' | 'vira' | 'tanque' {
  const e = valor('dir.caster'), P = refDirecao().pontoNoSolo[0], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = (mx - P) * Math.cos(e) + my * Math.sin(e), s = -(mx - P) * Math.sin(e) + my * Math.cos(e), L = b[0] - a[0], z = Math.max(Math.abs(a[2]), Math.abs(b[2])), dentro = Math.min(Math.abs(a[2]), Math.abs(b[2])), umLado = a[2] * b[2] > 0;
  if (a[0] > 1.05 && L > 0.4 && b[1] < 0.6 && z < 0.065 && d > 0 && a[1] < 0.1) return 'fora';                                        // pneu e aro
  if (L < 0.05 && z < 0.062 && Math.abs(Math.hypot(mx - referencias().eixoRoda[0], my - referencias().eixoRoda[2]) - 0.289) < 0.03) return 'fora';   // gomos soltos da banda de rodagem
  if (s > 0.3 && s < 1.1 && d > 0.01 && d < 0.066 && z < 0.155 && L < 0.3 && (!umLado || dentro > 0.035)) return 'fora';                // tubos do garfo, mesas, coluna e suportes do guidão
  if (s > 1.13 && s < 1.19 && d > -0.03 && d < 0.012 && dentro > 0.18 && umLado) return 'fora';                                         // manoplas, pesos e o que envolve a barra
  if (my > 0.79 && mx > 0.5 && mx < 0.9 && a[0] > 0.5 && d < -0.05) return 'tanque';
  if (z > 0.155 && d < 0.06 && s < 1) return '';                                                                                        // abas do tanque
  return (s > 1.09 && d > -0.05) || (s < 0.72 && a[0] > 1.05 && d > -0.1 && d < 0.4) || d > 0.012 ? 'vira' : '';
}

export function cenaDirecao(est: Estudio, moto: Fantasma) {
  const { cena, camera } = est, l = lugarDirecao(), r = referencias(), base = (x: V3, y: V3, z: V3, o: V3) => new THREE.Matrix4().makeBasis(v3(x), v3(y), v3(z)).setPosition(v3(o));
  // raiz (sobe e desce com a moto) › quadro (referencial do arquivo) › parado | meio (esferas) | gira
  const raiz = new THREE.Group(), quadro = new THREE.Group(), gira = new THREE.Group(), meio = new THREE.Group(), parado = new THREE.Group(), naMoto = new THREE.Group(); cena.add(raiz); raiz.add(quadro); quadro.add(gira, meio, parado);
  base(l.x, l.y, l.z, l.o).decompose(quadro.position, quadro.quaternion, quadro.scale); quadro.updateMatrix(); quadro.matrix.clone().invert().decompose(naMoto.position, naMoto.quaternion, naMoto.scale); gira.add(naMoto);   // em `naMoto` vale a cena com o guidão reto
  interface Viva { nome: string; m: THREE.Mesh; me: MaterialDeEstudio; id: string; cor: THREE.Color; vis: number; veu: number }
  const vivas: Viva[] = [], porNome = new Map<string, Viva>();
  const guardar = (nome: string, m: THREE.Mesh, me: MaterialDeEstudio, id: string, onde: THREE.Object3D) => { me.mat.side = THREE.FrontSide; m.material = me.mat; m.castShadow = true; me.onda.frente = 9; me.onda.cor.copy(VERMELHO); onde.add(m); const v: Viva = { nome, m, me, id, cor: me.mat.color.clone(), vis: 0, veu: 1 }; m.userData.viva = v; vivas.push(v); if (!porNome.has(nome)) porNome.set(nome, v); };
  let faltam = 4;
  for (const a of ['caixa', 'conjunto', 'guidao'] as ArquivoDir[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/direcao-${a}.glb`, (d) => {
    const lista: THREE.Mesh[] = []; d.scene.traverse((o) => { if (o instanceof THREE.Mesh && PARTES_DIR[o.name]) lista.push(o); });
    for (const o of lista) { const p = PARTES_DIR[o.name]; guardar(o.name, new THREE.Mesh(o.geometry as THREE.BufferGeometry), material(p.cor, p.acab, RISCO.has(o.name) ? -1 : 1), p.peca, p.gira === 1 ? gira : p.gira ? meio : parado); }
    faltam--;
  });
  new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/roda-d.glb`, (d) => {
    const q = new THREE.Group(), lista: THREE.Mesh[] = []; q.applyMatrix4(base([1, 0, 0], [0, 1, 0], [0, 0, 1], r.eixoRoda)); naMoto.add(q);
    d.scene.traverse((o) => { if (o instanceof THREE.Mesh && RODA[o.name]) lista.push(o); }); for (const o of lista) guardar('roda', new THREE.Mesh(o.geometry as THREE.BufferGeometry), material(...RODA[o.name]), 'roda.d', q); faltam--;
  });
  for (const f of geometriaFreioD().find((g) => g.id === 'garfo.tubos')!.formas) { const me = material('#c9a227', 'aco'); guardar('tubos', malha(f, me.mat), me, 'garfo.tubos', naMoto); }

  // ---------- Eixo de direção e trail no chão ----------
  const SOLO = refDirecao().pontoNoSolo, noChao = (p: [number, number], z = 0.0015) => v3([r.eixoRoda[0] + p[0], p[1], z]), sobre = (cor: number, op = 1) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthTest: false });
  const chao = new THREE.Group(); cena.add(chao); const eixo = tracejado([v3(SOLO), v3([SOLO[0] + 1.16 * r.u[0], 0, 1.16 * r.u[2]])], 0.0022, EIXO, 0.03); raiz.add(eixo);
  const disco = (cor: number, raio: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(raio, 40).rotateX(-Math.PI / 2), sobre(cor)); m.renderOrder = 13; chao.add(m); return m; }, pEixo = disco(EIXO, 0.0075), pToque = disco(TOQUE, 0.0075);
  const fita = (cor: number, op: number, ordem: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.008).rotateX(-Math.PI / 2), sobre(cor, op)); m.renderOrder = ordem; chao.add(m); return m; }, reta = fita(0x8a93a0, 0.9, 11), trail = fita(LARANJA, 1, 12);
  const estica = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); m.scale.x = Math.max(1e-4, d.length()); m.position.copy(a).add(b).multiplyScalar(0.5); m.rotation.y = -Math.atan2(d.z, d.x); };
  // O chão, com quadrados de 5 cm: sem ele, o trail parece riscado no pneu.
  { const M = 0.3, L = 0.2, passoQ = 0.05, centro = noChao([0.02, 0], -0.001), m = new THREE.Mesh(new THREE.PlaneGeometry(2 * L, 2 * M).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9aa4ae, transparent: true, opacity: 0.42, depthWrite: false })); m.position.copy(centro); m.renderOrder = 1; chao.add(m);
    const risco = (w: number, h: number, x: number, z: number) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5b6675, transparent: true, opacity: 0.5, depthWrite: false })); r.position.set(centro.x + x, 0.0002, centro.z + z); r.renderOrder = 2; chao.add(r); };
    for (let i = 0; i <= Math.round((2 * L) / passoQ); i++) risco(0.0012, 2 * M, -L + i * passoQ, 0); for (let i = 0; i <= Math.round((2 * M) / passoQ); i++) risco(2 * L, 0.0012, 0, -M + i * passoQ); }
  const pinta = (g: THREE.Object3D, op: number) => { g.visible = op > 0.02; g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.opacity = op * (m.userData.op ??= m.opacity); }); };
  /** Onde o ressalto encosta no dente, e onde a pista bate nas esferas com a porca frouxa. */
  const noArquivo = (p: P3) => new THREE.Vector3(p[0] / 1000, p[1] / 1000, p[2] / 1000), encosta = clarao('#ff8a2a', 0.009), bate = clarao('#ff8a2a', 0.005), raspa = clarao('#ff8a2a', 0.006); quadro.add(encosta, bate, raspa); raspa.position.copy(noArquivo(RASPA));

  // ---------- Corte: o plano do meio da moto; sai a metade da esquerda ----------
  const plano = new THREE.Plane(v3([0, -1, 0]).normalize(), 0), FORA = 0.16; let corte = 0;
  const cortada = (v: Viva) => corte > 0.004 && v.id !== 'roda.d';

  // ---------- Quadro ----------
  let sep = 0, alto = 0, folga = 0, aperto = 0, visTrail = 0, tinge = 0, partes: Map<string, THREE.Group> | null = null, tanque = 0, solta = 0, sem = 0, lado = 1, q!: QuadroDir; const suave = (x: number) => x * x * (3 - 2 * x), Zc = Z_BAIXO / 1000;
  // O para-lama, o farol e os espelhos translúcidos também viram: no passo do que gira, ficam azuis como o resto.
  let corMoto: THREE.Color | null = null, corVira: THREE.Color | null = null;
  const tingirMoto = (g: THREE.Group) => g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (!m?.uniforms?.cor) return; corMoto ??= m.uniforms.cor.value as THREE.Color; corVira ??= corMoto.clone(); const t = m.clone(); t.uniforms = { ...m.uniforms, cor: { value: corVira } }; (o as THREE.Mesh).material = t; });
  const giro = new THREE.Quaternion(), tomba = new THREE.Quaternion(), EZ = new THREE.Vector3(0, 0, 1), EY = new THREE.Vector3(0, 1, 0), centro = new THREE.Vector3(0, 0, Zc), aux = new THREE.Vector3(), cor = new THREE.Color();
  // Na moto translúcida: frente em X, cima em Y, direita em Z.
  const uG = new THREE.Vector3(r.u[0], r.u[2], 0).normalize(), pG = new THREE.Vector3(SOLO[0], 0, 0), cG = new THREE.Vector3(l.o[0], l.o[2], 0), qG = new THREE.Quaternion();
  const opaco = (m: THREE.MeshStandardMaterial, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; }, vai = (x: number, alvo: number, dura: number) => (q.quente ? alvo : x + Math.sign(alvo - x) * Math.min(Math.abs(alvo - x), q.dt / dura));
  function pintar(novo: QuadroDir) {
    q = novo; const { e } = q, k = q.quente ? 1 : Math.min(1, q.dt * 6);
    if (!partes && moto.g.children.length) { partes = repartirMoto(moto.g, grupoDaMoto); const g = partes.get('vira'); if (g) tingirMoto(g); } if (corMoto && corVira) corVira.copy(corMoto).lerp(AZUL, tinge);
    sep = vai(sep, q.abre, q.abre > sep ? 4 : 2); corte = vai(corte, +q.corte, 1.1); alto = vai(alto, +q.ergue, 0.9); folga = vai(folga, +(q.folga === 'frouxa'), 0.8); aperto = vai(aperto, +(q.folga === 'apertada'), 0.8); visTrail = vai(visTrail, +q.trail, 0.4); tinge = vai(tinge, +q.gira, 0.8); tanque = vai(tanque, +q.tanque, 1.2); solta = vai(solta, +q.solto, 0.8); sem = vai(sem, +q.semBaixo, 0.7); if (q.balanca) lado = Math.sign(q.balanca);
    plano.constant = FORA * (1 - suave(corte));

    // A moto assenta: com a roda no chão, virar o guidão abaixa a frente; no teste, a roda fica no ar.
    const y = ERGUE * suave(alto) - e.queda * (1 - alto); raiz.position.y = y; moto.g.position.y = y;
    const a = q.balanca * (q.semBaixo ? +(sem === 1) : folga); centro.z = q.semBaixo ? Z_CIMA / 1000 : Zc; giro.setFromAxisAngle(EZ, e.delta); tomba.setFromAxisAngle(EY, a); gira.quaternion.copy(tomba).multiply(giro); gira.position.copy(centro).sub(aux.copy(centro).applyQuaternion(tomba)); meio.quaternion.setFromAxisAngle(EZ, e.delta / 2);
    if (partes) { const g = partes.get('vira'), t = partes.get('tanque'); if (g) { g.quaternion.setFromAxisAngle(uG, e.delta); g.position.copy(pG).sub(aux.copy(pG).applyQuaternion(g.quaternion)); qG.setFromAxisAngle(aux.set(0, 0, 1), -a); g.quaternion.premultiply(qG); g.position.sub(cG).applyQuaternion(qG).add(cG); } if (t) { t.position.y = 0.3 * suave(tanque); t.visible = tanque < 0.98; } }

    const s = suave(sep);
    for (const v of vivas) {
      const daPagina = v.nome !== 'roda' && v.nome !== 'tubos', guidao = v.id === 'direcao.guidao', some = (sep > 0.001 || q.abre > 0) ? !naPilha(v.nome) : q.perto === 'batente' ? !NO_BATENTE.test(v.nome) : q.perto ? !daPagina || (q.perto === 'sem' && guidao) || (q.semBaixo && SO_EMBAIXO.has(v.nome)) : false;
      v.vis = q.quente ? +!some : esmaecer(v.vis, !some, q.dt); v.veu += ((v.nome === 'roda' && q.trail ? 0.3 : 1) - v.veu) * k; const op = v.vis * v.veu; v.m.visible = op > 0.02; opaco(v.me.mat, op); v.m.renderOrder = op < 0.999 ? 5 : 0; v.m.castShadow = op > 0.6;
      const c = cortada(v); cortar(v.me.mat, c ? [plano] : null); comCorte(v.me.mat, c); v.me.mat.emissive.copy(v.id === q.selecionada ? REALCE : APAGA);
      const p = PARTES_DIR[v.nome]; v.me.mat.color.copy(v.cor); if (tinge > 0 && (!p || p.gira === 1)) v.me.mat.color.lerp(cor.copy(AZUL).multiplyScalar(0.55 + 0.45 * Math.min(1, v.cor.r + v.cor.g + v.cor.b)), 0.75 * tinge);
      v.me.onda.forca = v.id === 'direcao.rolamentos' ? 1.3 * aperto : 0;
      if (p) v.m.position.z = (separarDir(v.nome, s) + (SOBE.has(v.nome) ? ABRE * Math.max(suave(folga), 0.5 * sem) : 0) + (v.nome === 'parafuso' ? 14 * suave(solta) : 0)) / 1000;
    }
    // Encosto e batida: um brilho no ponto em que as duas peças se tocam.
    { const no = Math.max(0, 1 - (D_MAX - Math.abs(e.delta)) / 0.012); encosta.visible = q.batente && no > 0.02 && sep < 0.02; encosta.material.opacity = 0.9 * no; encosta.position.copy(noArquivo([-37, 4.9 * Math.sign(e.delta), -9])); }
    { const no = folga > 0.9 && Math.abs(q.balanca) > 0 ? Math.max(0, Math.abs(q.balanca) / 0.006 * 4 - 3) : 0; bate.visible = corte > 0.9 && no > 0.02 && q.perto !== '' && sep < 0.02; bate.material.opacity = 0.9 * no; bate.position.copy(noArquivo([-18.5 * lado, 0, 157.5])); }
    raspa.visible = q.semBaixo && corte > 0.9 && q.balanca < -0.9 * TOMBA; raspa.material.opacity = 0.9;

    // Trail: do ponto em que o pneu toca ao ponto em que o eixo fura o chão. Em cinza, o da roda reta.
    pinta(chao, visTrail * (1 - alto)); pinta(eixo, visTrail);
    if (chao.visible) { const A = noChao(e.contato), B = noChao(e.eixo); pToque.position.copy(A); pEixo.position.copy(B); estica(trail, A, B); estica(reta, noChao([0, 0]), noChao([SOLO[0] - r.eixoRoda[0], 0])); reta.visible = Math.abs(e.delta) > 0.03; }
  }

  // ---------- Clique e nomes ----------
  const ray = new THREE.Raycaster();
  function acerta(x: number, y: number) {
    ray.setFromCamera(new THREE.Vector2(x, y), camera); const a = ray.intersectObjects(vivas.filter((v) => v.m.visible && v.vis * v.veu > 0.25).map((v) => v.m), false).find((o) => !cortada(o.object.userData.viva as Viva) || plano.distanceToPoint(o.point) >= 0); if (!a) return null;
    const v = a.object.userData.viva as Viva; return { id: v.id, nome: COMO[v.nome], ponto: a.point };
  }
  const spans = new Map<NomeDir, HTMLElement>(), doTrail: HTMLElement[] = [], donoDe = (x: NomeDir) => (/esferas/i.test(x.t) ? 'direcao.rolamentos' : x.parte === 'tubos' ? 'garfo.tubos' : x.parte === 'roda' ? 'roda.d' : PARTES_DIR[x.parte].peca);
  function criarNomes(nome: (t: string) => HTMLElement, selecionar: (id: string) => void) { for (const x of NOMES) { const d = nome(x.t); d.addEventListener('click', () => selecionar(donoDe(x))); spans.set(x, d); } for (const t of TRAIL) { const d = nome(t); d.style.borderLeft = `4px solid ${t === 'trail' ? '#e07b22' : t === TRAIL[0] ? '#2f7fd0' : '#d6281e'}`; doTrail.push(d); } }
  /** Onde o nome toca a peça agora. */
  function lugarDoNome(x: NomeDir, em: THREE.Vector3) {
    const p = PARTES_DIR[x.parte], pai = !p || p.gira === 1 ? gira : p.gira ? meio : parado; em.copy(noArquivo(x.l[0] === 'frente' && x.parte === 'caixa' && q.e.delta < -0.12 ? VIGA : x.so === 'frouxa' ? [x.em[0] * lado, x.em[1], x.em[2]] : x.em)); if (p) em.z += porNome.get(x.parte)?.m.position.z ?? 0; return pai.localToWorld(em);
  }
  function nomes(projeta: (d: HTMLElement, p: THREE.Vector3) => Chamada[], estreita: boolean): Chamada[] {
    const lista: ListaDir = sep > 0.97 ? 'separada' : q.lista; if (sep > 0.02 && sep <= 0.97) return []; if (q.corte !== corte > 0.5 || (/^(corte|cima|baixo|sem)$/.test(lista) && corte < 0.9)) return [];
    const out: Chamada[] = NOMES.filter((x) => x.l.includes(lista) && !(x.largo && estreita) && (!x.so || x.so === q.folga)).flatMap((x) => { const v = porNome.get(x.parte); if (!v || v.vis * v.veu < 0.12) return []; const d = spans.get(x)!; d.classList.toggle('sel', !!q.selecionada && donoDe(x) === q.selecionada); return projeta(d, lugarDoNome(x, aux)); });
    if (visTrail > 0.9 && alto < 0.05 && lista === 'chao') { const t = `trail${estreita ? '' : ', a distância entre os dois pontos'}: ${mm(q.e.trail)}`; if (doTrail[2].textContent !== t) doTrail[2].textContent = t; out.push(...projeta(doTrail[0], noChao(q.e.eixo)), ...projeta(doTrail[1], noChao(q.e.contato)), ...projeta(doTrail[2], noChao(q.e.eixo).add(noChao(q.e.contato)).multiplyScalar(0.5))); }
    return out;
  }
  return { pintar, acerta, criarNomes, nomes, lugarDoNome, raiz, gira, pronta: () => faltam === 0, /** tudo encaixado: já se pode contar a história. */ montada: () => sep < 0.02 };
}
