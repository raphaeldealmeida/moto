// Modelos "freio" (E002) e "frenagem" (E003). Espelham ref/modelos/freio.py.
// Unidades SI. Desaceleração d é positiva (módulo); x à frente do contato traseiro, h altura do CG.

export interface EntradaCadeia {
  forcaMao: number;        // N, força dos dedos na ponta da manete
  razaoManete: number;     // 1
  dMestre: number;         // m, diâmetro do pistão do cilindro mestre
  dPistaoPinca: number;    // m, diâmetro de cada pistão da pinça
  nPistoes: number;        // pistões de um lado (pinça flutuante)
  eficiencia: number;      // 1, hidráulica
  muPastilha: number;      // 1
  raioEfetivo: number;     // m, raio de atrito no disco
  raioRoda: number;        // m, raio de rolamento do pneu
  massa: number;           // kg, moto + piloto
}

export interface SaidaCadeia {
  forcaMestre: number;     // N
  pressao: number;         // Pa
  ganhoHidraulico: number; // área dos pistões da pinça / área do mestre
  forcaAperto: number;     // N, cada pastilha contra o disco
  forcaAtrito: number;     // N, soma das duas faces do disco
  torqueDisco: number;     // N·m
  forcaPneu: number;       // N, força de frenagem no contato com o solo
  desaceleracao: number;   // m/s², se só esse freio agisse e o pneu aguentasse
  ganhoTotal: number;      // força no pneu / força na mão
  torquePorPascal: number; // N·m/Pa, usado pelo ABS (E007)
}

const area = (d: number) => (Math.PI * d * d) / 4;

export function cadeiaFreio(e: EntradaCadeia): SaidaCadeia {
  const forcaMestre = e.forcaMao * e.razaoManete;
  const pressao = forcaMestre / area(e.dMestre);
  const areaPinca = e.nPistoes * area(e.dPistaoPinca);
  const forcaAperto = pressao * e.eficiencia * areaPinca;
  const forcaAtrito = 2 * e.muPastilha * forcaAperto;
  const torqueDisco = forcaAtrito * e.raioEfetivo;
  const forcaPneu = torqueDisco / e.raioRoda;
  return {
    forcaMestre,
    pressao,
    ganhoHidraulico: areaPinca / area(e.dMestre),
    forcaAperto,
    forcaAtrito,
    torqueDisco,
    forcaPneu,
    desaceleracao: forcaPneu / e.massa,
    ganhoTotal: forcaPneu / e.forcaMao,
    torquePorPascal: e.eficiencia * areaPinca * 2 * e.muPastilha * e.raioEfetivo,
  };
}

export interface EntradaLimites { g: number; L: number; x: number; h: number; mu: number }

export interface SaidaLimites {
  dDianteiro: number;      // m/s², máximo só com o freio dianteiro (pneu ou stoppie, o que vier antes)
  dTraseiro: number;       // m/s², máximo só com o traseiro
  dAmbos: number;          // m/s², máximo com distribuição ideal entre os dois
  dStoppie: number;        // m/s², desaceleração em que a traseira fica sem carga
  limitaDianteiro: 'pneu' | 'stoppie';
}

/**
 * Limites de desaceleração com atrito constante μ e transferência de carga quase estática.
 * Só dianteiro: μ·Fz_d = m·d, com Fz_d = m(g·x + d·h)/L  →  d = μ·g·x / (L − μ·h).
 * Só traseiro:  μ·Fz_t = m·d, com Fz_t = m(g(L − x) − d·h)/L  →  d = μ·g(L − x) / (L + μ·h).
 * Ambos: d = μ·g, limitado pelo stoppie d = g(L − x)/h.
 */
export function limitesFrenagem(e: EntradaLimites): SaidaLimites {
  const { g, L, x, h, mu } = e;
  const dStoppie = (g * (L - x)) / h;
  const denom = L - mu * h;
  const dPneuD = denom > 0 ? (mu * g * x) / denom : Infinity;
  const limitaDianteiro = dPneuD < dStoppie ? 'pneu' : 'stoppie';
  return {
    dDianteiro: Math.min(dPneuD, dStoppie),
    dTraseiro: (mu * g * (L - x)) / (L + mu * h),
    dAmbos: Math.min(mu * g, dStoppie),
    dStoppie,
    limitaDianteiro,
  };
}

/**
 * Distância e tempo de parada com a desaceleração subindo em rampa linear até d durante tSubida,
 * depois constante. Não inclui tempo de reação.
 */
export function distanciaParada(v0: number, d: number, tSubida: number): { distancia: number; tempo: number } {
  if (!(d > 0)) return { distancia: Infinity, tempo: Infinity };
  if (!(tSubida > 0)) return { distancia: (v0 * v0) / (2 * d), tempo: v0 / d };
  const perdaRampa = (d * tSubida) / 2;
  if (v0 <= perdaRampa) {
    // Para ainda na rampa: v(t) = v0 − d t²/(2 tSubida) = 0.
    const t = Math.sqrt((2 * v0 * tSubida) / d);
    return { distancia: v0 * t - (d * t * t * t) / (6 * tSubida), tempo: t };
  }
  const v1 = v0 - perdaRampa;
  const sRampa = v0 * tSubida - (d * tSubida * tSubida) / 6;
  return { distancia: sRampa + (v1 * v1) / (2 * d), tempo: tSubida + v1 / d };
}

/** Desaceleração constante equivalente que produziria uma distância medida (inverte distanciaParada). */
export function desaceleracaoEquivalente(v0: number, distancia: number, tSubida: number): number {
  let lo = 0.01, hi = 50;
  for (let i = 0; i < 200; i++) {
    const meio = 0.5 * (lo + hi);
    if (distanciaParada(v0, meio, tSubida).distancia > distancia) lo = meio; else hi = meio;
  }
  return 0.5 * (lo + hi);
}

/** E016: só com o freio traseiro, a desaceleração em que a roda traseira trava (limite da E003) e a força no pedal
 * que leva a ela. `cadeia` é a saída de cadeiaFreio com 1 N de entrada. Espelho de pedal_para_travar (Python). */
export function pedalParaTravar(cadeia: SaidaCadeia, g: number, L: number, x: number, h: number, mu: number) {
  const d = limitesFrenagem({ g, L, x, h, mu }).dTraseiro;
  const massa = cadeia.forcaPneu / cadeia.desaceleracao;
  const forcaPneu = massa * d;
  const forcaPe = forcaPneu / cadeia.ganhoTotal;
  return { dTraseiro: d, forcaPneu, forcaPe, pressao: cadeia.pressao * forcaPe };
}
