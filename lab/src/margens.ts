// Margens de aceitação, fixadas na F0 ANTES de qualquer resultado (docs/margens.md).
// Mudar um número aqui exige registrar o motivo em docs/margens.md, com data.

/** Diferença relativa máxima entre a referência Python e o TypeScript, nos modelos ativos. */
export const PY_TS_REL = 1e-6;
/** Abaixo deste módulo (em unidades SI), a comparação vira absoluta, para não dividir por quase zero. */
export const PY_TS_ABS = 1e-9;

/** Verificação à mão: a simulação e a conta do caderno precisam ter a mesma ordem de grandeza. */
export const MAO_RAZAO_MAX = 10 ** 0.5; // fator de cerca de 3,2 para cima ou para baixo

/** Geometria L1: erro de reprojeção máximo, como fração do comprimento da peça. */
export const REPROJECAO_L1 = 0.02;

/** D2 (Whipple): diferença relativa máxima nos autovalores do benchmark de Meijaard et al. (2007). */
export const BENCHMARK_WHIPPLE_REL = 1e-9;

export function perto(a: number, b: number, rel = PY_TS_REL, abs = PY_TS_ABS): boolean {
  const d = Math.abs(a - b);
  return d <= abs || d <= rel * Math.max(Math.abs(a), Math.abs(b));
}
