// O que a página da lubrificação declara para o molde (../sistema/pagina.ts): as 7 perguntas, as vistas, os cortes, os procedimentos e o que ver. Milímetros, na cena.
import { P_ABRE, PARTES_OLEO, RAZAO_BOMBA, type P3 } from '../../pecas/oleo-viva';
import { num } from '../comum';
import type { Definicao, Pergunta, Vista } from '../sistema/definicao';
import { bar, DENTES_TXT, estado, LENTA, LENTA_RPM, T_FRIO, T_QUENTE, type Historia } from './conta';
import { dirGlb, doGlb, idDe, noMotor } from './pecas';

export type VerO = 'tudo' | 'engrenagens' | 'bomba' | 'valvula' | 'linha' | 'filtro';
export type NomeVistaO = 'lado' | 'engrenagens' | 'bomba' | 'rotores' | 'valvula' | 'linha' | 'filtro' | 'motor' | 'esquerda' | 'baixo' | 'cabecote' | 'aberta' | 'desmonta';
/** Vista dada no referencial dos GLB (o mesmo das peças). */
const g = (a: P3, d: P3, w: number, h: number, moto = 0, up?: P3): Vista => ({ a: doGlb(a), d: dirGlb(d), w, h, moto, ...(up ? { up: dirGlb(up) } : {}) });
/** Vista dada no referencial da cena. */
const c = (a: P3, d: P3, w: number, h: number, moto = 0): Vista => ({ a, d, w, h, moto });
const VISTAS: Record<NomeVistaO, Vista> = {
  lado: c([0, 500, -680], [1, 0.1, -0.1], 2150, 1240, 1),
  engrenagens: g([-15, 62, 26], [0.16, 0.1, 1], 232, 240, 0),
  bomba: g([0, 9, 8], [0, 0, 1], 70, 62),
  rotores: g([0, 1, 8], [0, 0, 1], 52, 46),
  valvula: g([-5, 19, 8], [0, 0, 1], 66, 60),
  linha: g([43, 0, -51], [0, 1, 0.001], 264, 184, 0, [1, 0, 0]),
  filtro: g([90, 0, 28], [0, 1, 0.001], 108, 100, 0, [1, 0, 0]),
  motor: c([30, 441, -732], [0.82, 0.24, -0.55], 288, 428, 0.4),
  esquerda: c([0, 420, -712], [-1, 0.2, -0.2], 340, 400, 0.6),
  baixo: c([-20, 320, -748], [0.4, -1, -0.35], 360, 310, 0.35),
  cabecote: c(noMotor(215, -87, 33), [-0.75, 0.35, 0.55], 190, 170, 0.35),
  aberta: g([20, -18, -72], [-0.74, 0.46, -0.5], 560, 430),
  desmonta: c([60, 310, -742], [1, 0.34, -0.55], 460, 330, 0.25),
};
/** Em tela estreita, o que é comprido é visto de outro jeito. */
const EM_PE: Partial<Record<NomeVistaO, Vista>> = { lado: c([0, 500, -780], [1, 0.1, -0.1], 1500, 1150, 1), linha: g([43, 0, -53], [0, 1, 0.001], 178, 292, 0, [0, 0, -1]), aberta: g([20, -18, -99], [-0.74, 0.46, -0.5], 625, 430) };

export interface PassoO extends Pergunta<VerO> { historia: Historia; /** segundos até o fim do caminho da câmera. */ dura?: number; cam: [number, NomeVistaO][] }
const uni = (cor: string, t: string) => `<b style="color:color-mix(in srgb, ${cor} 68%, currentColor)">${t}</b>`;
const sujo = (t: string) => uni('#8d4f16', t), limpo = (t: string) => uni('#a87f00', t), puxa = (t: string) => uni('#1d63c4', t), empurra = (t: string) => uni('#c23408', t), rosa = (t: string) => uni('#c0106f', t), verde = (t: string) => uni('#1f7a45', t), roxo = (t: string) => uni('#7a2fc0', t);

export const PASSOS: PassoO[] = [
  { pergunta: 'O que faz a bomba de óleo girar?', opcoes: ['Um motorzinho elétrico', 'O virabrequim, por engrenagens', 'A corrente que vai à roda traseira'], certa: 1, resposta: 'O virabrequim. A engrenagem dele gira a da embreagem, e essa gira a engrenagem branca da bomba. Motor girando, bomba girando.', ver: 'engrenagens', historia: 'engrenagens', dura: 4, cam: [[0, 'lado'], [0.2, 'lado'], [1, 'engrenagens']],
    mais: `A bomba não tem motor próprio. A engrenagem pequena, na ponta do virabrequim (${DENTES_TXT.motor} dentes), gira a engrenagem grande da embreagem (${DENTES_TXT.embreagem}), e a grande gira a da bomba (${DENTES_TXT.bomba}, contados na foto). Duas engrenagens que se tocam giram em sentidos opostos: a da embreagem gira ao contrário do virabrequim, e a da bomba volta a girar no mesmo sentido dele. A cada volta do motor, a bomba dá ${num(RAZAO_BOMBA, 2)} volta. As marcas ${rosa('rosa')} começam todas para cima, para comparar os giros. Na tela tudo anda ${num(LENTA, 0)} vezes mais devagar.` },
  { pergunta: 'Dentro da bomba há dois rotores. Como eles levam o óleo?', opcoes: ['O de dentro bate o óleo, como uma hélice', 'O vão entre eles cresce de um lado e puxa, encolhe do outro e empurra', 'Um pistão vai e volta dentro deles'], certa: 1, resposta: 'Pelos vãos. Cada vão cresce num lado e puxa o óleo para dentro; depois encolhe no outro lado e o empurra para fora.', ver: 'bomba', historia: 'vaos', cam: [[0, 'rotores']],
    mais: `A bomba cortada, vista do lado direito da moto. O rotor de dentro tem 4 pontas e gira fora do centro do rotor de fora, que tem 5 vãos. Por isso o espaço entre os dois muda de tamanho ao longo da volta. Siga o vão de contorno preto: enquanto cresce ele fica ${puxa('azul')} e puxa óleo do canal de entrada; enquanto encolhe fica ${empurra('vermelho')} e o empurra para o canal de saída. O medidor mostra o tamanho dele (suposto). O rotor de fora dá 4 voltas enquanto o de dentro dá 5. Os dois canais chegam por trás da bomba; aqui aparecem por cima, como num raio X, e o desenho deles é suposto.` },
  { pergunta: 'Tela, bomba e filtro de papel: em que ordem o óleo passa por eles?', opcoes: ['Filtro de papel, bomba, tela', 'Bomba, tela, filtro de papel', 'Tela, bomba, filtro de papel'], certa: 2, resposta: 'Tela, bomba, filtro de papel. A tela, de malha larga, protege a bomba; o papel, fino, vem depois dela.', ver: 'linha', historia: 'ordem', cam: [[0, 'linha']],
    mais: `O corte visto de cima; ele desce um degrau para passar pela tela, que fica mais baixa. Siga o óleo se enchendo: primeiro a tela, no fundo do motor, depois a bomba, depois o filtro de papel. A tela tem malha larga: segura as lascas grandes, que estragariam os rotores, e quase não atrapalha a bomba a puxar. Um papel fino ali dificultaria a sucção; por isso ele fica depois da bomba, que tem força para empurrar o óleo por ele. O óleo é ${sujo('marrom')} até atravessar o papel, e ${limpo('amarelo')} depois. O lugar das três peças e os canais entre elas são aproximados.` },
  { pergunta: 'No filtro de papel, por onde o óleo atravessa o papel?', opcoes: ['De uma ponta à outra, no comprido', 'De dentro para fora', 'De fora para dentro, e sai limpo pelo meio'], certa: 2, resposta: 'De fora para dentro. A sujeira fica do lado de fora do papel, e o óleo limpo sai pelo meio.', ver: 'filtro', historia: 'filtro', cam: [[0, 'filtro']],
    mais: `O filtro cortado no comprido. O óleo ${sujo('sujo')} chega e enche o espaço em volta do papel. Ele atravessa as pregas de fora para dentro, a sujeira (os pontos pretos) fica presa no lado de fora, e o óleo ${limpo('limpo')} junta no meio e sai pelo furo da borracha. As pregas servem para caber muito papel em pouco espaço. Com o tempo o papel entope: por isso o filtro se troca, e não se lava. Os pontos de sujeira são só do desenho.` },
  { pergunta: 'Com o óleo frio e grosso, o motor acelera e a pressão sobe demais. O que acontece na bomba?', opcoes: ['Um pistão recua contra uma mola, abre um furo e solta parte do óleo', 'A bomba para de girar', 'O filtro de papel abre e o óleo passa direto'], certa: 0, resposta: 'A válvula de alívio abre: o pistão recua contra a mola, destapa o furo e solta parte do óleo. No desenho ele volta à entrada da bomba; isso é suposto.', ver: 'valvula', historia: 'valvula', cam: [[0, 'valvula']],
    mais: `O tubo da válvula cortado ao meio, no alto da bomba. O óleo que sai da bomba empurra o pistão (${roxo('seta roxa')}), e a ${verde('mola')} segura. Parado, o pistão tapa o furo de retorno. Com o óleo a ${num(T_FRIO, 0)} °C e a rotação subindo, a pressão vence a mola: o pistão recua, destapa o furo, e parte do óleo desce pelo canal até a entrada da bomba. A pressão para de subir. No desenho a válvula começa a abrir em ${num(P_ABRE / 1e5, 0)} bar. <strong>Esse número é suposto</strong>, porque o manual não o publica. Nenhum manual diz onde esse óleo acaba: o fluxograma do manual de serviço da carburada (p. 7-4) só desenha uma seta saindo da válvula, para o lado da entrada da bomba. Pode voltar à entrada da bomba ou cair no cárter; a página da lubrificação supõe a entrada.` },
  { pergunta: 'Depois do filtro, para onde vai o óleo limpo?', opcoes: ['Direto de volta ao fundo do motor', 'Para o virabrequim, o cabeçote, o câmbio e o pistão', 'Só para o radiador'], certa: 1, resposta: 'Para quem precisa de óleo: o virabrequim, o comando no cabeçote, os eixos do câmbio e um jato embaixo do pistão. Depois ele pinga de volta ao fundo do motor.', ver: 'tudo', historia: 'caminho', cam: [[0, 'motor']],
    mais: `O motor inteiro, pelo lado direito. Do filtro o óleo ${limpo('limpo')} segue por furos na própria carcaça: um entra pela ponta do virabrequim e lubrifica a biela; outro sobe ao cabeçote, para o comando de válvulas e os balancins; outro vai ao câmbio; e um jato esguicha óleo por baixo do pistão, para esfriá-lo. O interruptor de pressão fica no cabeçote, no fim do caminho: se a pressão chega ali, chegou antes em todo o resto. As galerias são furos, não mangueiras: o desenho só mostra o caminho, que é aproximado.` },
  { pergunta: 'Em marcha lenta, o óleo vai esquentando. O que acontece com a pressão?', opcoes: ['Sobe', 'Não muda', 'Cai'], certa: 2, resposta: `Cai. O óleo quente fica fino e escorre fácil pelas folgas: de ${bar(estado(LENTA_RPM, T_FRIO).p)} a ${num(T_FRIO, 0)} °C para ${bar(estado(LENTA_RPM, T_QUENTE).p)} a ${num(T_QUENTE, 0)} °C.`, ver: 'tudo', historia: 'calor', cam: [[0, 'motor']], eSe: 'E se o motor acelerar?',
    mais: `A pressão é a resistência que as folgas fazem ao óleo que a bomba empurra. Óleo fino passa fácil, e a pressão cai. Com o mesmo calor, mais rotação dá mais pressão, porque a bomba empurra mais óleo por minuto. A 1.400 voltas são ${bar(estado(1400, 50).p)} com o óleo a 50 °C e ${bar(estado(1400, 110).p)} a 110 °C. O manual publica só a pressão a 50 °C, perto de 1.400 voltas; os outros valores são calculados (experimento <a href="#E018">E018</a>), não medidos. A luz de óleo do painel só confere a pressão acima de 3.500 voltas e entre 50 e 60 °C: por isso a moto quente em marcha lenta não a acende.` },
];

const IDS = ['tela', 'tampa_tela', 'bomba', 'valvula_alivio', 'engrenagem_bomba', 'filtro', 'tampa_filtro', 'galeria_succao', 'galeria_recalque', 'galeria_virabrequim', 'galeria_cabecote', 'galeria_cambio', 'bico_pistao', 'interruptor'].map((x) => `oleo.${x}`);
/** As peças dos GLB que andam num procedimento, por peça do grafo. */
const NOMES_GLB = Object.keys(PARTES_OLEO);
export const DEFINICAO: Definicao<VerO, 'tudo'> = {
  titulo: 'Lubrificação por dentro', linha: 'Rotação do motor', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaO]) || VISTAS[x as NomeVistaO], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Sete perguntas, de quem gira a bomba à pressão com o óleo quente.', mexer: 'Mude a rotação e o calor do óleo e veja a pressão e a válvula. Clique numa peça para abrir a ficha.', desmontar: 'Siga os procedimentos do manual (filtro, tela e bomba), separe as peças ou veja os cortes.' },
  deOnde: [['lado', 'De lado, a moto inteira'], ['motor', 'O motor, lado direito'], ['esquerda', 'O motor, lado esquerdo'], ['baixo', 'Por baixo (tela e filtro)'], ['cabecote', 'Interruptor no cabeçote']],
  oQueVer: [{ v: 'tudo', t: 'O caminho do óleo no motor', vista: 'motor' }, { v: 'engrenagens', t: 'As engrenagens que giram a bomba', vista: 'engrenagens', perto: true }, { v: 'bomba', t: 'Os rotores, em corte', vista: 'bomba', perto: true }, { v: 'valvula', t: 'Válvula de alívio, em corte', vista: 'valvula', perto: true }, { v: 'linha', t: 'Tela, bomba e filtro, em corte', vista: 'linha', perto: true }, { v: 'filtro', t: 'Filtro de papel, em corte', vista: 'filtro', perto: true }],
  separar: [{ v: 'tudo', t: 'bomba, tela e filtro', vista: 'aberta' }],
  cortes: [{ v: 'bomba', t: 'Bomba aberta, vista do lado direito', vista: 'bomba' }, { v: 'linha', t: 'Tela, bomba e filtro, vistos de cima', vista: 'linha' }],
  nomes: [],   // os nomes mudam com o que se vê: estão em ./nomes.ts
  pecas: new Set([...IDS, 'motor.carcaca', 'motor.cilindro', 'motor.pistao', 'motor.biela', 'motor.virabrequim', 'embreagem.cesta']),
  sobACarenagem: [], vistaDoProc: () => 'desmonta',
  mover: ({ pecas, movimento: { direcao, distancia } }) => {
    // Cada peça sai pelo eixo dela: o filtro e a bomba para a direita, a tela para a esquerda, o pistão da válvula ao longo do tubo.
    const d: P3 = direcao === 'radial' ? [0, 0, 1] : direcao === 'cima' ? [0, 1, 0] : [pecas.some((p) => /tela/.test(p)) ? -1 : 1, 0, 0];
    return Object.fromEntries(pecas.map((id): [string, P3] => [id, d.map((x) => x * distancia * 1000) as P3]));
  },
};
/** Que peças dos GLB andam com cada peça do grafo. */
export const partesDe = (id: string) => NOMES_GLB.filter((n) => idDe(n) === id && !n.startsWith('oleo_'));
