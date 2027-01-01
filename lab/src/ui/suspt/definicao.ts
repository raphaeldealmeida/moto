// O que a página da suspensão traseira declara para o molde (../sistema/pagina.ts): as 8 perguntas, vistas, cortes e o que ver.
// Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás (o `v3` de ../tres).
import type { V3 } from '../../pecas/freio-d';
import { CURSO_MAX, CURSO_PARADA, estadoSusp, quadroDe, type P3 } from '../../pecas/susp-viva';
import { G, num } from '../comum';
import type { Definicao, Pergunta, Vista } from '../sistema/definicao';
import { LOMBA, PARADA, PESO, type Caso } from './conta';
import type { FocoS } from './separar';

export type VerS = 'tudo' | 'semRoda' | 'amort' | 'medidas';
export type NomeVistaS = 'lado' | 'traseira' | 'tras' | 'amort' | 'medidas' | 'corteTras' | 'corteLado' | 'furos' | 'aberto' | 'separado' | 'lomba';

/** Ponto da moto (ISO, mm) na cena (mm). */
export const mm = (p: P3): P3 => [-p[1], p[2], -p[0]];
/** Ponto da moto (mm) de um ponto do amortecedor, no referencial dele, com a moto parada. */
const e0 = estadoSusp(CURSO_PARADA), qa = quadroDe('amortecedor', e0), noAmort = (x: number, y: number, z: number): P3 => [0, 1, 2].map((k) => qa.o[k] + x * qa.x[k] + y * qa.y[k] + z * qa.z[k]) as P3;

// ---------- De onde olhar: sempre do lado direito da moto, ou de trás ----------
const vista = (a: P3, d: V3, w: number, h: number, moto = 0): Vista => ({ a: mm(a), d: mm(d as P3), w, h, moto });
/** O pistão fica quase parado (a haste é presa ao quadro): a câmera olha para ele no meio do curso. */
const PISTAO = ((): P3 => { const e = estadoSusp(CURSO_MAX / 2), q = quadroDe('amortecedor', e); return [0, 1, 2].map((k) => q.o[k] + (e.L - 153) * q.z[k]) as P3; })();
const VISTAS: Record<NomeVistaS, Vista> = {
  lado: vista([620, 0, 470], [0.05, -1, 0.1], 2150, 1240, 1), traseira: vista([215, 0, 385], [-0.12, -1, 0.14], 1060, 860, 0.5), tras: vista([240, 0, 420], [-1.05, -0.95, 0.85], 900, 800, 0.35),
  amort: vista([440, 0, 560], [-0.3, -0.9, 0.12], 480, 425), medidas: vista([158, -100, 380], [0, -1, 0.02], 1080, 800),
  corteTras: vista(noAmort(0, -14, 158), [-0.8, -0.02, 0.19], 330, 345), corteLado: vista(noAmort(0, 0, 155), [0, -1, 0.02], 380, 370, 0.12), furos: vista(PISTAO, [-0.8, -0.02, 0.19], 96, 70),
  aberto: vista([540, 0, 645], [-0.1, -1, 0.16], 620, 480), separado: vista([300, 0, 600], [0.1, -1, 0.2], 1650, 1120, 0.15), lomba: vista([300, 0, 484], [0.02, -1, 0.07], 1080, 1010, 0.9),
};
/** Em tela estreita a peça grande demais para a largura é vista mais de perto, no pedaço que importa. */
const EM_PE: Partial<Record<NomeVistaS, Vista>> = {
  lado: vista([470, 0, 470], [0.05, -1, 0.1], 1500, 1150, 1), lomba: vista([190, 0, 560], [0.02, -1, 0.07], 970, 1180, 0.9), aberto: vista([555, 0, 620], [-0.1, -1, 0.16], 560, 560),
};

// ---------- Passeio ----------
const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`, FIM = estadoSusp(CURSO_MAX);
export interface PassoS extends Pergunta<VerS> {
  /** a roda vai de um a outro (0 a 1), sem parar; iguais: fica parada. */ de: number; ate: number; /** em vez disso, a história da lomba, com e sem óleo. */ lomba?: Caso;
  /** segundos até o fim do caminho da câmera. */ dura?: number; /** quantas vezes mais devagar que o normal. */ lento?: number; /** separa o amortecedor. */ abre?: true; corte?: 'tras' | 'lado';
  /** o que se desenha por cima: o arco da roda; as medidas dos dois; a medida do amortecedor; onde ele é preso; a força da mola; o óleo passando. */ mostra?: ('arco' | 'medidas' | 'encurta' | 'presos' | 'mola' | 'oleo')[];
  cam: [number, NomeVistaS][];
}
export const PASSOS: PassoS[] = [
  { pergunta: 'A roda encontra uma elevação e sobe. O que sobe com ela?', opcoes: ['A moto inteira', 'A balança, que gira', 'O quadro e o banco'], certa: 1, resposta: 'O quadro fica no lugar. A balança gira em volta do eixo dela, e a roda sobe num arco.', ver: 'tudo', de: 0, ate: 1, dura: 9, mostra: ['arco'], cam: [[0, 'lado'], [0.42, 'lado'], [0.66, 'traseira']],
    mais: `O quadro é a parte da moto que leva você. A ${cor('cambio', 'balança azul')} segura a roda de trás e gira em volta de um eixo preso ao quadro, como uma porta na dobradiça. Por isso a roda não sobe reto: ela faz um arco em volta desse eixo (linha azul). A contagem começa com a roda solta no ar. Quando a moto pousa no chão, a traseira dela desce ${num(CURSO_PARADA, 0)} mm; como aqui o quadro fica parado, numa bancada, você vê a roda subir esses ${num(CURSO_PARADA, 0)} mm. O círculo tracejado é o lugar da roda solta.` },
  { pergunta: 'Entre a balança e o quadro há um amortecedor. Onde ele é preso?', opcoes: ['As duas pontas, na balança', 'Em cima no banco, embaixo na roda', 'Em cima no quadro, embaixo na balança'], certa: 2, resposta: 'A ponta de cima não sai do lugar, e a de baixo sobe com a balança. No meio, ele encurta.', ver: 'tudo', de: 0, ate: 1, dura: 5, mostra: ['presos', 'encurta'], cam: [[0, 'amort']],
    mais: `Em cima, a ponta preta é parafusada no quadro; embaixo, a ponta dourada é parafusada na balança. Quando a roda sobe, a ponta de baixo sobe junto, a de cima está presa ao quadro, e o amortecedor é espremido entre as duas (medida laranja). O ponto onde ele prende na balança foi medido num desenho, não na moto: pode estar uns 2 cm fora.` },
  { pergunta: `A roda sobe ${num(CURSO_MAX, 0)} mm. Quanto o amortecedor encurta?`, opcoes: [`Os mesmos ${num(CURSO_MAX, 0)} mm`, 'Mais que a roda', 'Bem menos que a roda'], certa: 2, resposta: `Só ${num(FIM.encurtou, 0)} mm. Ele está preso perto do eixo da balança; a roda, longe. No mesmo giro, quem está longe anda mais.`, ver: 'medidas', de: 0, ate: 1, lento: 1.3, mostra: ['medidas', 'encurta'], cam: [[0, 'medidas']],
    mais: `Compare as duas barras: ${cor('cambio', `a roda sobe ${num(CURSO_MAX, 0)} mm`)} e ${cor('motor', `o amortecedor encurta só ${num(FIM.encurtou, 0)} mm`)}. A balança é uma alavanca: a roda está longe do eixo, e o amortecedor está perto. Em troca, a mola faz mais força: com a moto parada, a roda de trás sustenta uns ${num(Math.round(PESO / 5) * 5, 0)} kg da moto, e a mola empurra com uns ${num(Math.round(e0.forca / G / 10) * 10, 0)} kg, cerca de ${num(e0.forca / G / PESO, 1)} vezes mais. No fim do curso ela chega a uns ${num(Math.round(FIM.forca / G / 10) * 10, 0)} kg. O ponto onde o amortecedor prende foi medido num desenho, não na moto: o valor real deve ficar entre 45 e 50 mm.` },
  { pergunta: 'Por fora, uma mola. O que há dentro do amortecedor?', opcoes: ['Outra mola, menor', 'Só ar', 'Um tubo de óleo e um pistão'], certa: 2, resposta: 'Um tubo cheio de óleo, e dentro dele um pistão com furos, na ponta de uma haste.', ver: 'amort', de: PARADA, ate: PARADA, dura: 5, abre: true, cam: [[0, 'amort'], [0.12, 'amort'], [0.5, 'aberto']],
    mais: 'O amortecedor é duas coisas numa peça só. Por fora, uma mola de aço. Por dentro, um tubo cheio de óleo e um pistão com furos na ponta de uma haste. A haste é presa em cima, no quadro; o tubo, embaixo, na balança. O reservatório ao lado guarda óleo e gás. O interior do amortecedor é suposto: nenhuma foto o mostra. Na balança, os esticadores verdes acertam a posição da roda para regular a corrente, e a guia preta não deixa a corrente raspar no metal.' },
  { pergunta: 'A pancada espremeu a mola. O que ela faz com essa força?', opcoes: ['Guarda e empurra de volta', 'Gasta tudo em calor', 'Passa para o óleo'], certa: 0, resposta: 'Quanto mais espremida, mais ela empurra as duas pontas para fora. É ela que sustenta a moto.', ver: 'amort', de: 0, ate: 1, lento: 1.2, corte: 'tras', mostra: ['mola'], cam: [[0, 'corteTras']],
    mais: `O amortecedor cortado ao meio e visto por trás da moto. A mola guarda a energia da pancada e empurra as pontas para fora: ela fica mais acesa, e as setas crescem, na mesma proporção da força. É ela que sustenta a moto. A força é calculada, não medida: uns ${num(Math.round(e0.forca / G / 10) * 10, 0)} kg com a moto parada e uns ${num(Math.round(FIM.forca / G / 10) * 10, 0)} kg no fim do curso.` },
  { pergunta: 'O tubo sobe em volta do pistão. Por onde o óleo passa?', opcoes: ['Por fora do tubo', 'Pelos furos estreitos do pistão', 'Ele não passa: só aperta'], certa: 1, resposta: 'Pelos furos do pistão. Passar apertado custa força, sempre contra o movimento: isso o freia.', ver: 'amort', de: 0.12, ate: 0.92, lento: 1.7, dura: 6, corte: 'tras', mostra: ['oleo'], cam: [[0, 'corteTras'], [0.08, 'corteTras'], [0.36, 'furos']],
    mais: 'Ao encurtar, o tubo sobe com a balança, e o pistão, preso à haste, fica no lugar. O óleo (verde-água) passa de um lado do pistão para o outro pelos furos estreitos: os fios claros são esse óleo passando. Isso custa força e transforma o movimento em calor. A força do óleo é sempre contra o movimento e some quando ele para; a da mola não some. O óleo que a haste desaloja vai para o reservatório e aperta o gás. O tamanho das setas do óleo é ilustrativo.' },
  { pergunta: 'A roda passa numa lomba, com o óleo freando a mola. E a traseira?', opcoes: ['Sobe, desce e logo assenta', 'Pula várias vezes', 'Nem se mexe'], certa: 0, resposta: 'Ela sobe, desce e em cerca de 1 segundo está quieta (linha verde).', ver: 'tudo', de: PARADA, ate: PARADA, lomba: 'com', corte: 'lado', cam: [[0, 'lomba']],
    mais: `A roda passa numa lomba de ${LOMBA.altura} mm a ${num(LOMBA.velocidade * 3.6, 0)} km/h. Com óleo, a traseira sobe, desce e assenta (linha verde). A cena está em câmera lenta, e as alturas são contadas a partir da moto parada em chão liso (linha tracejada). O amortecedor aparece cortado, com o óleo à vista. A conta é só da traseira: a roda da frente não passa na lomba.` },
  { pergunta: 'A mesma lomba, sem óleo nenhum. O que muda?', opcoes: ['Nada: a mola basta', 'A traseira fica pulando', 'A mola trava'], certa: 1, resposta: 'A mola devolve toda a energia que guardou, e a traseira continua pulando (linha vermelha).', ver: 'tudo', de: PARADA, ate: PARADA, lomba: 'sem', corte: 'lado', cam: [[0, 'lomba']],
    mais: 'Se não houvesse óleo nenhum, a mola devolveria toda a energia que guardou, e a traseira continuaria pulando (linha vermelha). Um amortecedor gasto fica entre os dois casos: ainda freia um pouco, mas a moto balança várias vezes depois de cada buraco. As alturas são contadas a partir da moto parada em chão liso.' },
];

export const DEFINICAO: Definicao<VerS, FocoS> = {
  titulo: 'Suspensão traseira', linha: 'Arraste', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaS]) || VISTAS[x as NomeVistaS], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Oito perguntas, da roda que sobe à lomba com e sem óleo.', mexer: 'Suba e desça a roda, ou passe na lomba com e sem óleo. Clique numa peça para abrir a ficha.', desmontar: 'Separe as peças ou corte o amortecedor ao meio, por trás ou de lado. O interior dele é suposto.' },
  deOnde: [['lado', 'De lado, a moto inteira'], ['traseira', 'De lado, de perto'], ['tras', 'De trás e de cima'], ['amort', 'Amortecedor de perto']],
  oQueVer: [{ v: 'tudo', t: 'Tudo, no lugar', vista: 'traseira' }, { v: 'semRoda', t: 'Sem a roda', vista: 'traseira' }, { v: 'amort', t: 'Só o amortecedor e a balança', vista: 'amort', perto: true }, { v: 'medidas', t: 'Quanto cada um anda, com as medidas', vista: 'medidas' }],
  separar: [{ v: 'sistema', t: 'a suspensão', vista: 'separado' }, { v: 'amort', t: 'o amortecedor', vista: 'aberto' }],
  cortes: [{ v: 'tras', t: 'Amortecedor em corte, visto por trás', vista: 'corteTras' }, { v: 'lado', t: 'Amortecedor em corte, visto de lado', vista: 'corteLado' }],
  nomes: [],   // as peças andam com a roda: os nomes seguem cada uma, em ./cena.ts
  pecas: new Set(['quadro.balanca', 'roda.t', 'roda.t.eixo']), vistaDoProc: () => 'traseira', mover: () => ({}), sobACarenagem: [],
  soNoCatalogo: {
    'p28.1': { nome: 'Amortecedor traseiro (monoshock)', funcao: 'Mola e amortecedor entre o quadro e a balança. A mola sustenta a moto; o óleo freia o movimento. O interior desenhado é suposto.' },
    'p28.2': { nome: 'Parafuso do amortecedor', funcao: 'Prende os olhais do amortecedor ao quadro e à balança.' },
    'p28.10': { nome: 'Guia da corrente', funcao: 'Não deixa a corrente raspar no metal da balança.' },
    'p28.17': { nome: 'Eixo da balança', funcao: 'Atravessa o quadro e a balança: é o pivô em torno do qual ela gira.' },
    'p27.1': { nome: 'Quadro', funcao: 'A parte da moto que leva você. Aqui aparece só um trecho, com a forma simplificada, para mostrar onde as peças prendem. O quadro inteiro está em <a href="#F5-QUADRO">Quadro</a>.' },
  },
};
