// Geometria L1 da elétrica de carga e partida (P10.4), gerada a partir dos fatos: alternador no lado esquerdo do
// virabrequim (rotor de ímãs na ponta do eixo, estator parafusado por dentro da tampa do magneto), os 3 fios do estator,
// o regulador/retificador, a bateria na caixa sob o banco do piloto, o relé de partida com o fusível principal, os cabos
// de carga, de partida e de terra, o motor de partida e, como consumidores da E012, o chicote com a caixa de fusíveis,
// o farol e o painel.
// Referencial ISO 8855 da base: x para a frente a partir do contato traseiro, y para a esquerda, z para cima. Metros.
// Arranjo: pranchas 17, 23, 24, 56 e 56A do catálogo; diagrama do circuito de carga (Bosch) e figura do roteamento do
// chicote da nota de treinamento da FI ABS USD (bateria, regulador, fusíveis e relé juntos sob o banco do piloto); manual
// de serviço, cap. 16, p. 16-22, e fotos da FI, p. 60 e 89: o estator sai junto com a tampa do magneto.
// Puro (sem Three.js): a cena converte; os testes conferem as relações geométricas.
import { valor, type Subst } from '../parametros';
import { comY, esc, referencias, soma, unit, type Geometria, type V3 } from './freio-d';
import { refTrem } from './trem-forca';

const Y: V3 = [0, 1, 0];

// Constantes de arranjo (sem fonte; só posicionam o desenho e não entram em conta nenhuma).
const ESQUERDA = 1;             // magneto e motor de partida: lado esquerdo (manual: "cárter LE", janela do ponto)
const DIREITA = -1;             // relé de partida e regulador: à direita da bateria (desenho)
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
  bateria: V3; dimsBateria: V3; regulador: V3; ladoRegulador: number; rele: V3;
  motorPartida: V3; raioMotor: number; farol: V3; painel: V3; conectorMagneto: V3; caixaFusiveis: V3;
  e: V3; f: V3;
}

export function refEletrica(s: Subst = {}): RefEletrica {
  const tr = refTrem(s);
  const fr = referencias(s);
  const K = tr.virabrequim, e = tr.cilindro;
  const f: V3 = [e[2], 0, -e[0]];                         // perpendicular ao cilindro, para a frente
  const dimsBateria: V3 = [valor('eletrica.bateria_comprimento', s), valor('eletrica.bateria_largura', s), valor('eletrica.bateria_altura', s)];
  const bateria: V3 = [valor('eletrica.bateria_x', s), 0, valor('eletrica.bateria_z', s)];
  const ladoRegulador = valor('eletrica.regulador_lado', s);
  // Regulador atrás da bateria, à direita, com as aletas para trás (ventilado); relé ao lado direito da bateria.
  const regulador: V3 = [bateria[0] - dimsBateria[0] / 2 - 0.035, DIREITA * 0.03, bateria[2] + 0.01];
  const rele: V3 = [bateria[0] + 0.02, DIREITA * (dimsBateria[1] / 2 + 0.025), bateria[2] + 0.02];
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
    bateria, dimsBateria, regulador, ladoRegulador, rele, motorPartida, raioMotor, farol, painel,
    // "Magneto connection" e "Regulator connection": no chicote, sob o tanque (figura do roteamento, nota de treinamento).
    conectorMagneto: [K[0] - 0.12, ESQUERDA * 0.06, 0.74],
    caixaFusiveis: [bateria[0] + 0.02, ESQUERDA * (dimsBateria[1] / 2 + 0.025), bateria[2] + 0.02],
    e, f,
  };
}

const borneMais = (r: RefEletrica): V3 => [r.bateria[0] + r.dimsBateria[0] / 2 - 0.015, DIREITA * (r.dimsBateria[1] / 2 - 0.012), r.bateria[2] + r.dimsBateria[2] / 2 + 0.006];
/** O cabo de carga em dois trechos: do regulador à emenda passa a corrente do alternador; dela à bateria, pelo fusível, só o saldo. */
export function trechosDaCarga(s: Subst = {}): { ateEmenda: V3[]; pelaBateria: V3[] } {
  const r = refEletrica(s), saida = soma(r.regulador, [0.004, 0, -r.ladoRegulador / 2 - 0.012]), emenda = soma(saida, [0.012, 0, -0.024]), mais = borneMais(r);
  return {
    ateEmenda: [saida, soma(saida, [0.004, 0, -0.012]), emenda],
    pelaBateria: [emenda, [r.rele[0] - 0.03, r.rele[1], r.rele[2] - 0.035], soma(r.rele, [0, 0, -0.025]), soma(r.rele, [0.022, 0, 0]), [mais[0] + 0.01, mais[1] - 0.005, mais[2] + 0.02], soma(mais, [0, 0, 0.006])],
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
  const entradaReg = soma(r.regulador, [0, 0, -r.ladoRegulador / 2 - 0.004]);
  const fios: V3[] = [saidaEst, soma(saidaEst, [-0.03, 0.025, 0.08]), r.conectorMagneto, [r.bateria[0] + 0.1, 0.0, r.bateria[2] + 0.07], [entradaReg[0] + 0.02, entradaReg[1], entradaReg[2] - 0.03], entradaReg];
  g.push({
    id: 'eletrica.fios_estator', cor: '#d8b31d', explosao: [0, ESQUERDA * 0.1, 0.1], rotulo: soma(r.conectorMagneto, [0, 0, 0.05]),
    formas: [{ tipo: 'tubo', raio: 0.004, pontos: fios }],
  });
  // Regulador/retificador: corpo aletado (dissipa como calor o que a bateria não aceita), conectores embaixo.
  const L = r.ladoRegulador;
  const formasReg: Geometria['formas'] = [
    { tipo: 'caixa', centro: r.regulador, ex: [0, 0, 1], dims: [L, L * 0.6, 0.009] },
    { tipo: 'caixa', centro: r.regulador, ex: [0, 0, 1], dims: [L * 0.18, L * 0.86, 0.009] },                         // orelhas dos parafusos
  ];
  for (const [z, meia] of ALETAS_REG) {
    const curta = meia < 0.3, fundo = curta ? 0.011 : 0.017;
    formasReg.push({ tipo: 'caixa', centro: soma(r.regulador, [-0.0045 - fundo / 2, 0, -z * L * 0.96]), ex: [0, 0, 1], dims: [0.0016, 2 * meia * L, fundo] });
  }
  formasReg.push({ tipo: 'caixa', centro: soma(r.regulador, [0.004, 0, -L / 2 - 0.006]), ex: [1, 0, 0], dims: [0.016, L * 0.6, 0.012] });
  g.push({ id: 'eletrica.regulador', cor: '#3c4048', explosao: [-0.16, DIREITA * 0.06, 0.04], rotulo: soma(r.regulador, [-0.04, 0, L / 2 + 0.04]), formas: formasReg });

  // Bateria VRLA 12 V 8 Ah, com os bornes em cima (+ à direita, − à esquerda) e a caixa com a cinta.
  const [bc, bl, ba] = r.dimsBateria;
  const B = r.bateria;
  const topo = B[2] + ba / 2;
  const bornePos = borneMais(r);
  const borneNeg: V3 = [B[0] + bc / 2 - 0.015, ESQUERDA * (bl / 2 - 0.012), topo + 0.006];
  g.push({
    id: 'eletrica.bateria', cor: '#d9dadd', explosao: [0, 0, 0.22], rotulo: soma(B, [0, 0, ba / 2 + 0.06]),
    formas: [
      { tipo: 'caixa', centro: soma(B, [0, 0, -0.008]), ex: [1, 0, 0], dims: [bc, bl, ba - 0.016] },
      { tipo: 'caixa', centro: [B[0], 0, topo - 0.008], ex: [1, 0, 0], dims: [bc + 0.002, bl + 0.002, 0.016] },          // tampa vermelha (desenho)
      { tipo: 'cilindro', centro: bornePos, eixo: [0, 0, 1], raio: 0.006, comprimento: 0.012 },
      { tipo: 'cilindro', centro: borneNeg, eixo: [0, 0, 1], raio: 0.006, comprimento: 0.012 },
    ],
  });
  g.push({
    id: 'eletrica.caixa_bateria', cor: '#2f6b3a', explosao: [0, 0, -0.1], rotulo: soma(B, [0, ESQUERDA * (bl / 2 + 0.03), -ba / 2 - 0.02]),
    formas: [
      { tipo: 'caixa', centro: [B[0], 0, B[2] - ba / 2 - 0.004], ex: [1, 0, 0], dims: [bc + 0.02, bl + 0.02, 0.006] },
      { tipo: 'caixa', centro: [B[0] - bc / 2 - 0.008, 0, B[2] - ba / 4], ex: [1, 0, 0], dims: [0.004, bl + 0.02, ba / 2] },
      { tipo: 'caixa', centro: [B[0] + bc / 2 + 0.008, 0, B[2] - ba / 4], ex: [1, 0, 0], dims: [0.004, bl + 0.02, ba / 2] },
      // Cinta de borracha por cima (JL401801).
      { tipo: 'tubo', raio: 0.004, pontos: [[B[0], DIREITA * (bl / 2 + 0.008), B[2] - ba / 2], [B[0], DIREITA * (bl / 2 + 0.008), topo + 0.006], [B[0], ESQUERDA * (bl / 2 + 0.008), topo + 0.006], [B[0], ESQUERDA * (bl / 2 + 0.008), B[2] - ba / 2]] },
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
  // Cabo de partida (JL402201): relé → motor de partida, pelo lado esquerdo da carcaça.
  const M = r.motorPartida;
  const bornMotor = soma(M, [0, ESQUERDA * 0.06, 0.02]);
  g.push({
    id: 'eletrica.cabo_partida', cor: '#c0392b', explosao: [0.06, ESQUERDA * 0.14, -0.04], rotulo: soma(esc(soma(r.rele, M), 0.5), [0, ESQUERDA * 0.08, -0.03]),
    formas: [{ tipo: 'tubo', raio: 0.0045, pontos: [soma(r.rele, [0.02, 0, -0.02]), [r.rele[0] + 0.08, 0.0, r.rele[2] - 0.09], [M[0] - 0.08, ESQUERDA * 0.075, M[2] + 0.02], soma(bornMotor, [-0.02, 0, 0.0]), bornMotor] }],
  });
  // Cabo de terra (JL402202): borne − → carcaça do motor, perto do motor de partida.
  const terraMotor = soma(M, [-0.04, ESQUERDA * 0.0, -0.045]);
  g.push({
    id: 'eletrica.cabo_terra', cor: '#24272c', explosao: [0.04, ESQUERDA * 0.2, -0.08], rotulo: soma(esc(soma(borneNeg, terraMotor), 0.5), [0, ESQUERDA * 0.05, -0.05]),
    formas: [{ tipo: 'tubo', raio: 0.004, pontos: [soma(borneNeg, [0, 0, 0.006]), [borneNeg[0] + 0.02, borneNeg[1] + 0.01, borneNeg[2] + 0.02], [B[0] + 0.12, ESQUERDA * 0.06, B[2] - 0.08], [terraMotor[0] - 0.04, terraMotor[1] + 0.03, terraMotor[2] + 0.0], terraMotor] }],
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
  // farol e painel. O desenho só mostra o caminho da corrente de consumo.
  const CF = r.caixaFusiveis;
  const caminhoChicote: V3[] = [emenda, [emenda[0] + 0.005, ESQUERDA * 0.035, emenda[2]], [CF[0] - 0.05, CF[1], CF[2] - 0.03], soma(CF, [0.02, 0, 0]), [B[0] + 0.15, ESQUERDA * 0.05, B[2] + 0.1], [0.75, ESQUERDA * 0.07, 0.8], [0.95, 0.0, 0.83], soma(r.farol, [-0.07, 0, 0.0]), soma(r.painel, [-0.03, 0, -0.03])];
  g.push({
    id: 'eletrica.chicote', cor: '#2f5fa8', explosao: [0, ESQUERDA * 0.12, 0.08], rotulo: soma(caminhoChicote[5], [0, 0, 0.05]),
    formas: [
      { tipo: 'tubo', raio: 0.006, pontos: caminhoChicote },
      { tipo: 'caixa', centro: CF, ex: [1, 0, 0], dims: [0.045, 0.02, 0.035] },
    ],
  });
  // Farol (prancha 51; lâmpada H4 de 60/55 W) e painel (JL402425): os consumidores que a E012 soma.
  const fr = referencias(s);
  const frente = unit(esc(fr.atras, -1));
  g.push({
    id: 'eletrica.farol', cor: '#f2e6a0', explosao: esc(frente, 0.18), rotulo: soma(r.farol, [0.07, 0, -0.06]),
    formas: [
      { tipo: 'cilindro', centro: r.farol, eixo: frente, raio: 0.065, comprimento: 0.07 },
      { tipo: 'cilindro', centro: soma(r.farol, esc(frente, -0.05)), eixo: frente, raio: 0.018, comprimento: 0.04 },       // soquete H4
    ],
  });
  const olhar = unit(soma(esc(fr.atras, 1), [0, 0, 0.9]));
  g.push({
    id: 'eletrica.painel', cor: '#20242a', explosao: [0, 0, 0.14], rotulo: soma(r.painel, [0, 0, 0.07]),
    formas: [{ tipo: 'cilindro', centro: r.painel, eixo: olhar, raio: 0.06, comprimento: 0.035 }],
  });
  return g;
}

/** Trechos em ordem do caminho da corrente de carga (a página anima a corrente por eles). */
export const CAMINHO_CARGA = ['eletrica.fios_estator', 'eletrica.cabo_carga'];
/** Lados e faixas em y do magneto (para os testes). */
export { DIREITA as LADO_RELE, ESQUERDA as LADO_MAGNETO, Y_ESTATOR, Y_ROTOR, Y_TAMPA };
