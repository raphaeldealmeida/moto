// O que a página do quadro declara para o molde (../sistema/pagina.ts): as 8 perguntas, vistas, corte, separação e o que ver.
// As situações e as explicações são as da Aula 17, com as mesmas palavras. Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás.
import type { P3 } from '../../pecas/susp-viva';
import type { Sit } from '../../pecas/quadro-vivo';
import type { Definicao, Pergunta, Vista } from '../sistema/definicao';

export type VerQ = 'tudo' | 'quadro' | 'fixa';
export type FocoQ = 'tudo';
export type NomeVistaQ = 'lado' | 'cima' | 'alto' | 'fixa' | 'frente' | 'tras' | 'corte' | 'joelho' | 'separada' | 'direita' | 'ganha';

/** Ponto da moto (mm: frente, esquerda, cima) na cena. */
export const naCenaQ = (p: readonly number[]): P3 => [-p[1], p[2], -p[0]];
const vista = (a: P3, d: P3, w: number, h: number, moto = 0, up?: P3): Vista => ({ a: naCenaQ(a), d: naCenaQ(d), w, h, moto, ...(up ? { up: naCenaQ(up) } : {}) });
const VISTAS: Record<NomeVistaQ, Vista> = {
  lado: vista([640, 0, 590], [0.1, 1, 0.1], 2200, 1280, 1), direita: vista([640, 0, 590], [0.1, -1, 0.1], 2200, 1280, 1), cima: vista([530, 0, 560], [-0.05, 0, 1], 1430, 620, 0, [0, -1, 0]), alto: vista([560, 0, 560], [0.35, 0.8, 0.75], 1300, 900, 0),
  fixa: vista([500, 0, 575], [-0.5, 1, 0.5], 1240, 820, 0), frente: vista([850, 0, 450], [0.42, 1, 0.24], 1580, 1180, 0.35), tras: vista([420, 0, 450], [-0.42, 1, 0.24], 1560, 1150, 0.35),
  ganha: vista([520, 0, 560], [0.13, 0.5, 1], 1500, 880, 0),
  corte: vista([744, 0, 570], [1, 0.16, 0.3], 480, 520, 0), joelho: vista([560, 0, 590], [-0.75, 0.42, 1], 1100, 1020, 0.55), separada: vista([520, 0, 520], [0.15, 1, 0.22], 2500, 1420, 0),
};
/** Em tela estreita a cena larga é vista de mais perto, no pedaço que importa. */
const EM_PE: Partial<Record<NomeVistaQ, Vista>> = {
  lado: vista([680, 0, 590], [0.35, 1, 0.16], 1950, 1280, 1), cima: vista([560, 0, 560], [-0.05, 0, 1], 600, 1360, 0, [1, 0, 0]), alto: vista([540, 0, 560], [0.75, 0.6, 0.75], 1130, 1010, 0), ganha: vista([530, 0, 560], [0.75, 0.3, 1.1], 1290, 1280, 0), fixa: vista([480, 0, 575], [-0.85, 0.8, 0.55], 1100, 1000, 0),
  frente: vista([850, 0, 450], [0.8, 1, 0.3], 1280, 1230, 0.35), tras: vista([360, 0, 450], [-0.8, 1, 0.3], 1280, 1200, 0.35), joelho: vista([540, 0, 590], [-0.9, 0.3, 1], 940, 1060, 0.55), separada: vista([520, 0, 520], [0.6, 1, 0.3], 2200, 1500, 0),
};

/** O que a cena mostra num passo: `sit`, por onde a força (ou o contorno) acende; `fixa`, os parafusos azuis. */
export interface PassoQ extends Pergunta<VerQ> { sit?: Sit; fixa?: true; /** só o quadro e o motor. */ so?: true; /** segundos do passo. */ dura: number; /** fração do passo em que a luz começa. */ acende: number; lista: ListaQ; cam: [number, NomeVistaQ][] }
export type ListaQ = 'contorno' | 'fixa' | 'frear' | 'acelerar' | 'buraco_d' | 'buraco_t' | 'ganha' | 'custa' | 'corte' | 'geral' | 'separada' | '';
const cor = (x: string) => `<span class="cor-motor">${x}</span>`;
export const FRASE_BAJAJ = 'o quadro "entrega 3 vezes mais rigidez lateral"';
export const PASSOS: PassoQ[] = [
  { pergunta: 'O quadro liga a direção à balança, que segura a roda de trás. Por onde as vigas dele passam?', opcoes: ['Por baixo do motor', 'Pelos dois lados do motor', 'Por cima do tanque'], certa: 1, resposta: 'Pelos dois lados. Elas saem da caixa de direção, contornam o motor e chegam ao pivô da balança. Por isso o quadro se chama perimetral; em inglês, Perimeter Frame.', ver: 'quadro', sit: 'contorno', so: true, dura: 11, acende: 0.5, lista: 'contorno', cam: [[0, 'lado'], [0.14, 'lado'], [0.5, 'cima']],
    mais: `Visto de cima, o motor fica no meio, com uma ${cor('viga')} de cada lado. O contorno que acende é o perímetro: caixa de direção, viga e pivô (o eixo em que a balança gira). O manual da UG2 diz "Tipo Perimetral" (Colômbia, 2025, p. 11 do PDF). A parte cinza, atrás, são tubos mais finos que seguram o banco: não fazem parte do contorno. As vigas são de aço estampado, chapa dobrada na prensa: isso só o manual da versão carburada diz.` },
  { pergunta: 'O que fica preso ao quadro?', opcoes: ['Só o motor', 'Só as rodas', 'Motor, balança, amortecedor, tanque e banco'], certa: 2, resposta: 'Quase tudo. Os pontos azuis mostram onde: motor na frente e atrás, balança no pivô, amortecedor, tanque, banco e pedaleiras. A direção gira dentro da caixa.', ver: 'fixa', fixa: true, dura: 7, acende: 2, lista: 'fixa', cam: [[0, 'alto'], [0.1, 'alto'], [0.6, 'fixa']],
    mais: 'O lugar do pivô e o do amortecedor são os que o modelo da moto já tinha. Os furos da chapa do motor e os da pedaleira vêm de fotos da UG2. Os de trás do motor vêm do manual da versão FI ABS de antes do painel TFT. Os do tanque e do banco, dos desenhos que o fabricante publicou do quadro das versões anteriores. Nenhum foi medido na moto: a diferença pode chegar a 1 ou 2 centímetros.' },
  { pergunta: 'Você freia. Por onde a força do chão chega à moto?', opcoes: ['Pela roda de trás e pela corrente', 'Pelo garfo, pela caixa de direção e pelas vigas', 'Direto da roda ao motor'], certa: 1, resposta: 'Da frente para trás: chão, roda, garfo, caixa de direção, vigas e, no fim, a massa: o motor, a moto e quem pilota.', ver: 'tudo', sit: 'frear', dura: 9, acende: 0.12, lista: 'frear', cam: [[0, 'lado'], [0.08, 'lado'], [0.4, 'frente']],
    mais: 'O chão segura o pneu da frente. A força sobe pela roda e pelo garfo e chega à caixa de direção. Dali as vigas a levam até o que tem massa: o motor, a moto e quem pilota. É o quadro que segura essa massa, que quer continuar andando. A luz mostra por onde a força passa, e não quanto ela vale.' },
  { pergunta: 'Você acelera. Por onde a força entra no quadro?', opcoes: ['Pelo pivô da balança', 'Pela caixa de direção', 'Pelo banco'], certa: 0, resposta: 'De trás para a frente: chão, roda, balança, pivô, vigas e a massa: o motor, a moto e quem pilota.', ver: 'tudo', sit: 'acelerar', dura: 9, acende: 0.12, lista: 'acelerar', cam: [[0, 'lado'], [0.08, 'lado'], [0.4, 'tras']],
    mais: 'A corrente gira a roda de trás, e o pneu empurra o chão para trás. O chão empurra a roda para a frente. A força passa pela balança (o braço que segura a roda de trás), chega ao pivô (o eixo em que esse braço gira) e entra nas vigas.' },
  { pergunta: 'A roda da frente bate numa lombada. Por onde o golpe chega ao quadro?', opcoes: ['Pelo pivô da balança', 'Pelo guidão', 'Pela caixa de direção'], certa: 2, resposta: 'Chão, roda, garfo, caixa de direção e vigas. O garfo encolhe e gasta parte do golpe; o resto chega à caixa.', ver: 'tudo', sit: 'buraco_d', dura: 9, acende: 0.12, lista: 'buraco_d', cam: [[0, 'lado'], [0.08, 'lado'], [0.4, 'frente']],
    mais: 'O chão empurra a roda para cima. No buraco é parecido: o golpe vem da borda dele. Como o garfo é comprido, ele age como alavanca: por isso há um rolamento em cima e outro embaixo, longe um do outro, e a luz entra na caixa pelos dois. Veja em <a href="#F5-DIRECAO">Direção por dentro</a>.' },
  { pergunta: 'E quando é a roda de trás que bate?', opcoes: ['Por dois lugares: o pivô e o amortecedor', 'Só pelo pivô', 'Só pela corrente'], certa: 0, resposta: 'Chão, roda e balança. Dali o golpe entra no quadro por dois lugares: o pivô e o parafuso de cima do amortecedor.', ver: 'tudo', sit: 'buraco_t', dura: 9, acende: 0.12, lista: 'buraco_t', cam: [[0, 'lado'], [0.08, 'lado'], [0.4, 'tras']],
    mais: 'A roda sobe e a balança gira no pivô. O amortecedor encolhe e gasta parte do golpe, e empurra a travessa em que está preso. Veja em <a href="#F5-SUSPT">Suspensão traseira</a>.' },
  { pergunta: 'O que se ganha com uma viga de cada lado do motor?', opcoes: ['A moto gasta menos gasolina', 'Caminho direto, firmeza contra a torção e espaço', 'O motor esfria melhor'], certa: 1, resposta: 'Três coisas: caminho direto da direção ao pivô, resistência à torção e espaço para o motor entre as vigas.', ver: 'quadro', sit: 'contorno', so: true, dura: 9, acende: 0.05, lista: 'ganha', cam: [[0, 'cima'], [0.12, 'cima'], [0.5, 'ganha']],
    mais: `<b>Caminho direto:</b> a viga vai da caixa de direção ao pivô pelo lado do motor, sem descer pela frente e passar por baixo dele. <b>Resiste à torção:</b> duas vigas altas e afastadas uma da outra são mais difíceis de torcer. Esses dois pontos estão numa página da Bajaj sobre a Pulsar NS125, que também é perimetral; é texto de divulgação. <b>Espaço:</b> o motor fica entre elas. Este é explicação geral. <b>O que a Bajaj afirma</b> (manual de serviço da FI ABS, versão anterior à UG2, p. 24 do PDF): ${FRASE_BAJAJ} que o da Pulsar 220. É frase do fabricante; não foi medido nem calculado aqui. Rigidez lateral é o quanto ele resiste a entortar para os lados: é parente da torção, mas não é a mesma medida.` },
  { pergunta: 'Todo desenho de quadro é uma troca. Qual é o preço deste?', opcoes: ['Não tem preço', 'Ele não aguenta garupa', 'Ocupa largura e atrapalha mexer no motor'], certa: 2, resposta: 'As vigas ocupam largura entre o motor e os joelhos, e deixam menos lugar para a mão e a ferramenta.', ver: 'quadro', so: true, dura: 7, acende: 2, lista: 'custa', cam: [[0, 'alto'], [0.1, 'alto'], [0.55, 'joelho']],
    mais: '<b>Largura:</b> as vigas passam entre o motor e os joelhos de quem pilota, e ocupam esse espaço. <b>Acesso ao motor:</b> com uma viga de cada lado, sobra menos lugar para a mão e a ferramenta. As duas coisas são explicação geral, sem número da NS200. Para comparar com o berço e a treliça, veja a <a href="../aulas/17-quadro-e-direcao.html">Aula 17</a>.' },
];

export const DEFINICAO: Definicao<VerQ, FocoQ> = {
  titulo: 'Quadro perimetral', linha: 'Caminho da força: arraste', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaQ]) || VISTAS[x as NomeVistaQ], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Oito perguntas: por onde as vigas passam, o que prende nelas e por onde a força anda.', mexer: 'Escolha uma situação e veja por onde a força passa. Clique numa peça para abrir a ficha.', desmontar: 'Afaste a direção, o motor e a balança para ver o quadro sozinho, ou corte as vigas ao meio.' },
  deOnde: [['lado', 'De lado, a moto inteira'], ['direita', 'Do outro lado'], ['cima', 'De cima: o contorno'], ['alto', 'Do alto, pela frente'], ['fixa', 'Do alto, por trás'], ['joelho', 'De onde senta quem pilota']],
  oQueVer: [{ v: 'tudo', t: 'Quadro, rodas, garfo e balança', vista: 'frente' }, { v: 'quadro', t: 'Só o quadro e o motor', vista: 'alto', perto: true }, { v: 'fixa', t: 'Onde cada coisa prende', vista: 'fixa', perto: true }],
  separar: [{ v: 'tudo', t: 'a direção, o motor e a balança', vista: 'separada' }], cortes: [{ v: 'viga', t: 'As duas vigas em corte, vistas de frente', vista: 'corte' }],
  nomes: [],   // os nomes mudam com a situação: estão em ./cena.ts
  pecas: new Set(['direcao.coluna', 'direcao.mesa_superior', 'direcao.mesa_inferior', 'direcao.rolamentos', 'garfo.tubos', 'roda.d', 'roda.t', 'quadro.balanca', 'motor.carcaca']), mover: () => ({}), sobACarenagem: [], vistaDoProc: () => 'frente',
  soNoCatalogo: {
    'u25.1': { nome: 'Quadro (Perimeter Frame)', funcao: 'Liga a caixa de direção ao pivô da balança, com uma viga de cada lado do motor, e segura o motor, o amortecedor, o tanque e o banco. Forma tirada dos desenhos do fabricante e de fotos da UG2; o lado direito, as espessuras e o lado de dentro são supostos.' },
    'p28.1': { nome: 'Amortecedor traseiro', funcao: 'Prende embaixo na balança e em cima numa travessa do quadro: é o segundo caminho do golpe da roda de trás.' },
    'p28.17': { nome: 'Eixo da balança (pivô)', funcao: 'Atravessa as duas pernas do quadro e a balança. É nele que a força da roda de trás entra nas vigas.' },
    'p28.2': { nome: 'Parafusos do amortecedor', funcao: 'Prendem o amortecedor: o de baixo na balança, o de cima no quadro.' },
  },
};
