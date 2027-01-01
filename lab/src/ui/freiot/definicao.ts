// O que a página do freio traseiro declara para o molde (../sistema/pagina.ts): as 6 perguntas, vistas, nomes, cortes e procedimento.
// Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás (o `v3` de ../tres).
import { esc, geometriaFreioD, soma, type V3 } from '../../pecas/freio-d';
import { geometriaFreioT, refFreioT } from '../../pecas/freio-t';
import { geometriaTrem } from '../../pecas/trem-forca';
import { ABS_NO_CATALOGO, juntoDoAbs } from '../abs-na-cena';
import type { Definicao, NomeDePeca, P3, Pergunta, Vista } from '../sistema/definicao';
import { PE_100, RAZAO, VEZES } from './conta';

export type VerF = 'tudo' | 'pinca' | 'mestre' | 'fluido' | 'pedal' | 'abs';
export type FocoF = 'sistema' | 'pinca' | 'mestre';
export type NomeVistaF = 'lado' | 'pinca' | 'pincaFora' | 'pincaCorte' | 'pincaAberta' | 'borracha' | 'pedal' | 'pedalCorte' | 'pedalAberto' | 'cima' | 'separado' | 'fluido' | 'abs' | 'abs2';

const r = refFreioT(), CONTEXTO = new Set(['roda.t', 'roda.t.eixo', 'quadro.balanca']);
/** Tudo o que está na cena. A roda, o eixo e a balança só dão o lugar. */
export const PECAS_F = [
  ...geometriaTrem().filter((g) => CONTEXTO.has(g.id)).map((g) => ({ ...g, contexto: true, explosao: [0, 0, 0] as V3 })), ...geometriaFreioD().filter((g) => g.id === 'abs.unidade'), ...geometriaFreioT(), ...juntoDoAbs(),
];
/** Ponto da moto (ISO, m) na cena (mm). */
export const mm = (p: V3): P3 => [-p[1] * 1000, p[2] * 1000, -p[0] * 1000];

// ---------- De onde olhar ----------
const frente = esc(r.t, -1), dir = (x: number, y: number, z: number): V3 => soma(soma(esc(frente, x), esc(r.c, y)), [0, r.lado * z, 0]), naPinca = (x: number, y: number, z: number): V3 => soma(r.centroPinca, dir(x / 1000, y / 1000, z / 1000));
const vista = (a: V3, d: V3, w: number, h: number, moto = 0): Vista => ({ a: mm(a), d: mm(d), w, h, moto }), L = r.lado;
const VISTAS: Record<NomeVistaF, Vista> = {
  lado: vista([0.52, 0, 0.5], [0.05, L, 0.12], 2150, 1180, 1), cima: vista([0.45, L * 0.05, 0.4], [0.02, L * 0.15, 1.6], 1350, 560, 0.7), separado: vista([0.46, L * 0.12, 0.49], [0.35, L, 0.35], 1500, 1180, 0.5),
  fluido: vista([0.47, L * 0.08, 0.52], [0.25, L, 0.3], 1200, 780, 0.6), abs: vista([0.42, L * 0.06, 0.54], [0.3, L, 0.4], 1200, 840, 0.5), abs2: vista(soma(r.abs, [0.02, 0, 0.004]), [-0.55, L, 0.75], 250, 200, 0.06),
  pinca: vista(naPinca(4, -34, 12), dir(-0.23, 0.197, 0.493), 360, 300), pincaFora: vista(naPinca(4, 14, 30), dir(-0.23, 0.197, 0.493), 460, 410), pincaCorte: vista(naPinca(0, -4, 8), dir(0.3, 0.045, 0.06), 170, 150), pincaAberta: vista(naPinca(6, 16, 72), dir(0.68, 0.17, 0.33), 420, 420),
  borracha: vista(naPinca(-1, 14.2, 24), dir(0.05, -0.008, 0.005), 30, 21),
  pedal: vista(soma(r.fimBraco, [0.075, 0, 0.07]), [0.14, L * 0.86, 0.2], 460, 360, 0.35), pedalCorte: vista(soma(r.fimBraco, [0.108, L * 0.01, 0.028]), [0.055, L * 0.56, 0.1], 360, 262), pedalAberto: vista(soma(r.fimBraco, [0.06, 0, 0.02]), [0.3, L * 0.86, 0.2], 520, 470),
};
/** Em tela estreita a peça grande demais para a largura é vista mais de perto, no pedaço que importa. */
const EM_PE: Partial<Record<NomeVistaF, Vista>> = {
  lado: vista([0.42, 0, 0.42], [0.05, L, 0.12], 1300, 1050, 1), fluido: vista([0.44, L * 0.08, 0.52], [0.25, L, 0.3], 1050, 780, 0.6), pedal: vista(soma(r.fimBraco, [0.07, 0, 0.09]), [0.14, L * 0.86, 0.2], 360, 330, 0.35),
};

// ---------- Passeio ----------
const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`;
export interface PassoF extends Pergunta<VerF> {
  /** o pedal vai de um a outro; com `volta`, pisa e solta sem parar. */ de: number; ate: number; volta?: true; /** abre a pinça. */ abre?: true; /** segundos até o fim do caminho da câmera, nos passos em que o pedal não anda. */ dura?: number;
  /** passada essa fração do passo, a peça abre em corte. */ corte?: ['pinca' | 'mestre', number]; setas?: ('pistao' | 'pinca' | 'borrachaVai' | 'borrachaVolta' | 'pe' | 'haste')[]; /** a moto volta a andar e freia de novo. */ repete?: true; cam: [number, NomeVistaF][];
}
export const PASSOS: PassoF[] = [
  { pergunta: 'A roda gira, e o disco gira com ela. A pinça gira junto?', opcoes: ['Gira, presa ao disco', 'Só quando o pé pisa', 'Não: um suporte a segura'], certa: 2, resposta: 'A pinça fica pendurada num suporte, e a balança não deixa o suporte girar com a roda.', ver: 'tudo', de: 0, ate: 0, dura: 4, cam: [[0, 'lado'], [0.35, 'lado'], [0.95, 'pinca']],
    mais: `O disco é parafusado na roda e gira com ela. O ${cor('cambio', 'suporte azul')} é uma chapa: o eixo da roda passa pelo olhal de baixo, e um encaixe na balança, o braço que segura a roda (em transparência), não o deixa girar junto. A ${cor('motor', 'pinça laranja')} não é presa na roda: fica pendurada no suporte por dois pinos-guia e pode correr neles um pouquinho, de lado. O bojo redondo do lado de fora guarda o único pistão deste freio.` },
  { pergunta: 'O disco é apertado dos dois lados. Quantos pistões há na pinça?', opcoes: ['Um só, do lado de fora', 'Dois, um de cada lado', 'Nenhum: quem aperta é uma mola'], certa: 0, resposta: 'Um pistão, do lado de fora. Do lado da roda há só uma parede, com a outra pastilha encostada nela.', ver: 'tudo', de: 0, ate: 0, dura: 3.4, abre: true, cam: [[0, 'pinca'], [0.4, 'pincaAberta']],
    mais: 'A pinça abraça o disco por cima. Do lado de fora vai o pistão; do lado da roda, só uma parede, sem pistão nenhum. Entre cada lado e o disco há uma pastilha. A chapa de cada pastilha tem uma ponta furada: um pino atravessa os dois furos e segura as duas. A outra ponta se apoia no suporte. No pistão há duas borrachas: a mais funda segura o fluido, a mais perto da pastilha barra a poeira.' },
  { pergunta: 'Entre o pé e a haste, a força cresce. Quem a aumenta?', opcoes: ['Uma mola no pedal', 'O pedal, que é uma alavanca', 'O motor da moto'], certa: 1, resposta: `O braço curto do pedal anda ${RAZAO} vezes menos que o pé e empurra a haste com ${RAZAO} vezes mais força (valor estimado).`, ver: 'tudo', de: 0, ate: PE_100, volta: true, corte: ['mestre', 0.15], setas: ['pe', 'haste'], cam: [[0, 'pedal'], [0.03, 'pedal'], [0.3, 'pedalCorte']],
    mais: `O pé pisa na ponta do braço comprido, e o pedal gira no eixo dele. Do outro lado do eixo há um braço ${RAZAO} vezes mais curto (valor estimado, não medido), que sobe e empurra a haste. Ele anda ${RAZAO} vezes menos que o pé, mas empurra com ${RAZAO} vezes mais força. A haste empurra o pistão do cilindro mestre, aberto aqui ao meio. Logo no começo a borracha do pistão passa pelo furinho do reservatório; daí em diante o fluido só pode sair por cima, pela mangueira que vai à unidade do ABS e desce até a pinça. Quando o pé sai, uma mola levanta o pedal e outra, dentro do cilindro, devolve o pistão. A cena se repete.` },
  { pergunta: 'O fluido chegou à pinça. O que anda primeiro?', opcoes: ['O pistão, com a pastilha dele', 'As duas pastilhas, juntas', 'O disco, para o lado'], certa: 0, resposta: 'O pistão leva a pastilha dele até o disco. A pressão ainda é quase zero: o fluido tem para onde ir.', ver: 'tudo', de: 0.18, ate: 0.5, corte: ['pinca', -1], setas: ['pistao'], cam: [[0, 'pincaCorte']],
    mais: `A pinça cortada pelo meio do pistão. O fluido entra atrás dele e o empurra (seta vermelha), até a pastilha desse lado encostar no disco. A outra ainda não tocou. As folgas estão desenhadas ${VEZES} vezes maiores: na moto são de décimos de milímetro. A pressão continua perto de zero, porque o fluido ainda tem para onde ir: ela só sobe quando nada mais pode andar.` },
  { pergunta: 'Uma pastilha já encostou. Como a outra chega ao disco?', opcoes: ['Outro pistão a empurra', 'O disco entorta até ela', 'A pinça inteira desliza e a traz'], certa: 2, resposta: 'A pinça corre nos pinos-guia e traz a outra. Aí nada mais pode andar, e a pressão sobe.', eSe: 'E se não houvesse ABS?', ver: 'tudo', de: 0.5, ate: PE_100, corte: ['pinca', -1], setas: ['pinca'], repete: true, cam: [[0, 'pincaCorte']],
    mais: `O fluido empurra para os dois lados: empurra o pistão contra o disco e, no sentido contrário, empurra o fundo da ${cor('motor', 'pinça')}. A pastilha do pistão já se apoiou no disco, então quem anda é a pinça inteira. Ela corre nos pinos-guia do ${cor('cambio', 'suporte')} (setas laranja), e a parede do lado da roda empurra a outra pastilha até o disco. Agora o disco está apertado dos dois lados com a mesma força. Pisar mais quase não move nada: só aumenta a pressão (o fluido avermelha) e a roda freia.` },
  { pergunta: 'O pé saiu do pedal. O que puxa o pistão de volta?', opcoes: ['Uma mola dentro da pinça', 'A borracha em volta dele', 'O disco, que o empurra'], certa: 1, resposta: 'A borracha entortou quando o pistão avançou. Sem pressão, ela volta à forma e o puxa.', ver: 'tudo', de: 0, ate: PE_100, volta: true, corte: ['pinca', -1], setas: ['borrachaVai', 'borrachaVolta'], cam: [[0, 'pincaCorte'], [0.02, 'pincaCorte'], [0.24, 'borracha']],
    mais: 'Bem de perto, a borracha que segura o fluido. Ela mora num canal da pinça e abraça o pistão. Quando o pistão avança (seta vermelha), arrasta a parte da borracha que encosta nele, e ela entorta. Quando o pé sai, a pressão some, a borracha volta à forma e puxa o pistão para trás (seta azul). Não há mola na pinça fazendo isso. Com a pastilha gasta, o pistão escorrega pela borracha e passa a descansar mais à frente: a folga continua a mesma, e o nível do reservatório baixa. A cena se repete.' },
];

// ---------- Nomes de longe e de médio ----------
const meio = (id: string): V3 => { const f = PECAS_F.find((g) => g.id === id)!.formas[0]; return f.tipo === 'tubo' ? f.pontos[Math.floor(f.pontos.length / 2)] : f.centro; }, n = (id: string, t: string, em: V3, extra: Partial<NomeDePeca> = {}): NomeDePeca => ({ id, t, em: mm(em), ...extra });
const NOMES: NomeDePeca[] = [
  n('freio.t.pedal', 'Pedal', soma(r.fimBraco, [0.095, L * 0.036, -0.012]), { g: true, m: true }), n('freio.t.cilindro_mestre', 'Cilindro mestre', r.mestre, { g: true, m: true }), n('freio.t.reservatorio', 'Reservatório', r.reservatorio, { g: true }), n('abs.unidade', 'Unidade do ABS', soma(r.abs, [0.015, -0.02, -0.01]), { g: true, m: true }), n('u37.13', 'Suporte da unidade', soma(r.abs, [0.072, 0.002, -0.021])), n('u37.6', 'Guia das mangueiras', soma(r.abs, [-0.016, -0.011, 0.022])),
  n('freio.t.mangueira_mestre_abs', 'Mangueira do mestre ao ABS', meio('freio.t.mangueira_mestre_abs'), { g: true }), n('freio.t.mangueira_abs_pinca', 'Mangueira do ABS à pinça', meio('freio.t.mangueira_abs_pinca'), { g: true }),
  n('freio.t.disco', 'Disco', soma(r.eixo, [-0.08, r.yDisco, -0.06]), { g: true, m: true }), n('freio.t.pinca', 'Pinça', naPinca(-2, 4, 42), { g: true, m: true }), n('roda.t', 'Roda traseira', soma(r.eixo, [-0.2, 0, -0.18])), n('quadro.balanca', 'Balança', soma(esc(r.eixo, 0.45), esc(r.pivoBalanca, 0.55)), { g: true }),
  n('abs.sensor_t', 'Sensor da roda', meio('abs.sensor_t')), n('abs.fonica_t', 'Roda fônica', soma(r.eixo, [0, r.yFonica, -r.raioFonica + 0.006])),
  n('freio.t.pino', 'Pino das pastilhas', naPinca(-32.4, 20, 30)), n('freio.t.sangrador', 'Sangrador', naPinca(13, 42, 38)), n('freio.t.banjo', 'Entrada da mangueira', meio('freio.t.banjo')), n('freio.t.pastilha_pistao', 'Pastilha do pistão', meio('freio.t.pastilha_pistao')), n('freio.t.pastilha_fixa', 'Outra pastilha', meio('freio.t.pastilha_fixa')), n('freio.t.pistao', 'Pistão', meio('freio.t.pistao')),
];

export const DEFINICAO: Definicao<VerF, FocoF> = {
  titulo: 'Freio traseiro', linha: 'Pedal do freio: arraste', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaF]) || VISTAS[x as NomeVistaF], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Seis perguntas, do pé que pisa ao pistão que volta.', mexer: 'Pise no pedal, desligue o ABS e veja a pressão e a moto parar. Clique numa peça para abrir a ficha.', desmontar: 'Troque as pastilhas como no manual, separe as peças ou corte a pinça e o cilindro mestre.' },
  deOnde: [['lado', 'Lado direito'], ['pinca', 'Pinça, de perto'], ['pedal', 'Pedal e cilindro mestre'], ['cima', 'De cima'], ['abs2', 'Unidade do ABS']],
  oQueVer: [
    { v: 'tudo', t: 'Tudo, no lugar', vista: 'lado' }, { v: 'pinca', t: 'Só a pinça e o disco', vista: 'pinca', perto: true }, { v: 'mestre', t: 'Só o pedal, o mestre e o reservatório', vista: 'pedal', perto: true },
    { v: 'fluido', t: 'O caminho do fluido', vista: 'fluido' }, { v: 'pedal', t: 'Pedal, mestre e reservatório, no lugar', vista: 'lado' }, { v: 'abs', t: 'O ABS: sensor, roda fônica e unidade', vista: 'abs' },
  ],
  separar: [{ v: 'sistema', t: 'o sistema', vista: 'separado' }, { v: 'pinca', t: 'a pinça', vista: 'pincaAberta' }, { v: 'mestre', t: 'o pedal e o mestre', vista: 'pedalAberto' }],
  cortes: [{ v: 'pinca', t: 'Pinça em corte, pelo meio do pistão', vista: 'pincaCorte' }, { v: 'mestre', t: 'Cilindro mestre em corte', vista: 'pedalCorte' }],
  nomes: NOMES, pecas: new Set(PECAS_F.map((g) => g.id)), vistaDoProc: (proc, feitos) => (!proc ? 'lado' : feitos.includes('pt2') ? 'pincaFora' : 'pinca'),
  mover: (p) => { const d = mm(esc(p.movimento.direcao === 'radial' ? r.c : p.movimento.direcao === 'tras' ? [-1, 0, 0] : [0, r.lado, 0], p.movimento.distancia)); return Object.fromEntries(p.pecas.map((id) => [id, d])); },
  // A unidade do ABS fica sob o tanque e o banco (Anexo C da nota de treinamento da FI ABS).
  soNoCatalogo: ABS_NO_CATALOGO,
  sobACarenagem: [{ id: 'abs.unidade', pontos: [mm(r.abs)] }], 
};
