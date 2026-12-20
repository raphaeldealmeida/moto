// E015 · Folga da corrente ao longo do curso da suspensão traseira. Espelho de ref/modelos/corrente.py.
export type V2 = [number, number];
export interface EntradaCorrente { P: V2; O: V2; Lb: number; al0: number; alMin: number; alMax: number; rC: number; rP: number; folga: number; elos: number; passo: number; L20: number; L20lim: number }

export function caminho(A: V2, O: V2, rC: number, rP: number): [number, number] {
  const D = Math.hypot(O[0] - A[0], O[1] - A[1]);
  const psi = Math.asin((rC - rP) / D);
  const vao = Math.sqrt(D * D - (rC - rP) ** 2);
  return [2 * vao + rC * (Math.PI + 2 * psi) + rP * (Math.PI - 2 * psi), vao];
}

export const eixo = (e: EntradaCorrente, al: number): V2 => [e.P[0] - e.Lb * Math.cos(al), e.P[1] - e.Lb * Math.sin(al)];

export function aoLongo(e: EntradaCorrente, n = 40) {
  const [L0, s0] = caminho(eixo(e, e.alMax), e.O, e.rC, e.rP);
  const d0 = e.folga / 2;
  const exc0 = (8 * d0 * d0) / (3 * s0);
  const out = { curso: [] as number[], excesso: [] as number[], folga: [] as number[] };
  for (let i = 0; i <= n; i++) {
    const al = e.alMax + ((e.alMin - e.alMax) * i) / n;
    const [L, s] = caminho(eixo(e, al), e.O, e.rC, e.rP);
    const exc = exc0 - (L - L0);
    out.curso.push((e.alMax - al) * e.Lb * Math.cos(e.al0));
    out.excesso.push(exc);
    out.folga.push(exc >= 0 ? 2 * Math.sqrt((3 * s * exc) / 8) : -1);
  }
  return out;
}

export function resumo(e: EntradaCorrente) {
  const c = aoLongo(e, 200);
  let i = 0;
  for (let k = 1; k < c.excesso.length; k++) if (c.excesso[k] < c.excesso[i]) i = k;
  return { excessoMin: c.excesso[i], cursoNoAperto: c.curso[i], folgaMin: c.folga[i], excessoInicial: c.excesso[0], estica: c.excesso[i] < 0 };
}

/** Corrente no limite de alongamento: quanto o eixo recua ao longo da balança (esticador) para a folga voltar à de nova. */
export function recuoEsticador(e: EntradaCorrente) {
  const along = e.L20lim / e.L20 - 1;
  const dL = along * e.elos * e.passo;
  const c = Math.cos(e.al0), s = Math.sin(e.al0);
  const [base] = caminho([e.P[0] - e.Lb * c, e.P[1] - e.Lb * s], e.O, e.rC, e.rP);
  let lo = 0, hi = 0.2;
  for (let i = 0; i < 80; i++) {
    const m = 0.5 * (lo + hi);
    const [L] = caminho([e.P[0] - (e.Lb + m) * c, e.P[1] - (e.Lb + m) * s], e.O, e.rC, e.rP);
    if (L - base < dL) lo = m; else hi = m;
  }
  return { alongamento: along, comprimentoExtra: dL, recuo: 0.5 * (lo + hi) };
}
