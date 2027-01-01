// Lote 22 da F8 (P12, grupo C): resto do motor (escape, SAI, balanceador, interruptor de neutro, trinco do tambor)
// e o eixo e os rolamentos do pivô da balança, em L1. Nenhuma tem cota publicada: tamanho típico e posição ancorada no
// cabeçote, no virabrequim, no tambor seletor e no pivô do modelo (suposição declarada em cada ficha). Nada entra em conta.
import { type Subst } from '../parametros';
import { refArref } from './arrefecimento';
import { TAMBOR } from './cambio-viva';
import { comY, esc, prismaEm, soma, type Forma, type Geometria, type V3 } from './freio-d';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
const SUP = 'suposição de tamanho típico';

export const COTAS_LOTE22: Record<string, string> = {
  'p22.2': `tubo de escape (coletor): tubo Ø 38 mm (${SUP}) que sai da face da frente do cabeçote, à esquerda do termostato (fotos do manual de serviço da carburada, p. 4-15 e 7-4, e prancha 2 da UG2), desce rente ao cilindro e passa por baixo do cárter até o silencioso; o caminho segue a casca da UG2 (P70, lido nas fotos do site da Bajaj, sem medida). A BR é BS VI e tem conversor catalítico, que não foi desenhado`,
  'p22.1': `silencioso: caixa baixa sob o motor, à frente da roda traseira, com a torre atrás da viga do quadro, coxins no topo e ponteira à direita, como na prancha 20 do catálogo UG2 e no anúncio da peça (P70); tamanho lido nas fotos do site da Bajaj (suposição de forma), sem cota publicada. O topo da torre é suposto: ficou 63 mm mais baixo que o da casca, para a caixa de ar inclinada caber (P101 e P116)`,
  'p02.5': `unidade do SAI (válvula de ar secundário): caixa 50 × 40 × 35 mm (${SUP}) sobre a tampa do cabeçote, à esquerda do duto de ar (suposição de posição); a unidade da BR BS VI pode ser outra`,
  'p02.1': `tubo do SAI com mangueira e braçadeira: tubo Ø 10 mm (${SUP}) da unidade do SAI à saída do escape, na face da frente do cabeçote (suposição de caminho)`,
  'p13.1': `balanceador: eixo Ø 30 × 120 mm com contrapeso (setor de Ø 70 × 30 mm fora do centro) (${SUP}); posição no eixo da bomba d'água, a 72 mm do virabrequim (distância lida na foto de lado do manual de serviço da FI ABS, p. 93 do PDF, na escala da distância do virabrequim ao pinhão, ±5 mm); os rolamentos do balanceador são 6203 e 6204N (20 × 47 × 14), do catálogo da UG2, e não foram desenhados; a massa e o ângulo do contrapeso não são publicados`,
  'p13.7': `engrenagem movida do balanceador: 40 dentes, raio primitivo 32 mm e largura 8 mm (suposição: nenhuma fonte dá o número de dentes), no eixo do balanceador`,
  'p12.7': `interruptor do indicador de ponto morto: cilindro Ø 16 × 20 mm (${SUP}) na lateral do cárter, no lado da corrente, na ponta do tambor seletor (suposição de posição)`,
  'p11.17': `trinco do tambor: caixa 30 × 10 × 30 mm (${SUP}) na ponta do tambor seletor, do lado oposto à corrente (suposição de posição); a mola e o rolete não foram desenhados`,
  'p28.17': `eixo do pivô da balança: cilindro Ø 18 × 260 mm (${SUP}), no pivô do modelo (fato balanca.comprimento e balanca.angulo_pivo, foto-calibrados); diâmetro e comprimento são suposição`,
  'p28.5': `rolamentos de agulhas do pivô (quantidade 2): anéis de 22 × 16 × 16 mm (${SUP}; o catálogo não dá a medida do DG171018) a ±100 mm do plano médio, no eixo do pivô (suposição de posição)`,
};

export function geometriaLote22(s: Subst = {}): Geometria[] {
  const r = refTrem(s);
  const K = r.virabrequim, e = r.cilindro, I = r.eixoEntrada, O = r.pinhao, lc = r.ladoCorrente;
  const f: V3 = [e[2], 0, -e[0]];                              // para a frente, perpendicular ao cilindro
  const deck = r.manivela + r.biela;
  const cab = (t: number, fy = 0, y = 0): V3 => comY(soma(soma(K, esc(e, deck + t)), esc(f, fy)), y);
  const g: Geometria[] = [];
  const cx = (c: V3, dims: V3, ex: V3 = [1, 0, 0]): Forma => ({ tipo: 'caixa', centro: c, ex, dims });

  // Escape: coletor e silencioso.
  // Saída do cabeçote: na altura dos canais das válvulas de escape, à esquerda do termostato (fotos das p. 4-15 e 7-4 do manual de serviço da carburada; prancha 2 da UG2, prisioneiros 8). Desce rente ao cilindro, entre ele e a ventoinha; de 0,37 m para baixo segue a casca.
  const porta = cab(0.0615, 0.075, 0.01);
  const tubo: V3[] = [porta, soma(porta, [0.011, 0.001, -0.015]), [0.9135, 0.012, 0.5], [0.909, 0.016, 0.455], [0.914, 0.016, 0.41], [0.916, 0.014, 0.37], [0.9, 0.01, 0.292], [0.862, 0.004, 0.254], [0.81, -0.002, 0.238], [0.74, -0.006, 0.234], [0.64, -0.01, 0.232], [0.572, -0.012, 0.236]];
  g.push({ id: 'p22.2', cor: '#9c8f7a', explosao: [0.1, -0.08, -0.04], rotulo: tubo[5], formas: [{ tipo: 'tubo', pontos: tubo, raio: 0.019 }] });
  // Caixa de duas metades (contorno de lado em x, z), torre com os coxins no topo e ponteira, nos lugares da casca (ref/blender/casca_ug2_mecanica.py).
  const caixa: [number, number][] = [[0.343, 0.326], [0.348, 0.29], [0.36, 0.257], [0.384, 0.215], [0.398, 0.21], [0.55, 0.208], [0.564, 0.221], [0.578, 0.253], [0.578, 0.298], [0.556, 0.334], [0.364, 0.338]], torre: [number, number][] = [[0.43, 0.335], [0.545, 0.335], [0.514, 0.375], [0.502, 0.42], [0.492, 0.452], [0.48, 0.467], [0.452, 0.467], [0.442, 0.446]];   // topo 63 mm abaixo do da casca: a caixa de ar inclinada (P101) passa por cima dela
  g.push({ id: 'p22.1', cor: '#6b7480', explosao: [-0.02, -0.06, -0.16], rotulo: [0.465, 0, 0.26],
    formas: [prismaEm([0.465, 0, 0.26], caixa, -0.098, 0.08), prismaEm([0.47, 0, 0.42], torre, -0.05, 0.042), { tipo: 'tubo', pontos: [[0.366, -0.088, 0.276], [0.344, -0.098, 0.272], [0.322, -0.106, 0.262]], raio: 0.014 }, ...[-0.03, 0.022].map((y): Forma => ({ tipo: 'cilindro', centro: [0.465, y, 0.476], eixo: Y, raio: 0.0115, comprimento: 0.018 }))] });

  // SAI: unidade sobre a tampa do cabeçote, à esquerda, livre do duto de ar, e o tubo até a saída do escape, na face da frente do cabeçote.
  const uSai = cab(0.165, 0.005, 0.12);      // mais para a esquerda desde a P101: a boca do duto de ar inclinado chega até 77 mm do meio
  g.push({ id: 'p02.5', cor: '#3b6fb6', explosao: [-0.04, 0.04, 0.1], rotulo: uSai, formas: [cx(uSai, [0.05, 0.04, 0.035], f)] });
  g.push({ id: 'p02.1', cor: '#2f343b', explosao: [0.04, 0.04, 0.12], rotulo: cab(0.13, 0.085, 0.06),
    formas: [{ tipo: 'tubo', raio: 0.005, pontos: [cab(0.165, 0.031, 0.12), cab(0.163, 0.042, 0.118), cab(0.142, 0.055, 0.1), cab(0.095, 0.06, 0.064), cab(0.074, 0.08, 0.045), cab(0.07, 0.085, 0.029)] }] });

  // Balanceador: eixo com contrapeso e a engrenagem movida.
  const B: V3 = comY(refArref(s).bomba, 0);   // o mesmo eixo da bomba d'água, que fica na ponta dele: a 72 mm do virabrequim, a distância que se lê na foto de lado do manual de serviço da FI ABS (p. 93 do PDF), na escala da distância do virabrequim ao pinhão
  g.push({ id: 'p13.1', cor: '#9aa3ad', explosao: [0.1, 0, -0.08], rotulo: B,
    formas: [{ tipo: 'cilindro', centro: B, eixo: Y, raio: 0.015, comprimento: 0.12 }, { tipo: 'cilindro', centro: soma(B, [0.0067, 0, -0.01]), eixo: Y, raio: 0.035, comprimento: 0.03 }] });
  g.push({ id: 'p13.7', cor: '#7fa36b', explosao: [0.1, -lc * 0.1, -0.08], rotulo: comY(B, -lc * 0.05),
    formas: [{ tipo: 'engrenagem', centro: comY(B, -lc * 0.05), eixo: Y, raio: 0.032, dentes: 40, largura: 0.008, furo: 0.015 }] });

  // Tambor seletor (mesmo ponto do lote 21): interruptor de neutro e trinco.
  const zT = Math.min(I[2], O[2]) - 0.065, xT = (I[0] + O[0]) / 2, tN: V3 = [O[0] + TAMBOR[1] / 1000, 0, O[2] + TAMBOR[0] / 1000];   // o interruptor fica na ponta do tambor, no lugar em que a página do câmbio o desenha
  g.push({ id: 'p12.7', cor: '#8c6bb1', explosao: [0, lc * 0.1, 0], rotulo: comY(tN, lc * 0.098),
    formas: [{ tipo: 'cilindro', centro: comY(tN, lc * 0.098), eixo: Y, raio: 0.008, comprimento: 0.02 }] });
  g.push({ id: 'p11.17', cor: '#8c6bb1', explosao: [0, -lc * 0.1, -0.03], rotulo: [xT + 0.02, -lc * 0.07, zT + 0.02], formas: [cx([xT + 0.02, -lc * 0.07, zT + 0.02], [0.03, 0.01, 0.03])] });

  // Pivô da balança: eixo e dois rolamentos de agulhas.
  const P = r.pivo;
  g.push({ id: 'p28.17', cor: '#9aa3ad', explosao: [-0.0333, 0.0, -0.0802], rotulo: soma(P, [0, 0.14, 0]), formas: [{ tipo: 'cilindro', centro: P, eixo: Y, raio: 0.009, comprimento: 0.26 }] });
  g.push({ id: 'p28.5', cor: '#c0c4ca', explosao: [-0.0333, 0.0, -0.0402], rotulo: comY(P, 0.1),
    formas: [0.1, -0.1].map((y): Forma => ({ tipo: 'anel', centro: comY(P, y), eixo: Y, raioExt: 0.011, raioInt: 0.008, espessura: 0.016 })) });
  return g;
}
