// Lote 24 da F8 (P12, grupo D que dá para desenhar): a roda livre da partida e a tampa do tanque, em L1. Nenhuma tem
// cota publicada: tamanho típico e posição ancorada no virabrequim e no furo da capa do tanque, suposição
// declarada em cada ficha. O sensor de nível (p42.6) não ganhou forma própria: é a boia da injeção (injecao.boia).
import { type Subst } from '../parametros';
import { comY, esc, soma, type Geometria, type V3 } from './freio-d';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
const SUP = 'suposição de tamanho típico';
const INCLINA = 9.56 * Math.PI / 180;
const ESQUERDA = 1;   // o magneto e a embreagem de partida ficam no lado esquerdo (mesma convenção de eletrica.ts)

export const COTAS_LOTE24: Record<string, string> = {
  'p23.9': `corpo da embreagem de partida (roda livre): cilindro Ø 64 × 16 mm (${SUP}) no virabrequim, no lado esquerdo, entre o motor e o fundo do rotor, onde a página da elétrica a monta (86 mm do centro da moto); o Ø e a largura não são publicados, e as engrenagens intermediárias da partida não foram desenhadas`,
  'p42.2': `tampa do tanque: disco Ø 90 × 20 mm (${SUP}) no furo da capa do tanque, com a inclinação dele (9,6° para a frente), achados nas fotos da moto (P92; suposição de alguns milímetros)`,
};

export function geometriaLote24(s: Subst = {}): Geometria[] {
  const K = refTrem(s).virabrequim;
  const cRoda = comY(K, ESQUERDA * 0.0861);
  const cTampa: V3 = [0.8173, 0, 0.989], zTampa: V3 = [Math.sin(INCLINA), 0, Math.cos(INCLINA)];
  return [
    { id: 'p23.9', cor: '#b08d57', explosao: [0, ESQUERDA * 0.05, 0], rotulo: soma(cRoda, [0, 0, 0.05]),
      formas: [{ tipo: 'cilindro', centro: cRoda, eixo: Y, raio: 0.032, comprimento: 0.016 }] },
    { id: 'p42.2', cor: '#2f343b', explosao: esc(zTampa, 0.16), rotulo: soma(cTampa, esc(zTampa, 0.03)),
      formas: [{ tipo: 'cilindro', centro: cTampa, eixo: zTampa, raio: 0.045, comprimento: 0.02 }] },
  ];
}
