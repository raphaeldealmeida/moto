// O que a página da injeção declara para o molde (../sistema/pagina.ts): as 6 perguntas, as vistas, os cortes, os procedimentos e o que ver. Milímetros, na cena.
import { CURSO, CURSO_MANUAL, KMH_MAX, KMH_MIN, noInjetor, regime, VAZAO_ABERTO, type P3 } from '../../pecas/inj-viva';
import { geometriaInjecao } from '../../pecas/injecao';
import { noFiltro, noModulo } from '../../pecas/inj-tanque';
import { ficha } from '../../catalogo';
import { num } from '../comum';
import type { Definicao, Pergunta, Vista } from '../sistema/definicao';
import { PRESSAO, type Historia } from './conta';
import { dirGlb, doGlb, ORIGEM } from './pecas';

export type VerI = 'tudo' | 'ar' | 'gasolina' | 'comando' | 'evap' | 'tubo' | 'corpo' | 'injetor' | 'bomba' | 'ciclo';
export type NomeVistaI = 'lado' | 'tubo' | 'tanque' | 'injetor' | 'punho' | 'central' | 'ciclo' | 'corpo' | 'bomba' | 'evap' | 'aberta' | 'abertaInj' | 'abertaBomba' | 'abertaCaixa' | 'desmonta' | 'direita' | 'esquerda' | 'admissao' | 'porTanque' | 'filtro' | 'cima';
/** Vista com o ponto dado no referencial dos GLB, que pende com a admissão; o rumo é o da moto (frente, cima, direita), a não ser quando a câmera gira com a peça (`up`). */
const g = (a: P3, d: P3, w: number, h: number, moto = 0, up?: P3): Vista => ({ a: doGlb(a), d: up ? dirGlb(d) : [d[2], d[1], -d[0]], w, h, moto, ...(up ? { up: dirGlb(up) } : {}) });
/** Vista dada no referencial da cena. */
const c = (a: P3, d: P3, w: number, h: number, moto = 0): Vista => ({ a, d, w, h, moto });
/** O mesmo, com o ponto a partir do eixo da borboleta: a vista anda com a admissão (P116). */
const b = ([x, y, z]: P3, d: P3, w: number, h: number, moto = 0): Vista => c([ORIGEM[0] + x, ORIGEM[1] + y, ORIGEM[2] + z], d, w, h, moto);
const S = Math.SQRT1_2;
const VISTAS: Record<NomeVistaI, Vista> = {
  lado: c([0, 500, -680], [1, 0.1, -0.1], 2150, 1240, 1),
  tubo: b([8, -3, -58], [0.84, 0.3, 0.46], 238, 184),
  tanque: c([-8, 756, -839], [0.93, 0.2, -0.3], 370, 300),
  injetor: g(noInjetor(9, 4), [0.25, 0.4, 0.88], 48, 54, 0, [-S, S, 0]),
  punho: c([205, 765, -900], [0.52, 0.68, 0.52], 650, 540, 0.34),
  central: c([0, 614, -606], [0.96, 0.2, 0.18], 580, 420, 0.34),
  ciclo: b([14, -81, -86], [0.9, 0.2, 0.36], 262, 316),
  corpo: b([-2, 15, -10], [-0.5, 0.3, 0.75], 190, 150),
  bomba: g(noModulo([-4, 210, -6]), [0.36, 0.28, 0.89], 210, 130),
  evap: c([0, 820, -590], [0.75, 0.45, 0.5], 860, 480, 0.3),
  aberta: c([-55, 803, -560], [0.93, 0.2, 0.32], 1120, 1120),
  abertaInj: b([-2, 105, -16], [0.98, 0.14, -0.16], 185, 200),
  abertaBomba: g(noModulo([-20, 318, -10]), [0.08, 0.09, 1], 264, 290),
  abertaCaixa: c([8, 764, -370], [0.8, 0.3, -0.5], 600, 580),
  desmonta: c([20, 772, -748], [1, 0.34, -0.55], 560, 470, 0.25),
  direita: c([30, 700, -720], [1, 0.12, -0.15], 900, 740, 0.6),
  esquerda: c([-30, 700, -720], [-1, 0.12, -0.15], 900, 740, 0.6),
  admissao: b([14, -7, -48], [1, 0.45, 0.22], 330, 250, 0.2),
  porTanque: c([0, 858, -790], [1, 0.3, -0.25], 500, 330, 0.3),
  filtro: g(noFiltro(52, 8, 14), [0.3, -0.12, -1], 250, 170, 0.15),
  cima: c([0, 650, -700], [0.05, 1, 0.03], 900, 640, 0.6),
};
/** Em tela estreita, o que é comprido é visto de outro jeito. */
const EM_PE: Partial<Record<NomeVistaI, Vista>> = {
  lado: c([0, 500, -780], [1, 0.1, -0.1], 1500, 1150, 1),
  tubo: b([2, -4, -60], [0.86, 0.3, 0.42], 240, 190),
  punho: c([190, 760, -910], [0.3, 0.76, 0.57], 720, 680, 0.34),
  central: c([0, 618, -606], [0.96, 0.2, 0.18], 590, 440, 0.34),
  tanque: c([-8, 764, -790], [0.93, 0.2, -0.3], 310, 380),
  injetor: g(noInjetor(16, 4), [0.25, 0.4, 0.88], 50, 80, 0, [-S, S, 0]),
};

export interface PassoI extends Pergunta<VerI> { historia: Historia; cam: [number, NomeVistaI][]; dura?: number }
const uni = (cor: string, t: string) => `<b style="color:color-mix(in srgb, ${cor} 68%, currentColor)">${t}</b>`;
const azul = (t: string) => uni('#1d6fd0', t), ambar = (t: string) => uni('#b87800', t), roxo = (t: string) => uni('#8b2fc8', t), verde = (t: string) => uni('#137a44', t);
const ms = (x: number) => `${num(x, 1)} milissegundos`, mm3 = (x: number) => `${num(x, 1)} mm³`;
const r0 = regime(0), ra = regime(KMH_MIN), rb = regime(KMH_MAX);

export const PASSOS: PassoI[] = [
  { pergunta: 'Onde o ar e a gasolina se encontram?', opcoes: ['No tanque, antes de sair', 'No tubo, depois da borboleta, no jato do injetor', 'Dentro do cilindro, cada um entra por um lado'], certa: 1, resposta: 'No tubo, logo depois da borboleta: o injetor solta a gasolina em gotas ali, e o ar que passa leva tudo para o cilindro.', ver: 'tubo', historia: 'encontro', cam: [[0, 'lado'], [0.08, 'lado'], [0.3, 'tubo']], dura: 7,
    mais: `O motor queima ar com gasolina. O ${azul('ar')} vem do filtro, atrás do corpo de borboleta (a caixa dele não aparece neste corte). Ele passa pela borboleta e segue pelo tubo até o motor. A ${ambar('gasolina')} sai do tanque, empurrada pela bomba, desce pela mangueira e chega ao injetor. O injetor solta a gasolina em gotas finas dentro do tubo, logo depois da borboleta. É ali que o jato encontra o ar. Os dois seguem juntos e entram no cilindro quando a válvula de admissão abre. O desenho está cortado ao meio, visto do lado direito da moto.` },
  { pergunta: 'A bomba manda mais gasolina do que o motor gasta. O que acontece com a sobra?', opcoes: ['Vai junto para o injetor, que joga mais', 'Passa pelo regulador de pressão e volta ao tanque', 'Fica acumulada na mangueira'], certa: 1, resposta: `A sobra vence a mola do regulador e volta para o tanque. Assim o injetor recebe quase sempre a mesma pressão (${num(PRESSAO / 1e5, 1)} bar).`, ver: 'bomba', historia: 'sobra', cam: [[0, 'tanque']],
    mais: `A bomba fica dentro do tanque. O motor elétrico gira a roda. A roda puxa a gasolina pela tela e a empurra para a mangueira. No caminho até o injetor está o filtro em linha, o cilindro claro debaixo do tanque: a gasolina entra em volta do papel dobrado, atravessa-o e sai pelo meio, sem a sujeira fina. Para vê-lo de perto, escolha a vista "Filtro de gasolina, debaixo do tanque". Antes da roda, a gasolina está solta no tanque (${uni('#c49a1c', 'amarelo claro')}). Depois da roda, ela está com pressão (${ambar('âmbar')}): o manual pede 2,5 a 2,9 bar. Quando a pressão passa do ponto, ela vence a ${verde('mola')} do regulador, a esfera levanta, e a sobra volta para o tanque. O lugar do regulador neste desenho é suposto: o manual de serviço mostra um filtro e um regulador numa junta fora da bomba antiga. O plano de manutenção da sua moto (UG2) manda <a href="#MAN/injecao">trocar o filtro a cada 15.000 km</a>. O catálogo da sua moto desenha esse filtro (prancha 41), por baixo do tanque e junto da bomba, mas não lhe dá número, e a tabela de manutenção do manual brasileiro só o traz para a Dominar 250 e a 400 (veja em "O que este desenho é").` },
  { pergunta: 'O que abre o injetor, e o que o fecha?', opcoes: ['A pressão da gasolina abre; a bobina fecha', 'A bobina ligada puxa a agulha; a mola fecha', 'O cabo do acelerador abre e fecha'], certa: 1, resposta: 'A central liga a bobina, que puxa a agulha e abre o furo. Desligada a bobina, a mola empurra a agulha de volta e fecha.', ver: 'injetor', historia: 'agulha', cam: [[0, 'injetor']], eSe: 'E se o bico entupir? (ilustração)',
    mais: `O injetor cortado ao meio, cheio de gasolina com pressão. Sem eletricidade, a ${verde('mola')} empurra a agulha contra a sede, e nada passa. Quando a central liga a bobina (${roxo('violeta')}), a bobina vira um ímã e puxa a agulha para longe da sede. A gasolina sai em jato pela placa com furinhos. Há ainda o filtro, na entrada, que segura a sujeira. A pressão quase não muda, então quem decide a quantidade é o tempo aberto. Na peça real a agulha anda menos de ${num(CURSO_MANUAL, 1)} mm; aqui ela anda ${num(CURSO, 1)} mm, para dar para ver. A vazão usada na conta, ${num(VAZAO_ABERTO, 1)} mm³ por milissegundo, é suposta. Use "Separar" para ver as peças do injetor afastadas.` },
  { pergunta: 'Você gira o acelerador. O que o cabo move?', opcoes: ['A agulha do injetor, que solta mais gasolina', 'A polia e a borboleta, que regula o ar', 'A bomba, que manda com mais força'], certa: 1, resposta: 'O cabo gira a polia, e a polia gira a borboleta. Ela regula só o ar. A gasolina quem decide é a central.', ver: 'corpo', historia: 'punho', cam: [[0, 'punho']],
    mais: `O punho do guidão, o cabo, a polia e a borboleta. O cabo do acelerador (${verde('verde')} quando puxa) gira a polia, e a polia gira a borboleta no mesmo eixo. Atravessada no tubo, ela deixa passar pouco ar. Alinhada com o tubo, deixa passar muito. Quando você solta o acelerador, a mola fecha a borboleta. O injetor não tem cabo nenhum. Em marcha lenta, a borboleta fica quase fechada e o ar passa por um desvio ao lado dela, que o motor de passo regula. O punho, o quanto ele gira e o caminho do cabo são desenho: o ângulo da borboleta só acompanha o ar por ciclo da conta.` },
  { pergunta: 'Quem decide por quanto tempo o injetor fica aberto?', opcoes: ['A central, a partir do que os sensores medem', 'O cabo do acelerador', 'A pressão da bomba, que sobe na estrada'], certa: 0, resposta: `A central. Ela lê os sensores e abre o injetor por mais ou menos tempo: ${ms(ra.tempo)} a ${KMH_MIN} km/h e ${ms(rb.tempo)} a ${KMH_MAX} km/h.`, ver: 'comando', historia: 'central', cam: [[0, 'central']],
    mais: `Os fios ${roxo('violetas')} levam à central, o computador da injeção, o que os sensores medem: a posição da borboleta, a pressão e a temperatura do ar, a temperatura do motor, o giro do motor e o oxigênio que sobrou no escape. Com isso, a central decide por quanto tempo abrir o injetor. A ${KMH_MIN} km/h em 6ª ele fica aberto ${ms(ra.tempo)} e solta ${mm3(ra.gasolina)}. A ${KMH_MAX} km/h, fica aberto ${ms(rb.tempo)} e solta ${mm3(rb.gasolina)}. A pressão é a mesma nos dois casos. Os fios aparecem por cima das peças, como num raio X, e o caminho deles é aproximado.` },
  { pergunta: 'Em duas voltas do virabrequim (um ciclo de quatro tempos), quantos jatos o injetor solta, e a válvula de admissão está como?', opcoes: ['Dois jatos, um por volta, com a válvula aberta', 'Um jato, com a válvula de admissão fechada', 'Um jato, com a válvula de admissão aberta'], certa: 1, resposta: 'Um jato a cada duas voltas, com a válvula ainda fechada: a gasolina espera junto dela e entra com o ar quando ela abre.', ver: 'ciclo', historia: 'ciclo', cam: [[0, 'ciclo']], dura: 16,
    mais: `Os quatro tempos, na ordem: admissão, compressão, queima e escape. Eles levam duas voltas do virabrequim, e nelas o injetor abre uma vez só. O jato sai no fim do escape, com a válvula de admissão fechada. Em marcha lenta, com a moto parada, o jato dura ${ms(r0.tempo)} e solta ${mm3(r0.gasolina)}. A ${KMH_MAX} km/h, dura ${ms(rb.tempo)} e solta ${mm3(rb.gasolina)}. O ciclo também encolhe, de ${num(r0.ciclo, 0)} para ${num(rb.ciclo, 0)} milissegundos: por isso, a ${KMH_MAX} km/h, o jato ocupa mais da metade do ciclo. A marcha lenta desta conta é a do manual da sua moto, 1.500 voltas por minuto (mais ou menos 100). O momento das válvulas é o do manual da versão a carburador; o do jato é suposto. O motor do desenho é uma forma simples, com uma válvula de cada (a moto tem quatro) e sem a vela.` },
];

const IDS = ['bomba', 'tela_bomba', 'boia', 'mangueira_combustivel', 'filtro_gasolina', 'injetor', 'corpo_borboleta', 'borboleta', 'tps', 'tmap', 'motor_passo', 'coletor', 'caixa_filtro_ar', 'ecu', 'cabo_acelerador', 'canister', 'valvula_purga'].map((x) => `injecao.${x}`);
/** De que lado da moto está cada peça (o mesmo da versão anterior): por onde ela sai num passo "lateral". */
const LADO: Record<string, number> = Object.fromEntries(geometriaInjecao().map((q) => { const f = q.formas[0]; return [q.id, Math.sign(f.tipo === 'tubo' ? f.pontos[0][1] : f.centro[1]) || -1]; }));
/** Quanto o tanque sobe (mm) ao sair, no procedimento da bomba. */
const SOBE_TANQUE = 260;
export const DEFINICAO: Definicao<VerI, 'tudo' | 'injetor' | 'bomba' | 'caixa'> = {
  titulo: 'Injeção por dentro', linha: 'Momento do ciclo', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaI]) || VISTAS[x as NomeVistaI], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Seis perguntas, de onde o ar encontra a gasolina a quantos jatos há por ciclo.', mexer: 'Mude a velocidade, a marcha e os litros do tanque. Clique numa peça para abrir a ficha.', desmontar: 'Siga os procedimentos do manual (corpo de borboleta, injetor, tanque e bomba), separe as peças ou veja os cortes.' },
  deOnde: [['lado', 'De lado, a moto inteira'], ['direita', 'Lado direito'], ['esquerda', 'Lado esquerdo'], ['admissao', 'Corpo de borboleta e injetor'], ['porTanque', 'Bomba no fundo do tanque'], ['filtro', 'Filtro de gasolina, debaixo do tanque'], ['cima', 'De cima']],
  oQueVer: [{ v: 'tudo', t: 'O caminho do ar e da gasolina', vista: 'direita' }, { v: 'ar', t: 'Só o caminho do ar', vista: 'direita' }, { v: 'gasolina', t: 'Só o caminho da gasolina', vista: 'direita' }, { v: 'comando', t: 'Sensores, central e comando', vista: 'central' }, { v: 'evap', t: 'EVAP (vapor do tanque)', vista: 'evap' },
    { v: 'tubo', t: 'O tubo, a borboleta e o jato, em corte', vista: 'tubo', perto: true }, { v: 'corpo', t: 'Borboleta e sensores, de perto', vista: 'corpo', perto: true }, { v: 'injetor', t: 'O injetor, em corte', vista: 'injetor', perto: true }, { v: 'bomba', t: 'A bomba no tanque, em corte', vista: 'bomba', perto: true }, { v: 'ciclo', t: 'O motor e o ciclo, em corte', vista: 'ciclo', perto: true }],
  separar: [{ v: 'tudo', t: 'todas as peças', vista: 'aberta' }, { v: 'injetor', t: 'o injetor', vista: 'abertaInj' }, { v: 'bomba', t: 'a bomba', vista: 'abertaBomba' }, { v: 'caixa', t: 'a caixa do filtro', vista: 'abertaCaixa' }],
  cortes: [{ v: 'tubo', t: 'Tubo de admissão e motor ao meio', vista: 'tubo' }, { v: 'injetor', t: 'Injetor ao meio', vista: 'injetor' }, { v: 'bomba', t: 'Tanque e bomba ao meio', vista: 'bomba' }],
  nomes: [],   // os nomes mudam com o que se vê: estão em ./nomes.ts
  pecas: new Set([...IDS, 'motor.cilindro', 'motor.pistao', 'motor.biela', 'motor.virabrequim', 'u41.1', 'u19.2', 'u19.3', 'u19.4', 'u19.6', 'u19.7', 'u19.8', 'u19.9', 'u19.10', 'u19.11', 'eletrica.rotor', 'eletrica.estator', 'arref.sensor_temperatura']),
  soNoCatalogo: Object.fromEntries(['u41.1', 'u19.2', 'u19.3', 'u19.4', 'u19.6', 'u19.7', 'u19.8', 'u19.9', 'u19.10', 'u19.11'].map((id) => [id, { nome: ficha(id)!.nome, funcao: ficha(id)!.funcao }])),
  sobACarenagem: [], vistaDoProc: () => 'desmonta',
  mover: ({ id: passo, pecas, movimento: { direcao, distancia } }) => {
    const anda: Record<string, P3> = Object.fromEntries(pecas.map((id): [string, P3] => [id, (direcao === 'cima' ? [0, 1, 0] : direcao === 'radial' ? [0, 0, -1] : [-(LADO[id] ?? -1), 0, 0] as P3).map((x) => x * distancia * 1000) as P3]));
    // O filtro em linha vai com as mangueiras, presas nele pelos engates (P103).
    if (anda['injecao.mangueira_combustivel']) anda['injecao.filtro_gasolina'] = anda['injecao.mangueira_combustivel'];
    // O tanque sai com a bomba e o sensor dentro; depois o módulo desce pela boca do fundo, com a tela.
    if (passo === 'bb3') Object.assign(anda, { 'u41.1': [0, SOBE_TANQUE, 0], 'injecao.boia': [0, SOBE_TANQUE, 0], 'injecao.bomba': [0, SOBE_TANQUE - 140, 0], 'injecao.tela_bomba': [0, SOBE_TANQUE - 140, 0] });
    return anda;
  },
};
