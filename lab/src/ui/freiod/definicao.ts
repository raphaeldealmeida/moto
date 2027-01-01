// O que a página do freio dianteiro declara para o molde (../sistema/pagina.ts): as 8 perguntas, vistas, nomes, cortes e procedimentos.
// Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás (o `v3` de ../tres).
import { geometriaDirecao, refDirecao } from '../../pecas/direcao';
import { eixosDoMestre, esc, geometriaFreioD, naBarra, noMestre as doArquivo, referencias, soma, type V3 } from '../../pecas/freio-d';
import { LIGACOES } from '../../pecas/abs-unidade';
import { ABS_NO_CATALOGO, juntoDoAbs } from '../abs-na-cena';
import type { Definicao, NomeDePeca, P3, Pergunta, Vista } from '../sistema/definicao';
import { MAN_100, MAN_200, VEZES } from './conta';

export type VerD = 'tudo' | 'pinca' | 'mestre' | 'freio' | 'fluido' | 'abs' | 'roda' | 'direcao';
export type FocoD = 'sistema' | 'pinca' | 'mestre';
export type NomeVistaD = 'lado' | 'frente' | 'freio' | 'caminho' | 'pinca' | 'pincaFora' | 'pincaCorte' | 'pincaAberta' | 'pincaSai' | 'borracha' | 'guidao' | 'guidaoCorte' | 'mestreAberto' | 'separado' | 'abs' | 'abs2' | 'roda' | 'direcao';

export const r = referencias();
/** Tudo o que está na cena. Roda, garfo, guidão, coluna e tanque dão o lugar; ficam cheios quando a pessoa pede a roda ou a direção. */
const LUGAR = /^(roda\.d|garfo|direcao|quadro)/;
export const PECAS_D = [...geometriaFreioD(), ...geometriaDirecao(), ...juntoDoAbs()].map((g) => ({ ...g, lugar: LUGAR.test(g.id) }));
/** Ponto da moto (ISO, m) na cena (mm). */
export const mm = (p: V3): P3 => [-p[1] * 1000, p[2] * 1000, -p[0] * 1000];

// ---------- De onde olhar ----------
// Na pinça: x pela tangente do disco, y para fora do centro da roda, z para fora da moto.
const L = r.lado, dir = (x: number, y: number, z: number): V3 => soma(soma(esc(r.t, x), esc(r.c, y)), [0, L * z, 0]), naPinca = (x: number, y: number, z: number): V3 => soma(r.centroPinca, dir(x / 1000, y / 1000, z / 1000));
const vista = (a: V3, d: V3, w: number, h: number, moto = 0): Vista => ({ a: mm(a), d: mm(d), w, h, moto }), EM = eixosDoMestre(), noMestre = (x: number, y: number, z: number): V3 => doArquivo([x, y, z]), doMestre = (x: number, y: number, z: number): V3 => soma(soma(esc(EM.x, x), esc(EM.y, y)), esc(EM.z, z));   // o segundo é só rumo: de onde se olha o cilindro
const VISTAS: Record<NomeVistaD, Vista> = {
  lado: vista([0.66, 0, 0.55], [0.16, L, 0.1], 2150, 1240, 1), frente: vista([1.2, 0, 0.505], [1, L * 0.22, 0.12], 1100, 1210, 1), freio: vista([1.15, 0, 0.6], [0.3, L, 0.1], 1000, 1090, 0.8),
  caminho: vista([1.118, L * 0.04, 0.704], [-0.32, L, 0.24], 860, 830, 0.75), abs: vista([1.07, L * 0.04, 0.62], [-0.32, L, 0.24], 860, 760, 0.6), abs2: vista(soma(r.abs, [0.02, 0, 0.004]), [-0.55, L, 0.75], 250, 200, 0.06),
  roda: vista([1.363, 0, 0.32], [0.45, L, 0.18], 760, 700, 0.3), direcao: vista([1.14, 0, 0.532], [0.75, L, 0.28], 1050, 1200, 0.35), separado: vista([1.16, L * 0.1, 0.571], [0.45, L, 0.28], 1250, 1140, 0.35),
  pinca: vista(naPinca(6, -22, 12), dir(0.12, 0.13, 0.36), 330, 250), pincaFora: vista(naPinca(6, 10, 30), dir(0.12, 0.13, 0.36), 420, 360), pincaSai: vista(naPinca(20, 40, 30), dir(0.1, 0.05, 0.4), 560, 480),
  pincaCorte: vista(naPinca(18.6, -9, 7), dir(0.24, -0.06, 0), 136, 106), pincaAberta: vista(naPinca(-8, -8, 44), dir(0.3, 0.46, 0.2), 370, 320), borracha: vista(naPinca(18.6, 14, 24.2), dir(0.045, -0.009, 0.004), 23, 15.5),
  guidao: vista(noMestre(6, -58, 6), doMestre(-0.24, L * 0.06, 0.32), 320, 220, 0.4), guidaoCorte: vista(noMestre(14, -26, 0), doMestre(-0.17, -0.012, 0.19), 235, 128), mestreAberto: vista(noMestre(10, -70, 12), doMestre(-0.24, L * 0.06, 0.3), 380, 260),
};
/** Em tela estreita a peça grande demais para a largura é vista mais de perto, no pedaço que importa. */
const EM_PE: Partial<Record<NomeVistaD, Vista>> = {
  lado: vista([1, 0, 0.55], [0.16, L, 0.1], 1350, 1240, 1), guidao: vista(noMestre(6, -40, 6), doMestre(-0.24, L * 0.06, 0.32), 240, 220, 0.4), guidaoCorte: vista(noMestre(10, -14, 0), doMestre(-0.17, -0.012, 0.19), 215, 150),
};

// ---------- Passeio ----------
const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`;
export type NomeSeta = 'pistao' | 'pinca' | 'borrachaVai' | 'borrachaVolta' | 'manete';
export interface PassoD extends Pergunta<VerD> {
  /** a manete vai de um a outro; com `volta`, puxa e solta sem parar. */ de: number; ate: number; volta?: true; /** quantas vezes mais devagar que o normal, em cada trecho: [até onde, vezes]. */ lento?: [number, number][];
  /** abre a pinça. */ abre?: true; /** segundos até o fim do caminho da câmera. */ dura?: number; /** passada essa fração do passo, a peça abre em corte; negativo: já chega cortada. */ corte?: ['pinca' | 'mestre', number];
  setas?: NomeSeta[]; /** a moto volta a andar e freia de novo. */ repete?: true; /** o ABS alivia e devolve a pressão, sem parar. */ abs?: true; /** as barras de folga e pressão. */ medidor?: true; cam: [number, NomeVistaD][];
}
export const PASSOS: PassoD[] = [
  { pergunta: 'A mão puxa a manete. O que ela move lá dentro?', opcoes: ['Um cabo de aço até a roda', 'Um pistão pequeno, no guidão', 'As pastilhas, direto'], certa: 1, resposta: 'A manete gira no eixo e empurra um pistão. Ele fecha o furinho do reservatório, e o fluido sai pela mangueira.', ver: 'tudo', de: 0, ate: MAN_100, volta: true, lento: [[0.2, 2.4], [1, 1.2]], dura: 6, corte: ['mestre', 0.5], setas: ['manete'], cam: [[0, 'lado'], [0.12, 'lado'], [0.42, 'guidao'], [0.5, 'guidao'], [0.66, 'guidaoCorte']],
    mais: 'O cilindro da manete, aberto ao meio. A manete gira no eixo dela e empurra um pistão pequeno. Com a alavanca, ele recebe cinco vezes a força dos dedos (valor estimado, não medido). Logo no começo a borracha do pistão passa pelo furinho que vem do reservatório: daí em diante o fluido não tem como voltar para cima, e só lhe resta sair pela mangueira. Solta a manete, a mola devolve o pistão. A cena se repete.' },
  { pergunta: 'O fluido saiu do guidão. Por onde ele chega à roda?', opcoes: ['Direto, por uma mangueira só', 'Pelo meio do garfo', 'Passa antes pela unidade do ABS'], certa: 2, resposta: 'Uma mangueira vai até a unidade do ABS, embaixo do tanque. Outra desce de lá, junto do garfo, até a pinça.', ver: 'fluido', de: 0, ate: MAN_100, volta: true, lento: [[0.2, 6], [1, 1]], cam: [[0, 'caminho']],
    mais: 'Os tubos já estão cheios de fluido: ele anda muito pouco, e o empurrão chega à pinça quase na mesma hora. Aqui o percurso acende aos poucos, só para dar para seguir. Amarelo é fluido sem pressão; vermelho, com pressão. A unidade do ABS deixa o fluido passar direto e só age se a roda for travar.' },
  { pergunta: 'A pinça abraça o disco. De que lado ficam os pistões dela?', opcoes: ['Só do lado de fora', 'Um de cada lado', 'Só do lado da roda'], certa: 0, resposta: 'Os dois pistões ficam do lado de fora. Do lado da roda há só uma parede, com a outra pastilha encostada nela.', ver: 'tudo', de: 0, ate: 0, dura: 5, abre: true, cam: [[0, 'pinca'], [0.4, 'pinca'], [0.75, 'pincaAberta']],
    mais: `O disco é preso à roda e gira com ela, passando por dentro da pinça. O ${cor('cambio', 'suporte azul')} é parafusado no garfo (em transparência) e não sai do lugar. A ${cor('motor', 'pinça laranja')} não é presa ao garfo: corre em dois pinos do suporte, os pinos-guia. Ela é feita de duas metades unidas por dois parafusos, com o disco no meio. As duas pastilhas correm num pino que passa pelo furo da orelha, e a mola de chapa só evita que elas chacoalhem. Em volta de cada pistão há duas borrachas: a mais funda segura o fluido, a mais perto da pastilha barra a poeira.` },
  { pergunta: 'O fluido chegou à pinça. O que anda primeiro?', opcoes: ['As duas pastilhas, juntas', 'O disco, para o lado', 'Os pistões, com a pastilha deles'], certa: 2, resposta: 'Os pistões levam a pastilha do lado deles até o disco. Do outro lado, a folga continua aberta.', ver: 'tudo', de: 0.18, ate: 0.5, volta: true, lento: [[1, 3]], corte: ['pinca', -1], setas: ['pistao'], cam: [[0, 'pincaCorte']],
    mais: `A pinça cortada pelo meio de um pistão. O fluido entra atrás dele e o empurra (seta vermelha), e a pastilha desse lado encosta no disco. A outra ainda não tocou, porque daquele lado não há pistão. As folgas estão desenhadas ${VEZES} vezes maiores: na moto são de décimos de milímetro. Enquanto há folga, quase não há pressão, e a manete fica leve.` },
  { pergunta: 'Uma pastilha já encostou. Como a outra chega ao disco?', opcoes: ['A pinça inteira desliza e a traz', 'O disco entorta até ela', 'Outro pistão a empurra'], certa: 0, resposta: 'O fluido empurra também o fundo da pinça. Ela corre nos pinos-guia, para o lado contrário dos pistões, e traz a outra.', eSe: 'E se o pino-guia emperrar?', ver: 'tudo', de: 0.5, ate: MAN_100, volta: true, lento: [[0.8, 4], [1, 2]], corte: ['pinca', -1], setas: ['pinca'], repete: true, cam: [[0, 'pincaCorte']],
    mais: `O fluido empurra para os dois lados ao mesmo tempo: o pistão contra o disco, e o fundo da ${cor('motor', 'pinça')} para longe dele. O pistão já está apoiado no disco, então quem anda é a pinça. Ela desliza nos pinos-guia do ${cor('cambio', 'suporte')} (setas laranja), e a metade da roda traz a outra pastilha até o disco. Agora o disco está apertado dos dois lados com a mesma força, e a moto freia.` },
  { pergunta: 'Em que momento a pressão sobe de verdade?', opcoes: ['Enquanto as peças andam', 'Quando as duas pastilhas já encostaram', 'Assim que a mão toca a manete'], certa: 1, resposta: 'Primeiro as folgas se fecham, quase sem esforço. Só com as duas pastilhas no disco a pressão sobe.', ver: 'tudo', de: 0, ate: MAN_200, volta: true, lento: [[0.2, 1.2], [0.8, 2.4], [1, 5]], corte: ['pinca', -1], medidor: true, repete: true, cam: [[0, 'pincaCorte']],
    mais: 'Enquanto o fluido tem para onde ir, ele só empurra peças, e a manete fica leve. Quando nada mais pode andar, puxar com mais força já não move nada: só aumenta a pressão (o fluido avermelha) e o aperto. É o ponto em que a manete endurece na mão. Aqui os dedos vão até 200 N.' },
  { pergunta: 'A mão soltou a manete. O que puxa os pistões de volta?', opcoes: ['Uma mola dentro da pinça', 'A borracha em volta deles', 'O disco, que os empurra'], certa: 1, resposta: 'A borracha entortou quando o pistão avançou. Sem pressão, ela volta à forma e o puxa.', ver: 'tudo', de: 0, ate: MAN_100, volta: true, lento: [[1, 1.3]], corte: ['pinca', -1], setas: ['borrachaVai', 'borrachaVolta'], cam: [[0, 'pincaCorte'], [0.02, 'pincaCorte'], [0.24, 'borracha']],
    mais: 'Bem de perto: a borracha que segura o fluido está presa num canal da pinça. Quando o pistão avança, ele arrasta a borda de dentro dela, e a borracha entorta (seta vermelha). Solta a manete, ela volta à forma e traz o pistão junto (seta azul). É isso, e não uma mola, que abre a folga; por isso a folga é tão pequena. E quando a pastilha gasta? O pistão tem de andar mais do que a borracha entorta. Aí ele escorrega dentro dela e passa a descansar mais perto do disco. O espaço atrás dele se enche de fluido, e o nível do reservatório baixa. A cena se repete.' },
  { pergunta: 'A roda vai travar, e o ABS age. Que trecho perde pressão?', opcoes: ['Só o que vai do ABS à pinça', 'O circuito inteiro', 'Só o que vem da manete'], certa: 0, resposta: 'A pressão cai só entre a unidade e a pinça. Do lado da manete ela continua, e a manete pulsa.', ver: 'abs', de: MAN_100, ate: MAN_100, dura: 4, abs: true, repete: true, cam: [[0, 'abs']],
    mais: 'O sensor lê a roda fônica, o anel com furos que gira com a roda. Se ela for travar, a válvula de entrada da unidade fecha e a de saída abre: a pressão cai só entre a unidade e a pinça (em azul). A manete pulsa quando a bomba devolve o fluido. O quanto a pressão cai aqui, para um quarto, só ilustra: na moto depende do controlador, e isso se repete várias vezes por segundo.' },
];

// ---------- Nomes de longe e de médio ----------
const g = (id: string) => PECAS_D.find((x) => x.id === id)!, meio = (id: string): V3 => { const f = g(id).formas[0]; return f.tipo === 'tubo' ? f.pontos[Math.floor(f.pontos.length / 2)] : f.centro; }, n = (id: string, t: string, em: V3, extra: Partial<NomeDePeca> = {}): NomeDePeca => ({ id, t, em: mm(em), ...extra });
const d9 = refDirecao(), noTubo = (s: number, y: number): V3 => soma(soma(r.eixoRoda, esc(r.u, s)), [0, y, 0]), noEixo = (s: number): V3 => soma(noTubo(s, 0), esc(r.atras, d9.offset));
const noAbs = (x: number, y: number, z: number): V3 => soma(r.abs, [x / 1000, y / 1000, z / 1000]);
const NOMES: NomeDePeca[] = [
  n('freio.d.manete', 'Manete', noMestre(30, -60, 0), { g: true, m: true }), n('freio.d.cilindro_mestre', 'Cilindro mestre e reservatório', noMestre(0, 20, 28), { g: true, m: true }), n('abs.unidade', 'Unidade do ABS', noAbs(15, -20, -10), { g: true, m: true }),
  n('u37.13', 'Suporte da unidade', noAbs(72, 2, -21)), n('u37.6', 'Guia das mangueiras', noAbs(-16, -11, 22)), n('u37.4', 'Parafuso oco da ligação', noAbs(LIGACOES.pincaT[0], LIGACOES.pincaT[1], 35)),
  n('freio.d.mangueira_mestre_abs', 'Mangueira da manete ao ABS', [1.034, -0.138, 0.94], { g: true }), n('freio.d.mangueira_abs_pinca', 'Mangueira do ABS à pinça', soma(noTubo(0.4, L * 0.115), esc(r.atras, 0.045)), { g: true }), n('freio.d.presilha', 'Presilha da mangueira', meio('freio.d.presilha')),
  n('freio.d.disco', 'Disco', soma(r.eixoRoda, [0.09, r.yDisco, 0.09]), { g: true, m: true }), n('freio.d.pinca', 'Pinça', naPinca(20, 30, 24), { g: true, m: true }), n('freio.d.suporte', 'Suporte (parado)', naPinca(30, -38, 33)), n('freio.d.parafusos_pinca', 'Parafusos da pinça no garfo', naPinca(50.7, -22.4, 41)),
  n('freio.d.pastilha_pistao', 'Pastilha do pistão', naPinca(0, 0, 11)), n('freio.d.pastilha_fixa', 'Outra pastilha', naPinca(0, 0, -11)), n('freio.d.pino', 'Pino das pastilhas', naPinca(-42, 14.8, 0)), n('freio.d.travas', 'Trava do pino', naPinca(-44, 18, 28.6)), n('freio.d.mola', 'Mola das pastilhas', naPinca(0, 20, 0)), n('freio.d.pistoes', 'Pistões', naPinca(18.6, 0, 25)),
  n('freio.d.sangrador', 'Sangrador', naPinca(44, 36, 12)), n('freio.d.banjo', 'Entrada da mangueira', naPinca(-43, 32, 6)), n('abs.sensor_d', 'Sensor da roda', meio('abs.sensor_d'), { g: true }), n('abs.fonica_d', 'Roda fônica', soma(meio('abs.fonica_d'), [0.02, 0, -0.04]), { g: true }),
  n('roda.d', 'Roda dianteira', soma(r.eixoRoda, [0.27, 0, 0.09]), { g: true }), n('roda.d.eixo', 'Eixo da roda', soma(r.eixoRoda, [0, L * 0.12, 0])), n('garfo.tubos', 'Garfo', noTubo(0.36, L * 0.105), { g: true, m: true }), n('direcao.guidao', 'Guidão', naBarra(L * 0.32), { g: true }),
  n('direcao.mesa_superior', 'Mesa de cima', noTubo(d9.sMesaSup, L * 0.05), { g: true }), n('direcao.mesa_inferior', 'Mesa de baixo', noTubo(d9.sMesaInf, L * 0.05), { g: true }), n('direcao.coluna', 'Coluna da direção', noEixo(0.61), { g: true }), n('direcao.rolamentos', 'Rolamentos da coluna', noEixo(d9.sMesaInf + 0.025), { g: true }), n('quadro.tanque', 'Tanque', soma(r.abs, [-0.2, 0, 0.22])),
];

export const DEFINICAO: Definicao<VerD, FocoD> = {
  titulo: 'Freio dianteiro', linha: 'Manete: arraste', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaD]) || VISTAS[x as NomeVistaD], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Oito perguntas, da mão que puxa a manete ao ABS que alivia.', mexer: 'Puxe a manete, faça o ABS aliviar e veja a pressão e a moto parar. Clique numa peça para abrir a ficha.', desmontar: 'Troque as pastilhas, retire a pinça ou confira a direção como no manual, separe as peças ou corte a pinça e o cilindro da manete.' },
  deOnde: [['lado', 'Lado do disco'], ['frente', 'De frente'], ['pinca', 'Pinça, de perto'], ['guidao', 'Manete e cilindro mestre'], ['abs2', 'Unidade do ABS']],
  oQueVer: [
    { v: 'tudo', t: 'Tudo, no lugar', vista: 'lado' }, { v: 'pinca', t: 'Só a pinça e o disco', vista: 'pinca', perto: true }, { v: 'mestre', t: 'Só a manete e o cilindro dela', vista: 'guidao', perto: true }, { v: 'freio', t: 'O freio inteiro, no lugar', vista: 'freio' },
    { v: 'fluido', t: 'O caminho do fluido', vista: 'caminho' }, { v: 'abs', t: 'O ABS: sensor, roda fônica e unidade', vista: 'abs' }, { v: 'roda', t: 'A roda dianteira', vista: 'roda' }, { v: 'direcao', t: 'A direção: guidão, garfo e coluna', vista: 'direcao' },
  ],
  separar: [{ v: 'sistema', t: 'o sistema', vista: 'separado' }, { v: 'pinca', t: 'a pinça', vista: 'pincaAberta' }, { v: 'mestre', t: 'a manete e o cilindro', vista: 'mestreAberto' }],
  cortes: [{ v: 'pinca', t: 'Pinça em corte, pelo meio de um pistão', vista: 'pincaCorte' }, { v: 'mestre', t: 'Cilindro da manete em corte', vista: 'guidaoCorte' }],
  nomes: NOMES, pecas: new Set(PECAS_D.map((x) => x.id)),
  vistaDoProc: (proc, feitos) => (!proc ? 'lado' : proc === 'proc.folga_direcao' ? 'direcao' : proc === 'proc.pinca_d' ? 'pincaSai' : feitos.includes('pp2') ? 'pincaFora' : 'pinca'),
  mover: (p) => { const m = p.movimento, d = mm(esc(m.direcao === 'radial' ? r.c : m.direcao === 'tras' ? [-1, 0, 0] : m.direcao === 'cima' ? [0, 0, 1] : [0, L, 0], m.direcao === 'esterco' ? 0 : m.distancia)); return Object.fromEntries(p.pecas.map((id) => [id, d])); },
  // A unidade do ABS fica sob o tanque (Anexo C da nota de treinamento da FI ABS).
  soNoCatalogo: ABS_NO_CATALOGO,
  sobACarenagem: [{ id: 'abs.unidade', pontos: [mm(r.abs)] }],
};
