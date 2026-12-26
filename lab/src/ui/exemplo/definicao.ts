// Exemplo mínimo do molde, para copiar ao criar a página de um sistema (docs/molde-pecas.md). Compila e é testado, mas não tem rota: não entra no site.
// Aqui, a roda traseira presa à balança. Milímetros, na cena: X para a direita da moto, Y para cima, Z para trás (o `v3` de ../tres).
import { grafo } from '../../pecas/grafo';
import { refTrem } from '../../pecas/trem-forca';
import type { Definicao, P3, Vista } from '../sistema/definicao';

const [x, y, z] = refTrem().eixoTraseiro;
/** Centro da roda. */
export const RODA: P3 = [-y * 1000, z * 1000, -x * 1000];
const perto = (d: P3, w: number, h: number, moto: number): Vista => ({ a: RODA, d, w, h, moto });
const VISTAS: Record<string, Vista> = { lado: perto([1, 0.15, 0], 900, 760, 1), tras: perto([0.5, 0.3, 1], 900, 760, 0.6), aberta: perto([0.8, 0.4, 1], 1100, 800, 0.3) };

export const DEFINICAO: Definicao<'tudo' | 'roda', 'roda'> = {
  titulo: 'Exemplo: a roda traseira', linha: 'Volta da roda: arraste', vistas: (n) => VISTAS[n], moto: { origem: [0, 0, 0], giro: Math.PI / 2 },
  paraQue: { entender: 'Uma pergunta.', mexer: 'Mude a velocidade.', desmontar: 'Separe a roda.' },
  perguntas: [{ pergunta: 'O que a balança faz com a roda?', opcoes: ['Gira com ela', 'Segura o eixo dela', 'Freia'], certa: 1, resposta: 'Segura o eixo: a roda gira, e a balança só sobe e desce.', mais: 'O texto longo do passo vai aqui.', cam: [[0, 'lado'], [0.6, 'tras']] }],
  deOnde: [['lado', 'Lado direito'], ['tras', 'De trás']], oQueVer: [{ v: 'tudo', t: 'Tudo, no lugar', vista: 'lado' }, { v: 'roda', t: 'Só a roda', vista: 'tras', perto: true }],
  separar: [{ v: 'roda', t: 'a roda', vista: 'aberta' }], cortes: [], nomes: [{ id: 'roda.t', t: 'Roda', em: [RODA[0], RODA[1] + 250, RODA[2]], g: true, m: true }, { id: 'quadro.balanca', t: 'Balança', em: [RODA[0], RODA[1], RODA[2] - 200], g: true }],
  pecas: new Set(grafo.pecas.filter((p) => ['roda.t', 'quadro.balanca'].includes(p.id)).map((p) => p.id)), mover: () => ({}), vistaDoProc: () => 'lado', sobACarenagem: [],
};
