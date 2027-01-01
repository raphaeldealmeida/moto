// Lote 17 da F8 (P12, grupo B): peças de especificação padronizada, em L1.
// Rolamentos de esferas (designação ISO lida nos catálogos da Bajaj) e velas (rosca do manual de serviço).
// Nada aqui entra em conta; as cotas e de onde vêm estão em COTAS_LOTE17.
import { valor, type Subst } from '../parametros';
import { comY, esc, soma, type Forma, type Geometria, type V3 } from './freio-d';
import { referencias } from './freio-d';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];

/** Rolamentos de esferas de série ISO: furo × diâmetro externo × largura, em mm. */
export const ROLAMENTOS: Record<string, [number, number, number]> = { '6202': [15, 35, 11], '6302': [15, 42, 13], '6005': [25, 47, 12] };

export const COTAS_LOTE17: Record<string, string> = {
  'p33.3': 'dois rolamentos 6202 (15 × 35 × 11 mm, medidas da série ISO 6202), no cubo dianteiro: o catálogo da UG2 (prancha do cubo dianteiro, item 3) diz KPBC6202, quantidade 2, e o eixo é Ø 15 (JL131034); lugar nos alojamentos do cubo lidos nas fotos da JR131040 (45 mm à direita e 33 mm à esquerda do plano médio, fundo suposto); o tubo JG131001 separa os dois',
  'p36.3': 'rolamento do cubo traseiro, lado esquerdo. O catálogo da UG2 (prancha do cubo traseiro) lista um 6202 (15 × 35 × 11) e um 6302 (15 × 42 × 13) no cubo. A ordem do desenho põe o 6202 (item 13) do lado da borracha da coroa e o 6302 (item 16) do lado do disco, e os alojamentos das fotos da JR131246 têm esses diâmetros (cerca de 35 e 42 mm). Fundo do alojamento suposto',
  'p36.4': 'rolamento do cubo traseiro, lado direito: 6302 (15 × 42 × 13 mm, série ISO), ver p36.3. Fundo do alojamento suposto',
  'p24.1': 'vela lateral Champion RG6HCC (P-RG6HCC no manual de serviço), 2 na prancha: sextavado de 16 mm (chave de vela de 16 mm para a lateral, manual de serviço p. 2-46, fato eletrica.vela_chave_lateral); a rosca (12 mm), o alcance (19 mm), o comprimento do isolador, o ponto da ponta e a inclinação são suposição, nenhuma fonte os publica. Uma entra pela esquerda e a outra pela direita, entre os dois ramos da corrente de comando, numa luva (prancha 2 da UG2 (dois furos na face esquerda do cabeçote e a vela comprida com luva à direita), prancha 22 da UG2 e manual de serviço da carburada, p. 16-9, 16-10 e 16-32). O torque (14 N·m) e a folga (0,8 a 0,9 mm) são fatos, mas não desenham nada',
  'p24.2': 'vela central (Triple Spark, 3 velas; JL351218 "Ignition Spark Plug"; Bosch VR5NE no manual da carburada): sextavado de 14 mm (chave de vela de 14 mm para a central, fato eletrica.vela_chave_central); rosca de 10 mm, alcance e isolador são suposição (inferidos das chaves), entra pela esquerda, inclinada, à frente da lateral esquerda, com a ponta no centro da câmara (mesmas fontes da p24.1); a inclinação é suposição',
};

function rolamento(c: V3, desig: string, y: number, extra = 1): Forma[] {
  const [d, D, B] = ROLAMENTOS[desig];
  return [{ tipo: 'anel', centro: comY(c, y), eixo: Y, raioExt: D / 2000, raioInt: d / 2000, espessura: (B / 1000) * extra, furos: 0 }];
}

export function geometriaLote17(s: Subst = {}): Geometria[] {
  const fr = referencias(s);
  const r = refTrem(s);
  const g: Geometria[] = [];
  const A = fr.eixoRoda;
  g.push({ id: 'p33.3', cor: '#c0c4ca', explosao: [0, 0.14, 0], rotulo: comY(A, 0.06),
    formas: [...rolamento(A, '6202', -0.0454), ...rolamento(A, '6202', 0.0335)] });
  const T = r.eixoTraseiro, lc = r.ladoCorrente;
  // Lado esquerdo = y positivo na moto (o freio dianteiro e a elétrica usam ESQUERDA = +1).
  g.push({ id: 'p36.3', cor: '#c0c4ca', explosao: [0, 0.2, 0], rotulo: comY(T, 0.06), formas: rolamento(T, '6202', 0.0605) });
  g.push({ id: 'p36.4', cor: '#c0c4ca', explosao: [0, -0.2, 0], rotulo: comY(T, -0.06), formas: rolamento(T, '6302', -0.0595) });
  void lc;

  // Velas: sextavado igual à chave de vela do manual (16 mm lateral, 14 mm central), rosca e isolador supostos.
  // O lado e a entrada de cada uma são dos desenhos (ver COTAS_LOTE17); o ponto da ponta e a inclinação são suposição, escolhidos para passar entre as válvulas, por baixo do comando e por dentro do túnel da corrente.
  const K = r.virabrequim, e = r.cilindro, f: V3 = [e[2], 0, -e[0]];
  const cam = soma(K, esc(e, 0.223));   // eixo do comando, como em LUGAR_MOTOR; o plano do bloco fica 74 mm abaixo
  const noCabecote = (X: number, Yc: number, dir: number): V3 => comY(soma(cam, soma(esc(f, X), esc(e, Yc))), -dir);   // para a frente, para cima e para a direita
  /** Uma vela: `ponta` na câmara; `tomba` graus do eixo do cilindro para a direita (ou para a esquerda, se negativo); `frente` graus para a frente. */
  const vela = (ponta: V3, tomba: number, frente: number, chave: number, rosca: number): Forma[] => {
    const a = (tomba * Math.PI) / 180, b = (frente * Math.PI) / 180, n = Math.hypot(Math.sin(a), Math.cos(a), Math.tan(b));
    const d = soma(soma(esc(f, Math.tan(b) / n), esc(e, Math.cos(a) / n)), [0, -Math.sin(a) / n, 0]), base = soma(ponta, esc(d, 0.019)), at = (t: number) => soma(base, esc(d, t));
    return [
      { tipo: 'cilindro', centro: at(-0.0095), eixo: d, raio: rosca / 2, comprimento: 0.019 },    // rosca, alcance 19 (suposição)
      { tipo: 'cilindro', centro: at(0.006), eixo: d, raio: chave / 2, comprimento: 0.012 },        // sextavado: Ø da chave
      { tipo: 'cilindro', centro: at(0.0375), eixo: d, raio: 0.0045, comprimento: 0.051 },          // isolador
    ];
  };
  const esq = noCabecote(-0.004, -0.067, -0.028), dir = noCabecote(0, -0.067, 0.027), cen = noCabecote(0, -0.068, 0), lat = valor('eletrica.vela_chave_lateral', s);
  g.push({ id: 'p24.1', cor: '#d8d2c4', explosao: [e[0] * 0.18, 0, e[2] * 0.18], rotulo: soma(esq, [0, 0.06, 0.05]), formas: [...vela(esq, -66, -14, lat, 0.012), ...vela(dir, 58, 0, lat, 0.012)] });
  g.push({ id: 'p24.2', cor: '#d8d2c4', explosao: [e[0] * 0.1, 0.12, e[2] * 0.1], rotulo: soma(cen, [0, 0.06, 0.06]), formas: vela(cen, -50, 15, valor('eletrica.vela_chave_central', s), 0.010) });
  return g;
}
