// Geometria L1 da elétrica de carga e partida (P10.4), gerada a partir dos fatos: alternador no lado esquerdo do
// virabrequim (rotor de ímãs na ponta do eixo, estator parafusado por dentro da tampa do magneto), os 3 fios do estator,
// o regulador/retificador, a bateria na caixa sob o banco do piloto, o relé de partida com o fusível principal, os cabos
// de carga, de partida e de terra, o motor de partida e, como consumidores da E012, o chicote com a caixa de fusíveis,
// o farol e o painel.
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Lugar da bateria, do regulador, do relé e da caixa de fusíveis: figuras do chicote da nota de treinamento da FI, com a escala do entre-eixos.
// Arranjo: pranchas 17, 23, 24, 56 e 56A do catálogo; diagrama do circuito de carga (Bosch) e figura do roteamento do
// chicote da nota de treinamento da FI ABS USD (bateria, regulador, fusíveis e relé juntos sob o banco do piloto); manual
// de serviço, cap. 16, p. 16-22, e fotos da FI, p. 60 e 89: o estator sai junto com a tampa do magneto.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { fioDoSensor, refArref } from './arrefecimento';
import { comY, esc, prismaEm, referencias, soma, unit, type Forma, type Geometria, type V3 } from './freio-d';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];

// Constantes de arranjo (sem fonte; só posicionam o desenho e não entram em conta nenhuma).
const ESQUERDA = 1;             // magneto e motor de partida: lado esquerdo (manual: "cárter LE", janela do ponto)
const DIREITA = -1;             // relé de partida: lado direito, como na nota de treinamento da FI (p. 33 e 34 impressas)
const Y_BATERIA = -0.022;       // a caixa fica um pouco à direita do meio; os bornes, quase no meio (vista de cima, p. 33 impressa)
const TOMBO_REG = 15;           // graus: o alto do regulador tomba para a frente (mesma nota, p. 31 impressa)
const POLOS_ESTATOR = 18;       // contados na foto da p. 60 do manual da FI
const LUGARES_ROTOR = 24;       // 23 ressaltos iguais e uma falha (manual de serviço da FI, p. 60)
// Aletas do regulador, contadas na foto do PD402006: [altura, largura] em fração do lado; 12 compridas e 3 curtas no meio.
const ALETAS_REG: [number, number][] = [[0.5, 0.34], [0.44, 0.4], [0.37, 0.45], [0.31, 0.46], [0.24, 0.46], [0.17, 0.46], [0.09, 0.22], [0.025, 0.22], [-0.04, 0.22], [-0.11, 0.47], [-0.18, 0.48], [-0.26, 0.48], [-0.33, 0.48], [-0.41, 0.44], [-0.48, 0.38]];
const Y_ESTATOR: [number, number] = [0.107, 0.129];   // do lado de dentro (motor) para fora (tampa)
const Y_ROTOR: [number, number] = [0.097, 0.134];
const Y_TAMPA: [number, number] = [0.11, 0.152];

const volta = (raio: number, n = 40, c: [number, number] = [0, 0]): [number, number][] => Array.from({ length: n }, (_, i) => [c[0] + raio * Math.cos((2 * Math.PI * i) / n), c[1] + raio * Math.sin((2 * Math.PI * i) / n)]);
/** Anel com 23 ressaltos em 24 lugares iguais: falta um. */
function contornoRessaltos(base: number, topo: number): [number, number][] {
  const p: [number, number][] = [], ponto = (r: number, g: number) => p.push([r * Math.cos((g * Math.PI) / 180), r * Math.sin((g * Math.PI) / 180)]);
  for (let k = 0; k < LUGARES_ROTOR; k++) { const g = (360 / LUGARES_ROTOR) * k, r = k ? topo : base; ponto(base, g - 4.2); ponto(r, g - 4); ponto(r, g); ponto(r, g + 4); ponto(base, g + 4.2); }
  return p;
}

export interface RefEletrica {
  virabrequim: V3; raioEstator: number; raioRotor: number; tampa: V3;
  bateria: V3; dimsBateria: V3; /** a frente e o alto da bateria, que é inclinada (a traseira mais alta). */ frenteBat: V3; altoBat: V3; inclinaBat: number;
  regulador: V3; /** para onde saem os fios dele: para a frente e um pouco para baixo. */ fiosReg: V3; tomboReg: number; ladoRegulador: number; rele: V3;
  motorPartida: V3; raioMotor: number; farol: V3; painel: V3; conectorMagneto: V3; caixaFusiveis: V3;
  e: V3; f: V3;
}

// Farol (uma peça só: o bloco alto em V, o corpo do meio e os dois contornos da luz diurna) e painel da UG2, nos lugares da casca (P69: lidos nas
// fotos do site da Bajaj, sem medida; P74: a parte de baixo subiu 15 mm, como na casca). Os fios continuam indo ao ponto de ligação de sempre (r.farol e r.painel).
const luzDiurna = (s: number): V3[] => [[1.255, s * 0.1, 0.894], [1.285, s * 0.08, 0.86], [1.3, s * 0.07, 0.8395], [1.312, s * 0.0462, 0.8067], [1.322, s * 0.0252, 0.7862], [1.324, s * 0.0405, 0.8231], [1.322, s * 0.0438, 0.8518], [1.29, s * 0.07, 0.877]];
const FAROL_UG2: Forma[] = [
  prismaEm([1.24, 0, 0.9], [[1.236, 0.93], [1.246, 0.936], [1.268, 0.9], [1.262, 0.872], [1.238, 0.872]], -0.098, 0.098),
  prismaEm([1.27, 0, 0.86], [[1.238, 0.93], [1.29, 0.915], [1.322, 0.875], [1.332, 0.855], [1.326, 0.8108], [1.322, 0.7928], [1.25, 0.7919], [1.238, 0.86]], -0.043, 0.043),
  ...[1, -1].map((s): Forma => ({ tipo: 'tubo', pontos: luzDiurna(s), raio: 0.004, fechado: true })),
];
const PAINEL_UG2: Forma[] = [{ tipo: 'caixa', centro: [1.123, 0, 0.989], ex: [0.714, 0, 0.7], dims: [0.074, 0.2, 0.026] }];

export function refEletrica(s: Subst = {}): RefEletrica {
  const tr = refTrem(s);
  const fr = referencias(s);
  const K = tr.virabrequim, e = tr.cilindro;
  const f: V3 = [e[2], 0, -e[0]];                         // perpendicular ao cilindro, para a frente
  const dimsBateria: V3 = [valor('eletrica.bateria_comprimento', s), valor('eletrica.bateria_largura', s), valor('eletrica.bateria_altura', s)];
  const bateria: V3 = [valor('eletrica.bateria_x', s), Y_BATERIA, valor('eletrica.bateria_z', s)], inc = valor('eletrica.bateria_inclinacao', s), tb = (TOMBO_REG * Math.PI) / 180;
  const frenteBat: V3 = [Math.cos(inc), 0, -Math.sin(inc)], altoBat: V3 = [Math.sin(inc), 0, Math.cos(inc)], fiosReg: V3 = [Math.cos(tb), 0, -Math.sin(tb)];
  const ladoRegulador = valor('eletrica.regulador_lado', s);
  // Lugares lidos nas figuras do chicote da nota de treinamento da FI (p. 28, 29, 31, 33 e 34 impressas), com a mesma escala da bateria. O regulador
  // fica do lado esquerdo, por fora do quadro, à frente da bateria, com as aletas para fora; o relé, do lado direito, na mesma altura.
  const regulador: V3 = [0.5, ESQUERDA * 0.1185, 0.66], rele: V3 = [0.466, DIREITA * 0.118, 0.668];      // 6 mm mais para fora do que o lido, dentro do erro da figura: a caixa de ar recuou com o motor (P116)
  const raioMotor = valor('eletrica.motor_partida_diametro', s) / 2;
  // Motor de partida: em cima da carcaça, atrás do cilindro, eixo paralelo ao virabrequim (prancha 23: engrena na
  // embreagem de partida do rotor pelas engrenagens intermediárias).
  const motorPartida = comY(soma(soma(K, esc(e, 0.1)), esc(f, -0.085)), ESQUERDA * 0.05);
  // Farol à frente do garfo, abaixo do topo; painel em cima dele, virado para o piloto (manual BR p. 9).
  const farol = soma(soma(fr.topoGarfo, esc(fr.atras, -0.12)), esc(fr.u, -0.1));
  const painel = soma(soma(fr.topoGarfo, esc(fr.atras, -0.05)), esc(fr.u, 0.05));
  return {
    virabrequim: K, raioEstator: valor('eletrica.estator_diametro', s) / 2, raioRotor: valor('eletrica.rotor_diametro', s) / 2,
    tampa: comY(K, ESQUERDA * (Y_TAMPA[0] + Y_TAMPA[1]) / 2),
    bateria, dimsBateria, frenteBat, altoBat, inclinaBat: inc, regulador, fiosReg, tomboReg: TOMBO_REG, ladoRegulador, rele, motorPartida, raioMotor, farol, painel,
    // "Magneto connection" e "Regulator connection": no chicote, sob o tanque (figura do roteamento, nota de treinamento).
    conectorMagneto: [0.628, ESQUERDA * 0.1, 0.664],
    // Atrás do cânister, à direita, sob o banco do garupa (vista de cima, p. 33 impressa).
    caixaFusiveis: [0.044, DIREITA * 0.032, 0.866],
    e, f,
  };
}

/** Ponto da bateria, dado em metros para a frente, a esquerda e o alto dela, a partir do centro. */
export const naBateria = (r: RefEletrica, f: number, e: number, a: number): V3 => soma(soma(r.bateria, [0, e, 0]), soma(esc(r.frenteBat, f), esc(r.altoBat, a)));
/** Os dois bornes ficam do lado esquerdo: o positivo na frente, o negativo atrás (manual de serviço, p. 16-16; foto do dono). */
const borne = (r: RefEletrica, lado: number): V3 => naBateria(r, lado * (r.dimsBateria[0] / 2 - 0.015), ESQUERDA * (r.dimsBateria[1] / 2 - 0.012), r.dimsBateria[2] / 2 + 0.006);
const borneMais = (r: RefEletrica): V3 => borne(r, 1);
/** O cabo de carga em dois trechos: do regulador à emenda passa a corrente do alternador; dela à bateria, pelo fusível, só o saldo. */
export function trechosDaCarga(s: Subst = {}): { ateEmenda: V3[]; pelaBateria: V3[] } {
  const r = refEletrica(s), saida = soma(r.regulador, soma(esc(r.fiosReg, r.ladoRegulador / 2 + 0.012), [0, 0.004, 0])), emenda: V3 = [0.592, ESQUERDA * 0.105, 0.676], mais = borneMais(r);
  return {
    ateEmenda: [saida, soma(saida, esc(r.fiosReg, 0.012)), emenda],
    pelaBateria: [emenda, [0.585, ESQUERDA * 0.0905, 0.687], [0.5455, ESQUERDA * 0.0815, 0.699], [0.456, ESQUERDA * 0.0795, 0.696], [0.4405, ESQUERDA * 0.0735, 0.704], [0.439, ESQUERDA * 0.058, 0.718], [0.443, DIREITA * 0.017, 0.7385], [0.4395, DIREITA * 0.0595, 0.731], [0.4405, DIREITA * 0.077, 0.7265], [0.447, DIREITA * 0.0925, 0.711], soma(r.rele, [-0.005, 0.015, 0.0265]), soma(r.rele, [-0.01, 0, 0]), [0.434, DIREITA * 0.095, 0.657], [0.455, DIREITA * 0.0105, 0.759], soma(mais, esc(r.altoBat, 0.006))],
  };
}

/** As peças da elétrica (o contexto, carcaça e virabrequim, vem do trem de força). */
export function geometriaEletrica(s: Subst = {}): Geometria[] {
  const r = refEletrica(s);
  const K = r.virabrequim;
  const Ye: V3 = [0, ESQUERDA, 0], Yd: V3 = [0, DIREITA, 0];
  const yM = (a: number) => ESQUERDA * a;
  const g: Geometria[] = [];

  // Estator: núcleo de chapas com os polos bobinados (trifásico), preso por dentro da tampa do magneto por 3 parafusos Allen,
  // com as cabeças viradas para o motor.
  const cEst = comY(K, yM((Y_ESTATOR[0] + Y_ESTATOR[1]) / 2));
  const larguraEst = Y_ESTATOR[1] - Y_ESTATOR[0];
  g.push({
    id: 'eletrica.estator', cor: '#b5532a', explosao: esc(Ye, 0.24), rotulo: soma(cEst, [0, 0, -r.raioEstator - 0.04]),
    formas: [
      { tipo: 'engrenagem', centro: cEst, eixo: Y, raio: r.raioEstator * 0.9, dentes: POLOS_ESTATOR, largura: larguraEst, furo: r.raioEstator * 0.4 },
      { tipo: 'anel', centro: cEst, eixo: Y, raioExt: r.raioEstator * 0.62, raioInt: r.raioEstator * 0.38, espessura: larguraEst * 0.7, furos: 3 },
      ...[0, 1, 2].map((i) => { const a = (Math.PI / 180) * (90 + 120 * i), R = r.raioEstator * 0.5; return { tipo: 'prisma' as const, centro: cEst, eixo: Y, contorno: volta(0.0045, 20, [R * Math.cos(a), R * Math.sin(a)]), y0: -larguraEst / 2 - 0.004, y1: larguraEst / 2 + 0.012 }; }),
    ],
  });
  // Rotor (volante): copo de aço com os ímãs por dentro, aberto para a tampa, de onde entra o estator; o fundo fica do lado do motor, preso na ponta cônica do virabrequim;
  // os ressaltos por fora passam na frente do sensor de ângulo do virabrequim.
  const yFundo = yM(Y_ROTOR[0] + 0.003);
  const cRot = comY(K, yM((Y_ROTOR[0] + Y_ROTOR[1]) / 2));
  const larguraRot = Y_ROTOR[1] - Y_ROTOR[0];
  g.push({
    id: 'eletrica.rotor', cor: '#6e7681', explosao: esc(Ye, 0.12), rotulo: soma(cRot, [0, 0, r.raioRotor + 0.03]),
    formas: [
      { tipo: 'anel', centro: cRot, eixo: Y, raioExt: r.raioRotor, raioInt: r.raioRotor - 0.008, espessura: larguraRot, furos: 0 },
      { tipo: 'anel', centro: comY(K, yFundo), eixo: Y, raioExt: r.raioRotor, raioInt: 0.012, espessura: 0.006, furos: 6 },
      { tipo: 'prisma', centro: comY(K, yM(Y_ROTOR[0] + 0.005)), eixo: Y, contorno: contornoRessaltos(r.raioRotor - 0.001, r.raioRotor + 0.002), furos: [volta(r.raioRotor - 0.006, 60)], y0: -0.0035, y1: 0.0035 },
      { tipo: 'cilindro', centro: comY(K, yM(Y_ROTOR[0] + 0.009)), eixo: Y, raio: 0.016, comprimento: 0.018 },   // cubo cônico
    ],
  });
  // Tampa do magneto (prancha 17): por fora do rotor, 9 parafusos; tampinha do ponto (PMS) no meio.
  g.push({
    id: 'eletrica.tampa_magneto', cor: '#8a919b', explosao: esc(Ye, 0.36), rotulo: soma(r.tampa, [0.06, ESQUERDA * 0.03, 0.08]),
    formas: [
      { tipo: 'anel', centro: r.tampa, eixo: Y, raioExt: r.raioRotor + 0.012, raioInt: r.raioRotor + 0.006, espessura: Y_TAMPA[1] - Y_TAMPA[0], furos: 0 },
      { tipo: 'cilindro', centro: comY(K, yM(Y_TAMPA[1] - 0.002)), eixo: Y, raio: r.raioRotor + 0.012, comprimento: 0.004 },
      { tipo: 'cilindro', centro: comY(K, yM(Y_TAMPA[1] + 0.003)), eixo: Y, raio: 0.014, comprimento: 0.006 },             // tampinha do PMS
      { tipo: 'anel', centro: comY(K, yM(Y_TAMPA[0] + 0.003)), eixo: Y, raioExt: r.raioRotor + 0.022, raioInt: r.raioRotor + 0.01, espessura: 0.006, furos: 9 },
      { tipo: 'anel', centro: comY(K, yM((Y_ESTATOR[1] + Y_TAMPA[1]) / 2)), eixo: Y, raioExt: r.raioEstator * 0.62, raioInt: r.raioEstator * 0.4, espessura: Y_TAMPA[1] - Y_ESTATOR[1], furos: 3 },   // apoio do estator
    ],
  });
  // 3 fios amarelos (Y) do estator ao regulador, pelo conector do magneto, sob o tanque.
  const saidaEst = soma(comY(K, yM(Y_ESTATOR[1] + 0.004)), [-0.02, 0, r.raioEstator * 0.5]);
  const entradaReg = soma(r.regulador, esc(r.fiosReg, r.ladoRegulador / 2 + 0.004));
  const fios: V3[] = [saidaEst, soma(saidaEst, [-0.03, 0.02, 0.06]), [0.7, ESQUERDA * 0.091, 0.545], [0.685, ESQUERDA * 0.09, 0.62], [0.655, ESQUERDA * 0.094, 0.66], r.conectorMagneto, soma(entradaReg, esc(r.fiosReg, 0.03)), entradaReg];
  g.push({
    id: 'eletrica.fios_estator', cor: '#d8b31d', explosao: [0, ESQUERDA * 0.1, 0.1], rotulo: soma(r.conectorMagneto, [0, 0, 0.05]),
    formas: [{ tipo: 'tubo', raio: 0.004, pontos: fios }],
  });
  // Regulador/retificador: corpo aletado (dissipa como calor o que a bateria não aceita), conectores embaixo.
  const L = r.ladoRegulador, vr = r.fiosReg;
  const formasReg: Geometria['formas'] = [
    { tipo: 'caixa', centro: r.regulador, ex: vr, dims: [L, 0.009, L * 0.6] },
    { tipo: 'caixa', centro: r.regulador, ex: vr, dims: [L * 0.18, 0.009, L * 0.86] },                         // orelhas dos parafusos
  ];
  for (const [z, meia] of ALETAS_REG) {
    const curta = meia < 0.3, fundo = curta ? 0.011 : 0.017;
    formasReg.push({ tipo: 'caixa', centro: soma(r.regulador, soma(esc(vr, z * L * 0.96), [0, ESQUERDA * (0.0045 + fundo / 2), 0])), ex: vr, dims: [0.0016, fundo, 2 * meia * L] });
  }
  formasReg.push({ tipo: 'caixa', centro: soma(r.regulador, soma(esc(vr, L / 2 + 0.006), [0, 0.004, 0])), ex: vr, dims: [0.012, 0.016, L * 0.6] });
  g.push({ id: 'eletrica.regulador', cor: '#3c4048', explosao: [0.06, ESQUERDA * 0.2, 0], rotulo: soma(r.regulador, [0, ESQUERDA * 0.04, L / 2 + 0.04]), formas: formasReg });

  // Bateria VRLA 12 V 8 Ah, inclinada com a caixa e a cinta. Comprida no sentido da moto, com os bornes do lado esquerdo: + na frente, − atrás.
  const [bc, bl, ba] = r.dimsBateria, B = r.bateria, fb = r.frenteBat, nb = (f: number, e: number, a: number) => naBateria(r, f, e, a);
  const topo = ba / 2, bornePos = borneMais(r), borneNeg = borne(r, -1);
  g.push({
    id: 'eletrica.bateria', cor: '#d9dadd', explosao: [0, 0, 0.22], rotulo: soma(B, [0, 0, ba / 2 + 0.06]),
    formas: [
      { tipo: 'caixa', centro: nb(0, 0, -0.008), ex: fb, dims: [bc, bl, ba - 0.016] },
      { tipo: 'caixa', centro: nb(0, 0, topo - 0.008), ex: fb, dims: [bc + 0.002, bl + 0.002, 0.016] },          // tampa vermelha (desenho)
      { tipo: 'cilindro', centro: bornePos, eixo: r.altoBat, raio: 0.006, comprimento: 0.012 },
      { tipo: 'cilindro', centro: borneNeg, eixo: r.altoBat, raio: 0.006, comprimento: 0.012 },
    ],
  });
  g.push({
    id: 'eletrica.caixa_bateria', cor: '#2f6b3a', explosao: [0, 0, -0.1], rotulo: soma(B, [0, ESQUERDA * (bl / 2 + 0.03), -ba / 2 - 0.02]),
    formas: [
      { tipo: 'caixa', centro: nb(0, 0, -ba / 2 - 0.004), ex: fb, dims: [bc + 0.02, bl + 0.02, 0.006] },
      { tipo: 'caixa', centro: nb(-bc / 2 - 0.008, 0, -ba / 4), ex: fb, dims: [0.004, bl + 0.02, ba / 2] },
      { tipo: 'caixa', centro: nb(bc / 2 + 0.008, 0, -ba / 4), ex: fb, dims: [0.004, bl + 0.02, ba / 2] },
      // Cinta de borracha por cima (JL401801).
      { tipo: 'tubo', raio: 0.004, pontos: [nb(0, DIREITA * (bl / 2 + 0.008), -ba / 2), nb(0, DIREITA * (bl / 2 + 0.008), topo + 0.006), nb(0, ESQUERDA * (bl / 2 + 0.008), topo + 0.006), nb(0, ESQUERDA * (bl / 2 + 0.008), -ba / 2)] },
    ],
  });

  // Relé de partida (com o fusível principal de 30 A da FI, diagrama de carga) e a caixa de fusíveis do chicote.
  g.push({
    id: 'eletrica.rele_partida', cor: '#a8323a', explosao: [0.04, DIREITA * 0.18, 0.06], rotulo: soma(r.rele, [0.03, DIREITA * 0.03, 0.05]),
    formas: [
      { tipo: 'caixa', centro: r.rele, ex: [1, 0, 0], dims: [0.04, 0.03, 0.045] },
      { tipo: 'caixa', centro: soma(r.rele, [0.0, DIREITA * 0.017, 0.006]), ex: [1, 0, 0], dims: [0.012, 0.004, 0.02] },           // fusível de 30 A
    ],
  });

  // Cabo de carga: saída do regulador (W/B) → emenda, de onde saem as cargas → fusível de 30 A no relé → borne + (R).
  // Pelo fusível só passa a corrente que entra na bateria ou sai dela.
  const { ateEmenda, pelaBateria } = trechosDaCarga(s), emenda = pelaBateria[0];
  g.push({
    id: 'eletrica.cabo_carga', cor: '#c0392b', explosao: [0.02, DIREITA * 0.1, 0.12], rotulo: soma(r.rele, [-0.05, DIREITA * 0.04, -0.04]),
    formas: [
      { tipo: 'tubo', raio: 0.0035, pontos: [...ateEmenda, ...pelaBateria.slice(1)] },
      { tipo: 'caixa', centro: emenda, ex: [1, 0, 0], dims: [0.014, 0.014, 0.012] },
    ],
  });
  // Cabo de partida (JL402201): do relé, no lado direito, ao motor de partida.
  const M = r.motorPartida;
  const bornMotor = soma(M, [0, ESQUERDA * 0.06, 0.02]);
  g.push({
    id: 'eletrica.cabo_partida', cor: '#c0392b', explosao: [0.06, ESQUERDA * 0.14, -0.04], rotulo: soma(esc(soma(r.rele, M), 0.5), [0, ESQUERDA * 0.08, -0.03]),
    formas: [{ tipo: 'tubo', raio: 0.0045, pontos: [soma(r.rele, [0.02, DIREITA * 0.0045, -0.0225]), [0.4715, DIREITA * 0.123, 0.6035], [0.466, DIREITA * 0.115, 0.5235], [0.473, DIREITA * 0.1, 0.5025], [0.483, DIREITA * 0.0915, 0.4945], [0.5045, DIREITA * 0.0735, 0.495], [0.523, DIREITA * 0.059, 0.488], [0.614, DIREITA * 0.016, 0.4995], soma(bornMotor, [-0.02, 0, 0.0]), bornMotor] }],
  });
  // Cabo de terra (JL402202): borne − → carcaça do motor, perto do motor de partida.
  const terraMotor = soma(M, [-0.04, ESQUERDA * 0.0, -0.045]);
  g.push({
    id: 'eletrica.cabo_terra', cor: '#24272c', explosao: [0.04, ESQUERDA * 0.2, -0.08], rotulo: soma(esc(soma(borneNeg, terraMotor), 0.5), [0, ESQUERDA * 0.05, -0.05]),
    formas: [{ tipo: 'tubo', raio: 0.004, pontos: [soma(borneNeg, esc(r.altoBat, 0.006)), [0.327, DIREITA * 0.0735, 0.832], [0.3335, DIREITA * 0.096, 0.8025], [0.385, DIREITA * 0.0815, 0.6975], [0.4435, DIREITA * 0.0925, 0.59], [0.4775, DIREITA * 0.097, 0.5395], [0.4995, DIREITA * 0.1015, 0.515], [0.556, DIREITA * 0.0865, 0.459], [0.5795, DIREITA * 0.055, 0.441], terraMotor] }],
  });
  // Motor de partida (prancha 23): carcaça cilíndrica com o pinhão do lado de dentro (direita) e o borne em cima.
  g.push({
    id: 'eletrica.motor_partida', cor: '#5a63b8', explosao: soma(esc(r.e, 0.08), esc(r.f, -0.12)), rotulo: soma(M, soma(esc(r.f, -0.05), [0, 0, 0.05])),
    formas: [
      { tipo: 'cilindro', centro: M, eixo: Y, raio: r.raioMotor, comprimento: 0.1 },
      { tipo: 'engrenagem', centro: comY(M, M[1] - ESQUERDA * 0.058), eixo: Y, raio: 0.008, dentes: 9, largura: 0.01 },
      { tipo: 'cilindro', centro: soma(M, [0, ESQUERDA * 0.03, r.raioMotor + 0.004]), eixo: [0, 0, 1], raio: 0.005, comprimento: 0.012 },
      { tipo: 'caixa', centro: soma(M, [0, ESQUERDA * 0.045, -r.raioMotor]), ex: [1, 0, 0], dims: [0.06, 0.01, 0.012] },         // orelhas de fixação
    ],
  });

  // Chicote principal (do lado dos consumidores): emenda na saída do regulador → caixa de fusíveis (7,5 A e 15 A) → ao longo do quadro, sob o tanque →
  // farol e painel. O desenho só mostra o caminho da corrente de consumo. Desde a P99 o chicote, os fios do estator e o cabo de carga contornam a caixa do filtro de ar; o caminho é suposto. Na frente, ele passa por baixo do tanque e ao lado da coluna de direção, entre as duas mesas (P106).
  const CF = r.caixaFusiveis;
  const caminhoChicote: V3[] = [soma(CF, [0.02, 0, 0]), [0.12, ESQUERDA * 0.068, 0.85], [0.3, ESQUERDA * 0.088, 0.79], [0.45, ESQUERDA * 0.1, 0.746], [0.54, ESQUERDA * 0.1, 0.737], [0.6, ESQUERDA * 0.1, 0.731], [0.628, ESQUERDA * 0.0915, 0.731], [0.6715, ESQUERDA * 0.083, 0.722], [0.734, ESQUERDA * 0.0805, 0.6995], [0.8955, ESQUERDA * 0.046, 0.6755], [0.928, ESQUERDA * 0.045, 0.701], [0.9395, ESQUERDA * 0.0455, 0.7225], [0.9565, ESQUERDA * 0.0505, 0.7825], [0.994, ESQUERDA * 0.0635, 0.826], [1.0145, ESQUERDA * 0.065, 0.8355], [1.0515, ESQUERDA * 0.054, 0.8475], [1.117, ESQUERDA * 0.0135, 0.8765], [1.124, ESQUERDA * 0.0065, 0.8855], soma(r.farol, [-0.07, 0, 0.0]), soma(r.painel, [0.05, 0, -0.049])];
  g.push({
    id: 'eletrica.chicote', cor: '#2f5fa8', explosao: [0, ESQUERDA * 0.12, 0.08], rotulo: soma(caminhoChicote[5], [0, 0, 0.05]),
    formas: [
      { tipo: 'tubo', raio: 0.006, pontos: caminhoChicote },
      { tipo: 'caixa', centro: CF, ex: [1, 0, 0], dims: [0.045, 0.02, 0.035] },
      { tipo: 'tubo', raio: 0.0025, pontos: fioDoSensor(refArref(s)) },          // ramo do sensor de temperatura, até a central
    ],
  });
  // Farol (UG2: LED, JL401029, prancha 46, sem soquete de lâmpada nem potência publicada; a E012 usa a H4 da FI anterior) e painel (JL402425): os consumidores que a E012 soma.
  const fr = referencias(s);
  const frente = unit(esc(fr.atras, -1));
  g.push({
    id: 'eletrica.farol', cor: '#f2e6a0', explosao: esc(frente, 0.18), rotulo: [1.33, 0, 0.8],
    formas: FAROL_UG2,
  });
  g.push({
    id: 'eletrica.painel', cor: '#20242a', explosao: [0, 0, 0.14], rotulo: [1.1, 0, 1.03],
    formas: PAINEL_UG2,
  });
  return g;
}

/** Trechos em ordem do caminho da corrente de carga (a página anima a corrente por eles). */
export const CAMINHO_CARGA = ['eletrica.fios_estator', 'eletrica.cabo_carga'];
/** Lados e faixas em y do magneto (para os testes). */
export { DIREITA as LADO_RELE, ESQUERDA as LADO_MAGNETO, Y_ESTATOR, Y_ROTOR, Y_TAMPA };
