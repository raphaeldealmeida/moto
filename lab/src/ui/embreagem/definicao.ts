// O que a página do trem de força e da embreagem declara para o molde (../sistema/pagina.ts): as 8 perguntas, vistas, cortes e o que ver.
// Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás (o `v3` de ../tres).
import { grafo, type Passo as PassoDoManual } from '../../pecas/grafo';
import { num } from '../comum';
import type { Definicao, P3, Pergunta, Vista } from '../sistema/definicao';
import { AMPLIA, r, T } from './conta';
import type { FocoE } from './separar';

export type VerE = 'tudo' | 'embreagem' | 'motor' | 'transmissao' | 'roda' | 'caminho';
export type NomeVistaE = 'lado' | 'cima' | 'esquerda' | 'corrente' | 'cambio' | 'motor' | 'semaforo' | 'fora' | 'lados' | 'proc' | 'aberta' | 'meio' | 'folgas' | 'quarto' | 'separado';
/** O centro da embreagem, no plano da engrenagem dela. */
const E: P3 = [-r.yPrimaria * 1000, r.eixoEntrada[2] * 1000, -r.eixoEntrada[0] * 1000], deE = (s: number, y = 0, z = 0): P3 => [E[0] + s, E[1] + y, E[2] + z];
const VISTAS: Record<NomeVistaE, Vista> = {
  lado: { a: [0, 470, -620], d: [1, 0.1, 0.05], w: 2150, h: 1240, moto: 1 }, cima: { a: [10, 335, -318], d: [0.62, 0.72, 0.36], w: 1300, h: 740, moto: 0.3 },
  esquerda: { a: [-60, 345, -330], d: [-1, 0.3, 0.12], w: 1320, h: 660, moto: 0.35 }, corrente: { a: [-105, 325, -300], d: [-0.95, 0.3, 0.3], w: 1040, h: 330, moto: 0.12 },
  cambio: { a: [-20, 370, -668], d: [0.25, 0.8, 0.75], w: 280, h: 190, moto: 0 }, motor: { a: [10, 475, -805], d: [0.85, 0.2, 0.55], w: 330, h: 350, moto: 0.12 },
  semaforo: { a: [30, 362, -520], d: [0.8, 0.3, -0.52], w: 550, h: 330, moto: 0.12 },
  fora: { a: deE(38, 0, -16), d: [1, 0.26, 0.5], w: 215, h: 164, moto: 0 }, lados: { a: deE(38, 0), d: [0.85, 0.36, 0.95], w: 185, h: 158, moto: 0 }, proc: { a: deE(95, -4), d: [0.74, 0.4, 0.92], w: 330, h: 190, moto: 0 }, aberta: { a: deE(210, -4), d: [0.74, 0.4, 0.92], w: 560, h: 250, moto: 0 },
  meio: { a: deE(38), d: [0.13, 0.08, 1], w: 172, h: 146, moto: 0 }, folgas: { a: deE(47, 24), d: [0.05, 0.05, 1], w: 100, h: 88, moto: 0 },
  quarto: { a: deE(38), d: [0.4, 0.36, 1], w: 176, h: 146, moto: 0 }, separado: { a: [20, 400, -330], d: [0.75, 0.6, 0.6], w: 1500, h: 1040, moto: 0.1 },
};
/** Em tela estreita a peça grande demais para a largura é vista mais de perto, no pedaço que importa. */
const EM_PE: Partial<Record<NomeVistaE, Vista>> = {
  lado: { ...VISTAS.lado, a: [0, 470, -470], w: 1500, h: 1150 }, cima: { ...VISTAS.cima, a: [10, 300, -345], d: [0.95, 0.72, 0.42], w: 1080, h: 860 }, semaforo: { ...VISTAS.semaforo, a: [40, 372, -575], w: 370, h: 330 }, fora: { ...VISTAS.fora, w: 190 }, meio: { ...VISTAS.meio, w: 140 }, quarto: { ...VISTAS.quarto, w: 150 },
  aberta: { ...VISTAS.aberta, d: [0.95, 0.62, 0.6], w: 420, h: 330 }, folgas: { ...VISTAS.folgas, a: deE(45, 16), w: 98, h: 118 },
};

const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`;
export const VOLTAS = (m: number) => T.primaria * T.marchas[m - 1] * T.final;
/** O que move a cena em cada passo: a força pelo caminho; as peças abertas, um lado de cada vez; as molas; a manete; as voltas até a roda; os discos gastos. */
export type Historia = 'caminho' | 'lados' | 'molas' | 'manete' | 'parar' | 'sair' | 'gasto' | 'voltas';
export interface PassoE extends Pergunta<VerE> {
  historia: Historia; /** a manete vai de um a outro (0 a 1); iguais: fica parada. */ de: number; ate: number; /** espera em cada ponta (s). */ pausa?: number; /** segundos até o fim do caminho da câmera. */ dura?: number; abre?: true; corte?: 'meio' | 'quarto'; cam: [number, NomeVistaE][];
}
export const PASSOS: PassoE[] = [
  { pergunta: 'A queima empurra o pistão. Por onde essa força chega à roda?', opcoes: ['Por uma corrente ligada ao pistão', 'Por engrenagens, discos e uma corrente', 'Pelo óleo, sob pressão'], certa: 1, resposta: 'Do pistão ao virabrequim, à embreagem, às engrenagens do câmbio e, pela corrente, à roda.', ver: 'tudo', historia: 'caminho', de: 0, ate: 0, dura: 7, cam: [[0, 'lado'], [0.15, 'lado'], [0.62, 'cima']],
    mais: `Siga o amarelo: a força desce do pistão pela biela, gira o virabrequim e passa, dente com dente, para a cesta da embreagem. Os discos a entregam ao eixo de entrada do câmbio; um par de engrenagens a leva ao eixo de saída; o pinhão puxa a corrente, e a corrente puxa a coroa, presa à roda. Tudo gira em câmera lenta, com as relações reais. O brilho mostra a ordem do caminho, e não a velocidade: na moto a força chega à roda quase na mesma hora.` },
  { pergunta: 'Dentro da embreagem, quem gira com o motor e quem gira com o câmbio?', opcoes: ['Tudo gira com o motor', 'Um lado com cada um: discos alternados', 'Tudo gira com o câmbio'], certa: 1, resposta: 'Cesta e discos de fricção, com o motor. Discos de aço, cubo e eixo, com o câmbio.', ver: 'embreagem', historia: 'lados', de: 1, ate: 1, dura: 6, abre: true, cam: [[0, 'fora'], [0.1, 'fora'], [0.45, 'aberta']],
    mais: `Primeiro, com o motor ligado e a moto parada, gira só o que é ${cor('motor', 'laranja')}. Depois, com o motor desligado e a moto empurrada, gira só o que é ${cor('cambio', 'azul')}. Nas duas vezes a manete está puxada. Os 6 discos de ${cor('motor', 'fricção')} encaixam por fora, nas fendas da cesta. Os 5 de ${cor('cambio', 'aço')} encaixam por dentro, nos dentes do cubo. Eles se alternam: um de fricção, um de aço, e assim por diante. No fundo fica o platô, com 3 torres que passam pelas janelas do cubo.` },
  { pergunta: 'Ninguém toca na manete. Quem aperta os discos uns contra os outros?', opcoes: ['As molas', 'O cabo da manete', 'O giro do motor'], certa: 0, resposta: 'As molas empurram a placa para fora; ela puxa o platô, que esmaga os discos contra o cubo.', ver: 'embreagem', historia: 'molas', de: 0, ate: 0, corte: 'meio', cam: [[0, 'meio']],
    mais: 'A embreagem cortada ao meio, com o motor parado. As molas se apoiam em copos nos braços do cubo e empurram a placa para longe do câmbio. A placa está parafusada nas torres do platô (embaixo, no corte) e o puxa junto. O platô esmaga os discos contra a borda larga do cubo. Isso acontece sozinho, sem ninguém tocar na manete.' },
  { pergunta: 'Você puxa a manete. O que acontece lá dentro?', opcoes: ['Os discos são apertados com mais força', 'A haste vence as molas e solta os discos', 'A cesta sai do lugar'], certa: 1, resposta: 'A haste empurra a placa contra as molas, o platô recua, e abre-se uma folga entre os discos.', ver: 'embreagem', historia: 'manete', de: 0, ate: 1, pausa: 1.6, dura: 5, corte: 'meio', cam: [[0, 'meio'], [0.3, 'meio'], [0.75, 'folgas']],
    mais: `O cabo puxa uma alavanca na tampa (não desenhada), que empurra a haste. A haste empurra a placa na direção do câmbio, contra as molas. O platô recua junto e abre uma folga entre os discos, desenhada ${AMPLIA} vezes maior: de verdade são cerca de 0,1 mm em cada face, valor suposto.` },
  { pergunta: 'Parado no semáforo, em 1ª, com a manete puxada. O que continua girando?', opcoes: ['O lado do motor', 'O lado do câmbio', 'Nada'], certa: 0, resposta: 'A cesta e os discos de fricção seguem com o motor. O cubo, os discos de aço e o câmbio param.', ver: 'tudo', historia: 'parar', de: 0, ate: 1, cam: [[0, 'semaforo']],
    mais: `Há um risco rosa pintado na cesta, outro no cubo e outro no pneu. Com a manete solta, os da embreagem andam alinhados: nada escorrega. Com a manete puxada, o lado ${cor('motor', 'laranja')} continua girando com o motor; o ${cor('cambio', 'azul')} freia até parar, porque a moto freou até parar no semáforo, em 1ª. A roda, a corrente e o câmbio inteiro param com ele.` },
  { pergunta: 'Você solta a manete devagar para sair. O que os discos fazem antes de prender?', opcoes: ['Prendem de uma vez', 'Escorregam até igualar os giros', 'Giram ao contrário'], certa: 1, resposta: 'Escorregam: o motor, mais rápido, arrasta o câmbio até os dois girarem juntos.', ver: 'embreagem', historia: 'sair', de: 1, ate: 0, corte: 'quarto', cam: [[0, 'lados']],
    mais: `Soltando devagar, os discos se encostam antes de prender. O ${cor('motor', 'motor')} gira mais rápido e arrasta o ${cor('cambio', 'câmbio')} aos poucos: é a patinação, que faz a moto sair sem tranco. O atrito vira calor (vermelho nos discos), e o óleo o leva embora. No fim, a haste deixa de segurar a placa e toda a força das molas volta para os discos.` },
  { pergunta: 'Com os anos, os discos ficam finos. O que muda, com a manete solta?', opcoes: ['A mola aperta menos, e eles escorregam', 'A mola aperta mais', 'Nada, até quebrar'], certa: 0, resposta: 'A pilha fica mais fina, a mola se estica e aperta menos: o motor gira mais que o câmbio.', ver: 'embreagem', historia: 'gasto', de: 0, ate: 0, dura: 6, corte: 'quarto', cam: [[0, 'quarto']],
    mais: 'Ilustração. Primeiro, discos novos: as molas apertam forte (amarelas), e tudo gira junto. Depois eles afinam, o amarelo enfraquece, e só então os discos escorregam (vermelho). Disco gasto deixa a pilha mais fina; a mola estica um pouco mais, aperta menos, e a embreagem pode patinar mesmo com a manete solta: o motor acelera e a moto não acompanha. O desenho mostra o desgaste do limite do manual, ampliado 2,5 vezes. Quanto ela escorrega aqui é ilustrativo; a conta está na <a href="#E013">E013</a>.' },
  { pergunta: 'Em 1ª marcha, quantas voltas o motor dá para a roda dar uma?', opcoes: ['Uma', `Cerca de ${num(VOLTAS(6), 0)}`, `Cerca de ${num(VOLTAS(1), 0)}`], certa: 2, resposta: `${num(VOLTAS(1), 1)} em 1ª e ${num(VOLTAS(6), 1)} em 6ª. Menos giro na roda, mais força nela.`, ver: 'tudo', historia: 'voltas', de: 0, ate: 0, dura: 4, cam: [[0, 'esquerda']],
    mais: 'São três reduções em seguida: a primária (do virabrequim à cesta), o par da marcha e a corrente. Em cada uma, uma roda pequena move uma maior: o giro cai e a força de torção cresce na mesma medida, menos as perdas. O pinhão e a coroa giram no mesmo sentido, porque a corrente os liga por fora. O virabrequim também gira no sentido da roda: são duas inversões, uma na primária e outra no par da marcha. Os dentes de todas as engrenagens são oficiais (manual de serviço).' },
];

const DO_TREM = new Set(['sis.motor', 'sis.transmissao', 'sis.roda_t']);
export const DEFINICAO: Definicao<VerE, FocoE> = {
  titulo: 'Trem de força e embreagem', linha: 'Manete', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaE]) || VISTAS[x as NomeVistaE], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Oito perguntas, do pistão ao pneu e por dentro da embreagem.', mexer: 'Puxe a manete, troque de marcha e mude a rotação do motor. Clique numa peça para abrir a ficha.', desmontar: 'Siga um procedimento do manual, separe as peças ou corte a embreagem.' },
  deOnde: [['lado', 'De lado, a moto inteira'], ['cima', 'De cima'], ['esquerda', 'Lado da corrente'], ['fora', 'Lado da embreagem'], ['motor', 'Pistão, biela e virabrequim'], ['cambio', 'Câmbio de perto'], ['corrente', 'Corrente, pinhão e coroa']],
  oQueVer: [{ v: 'tudo', t: 'Tudo, no lugar', vista: 'cima' }, { v: 'embreagem', t: 'Só a embreagem', vista: 'fora', perto: true }, { v: 'motor', t: 'Só o motor', vista: 'motor' }, { v: 'transmissao', t: 'Só a transmissão', vista: 'cima' }, { v: 'roda', t: 'Só a roda e a balança', vista: 'esquerda' }, { v: 'caminho', t: 'Só o caminho da força, na marcha engatada', vista: 'cima' }],
  separar: [{ v: 'embreagem', t: 'a embreagem', vista: 'aberta' }, { v: 'trem', t: 'o trem de força', vista: 'separado' }],
  cortes: [{ v: 'quarto', t: 'Embreagem sem um quarto', vista: 'quarto' }, { v: 'meio', t: 'Embreagem cortada ao meio, com o motor parado', vista: 'meio' }],
  nomes: [],   // as peças giram e se afastam: os nomes seguem cada uma, em ./cena.ts
  pecas: new Set(grafo.pecas.filter((p) => DO_TREM.has(p.sistema)).map((p) => p.id)), sobACarenagem: [],
  vistaDoProc: (proc) => (proc === 'proc.embreagem' ? 'proc' : proc === 'proc.folga_corrente' ? 'corrente' : 'cima'),
  mover: ({ pecas, movimento: { direcao, distancia } }: PassoDoManual) => Object.fromEntries(pecas.map((id): [string, P3] => [id, direcao === 'tras' ? [0, 0, distancia * 1000] : [-r.ladoCorrente * distancia * 1000, 0, 0]])),
};
