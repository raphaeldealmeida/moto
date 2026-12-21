// Lote 20 da F8 (P12, grupo C): interruptores das luzes de freio, em L1. Sem cota publicada: tamanho típico e posição
// ancorada na manete e no pedal do modelo (suposição declarada na ficha). Nada entra em conta.
import { valor, type Subst } from '../parametros';
import { comY, esc, referencias, soma, type Geometria, type V3 } from './freio-d';
import { refFreioT } from './freio-t';

export const COTAS_LOTE20: Record<string, string> = {
  'p34.9': 'interruptor da luz de freio dianteiro: caixa 25 × 18 × 15 mm (suposição de tamanho típico) sob o corpo do cilindro mestre, no semiguidão direito (suposição de posição); o contato é acionado pela manete',
  'p38.5': 'interruptor da luz de freio traseiro: caixa 30 × 20 × 20 mm (suposição de tamanho típico) junto ao pivô do pedal, atrás dele (suposição de posição); a mola e o eixo da prancha 38 não foram desenhados',
};

export function geometriaLote20(s: Subst = {}): Geometria[] {
  const fr = referencias(s), ft = refFreioT(s);
  const dg = valor('garfo.distancia_tubos', s);
  const M: V3 = comY(soma(fr.guidao, [0.005, 0, 0.012]), -(dg / 2 + 0.07));       // mesmo ponto do cilindro mestre dianteiro
  const cd = soma(M, [0.03, 0, -0.012]);
  const ct = soma(ft.pivoPedal, [0.05, 0, 0.03]);
  return [
    { id: 'p34.9', cor: '#8c6bb1', explosao: [0.05, -0.06, -0.05], rotulo: cd, formas: [{ tipo: 'caixa', centro: cd, ex: [1, 0, 0], dims: [0.025, 0.018, 0.015] }] },
    { id: 'p38.5', cor: '#8c6bb1', explosao: [-0.06, esc([0, ft.lado, 0], 0.06)[1], 0.04], rotulo: ct, formas: [{ tipo: 'caixa', centro: ct, ex: [1, 0, 0], dims: [0.03, 0.02, 0.02] }] },
  ];
}
