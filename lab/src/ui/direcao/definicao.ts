// O que a página da direção declara para o molde (../sistema/pagina.ts): as 7 perguntas, vistas, cortes, procedimento e o que ver.
// Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás (o `v3` de ../tres).
import { lugarDirecao, naMotoDir, type P3 } from '../../pecas/direcao-viva';
import { soma, type V3 } from '../../pecas/freio-d';
import { num } from '../comum';
import type { Definicao, Pergunta, Vista } from '../sistema/definicao';
import { D_MAX, graus, mm as emMm, RETO, TRAIL_FIM, TRAIL_RETO, type Folga, type Teste } from './conta';

export type VerDir = 'tudo' | 'pecas' | 'trail';
export type FocoDir = 'pilha';
export type NomeVistaDir = 'lado' | 'frente' | 'pecas' | 'corte' | 'cima' | 'baixo' | 'separada' | 'garfo' | 'batente' | 'chao' | 'deCima';

/** Ponto da moto (ISO, m) na cena (mm). */
export const naCenaMm = (p: V3): P3 => [-p[1] * 1000, p[2] * 1000, -p[0] * 1000];
const L = lugarDirecao(), vista = (a: V3, d: V3, w: number, h: number, moto = 0, up?: V3): Vista => ({ a: naCenaMm(a), d: naCenaMm(d), w, h, moto, ...(up ? { up: [-up[1], up[2], -up[0]] as [number, number, number] } : {}) });
/** Ponto e direção no referencial da direção (mm): X para a frente, Y para a esquerda, Z ao longo do eixo. */
const em = (x: number, y: number, z: number): V3 => naMotoDir([x, y, z]), dir = (x: number, y: number, z: number): V3 => [0, 1, 2].map((k) => x * L.x[k] + y * L.y[k] + z * L.z[k]) as V3;

/** Quanto a moto sobe nos testes do manual, com a roda no ar (m): as vistas `garfo` e `cima` dos testes contam com isso. */
export const ERGUE = 0.04;

// ---------- De onde olhar: do lado esquerdo da moto, o que fica à vista no corte ----------
const VISTAS: Record<NomeVistaDir, Vista> = {
  lado: vista([0.66, 0, 0.58], [0.12, 1, 0.1], 2150, 1240, 1), frente: vista([1.16, 0, 0.62], [1, 0.95, 0.42], 1080, 1180, 0.6), garfo: vista([1.18, 0, 0.56], [0.12, 1, 0.1], 980, 1130, 0.35),
  pecas: vista(em(18, 0, 92), [0.75, 1, 0.42], 400, 330, 0.06), corte: vista(em(8, 0, 90), [0, 1, 0.03], 330, 300), cima: vista(soma(em(0, 0, 160), [0, 0, ERGUE]), [0, 1, 0.05], 118, 86), baixo: vista(em(0, 0, 0), [0, 1, 0.05], 118, 86),
  separada: vista(em(0, 0, 112), dir(0.5, 1, 0.3), 400, 640, 0, L.z), batente: vista(em(8, 0, -12), dir(-0.32, 0.12, -1), 270, 190, 0, dir(1, 0, 0)),
  chao: vista([1.4, 0, 0.035], [0.5, 1, 0.62], 420, 290, 0.2), deCima: vista([1.16, 0, 0.5], [-0.02, 0, 1], 900, 1050, 0.6, [1, 0, 0]),
};
/** Em tela estreita a peça grande demais para a largura é vista mais de perto, no pedaço que importa. */
const EM_PE: Partial<Record<NomeVistaDir, Vista>> = { lado: vista([0.9, 0, 0.6], [0.12, 1, 0.1], 1450, 1200, 1), pecas: vista(em(18, 0, 92), [0.75, 1, 0.42], 340, 340, 0.06), separada: vista(em(0, 0, 150), dir(0.5, 1, 0.3), 300, 740, 0, L.z) };

// ---------- Passeio ----------
const cor = (k: 'motor' | 'cambio', x: string) => `<span class="cor-${k}">${x}</span>`;
export interface PassoDir extends Pergunta<VerDir> {
  /** o guidão vai de um a outro (0 a 1; 0,5 é reto), sem parar; iguais: fica parado. */ de: number; ate: number; /** quantas vezes mais devagar que o normal. */ lento?: number; /** segundos até o fim do caminho da câmera. */ dura?: number;
  folga?: Folga; teste?: Teste; /** separa as peças. */ abre?: true; /** passada essa fração do passo, o corte abre; negativo: já chega cortado. */ corte?: number;
  /** passada essa fração, tira o rolamento de baixo: a coluna tomba. */ sem?: number; /** tinge de azul o que gira; acende o encosto no batente; desenha o eixo e o trail. */ mostra?: ('gira' | 'batente' | 'trail')[]; cam: [number, NomeVistaDir][];
}
const BATENTE = `${num(graus(D_MAX), 0)}°`;
export const PASSOS: PassoDir[] = [
  { pergunta: 'A mão vira o guidão. O que gira junto com ele?', opcoes: ['Só o guidão e a roda', 'A frente inteira, em volta de um eixo', 'A moto inteira, com o quadro'], certa: 1, resposta: 'Guidão, mesas, coluna, garfo e roda giram juntos, como uma peça só. O tubo do quadro (laranja) fica parado.', ver: 'tudo', de: 0.2, ate: 0.8, lento: 1.5, dura: 9, mostra: ['gira'], cam: [[0, 'lado'], [0.3, 'lado'], [0.62, 'frente']],
    mais: `O guidão é preso à mesa de cima. Dela sai a coluna, um eixo que atravessa o ${cor('motor', 'tubo do quadro')} e termina na mesa de baixo. As duas mesas seguram os tubos do garfo, e o garfo segura a roda. Tudo isso (em ${cor('cambio', 'azul')}) gira em volta de uma linha só, inclinada para trás: o eixo de direção. O laranja e o azul são cores do desenho.` },
  { pergunta: 'A coluna gira dentro do tubo do quadro. Por que há um rolamento em cada ponta?', opcoes: ['Um gira, o outro freia', 'O de cima é reserva do de baixo', 'Para girar leve e não balançar'], certa: 2, resposta: 'As esferas rolam entre duas pistas, e a coluna gira sem raspar no tubo. Um em cima e outro embaixo não a deixam tombar.', ver: 'pecas', de: 0.3, ate: 0.7, lento: 1.6, dura: 15, corte: 0.17, sem: 0.86, cam: [[0, 'pecas'], [0.1, 'pecas'], [0.28, 'corte'], [0.42, 'corte'], [0.56, 'baixo'], [0.7, 'baixo'], [0.84, 'corte']],
    mais: 'Cortada ao meio, a caixa de direção mostra um rolamento de esferas em cada ponta. Em cada um há uma pista presa ao quadro (parada), uma pista que gira com a coluna e, entre as duas, uma fila de esferas numa gaiola. Se houvesse um só, a roda, com um garfo de mais de meio metro, faria alavanca e entortaria a coluna para os lados. O desenho mostra isso no fim: sem o de baixo, a coluna tomba até encostar no tubo. Com dois, um longe do outro, cada empurrão é dividido entre eles. Na UG2 são esferas em gaiola, em cima e embaixo (catálogo, prancha 25). O número e o tamanho das esferas e o perfil das pistas são supostos: nenhuma fonte traz.' },
  { pergunta: 'O que mantém as pistas encostadas nas esferas, sem folga?', opcoes: ['O peso da moto, sozinho', 'Uma mola dentro do tubo', 'Uma porca na ponta da coluna'], certa: 2, resposta: 'A porca de ajuste aproxima as pistas das esferas, só o bastante. Depois, o parafuso de cima prende a mesa e trava tudo.', ver: 'pecas', de: RETO, ate: RETO, dura: 7, abre: true, cam: [[0, 'pecas'], [0.1, 'pecas'], [0.45, 'separada']],
    mais: 'As peças saem todas pela linha do eixo de direção, na ordem em que são montadas. De baixo para cima: a mesa de baixo com a coluna, o anel de borracha, a pista e as esferas de baixo, a pista presa ao tubo; o tubo do quadro; a outra pista presa a ele, as esferas de cima, a pista de cima, a capa, que barra a água e a poeira, a porca de ajuste, a mesa de cima e o parafuso. A porca quase não leva aperto: 4,9 a 5,9 N·m. O parafuso de cima leva 44 a 49 N·m. Os dois valores são da versão FI ABS anterior à sua, de antes do painel TFT; o material da UG2 não traz. Guidão, garfo e roda saem de cena aqui.' },
  { pergunta: 'A porca afrouxou. Como você percebe?', opcoes: ['Um toque seco no garfo ao frear', 'O guidão fica pesado', 'Não dá para perceber'], certa: 0, resposta: 'A coluna balança dentro do tubo e bate. Na mão, é um toque seco ao frear ou ao empurrar e puxar o garfo.', ver: 'pecas', de: RETO, ate: RETO, dura: 8, folga: 'frouxa', teste: 'puxa', corte: 0.2, cam: [[0, 'garfo'], [0.28, 'garfo'], [0.66, 'cima']],
    mais: 'Com a porca frouxa, a pista de cima se afasta das esferas, e a coluna vai para a frente e para trás até bater. Para conferir: roda da frente no ar, segure o garfo embaixo e empurre e puxe. Se sentir o toque, há folga. Cada batida marca as pistas. O movimento está exagerado no desenho: na moto a folga é pequena demais para se ver, e nenhum manual diz quantos milímetros são.' },
  { pergunta: 'E se a porca for apertada demais?', opcoes: ['Nada muda: mais firme é melhor', 'O guidão prende e não vai sozinho até o fim', 'O garfo passa a bater'], certa: 1, resposta: 'As pistas espremem as esferas, e o guidão prende: com a roda no ar, um toque não o leva até o batente.', ver: 'tudo', de: RETO, ate: RETO, dura: 10, folga: 'apertada', teste: 'toque', corte: 0.45, cam: [[0, 'frente'], [0.42, 'frente'], [0.78, 'cima']],
    mais: 'O teste do manual: com a roda da frente no ar e o guidão reto, dê um toque leve numa ponta dele. Com a folga certa, a frente vira sozinha até o batente, dos dois lados. Se parar no caminho, está apertado. Na rua, a moto fica teimosa: você corrige e ela não volta para a reta sozinha. Com o tempo as esferas marcam as pistas, e o guidão passa a parar em pontinhos. Quanto ele anda aqui antes de prender é só ilustração.' },
  { pergunta: 'O guidão vira até um ponto e para. O que o segura?', opcoes: ['Os cabos, esticados', 'Um ressalto da mesa encosta no quadro', 'Os rolamentos, que travam'], certa: 1, resposta: 'A mesa de baixo tem dois ressaltos atrás, um de cada lado. No fim do giro, um deles encosta no dente do quadro.', ver: 'pecas', de: 0, ate: 1, lento: 1.3, dura: 8, mostra: ['batente'], cam: [[0, 'frente'], [0.14, 'frente'], [0.5, 'batente']],
    mais: `Visto por baixo, com a frente da moto para cima. Sem os batentes, o garfo bateria no tanque e os cabos seriam puxados. O fim do giro fica a ${BATENTE} para cada lado: esse ângulo é calculado a partir do raio mínimo de giro do manual, e não medido. Os ressaltos da mesa vêm das fotos da peça da UG2; a parte do quadro em que encostam não aparece em nenhuma, e a forma dela aqui é suposta. A trava também depende do guidão virado: pelo manual da Dominar brasileira, só para a esquerda. O da UG2 da Colômbia diz direita ou esquerda. O pino da trava não foi achado, e por isso não está desenhado.` },
  { pergunta: 'A linha da coluna fura o chão à frente do pneu. Ao virar o guidão, essa distância…', opcoes: ['aumenta', 'diminui', 'não muda'], certa: 1, resposta: `Diminui: de ${emMm(TRAIL_RETO)}, com a roda reta, para ${emMm(TRAIL_FIM)} no batente. É essa distância, o trail, que puxa a roda de volta para a reta.`, ver: 'trail', de: RETO, ate: 1, lento: 1.8, dura: 7, mostra: ['trail'], cam: [[0, 'garfo'], [0.2, 'garfo'], [0.55, 'chao']],
    mais: `O ponto azul é onde o eixo de direção chega ao chão; o vermelho, onde o pneu toca. A faixa laranja entre os dois é o trail. Como o pneu toca atrás do eixo, ele é arrastado, como o rodízio de um carrinho, e isso alinha a roda. A conta é a do <a href="#E009">E009</a>. A inclinação (26°) e os 85 mm vêm do manual da versão carburada, com garfo convencional: nem a UG2 nem a FI ABS publicam. Nas fotos da UG2 o garfo está a uns 25°, e o trail dá entre 78 e 98 mm: não contradiz, mas não confirma ao milímetro.` },
];

export const DEFINICAO: Definicao<VerDir, FocoDir> = {
  titulo: 'Direção por dentro', linha: 'Guidão: arraste', perguntas: PASSOS, vistas: (x, estreita) => (estreita && EM_PE[x as NomeVistaDir]) || VISTAS[x as NomeVistaDir], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Sete perguntas, do guidão que vira ao ponto em que o pneu toca o chão.', mexer: 'Vire o guidão, mude o aperto da porca e faça os dois testes do manual. Clique numa peça para abrir a ficha.', desmontar: 'Siga o ajuste da folga como no manual, separe as peças ou corte a caixa de direção ao meio.' },
  deOnde: [['lado', 'De lado, a moto inteira'], ['frente', 'Da frente, de perto'], ['deCima', 'De cima'], ['pecas', 'Mesas e tubo do quadro'], ['batente', 'Batentes, por baixo'], ['chao', 'Rente ao chão']],
  oQueVer: [{ v: 'tudo', t: 'Tudo, no lugar', vista: 'frente' }, { v: 'pecas', t: 'Só as mesas, a coluna e o tubo', vista: 'pecas', perto: true }, { v: 'trail', t: 'O eixo e o trail no chão', vista: 'chao' }],
  separar: [{ v: 'pilha', t: 'a coluna e os rolamentos', vista: 'separada' }], cortes: [{ v: 'meio', t: 'Caixa de direção em corte, vista de lado', vista: 'corte' }],
  nomes: [],   // as peças giram: os nomes seguem cada uma, em ./cena.ts
  pecas: new Set(['direcao.guidao', 'direcao.coluna', 'direcao.mesa_superior', 'direcao.mesa_inferior', 'direcao.rolamentos', 'garfo.tubos', 'roda.d', 'quadro.tanque']), mover: () => ({}), sobACarenagem: [],
  vistaDoProc: (proc, feitos) => (!proc ? 'frente' : ['pd4', 'pd5', 'pd6', 'pd7'].includes(feitos.at(-1) ?? '') ? 'cima' : feitos.at(-1) === 'pd3' ? 'garfo' : 'frente'),
  soNoCatalogo: {
    'u25.1': { nome: 'Quadro (trecho da caixa de direção)', funcao: 'A parte da moto que leva você. Aqui aparece só o tubo em que a coluna gira, com o começo das vigas: a forma vem dos desenhos do fabricante, e o dente do batente é suposto. O quadro inteiro está em <a href="#F5-QUADRO">Quadro</a>.' },
    'u25.8': { nome: 'Capa da direção', funcao: 'Anel com aba virada para baixo: cobre a boca do tubo e barra água e poeira nos rolamentos.' },
    'p27.11': { nome: 'Porca de ajuste da direção', funcao: 'Aproxima as pistas das esferas. Frouxa, a coluna balança; apertada demais, o guidão prende. Tem quatro rasgos para a chave especial.' },
    'p40a.26': { nome: 'Parafuso de cima da direção', funcao: 'Prende a mesa de cima à coluna e trava o ajuste da porca.' },
    'u39.17': { nome: 'Parafusos da mesa de baixo', funcao: 'Fecham o rasgo da mesa em volta de cada tubo do garfo, dois de cada lado.' },
  },
};
