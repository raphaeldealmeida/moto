// O alternador por dentro: vistas, passos, textos e nomes. Dados da página da elétrica (f5unica.ts).
import { ALT, ENTRADA_ELET, estadoElet, LENTA_RPM, type P3 } from '../../pecas/elet-viva';
import { ALTA_RPM, REGULA_RPM, type Demora, type FalhaElet, type Historia } from '../../pecas/elet-viva2';
import { DENTRO, FAROL_ACESO, levar } from '../../pecas/elet-moto';
import { consumo } from '../../modelos/eletrica';
import { entradaEletrica } from '../../parametros';
import { num } from '../comum';

export const LARANJA = 0xff7a00, AZUL = 0x2f7fd6, FALHA = 0xd6281e, NORTE = 0x7a3fb5, SUL = 0xcdb9ec, VREG = ENTRADA_ELET.Vreg, G = Math.PI / 180;
/** Quanto o alternador avança para fora do motor quando abre (mm): o fundo fica no lugar, e as peças saem na direção de quem olha. */
export const AVANCO = 150;
export const A = (i: number) => `${num(i, 1)} A`, sinal = (i: number) => `${i < 0 ? '−' : '+'}${A(Math.abs(i))}`;
export const lar = (x: string) => `<b style="color:var(--cor-recebe)">${x}</b>`, azul = (x: string) => `<b style="color:var(--cor-cede)">${x}</b>`, roxo = (x: string) => `<b style="color:var(--cor-norte)">${x}</b>`, verm = (x: string) => `<b style="color:var(--cor-falha)">${x}</b>`;

// ---------- Vistas: para onde olha, de que direção, a largura e a altura (mm) que precisam caber, e quanto a moto aparece ----------
/** Direção no referencial do regulador levada para a moto. */
const dirReg = (p: P3): P3 => { const a = levar('regulador', p), b = levar('regulador', [0, 0, 0]); return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
/** Quem olha dentro do regulador vê o lado de trás dele, e os fios saem para o alto da tela, como na foto da peça. */
const DE_FRENTE_REG = dirReg([-0.34, 0.1, -1]);
export const ALTO_REG: [number, number] = [dirReg([0, 1, 0])[0], dirReg([0, 1, 0])[1]];
export type VistaAlt = [P3, P3, number, number, number];
export const VISTAS = {
  moto: [[95, 150, -100], [-0.28, 0.1, 1], 2150, 1230, 1], motoEmPe: [[40, 180, -100], [-0.2, 0.1, 1], 1230, 1000, 1], chegando: [[-2, 34, 0], [-0.5, 0.2, 1], 300, 240, 0.75],
  aberta: [[0, 18, 172], [-0.95, 0.32, 0.6], 520, 270, 0.8], abertaEmPe: [[0, 0, 170], [-0.62, 0.95, 0.5], 330, 420, 0.7], folga: [[50.4, 0, 12], [-0.16, 0.1, 1], 21, 16, 0],
  frente: [[-10, 24, 0], [-0.45, 0.2, 1], 205, 178, 0.7], frenteEmPe: [[-10, 8, 0], [-0.45, 0.2, 1], 205, 178, 0.7], bobina: [[42.5, 1, 6], [-0.55, 0.32, 1], 70, 43, 0], bobinaEmPe: [[44, 1, 6], [-0.5, 0.32, 1], 46, 52, 0],
  diodos: [levar('regulador', [-3, 8, 6]), DE_FRENTE_REG, 205, 122, 0], diodosEmPe: [levar('regulador', [-3, 5, 6]), DE_FRENTE_REG, 108, 148, 0],
  regulador: [[235, 215, -60], [0.1, 0.1, 1], 760, 650, 0.5], baixo: [[45, 236, -100], [0.12, 0.1, 1], 1200, 700, 0.75],
} satisfies Record<string, VistaAlt>;
export type NomeVista = Exclude<keyof typeof VISTAS, `${string}EmPe`>;
export const LONGE = new Set<NomeVista>(['moto', 'chegando', 'regulador', 'diodos', 'baixo']);   // onde aparece o que está fora do alternador
export type Ver = 'tudo' | 'alternador' | 'regulador' | 'diodos';
export type Painel = 'uma' | 'tres' | 'reg' | 'giro';

// ---------- Os seis passos ----------
export interface Passo {
  pergunta: string; opcoes: string[]; certa: number; resposta: string; mais: string;
  historia: Historia; /** quantas vezes mais devagar que a moto. */ lenta: number; rpm: number; demora?: Demora;
  /** quanto de `t` a barra mostra. */ barra: number; marcos: [string, number][];
  /** câmera: [valor de t, vista]. Nas histórias que se repetem, vale a fração; em `onda`, só a primeira vez. */ cam: [number, NomeVista][];
  ver: Ver; painel?: Painel; falha?: { qual: FalhaElet; botao: string; aviso: string };
}
/** A mesma moto com o farol de LED de potência suposta (P59, P60). */
const LED = entradaEletrica({}, 'eletrica.farol_led');
const lentaT = estadoElet(LENTA_RPM, true, true), altaT = estadoElet(ALTA_RPM, true, true), regT = estadoElet(4000, true, true), topoT = estadoElet(REGULA_RPM[1], true, true);
export const MARCOS_BOBINA: [string, number][] = [['ímã norte na frente', 0], ['troca de N por S', 0.25], ['ímã sul na frente', 0.5], ['troca de S por N', 0.75]];
export const MARCOS_FIOS: [string, number][] = [['pico do fio 1', 0.25], ['pico do fio 2', 0.25 + 1 / 3], ['pico do fio 3', 0.25 + 2 / 3]];
export const PASSOS: Passo[] = [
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
    resposta: 'Esvazia devagar: em marcha lenta falta corrente, e a bateria completa. Acelerado sobra, e ela recarrega. Isso com a lâmpada de 55 W da conta; com o farol de LED da sua moto, deve ficar perto do empate.',
    historia: 'estrada', lenta: 400, rpm: ALTA_RPM, barra: 1, marcos: [['marcha lenta', 0.15], ['acelerando', 0.46], ['estrada', 0.7]], cam: [[0, 'baixo']], ver: 'tudo', painel: 'giro',
    falha: { qual: 'semCorrente', botao: 'E se o alternador parar de mandar corrente?', aviso: `Ilustração: a bateria alimentaria tudo sozinha, com ${A(lentaT.consumo)}, em qualquer rotação.` },
    mais: `Farol e ventoinha estão ligados, e a moto gasta ${A(lentaT.consumo)}. Em marcha lenta, a ${num(LENTA_RPM, 0)} voltas, o alternador dá só ${A(lentaT.alternador)}: a bateria cede os ${A(-lentaT.saldo)} que faltam (${azul('azul')}). A ${num(ALTA_RPM, 0)} voltas ele dá ${A(altaT.alternador)}, e a bateria recebe os ${A(altaT.saldo)} que sobram (${lar('laranja')}). Acima de 4.000 voltas a corrente quase não sobe mais, porque as próprias bobinas a seguram. Desligue a ventoinha ou mude a rotação, em "Mexer sozinho". Bateria já cheia aceita bem menos do que sobra. As correntes são calculadas, não medidas, e o consumo da ventoinha e da central é suposto. O do farol é o da lâmpada de 55 W da versão anterior: o da UG2 é de LED e deve gastar menos. Com um LED de ${num(LED.farol, 0)} W (suposto), a marcha lenta fica no empate: o alternador dá ${A(lentaT.alternador)}, e o gasto é de ${A(consumo(LED, true, true))} (veja a <a href="#E012">E012</a>).` },
];
/** Fora do passeio, o que cada escolha de "o que ver" mostra. */
export const LIVRE: Record<Ver, { vista: NomeVista; painel: Painel }> = { tudo: { vista: 'baixo', painel: 'giro' }, alternador: { vista: 'frente', painel: 'tres' }, regulador: { vista: 'regulador', painel: 'reg' }, diodos: { vista: 'diodos', painel: 'reg' } };

// ---------- Nomes: só dizem que peça é ----------
/** `ex`: acompanha essa peça quando o alternador abre. `larga`: só em tela larga. */
export interface Nome { t: string; em: P3; v: NomeVista[]; ex?: string; larga?: true }
const de = (c: Parameters<typeof levar>[0], p: P3) => levar(c, p);
export const NOMES: Nome[] = [
  { t: 'Alternador', em: [-30, -44, 16], v: ['moto', 'regulador'] }, { t: 'Regulador', em: de('regulador', [0, -20, 12]), v: ['moto', 'regulador', 'baixo'] }, { t: 'Bateria', em: de('bateria', [30, -10, -44]), v: ['moto', 'regulador'] },
  { t: 'Farol', em: de('farol', [0, 10, 0]), v: ['moto', 'baixo'] }, { t: 'Ventoinha', em: de('ventoinha', [0, -30, 0]), v: ['moto', 'baixo'], larga: true },
  { t: 'Virabrequim', em: [0, 12, -62], v: ['aberta'], ex: 'ponta_virabrequim' }, { t: 'Chaveta', em: [0, 11, -14], v: ['aberta'], ex: 'chaveta', larga: true }, { t: 'Rotor com ímãs', em: [0, 60, 0], v: ['aberta'], ex: 'copo_rotor' },
  { t: 'Bobinas', em: [0, 50, 4], v: ['aberta'], ex: 'nucleo_estator' }, { t: 'Sensor de rotação', em: [-74, 14, -12], v: ['aberta'], ex: 'sensor', larga: true }, { t: 'Tampa', em: [0, 70, 10], v: ['aberta'], ex: 'tampa_magneto' },
  { t: 'Bobina', em: [40, 3.5, 14], v: ['folga', 'bobina'] }, { t: 'Folga', em: [50.4, 3, 13.4], v: ['folga'] }, { t: 'Dente de aço', em: [47.4, -3.4, 13], v: ['bobina'] }, { t: 'Ímãs do rotor', em: [53.6, 4.6, 13.4], v: ['folga', 'bobina'] },
  { t: 'Diodo', em: de('regulador', [DENTRO.diodoSaida, DENTRO.linha[0], DENTRO.fundo]), v: ['diodos'] }, { t: 'Fio de saída', em: de('regulador', [9, 58, 4]), v: ['diodos'] }, { t: 'Três fios do alternador', em: de('regulador', [-14, 58, 4]), v: ['diodos'] }, { t: 'Ligação com o metal da moto', em: de('regulador', [DENTRO.volta, -12, DENTRO.fundo]), v: ['diodos'], larga: true },
  { t: 'Rotor', em: [46, 36.5, 15], v: ['frente', 'chegando'] }, { t: 'Ímãs', em: [39, -36, 13], v: ['frente', 'chegando'] }, { t: 'Bobinas', em: [27, 27, 15], v: ['frente', 'chegando'] }, { t: 'Três fios', em: [-68, 76, 17], v: ['frente', 'chegando'] },
];

// ---------- Legenda de cores, por vista ----------
export const LEG_MOTO = `Aceso em ${lar('laranja')}: corrente do alternador. Em ${azul('azul')}: corrente da bateria.`, LEG_ALT = `${lar('Laranja')}: corrente. Ímãs: ${roxo('roxo')}, norte; lilás, sul.`;
export const LEG: Record<NomeVista, string> = { moto: LEG_MOTO, chegando: LEG_ALT, baixo: LEG_MOTO, regulador: `${LEG_MOTO} O clarão mostra para onde ela anda.`, diodos: `Aceso em ${lar('laranja')}: corrente passando; o clarão mostra para onde. O arranjo dentro da caixa é do desenho.`, aberta: `Ímãs: ${roxo('roxo')}, norte; lilás, sul (cores do desenho).`, folga: `Ímãs: ${roxo('roxo')}, norte; lilás, sul. <span class="responde">Faixa amarela: a folga</span> (cores do desenho).`, frente: `${LEG_ALT} O clarão mostra para onde a corrente anda.`, bobina: `${LEG_ALT} O dente fica da cor do ímã; o clarão anda com a corrente.` };
