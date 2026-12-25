// O alternador por dentro (P56): a aula acontece dentro da moto translúcida, num movimento de câmera só, da moto até uma bobina.
// Uma linha do tempo (elet-viva2.ts), peças e fios no lugar deles (elet-moto.ts) e a corrente como na partida: a peça e o fio acendem.
// Três cores, uma para cada coisa: laranja, corrente do alternador; azul, corrente da bateria; roxo, magnetismo.
// A versão anterior (P46) está no git, até 25/12/2026. Esboços aprovados pelo dono: docs/lotes/esbocos-alternador/esbocos.html.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ALT, COTAS_ELET, ENTRADA_ELET, estadoElet, EXEMPLARES, faseDoDente, fluxo, GIRO_MAX, GIRO_MIN, LENTA_RPM, onda, PARTES_ELET, retificada, type ArquivoElet, type P3 } from '../pecas/elet-viva';
import { ALTA_RPM, instante, poseAberta, REGULA_RPM, ritmo, TAMPA_SOME, vaivem, type Controles, type Demora, type FalhaElet, type Historia, type InstanteElet } from '../pecas/elet-viva2';
import { balanco, chegadaMoto, conduz as conduzDiodo, conjuntoDe, DENTRO, DIODOS, ENTRE_CLAROES, FAROL_ACESO, FIOS_DENTRO, FIOS_MOTO, levar, MOTO, NA_MOTO, NESTA_CENA, NOMES_DENTRO, NOMES_FIO, travessia, type FioDentro, type FioMoto } from '../pecas/elet-moto';
import { suave } from '../pecas/partida-viva2';
import { h, num } from './comum';
import { arco, deslize, esmaecer, saidaVazia, type Deslizavel, type Olhar } from './deslize';
import { estudio, material, type Acabamento } from './estudio';
import { brilho, fioAceso, luz } from './fio-aceso';
import { chamadas, passeio, type Chamada } from './mecanismo';
import { motoFantasma } from './moto-fantasma';

const LARANJA = 0xff7a00, AZUL = 0x2f7fd6, FALHA = 0xd6281e, NORTE = 0x7a3fb5, SUL = 0xcdb9ec, VREG = ENTRADA_ELET.Vreg, G = Math.PI / 180;
/** Quanto o alternador avança para fora do motor quando abre (mm): o fundo fica no lugar, e as peças saem na direção de quem olha. */
const AVANCO = 150;
const A = (i: number) => `${num(i, 1)} A`, sinal = (i: number) => `${i < 0 ? '−' : '+'}${A(Math.abs(i))}`;
const lar = (x: string) => `<b style="color:var(--cor-recebe)">${x}</b>`, azul = (x: string) => `<b style="color:var(--cor-cede)">${x}</b>`, roxo = (x: string) => `<b style="color:var(--cor-norte)">${x}</b>`, verm = (x: string) => `<b style="color:var(--cor-falha)">${x}</b>`;

// ---------- Vistas: para onde olha, de que direção, a largura e a altura (mm) que precisam caber, e quanto a moto aparece ----------
type Vista = [P3, P3, number, number, number];
const VISTAS = {
  moto: [[95, 150, -100], [-0.28, 0.1, 1], 2150, 1230, 1], motoEmPe: [[40, 180, -100], [-0.2, 0.1, 1], 1230, 1000, 1], chegando: [[-2, 34, 0], [-0.5, 0.2, 1], 300, 240, 0.75],
  aberta: [[0, 18, 172], [-0.95, 0.32, 0.6], 520, 270, 0.8], abertaEmPe: [[0, 0, 170], [-0.62, 0.95, 0.5], 330, 420, 0.7], folga: [[50.4, 0, 12], [-0.16, 0.1, 1], 21, 16, 0],
  frente: [[-10, 24, 0], [-0.45, 0.2, 1], 205, 178, 0.7], frenteEmPe: [[-10, 8, 0], [-0.45, 0.2, 1], 205, 178, 0.7], bobina: [[42.5, 1, 6], [-0.55, 0.32, 1], 70, 43, 0], bobinaEmPe: [[44, 1, 6], [-0.5, 0.32, 1], 46, 52, 0],
  diodos: [levar('regulador', [-3, 8, 6]), [-1, 0.1, 0.34], 205, 122, 0], diodosEmPe: [levar('regulador', [-3, 5, 6]), [-1, 0.1, 0.34], 108, 148, 0],
  regulador: [[262, 166, -60], [0.42, 0.14, 1], 700, 530, 0.5], baixo: [[45, 236, -100], [0.12, 0.1, 1], 1200, 700, 0.75],
} satisfies Record<string, Vista>;
type NomeVista = Exclude<keyof typeof VISTAS, `${string}EmPe`>;
const LONGE = new Set<NomeVista>(['moto', 'chegando', 'regulador', 'diodos', 'baixo']);   // onde aparece o que está fora do alternador
type Ver = 'tudo' | 'alternador' | 'regulador' | 'diodos';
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
  { pergunta: 'O motor está ligado e o farol acende. De onde vem essa energia?', opcoes: ['Só da bateria', 'Do motor, que gira o alternador', 'Do atrito das rodas'], certa: 1,
    resposta: 'O motor gira o alternador, atrás da tampa esquerda. A corrente sobe até o regulador, sob o banco, e de lá vai ao farol.',
    historia: 'onda', lenta: 500, rpm: 4000, barra: ALT.pares, marcos: [['a corrente nasce', 0.3], ['o farol acende', FAROL_ACESO], ['o alternador, de perto', 5.4]], cam: [[0, 'moto'], [FAROL_ACESO + 0.5, 'moto'], [5.4, 'chegando']], ver: 'tudo',
    mais: `A moto fabrica a própria eletricidade. O motor gira o alternador, que fica na ponta do virabrequim, do lado esquerdo. Dele sobem três fios até o regulador, sob o banco. Do regulador sai um fio só, que se divide: uma parte alimenta o farol, a ventoinha, a central e o painel, e o que sobra passa por um fusível de 30 ampères e carrega a bateria. Esse fusível, no relé de partida, não aparece no desenho. A corrente sempre fecha a volta: ela retorna pelo metal da moto, o que também não aparece. O lugar das peças é o do modelo 3D da moto, que é aproximado, e o caminho dos fios é do desenho.` },
  { pergunta: 'Uma parte gira e a outra fica parada. Qual gira?', opcoes: ['As bobinas de cobre', 'O copo com os ímãs', 'As duas juntas'], certa: 1,
    resposta: 'O copo com os ímãs, preso ao virabrequim. As bobinas ficam paradas dentro dele, e entre os dois sobra uma folga.',
    historia: 'monta', lenta: 320, rpm: 1600, barra: 1, marcos: [['aberto', 0.15], ['fechando', 0.46], ['a folga, de perto', 0.75]], cam: [[0, 'aberta'], [0.34, 'aberta'], [0.62, 'folga'], [0.86, 'folga'], [1, 'aberta']], ver: 'alternador',
    mais: `São duas partes, e uma não encosta na outra. O rotor é um copo de aço com ímãs colados por dentro. Ele é preso à ponta do virabrequim, e a chaveta não deixa o copo escorregar: por isso o rotor gira sempre junto com o motor. O estator é uma roda de ${ALT.dentes} dentes de aço, com fio de cobre enrolado em cada um. Ele é parafusado na tampa e fica parado, dentro do copo. As pontas das bobinas saem juntas por uma capa preta, e dela seguem os três fios. O sensor conta os ${ALT.ressaltos} ressaltos do lado de fora do rotor e informa à central a rotação do motor.` },
  { pergunta: 'Nada encosta em nada. Quando a bobina acende?', opcoes: ['Com o ímã bem na frente', 'Na troca de um ímã pelo outro', 'O tempo todo'], certa: 1,
    resposta: 'Na troca. O que empurra a corrente é a mudança do magnetismo no dente. Na troca seguinte, a contrária, ela corre para o outro lado.',
    historia: 'onda', lenta: 1000, rpm: 1600, demora: { n: 4, em: 0, quanto: 0.82 }, barra: 1, marcos: MARCOS_BOBINA, cam: [[0, 'bobina']], ver: 'alternador', painel: 'uma',
    mais: `Os ímãs se alternam: norte (${roxo('roxo')}), sul (lilás), norte, sul. O dente de aço no meio da bobina fica da cor do ímã que está na frente dele. Quando esse ímã dá lugar ao outro, o magnetismo no dente se inverte, e é essa mudança que empurra a corrente no fio de cobre. Com um ímã parado na frente não haveria corrente nenhuma: por isso o motor precisa girar. Na troca de norte por sul a corrente vai; na de sul por norte, ela volta. O clarão sobre a bobina anda para um lado e depois para o outro. Pôr a corrente máxima bem na troca do ímã é uma simplificação: na moto ela atrasa um pouco.` },
  { pergunta: 'Cada bobina acende e apaga. Como a entrega nunca para?', opcoes: ['A bateria tapa os buracos', 'Três grupos se revezam', 'Todas acendem juntas'], certa: 1,
    resposta: `As ${ALT.dentes} bobinas formam três grupos, um para cada fio. Quando um grupo apaga, os outros dois estão trabalhando.`,
    historia: 'onda', lenta: 1000, rpm: 1600, demora: { n: 6, em: 0.25, quanto: 0.75 }, barra: 1, marcos: MARCOS_FIOS, cam: [[0, 'frente']], ver: 'alternador', painel: 'tres',
    mais: `Cada grupo tem seis bobinas e alimenta um dos três fios. Em cada instante, as seis bobinas de um grupo têm na frente seis ímãs diferentes, mas todos do mesmo polo: por isso acendem juntas. Os outros dois grupos fazem o mesmo um pouco depois: as ondas ficam separadas por um terço de onda. Em cada fio, o clarão vai e volta, porque a corrente também vai e volta. A cada volta do motor isso se repete ${ALT.pares} vezes, uma para cada par de ímãs (o número de ímãs é suposto). Para o revezamento ficar claro, o desenho exagera a diferença entre aceso e apagado; o gráfico mostra a proporção certa.` },
  { pergunta: 'Mais giro, mais tensão. O que protege a bateria?', opcoes: ['O fusível', 'O regulador, sob o banco', 'Nada, ela aguenta'], certa: 1,
    resposta: `O regulador. Dentro dele, diodos só deixam passar num sentido e juntam os três fios num só. E ele segura a tensão em ${num(VREG, 1)} volts.`,
    historia: 'regula', lenta: 1500, rpm: 4000, barra: 1, marcos: [['dentro do regulador', 0.1], ['a rotação sobe', 0.56], ['rotação alta', 0.86]], cam: [[0, 'diodos'], [0.4, 'diodos'], [0.52, 'regulador'], [0.9, 'regulador'], [1, 'diodos']], ver: 'regulador', painel: 'reg',
    falha: { qual: 'naoLimita', botao: 'E se ele não limitar a tensão?', aviso: `Ilustração: a saída subiria junto com a rotação, até ${num(topoT.vazio, 1)} volts a ${num(topoT.rpm, 0)} voltas, e estragaria a bateria e a central.` },
    mais: `O regulador faz dois serviços. O primeiro: a bateria só carrega com corrente num sentido, e ele tem seis diodos, que são portas de mão única, dois para cada fio. Quando a corrente chega por um fio, passa pelo diodo da esquerda e segue para a saída; quando ela volta por esse fio, vem do metal da moto pelo diodo da direita. O outro fica apagado: barrou a corrente. Assim, o que chega indo e voltando sai por um fio só, sempre para o mesmo lado. O arranjo dentro da caixa é do desenho, e os seis diodos são supostos (é o comum para três fios): nenhum manual mostra o regulador por dentro. O segundo: a ${num(regT.rpm, 0)} voltas, o alternador desligado do resto daria ${num(regT.vazio, 0)} volts (número do manual da versão a carburador). A barra "sem regulador" mostra essa tensão, a do alternador sem nada ligado nele: ligado, ele não chega lá, porque o regulador segura a saída em ${num(VREG, 1)} volts. A corrente passa sempre por dois diodos em seguida, e cada um consome uns ${num(ENTRADA_ELET.Vd, 1)} volt (valor típico): ${num(2 * ENTRADA_ELET.Vd, 1)} volt vezes ${A(regT.alternador)} dá perto de ${num(regT.diodos, 0)} watts de calor, que as aletas jogam no ar. Como ele limita a tensão não está nos manuais.` },
  { pergunta: 'Parado no sinal, com farol e ventoinha ligados: a bateria enche ou esvazia?', opcoes: ['Enche', 'Esvazia', 'Nem uma coisa nem outra'], certa: 1,
    resposta: 'Esvazia devagar: em marcha lenta falta corrente, e a bateria completa. Com o motor acelerado sobra, e ela recarrega.',
    historia: 'estrada', lenta: 400, rpm: ALTA_RPM, barra: 1, marcos: [['marcha lenta', 0.15], ['acelerando', 0.46], ['estrada', 0.7]], cam: [[0, 'baixo']], ver: 'tudo', painel: 'giro',
    falha: { qual: 'semCorrente', botao: 'E se o alternador parar de mandar corrente?', aviso: `Ilustração: a bateria alimentaria tudo sozinha, com ${A(lentaT.consumo)}, em qualquer rotação.` },
    mais: `Farol e ventoinha estão ligados, e a moto gasta ${A(lentaT.consumo)}. Em marcha lenta, a ${num(LENTA_RPM, 0)} voltas, o alternador dá só ${A(lentaT.alternador)}: a bateria cede os ${A(-lentaT.saldo)} que faltam (${azul('azul')}). A ${num(ALTA_RPM, 0)} voltas ele dá ${A(altaT.alternador)}, e a bateria recebe os ${A(altaT.saldo)} que sobram (${lar('laranja')}). Acima de 4.000 voltas a corrente quase não sobe mais, porque as próprias bobinas a seguram. Desligue a ventoinha ou mude a rotação, em "Mexer sozinho". Bateria já cheia aceita bem menos do que sobra. As correntes são calculadas, não medidas, e o consumo da ventoinha e da central é suposto. O do farol é o da lâmpada de 55 W da versão anterior: o da UG2 é de LED, deve gastar menos, e aí falta menos corrente em marcha lenta (veja a <a href="#E012">E012</a>).` },
];
/** Fora do passeio, o que cada escolha de "o que ver" mostra. */
const LIVRE: Record<Ver, { vista: NomeVista; painel: Painel }> = { tudo: { vista: 'baixo', painel: 'giro' }, alternador: { vista: 'frente', painel: 'tres' }, regulador: { vista: 'regulador', painel: 'reg' }, diodos: { vista: 'diodos', painel: 'reg' } };

// ---------- Nomes: só dizem que peça é ----------
/** `ex`: acompanha essa peça quando o alternador abre. `larga`: só em tela larga. */
interface Nome { t: string; em: P3; v: NomeVista[]; ex?: string; larga?: true }
const de = (c: Parameters<typeof levar>[0], p: P3) => levar(c, p);
const NOMES: Nome[] = [
  { t: 'Alternador', em: [-30, -44, 16], v: ['moto', 'regulador'] }, { t: 'Regulador', em: de('regulador', [0, -20, 12]), v: ['moto', 'regulador', 'baixo'] }, { t: 'Bateria', em: de('bateria', [30, -10, -44]), v: ['moto', 'regulador'] },
  { t: 'Farol', em: de('farol', [0, 10, 0]), v: ['moto', 'baixo'] }, { t: 'Ventoinha', em: de('ventoinha', [0, -30, 0]), v: ['moto', 'baixo'], larga: true },
  { t: 'Virabrequim', em: [0, 12, -62], v: ['aberta'], ex: 'ponta_virabrequim' }, { t: 'Chaveta', em: [0, 11, -14], v: ['aberta'], ex: 'chaveta', larga: true }, { t: 'Rotor com ímãs', em: [0, 60, 0], v: ['aberta'], ex: 'copo_rotor' },
  { t: 'Bobinas', em: [0, 50, 4], v: ['aberta'], ex: 'nucleo_estator' }, { t: 'Sensor de rotação', em: [-74, 14, -12], v: ['aberta'], ex: 'sensor', larga: true }, { t: 'Tampa', em: [0, 70, 10], v: ['aberta'], ex: 'tampa_magneto' },
  { t: 'Bobina', em: [40, 3.5, 14], v: ['folga', 'bobina'] }, { t: 'Folga', em: [50.4, 3, 13.4], v: ['folga'] }, { t: 'Dente de aço', em: [47.4, -3.4, 13], v: ['bobina'] }, { t: 'Ímãs do rotor', em: [53.6, 4.6, 13.4], v: ['folga', 'bobina'] },
  { t: 'Diodo', em: de('regulador', [DENTRO.diodoSaida, DENTRO.linha[0], DENTRO.fundo]), v: ['diodos'] }, { t: 'Fio de saída', em: de('regulador', [9, 58, 4]), v: ['diodos'] }, { t: 'Três fios do alternador', em: de('regulador', [-14, 58, 4]), v: ['diodos'] }, { t: 'Ligação com o metal da moto', em: de('regulador', [DENTRO.volta, -12, DENTRO.fundo]), v: ['diodos'], larga: true },
  { t: 'Rotor', em: [46, 36.5, 15], v: ['frente', 'chegando'] }, { t: 'Ímãs', em: [39, -36, 13], v: ['frente', 'chegando'] }, { t: 'Bobinas', em: [27, 27, 15], v: ['frente', 'chegando'] }, { t: 'Três fios', em: [-66, 118, 6], v: ['frente', 'chegando'] },
];

export function montarF5Alternador(el: HTMLElement) {
  el.append(h('h2', {}, 'Alternador por dentro'));
  const topo = h('p'), convite = document.createElement('button'); convite.type = 'button'; convite.className = 'convite'; convite.textContent = 'Fazer o passeio em 6 perguntas';
  const outras = h('span', { class: 'nota' }); outras.innerHTML = 'Veja também <a href="#F5-ELET">a elétrica na moto inteira</a>.'; topo.append(convite, outras); el.append(topo);
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), pe = h('div', { class: 'alt-pe' }), comando = h('div', { class: 'comando3d' });
  palco.append(rotulos, pe); el.append(visual);

  // ---------- Cena (metros; a moto vista do lado esquerdo: frente à esquerda da tela) ----------
  const est = estudio(palco, { chao: MOTO[1] / 1000, perto: 0.012, pisoFundo: false, sombraMeia: 0.9, sombraCentro: [0.1, -0.1, 0] }), { cena, camera, ctl } = est;
  const V = (q: P3) => new THREE.Vector3(q[0] / 1000, q[1] / 1000, q[2] / 1000), moto = motoFantasma(cena, V(MOTO), Math.PI); moto.janela = 0.09;
  interface Viva extends Deslizavel { nome: string; k: number; base: THREE.Color; vis: number; fora: THREE.Matrix4 | null }
  const vivas: Viva[] = [], luzes = { laranja: luz('255,132,20'), azul: luz('60,140,235'), falha: luz('226,50,36'), claro: luz('255,214,130'), farol: luz('255,205,90'), norte: luz('122,63,181'), sul: luz('178,140,235') };
  /** Magnetismo em cada dente (1: norte na frente; −1: sul): o dente fica da cor do ímã. */
  const uFlux = { value: Array.from({ length: ALT.dentes }, () => 0) }, uDente = { value: 0 };
  const tingirDentes = (mat: THREE.MeshStandardMaterial) => {
    const antes = mat.onBeforeCompile.bind(mat);
    mat.onBeforeCompile = (sh, r) => { antes(sh, r); sh.uniforms.uFlux = uFlux; sh.uniforms.uDente = uDente;
      sh.fragmentShader = `uniform float uFlux[${ALT.dentes}]; uniform float uDente;\n${sh.fragmentShader}`.replace('#include <opaque_fragment>', `if (uDente > 0.01) { int k = int(mod(floor(atan(vPeca.y, vPeca.x) * ${(ALT.dentes / 2).toFixed(1)} / PI + 0.5) + ${ALT.dentes}.0, ${ALT.dentes}.0)); float fl = uFlux[k];
        outgoingLight = mix(outgoingLight, (fl > 0.0 ? vec3(0.23, 0.055, 0.52) : vec3(0.66, 0.50, 0.95)) * (0.5 + 0.8 * dot(outgoingLight, vec3(0.33))), 0.85 * smoothstep(0.029, 0.034, length(vPeca.xy)) * uDente * abs(fl)); }\n#include <opaque_fragment>`); };
  };
  const acabamento = (nome: string): Acabamento => PARTES_ELET[nome].plastico || nome === 'ima' ? 'plastico' : nome === 'chaveta' ? 'latao' : /carcaca|tampa|regulador|corpo/.test(nome) ? 'fundido' : 'aco';
  for (const a of ['alternador', 'caixas', 'cargas'] as ArquivoElet[]) new GLTFLoader().load(`${import.meta.env.BASE_URL}pecas/detalhado/elet-${a}.glb`, (g) => {
    g.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !PARTES_ELET[o.name] || !NESTA_CENA(o.name)) return;
      for (const x of EXEMPLARES) if (x.nome === o.name) {
        const c = conjuntoDe(x.nome), cor = x.nome === 'ima' ? (x.k % 2 ? SUL : NORTE) : x.nome === 'bobina' ? 0x80695b : /_bateria$/.test(x.nome) ? (x.nome === 'tampa_bateria' ? 0x9aa0a8 : 0x7c828b) : PARTES_ELET[x.nome].cor, me = material(cor, acabamento(x.nome)); me.mat.side = THREE.FrontSide; if (PARTES_ELET[x.nome].vidro) me.mat.envMapIntensity = 0.35;
        if (x.nome === 'nucleo_estator') tingirDentes(me.mat);
        const m = new THREE.Mesh(o.geometry as THREE.BufferGeometry, me.mat); m.matrixAutoUpdate = false; m.castShadow = !PARTES_ELET[x.nome].vidro; cena.add(m);
        vivas.push({ ...me, m, de: saidaVazia(), nome: x.nome, k: x.k, base: new THREE.Color(cor), vis: -1, fora: c && new THREE.Matrix4().makeRotationY(NA_MOTO[c].giro * G).setPosition(V(NA_MOTO[c].o)) });
      }
    });
  });
  const fios = Object.fromEntries(NOMES_FIO.map((n) => [n, fioAceso(cena, FIOS_MOTO[n], ENTRE_CLAROES)])) as Record<FioMoto, ReturnType<typeof fioAceso>>;
  // Dentro do regulador: os fios acendem como os outros; o diodo acende quando conduz e fica escuro quando barra.
  const fiosDentro = Object.fromEntries(NOMES_DENTRO.map((n) => [n, fioAceso(cena, FIOS_DENTRO[n], n.startsWith('barra') ? 45 : 1000)])) as Record<FioDentro, ReturnType<typeof fioAceso>>;
  const eixoD = V(levar('regulador', [1, 0, 0])).sub(V(levar('regulador', [0, 0, 0]))).normalize(), giroD = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixoD);
  const diodos = DIODOS.map((d) => {
    const peca = (cor: number, ac: Acabamento, raio: number, alt: number, x: number) => { const { mat } = material(cor, ac), m = new THREE.Mesh(new THREE.CylinderGeometry(raio / 1000, raio / 1000, alt / 1000, 32), mat); mat.side = THREE.FrontSide; m.quaternion.copy(giroD); m.position.copy(V(levar('regulador', [d.o[0] + x, d.o[1], d.o[2]]))); m.visible = false; cena.add(m); return { m, mat }; };
    return { ...d, corpo: peca(0x2b2f36, 'plastico', DENTRO.raio, DENTRO.comprimento, 0), faixa: peca(0xe6e9ee, 'plastico', DENTRO.raio + 0.12, 2.2, DENTRO.comprimento / 2 - 2.4) };
  });
  const por1 = (m: THREE.Texture, tam: number) => { const s = brilho(m, tam); cena.add(s); return s; };
  const farolLuz = por1(luzes.farol, 0.42); farolLuz.position.copy(V(levar('farol', [0, 0, 60])));
  const naBobina = Array.from({ length: ALT.dentes }, () => por1(luzes.claro, 0.02)), campo = por1(luzes.norte, 0.026); campo.position.copy(V([49.6, 0, 13.6]));
  const vao = (() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.05008, 0.05072, 96, 1, -0.5, 1), new THREE.MeshBasicMaterial({ color: 0xffc400, transparent: true, depthTest: false })); m.position.z = 0.0134; m.renderOrder = 6; m.visible = false; cena.add(m); return m; })();

  // ---------- Estado ----------
  const estado = { t: 0, teta0: 0, passo: 0, livre: false, guiado: true, tocando: true, historia: 'onda' as Historia, rpm: 4000, farol: true, ventoinha: true, falha: 'nenhuma' as FalhaElet, ver: 'tudo' as Ver, vista: 'moto' as NomeVista, painel: undefined as Painel | undefined, ex: 0, exAlvo: 0, nomes: true, camSolta: false, quente: true, ate: null as number | null };
  const controles = (): Controles => ({ historia: estado.historia, rpm: estado.rpm, farol: estado.farol, ventoinha: estado.ventoinha, falha: estado.falha, demora: estado.guiado && estado.historia === 'onda' ? PASSOS[estado.passo].demora : undefined, teta0: estado.teta0 });
  const soltarCam = () => { estado.camSolta = true; }; est.renderer.domElement.addEventListener('pointerdown', soltarCam); est.renderer.domElement.addEventListener('wheel', soltarCam, { passive: true });

  const ida = deslize(camera, ctl); let agora_: InstanteElet = instante(0, controles());
  /** Números da tela na saída de uma troca: as barras andam até o valor novo. */
  let saiu = { rpm: 4000, alternador: 0, consumo: 0, saldo: 0, vazio: 0, saida: 0 }, tela = { ...saiu }; const desvio = { x: 0, y: 0, dx: 0, dy: 0 };
  let saiuAberto = false, luzGeral = 0;   // os fios só voltam quando o alternador já fechou; os clarões, na chegada
  const deslizar = () => { if (!vivas.length || estado.quente) return; ida.guardar(vivas); saiuAberto = Math.max(agora_.abre, estado.ex) > 0.05; saiu = { ...tela }; desvio.dx = desvio.x; desvio.dy = desvio.y; };   // na primeira abertura não há de onde sair
  /** Troca de história sem mexer no rotor: o ângulo de agora vira o ponto de partida. `fase`: acerta `t` com o ímã que está na frente (até 30 graus, percorridos na troca). */
  const contar = (historia: Historia, t: number, fase: boolean) => {
    const teta = agora_.teta; estado.historia = historia; estado.t = t; estado.teta0 = 0; estado.ate = null;
    const t0 = teta - instante(t, controles()).teta, passo = 60 * G; estado.teta0 = fase ? Math.round(t0 / passo) * passo : t0;
  };

  // ---------- Disposição (P57): cena e linha do tempo à esquerda, painel do passo à direita; `tela` é o que vai para a tela cheia ----------
  const tela_ = h('div', { class: 'alt-tela' }), colCena = h('div', { class: 'alt-cena' }), linhaT = h('div', { class: 'alt-linha comando3d' }), painel = h('aside', { class: 'alt-painel', 'aria-label': 'Passo a passo' }), cab = h('div', { class: 'alt-cab' }), miolo = h('div', { class: 'alt-miolo' });
  const mexer = h('details', { class: 'alt-mexer' }) as HTMLDetailsElement; mexer.append(h('summary', {}, 'Mexer sozinho'), comando); mexer.open = matchMedia('(min-width: 760px)').matches;
  /** Quanto o painel e a linha do tempo tomam da cena (px): à direita e embaixo. Anda aos poucos, e a câmera anda junto. */
  const reserva = { dir: 0, baixo: 0 }; let cheia = false;
  function reservar(dt: number, ja: boolean) {
    const lado = cheia && getComputedStyle(painel).getPropertyValue('--lado').trim() === '1', recolhido = painel.classList.contains('recolhido');
    const dir = lado && !recolhido ? painel.offsetWidth + 8 : 0, baixo = cheia ? linhaT.offsetHeight + 8 + (lado ? 0 : painel.offsetHeight + 8) : 0, a = ja ? 1 : Math.min(0.3, dt * 7);   // teto: em computador lento anda mais devagar, sem salto
   
    for (const [k, v] of [['dir', dir], ['baixo', baixo]] as const) { const x = Math.abs(v - reserva[k]) < 0.5 ? v : reserva[k] + (v - reserva[k]) * a; if (x !== reserva[k]) { reserva[k] = x; tela_.style.setProperty(`--${k}`, `${x.toFixed(1)}px`); } }
    const alt = `${cheia ? linhaT.offsetHeight : 0}px`; if (tela_.style.getPropertyValue('--linha-alt') !== alt) tela_.style.setProperty('--linha-alt', alt);
  }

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
  const barraDe = () => (estado.livre || !estado.guiado ? 1 : PASSOS[estado.passo].barra);
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input'); Object.assign(tempo, { type: 'range', min: '0', max: '1', step: '0.001' }); rotTempo.append(h('span', {}, 'Linha do tempo: arraste'), saidaTempo, tempo);
  tempo.addEventListener('input', () => { const b = barraDe(); estado.ate = null; estado.t = Math.floor(estado.t / b) * b + Math.min(0.9999, Number(tempo.value)) * b; tocarOuNao(false); });
  const marcos = linha(), poeMarcos = () => {
    marcos.replaceChildren(); const p = PASSOS[estado.passo], onde: [string, number][] = estado.livre ? (estado.ver === 'regulador' || estado.ver === 'diodos' ? [] : MARCOS_BOBINA) : p.marcos, hist = estado.livre ? 'onda' : p.historia;
    // O rotor anda até o instante pedido e para ali; nada salta.
    for (const [rot, t] of onde) marcos.append(botao(rot, () => { if (estado.historia !== hist) contar(hist, 0, false); const b = barraDe(), base = Math.floor(estado.t / b) * b + t; estado.ate = base >= estado.t - 1e-6 ? base : base + b; if (hist !== 'onda' || b > 1) estado.ate = base; tocarOuNao(false); }));
  };
  const tocar = botao('Pausar', () => { estado.ate = null; tocarOuNao(!estado.tocando); });
  const eSe = botao('', () => { const f = PASSOS[estado.passo].falha!; deslizar(); estado.falha = estado.falha === f.qual ? 'nenhuma' : f.qual; rotuloSe(); tocarOuNao(true); });
  const rotuloSe = () => { const f = PASSOS[estado.passo].falha; eSe.hidden = !f || estado.livre || !estado.guiado; if (f) eSe.textContent = estado.falha === f.qual ? 'Voltar ao normal' : f.botao; };
  const l0 = h('div', { class: 'alt-tempo' }), l1 = linha(); l0.append(tocar, rotTempo); l1.append(marcos, eSe); linhaT.append(l0, l1);
  const poeRpm = slider('Rotação do motor', GIRO_MIN, GIRO_MAX, 100, 4000, (x) => `${num(x, 0)} voltas por minuto`, (x) => { if (estado.historia === 'regula' || estado.historia === 'estrada') contar('onda', 0, false); estado.rpm = x; }, comando);
  const l2 = linha(), poeFarol = marca('Farol ligado', true, (x) => { estado.farol = x; }, l2), poeVent = marca('Ventoinha do radiador ligada', true, (x) => { estado.ventoinha = x; }, l2);
  const poeGirar = marca('Motor girando', true, (x) => { estado.ate = null; tocarOuNao(x); }, l2); marca('Nomes das peças', true, (x) => { estado.nomes = x; }, l2);
  /** A pessoa escolheu o que ver: a cena sai do roteiro do passo, sem sair do passeio. */
  const soltarPasso = (ver: Ver, vista: NomeVista, painel?: Painel) => { deslizar(); if (estado.historia === 'monta') contar('onda', 0, false); Object.assign(estado, { guiado: false, ver, vista, painel, camSolta: false, falha: 'nenhuma' }); selVer.value = ver; rotuloSe(); };
  const poeEx = slider('Vista explodida do alternador', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { const abrir = x > 0; if (estado.guiado || abrir !== estado.exAlvo > 0) { const ex = agora_.abre || estado.ex; soltarPasso(abrir ? 'alternador' : 'tudo', abrir ? 'aberta' : 'baixo', abrir ? undefined : LIVRE.tudo.painel); estado.ex = ex; } estado.exAlvo = x; }, comando);
  const selVer = (() => { const lab = h('label', { class: 'marca' }), s = document.createElement('select'); s.innerHTML = [['tudo', 'O caminho na moto'], ['alternador', 'O alternador, de perto'], ['regulador', 'O regulador e a bateria'], ['diodos', 'Dentro do regulador']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    s.addEventListener('change', () => { const v = s.value as Ver, ex = agora_.abre || estado.ex; soltarPasso(v, LIVRE[v].vista, LIVRE[v].painel); estado.ex = ex; estado.exAlvo = 0; poeEx(0); if (estado.livre) poeMarcos(); }); lab.append(h('span', {}, 'O que ver'), s); l2.append(lab); return s; })();
  comando.append(l2); const frase = h('p', { class: 'alt-frase responde', 'aria-live': 'polite' }); frase.hidden = true;

  // ---------- Pé do palco: rotação e legenda de cores ----------
  const cRot = h('div'), cLeg = h('div'); pe.append(cRot, cLeg);
  cRot.innerHTML = `<span>Rotação do motor: <b class="r" style="font-variant-numeric:tabular-nums"></b> voltas/min</span><div class="alt-regua"><i></i></div>`;
  const rTxt = cRot.querySelector('.r')!, rBarra = cRot.querySelector('i')!;
  const LEG_MOTO = `Aceso em ${lar('laranja')}: corrente do alternador. Em ${azul('azul')}: corrente da bateria.`, LEG_ALT = `${lar('Laranja')}: corrente. Ímãs: ${roxo('roxo')}, norte; lilás, sul.`;
  const LEG: Record<NomeVista, string> = { moto: LEG_MOTO, chegando: LEG_ALT, baixo: LEG_MOTO, regulador: `${LEG_MOTO} O clarão mostra para onde ela anda.`, diodos: `Aceso em ${lar('laranja')}: corrente passando; o clarão mostra para onde. O arranjo dentro da caixa é do desenho.`, aberta: `Ímãs: ${roxo('roxo')}, norte; lilás, sul (cores do desenho).`, folga: `Ímãs: ${roxo('roxo')}, norte; lilás, sul. <span class="responde">Faixa amarela: a folga</span> (cores do desenho).`, frente: `${LEG_ALT} O clarão mostra para onde a corrente anda.`, bobina: `${LEG_ALT} O dente fica da cor do ímã; o clarão anda com a corrente.` };

  // ---------- Medidores presos às peças ----------
  /** `em`: a peça; `dx`, `dy`: onde a caixa fica em relação a ela (px, do meio da caixa). */
  interface Medidor { d: HTMLElement; em: P3; dx: number; dy: number; v: NomeVista; ler: () => void; vis: number; /** `em`, `dx` e `dy` em tela estreita, quando são outros. */ celular?: [P3, number, number] }
  const medidor = (v: NomeVista, em: P3, dx: number, dy: number, rot: string, partes: string[], ler: (barras: HTMLElement[], valor: HTMLElement, nome: HTMLElement) => void): Medidor => {
    const d = h('div', { class: 'alt-medidor' }), nome = h('em'), valor = h('b'), barras = partes.map((c) => { const i = h('i'); i.style.background = c; return i; }); nome.innerHTML = rot; d.append(nome, ...barras, valor); rotulos.append(d);
    return { d, em, dx, dy, v, ler: () => ler(barras, valor, nome), vis: 0 };
  };
  /** Etiqueta com o zero no meio: a corrente vai (para a direita) ou volta (para a esquerda). */
  const vaivemDe = (v: NomeVista, em: P3, dx: number, dy: number, rot: string, ler: () => number): Medidor => {
    const m = medidor(v, em, dx, dy, rot, [], () => { const x = ler(); i.style.left = `${50 + Math.min(0, x) * 50}%`; i.style.width = `${Math.abs(x) * 50}%`; }), t = h('div', { class: 'alt-zero' }), i = h('i'); t.append(i); m.d.append('volta', t, 'vai'); m.d.querySelector('b')!.remove(); return m;
  };
  const px = (b: HTMLElement, x: number) => { b.style.width = `${Math.max(0, x).toFixed(1)}px`; }, escV = () => (palco.clientWidth < 560 ? 0.9 : 1.7), escA = () => (palco.clientWidth < 560 ? 4 : 8), LAR = 'var(--cor-recebe)', AZ = 'var(--cor-cede)';
  const medidores: Medidor[] = [
    vaivemDe('bobina', [42.5, -5, 18], 0, 78, 'corrente na bobina', () => agora_.w[0]),
    ...[0, 1, 2].map((f) => Object.assign(vaivemDe('frente', [-70, 82, 14], -150, 32 * (f - 1), `fio ${f + 1}`, () => agora_.w[f]), { celular: [[0, -58, 14], 0, 8 + 25 * f] })),
    ...[0, 1, 2].map((f) => Object.assign(vaivemDe('diodos', levar('regulador', [DENTRO.volta, DENTRO.linha[f], DENTRO.fundo]), 165, 0, `fio ${f + 1}`, () => agora_.w[f]), { celular: [levar('regulador', [-22, DENTRO.linha[2], DENTRO.fundo]), 34, 42 + 25 * f] })),
    Object.assign(vaivemDe('diodos', levar('regulador', [DENTRO.saida, 0, DENTRO.fundo]), -150, 0, 'saída', () => retificada(agora_.teta)), { celular: [levar('regulador', [22, DENTRO.linha[2], DENTRO.fundo]), -40, 67] }),
    medidor('regulador', [0, -62, 20], 20, 34, 'sem regulador<small class="responde">, daria</small>', ['var(--suave)'], ([b], v) => { px(b, tela.vazio * escV()); v.textContent = `${num(tela.vazio, 0)} V`; }),
    medidor('regulador', levar('regulador', [0, 104, 0]), -30, -34, 'com regulador', [LAR], ([b], v, n) => { const t = estado.falha === 'naoLimita' ? 'sem limite' : 'com regulador'; if (n.textContent !== t) n.textContent = t; px(b, tela.saida * escV()); b.style.background = estado.falha === 'naoLimita' ? 'var(--cor-falha)' : LAR; v.textContent = `${num(tela.saida, 1)} V`; }),
    medidor('baixo', [0, -62, 20], 0, 30, 'alternador<small class="responde"> dá</small>', [LAR], ([b], v) => { px(b, tela.alternador * escA()); v.textContent = A(tela.alternador); }),
    medidor('baixo', [-180, 440, -118], 70, -44, 'a moto gasta', [LAR, AZ], ([a, b], v) => { const doAlt = Math.min(tela.alternador, tela.consumo); px(a, doAlt * escA()); px(b, (tela.consumo - doAlt) * escA()); v.textContent = A(tela.consumo); }),
    medidor('baixo', levar('bateria', [0, -48, 0]), 0, 34, 'bateria<small class="responde"> cede</small>', [LAR], ([b], v, n) => { const cede = tela.saldo < 0, t = cede ? ' cede' : ' recebe', q = n.lastElementChild!; if (q.textContent !== t) q.textContent = t; b.style.background = cede ? AZ : LAR; px(b, Math.abs(tela.saldo) * escA()); v.textContent = A(Math.abs(tela.saldo)); }),
  ];

  const graficos = h('div', { class: 'alt-graficos' });
  // ---------- Gráficos e esquemas, no painel do passo e ligados ao mesmo instante ----------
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
    reg: caixa(`<b>Tensão, em volts</b>${tensao}`) + `<div class="alt-dupla">${caixa(`<b>Seis diodos</b>${esquema}`)}<div class="alt-caixa alt-ondas"><b>Entrada: três fios</b>${svg(58, eixos(5, 51, PCT) + linhas3(3) + agoraL(2, 55), 'Corrente nos três fios da entrada')}<b>Saída: um fio</b>${svg(58, eixos(5, 51, PCT) + '<path class="saida" fill="none" stroke="var(--cor-recebe)" stroke-width="4"/>' + agoraL(2, 55), 'Corrente no fio de saída')}</div></div>${nota('Laranja no esquema: conduz agora. Cada diodo só deixa passar no sentido da ponta. Alternador sozinho: a tensão pela conta da E012, sem nada ligado nele.')}`,
    giro: caixa(`<b>Corrente, em ampères</b>${barras}`) + caixa(`<b>Corrente do alternador conforme a rotação</b>${svg(142, '<path class="falta" opacity="0.35" fill="var(--cor-cede)"/><path class="sobra" opacity="0.28" fill="var(--cor-recebe)"/>' + [0, 5, 10, 15, 20].map((i) => `<line x1="${X0}" x2="${X1}" y1="${ry(i)}" y2="${ry(i)}" stroke="currentColor" opacity="${i ? 0.15 : 0.6}"/>${txt(X0 - 4, ry(i) + 3.5, `${i}${i === 20 ? ' A' : ''}`, 'text-anchor="end"')}`).join('') + [2000, 4000, 6000, 8000].map((n) => txt(rx(n), 124, num(n, 0), 'text-anchor="middle"')).join('') + txt((X0 + X1) / 2, 138, 'voltas do motor por minuto', 'text-anchor="middle"')
      + `<path class="alt" d="${GIROS.map((n, i) => `${i ? 'L' : 'M'}${rx(n).toFixed(1)} ${ry(CORR[i]).toFixed(1)}`).join('')}" fill="none" stroke="var(--cor-recebe)" stroke-width="2.6"/><line class="gasto" x1="${X0}" x2="${X1}" stroke="currentColor" stroke-width="2" stroke-dasharray="6 3"/>${txt(X1 - 2, ry(18) - 5, 'alternador', 'text-anchor="end" font-weight="700"')}<text class="gastoT" x="${X1 - 2}" font-size="10" font-weight="700" fill="currentColor" text-anchor="end">consumo</text>${ponto('agora')}`, 'Corrente do alternador e consumo, conforme a rotação')}${nota('Laranja-claro: sobra, e vai para a bateria. Azul: falta, e a bateria cede.')}`),
  };
  interface Quadro { d: HTMLElement; q: (s: string) => SVGElement; cache: Map<string, SVGElement> }
  const quadros = Object.fromEntries((Object.keys(HTML) as Painel[]).map((p) => { const d = h('div', {}, HTML[p]); d.className = 'alt-grafico'; d.hidden = true; graficos.append(d); const cache = new Map<string, SVGElement>(); return [p, { d, cache, q: (s: string) => { let e = cache.get(s); if (!e) { e = d.querySelector<SVGElement>(s)!; cache.set(s, e); } return e; } }]; })) as Record<Painel, Quadro>;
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
    const fora = estado.falha === 'naoLimita'; por(q('.b1'), { fill: fora ? 'var(--cor-falha)' : 'var(--cor-recebe)' }); por(q('.d1'), { stroke: fora ? 'var(--cor-falha)' : 'var(--cor-recebe)' }); por(q('.q1'), { fill: fora ? 'var(--cor-falha)' : 'var(--cor-recebe)' });
    q('.regua').innerHTML = [0, 20, 40, 60, 80, 100, 120].filter((v) => v <= topoV).map((v) => `<line x1="28" x2="${VX1}" y1="${vy(v).toFixed(1)}" y2="${vy(v).toFixed(1)}" stroke="currentColor" opacity="${v ? 0.14 : 0.6}"/>${txt(24, +(vy(v) + 3.5).toFixed(1), String(v), 'text-anchor="end"')}`).join('');
    q('.giros-x').innerHTML = `${[2000, 4000, 6000, 8000].filter((r) => r <= maxR).map((r) => txt(+vx(r).toFixed(1), 140, num(r, 0), `text-anchor="${r >= maxR - 300 ? 'end' : 'middle'}"`)).join('')}${txt((VX0 + VX1) / 2, 153, 'voltas do motor por minuto', 'text-anchor="middle"')}<text x="${VX1}" y="${(vy(VREG) + 12).toFixed(1)}" font-size="10" font-weight="700" fill="currentColor" text-anchor="end">${num(VREG, 1)} V</text>`; por(q('.teto'), { y1: vy(VREG), y2: vy(VREG) });
    const V0 = (r: number) => (n.rpm > 0 ? (n.vazio * r) / n.rpm : 0), S0 = (r: number) => (fora ? V0(r) : Math.min(V0(r), VREG)), traco = (f: (r: number) => number, ate: number) => { let d = ''; for (let i = 0; i <= 50; i++) { const r = GIRO_MIN + ((ate - GIRO_MIN) * i) / 50; d += `${i ? 'L' : 'M'}${vx(r).toFixed(1)} ${vy(f(r)).toFixed(1)}`; } return d; }, r1 = Math.max(GIRO_MIN, n.rpm);
    por(q('.c0'), { d: traco(V0, maxR) }); por(q('.d0'), { d: traco(V0, r1) }); por(q('.d1'), { d: traco(S0, r1) }); por(q('.q0'), { cx: vx(r1), cy: vy(n.vazio) }); por(q('.q1'), { cx: vx(r1), cy: vy(n.saida) });
  }

  // ---------- Câmera e área livre ----------
  const TAN = Math.tan(15 * G), estreita = () => palco.clientWidth < 560;
  /** A parte da cena que nada cobre: o assunto fica no centro dela. */
  const livre = () => ({ x0: 8, x1: palco.clientWidth - reserva.dir - 8, y0: estreita() && estado.nomes ? 62 : 8, y1: pe.offsetTop - 6 });
  const vistaDe = (x: NomeVista) => ((estreita() && VISTAS[`${x}EmPe` as keyof typeof VISTAS]) || VISTAS[x]) as Vista;
  const doVista = (x: NomeVista): Olhar => {
    const l = livre(), [a, d, W, H] = vistaDe(x), pxmm = Math.min((l.x1 - l.x0) / W, Math.max(80, l.y1 - l.y0) / H), dist = palco.clientHeight / (2 * TAN * pxmm), alvo = V(a);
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
  // De frente, a bateria tapa o regulador: ela sai de cena enquanto se olha dentro dele.
  const mostra = (v: Viva, u: number, aberta: boolean, vista: NomeVista) => (v.fora ? LONGE.has(vista) && !(vista === 'diodos' && conjuntoDe(v.nome) === 'bateria') : v.nome === 'tampa_magneto' ? aberta && u > TAMPA_SOME : v.nome === 'carcaca' ? aberta && u > 0.2 : !(vista === 'bobina' && /sensor/.test(v.nome)));
  const fioVisivel = (n: FioMoto, u: number, vista: NomeVista) => u < 0.02 && !(estado.guiado && estado.historia === 'monta') && !(estado.exAlvo > 0) && !(vista === 'diodos' && n === 'bateria') && (LONGE.has(vista) || (vista === 'frente' && n.startsWith('fase')));
  const opaco = (m: THREE.Material, op: number) => { const t = op < 0.999; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.6; };

  // ---------- Nomes: nas margens em tela larga, no alto em tela estreita ----------
  const spans = NOMES.map((n) => { const d = h('span', n.t === 'Folga' ? { class: 'responde' } : {}, n.t); d.style.display = 'none'; rotulos.append(d); return d; }), tracar = chamadas(palco), tracos = palco.querySelector<SVGElement>('svg.chamadas')!, pa = new THREE.Vector3(); let visNomes = 0;
  function nomear(w: number, hh: number, u: number, vista: NomeVista) {
    const lista: Chamada[] = [], l = livre(), W = w; w = l.x1 + 8;   // com o painel aberto, os nomes ficam na parte livre; a projeção usa a largura toda
    NOMES.forEach((n, i) => {
      const d = spans[i], s = agora_; d.style.display = 'none'; if (!n.v.includes(vista) || (n.larga && w < 760)) return;
      const o = n.ex ? poseAberta(n.ex, 0, s.teta, u).o : [0, 0, 0], q: P3 = [n.em[0], n.em[1], n.em[2] + o[2] + (n.ex ? AVANCO * u : 0)]; if (n.ex === 'chaveta') { const r = 11 + Math.hypot(o[0], o[1]); q[0] = -r * Math.sin(s.teta); q[1] = r * Math.cos(s.teta); }
      pa.copy(V(q)).project(camera); const x = ((pa.x + 1) / 2) * W, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > w || y < 0 || y > l.y1) return; d.style.display = ''; lista.push({ el: d, x, y });
    });
    if (estreita()) { tracar(lista, l.x1 - 46); return; }
    const ord = [...lista].sort((a, b) => a.x - b.x), meio = Math.ceil(ord.length / 2), f = (x: number) => x.toFixed(1); let marcas = '';
    for (const [dir, itens] of [[0, ord.slice(0, meio)], [1, ord.slice(meio)]] as const) {
      const porY = [...itens].sort((a, b) => a.y - b.y); let antes = dir ? (cheia ? 74 : 26) : -20, teto = l.y1 - 24;   // à direita, no alto, ficam os botões da tela cheia
      const ys = porY.map((c) => (antes = Math.max(c.y - 10, antes + 26, 8)));
      for (let i = ys.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], teto); teto = ys[i] - 26; }
      // O nome fica perto da peça, não na borda: a linha curta deixa o mecanismo limpo.
      porY.forEach((c, i) => { const larg = c.el.offsetWidth, x = dir ? Math.min(w - larg - 8, Math.max(c.x + 56, w * 0.7)) : Math.max(8, Math.min(c.x - larg - 56, w * 0.3 - larg)); c.el.style.transform = `translate(${f(x)}px, ${f(ys[i])}px)`; marcas += `<line x1="${f(dir ? x : x + larg)}" y1="${f(ys[i] + 10)}" x2="${f(c.x)}" y2="${f(c.y)}"/><circle cx="${f(c.x)}" cy="${f(c.y)}" r="3"/>`; });
    }
    tracos.innerHTML = marcas;
  }
  /** Em tela estreita as etiquetas do mesmo passo ficam em pilha: sem espaço, a pilha sobe inteira, e nenhuma cobre a outra. */
  const pilha = (m: Medidor, dy: number) => (estreita() && m.celular ? Math.max(...medidores.filter((o) => o.v === m.v && o.celular).map((o) => o.celular![2])) - dy : 0);
  function medir_(w: number, hh: number, vista: NomeVista, parada: boolean, dt: number) {
    const l = livre();
    for (const m of medidores) {
      m.vis = Math.max(0, Math.min(1, m.vis + (parada && m.v === vista ? dt : -2 * dt) / 0.35)); m.d.style.display = m.vis > 0.02 ? '' : 'none'; if (m.vis <= 0.02) continue; m.d.style.opacity = m.vis.toFixed(2); m.ler();
      const [em, mdx, mdy] = (estreita() && m.celular) || [m.em, m.dx, m.dy]; pa.copy(V(em)).project(camera); const x = ((pa.x + 1) / 2) * w + mdx, y = ((1 - pa.y) / 2) * hh + mdy, L = m.d.offsetWidth, H = m.d.offsetHeight;
      m.d.style.transform = `translate(${Math.max(l.x0, Math.min(l.x1 - L, x - L / 2)).toFixed(1)}px, ${Math.max(l.y0, Math.min(l.y1 - H - pilha(m, mdy), y - H / 2)).toFixed(1)}px)`;
    }
  }

  const leit = h('dl', { class: 'leituras f5 responde' }); let leitura = '', legAgora = '';
  function escrever(s: InstanteElet, vista: NomeVista) {
    const e = s.e, p = PASSOS[estado.passo], lenta = estado.guiado && !estado.livre ? p.lenta : 400, r = num(Math.round(tela.rpm / 100) * 100, 0); if (rTxt.textContent !== r) rTxt.textContent = r; rBarra.style.width = `${((tela.rpm / GIRO_MAX) * 100).toFixed(1)}%`;
    const falhou = estado.falha !== 'nenhuma', lg = `${falhou ? `${verm('Ilustração.')} ` : ''}${LEG[vista]} Na tela, ${num(lenta, 0)} vezes mais devagar.`; if (lg !== legAgora) cLeg.innerHTML = legAgora = lg;
    const lt = ([['Rotação do motor', `${num(e.rpm, 0)} voltas/min`], ['Vaivém da corrente', `${num(e.freq, 0)} vezes por segundo`], ['Corrente do alternador (conta do teste <a href="#E012">E012</a>)', A(e.alternador)], ['Farol e luzes', A(e.farol)], ['Ventoinha', A(e.ventoinha)], ['Central, painel e ABS', A(e.central)], ['Consumo', A(e.consumo)], ['Bateria', `${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}`], ['Passa a sobrar a partir de', `${num(e.inicio, 0)} voltas/min`], ['Tensão na saída do regulador', `${num(s.saida, 1)} V${falhou ? '' : ` (limite: ${num(VREG, 1)} V)`}`], ['Tensão do alternador sozinho', `${num(e.vazio, 0)} V`]] as const).map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''); if (lt !== leitura) leit.innerHTML = leitura = lt;
    const f = falhou && p.falha ? p.falha.aviso : e.saldo < 0 ? `O alternador dá ${A(e.alternador)} e a moto gasta ${A(e.consumo)}: a bateria cede os ${A(-e.saldo)} que faltam.` : `O alternador dá ${A(e.alternador)} e a moto gasta ${A(e.consumo)}: sobram ${A(e.saldo)} para a bateria.`; if (frase.textContent !== f) frase.textContent = f; frase.hidden = !falhou && estado.guiado && !estado.livre;
    const b = barraDe(), fr = estado.t / b - Math.floor(estado.t / b), w0 = s.w[0]; if (document.activeElement !== tempo || estado.tocando) tempo.value = String(fr);
    saidaTempo.textContent = estado.historia === 'monta' ? (s.abre > 0.98 ? 'aberto' : s.abre < 0.02 ? 'fechado' : fr < 0.7 ? 'fechando' : 'abrindo') : estado.historia !== 'onda' || barraDe() > 1 ? `${r} voltas/min` : Math.abs(w0) < 0.12 ? 'ímã na frente da bobina' : Math.abs(w0) > 0.95 ? 'troca de ímã' : w0 > 0 ? 'a corrente vai' : 'a corrente volta';
  }

  // ---------- Quadro: tudo sai do instante ----------
  let t0 = performance.now(), ultimo = 0, temaAntes = '';
  const M = new THREE.Matrix4(), CL = new THREE.Color(LARANJA), CA = new THREE.Color(AZUL), CF = new THREE.Color(FALHA), preto = new THREE.Color(0);
  /** Aceso ou apagado: o desenho exagera a diferença, para o revezamento ficar claro (dito no "Saiba mais"). */
  const aceso = (i: number) => i ** 4;
  /** De perto, nos diodos, o fio fica aceso enquanto leva corrente: ali importa o caminho, não o pico. */
  const passando = (i: number) => suave(Math.abs(i) / 0.45);
  /** Quanto a caixa do regulador está transparente, de 0 a 1. */
  let raioX = 0;
  function quadro(agora: number) {
    if (!el.isConnected) { est.descartar(); document.documentElement.classList.remove('alt-trava'); return; }
    // Palco ainda sem tamanho (página carregando): a conta da câmera daria infinito e não voltaria mais.
    if (!palco.clientWidth || !palco.clientHeight) { requestAnimationFrame(quadro); return; }
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora; const mudou = est.medir(); reservar(dt, mudou || estado.quente); const w = palco.clientWidth, hh = palco.clientHeight, p = PASSOS[estado.passo], conduz = estado.guiado && !estado.livre;
    const tema = document.documentElement.dataset.tema ?? ''; if (tema !== temaAntes) { temaAntes = tema; moto.tema(tema === 'escuro'); }
    ida.avancar(dt); const indo = ida.indo, k = ida.k;
    if (!indo && vivas.length) {                                     // o relógio só anda depois da chegada
      if (estado.ate !== null) { const d = estado.ate - estado.t; estado.t += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.12, 3 * Math.abs(d))); if (Math.abs(d) < 1e-6) estado.ate = null; }
      else if (estado.tocando) estado.t += dt * ritmo(estado.historia, estado.rpm, conduz ? p.lenta : 400);
    }
    if (estado.guiado) estado.ex = 0; else { estado.ex += (estado.exAlvo - estado.ex) * Math.min(1, dt * 5); if (Math.abs(estado.ex - estado.exAlvo) < 0.002) estado.ex = estado.exAlvo; }
    const s = instante(estado.t, controles()); agora_ = s; const e = s.e, u = Math.max(s.abre, estado.ex), aberta = u > 0.001, vv = vistaEm(), vista = vv.u < 0.5 ? vv.a : vv.b, junto = !aberta && !(conduz && estado.historia === 'monta');
    const alvoN = { rpm: e.rpm, alternador: e.alternador, consumo: e.consumo, saldo: e.saldo, vazio: e.vazio, saida: s.saida }; for (const x of Object.keys(alvoN) as (keyof typeof alvoN)[]) tela[x] = indo ? saiu[x] + (alvoN[x] - saiu[x]) * k : alvoN[x];
    const acende = conduz && estado.passo === 0 && estado.historia === 'onda', chega = (n: FioMoto) => (acende ? chegadaMoto(n, estado.t) : 1), so = conduz && estado.passo === 2, semLimite = estado.falha === 'naoLimita';
    const dt1 = estado.quente ? 1 : dt; luzGeral = Math.max(0, Math.min(1, luzGeral + (indo ? -dt : dt) / 0.4));
    const opVista = vistaDe(vv.a)[4] + (vistaDe(vv.b)[4] - vistaDe(vv.a)[4]) * vv.u, opMoto = indo && k < 0.75 && vista === 'diodos' ? 0.7 : opVista;   // no caminho até o regulador a moto continua visível, para a pessoa saber por onde passa
    moto.op += (opMoto - moto.op) * Math.min(1, dt1 * 4);

    const abreCaixa = suave(vv.a === 'diodos' ? (vv.b === 'diodos' ? 1 : 1 - 1.6 * vv.u) : vv.b === 'diodos' ? 1.6 * vv.u - 0.6 : 0); raioX = indo && !estado.quente ? raioX + (abreCaixa - raioX) * Math.min(1, dt * 3) : raioX + (abreCaixa - raioX) * Math.min(1, dt1 * 8);
    const menorClarao = 0.03 - 0.016 * raioX;
    uDente.value = esmaecer(uDente.value, junto && (vista === 'bobina' || vista === 'folga'), dt1); for (let j = 0; j < ALT.dentes; j++) uFlux.value[j] = fluxo(j, s.teta) * (so && j ? 0.25 : 1);
    for (const v of vivas) {
      const { nome, mat } = v, parte = PARTES_ELET[nome];
      if (v.fora) { M.copy(v.fora); if (nome === 'ventoinha_helice') M.multiply(new THREE.Matrix4().makeRotationZ(estado.ventoinha && chega('ventoinha') >= 1 ? -s.setas.cargas * 4 : 0.3)); }
      else { const q = poseAberta(nome, v.k, s.teta, u); M.makeRotationZ(q.a).setPosition(q.o[0] / 1000, q.o[1] / 1000, (q.o[2] + AVANCO * u * (nome === 'carcaca' ? 0 : 1)) / 1000); }
      if (indo) ida.pose(v, M); v.m.matrix.copy(M); v.m.matrixWorldNeedsUpdate = true;
      const quer = mostra(v, u, aberta, vista); v.vis = v.vis < 0 || estado.quente ? +quer : esmaecer(v.vis, quer, dt); v.m.visible = v.vis > 0.02;
      mat.color.copy(v.base); v.onda.forca = 0; mat.emissive.copy(preto); let vidro = parte.vidro ?? 1;
      if (nome === 'bobina' && junto) { const i = aceso(s.w[faseDoDente(v.k)]) * (so && v.k ? 0.12 : 1) * (acende ? Math.min(1, estado.t * 5) : 1); mat.color.lerp(CL, i); mat.emissive.copy(CL).multiplyScalar(0.75 * i * i * (indo ? k : 1)); }
      if (conjuntoDe(nome) === 'regulador') vidro = 1 - 0.66 * raioX;
      if (nome === 'regulador') { v.onda.entra.copy(V(levar('regulador', [0, 0, 0]))); v.onda.frente = 0.4; v.onda.cor.copy(CF); v.onda.forca = chega('saida') * (semLimite ? Math.min(1, 0.4 + (s.saida - VREG) / 60) : 0.7 * Math.min(1, e.diodos / 40)) * (1 - raioX); }
      if (conjuntoDe(nome) === 'bateria') { v.onda.entra.copy(V(NA_MOTO.bateria.o)); v.onda.frente = 0.4; v.onda.cor.copy(semLimite ? CF : tela.saldo < 0 ? CA : CL); v.onda.forca = chega('bateria') * (semLimite ? Math.min(0.9, (s.saida - VREG) / 40) : Math.min(0.85, 0.45 + Math.abs(tela.saldo) / 9)); }
      if (conjuntoDe(nome) === 'farol') { const ligado = estado.farol && chega('farol') >= 1; if (ligado) mat.emissive.set(nome === 'farol_corpo' ? 0x4a3c10 : 0xffd75a); if (nome === 'farol_lente') vidro = ligado ? 0.55 : 0.3; }
      if (indo) ida.cor(v); opaco(mat, vidro * v.vis); v.m.renderOrder = vidro < 1 ? 5 : 0; if (vidro < 1) mat.depthWrite = false;
    }

    // Fios: acendem com a corrente que passa, e o clarão mostra o sentido.
    const daBateria = e.saldo < 0 ? -e.saldo / e.consumo : 0;       // parte do consumo que vem da bateria
    for (const n of NOMES_FIO) {
      const f = fios[n], quer = fioVisivel(n, u, vista) && !(indo && saiuAberto && ida.u < 0.7); f.vis = esmaecer(f.vis, quer, dt1); f.m.visible = f.vis > 0.02; opaco(f.m.material, f.vis);
      const ate = f.q.L * chega(n), carga = estado.farol ? e.farol : 0;
      if (n.startsWith('fase')) { const i = Number(n.slice(5)); f.pintar({ cor: CL, mapa: () => luzes.laranja, sentido: s.w[i], forca: 0.95 * (acende && ate < f.q.L ? 1 : aceso(s.w[i]) + (passando(s.w[i]) - aceso(s.w[i])) * raioX) * Math.min(1, ate), clarao: luzGeral * s.w[i] ** 2, desloca: 150 + balanco({ teta: s.teta, pares: ALT.pares }, i), ate }, camera, menorClarao); continue; }
      const amp = n === 'saida' ? e.alternador : n === 'cargas' ? e.consumo : n === 'bateria' ? e.saldo : n === 'farol' ? carga : e.ventoinha, sentido = Math.sign(amp) || 1, forca = Math.abs(amp) < 0.05 ? 0 : 0.6 + 0.35 * Math.min(1, Math.abs(amp) / 14);
      const vezes = s.setas.cargas, passou = Math.floor(vezes), azulNo = (i: number) => n === 'bateria' ? amp < 0 : n !== 'saida' && ((((i - passou) * 0.618 + 0.31) % 1) + 1) % 1 < daBateria, cor = semLimite ? CF : (n === 'bateria' ? amp < 0 : daBateria > 0.99 && n !== 'saida') ? CA : CL;
      f.pintar({ cor, mapa: (i) => semLimite ? luzes.falha : azulNo(i) ? luzes.azul : luzes.laranja, sentido, forca: ate > 0 ? forca : 0, clarao: ate > 0 && forca > 0 ? luzGeral : 0, desloca: sentido * (vezes - passou) * ENTRE_CLAROES, ate }, camera, menorClarao);
    }
    // Dentro do regulador: cada diodo conduz só metade da onda do fio dele; as duas barras levam corrente o tempo todo.
    const visD = Math.min(1, 1.5 * raioX) * (LONGE.has(vista) ? 1 : 0), fase = { teta: s.teta, pares: ALT.pares }, correD = (s.teta * ALT.pares * 180) / (2 * Math.PI);
    for (const n of NOMES_DENTRO) {
      const fd = fiosDentro[n]; fd.vis = visD; fd.m.visible = visD > 0.02; opaco(fd.m.material, visD); if (!fd.m.visible) { fd.pintar({ cor: CL, mapa: () => luzes.laranja, sentido: 1, forca: 0, clarao: 0, desloca: 0, ate: 0 }, camera, menorClarao); continue; }
      const f = Number(n.slice(-1)), L = fd.q.L, qual = n.split('_')[0], w1 = qual === 'barra' ? retificada(s.teta) : qual === 'entra' ? s.w[f] : conduzDiodo(qual === 'sobe', s.w[f]), falha = semLimite && qual !== 'entra';
      fd.pintar({ cor: falha ? CF : CL, mapa: () => (falha ? luzes.falha : luzes.laranja), sentido: qual === 'entra' ? s.w[f] : 1, forca: 0.95 * passando(w1), clarao: luzGeral * passando(w1),
        desloca: qual === 'barra' ? correD : qual === 'entra' ? L / 2 + (balanco(fase, f) * L * 0.42) / 42 : L * travessia(qual === 'sobe', f, fase), ate: L }, camera, menorClarao);
    }
    for (const d of diodos) {
      const i = passando(conduzDiodo(d.saida, s.w[d.f])); d.corpo.mat.emissive.copy(semLimite ? CF : CL).multiplyScalar(0.95 * i); d.faixa.mat.emissive.copy(semLimite ? CF : CL).multiplyScalar(0.45 * i);
      for (const x of [d.corpo, d.faixa]) { x.m.visible = visD > 0.02; opaco(x.mat, visD); }
    }

    // Por cima das peças: farol, clarão que anda na bobina, campo que atravessa a folga e a faixa da folga.
    const opFarol = estado.farol && LONGE.has(vista) && vista !== 'regulador' && vista !== 'diodos' ? luzGeral * suave((chega('farol') - 0.9) * 10) : 0; farolLuz.visible = opFarol > 0.02; farolLuz.material.opacity = 0.85 * opFarol;
    const perto = junto && (vista === 'bobina' || vista === 'frente');
    naBobina.forEach((b, j) => {
      const i = s.w[faseDoDente(j)], f = perto && !(so && j) && j !== 7 ? luzGeral * i * i : 0;   // o dente 7 está atrás da capa dos fios
      b.visible = f > 0.03; if (!b.visible) return; const a = (2 * Math.PI * j) / ALT.dentes, r = 0.0385 - 0.0075 * Math.cos(ALT.pares * s.teta - (faseDoDente(j) * 2 * Math.PI) / 3); b.position.set(r * Math.cos(a), r * Math.sin(a), 0.0195); b.material.opacity = 0.9 * f; b.scale.setScalar(so ? 0.013 : 0.017);
    });
    const fl = fluxo(0, s.teta), opCampo = junto && vista === 'bobina' ? luzGeral * Math.abs(fl) ** 1.5 : 0; campo.visible = opCampo > 0.03; if (campo.visible) { const m = fl > 0 ? luzes.norte : luzes.sul; if (campo.material.map !== m) campo.material.map = m; campo.material.opacity = 0.95 * opCampo; }
    vao.visible = vista === 'folga' && u < 0.02 && !indo;

    // Câmera: vai com o instante, a menos que a pessoa tenha pegado o desenho.
    const l = livre(), dx = w / 2 - (l.x0 + l.x1) / 2, dy = hh / 2 - (l.y0 + l.y1) / 2; if (indo && !estado.quente) { desvio.x = desvio.dx + (dx - desvio.dx) * k; desvio.y = desvio.dy + (dy - desvio.dy) * k; } else { const a = estado.quente || mudou ? 1 : Math.min(0.5, dt * 12); desvio.x += (dx - desvio.x) * a; desvio.y += (dy - desvio.y) * a; }
    if (!estado.camSolta) {
      const c = vv.u > 0 ? arco(doVista(vv.a), doVista(vv.b), vv.u) : doVista(vv.a);
      if (indo && !estado.quente) ida.olhar(c); else { const a = mudou || estado.quente || vv.u > 0 ? 1 : Math.min(1, dt * 6); ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.copy(c.up); if (vivas.length) estado.quente = false; }
    }
    camera.setViewOffset(w, hh, desvio.x, desvio.y, w, hh); ctl.update(); camera.updateMatrixWorld();
    const parada = !indo && (vv.u === 0 || vv.a === vv.b) && (u < 0.02 || u > 0.97); visNomes = Math.max(0, Math.min(1, visNomes + (estado.nomes && parada ? dt : -2 * dt) / 0.35)); for (const d of spans) d.style.opacity = visNomes.toFixed(2); tracos.style.opacity = visNomes.toFixed(2); if (visNomes > 0) nomear(w, hh, u, vista); medir_(w, hh, vista, parada, dt);
    est.desenhar();
    if (agora - ultimo > 60) {
      ultimo = agora; escrever(s, vista); graficos.hidden = !estado.painel;
      for (const nome of Object.keys(quadros) as Painel[]) { const q = quadros[nome].d, some = estado.painel !== nome; if (q.hidden !== some) q.hidden = some; if (!some) desenharPainel(nome, s, tela); }
    }
    requestAnimationFrame(quadro);
  }

  // ---------- Passeio em perguntas ----------
  const mais = h('details', { class: 'alt-mais' }) as HTMLDetailsElement, maisTxt = h('p'), solto = h('p', { class: 'nota' }, 'Você está mexendo sozinho. Para voltar às perguntas, escolha um número.'), aba = h('span', { class: 'alt-aba' }); mais.append(h('summary', {}, 'Saiba mais'), maisTxt); solto.hidden = true;
  const irPara = (i: number) => {
    const p = PASSOS[i]; deslizar(); Object.assign(estado, { passo: i, livre: false, guiado: true, falha: 'nenhuma', ver: p.ver, painel: p.painel, rpm: p.rpm, farol: true, ventoinha: true, exAlvo: 0, camSolta: false });
    contar(p.historia, 0, true); poeRpm(p.rpm); poeFarol(true); poeVent(true); poeEx(0); selVer.value = p.ver; poeMarcos(); rotuloSe(); tocarOuNao(true);
    maisTxt.innerHTML = p.mais; mais.open = false; mais.hidden = false; solto.hidden = true; miolo.scrollTop = 0; aba.textContent = `Passo ${i + 1} de ${PASSOS.length}`; rotulos_();
  };
  const volta = passeio(PASSOS.map((p, i) => ({
    titulo: p.pergunta, texto: `<span class="alt-r">${p.opcoes.map((o, j) => `<button type="button" class="alt-opcao" data-r="${j}">${o}</button>`).join('')}</span>`, fazer: () => irPara(i),
  })), () => { deslizar(); Object.assign(estado, { livre: true, guiado: false, falha: 'nenhuma', ver: 'tudo', ...LIVRE.tudo, ex: agora_.abre || estado.ex, exAlvo: 0, camSolta: false }); contar('onda', 0, true); poeEx(0); selVer.value = 'tudo'; poeMarcos(); rotuloSe(); tocarOuNao(true); mais.hidden = true; solto.hidden = false; mexer.open = true; aba.textContent = 'Mexer sozinho'; rotulos_(); }, { numeros: true, sairRot: 'Sair do passeio' });
  volta.el.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-r]'); if (!b) return; const p = PASSOS[estado.passo], ok = Number(b.dataset.r) === p.certa;
    b.parentElement!.innerHTML = `<span class="responde"><b style="color:${ok ? 'var(--ok)' : 'var(--erro)'}">${ok ? 'Isso.' : 'Não é bem isso.'}</b> ${p.resposta}</span>`; if (!p.painel) mais.open = true;   // sem gráfico, o texto ocupa o lugar; antes da escolha ele contaria a resposta
    if (!cheia) palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  convite.addEventListener('click', () => { volta.comecar(); palco.scrollIntoView({ block: 'start', behavior: 'smooth' }); });

  const base = import.meta.env.BASE_URL, sobre = h('details', { class: 'fatos' }), cotas = h('details', { class: 'fatos' }), refs = h('details', { class: 'fatos referencias' }), fig = (a: string, l: string) => `<figure><img loading="lazy" src="${base}${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`;
  sobre.innerHTML = '<summary>Três perguntas para tentar antes, e o que este desenho é</summary><ol><li>Os ímãs giram e as bobinas ficam paradas. De onde vem a corrente, se nada encosta em nada?</li><li>Saem três fios do alternador, e a bateria só aceita corrente num sentido. O que precisa existir no meio do caminho?</li><li>Parado no sinal, com farol e ventoinha ligados: a bateria está enchendo ou esvaziando?</li></ol>'
    + '<p class="nota">As peças foram modeladas a partir das fotos dos manuais, do catálogo e de anúncios. <strong>Nada foi medido na moto</strong>. Os 18 dentes das bobinas foram contados numa foto; os 12 ímãs são supostos. O lugar das peças é o do modelo 3D da moto, aproximado; o caminho dos fios é do desenho, e o farol e a ventoinha têm forma simples. A central, o relé com o fusível e a volta da corrente pelo metal não aparecem. As correntes vêm da conta da <a href="#E012">E012</a>. Os "e se" são ilustração, não ensaio. Arraste para girar, role para aproximar.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>';
  cotas.innerHTML = '<summary>De onde vem cada medida (e o que é suposto)</summary><table><tbody>' + COTAS_ELET.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
    + '</tbody></table><p class="nota">O roxo dos ímãs e dos dentes, o laranja e o azul da corrente e o tom claro dos fios apagados são do desenho, assim como o cinza da bateria. Na moto, os três fios do alternador são amarelos.</p>';
  refs.innerHTML = '<summary>Fotos e pranchas de referência</summary><div class="figs">' + fig('catalogo/fotos/ug2-22.jpg', 'Catálogo UG2, prancha 22: rotor e estator') + fig('catalogo/fotos/PD402006-rota-1.jpg', 'Regulador PD402006, foto de anúncio') + fig('pecas/eletrica-chicote.jpg', 'Chicote na moto, nota de treinamento da FI: bateria, regulador e relé juntos sob o banco') + fig('catalogo/fotos/ug2-50.jpg', 'Catálogo UG2, prancha 50: bateria') + fig('pecas/eletrica-circuito-carga.png', 'Diagrama do circuito de carga, nota de treinamento da FI') + '</div>';
  const liga = h('p', { class: 'nota' }); liga.innerHTML = 'Fichas: <a href="#CAT/eletrica.estator">estator</a>, <a href="#CAT/eletrica.rotor">rotor</a>, <a href="#CAT/eletrica.regulador">regulador</a>, <a href="#CAT/eletrica.bateria">bateria</a>. Veja também <a href="#F5-ELET/partida">a partida por dentro</a>.';
  
  // ---------- Tela cheia e painel que recolhe ----------
  const cheiaB = botao('', () => { void alternar(); }), recolher = botao('', () => { painel.classList.toggle('recolhido'); rotulos_(); }), controles_ = botao('Controles', () => { mexer.open = true; tela_.classList.toggle('com-mexer'); rotulos_(); });
  cheiaB.classList.add('alt-cheia'); recolher.classList.add('alt-recolher'); controles_.classList.add('alt-controles'); l0.append(controles_);
  function rotulos_() {
    const rec = painel.classList.contains('recolhido'), nome = cheia ? 'Sair da tela cheia' : 'Tela cheia'; cheiaB.innerHTML = `<span aria-hidden="true">${cheia ? '✕' : '⛶'}</span> <span class="rot">${nome}</span>`; cheiaB.setAttribute('aria-label', nome); cheiaB.title = `${nome} (tecla ${cheia ? 'Esc' : 'F'})`;
    recolher.innerHTML = ''; recolher.append(rec ? '‹ ' : 'Recolher ›'); if (rec) recolher.append(aba); recolher.setAttribute('aria-expanded', String(!rec)); recolher.setAttribute('aria-label', rec ? `Expandir o painel: ${aba.textContent}` : 'Recolher o painel'); controles_.setAttribute('aria-expanded', String(tela_.classList.contains('com-mexer')));
  }
  let rolagem = 0;
  /** Entra ou sai: só a disposição muda; o passo, o instante e a resposta ficam como estão. */
  const por_ = (x: boolean) => {
    if (x === cheia) return; if (x) rolagem = scrollY; cheia = x; tela_.classList.toggle('cheia', x); document.documentElement.classList.toggle('alt-trava', x); if (!x) { tela_.classList.remove('com-mexer'); scrollTo({ top: rolagem, behavior: 'instant' }); } rotulos_();
  };
  // Onde o navegador não deixa (iPhone), a cena ocupa a janela só pelo estilo.
  async function alternar() { if (cheia) { if (document.fullscreenElement) await document.exitFullscreen(); por_(false); return; } por_(true); try { await tela_.requestFullscreen?.(); } catch (e) { console.warn('Tela cheia só na janela:', e); } }
  const aoMudar = () => { if (!el.isConnected) { document.removeEventListener('fullscreenchange', aoMudar); return; } if (!document.fullscreenElement) por_(false); };
  const aoTeclar = (ev: KeyboardEvent) => {
    if (!el.isConnected) { document.removeEventListener('keydown', aoTeclar); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return; const a = ev.target as HTMLElement, campo = a.matches?.('select, textarea, [contenteditable], input:not([type=range]):not([type=checkbox])');
    if (ev.key === 'Escape' && cheia && !document.fullscreenElement) por_(false); else if (ev.key.toLowerCase() === 'f' && !campo) { ev.preventDefault(); void alternar(); }
  };
  document.addEventListener('fullscreenchange', aoMudar); document.addEventListener('keydown', aoTeclar);

  const numerosAgora = h('details', { class: 'fatos' }); numerosAgora.append(h('summary', {}, 'Os números de agora'), leit);
  palco.append(cheiaB); colCena.append(palco, linhaT); cab.append(volta.numeros, recolher); miolo.append(volta.el, solto, frase, graficos, mais); painel.append(cab, miolo, volta.nav); tela_.append(colCena, painel, mexer);
  visual.append(tela_, numerosAgora, sobre, cotas, refs, liga);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__alt = { camera, ctl, estado, livre, reserva, palco };   // para medir o centro (P57)
  volta.comecar(); rotulos_(); requestAnimationFrame(quadro);
}
