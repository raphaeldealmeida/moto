// Lote 1 da F8: peças de nível A (aproximado) do trem de força, encaixadas na geometria L1 (trem-forca.ts).
// Nível A = forma artística com medidas aproximadas: as cotas abaixo dizem de onde vem cada uma; nenhuma entra em conta.
// Explosão: ao longo do eixo da peça, na ordem da vista explodida da prancha (a mais externa sai primeiro e vai mais longe).
import { valor, type Subst } from '../parametros';
import { comY, type Forma, type Geometria } from './freio-d';
import { refTrem } from './trem-forca';

const Y: [number, number, number] = [0, 1, 0];

/** Cotas usadas (e de onde vêm), para a ficha e para a página. */
export const COTAS_LOTE01: Record<string, string> = {
  'p18.7': 'diâmetro externo igual ao dos discos de fricção L1 (raio da primária movida − 11 mm); espessura 1,6 mm (fato embreagem.disco_aco, manual de serviço); 5 discos (prancha 18, item 7)',
  'p18.9': 'raio 40 mm estimado na prancha 18 (≈ 0,6 do disco); largura do pacote de discos',
  'p18.5': 'raio igual ao do disco − 4 mm e espessura 6 mm, estimados na prancha 18',
  'p18.10': '4 molas (prancha 18, item 10); comprimento livre 44,6 mm (fato embreagem.mola_livre); diâmetro 14 mm estimado na prancha',
  'p18.14': 'rolamento 6 mm de raio interno e 14 mm externo, estimados na prancha 18 (no centro do platô)',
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
  const I = r.eixoEntrada, A = r.eixoTraseiro;
  const zpm = valor('trans.z_primaria_motora', s), zpv = valor('trans.z_primaria_movida', s);
  const rpv = (r.distPrimaria * zpv) / (zpm + zpv);
  const ed = valor('embreagem.espessura_disco', s);
  const ea = valor('embreagem.disco_aco', s);
  const rDisco = rpv - 0.011;
  // Os 6 discos de fricção L1 ficam em y = yPrimaria − lc·(0,014 + k·(ed + 0,0035)); os de aço vão nos vãos.
  const yF = (k: number) => r.yPrimaria - lc * (0.014 + k * (ed + 0.0035));
  const yFim = yF(5) - lc * (ed / 2 + 0.004);
  const yMeio = (yF(0) + yF(5)) / 2;
  const g: Geometria[] = [];
  const cil = (y: number, raio: number, comp: number, c = I): Forma => ({ tipo: 'cilindro', centro: comY(c, y), eixo: Y, raio, comprimento: comp });

  g.push({ id: 'p18.9', cor: '#8c6bb1', explosao: [0, -lc * 0.2, 0], rotulo: comY(I, yMeio),
    formas: [cil(yMeio, 0.04, Math.abs(yF(5) - yF(0)) + ed), cil(yMeio, 0.012, Math.abs(yF(5) - yF(0)) + 0.02)] });
  g.push({ id: 'p18.7', cor: '#7fa36b', explosao: [0, -lc * 0.3, 0], rotulo: comY(I, yF(2)),
    formas: Array.from({ length: 5 }, (_, k) => ({ tipo: 'anel', centro: comY(I, (yF(k) + yF(k + 1)) / 2), eixo: Y, raioExt: rDisco - 0.004, raioInt: 0.042, espessura: ea, furos: 0 }) as Forma) });
  g.push({ id: 'p18.5', cor: '#8c6bb1', explosao: [0, -lc * 0.4, 0], rotulo: comY(I, yFim),
    formas: [{ tipo: 'anel', centro: comY(I, yFim), eixo: Y, raioExt: rDisco - 0.004, raioInt: 0.014, espessura: 0.006, furos: 4 }] });
  const lMola = valor('embreagem.mola_livre', s);
  g.push({ id: 'p18.10', cor: '#3b6fb6', explosao: [0, -lc * 0.5, 0], rotulo: comY(I, yFim - lc * 0.02),
    formas: [0, 1, 2, 3].map((k) => {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      const c: [number, number, number] = [I[0] + 0.028 * Math.cos(a), 0, I[2] + 0.028 * Math.sin(a)];
      return cil(yFim - lc * (lMola / 2 - 0.004), 0.007, lMola, c);
    }) });
  g.push({ id: 'p18.14', cor: '#c0c4ca', explosao: [0, -lc * 0.6, 0], rotulo: comY(I, yFim - lc * 0.012),
    formas: [{ tipo: 'anel', centro: comY(I, yFim - lc * 0.012), eixo: Y, raioExt: 0.014, raioInt: 0.006, espessura: 0.008, furos: 0 }] });

  // Cubo traseiro, lado da corrente: cubo da coroa e borrachas do amortecedor entre ele e a roda.
  const yC = r.yCorrente - lc * 0.03;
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
