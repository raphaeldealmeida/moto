// O que a página da elétrica declara para o molde (../sistema/pagina.ts): textos dos modos, as 12 perguntas, vistas, nomes e procedimentos.
import { origemDoPasso } from '../../pecas/elet-diretor';
import { levar, MOTO } from '../../pecas/elet-moto';
import { LUGAR_U, MOVE } from '../../pecas/elet-unica';
import { grafo } from '../../pecas/grafo';
import type { Definicao, Pergunta } from '../sistema/definicao';
import { PASSOS as PASSOS_A } from './alt-passos';
import type { Foco, VerU } from './cena-unica';
import { PASSOS as PASSOS_P } from './part-passos';
import { DE_ONDE, NOMES_U, O_QUE_VER, vistaU } from './vistas-unica';

const perguntas = Array.from({ length: 12 }, (_, n): Pergunta<VerU> => {
  const { de, i } = origemDoPasso(n), p = de === 'partida' ? PASSOS_P[i] : PASSOS_A[i], a = de === 'alternador' ? PASSOS_A[i] : undefined;
  return { pergunta: p.pergunta, opcoes: p.opcoes, certa: p.certa, resposta: p.resposta, eSe: p.falha?.botao, cam: p.cam.map(([x, v]): [number, string] => [x, `${de === 'partida' ? 'p' : 'a'}:${v}`]), mais: a?.mais, ver: a?.ver };
});
export const DEFINICAO: Definicao<VerU, Foco> = {
  titulo: 'Elétrica da moto', perguntas, vistas: vistaU, deOnde: DE_ONDE, oQueVer: O_QUE_VER, nomes: NOMES_U, moto: { origem: MOTO, giro: Math.PI }, linha: 'Linha do tempo: arraste',
  paraQue: {
    entender: 'Doze perguntas, da bateria que dá a partida ao alternador que a recarrega.', mexer: 'Mude a rotação e as cargas e veja a corrente. Clique numa peça para abrir a ficha.', desmontar: 'Siga um procedimento do manual, separe as peças ou corte a embreagem.',
  },
  separar: [{ v: 'sistema', t: 'o sistema', vista: 'u:separado' }, { v: 'alternador', t: 'o alternador', vista: 'a:aberta' }, { v: 'partida', t: 'a partida', vista: 'p:aberta' }],
  cortes: [{ v: 'embreagem', t: 'Embreagem de partida em corte', vista: 'p:corte' }],
  pecas: new Set([...grafo.pecas.filter((p) => p.sistema === 'sis.eletrica').map((p) => p.id), 'motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'motor.pistao', 'motor.biela', 'quadro.tanque', 'arref.ventoinha']),
  mover: (passo) => MOVE[passo.id] ?? {},
  sobACarenagem: [{ id: 'eletrica.bateria', pontos: [LUGAR_U.bateria.o, levar('bateria', [-60, 35, 25]), levar('bateria', [60, 35, 25]), levar('bateria', [-60, -35, -25]), levar('bateria', [60, -35, -25])] }, { id: 'eletrica.rele_partida', pontos: [LUGAR_U.rele.o] }],
  vistaDoProc: (proc, feitos) => (proc === 'proc.bateria' ? (feitos.includes('eb3') ? 'u:bancoFora' : 'u:banco') : proc === 'proc.magneto' ? (feitos.length ? 'u:magnetoFora' : 'u:magneto') : 'a:baixo'),
};
