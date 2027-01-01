// Geometria L1 do freio traseiro (P10.1), gerada a partir dos fatos: pedal, cilindro mestre, reservatório,
// mangueiras pela unidade ABS (2 canais, como na BR), pinça flutuante de 1 pistão, pastilhas, disco e roda fônica.
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Arranjo das peças: figura do Anexo C (Training Notes FI USD ABS, "ABS hose routine SOP"), escala pelo disco de 230 mm,
// e foto do lado direito do manual BR. Pranchas 37 (freio) e 38 (pedal) do catálogo de peças.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { comY, esc, norma, soma, sub, unit, type Forma, type Geometria, type V3 } from './freio-d';
import { naBoca, ponta, SOBE_MANGUEIRA } from './abs-unidade';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];
const Z: V3 = [0, 0, 1];

// Constantes de arranjo (sem fonte; só posicionam o desenho e não entram em conta nenhuma).
const Y_PEDAL = 0.158;        // m do plano do meio: o pedal fica por fora do suporte da pedaleira direita
const Y_MESTRE = 0.133;      // m: o cilindro mestre fica por dentro do pedal, preso no mesmo suporte, e por fora da balança (8 mm a mais desde a P111, que a alargou)
const ANG_PEDAL = -0.21;     // rad: o braço do pedal desce um pouco para a frente (figura do Anexo C)

export interface RefFreioT {
  eixo: V3; lado: number; yDisco: number; raioDisco: number; raioEfetivo: number;
  c: V3; t: V3; centroPinca: V3; espessuraDisco: number; espessuraPastilha: number;
  pivoPedal: V3; sapata: V3; bracoHaste: number; fimBraco: V3; mestre: V3; saidaMestre: V3; reservatorio: V3; abs: V3;
  pivoBalanca: V3; raioFonica: number; yFonica: number;
}

export function refFreioT(s: Subst = {}): RefFreioT {
  const tr = refTrem(s);
  const A = tr.eixoTraseiro;
  const lado = Math.sign(valor('freio.t.lado', s)) || -1;
  const a = valor('freio.t.angulo_pinca', s);
  const c: V3 = [Math.cos(a), 0, Math.sin(a)];               // do eixo para a pinça (quase em cima, um pouco à frente)
  const t: V3 = [-Math.sin(a), 0, Math.cos(a)];              // tangente ao disco na pinça
  const yDisco = lado * valor('freio.t.disco_y', s);
  const raioEfetivo = valor('freio.t.raio_efetivo', s);
  const pivoPedal: V3 = [A[0] + valor('freio.t.pedal_x', s), lado * Y_PEDAL, A[2] + valor('freio.t.pedal_z', s)];
  const Lp = valor('freio.t.pedal_comprimento', s);
  const sapata = soma(pivoPedal, esc([Math.cos(ANG_PEDAL), 0, Math.sin(ANG_PEDAL)], Lp));
  // Braço curto, para trás: com a razão de alavanca do pedal (a mesma da E016), braço = comprimento / razão.
  const bracoHaste = Lp / valor('freio.t.razao_pedal', s);
  const fimBraco: V3 = comY(soma(pivoPedal, [-bracoHaste, 0, 0]), lado * Y_MESTRE);
  // Haste vertical do braço até o fundo do cilindro mestre; corpo do mestre com 70 mm, saída em cima.
  const mestre = soma(fimBraco, [0, 0, valor('freio.t.haste_comprimento', s) + 0.035]);
  return {
    eixo: A, lado, yDisco, raioDisco: valor('freio.t.disco_diametro', s) / 2, raioEfetivo, c, t,
    centroPinca: comY(soma(A, esc(c, raioEfetivo)), yDisco),
    espessuraDisco: valor('freio.t.disco_espessura', s), espessuraPastilha: valor('freio.t.pastilha_espessura', s),
    pivoPedal, sapata, bracoHaste, fimBraco, mestre, saidaMestre: soma(fimBraco, [0.014, 0, 0.1094]),
    reservatorio: [A[0] + valor('freio.t.reservatorio_x', s), lado * Y_MESTRE, A[2] + valor('freio.t.reservatorio_z', s)],
    abs: [valor('abs.x', s), 0, valor('abs.altura', s)],
    pivoBalanca: tr.pivo,
    raioFonica: valor('roda.t.fonica_raio', s), yFonica: yDisco + lado * 0.00705,
  };
}

/** As peças do freio traseiro (o contexto, roda e balança, vem do trem de força; a unidade ABS, do freio dianteiro). */
export function geometriaFreioT(s: Subst = {}): Geometria[] {
  const r = refFreioT(s);
  const { eixo: A, c, t, yDisco: yd, lado } = r;
  const Yl: V3 = [0, lado, 0];
  const ed = r.espessuraDisco, ep = r.espessuraPastilha;
  const rPistao = valor('freio.t.pistao_pinca_diametro', s) / 2;
  const rMestre = valor('freio.t.cilindro_mestre_diametro', s) / 2;
  const naPinca = (radial: number, tang: number, dy: number): V3 => comY(soma(A, soma(esc(c, radial), esc(t, tang))), yd + lado * dy);
  const g: Geometria[] = [];

  // Disco de 230 mm (pista com furos e miolo com os 6 parafusos da prancha 36), preso ao cubo.
  g.push({
    id: 'freio.t.disco', cor: '#a9b1bb', explosao: esc(Yl, 0.12), rotulo: comY(soma(A, [-r.raioDisco - 0.02, 0, -0.03]), yd),
    formas: [
      { tipo: 'anel', centro: comY(A, yd), eixo: Y, raioExt: r.raioDisco, raioInt: r.raioDisco - 0.03, espessura: ed, furos: 18 },
      { tipo: 'anel', centro: comY(A, yd), eixo: Y, raioExt: r.raioDisco - 0.03, raioInt: 0.054, espessura: 0.0037, furos: 6 },
    ],
  });
  // Roda fônica nas três orelhas do cubo, em volta do rolamento (prancha 34 da UG2, itens 20 e 21), e o sensor no furo do suporte da pinça, com o cabo até o ABS.
  g.push({
    id: 'abs.fonica_t', cor: '#5a6270', explosao: esc(Yl, 0.2), rotulo: comY(soma(A, [0.02, 0, -r.raioFonica - 0.02]), r.yFonica),
    formas: [{ tipo: 'anel', centro: comY(A, r.yFonica), eixo: Y, raioExt: r.raioFonica, raioInt: r.raioFonica - 0.018, espessura: 0.002, furos: Math.round(valor('roda.t.fonica_dentes', s)) }],
  });
  const noSuporte = (frente: number, radial: number, dy: number): V3 => comY(soma(r.centroPinca, soma(esc(t, -frente), esc(c, radial))), yd + lado * dy), pSensor = noSuporte(0.025, -0.0536, 0.0191), saida = noSuporte(0.0373, -0.0446, 0.0317);
  const naBalanca = (f: number, dz: number, dy: number): V3 => comY(soma(soma(A, esc(sub(r.pivoBalanca, A), f)), [0, 0, dz]), lado * dy);
  g.push({
    id: 'abs.sensor_t', cor: '#2a2a2a', explosao: soma(esc(Yl, 0.1), [0.04, 0, -0.06]), rotulo: soma(pSensor, [0.03, 0, -0.04]),
    formas: [
      { tipo: 'cilindro', centro: pSensor, eixo: Y, raio: 0.0045, comprimento: 0.02 },
      { tipo: 'tubo', raio: 0.0025, pontos: [saida, naBalanca(0.2, 0.062, 0.1), naBalanca(0.6, 0.06, 0.085), [0.4445, -0.094, 0.4785], [0.488, -0.108, 0.4955], [0.5675, -0.1085, 0.5365], [0.661, -0.0865, 0.5465], [0.782, -0.082, 0.6225], [0.8105, -0.0635, 0.651], [0.814, -0.053, 0.6715], [0.8265, -0.0215, 0.6895], [0.836, 0.0415, 0.6975], [0.8425, 0.0555, 0.701], [0.8625, 0.0745, 0.7105], [0.877, 0.077, 0.7105], ...naBoca(r.abs, -6)] },
    ],
  });

  // Pinça flutuante de 1 pistão: pistão do lado de fora; o corpo atravessa o disco e puxa a pastilha de dentro.
  const rCorpo = r.raioEfetivo + 0.004, rPino = r.raioEfetivo + 0.0178, tPino = 0.0324;      // pino das pastilhas: ponta de trás da pinça
  const orelha = (dy: number, larg: number): Forma => ({ tipo: 'caixa', centro: naPinca(rPino, tPino - 0.003, dy), ex: c, dims: [0.013, larg, 0.019] });
  g.push({
    id: 'freio.t.pinca', cor: '#7b5bc4', explosao: soma(esc(Yl, 0.1), esc(c, 0.08)), rotulo: naPinca(rCorpo + 0.06, 0, 0.03),
    formas: [
      { tipo: 'caixa', centro: naPinca(rCorpo, -0.006, 0.032), ex: c, dims: [0.05, 0.026, 0.058] },    // corpo do pistão, por fora
      orelha(0.0218, 0.0105), orelha(-0.0182, 0.0083),                                                 // orelhas do pino das pastilhas
      { tipo: 'caixa', centro: naPinca(rCorpo + 0.022, 0, 0.012), ex: c, dims: [0.01, 0.065, 0.062] },  // ponte sobre o disco
      { tipo: 'caixa', centro: naPinca(rCorpo, 0, -0.014), ex: c, dims: [0.045, 0.01, 0.06] },          // dedo do lado da roda
      // Suporte da pinça: chapa por fora, do corpo até o eixo, com o batente que segura a reação do torque na balança.
      { tipo: 'caixa', centro: comY(soma(A, esc(c, rCorpo * 0.5)), yd + lado * 0.052), ex: c, dims: [rCorpo + 0.03, 0.008, 0.05] },
    ],
  });
  g.push({
    id: 'freio.t.pistao', cor: '#e8e8e8', explosao: soma(esc(Yl, 0.16), esc(c, 0.07)), rotulo: naPinca(rCorpo - 0.035, 0.03, 0.04),
    formas: [{ tipo: 'cilindro', centro: naPinca(r.raioEfetivo, 0, ed / 2 + ep + 0.009), eixo: Y, raio: rPistao, comprimento: 0.018 }],
  });
  // Altura radial da pastilha: a maior que cabe no disco centrada no raio efetivo.
  const hPastilha = 2 * (r.raioDisco - r.raioEfetivo) - 0.001;
  const yPastilha = ed / 2 + ep / 2;
  const pastilha = (dy: number): Forma => ({ tipo: 'caixa', centro: naPinca(r.raioEfetivo, 0, dy), ex: c, dims: [hPastilha, ep, 0.058] });
  const olhal = (dy: number): Forma => ({ tipo: 'caixa', centro: naPinca(rPino - 0.0025, tPino - 0.0005, dy), ex: c, dims: [0.017, 0.004, 0.011] });   // a chapa sobe até o pino
  g.push({ id: 'freio.t.pastilha_pistao', cor: '#4d4031', explosao: soma(esc(Yl, 0.07), esc(c, 0.12)), rotulo: naPinca(r.raioEfetivo - 0.02, 0.04, yPastilha), formas: [pastilha(yPastilha), olhal(ed / 2 + ep - 0.002)] });
  g.push({ id: 'freio.t.pastilha_fixa', cor: '#4d4031', explosao: soma(esc(Yl, -0.02), esc(c, 0.16)), rotulo: naPinca(r.raioEfetivo - 0.02, 0.04, -yPastilha), formas: [pastilha(-yPastilha), olhal(-ed / 2 - ep + 0.002)] });
  // Pino das pastilhas: atravessa as orelhas da pinça e das duas pastilhas, na ponta de trás, com uma trava de arame em cada ponta (manual de
  // serviço p. 12-14, PDF p. 258: "Snap Pins" e "Pad Pin"). Não tem número nas pranchas. Os itens 14 a 16 da prancha 35 da UG2 (37 da carburada) são
  // outro pino, o do garfo do cilindro mestre: fichas u35.14 e p37.14. Lugar e comprimento iguais aos do desenho detalhado (supostos pela foto).
  g.push({
    id: 'freio.t.pino', cor: '#f0c419', explosao: soma(esc(Yl, 0.22), esc(c, 0.12)), rotulo: naPinca(rPino + 0.01, tPino + 0.01, 0.045),
    formas: [
      { tipo: 'cilindro', centro: naPinca(rPino, tPino, 0.0037), eixo: Y, raio: 0.0025, comprimento: 0.0574 },
      ...[0.0288, -0.0238].map((dy): Forma => ({ tipo: 'toro', centro: naPinca(rPino + 0.002, tPino, dy), eixo: Y, raio: 0.005, secao: 0.0008 })),
    ],
  });
  g.push({
    id: 'freio.t.sangrador', cor: '#f0c419', explosao: soma(esc(Yl, 0.1), esc(c, 0.2)), rotulo: naPinca(rCorpo + 0.06, -0.03, 0.04),
    formas: [{ tipo: 'cilindro', centro: naPinca(rCorpo + 0.032, -0.025, 0.032), eixo: c, raio: 0.004, comprimento: 0.02 }],
  });
  const banjo = naPinca(r.raioEfetivo + 0.017, -0.0375, 0.048);     // ponta do banjo no desenho detalhado (P39)
  g.push({
    id: 'freio.t.banjo', cor: '#d98c1f', explosao: soma(esc(Yl, 0.2), esc(c, 0.05)), rotulo: soma(banjo, [0.03, lado * 0.03, 0.02]),
    formas: [{ tipo: 'cilindro', centro: banjo, eixo: Y, raio: 0.007, comprimento: 0.022 }],
  });

  // Pedal (prancha 38): braço com a sapata na frente, cubo no eixo e braço curto para trás que empurra a haste.
  const P = r.pivoPedal;
  const dPedal = unit(sub(r.sapata, P));
  const Lp = norma(sub(r.sapata, P));
  g.push({
    id: 'freio.t.pedal', cor: '#c9a227', explosao: soma(esc(Yl, 0.12), [0.05, 0, -0.06]), rotulo: soma(r.sapata, [0, 0, 0.05]),
    formas: [
      { tipo: 'caixa', centro: soma(P, esc(dPedal, Lp / 2)), ex: dPedal, dims: [Lp, 0.012, 0.02] },
      { tipo: 'caixa', centro: soma(r.sapata, [0, -lado * 0.022, 0.008]), ex: [1, 0, 0], dims: [0.035, 0.045, 0.012] },
      { tipo: 'cilindro', centro: comY(P, P[1] - lado * 0.008), eixo: Y, raio: 0.014, comprimento: 0.03 },
      { tipo: 'caixa', centro: comY(soma(P, [-r.bracoHaste / 2, 0, 0]), (P[1] + r.fimBraco[1]) / 2), ex: [1, 0, 0], dims: [r.bracoHaste + 0.012, Math.abs(P[1] - r.fimBraco[1]) + 0.01, 0.012] },
    ],
  });
  // Cilindro mestre vertical, com a haste (comprimento ajustado do manual) vindo do braço do pedal.
  const M = r.mestre;
  const hHaste = valor('freio.t.haste_comprimento', s);
  g.push({
    id: 'freio.t.cilindro_mestre', cor: '#2f6fb5', explosao: soma(esc(Yl, 0.1), [0, 0, 0.08]), rotulo: soma(M, [-0.09, 0, -0.03]),
    formas: [
      { tipo: 'cilindro', centro: M, eixo: Z, raio: rMestre + 0.006, comprimento: 0.07 },
      { tipo: 'cilindro', centro: soma(r.fimBraco, [0, 0, hHaste / 2]), eixo: Z, raio: 0.003, comprimento: hHaste },
      { tipo: 'caixa', centro: soma(M, [0.02, 0, 0.012]), ex: [1, 0, 0], dims: [0.03, 0.01, 0.04] },   // aba de fixação no suporte da pedaleira
    ],
  });
  // Reservatório com a mangueira curta até o mestre (prancha 37, itens 5 e 6).
  const R = r.reservatorio;
  g.push({
    id: 'freio.t.reservatorio', cor: '#d8d2c4', explosao: soma(esc(Yl, 0.1), [0, 0, 0.1]), rotulo: soma(R, [0, 0, 0.06]),
    formas: [
      { tipo: 'cilindro', centro: R, eixo: Z, raio: 0.02, comprimento: 0.045 },
      { tipo: 'cilindro', centro: soma(R, [0, 0, 0.026]), eixo: Z, raio: 0.022, comprimento: 0.008 },
      { tipo: 'tubo', raio: 0.006, pontos: [soma(R, [0.0235, 0, -0.0316]), soma(R, [0.046, 0, -0.052]), soma(r.fimBraco, [-0.05, 0, 0.135]), soma(r.fimBraco, [-0.0265, 0, 0.1]), soma(r.fimBraco, [-0.0225, 0, 0.074])] },
    ],
  });

  // Mangueiras pela unidade ABS (Anexo C: mestre T → ABS; ABS → pinça T pela presilha metálica e pelas guias da balança).
  const doPedal = ponta(r.abs, 'mestreT'), aPinca = ponta(r.abs, 'pincaT');
  g.push({
    id: 'freio.t.mangueira_mestre_abs', cor: '#1d1f22', explosao: [0, 0, SOBE_MANGUEIRA / 1000], rotulo: comY(soma(M, [0.15, 0, 0.25]), lado * 0.08),
    formas: [{ tipo: 'tubo', raio: 0.0045, pontos: [r.saidaMestre, [0.475, -0.1305, 0.3935], [0.4815, -0.1125, 0.4185], [0.497, -0.1, 0.4485], [0.5285, -0.0875, 0.495], [0.552, -0.0855, 0.5235], [0.6215, -0.094, 0.592], [0.6765, -0.0965, 0.6215], [0.75, -0.093, 0.6395], [0.8355, -0.086, 0.6735], ...doPedal.caminho.reverse()] }, doPedal.olhal],
  });
  g.push({
    id: 'freio.t.mangueira_abs_pinca', cor: '#1d1f22', explosao: [0, 0, SOBE_MANGUEIRA / 1000], rotulo: naBalanca(0.5, 0.07, 0.11),
    formas: [{
      tipo: 'tubo', raio: 0.0045, pontos: [
        ...aPinca.caminho, [0.734, -0.084, 0.6455], [0.711, -0.0865, 0.6435], [0.6655, -0.0775, 0.6345], [0.626, -0.081, 0.6125], [0.4915, -0.0895, 0.479], [0.4715, -0.0845, 0.462], [0.425, -0.086, 0.4415], [0.338, -0.107, 0.4065], naBalanca(0.4, 0.045, 0.11), soma(banjo, [0.035, lado * 0.02, -0.012]), banjo,
      ],
    }, aPinca.olhal],
  });
  return g;
}

/** Ids das peças por onde o fluido passa, na ordem (para a animação e o isolamento). */
export const CAMINHO_FLUIDO_T = ['freio.t.mangueira_mestre_abs', 'freio.t.mangueira_abs_pinca'];
