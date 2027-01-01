// Lote 18 da F8 (P12, grupo C, motor): cabeçote e comando em L1, com as cotas do manual de serviço quando ele as traz
// (válvulas, molas, ressalto, eixo dos balancins, anéis) e suposição declarada no resto (posições e folgas de layout).
// Nada aqui entra em conta; as cotas e de onde vêm estão em COTAS_LOTE18.
import { valor, type Subst } from '../parametros';
import { comY, esc, soma, type Forma, type Geometria, type V3 } from './freio-d';
import { bielaEm, refTrem } from './trem-forca';
import { EIXO_T } from './tensor-vivo';

const Y: V3 = [0, 1, 0];
const MS = 'manual de serviço (manuais/bajaj_pulsar_200_nsServiceManual.pdf, Engine Top End, especificações 5-6 e 5-7)';

export const COTAS_LOTE18: Record<string, string> = {
  'p04.2': `2 válvulas de admissão: haste Ø 4,475 a 4,490 mm e sede Ø 23,4 a 23,6 mm (${MS}; fatos motor.valvula_admissao_haste e motor.valvula_sede_diametro). Cabeça Ø 25 mm (sede + 1,5), comprimento total 82 mm e posição no cabeçote são suposição; admissão atrás (a janela da injeção está na face de trás)`,
  'p04.3': `2 válvulas de escape: haste Ø 4,455 a 4,470 mm e sede Ø 23,4 a 23,6 mm (${MS}; fatos motor.valvula_escape_haste e motor.valvula_sede_diametro). Cabeça Ø 25 mm, comprimento total 82 mm e posição são suposição; escape à frente`,
  'p04.10': `4 molas de válvula (uma por válvula, quantidade da prancha 4): comprimento livre 38,9 mm (${MS}; fato motor.valvula_mola_comprimento_livre). Diâmetro médio 17 mm e fio de 2 mm são suposição`,
  'p04.4': `balancim duplo da admissão: eixo Ø 10 mm (diâmetro do eixo 9,974 a 9,987 mm, furo 10,000 a 10,012 mm, ${MS}; fato motor.balancim_eixo_diametro); o corpo do balancim (34 × 58 × 12 mm) é suposição de layout`,
  'p04.5': `balancim duplo do escape: mesmo eixo Ø 10 mm do manual; corpo 34 × 58 × 12 mm é suposição de layout`,
  'p05.1': `eixo de comando (um só, os balancins são duplos): altura do ressalto 30,34 mm na admissão e 30,29 mm no escape (${MS}); fatos motor.comando_ressalto_admissao e _escape (altura total do calcanhar ao nariz, aqui atravessando o eixo). Ø do eixo 18 mm, comprimento 85 mm (o da vista por dentro), círculo-base de Ø 21,4 mm, lugar e largura dos ressaltos são suposição; 2 ressaltos (1 por balancim)`,
  'p05.6': 'roda dentada do comando: 34 dentes contados um a um na prancha 4 do catálogo da UG2 (a foto da p. 5-17 do manual de serviço confere, 33 a 34); passo de 6,35 mm da corrente silenciosa é suposição (não publicado); raio primitivo = passo / (2·sen(π/z)) = 34,4 mm; lado direito: o manual (p. 5-17) manda tirar a tampa da embreagem para soltar a corrente',
  'p07.8': 'roda dentada do virabrequim: 17 dentes (metade dos 34 do comando, razão 2:1 do quatro tempos); passo de 6,35 mm é suposição; raio primitivo 17,3 mm; lado direito (manual de serviço, p. 5-17)',
  'p05.8': 'corrente do comando: laço fechado tangente às duas rodas dentadas (fecho convexo), elo de 2,5 mm de raio; comprimento e número de elos não publicados',
  'p05.9': 'tensor da corrente: flange de 53 × 36 mm com furos a 40 mm, corpo de Ø 25 mm, haste de Ø 10 mm e ponta de Ø 14 mm, lidos nas fotos do JC101034 com a escala do furo do parafuso M6 (6,6 mm, por norma); espessuras e lugar no motor são suposição. A haste está recolhida, como vem na caixa; no motor ela avança até a guia',
  'p05.10': 'anel O do tensor: 10,15 mm por dentro e 1,5 mm de grossura (descrição da peça no catálogo da UG2, prancha 4, item 10); lugar no tensor lido na foto',
  'p05.12': 'junta do tensor: o contorno do flange do tensor, com 0,4 mm de espessura (suposição) e furos de Ø 6,6 mm',
  'p05.2': 'rolamento 6202: 15 × 35 × 11 mm (código 6202 e catálogo da UG2, prancha 4, item 15); esferas não desenhadas aqui',
  'p05.3': 'rolamento 12 × 28 × 8 mm (descrição nos dois catálogos); esferas não desenhadas aqui',
  'p05.4': 'anel elástico interno para furo de 35 mm (o do rolamento maior); espessura de 1,3 mm e abertura são suposição',
  'p05.5': 'espaçador: Ø 22 mm por fora, 15,2 mm por dentro e 12 mm de comprimento: suposição, com o furo pelo eixo de 15 mm',
  'p05.7': 'parafuso flangeado M8 × 1 do comando (rosca pela descrição da UG2, prancha 4, item 7); cabeça de Ø 28 mm e comprimento de 25 mm são suposição',
  'p05.11': 'dois parafusos M6 × 20 (código e descrição do catálogo), no lugar em que prendem o tensor; altura da cabeça e flange são suposição',
  'p05.14': 'parafuso do pivô da guia móvel: Ø 6,9 mm no corpo, 13,2 mm na cabeça, que é baixa (P135), e 19,5 mm no total: suposição, pela proporção da figura',
  'p05.15': 'guia fixa e guia móvel: linha e largura de 11 mm da vista por dentro, pela proporção da foto da p. 5-18 e da prancha 4 da UG2, sem escala',
  'p06.2': `kit de anéis: compressão e segundo anel com espessura de 0,97 a 0,99 mm (${MS}; fato motor.anel_espessura); anel de óleo de 2,5 mm e profundidade radial de 3,5 mm são suposição; Ø externo 72 mm (fato motor.diametro); folgas de ponta de 0,015 a 0,05 mm (anéis 1 e 2, valores do manual) não aparecem no desenho`,
  'p03.6': 'junta do cabeçote: placa de 90 × 110 × 1,5 mm entre o cilindro e o cabeçote: suposição (a de verdade é uma folha de aço com os furos do cilindro e dos prisioneiros)',
  'p01.1': 'tampa do cabeçote: caixa de 135 × 185 × 30 mm sobre o comando: suposição de layout (a caixa do cabeçote da moto L1 tem 150 × 200 mm)',
  'p01.2': 'junta da tampa do cabeçote (borracha): moldura de 132 × 116 mm, no pé da tampa da página das válvulas, com 6 mm de largura e 3 mm de altura: suposição de layout',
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
  const rCabeca = valor('motor.valvula_sede_diametro', s) / 2 + 0.00075;      // cabeça = sede + 1,5 mm (suposição)
  const valvula = (fy: number, haste: number): Forma[] => YV.flatMap((y): Forma[] => [
    cil(P(tSede + 0.001, fy, y), e, rCabeca, 0.002),
    cil(P(tSede + Lv / 2, fy, y), e, haste / 2, Lv),
  ]);
  g.push({ id: 'p04.2', cor: '#b9c0c9', explosao: esc(e, 0.05), rotulo: P(tSede + Lv, FA, 0), formas: valvula(FA, valor('motor.valvula_admissao_haste', s)) });
  g.push({ id: 'p04.3', cor: '#9c8f7a', explosao: esc(e, 0.05), rotulo: P(tSede + Lv, FE, 0), formas: valvula(FE, valor('motor.valvula_escape_haste', s)) });

  // Molas: hélice de 38,9 mm, 7 espiras, em volta de cada haste.
  const mola = (fy: number, y: number): Forma => {
    const pts: V3[] = [];
    const n = 7 * 12;
    const Lm = valor('motor.valvula_mola_comprimento_livre', s);
    for (let i = 0; i <= n; i++) {
      const a = (i / 12) * 2 * Math.PI, t = 0.063 + (Lm * i) / n;
      pts.push(soma(P(t, fy, y), soma(esc(f, 0.0085 * Math.cos(a)), esc(Y, 0.0085 * Math.sin(a)))));
    }
    return { tipo: 'tubo', pontos: pts, raio: 0.001 };
  };
  g.push({ id: 'p04.10', cor: '#3b6fb6', explosao: esc(e, 0.13), rotulo: P(0.105, 0, 0),
    formas: [FA, FE].flatMap((fy) => YV.map((y) => mola(fy, y))) });

  // Balancins: eixo Ø 10 mm ao longo de y e corpo sobre as duas hastes.
  const balancim = (id: string, fy: number, cor: string): Geometria => ({
    id, cor, explosao: esc(e, 0.2), rotulo: P(0.12, fy * 2, 0),
    formas: [cil(P(0.116, fy * 2), Y, valor('motor.balancim_eixo_diametro', s) / 2, 0.07), caixa(P(0.121, fy * 0.5), [0.034, 0.058, 0.012])] });
  g.push(balancim('p04.4', FA, '#8c6bb1'));
  g.push(balancim('p04.5', FE, '#a9885b'));

  // Eixo de comando e a roda dentada, no lado direito (o da tampa da embreagem, manual p. 5-17).
  const tCam = 0.128, rCirc = 0.0107, ylado = -EIXO_T[2] / 1000;          // círculo-base Ø 21,4 mm: suposição (o manual dá só a altura total do ressalto)
  // Ressalto: círculo-base e nariz; altura total (calcanhar ao nariz) = fato comando_ressalto_*, atravessando o eixo.
  const lobo = (y: number, alt: number): Forma[] => [
    cil(P(tCam, 0, y), Y, rCirc, 0.008),
    caixa(P(tCam - (alt - rCirc) / 2, 0, y), [0.016, 0.008, alt - rCirc]),
  ];
  const dentesC = 34, passo = 0.00635, dentesV = 17;
  const rC = passo / (2 * Math.sin(Math.PI / dentesC)), rV = passo / (2 * Math.sin(Math.PI / dentesV));
  g.push({ id: 'p05.1', cor: '#c0a060', explosao: esc(e, 0.24), rotulo: P(tCam, 0, 0.06),
    formas: [cil(P(tCam, 0, -0.0129), Y, 0.009, 0.0854), ...lobo(0.008, valor('motor.comando_ressalto_admissao', s)), ...lobo(-0.008, valor('motor.comando_ressalto_escape', s))] });
  const centroC = P(tCam, 0, ylado), centroV = comY(K, ylado);
  g.push({ id: 'p05.6', cor: '#7fa36b', explosao: [0, -r.ladoCorrente * 0.12, 0], rotulo: centroC,
    formas: [{ tipo: 'engrenagem', centro: centroC, eixo: Y, raio: rC, dentes: dentesC, largura: 0.006, furo: 0.011 }] });
  g.push({ id: 'p07.8', cor: '#7fa36b', explosao: [0, -r.ladoCorrente * 0.12, 0], rotulo: centroV,
    formas: [{ tipo: 'engrenagem', centro: centroV, eixo: Y, raio: rV, dentes: dentesV, largura: 0.006, furo: 0.006 }] });
  // Corrente: fecho convexo de pontos nas duas circunferências, no plano xz.
  const pts: [number, number][] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * 2 * Math.PI;
    pts.push([centroV[0] + rV * Math.cos(a), centroV[2] + rV * Math.sin(a)], [centroC[0] + rC * Math.cos(a), centroC[2] + rC * Math.sin(a)]);
  }
  g.push({ id: 'p05.8', cor: '#555c66', explosao: [0, -r.ladoCorrente * 0.07, 0], rotulo: P(0.06, 0, ylado),
    formas: [{ tipo: 'tubo', pontos: fecho(pts).map(([x, z]) => [x, ylado, z] as V3), raio: 0.0025, fechado: true }] });
  // Tensor, anel O e junta: no lugar da vista por dentro (./tensor-vivo.ts), cujo X é para a frente, Y para cima do cilindro e Z para a direita, em mm.
  const M = (x: number, y = 0): V3 => comY(soma(soma(K, esc(e, 0.223 + (EIXO_T[1] + y) / 1000)), esc(f, x / 1000)), -EIXO_T[2] / 1000);
  const deX = (x0: number, x1: number, raio: number, y = 0): Forma => cil(M((x0 + x1) / 2, y), f, raio / 1000, (x1 - x0) / 1000);
  const chapa = (x0: number, x1: number, y: number, ext: number, int: number): Forma => ({ tipo: 'anel', centro: M((x0 + x1) / 2, y), eixo: f, raioExt: ext / 1000, raioInt: int / 1000, espessura: (x1 - x0) / 1000 });
  const FT = 20.1, tras = esc(f, -0.09);
  g.push({ id: 'p05.9', cor: '#7a838f', explosao: tras, rotulo: M(-98),
    formas: [chapa(-103.2, -92.7, 0, 17.8, 5), chapa(-103.2, -92.7, FT, 6.3, 3.3), chapa(-103.2, -92.7, -FT, 6.3, 3.3), deX(-92.7, -75.4, 12.5), deX(-75.4, -52, 5.1), deX(-55.2, -45.7, 7.2)] });
  g.push({ id: 'p05.10', cor: '#2f343b', explosao: esc(f, -0.13), rotulo: M(-103), formas: [{ tipo: 'toro', centro: M(-103.05), eixo: f, raio: (0.01015 + 0.0015) / 2, secao: 0.00075 }] });
  g.push({ id: 'p05.12', cor: '#7a4630', explosao: esc(f, -0.05), rotulo: M(-92.5, FT), formas: [chapa(-92.7, -92.3, 0, 17.8, 13.2), chapa(-92.7, -92.3, FT, 6.3, 3.3), chapa(-92.7, -92.3, -FT, 6.3, 3.3)] });

  // O que gira com o comando ou o prende, e as guias da corrente. No comando, `z` é a distância do meio do cabeçote para a direita, em mm.
  const noComando = (z0: number, z1: number): [V3, number] => [P(tCam, 0, -(z0 + z1) / 2000), (z1 - z0) / 1000];
  const arruela = (z0: number, z1: number, ext: number, int: number): Forma => { const [centro, espessura] = noComando(z0, z1); return { tipo: 'anel', centro, eixo: Y, raioExt: ext / 1000, raioInt: int / 1000, espessura }; };
  const pinoC = (z0: number, z1: number, raio: number): Forma => { const [c, comp] = noComando(z0, z1); return cil(c, Y, raio / 1000, comp); };
  const lateral = (mm: number): V3 => [0, (-mm * r.ladoCorrente) / 1000, 0];
  g.push({ id: 'p05.2', cor: '#b4bac3', explosao: lateral(60), rotulo: P(tCam, 0, -0.0315), formas: [arruela(26.05, 37, 17.5, 7.5)] });
  g.push({ id: 'p05.3', cor: '#b4bac3', explosao: lateral(-60), rotulo: P(tCam, 0, 0.026), formas: [arruela(-29.9, -21.95, 14, 6)] });
  g.push({ id: 'p05.4', cor: '#565d69', explosao: lateral(75), rotulo: P(tCam, 0, -0.038), formas: [arruela(37.4, 38.7, 18.3, 15.2)] });
  g.push({ id: 'p05.5', cor: '#b4bac3', explosao: lateral(90), rotulo: P(tCam, 0, -0.045), formas: [arruela(38.9, 50.9, 11, 7.6)] });
  g.push({ id: 'p05.7', cor: '#565d69', explosao: lateral(150), rotulo: P(tCam, 0, -0.063), formas: [pinoC(38, 55.95, 3.3), pinoC(55.95, 58.15, 14), pinoC(58.15, 63, 6.6)] });
  g.push({ id: 'p05.11', semEnvelope: true, cor: '#565d69', explosao: esc(f, -0.15), rotulo: M(-106, FT), formas: [FT, -FT].flatMap((y) => [deX(-102.3, -82.2, 2.95, y), deX(-107.3, -102.3, 5.4, y)]) });
  const noMotor = (x: number, y: number, z: number): V3 => comY(soma(soma(K, esc(e, 0.223 + y / 1000)), esc(f, x / 1000)), -z / 1000);
  const pivo = (z0: number, z1: number, raio: number): Forma => cil(noMotor(-47.4, -200.6, (z0 + z1) / 2), Y, raio / 1000, (z1 - z0) / 1000);
  g.push({ id: 'p05.14', cor: '#565d69', explosao: lateral(60), rotulo: noMotor(-47.4, -200.6, 64), formas: [pivo(38, 56, 3.45), pivo(56, 57.5, 6.6)] });
  const trilho = (p: [number, number][]): Forma => ({ tipo: 'tubo', pontos: p.map(([x, y]) => noMotor(x, y, 54)), raio: 0.0055 });
  g.push({ id: 'p05.15', cor: '#8a8069', explosao: lateral(40), rotulo: noMotor(-31, -120, 54),
    formas: [trilho([[-47.4, -206], [-37.5, -175.3], [-33.8, -154], [-31.3, -132.7], [-31, -111.4], [-30.5, -90.1], [-29.6, -58.5]]), trilho([[27.5, -189.5], [35.3, -159.6], [38.6, -128], [38.6, -97], [38.6, -76], [37.7, -45.2]])] });

  // Anéis no pistão (o pistão L1 tem Ø 72 mm e 45 mm de altura, centrado 12 mm acima do pino).
  const { pino } = bielaEm(r, 0);
  const topoPistao = soma(pino, esc(e, 0.012 + 0.0225));
  const eAnel = valor('motor.anel_espessura', s);
  const anel = (d: number, esp: number, prof: number): Forma => ({ tipo: 'anel', centro: soma(topoPistao, esc(e, -d)), eixo: e, raioExt: D / 2 + 0.0004, raioInt: D / 2 - prof, espessura: esp });
  g.push({ id: 'p06.2', cor: '#2f343b', explosao: esc(e, 0.26), rotulo: soma(topoPistao, esc(e, -0.01)),
    formas: [anel(0.0045, eAnel, 0.0035), anel(0.0095, eAnel, 0.0035), anel(0.0165, 0.0025, 0.0035)] });

  // Junta do cabeçote e tampa. As juntas ficam onde a página das válvulas põe o pé do cabeçote e o da tampa: 148,5 e 223 mm acima do virabrequim, no eixo do cilindro.
  const PE_CABECOTE = 0.1485 - deck, PE_TAMPA = 0.2225 - deck;
  g.push({ id: 'p03.6', cor: '#d9d3c2', explosao: esc(e, 0.1), rotulo: P(PE_CABECOTE, 0, 0), formas: [caixa(P(PE_CABECOTE), [0.09, 0.11, 0.0015])] });
  g.push({ id: 'p01.2', cor: '#2f343b', explosao: esc(e, 0.3), rotulo: P(PE_TAMPA, 0, 0.044), formas: [-0.063, 0.063].map((x) => caixa(P(PE_TAMPA, x, -0.014), [0.006, 0.116, 0.003])).concat([-0.069, 0.041].map((y) => caixa(P(PE_TAMPA, 0, y), [0.12, 0.006, 0.003]))) });
  g.push({ id: 'p01.1', cor: '#8a919b', explosao: esc(e, 0.36), rotulo: P(0.15, 0, 0.1), formas: [caixa(P(0.1495), [0.135, 0.185, 0.03])] });
  return g;
}
