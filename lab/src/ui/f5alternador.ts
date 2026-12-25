// O alternador por dentro, versão nova (P56): uma linha do tempo só (elet-viva2.ts) no palco de estúdio (estudio.ts).
// Os ímãs passam, as bobinas acendem, o regulador endireita a corrente, e cada passo é uma pergunta. A versão anterior é montarDentro(), em f5elet.ts.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ALT, COTAS_ELET, ENTRADA_ELET, estadoElet, EXEMPLARES, faseDoDente, FIOS, GIRO_MAX, GIRO_MIN, LENTA_RPM, LUGAR, noFio, onda, PARTES_ELET, percurso, retificada, solidoFio, type ArquivoElet, type NomeFio, type P3, type Percurso } from '../pecas/elet-viva';
import { ALTA_RPM, BOBINA, chegada, instante, poseAberta, REGULA_RPM, ritmo, TAMPA_SOME, vaivem, VAO, type Controles, type Demora, type FalhaElet, type Historia, type InstanteElet } from '../pecas/elet-viva2';
import { suave } from '../pecas/partida-viva2';
import { h, num } from './comum';
import { arco, deslize, esmaecer, saidaVazia, type Deslizavel, type Olhar } from './deslize';
import { clarao, estudio, material, type Acabamento } from './estudio';
import { chamadas, passeio, type Chamada } from './mecanismo';

const VAI = 0xe0701a, VOLTA = 0x2f7fd6, RECEBE = 0x1f9a50, CEDE = 0xd6281e, CINZA = 0x6f7a88, NORTE = 0x7a3fb5, SUL = 0xd3c4ea;
const COR_FIO = ['#0f8a7e', '#b4237a', '#8a6d00'], VREG = ENTRADA_ELET.Vreg, G = Math.PI / 180;
const A = (i: number) => `${num(i, 1)} A`, sinal = (i: number) => `${i < 0 ? '−' : '+'}${A(Math.abs(i))}`;
const lar = (x: string) => `<b style="color:var(--cor-vai)">${x}</b>`, azul = (x: string) => `<b style="color:var(--cor-volta)">${x}</b>`, verde = (x: string) => `<b style="color:var(--cor-recebe)">${x}</b>`, verm = (x: string) => `<b style="color:var(--cor-cede)">${x}</b>`, cinza = (x: string) => `<b style="color:var(--cor-retorno)">${x}</b>`;

// ---------- Vistas: para onde olha, de que direção, e a largura e a altura (mm) que precisam caber na área livre ----------
type Vista = [P3, P3, number, number];
const VISTAS = {
  geral: [[100, 104, 0], [-0.13, 0.1, 1], 440, 392], saindo: [[30, 40, 0], [-0.13, 0.1, 1], 260, 240], aberta: [[0, 0, 14], [-0.8, 0.3, 0.6], 600, 215], abertaEmPe: [[0, -6, 14], [0.32, 0.74, 0.6], 200, 480],
  folga: [[50.4, 0, 12], [0, 0, 1], 19, 16], frente: [[-4, 24, 0], [0, 0, 1], 160, 184], frenteEmPe: [[-6, 21, 0], [0, 0, 1], 156, 186], bobina: [[46, 0, 12], [0, 0, 1], 54, 46], regulador: [[212, 45, 0], [-0.07, 0.1, 1], 208, 186],
} satisfies Record<string, Vista>;
type NomeVista = Exclude<keyof typeof VISTAS, 'abertaEmPe' | 'frenteEmPe'>;
type Ver = 'tudo' | 'alternador' | 'regulador';
type Painel = 'uma' | 'tres' | 'reg' | 'giro';

// ---------- Os seis passos ----------
interface Passo {
  pergunta: string; opcoes: string[]; certa: number; resposta: string; mais: string;
  historia: Historia; /** quantas vezes mais devagar que a moto. */ lenta: number; rpm: number; demora?: Demora;
  /** quanto de `t` a barra mostra. */ barra: number; marcos: [string, number][];
  /** câmera: [valor de t, vista]. Nas histórias que se repetem, vale a fração; em `onda`, só a primeira vez. */ cam: [number, NomeVista][];
  ver: Ver; painel?: Painel; falha?: { qual: FalhaElet; botao: string; aviso: string };
}
const lentaT = estadoElet(LENTA_RPM, true, true), altaT = estadoElet(ALTA_RPM, true, true), regT = estadoElet(4000, true, true), topoT = estadoElet(REGULA_RPM[1], true, true);
const MARCOS_BOBINA: [string, number][] = [['ímã norte na frente', 0], ['troca de N por S', 0.25], ['ímã sul na frente', 0.5], ['troca de S por N', 0.75]];
const MARCOS_FIOS: [string, number][] = [['pico do fio 1', 0.25], ['pico do fio 2', 0.25 + 1 / 3], ['pico do fio 3', 0.25 + 2 / 3]];
const PASSOS: Passo[] = [
  { pergunta: 'O farol acende. De onde vem essa eletricidade?', opcoes: ['Só da bateria', 'Do motor, que gira ímãs', 'Do atrito das rodas'], certa: 1,
    resposta: 'O motor gira o alternador. A corrente passa pelo regulador, alimenta as cargas, e a sobra vai para a bateria.',
    historia: 'onda', lenta: 800, rpm: 4000, barra: ALT.pares, marcos: [['nasce', 0.4], ['chega às cargas', 2.6], ['fecha a volta', 3.6]], cam: [[0, 'saindo'], [0.9, 'saindo'], [2.2, 'geral']], ver: 'tudo',
    mais: `A moto fabrica a própria eletricidade. O motor gira o alternador, embaixo, à esquerda. Dele saem três fios amarelos, em que a corrente vai (${lar('laranja')}) e volta (${azul('azul')}). O regulador a transforma em corrente de um sentido só (${verde('verde')}). Depois o fio se divide: uma parte alimenta o farol, a ventoinha e a central, e o que sobra passa pelo fusível e carrega a bateria. Quando é a bateria que cede, a corrente dela passa pelo mesmo fusível. Ele é o ponto fraco de propósito: queima antes dos fios se a corrente for demais. A corrente sempre fecha a volta (setas cinza): sai das cargas e da bateria pelos fios pretos, corre pelo metal da moto, em marrom, e volta ao regulador. As peças foram aproximadas para caberem na tela.` },
  { pergunta: 'O que gira dentro do alternador?', opcoes: ['As bobinas de cobre', 'Só o copo com os ímãs', 'Tudo junto'], certa: 1,
    resposta: 'O rotor, com os ímãs, gira preso ao virabrequim. As bobinas ficam paradas, e entre os dois sobra uma folga.',
    historia: 'monta', lenta: 320, rpm: 1600, barra: 1, marcos: [['aberto', 0.15], ['fechando', 0.46], ['a folga, de perto', 0.75]], cam: [[0, 'aberta'], [0.34, 'aberta'], [0.62, 'folga'], [0.86, 'folga'], [1, 'aberta']], ver: 'alternador',
    mais: `São duas partes, e uma não encosta na outra. O rotor é um copo de aço com ímãs colados por dentro. Ele é preso à ponta do virabrequim, e a chaveta não deixa o copo escorregar: por isso o rotor gira sempre junto com o motor. O estator é uma roda de ${ALT.dentes} dentes de aço, com fio de cobre enrolado em cada um. Ele é parafusado na tampa e fica parado, dentro do copo. As pontas das bobinas saem juntas por uma capa preta, e dela seguem os três fios amarelos. O sensor conta os ${ALT.ressaltos} ressaltos do lado de fora do rotor e informa à central a rotação do motor.` },
  { pergunta: 'Os ímãs passam sem encostar. Quando a bobina dá mais corrente?', opcoes: ['Com o ímã bem na frente', 'Na troca de um ímã pelo outro', 'O tempo todo igual'], certa: 1,
    resposta: 'Na troca. Com o ímã bem na frente ela é zero, e a troca contrária empurra a corrente para o outro lado.',
    historia: 'onda', lenta: 1000, rpm: 1600, demora: { n: 4, em: 0, quanto: 0.82 }, barra: 1, marcos: MARCOS_BOBINA, cam: [[0, 'frente'], [0.06, 'frente'], [0.34, 'bobina']], ver: 'alternador', painel: 'uma',
    mais: `O alternador montado, visto de frente, sem a tampa. Os ímãs se alternam: norte (N), sul (S), norte, sul. Siga a bobina com o círculo preto. Quando o ímã da frente dela é trocado pelo outro, o magnetismo no dente muda, e essa mudança empurra a corrente no fio. Na troca de N por S a corrente vai (${lar('laranja')}); na troca de S por N ela volta (${azul('azul')}). Com um ímã parado na frente não haveria corrente nenhuma. É por isso que ela vai e volta, e que o motor precisa girar. Pôr a corrente máxima bem na troca do ímã é uma simplificação: na moto ela atrasa um pouco.` },
  { pergunta: 'São 18 bobinas e só três fios. Eles trabalham juntos?', opcoes: ['Sim, os três ao mesmo tempo', 'Não, um depois do outro', 'Só um trabalha'], certa: 1,
    resposta: 'Três ondas iguais, uma depois da outra: quando um fio passa pelo zero, os outros dois estão trabalhando.',
    historia: 'onda', lenta: 1000, rpm: 1600, demora: { n: 3, em: 0.25, quanto: 0.75 }, barra: 1, marcos: MARCOS_FIOS, cam: [[0, 'frente']], ver: 'alternador', painel: 'tres',
    mais: `As ${ALT.dentes} bobinas trabalham em três grupos de seis, com os números 1, 2 e 3. Cada grupo alimenta o fio de mesmo número. Em cada instante, as seis bobinas de um grupo têm na frente seis ímãs diferentes, mas todos do mesmo polo: por isso mudam de cor juntas. Os outros dois grupos fazem o mesmo um pouco depois: as ondas ficam separadas por um terço de onda. Assim, quando um fio passa pelo zero, os outros dois estão trabalhando, e a entrega nunca para. A cada volta do motor, cada onda se repete ${ALT.pares} vezes, uma para cada par de ímãs (o número de ímãs é suposto).` },
  { pergunta: 'A corrente chega indo e voltando, e a tensão sobe com o motor. Como a bateria aguenta?', opcoes: ['Ela aceita qualquer coisa', 'Uma peça endireita e limita', 'O fusível segura'], certa: 1,
    resposta: `O regulador só deixa sair num sentido e segura a saída em ${num(VREG, 1)} volts, por mais que o motor acelere.`,
    historia: 'regula', lenta: 900, rpm: 4000, barra: 1, marcos: [['rotação baixa', 0.05], ['subindo', 0.35], ['rotação alta', 0.75]], cam: [[0, 'regulador']], ver: 'regulador', painel: 'reg',
    falha: { qual: 'naoLimita', botao: 'E se ele não limitar a tensão?', aviso: `Ilustração: a saída subiria junto com o alternador sozinho, até ${num(topoT.vazio, 0)} volts a ${num(topoT.rpm, 0)} voltas, e estragaria a bateria e a central.` },
    mais: `O regulador faz dois serviços. O primeiro: a bateria só carrega com corrente num sentido, e ele tem diodos, que são portas de mão única. A corrente que chega pelos três fios, indo (${lar('laranja')}) e voltando (${azul('azul')}), sai por um fio só, sempre para o mesmo lado (${verde('verde')}). O segundo: a ${num(regT.rpm, 0)} voltas, o alternador desligado do resto daria ${num(regT.vazio, 0)} volts (número do manual da versão a carburador). Sem limite, a tensão subiria demais e estragaria a bateria e a central. O regulador segura a saída em ${num(VREG, 1)} volts. A corrente passa sempre por dois diodos em seguida, e cada um consome uns ${num(ENTRADA_ELET.Vd, 1)} volt (valor típico): ${num(2 * ENTRADA_ELET.Vd, 1)} volt vezes ${A(regT.alternador)} dá perto de ${num(regT.diodos, 0)} watts de calor, que as aletas jogam no ar. Como ele limita a tensão não está nos manuais.` },
  { pergunta: 'Parado no sinal, com farol e ventoinha ligados: a bateria enche ou esvazia?', opcoes: ['Enche', 'Esvazia', 'Nem uma coisa nem outra'], certa: 1,
    resposta: 'Em marcha lenta falta corrente e a bateria completa. Com o motor acelerado sobra, e ela recarrega.',
    historia: 'estrada', lenta: 400, rpm: ALTA_RPM, barra: 1, marcos: [['marcha lenta', 0.15], ['acelerando', 0.46], ['estrada', 0.7]], cam: [[0, 'geral']], ver: 'tudo', painel: 'giro',
    falha: { qual: 'semCorrente', botao: 'E se o alternador parar de mandar corrente?', aviso: `Ilustração: a bateria alimentaria tudo sozinha, com ${A(lentaT.consumo)}, em qualquer rotação.` },
    mais: `Farol e ventoinha estão ligados, e o consumo é de ${A(lentaT.consumo)}. Em marcha lenta, a ${num(LENTA_RPM, 0)} voltas, o alternador dá só ${A(lentaT.alternador)}: a bateria cede os ${A(-lentaT.saldo)} que faltam (${verm('setas vermelhas')}, saindo dela). A ${num(ALTA_RPM, 0)} voltas ele dá ${A(altaT.alternador)}, e a bateria recebe os ${A(altaT.saldo)} que sobram (${verde('setas verdes')}, entrando nela). Acima de 4.000 voltas a curva quase não sobe mais, porque as próprias bobinas seguram a corrente. Desligue a ventoinha ou mude a rotação, nos controles da página. Bateria já cheia aceita bem menos do que sobra. As correntes são calculadas, não medidas, e o consumo da ventoinha e da central é suposto.` },
];
/** Fora do passeio, o que cada escolha de "o que ver" mostra. */
const LIVRE: Record<Ver, { vista: NomeVista; painel?: Painel }> = { tudo: { vista: 'geral', painel: 'giro' }, alternador: { vista: 'frente', painel: 'tres' }, regulador: { vista: 'regulador', painel: 'reg' } };

// ---------- Nomes: só dizem que peça é ----------
/** `solto`: fica logo abaixo da peça, sem linha. `larga`: só em tela larga. `ex`: acompanha essa peça quando o alternador abre. */
interface Nome { t: string; em: P3; v: NomeVista[]; ex?: string; larga?: true; solto?: true }
const NOMES: Nome[] = [
  { t: 'Alternador', em: [0, -67, 15], v: ['geral', 'saindo'], solto: true }, { t: 'Regulador', em: [195, -52, 13], v: ['geral'], solto: true }, { t: 'Relé e fusível', em: [103.3, 176, 12], v: ['geral'] }, { t: 'Bateria', em: [215, 255, 30], v: ['geral'] },
  { t: 'Farol', em: [-56, 262, 6], v: ['geral'] }, { t: 'Ventoinha', em: [34, 256, 6], v: ['geral'] }, { t: 'Central, painel e ABS', em: [-104, 178, 6], v: ['geral'], larga: true }, { t: 'Metal da moto', em: [302, 140, 9], v: ['geral'], larga: true },
  { t: 'Motor', em: [0, 80, -58], v: ['aberta'], ex: 'carcaca' }, { t: 'Virabrequim', em: [0, 13, -40], v: ['aberta'], ex: 'ponta_virabrequim' }, { t: 'Chaveta', em: [0, 11, -14], v: ['aberta'], ex: 'chaveta', larga: true }, { t: 'Rotor com ímãs', em: [0, 60, 0], v: ['aberta'], ex: 'copo_rotor' },
  { t: 'Parafuso do rotor', em: [0, 8, 5], v: ['aberta'], ex: 'parafuso_rotor', larga: true }, { t: 'Bobinas', em: [0, 50, 4], v: ['aberta'], ex: 'nucleo_estator' }, { t: 'Sensor de rotação', em: [-74, 14, -12], v: ['aberta'], ex: 'sensor' }, { t: 'Tampa', em: [0, 80, 10], v: ['aberta'], ex: 'tampa_magneto' },
  { t: 'Bobina', em: [40, 3.5, 14], v: ['folga', 'bobina'] }, { t: 'Folga', em: [50.4, 3, 13.4], v: ['folga'] }, { t: 'Ímãs do rotor', em: [53.6, 4.6, 13.4], v: ['folga', 'bobina'] },
  { t: 'Rotor', em: [46, 36.5, 15], v: ['frente'] }, { t: 'Ímãs', em: [-9.3, 52.5, 13], v: ['frente'] }, { t: 'Bobinas', em: [20.5, 35.5, 14], v: ['frente'] }, { t: 'Sensor de rotação', em: [-72, 10, -10], v: ['frente'], larga: true },
  { t: 'Três fios do alternador', em: [160, 114, -4], v: ['regulador'] }, { t: 'Fio de saída', em: [204, 98, -4], v: ['regulador'] }, { t: 'Aletas', em: [236, 30, 13], v: ['regulador'] }, { t: 'Calor', em: [257, 4, 12], v: ['regulador'], larga: true }, { t: 'Metal da moto', em: [302, 140, 9], v: ['regulador'], larga: true },
];

export function montarF5Alternador(el: HTMLElement) {
  el.append(h('h2', {}, 'Alternador por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 perguntas';
  const outras = h('span', { class: 'nota' }); outras.innerHTML = ' Esta é a versão nova. Veja também <a href="#F5-ELET/dentro">a versão anterior</a> e <a href="#F5-ELET">a elétrica na moto inteira</a>.'; topo.append(convite, outras); el.append(topo);
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), coluna = h('div', { class: 'alt-paineis' }), pe = h('div', { class: 'alt-pe' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, coluna, pe); if (matchMedia('(max-width: 759px)').matches) palco.style.height = '720px'; el.append(visual);

  // ---------- Cena (metros; a moto vista do lado esquerdo: frente à esquerda da tela) ----------
  const est = estudio(palco, { chao: -0.105, perto: 0.012, pisoFundo: false, sombraMeia: 0.4, sombraCentro: [0.1, 0.1, 0] }), { cena, camera, ctl } = est;
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000);
  interface Viva extends Deslizavel { nome: string; k: number; base: THREE.Color; vis: number }
  const vivas: Viva[] = [];
  const acabamento = (nome: string): Acabamento => PARTES_ELET[nome].plastico || nome === 'ima' ? 'plastico' : /^borne_rele/.test(nome) ? 'cobre' : nome === 'chaveta' ? 'latao' : /carcaca|tampa|regulador|quadro|corpo/.test(nome) ? 'fundido' : 'aco';
  for (const a of ['alternador', 'caixas', 'cargas'] as ArquivoElet[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/elet-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES_ELET[o.name]) return;
      for (const x of EXEMPLARES) if (x.nome === o.name) {
        const cor = x.nome === 'ima' ? (x.k % 2 ? SUL : NORTE) : PARTES_ELET[x.nome].cor, me = material(cor, acabamento(x.nome)); me.mat.side = THREE.FrontSide; if (PARTES_ELET[x.nome].vidro) me.mat.envMapIntensity = 0.35;
        const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat); m.matrixAutoUpdate = false; m.castShadow = !PARTES_ELET[x.nome].vidro; cena.add(m);
        vivas.push({ ...me, m, de: saidaVazia(), nome: x.nome, k: x.k, base: new THREE.Color(cor), vis: -1 });
      }
    });
  });

  // ---------- Fios e setas ----------
  const nomesFio = Object.keys(FIOS) as NomeFio[], percursos = {} as Record<NomeFio, Percurso>, malhasFio = {} as Record<NomeFio, THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>;
  for (const n of nomesFio) {
    const { pos, ix } = solidoFio(FIOS[n]), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.map((x) => x / 1000), 3)); g.setIndex(ix); g.computeVertexNormals();
    const { mat } = material(FIOS[n].cor, 'plastico'); mat.side = THREE.FrontSide; malhasFio[n] = new THREE.Mesh(g, mat); cena.add(malhasFio[n]); percursos[n] = percurso(FIOS[n].p);
  }
  const chapado = (c: THREE.ColorRepresentation, op = 1) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: op });
  /** `ate`: onde as setas param (mm), antes de o fio sumir atrás do farol ou das pás da ventoinha. Cada fila esmaece sozinha. */
  interface Fila { fio: NomeFio; m: THREE.Mesh[]; ate: number; vis: number; cores: Map<number, THREE.MeshBasicMaterial>; borda: THREE.MeshBasicMaterial }
  const filas: Fila[] = [], filar = (fio: NomeFio, passo: number, tam: number) => {
    const p = percursos[fio], alvo = fio === 'farol' ? LUGAR.farol : fio === 'ventoinha' ? LUGAR.ventoinha : null, dentro = alvo ? p.p.findIndex((x) => Math.hypot(x[0] - alvo[0], x[1] - alvo[1]) < (fio === 'farol' ? 47 : 70)) : -1, ate = dentro > 0 ? p.s[dentro] : p.L;
    const cores = new Map([VAI, VOLTA, RECEBE, CEDE, CINZA].map((c) => [c, chapado(c)])), borda = chapado(0xffffff);
    const cone = new THREE.ConeGeometry(tam / 1000, (2.4 * tam) / 1000, 20), fora = new THREE.ConeGeometry((1.35 * tam) / 1000, (3.2 * tam) / 1000, 20);
    const m = Array.from({ length: Math.max(1, Math.round(ate / passo)) }, () => { const c = new THREE.Mesh(cone, cores.get(VAI)), b = new THREE.Mesh(fora, borda); b.renderOrder = 10; c.renderOrder = 11; c.add(b); cena.add(c); return c; });
    filas.push({ fio, m, ate, vis: 0, cores, borda });
  };
  for (const f of ['fase_0', 'fase_1', 'fase_2'] as const) filar(f, 30, 3.7);
  filar('saida', 27, 4.8); filar('fusivel_a', 24, 4.4); filar('fusivel_b', 27, 4.8); filar('farol', 30, 4.2); filar('ventoinha', 30, 4.2); filar('central', 30, 4.2);
  filar('menos', 34, 3.6); filar('terra_regulador', 34, 3.6); for (const n of ['terra_farol', 'terra_ventoinha', 'terra_central'] as const) filar(n, 26, 3);

  // ---------- Sobre as peças: tudo o que aparece e some aos poucos ----------
  /** Um desenho por cima da cena, com a própria opacidade. */
  interface Aceso { o: THREE.Object3D; mats: THREE.Material[]; vis: number }
  const acesos = new Map<string, Aceso>();
  const guardarAceso = (id: string, o: THREE.Object3D) => { const mats: THREE.Material[] = []; o.traverse((x) => { const m = (x as THREE.Mesh).material as THREE.Material | undefined; if (m) mats.push(m); }); cena.add(o); o.visible = false; acesos.set(id, { o, mats, vis: 0 }); return o; };
  /** Seta do giro, em arco contra o relógio, de `g0` a `g1` graus. */
  const arcoGiro = (r: number, z: number, g0: number, g1: number, grosso: number) => {
    const g = new THREE.Group(), mat = chapado(0x6b7686), a0 = g0 * G, a1 = g1 * G, bico = 3.2 * grosso, volta = (2.1 * bico) / r;
    const pts = Array.from({ length: 24 }, (_, i) => { const q = a0 + ((a1 - volta - a0) * i) / 23; return V([r * Math.cos(q), r * Math.sin(q), z]); }), fim = a1 - volta * 0.6;
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, grosso / 1000, 10), mat), b = new THREE.Mesh(new THREE.ConeGeometry(bico / 1000, (2.6 * bico) / 1000, 20), mat);
    b.position.copy(V([r * Math.cos(fim), r * Math.sin(fim), z])); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.sin(fim), Math.cos(fim), 0)); t.renderOrder = b.renderOrder = 9; g.add(t, b); return g;
  };
  guardarAceso('giro', arcoGiro(66, 10, 43, 135, 1.3)); const giroRotor = guardarAceso('giroRotor', arcoGiro(68, 0, 40, 150, 1.8)), giroEixo = guardarAceso('giroEixo', arcoGiro(27, -50, 20, 160, 1.6)); guardarAceso('giroPerto', arcoGiro(58, 16, -8.5, 8.5, 0.32));
  const figura = (lado: number, f: (c: CanvasRenderingContext2D) => void) => { const k = document.createElement('canvas'); k.width = k.height = lado; f(k.getContext('2d')!); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const selo = (txt: string, fundo: string, tinta: string) => figura(96, (c) => { c.beginPath(); c.arc(48, 48, 44, 0, 7); c.fillStyle = fundo; c.fill(); c.lineWidth = 4; c.strokeStyle = tinta; c.stroke(); c.fillStyle = tinta; c.font = 'bold 62px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 48, 52); });
  const sprite = (t: THREE.Texture, ordem = 7) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.renderOrder = ordem; return s; };
  const grupo = (id: string, itens: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...itens); guardarAceso(id, g); return itens; };
  const tN = selo('N', '#7a3fb5', '#ffffff'), tS = selo('S', '#efe7fa', '#3d2363'), tF = COR_FIO.map((c, f) => selo(String(f + 1), c, '#ffffff'));
  const letras = grupo('letras', Array.from({ length: ALT.imas }, (_, k) => sprite(k % 2 ? tS : tN)));
  const numeros = grupo('numeros', Array.from({ length: ALT.dentes }, (_, k) => { const s = sprite(tF[faseDoDente(k)]), a = (2 * Math.PI * k) / ALT.dentes; s.position.copy(V([22.8 * Math.cos(a), 22.8 * Math.sin(a), 13])); return s; }));
  const placas = grupo('placas', [0, 1, 2].map((f) => { const s = sprite(tF[f], 12); s.position.copy(V([84, 105 + 9 * (f - 1), 2])); return s; }));
  guardarAceso('marcada', (() => { const g = new THREE.Group(); for (const [a, b, c, o] of [[9.2, 12.2, 0xffffff, 6], [9.9, 11.5, 0x111111, 7]]) { const m = new THREE.Mesh(new THREE.RingGeometry(a / 1000, b / 1000, 48), chapado(c)); m.renderOrder = o; g.add(m); } g.position.copy(V([41, 0, 17])); return g; })());
  guardarAceso('vao', (() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.05008, 0.05072, 96, 1, -0.5, 1), chapado(0xffc400)); m.position.z = 0.0134; m.renderOrder = 6; return m; })());
  const tCalor = figura(128, (c) => { c.strokeStyle = '#e2401c'; c.fillStyle = '#e2401c'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); for (let x = 8; x <= 86; x += 2) { const y = 64 + 15 * Math.sin((x - 8) / 12.4); if (x === 8) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.beginPath(); c.moveTo(82, 38); c.lineTo(124, 64); c.lineTo(82, 90); c.fill(); });
  const calor = [-32, -4, 24].flatMap((y) => [1, -1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.022), new THREE.MeshBasicMaterial({ map: tCalor, transparent: true, depthTest: false, side: THREE.DoubleSide })); if (s < 0) m.rotation.z = Math.PI; m.renderOrder = 9; m.visible = false; cena.add(m); return { m, y, s }; }));
  // Na bobina de perto: a seta da corrente nas voltas do fio, e o clarão no vão quando um ímã dá lugar ao outro.
  const setaBobina = (() => { const g = new THREE.Group(), cor = chapado(VAI), borda = chapado(0xffffff); for (const [mat, s, o] of [[borda, 1, 10], [cor, 0, 11]] as const) { const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.0011 + 0.0005 * s, 0.0011 + 0.0005 * s, 0.008 + 0.001 * s, 16), mat), bico = new THREE.Mesh(new THREE.ConeGeometry(0.0028 + 0.001 * s, 0.006 + 0.002 * s, 20), mat); haste.position.y = -0.003; bico.position.y = 0.0035; haste.renderOrder = bico.renderOrder = o; g.add(haste, bico); } g.position.copy(V(BOBINA)); g.visible = false; cena.add(g); return { g, cor, borda }; })();
  const HEX = (c: number) => `#${c.toString(16).padStart(6, '0')}`, claroes = [VAI, VOLTA].map((c) => { const s = clarao(HEX(c), 0.007); s.position.copy(V(VAO)); cena.add(s); return s; });
  const picos = Array.from({ length: ALT.dentes }, (_, k) => { const s = clarao(HEX(VAI), 0.009), a = (2 * Math.PI * k) / ALT.dentes; s.position.copy(V([48 * Math.cos(a), 48 * Math.sin(a), 15])); cena.add(s); return s; });

  // ---------- Estado ----------
  const estado = { t: 0, teta0: 0, passo: 0, livre: false, guiado: true, tocando: true, historia: 'onda' as Historia, rpm: 4000, farol: true, ventoinha: true, falha: 'nenhuma' as FalhaElet, ver: 'tudo' as Ver, vista: 'geral' as NomeVista, painel: undefined as Painel | undefined, ex: 0, exAlvo: 0, nomes: true, camSolta: false, quente: true, ate: null as number | null };
  const controles = (): Controles => ({ historia: estado.historia, rpm: estado.rpm, farol: estado.farol, ventoinha: estado.ventoinha, falha: estado.falha, demora: estado.guiado && estado.historia === 'onda' ? PASSOS[estado.passo].demora : undefined, teta0: estado.teta0 });
  const soltarCam = () => { estado.camSolta = true; }; est.renderer.domElement.addEventListener('pointerdown', soltarCam); est.renderer.domElement.addEventListener('wheel', soltarCam, { passive: true });

  const ida = deslize(camera, ctl); let agora_: InstanteElet = instante(0, controles());
  /** Números da tela na saída de uma troca: as barras andam até o valor novo. */
  let de = { rpm: 4000, alternador: 0, consumo: 0, saldo: 0, vazio: 0, saida: 0 }, tela = { ...de }; const desvio = { x: 0, y: 0, dx: 0, dy: 0 };
  let saiuAberto = false;   // os fios só voltam quando o alternador já fechou
  const deslizar = () => { if (!vivas.length || estado.quente) return; ida.guardar(vivas); saiuAberto = Math.max(agora_.abre, estado.ex) > 0.05; de = { ...tela }; desvio.dx = desvio.x; desvio.dy = desvio.y; };   // na primeira abertura não há de onde sair
  /** Troca de história sem mexer no rotor: o ângulo de agora vira o ponto de partida. `fase`: acerta `t` com o ímã que está na frente (até 30 graus, percorridos na troca). */
  const contar = (historia: Historia, t: number, fase: boolean) => {
    const teta = agora_.teta; estado.historia = historia; estado.t = t; estado.teta0 = 0; estado.ate = null;
    const t0 = teta - instante(t, controles()).teta, passo = 60 * G; estado.teta0 = fase ? Math.round(t0 / passo) * passo : t0;
  };

  // ---------- Controles: a linha do tempo é o primeiro ----------
  const botao = (rot: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'alt-botao'; b.textContent = rot; b.addEventListener('click', f); return b; };
  const slider = (rot: string, min: number, max: number, passo: number, v: number, fmt: (x: number) => string, aoMudar: (x: number) => void, onde: HTMLElement) => {
    const lab = h('label'), out = h('output'), i = document.createElement('input'); lab.append(h('span', {}, rot), out, i);
    Object.assign(i, { type: 'range', min: String(min), max: String(max), step: String(passo) }); i.value = String(v);
    const mostra = () => { out.textContent = fmt(Number(i.value)); }; i.addEventListener('input', () => { mostra(); aoMudar(Number(i.value)); }); onde.append(lab); mostra();
    return (x: number) => { i.value = String(x); mostra(); };
  };
  const marca = (rot: string, v: boolean, f: (x: boolean) => void, onde: HTMLElement) => { const lab = h('label', { class: 'marca' }), i = document.createElement('input'); i.type = 'checkbox'; i.checked = v; i.addEventListener('change', () => f(i.checked)); lab.append(i, h('span', {}, rot)); onde.append(lab); return (x: boolean) => { i.checked = x; }; };
  const linha = () => { const d = h('div'); d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center'; return d; };
  const tocarOuNao = (x: boolean) => { estado.tocando = x; tocar.textContent = x ? 'Pausar' : 'Tocar'; poeGirar(x); };
  const barraDe = () => (estado.livre || !estado.guiado ? (estado.historia === 'onda' ? 1 : 1) : PASSOS[estado.passo].barra);
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input'); Object.assign(tempo, { type: 'range', min: '0', max: '1', step: '0.001' }); rotTempo.append(h('span', {}, 'Linha do tempo: arraste'), saidaTempo, tempo);
  tempo.addEventListener('input', () => { const b = barraDe(); estado.ate = null; estado.t = Math.floor(estado.t / b) * b + Math.min(0.9999, Number(tempo.value)) * b; tocarOuNao(false); });
  const marcos = linha(), poeMarcos = () => {
    marcos.replaceChildren(); const p = PASSOS[estado.passo], onde: [string, number][] = estado.livre ? (estado.ver === 'regulador' ? [] : MARCOS_BOBINA) : p.marcos, hist = estado.livre ? 'onda' : p.historia;
    // O rotor anda até o instante pedido e para ali; nada salta.
    for (const [rot, t] of onde) marcos.append(botao(rot, () => { if (estado.historia !== hist) contar(hist, 0, false); const b = barraDe(), base = Math.floor(estado.t / b) * b + t; estado.ate = base >= estado.t - 1e-6 ? base : base + b; if (hist !== 'onda' || b > 1) estado.ate = base; tocarOuNao(false); }));
  };
  const tocar = botao('Pausar', () => { estado.ate = null; tocarOuNao(!estado.tocando); });
  const eSe = botao('', () => { const f = PASSOS[estado.passo].falha!; deslizar(); estado.falha = estado.falha === f.qual ? 'nenhuma' : f.qual; rotuloSe(); tocarOuNao(true); });
  const rotuloSe = () => { const f = PASSOS[estado.passo].falha; eSe.hidden = !f || estado.livre || !estado.guiado; if (f) eSe.textContent = estado.falha === f.qual ? 'Voltar ao normal' : f.botao; };
  const l1 = linha(); l1.append(tocar, marcos, eSe); comando.append(rotTempo, l1);
  const poeRpm = slider('Rotação do motor', GIRO_MIN, GIRO_MAX, 100, 4000, (x) => `${num(x, 0)} voltas por minuto`, (x) => { if (estado.historia === 'regula' || estado.historia === 'estrada') contar('onda', 0, false); estado.rpm = x; }, comando);
  const l2 = linha(), poeFarol = marca('Farol ligado', true, (x) => { estado.farol = x; }, l2), poeVent = marca('Ventoinha do radiador ligada', true, (x) => { estado.ventoinha = x; }, l2);
  const poeGirar = marca('Motor girando', true, (x) => { estado.ate = null; tocarOuNao(x); }, l2); marca('Nomes das peças', true, (x) => { estado.nomes = x; }, l2);
  /** A pessoa escolheu o que ver: a cena sai do roteiro do passo, sem sair do passeio. */
  const soltarPasso = (ver: Ver, vista: NomeVista, painel?: Painel) => { deslizar(); if (estado.historia === 'monta') contar('onda', 0, false); Object.assign(estado, { guiado: false, ver, vista, painel, camSolta: false, falha: 'nenhuma' }); selVer.value = ver; rotuloSe(); };
  const poeEx = slider('Vista explodida do alternador', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { const abrir = x > 0; if (estado.guiado || abrir !== estado.exAlvo > 0) { const ex = agora_.abre || estado.ex; soltarPasso(abrir ? 'alternador' : 'tudo', abrir ? 'aberta' : 'geral', abrir ? undefined : LIVRE.tudo.painel); estado.ex = ex; } estado.exAlvo = x; }, comando);
  const selVer = (() => { const lab = h('label', { class: 'marca' }), s = document.createElement('select'); s.innerHTML = [['tudo', 'O caminho inteiro'], ['alternador', 'O alternador, de frente'], ['regulador', 'O regulador, de perto']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => { const v = s.value as Ver, ex = agora_.abre || estado.ex; soltarPasso(v, LIVRE[v].vista, LIVRE[v].painel); estado.ex = ex; estado.exAlvo = 0; poeEx(0); if (estado.livre) poeMarcos(); }); lab.append(h('span', {}, 'O que ver'), s); l2.append(lab); return s; })();
  comando.append(l2); const frase = h('p', { class: 'frase responde' }); comando.append(frase);

  // ---------- Pé do palco: rotação e legenda de cores ----------
  const cRot = h('div'), cLeg = h('div'); pe.append(cRot, cLeg);
  cRot.innerHTML = `<span>Rotação do motor: <b class="r" style="font-variant-numeric:tabular-nums"></b> voltas/min</span><div class="alt-regua"><i></i></div>`;
  const rTxt = cRot.querySelector('.r')!, rBarra = cRot.querySelector('i')!;
  const LEG_CARGAS = `Setas: ${verde('verde')}, corrente do alternador; ${verm('vermelho')}, da bateria; ${cinza('cinza')}, a volta pelo metal da moto.`, LEG_BOBINA = `Corrente: ${lar('laranja')}, num sentido; ${azul('azul')}, no outro; sem cor, zero.`;
  const LEG: Record<NomeVista, string> = { geral: LEG_CARGAS, saindo: LEG_CARGAS, aberta: `Seta cinza: o giro. Ímãs: <b style="color:var(--cor-norte)">roxo</b>, norte; lilás, sul (cores do desenho).`, folga: `Ímãs: <b style="color:var(--cor-norte)">roxo</b>, norte; lilás, sul. <span class="responde">Faixa amarela: a folga</span> (cores do desenho).`, frente: LEG_BOBINA, bobina: LEG_BOBINA, regulador: `Na entrada: ${lar('laranja')}, num sentido; ${azul('azul')}, no outro. Na saída: ${verde('verde')}. ${cinza('Cinza')}: a volta pelo metal.` };

  // ---------- Gráficos e esquemas (ligados ao mesmo instante) ----------
  const GW = 340, X0 = 44, X1 = GW - 8, JAN = 60;       // janela: 60 graus de giro para cada lado do agora
  const gx = (g: number) => X0 + ((g + JAN) / (2 * JAN)) * (X1 - X0), txt = (x: number, y: number, t: string, extra = '') => `<text x="${x}" y="${y}" font-size="10" fill="currentColor" ${extra}>${t}</text>`;
  const eixos = (y0: number, y1: number, rot: [number, string][]) => { const m = (y0 + y1) / 2, k = (y1 - y0) / 2; return rot.map(([v, t]) => `<line x1="${X0}" x2="${X1}" y1="${m - v * k}" y2="${m - v * k}" stroke="currentColor" opacity="${v ? 0.18 : 0.6}"/>${txt(X0 - 4, m - v * k + 3.5, t, 'text-anchor="end"')}`).join(''); };
  const eixoX = (y: number) => [-60, -30, 0, 30, 60].map((g) => txt(gx(g), y, g === 0 ? 'agora' : `${g > 0 ? '+' : '−'}${Math.abs(g)}°`, `text-anchor="${g === 60 ? 'end' : 'middle'}"${g === 0 ? ' font-weight="700"' : ''}`)).join('') + txt((X0 + X1) / 2, y + 13, 'giro do rotor, em graus', 'text-anchor="middle"');
  const agoraL = (y0: number, y1: number) => `<line x1="${gx(0)}" x2="${gx(0)}" y1="${y0}" y2="${y1}" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 2"/>`;
  const curva = (f: (t: number) => number, teta: number, y0: number, y1: number) => { const m = (y0 + y1) / 2, k = (y1 - y0) / 2; let d = ''; for (let i = 0; i <= 96; i++) { const g = -JAN + (2 * JAN * i) / 96; d += `${i ? 'L' : 'M'}${gx(g).toFixed(1)} ${(m - k * f(teta + g * G)).toFixed(1)}`; } return d; };
  const svg = (H: number, dentro: string, nome: string, W = GW) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${nome}">${dentro}</svg>`, caixa = (x: string) => `<div class="alt-caixa">${x}</div>`, fio = (f: number) => `var(--cor-fio${f + 1})`, PCT: [number, string][] = [[1, '100 %'], [0, '0'], [-1, '−100 %']];
  const ponto = (c: string, cor = 'currentColor') => `<circle class="${c}" r="5" fill="${cor}" stroke="var(--papel)" stroke-width="1.5"/>`, linhas3 = (gr: number) => [0, 1, 2].map((i) => `<path class="o${i}" fill="none" stroke="${fio(i)}" stroke-width="${gr}"/>`).join('');
  // Seis diodos: cada fio tem um para a saída e um para a volta. O que conduz acende, com o trecho do caminho dele.
  const diodo = (x: number, y: number, c: string) => `<g class="${c}" stroke="currentColor" fill="currentColor"><path d="M${x - 8} ${y + 7}H${x + 8}L${x} ${y - 6}Z"/><path d="M${x - 8} ${y - 7}H${x + 8}" stroke-width="2.5"/></g>`;
  const esquema = svg(134, `<path d="M50 14H196M50 120H196" stroke="currentColor" stroke-width="2" fill="none"/><path d="M208 14l-13 -7v14z" fill="var(--cor-recebe)"/><path d="M183 120l13 -7v14z" fill="var(--cor-retorno)"/>${txt(216, 34, 'saída', 'text-anchor="end"')}${txt(216, 110, 'metal', 'text-anchor="end"')}`
    + [0, 1, 2].map((f) => { const x = 74 + 40 * f, y = 51 + 16 * f; return `<path d="M${x} 14V120M8 ${y}H${x}" stroke="${fio(f)}" stroke-width="1.6" fill="none" opacity="0.6"/><path class="ca${f}" d="M${x} ${y}V14H196" fill="none" stroke="var(--cor-recebe)" stroke-width="4" opacity="0"/><path class="cb${f}" d="M${x} ${y}V120" fill="none" stroke="var(--cor-recebe)" stroke-width="4" opacity="0"/><circle cx="${x}" cy="${y}" r="3" fill="${fio(f)}"/><path class="s${f}" d="M-8 -6L8 0L-8 6Z" stroke="var(--papel)"/>${txt(4, y - 4, String(f + 1), `font-weight="700" style="fill:${fio(f)}"`)}${diodo(x, 32, `da${f}`)}${diodo(x, 104, `db${f}`)}`; }).join(''), 'Três fios entram; seis diodos', 220);
  // Tensão: duas barras e as duas curvas, na mesma régua.
  const VY0 = 12, VY1 = 128, VX0 = 168, VX1 = 334, BX = [34, 92];
  const tensao = svg(158, '<g class="regua"></g>' + BX.map((x, i) => `<rect x="${x}" y="${VY0}" width="34" height="${VY1 - VY0}" fill="currentColor" opacity="0.07"/><rect class="b${i}" x="${x}" width="34" fill="${i ? 'var(--cor-recebe)' : 'var(--suave)'}"/><text class="n${i}" x="${x + 17}" font-size="11" font-weight="700" fill="currentColor" text-anchor="middle"></text>`).join('')
    + `${txt(51, 140, 'alternador', 'text-anchor="middle" font-weight="700"')}${txt(51, 151, 'sozinho', 'text-anchor="middle" font-weight="700"')}${txt(109, 140, 'saída do', 'text-anchor="middle" font-weight="700"')}${txt(109, 151, 'regulador', 'text-anchor="middle" font-weight="700"')}<path class="c0" fill="none" stroke="var(--suave)" stroke-width="1.4" opacity="0.35"/><path class="d0" fill="none" stroke="var(--suave)" stroke-width="3"/><path class="d1" fill="none" stroke="var(--cor-recebe)" stroke-width="3"/>${ponto('q0', 'var(--suave)')}${ponto('q1', 'var(--cor-recebe)')}<line class="teto" x1="28" x2="${VX1}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 3"/><g class="giros-x"></g>`, 'Tensão do alternador sozinho e da saída do regulador, conforme a rotação');
  // Corrente: uma barra para cada um, na mesma régua (ampères), com zero comum.
  const PZ = 142, PA = 9.4, barraA = (y: number, nome: string, dentro: string, c: string) => `${txt(4, y, nome, 'font-weight="700" style="font-size:12px"')}<rect x="8" y="${y + 5}" width="322" height="15" fill="currentColor" opacity="0.06"/>${dentro}<text class="${c}" x="${GW - 6}" y="${y}" font-size="12" font-weight="700" fill="currentColor" text-anchor="end"></text>`;
  const barras = svg(140, barraA(12, 'Alternador', '<rect class="a0" y="17" height="15" fill="var(--cor-recebe)"/><rect class="a1" y="17" height="15" fill="var(--cor-recebe)" opacity="0.5"/>', 'ta') + barraA(50, 'Consumo', '<rect class="g0" y="55" height="15" fill="var(--cor-recebe)"/><rect class="g1" y="55" height="15" fill="var(--cor-cede)"/>', 'tg') + barraA(88, 'Bateria', '<path class="bt"/>', 'tb')
    + `<line x1="${PZ}" x2="${PZ}" y1="14" y2="112" stroke="currentColor" stroke-width="1.5"/>${[-10, 0, 10, 20].map((i) => txt(PZ + i * PA, 125, `${i < 0 ? '−' : ''}${Math.abs(i)}${i === 20 ? ' A' : ''}`, 'text-anchor="middle"')).join('')}`, 'Corrente do alternador, do consumo e da bateria');
  const rx = (n: number) => X0 + ((n - GIRO_MIN) / (GIRO_MAX - GIRO_MIN)) * (X1 - X0), ry = (i: number) => 112 - (i / 20) * 104, GIROS = Array.from({ length: 86 }, (_, i) => GIRO_MIN + i * 100), CORR = GIROS.map((n) => estadoElet(n, true, true).alternador);
  const nota = (x: string) => `<small class="responde">${x}</small>`;
  const HTML: Record<Painel, string> = {
    uma: caixa(`<b>Corrente na bobina de perto</b>${svg(134, eixos(8, 84, [[1, 'vai'], [0, '0'], [-1, 'volta']]) + '<g class="polos"></g><path class="o0" fill="none" stroke="currentColor" stroke-width="2.4"/>' + agoraL(4, 106) + ponto('p0') + eixoX(118), 'Corrente e ímã na frente da bobina, conforme o giro')}${nota('A faixa roxa diz qual ímã está na frente da bobina. A corrente é zero com o ímã bem na frente e máxima na troca de um ímã pelo outro.')}`),
    tres: caixa(`<b>Corrente em cada fio</b>${svg(134, eixos(12, 104, PCT) + linhas3(2.6) + '<g class="terco"></g>' + agoraL(8, 108) + [0, 1, 2].map((i) => ponto(`p${i}`, fio(i))).join('') + eixoX(118), 'Três ondas, uma para cada fio')}`)
      + caixa(`${svg(70, [0, 1, 2].map((f) => { const y = 4 + 19 * f; return `${txt(4, y + 11, `Fio ${f + 1}`, `font-weight="700" style="fill:${fio(f)};font-size:12px"`)}<rect x="48" y="${y}" width="284" height="14" fill="currentColor" opacity="0.07"/><rect class="b${f}" y="${y}" height="14"/>`; }).join('') + `<line x1="190" x2="190" y1="1" y2="59" stroke="currentColor" stroke-width="1.5"/>${txt(48, 69, 'volta')}${txt(190, 69, '0', 'text-anchor="middle"')}${txt(332, 69, 'vai', 'text-anchor="end"')}`, 'Quanto cada fio leva agora')}${nota('Acima de zero a corrente vai para o regulador; abaixo, volta. As ondas são iguais, separadas por um terço de onda.')}`),
    reg: caixa(`<b>Tensão, em volts</b>${tensao}`) + `<div class="alt-dupla">${caixa(`<b>Seis diodos</b>${esquema}`)}<div class="alt-caixa alt-ondas"><b>Entrada: três fios</b>${svg(58, eixos(5, 51, PCT) + linhas3(3) + agoraL(2, 55), 'Corrente nos três fios da entrada')}<b>Saída: um fio</b>${svg(58, eixos(5, 51, PCT) + '<path class="saida" fill="none" stroke="var(--cor-recebe)" stroke-width="4"/>' + agoraL(2, 55), 'Corrente no fio de saída')}</div></div>${nota('Verde no esquema: conduz agora. Cada diodo só deixa passar no sentido da ponta. Alternador sozinho: a tensão pela conta da E012, sem nada ligado nele.')}`,
    giro: caixa(`<b>Corrente, em ampères</b>${barras}`) + caixa(`<b>Corrente do alternador conforme a rotação</b>${svg(142, '<path class="falta" opacity="0.35" fill="var(--cor-cede)"/><path class="sobra" opacity="0.28" fill="var(--cor-recebe)"/>' + [0, 5, 10, 15, 20].map((i) => `<line x1="${X0}" x2="${X1}" y1="${ry(i)}" y2="${ry(i)}" stroke="currentColor" opacity="${i ? 0.15 : 0.6}"/>${txt(X0 - 4, ry(i) + 3.5, `${i}${i === 20 ? ' A' : ''}`, 'text-anchor="end"')}`).join('') + [2000, 4000, 6000, 8000].map((n) => txt(rx(n), 124, num(n, 0), 'text-anchor="middle"')).join('') + txt((X0 + X1) / 2, 138, 'voltas do motor por minuto', 'text-anchor="middle"')
      + `<path class="alt" d="${GIROS.map((n, i) => `${i ? 'L' : 'M'}${rx(n).toFixed(1)} ${ry(CORR[i]).toFixed(1)}`).join('')}" fill="none" stroke="var(--cor-recebe)" stroke-width="2.6"/><line class="gasto" x1="${X0}" x2="${X1}" stroke="currentColor" stroke-width="2" stroke-dasharray="6 3"/>${txt(X1 - 2, ry(18) - 5, 'alternador', 'text-anchor="end" font-weight="700"')}<text class="gastoT" x="${X1 - 2}" font-size="10" font-weight="700" fill="currentColor" text-anchor="end">consumo</text>${ponto('agora')}`, 'Corrente do alternador e consumo, conforme a rotação')}${nota('Verde-claro: sobra, e vai para a bateria. Vermelho: falta, e a bateria cede.')}`),
  };
  interface Quadro { d: HTMLElement; vis: number; q: (s: string) => SVGElement; cache: Map<string, SVGElement> }
  const quadros = Object.fromEntries((Object.keys(HTML) as Painel[]).map((p) => { const d = h('div', {}, HTML[p]); d.style.display = 'none'; coluna.append(d); const cache = new Map<string, SVGElement>(); return [p, { d, vis: 0, cache, q: (s: string) => { let e = cache.get(s); if (!e) { e = d.querySelector<SVGElement>(s)!; cache.set(s, e); } return e; } }]; })) as Record<Painel, Quadro>;
  const por = (e: SVGElement, a: Record<string, string | number>) => { for (const k in a) e.setAttribute(k, typeof a[k] === 'number' ? (a[k] as number).toFixed(1) : (a[k] as string)); };
  function desenharPainel(p: Painel, s: InstanteElet, n: typeof tela) {
    const { q } = quadros[p], { teta, w } = s, mudo = estado.falha === 'semCorrente';
    if (p === 'giro') {
      const alt = n.alternador, gasto = n.consumo, junto = Math.min(alt, gasto), x = (i: number) => PZ + i * PA, b = n.saldo, c = b < 0 ? -1 : 1, L = Math.abs(b) * PA, bico = Math.min(10, L);
      por(q('.a0'), { x: PZ, width: junto * PA }); por(q('.a1'), { x: x(junto), width: (alt - junto) * PA }); por(q('.g0'), { x: PZ, width: junto * PA }); por(q('.g1'), { x: x(junto), width: (gasto - junto) * PA });
      por(q('.bt'), { d: `M${PZ} 93H${(PZ + c * (L - bico)).toFixed(1)}L${(PZ + c * L).toFixed(1)} 100.5L${(PZ + c * (L - bico)).toFixed(1)} 108H${PZ}Z`, fill: c < 0 ? 'var(--cor-cede)' : 'var(--cor-recebe)' });
      q('.ta').textContent = A(alt); q('.tg').textContent = A(gasto); q('.tb').textContent = sinal(b);
      const area = (f: (n: number) => boolean) => { const I = GIROS.map((_, i) => i).filter((i) => f(GIROS[i])); return I.length > 1 ? `${I.map((i, k) => `${k ? 'L' : 'M'}${rx(GIROS[i]).toFixed(1)} ${ry(CORR[i]).toFixed(1)}`).join('')}L${rx(GIROS[I[I.length - 1]]).toFixed(1)} ${ry(gasto).toFixed(1)}L${rx(GIROS[I[0]]).toFixed(1)} ${ry(gasto).toFixed(1)}Z` : ''; };
      por(q('.falta'), { d: mudo ? `M${X0} ${ry(0)}H${X1}V${ry(gasto)}H${X0}Z` : area((r) => r <= s.e.inicio) }); por(q('.sobra'), { d: mudo ? '' : area((r) => r >= s.e.inicio) }); q('.alt').style.opacity = mudo ? '0.25' : '1';
      por(q('.gasto'), { y1: ry(gasto), y2: ry(gasto) }); por(q('.gastoT'), { y: ry(gasto) + 12 }); por(q('.agora'), { cx: rx(Math.max(GIRO_MIN, n.rpm)), cy: ry(alt), fill: b < 0 ? 'var(--cor-cede)' : 'var(--cor-recebe)' }); return;
    }
    const [y0, y1] = p === 'uma' ? [8, 84] : p === 'tres' ? [12, 104] : [5, 51], m = (y0 + y1) / 2, k = (y1 - y0) / 2;
    for (const f of p === 'uma' ? [0] : [0, 1, 2]) {
      por(q(`.o${f}`), { d: curva((t) => onda(f, t), teta, y0, y1) }); if (p === 'reg') continue;
      por(q(`.p${f}`), { cx: gx(0), cy: m - k * w[f], ...(p === 'uma' ? { fill: Math.abs(w[f]) < 0.08 ? 'var(--suave)' : w[f] > 0 ? 'var(--cor-vai)' : 'var(--cor-volta)' } : { r: 4.5 + 3.5 * Math.max(0, w[f] * 4 - 3) }) });
      if (p === 'tres') { const L = Math.abs(w[f]) * 142; por(q(`.b${f}`), { x: w[f] < 0 ? 190 - L : 190, width: L, fill: w[f] < 0 ? 'var(--cor-volta)' : 'var(--cor-vai)' }); }
    }
    if (p === 'uma') {                                              // o ímã que está na frente da bobina 0 ao longo do giro: troca a cada 30 graus
      let r = ''; const g0 = (((teta / G) % 60) + 60) % 60; for (let i = -4; i <= 4; i++) { const c = 30 * i - g0, a = Math.max(-JAN, c - 15), b = Math.min(JAN, c + 15); if (b - a > 0.5) r += `<rect x="${gx(a).toFixed(1)}" y="90" width="${(gx(b) - gx(a)).toFixed(1)}" height="15" fill="${i % 2 ? 'var(--cor-sul)' : 'var(--cor-norte)'}" stroke="var(--papel)"/>${b - a > 9 ? `<text x="${gx((a + b) / 2).toFixed(1)}" y="101.5" text-anchor="middle" font-size="11" font-weight="700" fill="${i % 2 ? '#3d2363' : '#fff'}">${i % 2 ? 'S' : 'N'}</text>` : ''}`; } q('.polos').innerHTML = r;
    }
    if (p === 'tres') {                                             // distância entre o pico do fio 1 e o do fio 2: um terço de onda
      const g1 = 15 - (((teta / G) % 60) + 60) % 60, c = g1 < -30 ? g1 + 60 : g1, a = gx(c), b = gx(c + 20); q('.terco').innerHTML = `<path d="M${a} 6V11M${a} 8.5H${b}M${b} 6V11" stroke="currentColor" stroke-width="1.5" fill="none"/>${b < X1 - 62 ? txt(b + 4, 10, '1/3 de onda', 'stroke="var(--papel)" stroke-width="3" paint-order="stroke"') : ''}`;
    }
    if (p !== 'reg') return;
    por(q('.saida'), { d: curva(retificada, teta, 5, 51) });
    for (const f of [0, 1, 2]) {
      for (const [d, c, i] of [[`.da${f}`, `.ca${f}`, w[f]], [`.db${f}`, `.cb${f}`, -w[f]]] as const) { const g = q(d); g.style.color = i > 0.02 ? 'var(--cor-recebe)' : ''; g.style.opacity = i > 0.02 ? '1' : '0.3'; q(c).style.opacity = String(Math.max(0, Math.min(0.85, i))); }
      const e = 0.35 + 0.75 * Math.abs(w[f]); por(q(`.s${f}`), { transform: `translate(${34 + 5 * Math.sin(vaivem(f, teta) / 6)} ${51 + 16 * f}) scale(${(w[f] < 0 ? -e : e).toFixed(2)} ${e.toFixed(2)})`, fill: w[f] < 0 ? 'var(--cor-volta)' : 'var(--cor-vai)' });
    }
    const topoV = Math.max(90, n.vazio * 1.08), maxR = Math.max(REGULA_RPM[1], n.rpm), vy = (v: number) => VY1 - (v / topoV) * (VY1 - VY0), vx = (r: number) => VX0 + ((r - GIRO_MIN) / (maxR - GIRO_MIN)) * (VX1 - VX0);
    [n.vazio, n.saida].forEach((v, i) => { por(q(`.b${i}`), { y: vy(v), height: VY1 - vy(v) }); const t = q(`.n${i}`); por(t, { y: vy(v) - 4 }); t.textContent = num(v, i ? 1 : 0); });
    const fora = estado.falha === 'naoLimita'; por(q('.b1'), { fill: fora ? 'var(--cor-cede)' : 'var(--cor-recebe)' }); por(q('.d1'), { stroke: fora ? 'var(--cor-cede)' : 'var(--cor-recebe)' }); por(q('.q1'), { fill: fora ? 'var(--cor-cede)' : 'var(--cor-recebe)' });
    q('.regua').innerHTML = [0, 20, 40, 60, 80, 100, 120].filter((v) => v <= topoV).map((v) => `<line x1="28" x2="${VX1}" y1="${vy(v).toFixed(1)}" y2="${vy(v).toFixed(1)}" stroke="currentColor" opacity="${v ? 0.14 : 0.6}"/>${txt(24, +(vy(v) + 3.5).toFixed(1), String(v), 'text-anchor="end"')}`).join('');
    q('.giros-x').innerHTML = `${[2000, 4000, 6000, 8000].filter((r) => r <= maxR).map((r) => txt(+vx(r).toFixed(1), 140, num(r, 0), `text-anchor="${r >= maxR - 300 ? 'end' : 'middle'}"`)).join('')}${txt((VX0 + VX1) / 2, 153, 'voltas do motor por minuto', 'text-anchor="middle"')}<text x="${VX1}" y="${(vy(VREG) + 12).toFixed(1)}" font-size="10" font-weight="700" fill="currentColor" text-anchor="end">${num(VREG, 1)} V</text>`; por(q('.teto'), { y1: vy(VREG), y2: vy(VREG) });
    const V0 = (r: number) => (n.rpm > 0 ? (n.vazio * r) / n.rpm : 0), S0 = (r: number) => (fora ? V0(r) : Math.min(V0(r), VREG)), traco = (f: (r: number) => number, ate: number) => { let d = ''; for (let i = 0; i <= 50; i++) { const r = GIRO_MIN + ((ate - GIRO_MIN) * i) / 50; d += `${i ? 'L' : 'M'}${vx(r).toFixed(1)} ${vy(f(r)).toFixed(1)}`; } return d; }, r1 = Math.max(GIRO_MIN, n.rpm);
    por(q('.c0'), { d: traco(V0, maxR) }); por(q('.d0'), { d: traco(V0, r1) }); por(q('.d1'), { d: traco(S0, r1) }); por(q('.q0'), { cx: vx(r1), cy: vy(n.vazio) }); por(q('.q1'), { cx: vx(r1), cy: vy(n.saida) });
  }

  // ---------- Câmera e área livre ----------
  const TAN = Math.tan(15 * G), estreita = () => palco.clientWidth < 560;
  /** Parte da largura que os gráficos ocupam em tela larga. */
  const FATIA = (p: Painel) => (p === 'reg' ? 0.51 : 0.43);
  function livre() {
    const w = palco.clientWidth, hh = palco.clientHeight, p = estado.painel, baixo = hh - pe.offsetHeight - 16, peq = estreita();
    if (peq) return { x0: 6, x1: w - 6, y0: estado.nomes ? 82 : 10, y1: baixo - (p ? quadros[p].d.offsetHeight + 8 : 0) };
    return { x0: 8, x1: p ? w * (1 - FATIA(p)) - 14 : w - 8, y0: estado.nomes ? 62 : 10, y1: baixo };
  }
  const doVista = (x: NomeVista): Olhar => {
    const l = livre(), [a, d, W, H] = (estreita() && x === 'aberta' ? VISTAS.abertaEmPe : estreita() && x === 'frente' ? VISTAS.frenteEmPe : VISTAS[x]) as Vista, pxmm = Math.min((l.x1 - l.x0) / W, Math.max(80, l.y1 - l.y0) / H), dist = palco.clientHeight / (2 * TAN * pxmm), alvo = V(a);
    return { alvo, pos: alvo.clone().addScaledVector(new THREE.Vector3(...d).normalize(), dist / 1000), up: new THREE.Vector3(0, 1, 0) };
  };
  /** Vista de agora: entre quais, quanto do caminho entre elas, e de qual são os nomes. */
  function vistaEm(): { a: NomeVista; b: NomeVista; u: number } {
    if (!estado.guiado || estado.livre) return { a: estado.vista, b: estado.vista, u: 0 };
    const p = PASSOS[estado.passo], f = p.historia === 'onda' ? estado.t : estado.t - Math.floor(estado.t), c = p.cam; if (estado.historia !== p.historia) { const v = c[c.length - 1][1]; return { a: v, b: v, u: 0 }; }
    let i = 0; while (i < c.length - 1 && f >= c[i + 1][0]) i++; if (i === c.length - 1) return { a: c[i][1], b: c[i][1], u: 0 };
    return { a: c[i][1], b: c[i + 1][1], u: suave((f - c[i][0]) / (c[i + 1][0] - c[i][0])) };
  }

  // ---------- O que aparece ----------
  const DO_REG = new Set(['regulador', 'chicote_regulador']), FIO_TERRA = new Set(['quadro', 'parafuso_terra_1', 'parafuso_terra_2']), FIOS_REG = new Set<NomeFio>(['fase_0', 'fase_1', 'fase_2', 'saida', 'terra_regulador']), FIOS_ALT = new Set<NomeFio>(['fase_0', 'fase_1', 'fase_2']);
  const mostra = (nome: string, u: number, aberta: boolean) => { const { ver } = estado, alt = PARTES_ELET[nome].arquivo === 'alternador';
    if (nome === 'tampa_magneto') return aberta && u > TAMPA_SOME; if (nome === 'carcaca' && ver === 'alternador' && !(aberta && u > 0.2)) return false;
    return ver === 'tudo' || (ver === 'alternador' ? alt : DO_REG.has(nome) || FIO_TERRA.has(nome)); };
  const fioVisivel = (n: NomeFio, u: number, perto: boolean) => u < 0.02 && !(estado.guiado && estado.historia === 'monta') && !(estado.exAlvo > 0) && !perto && (estado.ver === 'tudo' || (estado.ver === 'regulador' ? FIOS_REG : FIOS_ALT).has(n));
  const opaco = (m: THREE.Material, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };

  // ---------- Nomes ----------
  const spans = NOMES.map((n) => { const d = h('span', n.t === 'Folga' ? { class: 'responde' } : {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), tracar = chamadas(palco), tracos = palco.querySelector<SVGElement>('svg.chamadas')!, pa = new THREE.Vector3(); let visNomes = 0;
  function nomear(w: number, hh: number, u: number, vista: NomeVista) {
    const lista: Chamada[] = [], l = livre();
    NOMES.forEach((n, i) => {
      const d = spans[i], s = agora_; if (!n.v.includes(vista) || (n.larga && w < 760)) { d.style.display = 'none'; return; }
      const o = n.ex ? poseAberta(n.ex, 0, s.teta, u).o : [0, 0, 0], q: P3 = [n.em[0], n.em[1], n.em[2] + o[2]]; if (n.ex === 'chaveta') { const r = 11 + Math.hypot(o[0], o[1]); q[0] = -r * Math.sin(s.teta); q[1] = r * Math.cos(s.teta); }
      pa.copy(V(q)).project(camera); const x = ((pa.x + 1) / 2) * w, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > l.x1 || y < 0 || y > l.y1 + (n.solto ? 60 : 0)) { d.style.display = 'none'; return; } d.style.display = '';
      if (n.solto) { d.style.transform = `translate(${Math.max(4, x - d.offsetWidth / 2).toFixed(1)}px, ${Math.min(y, l.y1 - 18).toFixed(1)}px)`; return; }
      lista.push({ el: d, x, y });
    });
    tracar(lista, l.x1);
  }

  const leit = h('dl', { class: 'leituras f5 responde' }); let leitura = '', legAgora = '';
  function escrever(s: InstanteElet, vista: NomeVista) {
    const e = s.e, p = PASSOS[estado.passo], lenta = estado.guiado && !estado.livre ? p.lenta : 400, r = num(Math.round(tela.rpm / 100) * 100, 0); if (rTxt.textContent !== r) rTxt.textContent = r; rBarra.style.width = `${((tela.rpm / GIRO_MAX) * 100).toFixed(1)}%`;
    const falhou = estado.falha !== 'nenhuma', lg = `${falhou ? `${verm('Ilustração.')} ` : ''}${LEG[vista]} Na tela, ${num(lenta, 0)} vezes mais devagar.`; if (lg !== legAgora) cLeg.innerHTML = legAgora = lg;
    const lt = ([['Rotação do motor', `${num(e.rpm, 0)} voltas/min`], ['Vaivém da corrente', `${num(e.freq, 0)} vezes por segundo`], ['Corrente do alternador (conta do teste <a href="#E012">E012</a>)', A(e.alternador)], ['Farol e luzes', A(e.farol)], ['Ventoinha', A(e.ventoinha)], ['Central, painel e ABS', A(e.central)], ['Consumo', A(e.consumo)], ['Bateria', `${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}`], ['Passa a sobrar a partir de', `${num(e.inicio, 0)} voltas/min`], ['Tensão na saída do regulador', `${num(s.saida, 1)} V${falhou ? '' : ` (limite: ${num(VREG, 1)} V)`}`], ['Tensão do alternador sozinho', `${num(e.vazio, 0)} V`]] as const).map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''); if (lt !== leitura) leit.innerHTML = leitura = lt;
    const f = falhou && p.falha ? p.falha.aviso : e.saldo < 0 ? `O alternador dá ${A(e.alternador)} e o consumo pede ${A(e.consumo)}: a bateria cede os ${A(-e.saldo)} que faltam.` : `O alternador dá ${A(e.alternador)} e o consumo leva ${A(e.consumo)}: sobram ${A(e.saldo)} para a bateria.`; if (frase.textContent !== f) frase.textContent = f;
    const b = barraDe(), fr = estado.t / b - Math.floor(estado.t / b), w0 = s.w[0]; if (document.activeElement !== tempo || estado.tocando) tempo.value = String(fr);
    saidaTempo.textContent = estado.historia === 'monta' ? (s.abre > 0.98 ? 'aberto' : s.abre < 0.02 ? 'fechado' : fr < 0.7 ? 'fechando' : 'abrindo') : estado.historia !== 'onda' ? `${r} voltas/min` : Math.abs(w0) < 0.12 ? 'ímã na frente da bobina' : Math.abs(w0) > 0.95 ? 'troca de ímã' : w0 > 0 ? 'a corrente vai' : 'a corrente volta';
  }

  // ---------- Quadro: tudo sai do instante ----------
  let t0 = performance.now(), ultimo = 0;
  const M = new THREE.Matrix4(), cima = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3(), APAGADA = new THREE.Color(0x96979b), CV = new THREE.Color(VAI), CA = new THREE.Color(VOLTA), CR = new THREE.Color(RECEBE), CC = new THREE.Color(CEDE), preto = new THREE.Color(0);
  const FIO_DA_CARGA: [RegExp, NomeFio][] = [[/^farol/, 'farol'], [/^ventoinha/, 'ventoinha'], [/^central/, 'central'], [/bateria|borne_ma|borne_me/, 'fusivel_b'], [/fusivel/, 'fusivel_a']];
  function quadro(agora: number) {
    if (!el.isConnected) { est.descartar(); return; }
    // Palco ainda sem tamanho (página carregando): a conta da câmera daria infinito e não voltaria mais.
    if (!palco.clientWidth || !palco.clientHeight) { requestAnimationFrame(quadro); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora; const mudou = est.medir(), w = palco.clientWidth, hh = palco.clientHeight, p = PASSOS[estado.passo], conduz = estado.guiado && !estado.livre;
    ida.avancar(dt); const indo = ida.indo, k = ida.k;
    if (!indo && vivas.length) {                                     // o relógio só anda depois da chegada
      if (estado.ate !== null) { const d = estado.ate - estado.t; estado.t += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.12, 3 * Math.abs(d))); if (Math.abs(d) < 1e-6) estado.ate = null; }
      else if (estado.tocando) estado.t += dt * ritmo(estado.historia, estado.rpm, conduz ? p.lenta : 400);
    }
    if (estado.guiado) estado.ex = 0; else { estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo; }
    const s = instante(estado.t, controles()); agora_ = s; const e = s.e, u = Math.max(s.abre, estado.ex), aberta = u > 0.001, vv = vistaEm(), vista = vv.u < 0.5 ? vv.a : vv.b, perto = vista === 'bobina' || vista === 'folga', junto = !aberta && !(conduz && estado.historia === 'monta');
    const alvoN = { rpm: e.rpm, alternador: e.alternador, consumo: e.consumo, saldo: e.saldo, vazio: e.vazio, saida: s.saida }; for (const x of Object.keys(alvoN) as (keyof typeof alvoN)[]) tela[x] = indo ? de[x] + (alvoN[x] - de[x]) * k : alvoN[x];
    const acende = conduz && estado.passo === 0 && estado.historia === 'onda', chega = (n: NomeFio) => (acende ? chegada(n, estado.t) : 1), so = conduz && estado.passo === 2;

    for (const v of vivas) {
      const { nome, mat } = v, q = poseAberta(nome, v.k, s.teta, u); let a = q.a;
      if (nome === 'ventoinha_helice') a = estado.ventoinha && chega('ventoinha') >= 1 ? -s.setas.cargas * 4 : 0.3;
      M.makeRotationZ(a).setPosition(q.o[0] / 1000, q.o[1] / 1000, q.o[2] / 1000); if (indo) ida.pose(v, M); v.m.matrix.copy(M); v.m.matrixWorldNeedsUpdate = true;
      const quer = mostra(nome, u, aberta); v.vis = v.vis < 0 || estado.quente ? +quer : esmaecer(v.vis, quer, dt); v.m.visible = v.vis > 0.02;
      mat.color.copy(v.base); v.onda.forca = 0; mat.emissive.copy(preto); let vidro = PARTES_ELET[nome].vidro ?? 1;
      if (nome === 'bobina') {                                       // acesa com a cor do sentido; na bobina seguida de perto, as vizinhas quase não mudam
        const i = junto ? s.w[faseDoDente(v.k)] * (so && v.k !== 0 ? 0.16 : 1) : 0; if (junto) { mat.color.copy(APAGADA).lerp(i >= 0 ? CV : CA, Math.min(1, Math.abs(i) * 1.1)); mat.emissive.copy(mat.color).multiplyScalar(0.55 * i * i); }
      }
      const carga = FIO_DA_CARGA.find(([re]) => re.test(nome))?.[1];
      if (nome === 'regulador') { v.onda.entra.set(0.195, 0.067, 0); v.onda.frente = 0.14; v.onda.cor.copy(estado.falha === 'naoLimita' ? CC : CR); const f = acende ? Math.max(0, Math.min(1, estado.t - 0.8) * 2) : 1; v.onda.forca = estado.falha === 'naoLimita' ? Math.min(0.9, (s.saida - VREG) / 40) : 0.35 * Math.min(1, f) * Math.min(1, e.alternador / 6); }
      if (/bateria/.test(nome) && estado.ver === 'tudo') { v.onda.entra.set(0.2, 0.22, 0); v.onda.frente = 0.3; v.onda.cor.copy(e.saldo < 0 ? CC : CR); v.onda.forca = chega('fusivel_b') * Math.min(0.5, Math.abs(tela.saldo) / 7); }
      const ligado = estado.farol && chega('farol') >= 1; if (carga === 'farol') { if (ligado) mat.emissive.set(nome === 'farol_corpo' ? 0x4a3c10 : 0xffd75a); if (nome === 'farol_lente') vidro = ligado ? 0.55 : 0.3; }
      if (nome === 'central' && chega('central') >= 1) { v.onda.entra.set(-0.078, 0.168, 0); v.onda.frente = 0.1; v.onda.cor.copy(CR); v.onda.forca = 0.3; }
      if (indo) ida.cor(v); opaco(mat, vidro * v.vis); v.m.renderOrder = vidro < 1 ? 5 : 0; if (vidro < 1) mat.depthWrite = false;
    }
    const corre = (q: number) => (estado.quente ? 1 : q);
    for (const n of nomesFio) { const m = malhasFio[n], quer = fioVisivel(n, u, perto) && !(indo && saiuAberto && ida.u < 0.7), op = esmaecer((m.userData.vis as number | undefined) ?? 0, quer, corre(dt)); m.userData.vis = op; m.visible = op > 0.02; opaco(m.material, op); m.material.color.set(FIOS[n].cor === '#26292f' && document.documentElement.dataset.tema === 'escuro' ? '#6b7482' : FIOS[n].cor); }
    const daBateria = e.saldo < 0 ? -e.saldo / e.consumo : 0;       // parte do consumo que vem da bateria
    for (const f of filas) {
      const c = percursos[f.fio], fase = f.fio.startsWith('fase') ? Number(f.fio.slice(5)) : -1, ac = fase >= 0 ? s.w[fase] : null, ate = f.ate * chega(f.fio);
      const i = ac !== null ? 0 : f.fio === 'saida' ? e.alternador : f.fio.startsWith('fusivel') ? e.saldo : f.fio === 'farol' ? e.farol : f.fio === 'ventoinha' ? e.ventoinha : f.fio === 'menos' ? e.saldo : f.fio === 'terra_regulador' ? -e.alternador : f.fio === 'terra_farol' ? e.farol : f.fio === 'terra_ventoinha' ? e.ventoinha : e.central;
      const volta = f.fio === 'menos' || f.fio.startsWith('terra'), doAlt = f.fio === 'saida' || f.fio === 'terra_regulador', N = f.m.length, anda = Math.sign(i) * (doAlt ? s.setas.alternador : s.setas.cargas);
      f.vis = esmaecer(f.vis, fioVisivel(f.fio, u, perto) && !indo, dt * 1.6); for (const m of [...f.cores.values(), f.borda]) m.opacity = f.vis;
      f.m.forEach((m, j) => {
        // Nos três fios a corrente vai e volta: a seta anda para lá e para cá, no mesmo lugar, e some quando a corrente passa por zero.
        const x = ac === null ? ((((j + anda) % N) + N) % N / N) * f.ate : 14 + ((c.L - 26) * (j + 0.5)) / N + vaivem(fase, s.teta), forca = ac !== null ? (Math.abs(ac) < 0.06 ? 0 : 0.25 + 0.85 * Math.abs(ac)) : Math.min(1, Math.abs(i) / 1.2) * Math.max(0.15, Math.min(1, x / 9, (f.ate - x) / 9));
        m.visible = f.vis > 0.02 && forca > 0.02 && x <= ate; if (!m.visible) return;
        const { o, d } = noFio(c, x), sentido = ac !== null ? Math.sign(ac) || 1 : Math.sign(i); m.position.copy(V(o)); m.quaternion.setFromUnitVectors(cima, dv.set(...d).multiplyScalar(sentido).normalize()); m.scale.setScalar(forca);
        m.material = f.cores.get(ac !== null ? (ac >= 0 ? VAI : VOLTA) : volta ? CINZA : f.fio.startsWith('fusivel') ? (i < 0 ? CEDE : RECEBE) : f.fio !== 'saida' && ((j * 0.618 + 0.31) % 1) < daBateria ? CEDE : RECEBE)!;
      });
    }

    // Por cima das peças: cada grupo acende e apaga aos poucos, e só na chegada.
    const frente = junto && vista === 'frente', deFrente = frente || (junto && vista === 'bobina') || (vista === 'folga' && u < 0.02), quero: Record<string, boolean> = { giro: junto && (frente || vista === 'geral' || vista === 'saindo'), giroRotor: vista === 'aberta', giroEixo: vista === 'aberta', giroPerto: perto, vao: vista === 'folga' && u < 0.02, letras: deFrente, numeros: frente && estado.painel === 'tres', placas: frente && estado.painel === 'tres', marcada: frente && so };
    for (const [id, a] of acesos) { a.vis = esmaecer(a.vis, quero[id] && !indo, dt * 1.8); a.o.visible = a.vis > 0.02; for (const m of a.mats) m.opacity = a.vis; }
    giroEixo.position.z = -0.092 * u; giroRotor.position.z = 0; const peq = w < 500 ? 1.24 : 1;
    letras.forEach((o, j) => { const a = s.teta + (2 * Math.PI * j) / ALT.imas, r = perto ? 53.3 : 55.4; o.visible = perto || Math.cos(a - 140 * G) < 0.985; o.scale.setScalar(perto ? 0.0042 : 0.0074 * peq); o.position.copy(V([r * Math.cos(a), r * Math.sin(a), 16])); });
    numeros.forEach((o, j) => o.scale.setScalar(0.0064 * peq * (1 + 0.45 * Math.max(0, 4 * s.w[faseDoDente(j)] - 3)))); placas.forEach((o) => o.position.setX(estreita() ? 0.03 : 0.084)); placas.forEach((o, f) => o.scale.setScalar(0.0084 * (1 + 0.45 * Math.max(0, 4 * s.w[f] - 3))));
    const w0 = s.w[0], naBobina = so && junto && !indo && vista === 'bobina', forte = Math.abs(w0) < 0.07 ? 0 : 0.35 + 0.65 * Math.abs(w0);
    setaBobina.g.visible = naBobina && forte > 0; setaBobina.g.scale.set(forte, forte * Math.sign(w0 || 1), forte); setaBobina.cor.color.set(w0 >= 0 ? VAI : VOLTA);
    claroes.forEach((c, j) => { const f = Math.max(0, (j ? -w0 : w0) - 0.72) / 0.28; c.visible = so && junto && !indo && f > 0.02; c.material.opacity = f; c.scale.setScalar(0.009 + 0.009 * f); });
    picos.forEach((c, j) => { const f = Math.max(0, s.w[faseDoDente(j)] - 0.86) / 0.14; c.visible = frente && estado.painel === 'tres' && !indo && f > 0.02 && j !== 7;   /* o dente 7 está atrás do cabo */ c.material.opacity = 0.85 * f; });
    calor.forEach(({ m, y, s: lado }, j) => { const t = (((s.setas.cargas * 0.35 + j * 0.17) % 1) + 1) % 1; m.visible = junto && vista === 'regulador' && !indo && e.alternador > 0.5; m.position.copy(V([195 + lado * (53 + 14 * t), 5 + y, 12])); (m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, 5 * t, 2.6 * (1 - t)); });

    // Painéis: o que sai esmaece enquanto o outro espera a chegada.
    const yPe = pe.offsetHeight + 8 + (estreita() ? 5 : 8);
    for (const [nome, qd] of Object.entries(quadros) as [Painel, Quadro][]) {
      const quer = estado.painel === nome; qd.vis = Math.max(0, Math.min(1, qd.vis + (quer ? (indo && ida.u < 0.55 ? 0 : dt) : -dt) / 0.6)); const some = !quer && qd.vis < 0.02;
      qd.d.style.display = some ? 'none' : ''; if (some) continue; qd.d.style.opacity = qd.vis.toFixed(2); qd.d.style.width = `${estreita() ? w - 16 : w * FATIA(nome)}px`; if (estreita()) { qd.d.style.bottom = '0'; qd.d.style.top = ''; } else { qd.d.style.top = '0'; qd.d.style.bottom = ''; }
    }
    if (estreita()) { coluna.style.top = ''; coluna.style.bottom = `${yPe}px`; } else { coluna.style.bottom = ''; coluna.style.top = '8px'; }

    // Câmera: vai com o instante, a menos que a pessoa tenha pegado o desenho.
    const l = livre(), dx = w / 2 - (l.x0 + l.x1) / 2, dy = hh / 2 - (l.y0 + l.y1) / 2; if (indo && !estado.quente) { desvio.x = desvio.dx + (dx - desvio.dx) * k; desvio.y = desvio.dy + (dy - desvio.dy) * k; } else { const a = estado.quente ? 1 : Math.min(1, dt * 6); desvio.x += (dx - desvio.x) * a; desvio.y += (dy - desvio.y) * a; }
    if (!estado.camSolta) {
      const c = vv.u > 0 ? arco(doVista(vv.a), doVista(vv.b), vv.u) : doVista(vv.a);
      if (indo && !estado.quente) ida.olhar(c); else { const a = mudou || estado.quente || vv.u > 0 ? 1 : Math.min(1, dt * 6); ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.copy(c.up); if (vivas.length) estado.quente = false; }
    }
    camera.setViewOffset(w, hh, desvio.x, desvio.y, w, hh); ctl.update(); camera.updateMatrixWorld();
    const parada = !indo && (vv.u === 0 || vv.a === vv.b) && (u < 0.02 || u > 0.97); visNomes = Math.max(0, Math.min(1, visNomes + (estado.nomes && parada ? dt : -2 * dt) / 0.35)); rotulos.style.opacity = tracos.style.opacity = visNomes.toFixed(2); if (visNomes > 0) nomear(w, hh, u, vista);
    est.desenhar();
    if (agora - ultimo > 60) { ultimo = agora; escrever(s, vista); for (const nome of Object.keys(quadros) as Painel[]) if (quadros[nome].vis > 0 || estado.painel === nome) desenharPainel(nome, s, tela); }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio em perguntas ----------
  const irPara = (i: number) => {
    const p = PASSOS[i]; deslizar(); Object.assign(estado, { passo: i, livre: false, guiado: true, falha: 'nenhuma', ver: p.ver, painel: p.painel, rpm: p.rpm, farol: true, ventoinha: true, exAlvo: 0, camSolta: false });
    contar(p.historia, 0, true); poeRpm(p.rpm); poeFarol(true); poeVent(true); poeEx(0); selVer.value = p.ver; poeMarcos(); rotuloSe(); tocarOuNao(true);
  };
  const volta = passeio(PASSOS.map((p, i) => ({
    titulo: p.pergunta, texto: `<span class="alt-r">${p.opcoes.map((o, j) => `<button type="button" class="alt-opcao" data-r="${j}">${o}</button>`).join('')}</span><details><summary>Saiba mais</summary>${p.mais}</details>`, fazer: () => irPara(i),
  })), () => { deslizar(); Object.assign(estado, { livre: true, guiado: false, falha: 'nenhuma', ver: 'tudo', vista: 'geral', painel: 'giro', ex: agora_.abre || estado.ex, exAlvo: 0, camSolta: false }); contar('onda', 0, true); poeEx(0); selVer.value = 'tudo'; poeMarcos(); rotuloSe(); tocarOuNao(true); });
  volta.el.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-r]'); if (!b) return; const p = PASSOS[estado.passo], ok = Number(b.dataset.r) === p.certa;
    b.parentElement!.innerHTML = `<span class="responde"><b style="color:${ok ? 'var(--ok)' : 'var(--erro)'}">${ok ? 'Isso.' : 'Não é bem isso.'}</b> ${p.resposta}</span>`; palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, sobre = h('details', { class: 'fatos' }), cotas = h('details', { class: 'fatos' }), refs = h('details', { class: 'fatos referencias' }), fig = (a: string, l: string) => `<figure><img loading="lazy" src="${base}${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`;
  sobre.innerHTML = '<summary>Três perguntas para tentar antes, e o que este desenho é</summary><ol><li>Os ímãs giram e as bobinas ficam paradas. De onde vem a corrente, se nada encosta em nada?</li><li>Saem três fios do alternador, e a bateria só aceita corrente num sentido. O que precisa existir no meio do caminho?</li><li>Parado no sinal, com farol e ventoinha ligados: a bateria está enchendo ou esvaziando?</li></ol>'
    + '<p class="nota">As peças foram modeladas a partir das fotos dos manuais, do catálogo e de anúncios. <strong>Nada foi medido na moto</strong>. Os 18 dentes das bobinas foram contados numa foto; os 12 ímãs são supostos. As peças foram aproximadas para caberem numa cena, e o farol, a ventoinha e a central têm forma simples. As correntes vêm da conta da <a href="#E012">E012</a>. Os "e se" são ilustração, não ensaio. Arraste para girar, role para aproximar.</p>';
  cotas.innerHTML = '<summary>De onde vem cada medida (e o que é suposto)</summary><table><tbody>' + COTAS_ELET.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">O roxo dos ímãs, o laranja e o azul das bobinas e as cores das setas são do desenho. O amarelo dos três fios é o do diagrama. O vermelho da tampa da bateria é o da prancha.</p>';
  refs.innerHTML = '<summary>Fotos e pranchas de referência</summary><div class="figs">' + fig('catalogo/fotos/ug2-22.jpg', 'Catálogo UG2, prancha 22: rotor e estator') + fig('catalogo/fotos/PD402006-rota-1.jpg', 'Regulador PD402006, foto de anúncio') + fig('catalogo/fotos/DH201124-rota-1.jpg', 'Relé de partida DH201124, com o fusível, foto de anúncio') + fig('catalogo/fotos/ug2-50.jpg', 'Catálogo UG2, prancha 50: bateria') + fig('pecas/eletrica-circuito-carga.png', 'Diagrama do circuito de carga, nota de treinamento da FI') + '</div>';
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/eletrica.estator">estator</a>, <a href="#CAT/eletrica.rotor">rotor</a>, <a href="#CAT/eletrica.regulador">regulador</a>, <a href="#CAT/eletrica.bateria">bateria</a>. Veja também <a href="#F5-ELET/partida">a partida por dentro</a>.';
  visual.append(palco, volta.el, comando, leit, sobre, cotas, refs, liga);
  volta.comecar(); requestAnimationFrame(quadro);
}
