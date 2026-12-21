// Lote 18 da F8 (P12, grupo C, motor): cabeçote e comando em L1, com as cotas do manual de serviço quando ele as traz
// (válvulas, molas, ressalto, eixo dos balancins, anéis) e suposição declarada no resto (posições e folgas de layout).
// Nada aqui entra em conta; as cotas e de onde vêm estão em COTAS_LOTE18.
import { valor, type Subst } from '../parametros';
import { comY, esc, soma, type Forma, type Geometria, type V3 } from './freio-d';
import { bielaEm, refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
const MS = 'manual de serviço (manuais/bajaj_pulsar_200_nsServiceManual.pdf, Engine Top End, especificações 5-6 e 5-7)';

export const COTAS_LOTE18: Record<string, string> = {
  'p04.2': `2 válvulas de admissão: haste Ø 4,475 a 4,490 mm e sede Ø 23,4 a 23,6 mm (${MS}). Cabeça Ø 25 mm (sede + 1,5), comprimento total 82 mm e posição no cabeçote são suposição; admissão atrás (a janela da injeção está na face de trás)`,
  'p04.3': `2 válvulas de escape: haste Ø 4,455 a 4,470 mm e sede Ø 23,4 a 23,6 mm (${MS}). Cabeça Ø 25 mm, comprimento total 82 mm e posição são suposição; escape à frente`,
  'p04.10': `4 molas de válvula (uma por válvula, quantidade da prancha 4): comprimento livre 38,9 mm (${MS}). Diâmetro médio 17 mm e fio de 2 mm são suposição`,
  'p04.4': `balancim duplo da admissão: eixo Ø 10 mm (diâmetro do eixo 9,974 a 9,987 mm, furo 10,000 a 10,012 mm, ${MS}); o corpo do balancim (34 × 58 × 12 mm) é suposição de layout`,
  'p04.5': `balancim duplo do escape: mesmo eixo Ø 10 mm do manual; corpo 34 × 58 × 12 mm é suposição de layout`,
  'p05.1': `eixo de comando (um só, os balancins são duplos): altura do ressalto 30,34 mm na admissão e 30,29 mm no escape (${MS}); aqui 30,3 mm nos dois. Ø do eixo 18 mm, comprimento 120 mm, círculo-base e largura dos ressaltos são suposição; 2 ressaltos (1 por balancim)`,
  'p05.6': 'roda dentada do comando: 36 dentes (2 × os 18 do virabrequim, razão 2:1 do quatro tempos) e passo de 8 mm de corrente silenciosa são suposição (nenhuma fonte traz o número de dentes nem o passo); raio primitivo = passo / (2·sen(π/z)) = 45,9 mm; lado esquerdo (suposição)',
  'p07.8': 'roda dentada do virabrequim: 18 dentes (metade dos 36 do comando) e passo de 8 mm são suposição; raio primitivo 23,0 mm; lado esquerdo (suposição)',
  'p05.8': 'corrente do comando: laço fechado tangente às duas rodas dentadas (fecho convexo), elo de 2,5 mm de raio; comprimento e número de elos não publicados',
  'p05.9': 'tensor da corrente: 12 × 14 × 90 mm no lado frouxo (atrás), suposição de layout; o manual manda ajustar a tensão por um parafuso, sem cotas',
  'p06.2': `kit de anéis: compressão e segundo anel com espessura de 0,97 a 0,99 mm (${MS}); anel de óleo de 2,5 mm e profundidade radial de 3,5 mm são suposição; Ø externo 72 mm (fato motor.diametro); folgas de ponta de 0,015 a 0,05 mm (anéis 1 e 2, valores do manual) não aparecem no desenho`,
  'p03.6': 'junta do cabeçote: placa de 90 × 110 × 1,5 mm entre o cilindro e o cabeçote: suposição (a de verdade é uma folha de aço com os furos do cilindro e dos prisioneiros)',
  'p01.1': 'tampa do cabeçote: caixa de 135 × 185 × 30 mm sobre o comando: suposição de layout (a caixa do cabeçote da moto L1 tem 150 × 200 mm)',
  'p01.2': 'junta da tampa do cabeçote (borracha): moldura de 135 × 185 mm com 3 mm de altura: suposição de layout',
};

/** Fecho convexo (cadeia monótona) de pontos 2D. */
function fecho(p: [number, number][]): [number, number][] {
  const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cz = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meio = (pts: [number, number][]) => { const h: [number, number][] = []; for (const x of pts) { while (h.length >= 2 && cz(h[h.length - 2], h[h.length - 1], x) <= 0) h.pop(); h.push(x); } h.pop(); return h; };
  return [...meio(q), ...meio([...q].reverse())];
}

export function geometriaLote18(s: Subst = {}): Geometria[] {
  const r = refTrem(s);
  const K = r.virabrequim, e = r.cilindro;
  const f: V3 = [e[2], 0, -e[0]];                    // perpendicular ao cilindro, para a frente
  const D = valor('motor.diametro', s);
  const deck = r.manivela + r.biela;                  // ao longo de e, a partir do virabrequim: plano do topo do cilindro (PMS)
  const P = (t: number, fy = 0, y = 0): V3 => comY(soma(soma(K, esc(e, deck + t)), esc(f, fy)), y);
  const cil = (c: V3, eixo: V3, raio: number, comp: number): Forma => ({ tipo: 'cilindro', centro: c, eixo, raio, comprimento: comp });
  const caixa = (c: V3, dims: V3): Forma => ({ tipo: 'caixa', centro: c, ex: f, dims });   // local x = f, y = y da moto, z = ao longo de e
  const g: Geometria[] = [];
  const YV = [0.022, -0.022], FA = -0.017, FE = 0.017;     // admissão atrás, escape à frente
  const tSede = 0.038, Lv = 0.082;
  const valvula = (fy: number): Forma[] => YV.flatMap((y): Forma[] => [
    cil(P(tSede + 0.001, fy, y), e, 0.0125, 0.002),
    cil(P(tSede + Lv / 2, fy, y), e, 0.00224, Lv),
  ]);
  g.push({ id: 'p04.2', cor: '#b9c0c9', explosao: esc(e, 0.05), rotulo: P(tSede + Lv, FA, 0), formas: valvula(FA) });
  g.push({ id: 'p04.3', cor: '#9c8f7a', explosao: esc(e, 0.05), rotulo: P(tSede + Lv, FE, 0), formas: valvula(FE) });

  // Molas: hélice de 38,9 mm, 7 espiras, em volta de cada haste.
  const mola = (fy: number, y: number): Forma => {
    const pts: V3[] = [];
    const n = 7 * 12;
    for (let i = 0; i <= n; i++) {
      const a = (i / 12) * 2 * Math.PI, t = 0.063 + (0.0389 * i) / n;
      pts.push(soma(P(t, fy, y), soma(esc(f, 0.0085 * Math.cos(a)), esc(Y, 0.0085 * Math.sin(a)))));
    }
    return { tipo: 'tubo', pontos: pts, raio: 0.001 };
  };
  g.push({ id: 'p04.10', cor: '#3b6fb6', explosao: esc(e, 0.13), rotulo: P(0.105, 0, 0),
    formas: [FA, FE].flatMap((fy) => YV.map((y) => mola(fy, y))) });

  // Balancins: eixo Ø 10 mm ao longo de y e corpo sobre as duas hastes.
  const balancim = (id: string, fy: number, cor: string): Geometria => ({
    id, cor, explosao: esc(e, 0.2), rotulo: P(0.12, fy * 2, 0),
    formas: [cil(P(0.116, fy * 2), Y, 0.005, 0.07), caixa(P(0.121, fy * 0.5), [0.034, 0.058, 0.012])] });
  g.push(balancim('p04.4', FA, '#8c6bb1'));
  g.push(balancim('p04.5', FE, '#a9885b'));

  // Eixo de comando e a roda dentada, no lado esquerdo.
  const tCam = 0.128, rCirc = 0.009, ylado = 0.067;
  const lobo = (y: number): Forma => caixa(P(tCam - (0.01515 + rCirc) / 2 + 0.0015, 0, y), [0.016, 0.008, 0.01515 + rCirc]);
  const dentesC = 36, passo = 0.008, dentesV = 18;
  const rC = passo / (2 * Math.sin(Math.PI / dentesC)), rV = passo / (2 * Math.sin(Math.PI / dentesV));
  g.push({ id: 'p05.1', cor: '#c0a060', explosao: esc(e, 0.24), rotulo: P(tCam, 0, 0.06),
    formas: [cil(P(tCam), Y, 0.009, 0.12), lobo(0.022), lobo(-0.022)] });
  const centroC = P(tCam, 0, ylado), centroV = comY(K, ylado);
  g.push({ id: 'p05.6', cor: '#7fa36b', explosao: [0, 0.12, 0], rotulo: centroC,
    formas: [{ tipo: 'engrenagem', centro: centroC, eixo: Y, raio: rC, dentes: dentesC, largura: 0.006, furo: 0.011 }] });
  g.push({ id: 'p07.8', cor: '#7fa36b', explosao: [0, 0.12, 0], rotulo: centroV,
    formas: [{ tipo: 'engrenagem', centro: centroV, eixo: Y, raio: rV, dentes: dentesV, largura: 0.006, furo: 0.006 }] });
  // Corrente: fecho convexo de pontos nas duas circunferências, no plano xz.
  const pts: [number, number][] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * 2 * Math.PI;
    pts.push([centroV[0] + rV * Math.cos(a), centroV[2] + rV * Math.sin(a)], [centroC[0] + rC * Math.cos(a), centroC[2] + rC * Math.sin(a)]);
  }
  g.push({ id: 'p05.8', cor: '#555c66', explosao: [0, 0.07, 0], rotulo: P(0.06, 0, ylado),
    formas: [{ tipo: 'tubo', pontos: fecho(pts).map(([x, z]) => [x, ylado, z] as V3), raio: 0.0025, fechado: true }] });
  g.push({ id: 'p05.9', cor: '#d0d4da', explosao: [0, 0.07, 0], rotulo: P(0.06, -0.04, ylado),
    formas: [caixa(P(0.064, -(rV + rC) / 2 - 0.006, ylado), [0.012, 0.014, 0.09])] });

  // Anéis no pistão (o pistão L1 tem Ø 72 mm e 45 mm de altura, centrado 12 mm acima do pino).
  const { pino } = bielaEm(r, 0);
  const topoPistao = soma(pino, esc(e, 0.012 + 0.0225));
  const anel = (d: number, esp: number, prof: number): Forma => ({ tipo: 'anel', centro: soma(topoPistao, esc(e, -d)), eixo: e, raioExt: D / 2 + 0.0004, raioInt: D / 2 - prof, espessura: esp });
  g.push({ id: 'p06.2', cor: '#2f343b', explosao: esc(e, 0.26), rotulo: soma(topoPistao, esc(e, -0.01)),
    formas: [anel(0.0045, 0.00098, 0.0035), anel(0.0095, 0.00098, 0.0035), anel(0.0165, 0.0025, 0.0035)] });

  // Junta do cabeçote e tampa.
  g.push({ id: 'p03.6', cor: '#d9d3c2', explosao: esc(e, 0.1), rotulo: P(0.0345, 0, 0), formas: [caixa(P(0.0345), [0.09, 0.11, 0.0015])] });
  g.push({ id: 'p01.2', cor: '#2f343b', explosao: esc(e, 0.3), rotulo: P(0.133, 0, 0.09), formas: [caixa(P(0.1335), [0.135, 0.185, 0.003])] });
  g.push({ id: 'p01.1', cor: '#8a919b', explosao: esc(e, 0.36), rotulo: P(0.15, 0, 0.1), formas: [caixa(P(0.1495), [0.135, 0.185, 0.03])] });
  return g;
}
