// Modelo "carga": transferência de carga longitudinal quase estática (corpo rígido, sem suspensão,
// sem aerodinâmica, piso plano). Referencial-base ISO 8855: x para a frente a partir do contato
// traseiro, z para cima (docs/referenciais.md). Espelha ref/modelos/carga.py; os dois são
// comparados pelos casos em dados/casos/e001-carga.json.

export interface Corpo { massa: number; x: number; h: number } // kg, m (à frente do contato traseiro), m (altura)

export interface EntradaCarga {
  g: number;        // m/s²
  L: number;        // entre-eixos, m
  corpos: Corpo[];  // moto, piloto…
  ax: number;       // aceleração longitudinal, m/s² (positiva acelerando, negativa freando)
}

export interface SaidaCarga {
  massa: number;    // kg
  xCg: number;      // m
  hCg: number;      // m
  FzDiantEstatica: number; // N
  FzTrasEstatica: number;  // N
  deltaFz: number;  // N, carga que passa da dianteira para a traseira (negativa freando)
  FzDiant: number;  // N
  FzTras: number;   // N
  axEmpina: number; // m/s², aceleração em que a dianteira fica sem carga
  axStoppie: number;// m/s², desaceleração (negativa) em que a traseira fica sem carga
}

export function cgCombinado(corpos: Corpo[]): { massa: number; x: number; h: number } {
  let m = 0, mx = 0, mh = 0;
  for (const c of corpos) { m += c.massa; mx += c.massa * c.x; mh += c.massa * c.h; }
  if (!(m > 0)) throw new Error('massa total precisa ser positiva');
  return { massa: m, x: mx / m, h: mh / m };
}

export function carga(e: EntradaCarga): SaidaCarga {
  const { g, L, ax } = e;
  if (!(L > 0)) throw new Error('entre-eixos precisa ser positivo');
  const cg = cgCombinado(e.corpos);
  const peso = cg.massa * g;
  const FzDiantEstatica = (peso * cg.x) / L;
  const FzTrasEstatica = (peso * (L - cg.x)) / L;
  const deltaFz = (cg.massa * ax * cg.h) / L;
  return {
    massa: cg.massa,
    xCg: cg.x,
    hCg: cg.h,
    FzDiantEstatica,
    FzTrasEstatica,
    deltaFz,
    FzDiant: FzDiantEstatica - deltaFz,
    FzTras: FzTrasEstatica + deltaFz,
    axEmpina: (g * cg.x) / cg.h,
    axStoppie: (-g * (L - cg.x)) / cg.h,
  };
}

/** Lista de modelos implementados em TypeScript (o contrato dos experimentos confere contra ela). */
export const MODELOS = new Set(['carga']);
