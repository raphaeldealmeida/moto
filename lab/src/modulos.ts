// Os três módulos feitos por este programa (Peças, Manutenção e Laboratório): a que módulo pertence cada rota,
// os grupos das telas de entrada e o endereço de cada um. O resto do site (aulas, simulador, início) é HTML próprio.
export type Modulo = 'lab' | 'pecas' | 'manutencao';

export const NOME_MODULO: Record<Modulo, string> = { lab: 'Laboratório', pecas: 'Peças', manutencao: 'Manutenção' };

/** Módulo dono de uma rota (`E001`, `CAT`, `MAN`...); null se a rota não existe. */
export function moduloDaRota(id: string): Modulo | null {
  if (/^(E\d{3}|SENS|SENS-E\d{3})$/.test(id)) return 'lab';
  if (id === 'MAN') return 'manutencao';
  if (id === 'CAT' || id === 'MOTO' || /^F5(-[A-Z]+)?$/.test(id)) return 'pecas';
  return null;
}

/** `#CAT/x` → { id: 'CAT', arg: 'x' }. Sem rota: id vazio (tela de entrada do módulo). O que vem depois do `?` não é rota: é a visão guardada no endereço (`#MOTO/u17.5?cam=…`, ui/moto-visao.ts). */
export function lerRota(hash: string): { id: string; arg?: string; visao?: string } {
  const [rota, ...visao] = hash.replace(/^#/, '').split('?'), [cab, ...resto] = rota.split('/');
  return { id: cab.toUpperCase(), arg: resto.join('/') || undefined, visao: visao.join('?') || undefined };
}

/** Endereço do módulo a partir da base do build (`/moto/lab/` → `/moto/pecas/`). */
export const enderecoModulo = (m: Modulo, base: string = import.meta.env.BASE_URL) => `${base.replace(/lab\/$/, '')}${m}/`;

/** Endereço completo quando a rota é de outro módulo; null quando é do atual (ou desconhecida). */
export function enderecoForaDaqui(hash: string, atual: Modulo, base?: string): string | null {
  const dono = moduloDaRota(lerRota(hash).id);
  return dono && dono !== atual ? `${enderecoModulo(dono, base)}${hash}` : null;
}

export type ItemMenu = { rota: string; titulo: string; texto?: string };
export type Grupo = { titulo: string; itens: ItemMenu[] };

/** Experimentos por pergunta; os títulos vêm de dados/experimentos.json. */
export const GRUPOS_LAB: { titulo: string; ids: string[] }[] = [
  { titulo: 'Frear', ids: ['E001', 'E002', 'E003', 'E006', 'E007', 'E016'] },
  { titulo: 'Acelerar e transmitir', ids: ['E004', 'E005', 'E013', 'E015'] },
  { titulo: 'Motor e elétrica', ids: ['E012', 'E014', 'E017', 'E018', 'E019'] },
  { titulo: 'Equilíbrio e suspensão', ids: ['E008', 'E009', 'E010', 'E011'] },
];

/** O que cada experimento responde, em linguagem comum (aparece no cartão da entrada). */
export const PERGUNTAS_LAB: Record<string, string> = {
  E001: 'Quanto peso vai para a frente ao frear?',
  E002: 'Quanta força chega ao disco quando você aperta a manete?',
  E003: 'Em quantos metros a moto para, e quando a traseira levanta?',
  E004: 'Como o vaivém do pistão vira rotação na roda?',
  E005: 'Quanto tempo de 0 a 100, e quando ela empina?',
  E006: 'O que acontece quando o pneu para de girar?',
  E007: 'O que o ABS faz para a roda não travar?',
  E008: 'Por que ela não cai quando está andando?',
  E009: 'Como a inclinação do garfo afeta a direção?',
  E010: 'Por que a frente afunda ao frear?',
  E011: 'Como a moto inclina, faz curva e balança?',
  E012: 'Em marcha lenta, a bateria carrega?',
  E013: 'A embreagem gasta ainda aguenta?',
  E014: 'Dá para prever a potência só com a física?',
  E015: 'A corrente estica quando a suspensão afunda?',
  E016: 'Até onde dá para pisar no freio traseiro?',
  E017: 'Parada no trânsito, ela superaquece?',
  E018: 'Quando a luz do óleo acende?',
  E019: 'Quantos quilômetros ela faz por litro?',
};

export const GRUPOS_PECAS: Grupo[] = [
  { titulo: 'A moto montada', itens: [
    { rota: 'MOTO', titulo: 'Moto inteira em 3D', texto: 'Gire a moto, deixe a carenagem transparente e veja as peças no lugar.' },
    { rota: 'F5-FOTO', titulo: 'O modelo sobre a foto', texto: 'O desenho 3D em cima da foto da moto, com o erro de cada peça.' },
  ] },
  { titulo: 'Procurar uma peça', itens: [
    { rota: 'CAT/lista', titulo: 'Buscar por nome ou código', texto: 'Todas as peças em uma lista, com filtro por sistema.' },
    { rota: 'CAT', titulo: 'Catálogo por desenho', texto: 'As pranchas da Bajaj: escolha a parte da moto e clique no número da peça.' },
  ] },
  { titulo: 'Um sistema de cada vez, em 3D', itens: [
    { rota: 'F5', titulo: 'Freio dianteiro', texto: 'Da manete à pinça, com ABS.' },
    { rota: 'F5-FREIOT', titulo: 'Freio traseiro', texto: 'Do pedal à pinça.' },
    { rota: 'F5-DIRECAO', titulo: 'Direção', texto: 'O que gira com o guidão, os rolamentos, a folga e os batentes.' },
    { rota: 'F5-QUADRO', titulo: 'Quadro', texto: 'Por que é perimetral, o que prende nele e por onde a força passa.' },
    { rota: 'F5-SUSPT', titulo: 'Suspensão traseira', texto: 'A balança, a mola e o amortecedor.' },
    { rota: 'F5-TREM', titulo: 'Trem de força', texto: 'Do pistão ao pneu.' },
    { rota: 'F5-ARREF', titulo: 'Arrefecimento', texto: 'Radiador, ventoinha e o caminho do líquido.' },
    { rota: 'F5-OLEO', titulo: 'Lubrificação', texto: 'O caminho do óleo pelo motor.' },
    { rota: 'F5-ELET', titulo: 'Elétrica', texto: 'Alternador, regulador, bateria e partida.' },
    { rota: 'F5-INJ', titulo: 'Injeção', texto: 'O caminho da gasolina e do ar.' },
  ] },
];

const man = (arq: string, titulo: string, texto: string): ItemMenu => ({ rota: `MAN/${arq}`, titulo, texto });
export const GRUPOS_MANUTENCAO: Grupo[] = [
  { titulo: 'Motor', itens: [
    man('lubrificacao', 'Óleo e lubrificação', 'Óleo, filtro, tela e bomba.'),
    man('arrefecimento', 'Arrefecimento', 'Líquido, termostato, ventoinha e radiador.'),
    man('injecao', 'Alimentação', 'Filtro de ar, borboleta, bomba e injetor.'),
    man('motor', 'Motor por dentro', 'Válvulas, compressão, cilindro, pistão e torques.'),
    man('cambio_escape', 'Câmbio e suportes', 'Câmbio e suportes do motor.'),
    man('escapamento', 'Escapamento', 'Silencioso, dreno e sonda lambda.'),
  ] },
  { titulo: 'Transmissão e freios', itens: [
    man('trem_forca', 'Embreagem e corrente', 'Embreagem, corrente, coroa e pinhão.'),
    man('freio_dianteiro', 'Freio dianteiro e ABS', 'Pastilhas, disco, fluido e pinça.'),
    man('freio_traseiro', 'Freio traseiro', 'Pastilhas, disco, fluido e pedal.'),
  ] },
  { titulo: 'Suspensão e rodas', itens: [
    man('suspensao', 'Suspensão e direção', 'Garfo, direção, balança e amortecedor.'),
    man('rodas_guidao', 'Rodas, pneus e guidão', 'Pressão, sulco, empeno da roda e guidão.'),
  ] },
  { titulo: 'Elétrica', itens: [
    man('eletrica', 'Bateria e carga', 'Bateria, alternador e regulador.'),
    man('ignicao', 'Ignição', 'Velas, bobinas e sensor de rotação.'),
    man('partida', 'Partida', 'Motor de partida, relé e travas.'),
    man('painel_luzes', 'Luzes e painel', 'Farol, lanterna, buzina e painel.'),
  ] },
  { titulo: 'Tanque, banco e apoios', itens: [
    man('tanque_luzes', 'Tanque e carenagem', 'Tanque, tampas, banco e carenagem.'),
    man('cavaletes_banco', 'Cavaletes e pedaleiras', 'Cavaletes, pedaleiras, banco e protetores.'),
  ] },
];
