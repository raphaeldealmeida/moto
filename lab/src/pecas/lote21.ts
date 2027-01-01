// Lote 21 da F8 (P12, grupo C): manete e cabo da embreagem, tambor e garfos seletores, pedal de câmbio e protetor da corrente, em L1.
// Nenhuma tem cota publicada: tamanho típico e posição ancorada nos eixos do câmbio, no guidão e na corrente do modelo
// (suposição declarada em cada ficha). Nada entra em conta.
import { valor, type Subst } from '../parametros';
import { comY, esc, naBarra, norma, referencias, soma, sub, unit, type Forma, type Geometria, type V3 } from './freio-d';
import { refTrem } from './trem-forca';
import { EIXO_T, TAMBOR, VARAO } from './cambio-viva';

const Y: V3 = [0, 1, 0];
const SUP = 'suposição de tamanho típico';

export const COTAS_LOTE21: Record<string, string> = {
  'p39.11': `manete da embreagem com suporte: suporte 60 × 26 × 26 mm e alavanca de Ø 12 mm e 185 mm (${SUP}) na barra do guidão, mais para dentro que os comandos, no lugar e com a curva da casca da moto (fotos do giro)`,
  'p48.2': 'cabo da embreagem: tubo Ø 6 mm da manete esquerda, pela frente do garfo, ao acionador no lado direito do motor, por fora da tampa da embreagem; o caminho é suposição, o comprimento e a bainha não são publicados',
  'p09.1': `tambor seletor: cilindro Ø 40 × 100 mm (${SUP}) abaixo dos eixos do câmbio, no lugar lido no câmbio aberto do manual da FI ABS (p. 90); as ranhuras dos garfos não foram desenhadas`,
  'p09.7': `garfo seletor da entrada: placa 50 × 6 × 30 mm (${SUP}) no pacote de engrenagens do eixo primário (suposição de posição)`,
  'p09.8': `garfos seletores da saída (2 peças): duas placas 50 × 6 × 30 mm (${SUP}) no pacote do eixo secundário (suposição de posição)`,
  'p10.10': `eixo do câmbio: cilindro Ø 14 mm, de y = −30 a +115 mm (${SUP}), atrás e abaixo do tambor, no lugar lido na carcaça da p. 89 do manual da FI ABS, saindo pelo lado da corrente; o trinco e a mola não foram desenhados. A ficha tem duas versões do mecanismo no catálogo (a BR usa uma delas, não confirmada)`,
  'p10.1': `pedal de câmbio: tubo Ø 10 mm de 70 mm com sapata de 30 × 20 × 12 mm (${SUP}), do eixo do câmbio para a frente, no lado da corrente (suposição de posição). Duas versões do mecanismo no catálogo; a da BR não está confirmada`,
  'p49.1': `protetor da corrente: placa 30 mm de largura × 4 mm de espessura (${SUP}), sobre o ramo de cima da corrente, entre o pinhão e a coroa, por fora (suposição de forma; a de verdade cobre também o pinhão)`,
};

export function geometriaLote21(s: Subst = {}): Geometria[] {
  const r = refTrem(s), fr = referencias(s);
  const I = r.eixoEntrada, O = r.pinhao, A = r.eixoTraseiro, lc = r.ladoCorrente;
  const dg = valor('garfo.distancia_tubos', s);
  const g: Geometria[] = [];
  const cx = (c: V3, dims: V3, ex: V3 = [1, 0, 0]): Forma => ({ tipo: 'caixa', centro: c, ex, dims });

  // Manete da embreagem: presa à barra (freio-d.ts), com a curva da alavanca da casca da moto.
  const naFrente = (y: number, x: number, z: number): V3 => soma(naBarra(y, s), [x, 0, z]), perch = naFrente(0.177, 0.015, -0.003);
  g.push({ id: 'p39.11', cor: '#8c6bb1', explosao: [0.06, 0.06, 0], rotulo: perch,
    formas: [cx(perch, [0.06, 0.026, 0.026]), { tipo: 'tubo', pontos: [naFrente(0.184, 0.037, 0), naFrente(0.2, 0.041, 0), naFrente(0.23, 0.044, 0), naFrente(0.3, 0.047, 0), naFrente(0.37, 0.04, 0), naFrente(0.384, 0.039, 0)], raio: 0.006 }] });
  // Cabo: da manete, pela frente da coluna, ao acionador do lado oposto à corrente.
  const acionador: V3 = [I[0] + 0.004, -lc * 0.1625, I[2] + 0.004];   // por fora da tampa da embreagem, no eixo do acionador (P106)
  g.push({ id: 'p48.2', cor: '#2f343b', explosao: [0.05, -0.05, 0.03], rotulo: [1.18, 0.07, 0.88],
    formas: [{ tipo: 'tubo', raio: 0.003, pontos: [soma(perch, [0.02, -0.012, 0]), soma(perch, [0.045, -0.04, -0.004]), [1.1, 0.115, 1.01], [1.16, 0.09, 0.94], [1.19, 0.06, 0.86], [1.195, 0.02, 0.815], [1.188, -0.105, 0.805], [1.14, -0.158, 0.755], [0.98, -0.135, 0.63], [0.84, -lc * 0.15, 0.51], [0.735, -lc * 0.167, 0.43], acionador] }] });

  // Tambor e garfos seletores, abaixo e entre os eixos do câmbio.
  const noCambio = ([y, z]: readonly number[], lado = 0): V3 => [O[0] + z / 1000, lado, O[2] + y / 1000], [xT, , zT] = noCambio(TAMBOR);   // os mesmos lugares da página do câmbio (P121)
  g.push({ id: 'p09.1', cor: '#8c6bb1', explosao: [0, 0, -0.1], rotulo: [xT, 0, zT],
    formas: [{ tipo: 'cilindro', centro: [xT, 0, zT], eixo: Y, raio: 0.02, comprimento: 0.1 }] });
  // Quem desliza: a dupla 3ª/4ª na entrada; a 6ª e a 5ª na saída (foto e prancha, P48).
  const y34 = (r.yPares[2] + r.yPares[3]) / 2;
  const garfo = (v: readonly number[], roda: V3, y: number): Forma => { const c = noCambio(v, y), d = unit(sub(comY(roda, y), c)); return cx(soma(c, esc(d, 0.008)), [0.034, 0.006, 0.026], d); };   // do eixo do garfo para o da roda que ele move
  g.push({ id: 'p09.7', cor: '#b9c0c9', explosao: [0, 0, -0.14], rotulo: noCambio(VARAO.e34, y34), formas: [garfo(VARAO.e34, I, y34)] });
  g.push({ id: 'p09.8', cor: '#b9c0c9', explosao: [0, 0, -0.14], rotulo: noCambio(VARAO.s5, r.yPares[4]),
    formas: [garfo(VARAO.s6, O, r.yPares[5]), garfo(VARAO.s5, O, r.yPares[4])] });

  // Eixo e pedal do câmbio, no lado da corrente.
  const [xS, , zS] = noCambio(EIXO_T);
  g.push({ id: 'p10.10', cor: '#9aa3ad', explosao: [0, lc * 0.1, 0], rotulo: [xS, lc * 0.06, zS],
    formas: [{ tipo: 'cilindro', centro: [xS, lc * 0.0425, zS], eixo: Y, raio: 0.007, comprimento: 0.145 }] });
  const ponta1: V3 = [xS, lc * 0.12, zS], ponta2: V3 = [xS + 0.07, lc * 0.128, zS - 0.015];
  g.push({ id: 'p10.1', cor: '#c9a227', explosao: [0.06, lc * 0.12, -0.03], rotulo: ponta2,
    formas: [{ tipo: 'tubo', pontos: [ponta1, ponta2], raio: 0.005 }, cx(soma(ponta2, [0.005, 0, 0]), [0.03, 0.02, 0.012])] });

  // Protetor da corrente: placa sobre o ramo de cima, por fora.
  const u = unit(sub(A, O)), L = norma(sub(A, O));
  const perp: V3 = [-u[2], 0, u[0]];                  // para cima, perpendicular à corrente
  const mid = soma(esc(soma(O, A), 0.5), esc(perp, 0.045));
  g.push({ id: 'p49.1', cor: '#6b7480', explosao: [0, lc * 0.1, 0.03], rotulo: comY(mid, lc * 0.12),
    formas: [cx(comY(soma(mid, esc(u, 0.045 * Math.sign(-u[0]))), r.yCorrente + lc * 0.02), [L * 0.6, 0.03, 0.004], u)] });
  return g;
}
