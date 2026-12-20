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
  'p36.6': 'modelo simples (placeholder da moto): anel com 6 caixas, só ocupa o lugar. Modelo detalhado (v8): 6 segmentos em V soltos, ligados só pelas linguetas; Ø externo ≈ 138 mm e altura 32 mm (37 mm com a lingueta); lingueta de 14 × 13 mm no topo e 22 mm na base (trapézio), 5 mm acima do corpo; fenda ≈ 3,4 mm; canal do V ≈ 12 mm; furo Ø 6 mm com rebaixo Ø 9,6 mm a 0,8 do raio. Forma lida na foto de cima (JL131232-ml-1, em milímetros pela escala do raio externo 71,5 mm); alturas estimadas (foto de lado da Stock Nuts); nada medido',
};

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
  // Borracha JL131232: 6 lóbulos em coração ligados por pontes em U (forma da foto de cima; medidas estimadas, ver COTAS_LOTE01).
  g.push({ id: 'p36.6', cor: '#6b7480', explosao: [0, lc * 0.15, 0], rotulo: comY(A, yC - lc * 0.03),
    formas: [
      { tipo: 'anel', centro: comY(A, yC - lc * 0.03), eixo: Y, raioExt: 0.029, raioInt: 0.023, espessura: 0.022, furos: 0 },
      ...Array.from({ length: 6 }, (_, k) => {
        const a = (k * Math.PI) / 3;
        return { tipo: 'caixa', centro: [A[0] + 0.0495 * Math.cos(a), yC - lc * 0.03, A[2] + 0.0495 * Math.sin(a)], ex: [Math.cos(a), 0, Math.sin(a)], dims: [0.039, 0.032, 0.032] } as Forma;
      }),
    ] });
  return g;
}
