// Lote 1 da F8: peças de nível A (aproximado) do trem de força, encaixadas na geometria L1 (trem-forca.ts).
// As peças da embreagem deste lote (p18.5, p18.7, p18.9, p18.10, p18.14) saíram daqui na P36: o arranjo estava invertido; ver embreagem.ts.
// Nível A = forma artística com medidas aproximadas: as cotas abaixo dizem de onde vem cada uma; nenhuma entra em conta.
// Explosão: ao longo do eixo da peça, na ordem da vista explodida da prancha (a mais externa sai primeiro e vai mais longe).
import { type Subst } from '../parametros';
import { comY, type Forma, type Geometria } from './freio-d';
import { refTrem } from './trem-forca';

const Y: [number, number, number] = [0, 1, 0];

/** Cotas usadas (e de onde vêm), para a ficha e para a página. */
export const COTAS_LOTE01: Record<string, string> = {
  'p36.7': 'cubo da coroa: raio 70 mm e largura 30 mm, estimados na prancha 36 (dentro do raio da coroa L1)',
  'p36.6': 'modelo simples (o do lugar, na moto): os 6 segmentos em V extrudados do contorno traçado sobre a foto de cima (mesmo da v8), 32 mm de altura, mais 6 linguetas em caixa (13 × 22 mm, 5 mm acima); sem furos nem parede em U mais baixa. Modelo detalhado (v8): lingueta de 14 × 13 mm no topo e 22 mm na base (trapézio), fenda ≈ 3,4 mm, canal do V ≈ 12 mm, furo Ø 6 mm com rebaixo Ø 9,6 mm a 0,8 do raio, parede em U a 72 % da altura. Forma lida na foto JL131232-ml-1 em milímetros (raio externo 71,5 mm pela escala da foto); alturas estimadas (foto de lado da Stock Nuts); nada medido',
};

/** Segmento em V da borracha JL131232 (mm; X direita, Y cima na foto de cima alinhada): ver ref/blender/borracha_coroa.py. */
export const SEGMENTO_BORRACHA: [number, number][] = [[-35.5, 59.5], [-30, 61], [-14, 59], [-11.5, 56], [-9.5, 47], [-9.2, 34], [3.5, 34.5], [0.5, 50], [0, 61.2], [8, 64],
  [16, 68], [21, 64], [21.5, 60], [20, 55], [17, 45], [14.5, 38], [14, 30], [12, 25], [6, 23], [-10, 22.5], [-16, 24], [-19.5, 28.5], [-24, 35], [-30, 41], [-35, 47]];
/** Ângulo (graus, na foto) do meio da fenda à esquerda do segmento: onde fica a lingueta. */
export const FENDA_BORRACHA = 127.25;

export function geometriaLote01(s: Subst = {}): Geometria[] {
  const r = refTrem(s);
  const lc = r.ladoCorrente;
  const A = r.eixoTraseiro;
  const g: Geometria[] = [];
  const cil = (y: number, raio: number, comp: number, c: [number, number, number]): Forma => ({ tipo: 'cilindro', centro: comY(c, y), eixo: Y, raio, comprimento: comp });

  // Cubo traseiro, lado da corrente: cubo da coroa e borrachas do amortecedor entre ele e a roda.
  const yC = r.yCorrente - lc * 0.026;   // no cubo da roda, que não andou com a linha da corrente (P111)
  g.push({ id: 'p36.7', cor: '#8c6bb1', explosao: [0, lc * 0.22, 0], rotulo: comY(A, yC),
    formas: [cil(yC, 0.07, 0.03, A), { tipo: 'anel', centro: comY(A, yC + lc * 0.018), eixo: Y, raioExt: 0.07, raioInt: 0.03, espessura: 0.006, furos: 6 }] });
  // Borracha JL131232, modelo simples (o do lugar, na moto): os 6 segmentos em V extrudados do contorno traçado sobre a foto
  // (o mesmo da v8, em mm, SEGMENTO_BORRACHA) e as 6 linguetas em ponte. Sem furos nem parede em U mais baixa; o detalhado os tem.
  const cb = comY(A, yC - lc * 0.03);
  const mod = (p: [number, number], graus: number): [number, number] => {
    const a = (graus * Math.PI) / 180, X = p[0] * Math.cos(a) - p[1] * Math.sin(a), Y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
    return [X / 1000, -Y / 1000];                      // foto (X, Y) → plano xz do modelo
  };
  const formasBorracha: Forma[] = [];
  for (let k = 0; k < 6; k++) {
    formasBorracha.push({ tipo: 'prisma', centro: cb, eixo: Y, contorno: SEGMENTO_BORRACHA.map((p) => mod(p, 60 * k)), y0: -0.016, y1: 0.016 });
    const a0 = -((FENDA_BORRACHA + 60 * k) * Math.PI) / 180;       // ângulo do modelo = − ângulo da foto
    formasBorracha.push({ tipo: 'caixa', centro: [cb[0] + 0.048 * Math.cos(a0), cb[1] + 0.017, cb[2] + 0.048 * Math.sin(a0)], ex: [Math.cos(a0), 0, Math.sin(a0)], dims: [0.013, 0.008, 0.022] });
  }
  g.push({ id: 'p36.6', cor: '#6b7480', explosao: [0, lc * 0.15, 0], rotulo: cb, formas: formasBorracha });
  return g;
}
