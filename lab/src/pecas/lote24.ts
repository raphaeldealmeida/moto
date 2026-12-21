// Lote 24 da F8 (P12, grupo D que dá para desenhar): a roda livre da partida e a tampa do tanque, em L1. Nenhuma tem
// cota publicada: tamanho típico e posição ancorada no virabrequim e na caixa do tanque (contexto) do modelo, suposição
// declarada em cada ficha. O sensor de nível (p42.6) não ganhou forma própria: é a boia da injeção (injecao.boia).
import { type Subst } from '../parametros';
import { comY, esc, soma, type Geometria, type V3 } from './freio-d';
import { refInjecao, ALTURA_TANQUE } from './injecao';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
const SUP = 'suposição de tamanho típico';
const ESQUERDA = 1;   // o magneto e a embreagem de partida ficam no lado esquerdo (mesma convenção de eletrica.ts)

export const COTAS_LOTE24: Record<string, string> = {
  'p23.9': `corpo da embreagem de partida (roda livre): cilindro Ø 64 × 16 mm (${SUP}) no virabrequim, no lado esquerdo, atrás do fundo do rotor (suposição de posição: a 14 mm do centro do cárter); o Ø e a largura não são publicados, e as engrenagens intermediárias da partida não foram desenhadas`,
  'p42.2': `tampa do tanque: disco Ø 90 × 20 mm (${SUP}) no topo da caixa do tanque (contexto: 46 × 32 × 20 cm), 5 cm à frente do centro, com o eixo na normal do tanque (suposição de posição); o tanque da BR é injetado e de outra forma, sem cota`,
};

export function geometriaLote24(s: Subst = {}): Geometria[] {
  const K = refTrem(s).virabrequim;
  const ri = refInjecao(s);
  const cRoda = comY(K, ESQUERDA * 0.14);
  const cTampa = soma(soma(ri.tanque, esc(ri.exTanque, 0.05)), esc(ri.zTanque, ALTURA_TANQUE / 2 + 0.01));
  return [
    { id: 'p23.9', cor: '#b08d57', explosao: [0, ESQUERDA * 0.22, 0], rotulo: soma(cRoda, [0, 0, 0.05]),
      formas: [{ tipo: 'cilindro', centro: cRoda, eixo: Y, raio: 0.032, comprimento: 0.016 }] },
    { id: 'p42.2', cor: '#2f343b', explosao: esc(ri.zTanque, 0.12), rotulo: soma(cTampa, esc(ri.zTanque, 0.03)),
      formas: [{ tipo: 'cilindro', centro: cTampa, eixo: ri.zTanque, raio: 0.045, comprimento: 0.02 }] },
  ];
}
