// Monoshock de montagem direta (sem link), no plano lateral do quadro (eixo traseiro de projeto na origem).
// Espelho de ref/modelos/monoshock.py: mesma conta, na mesma ordem.
export type V2 = [number, number];
export interface Monoshock { P: V2; b: number; h: number; U: V2; ks: number; cs: number; Llivre: number }
type Geo = Pick<Monoshock, 'P' | 'b' | 'h' | 'U'>;

/** Olhal de baixo D (na balança) para o ângulo α, e ∂D/∂α. */
export function pontos(m: Geo, al: number): { D: V2; dD: V2 } {
  const c = Math.cos(al), s = Math.sin(al);
  return {
    D: [m.P[0] - m.b * c - m.h * s, m.P[1] - m.b * s + m.h * c],
    dD: [m.b * s - m.h * c, -m.b * c - m.h * s],
  };
}

/** ℓ(α) e ∂ℓ/∂α. */
export function comprimento(m: Geo, al: number): [number, number] {
  const { D, dD } = pontos(m, al);
  const ex = m.U[0] - D[0], ez = m.U[1] - D[1];
  const L = Math.hypot(ex, ez);
  return [L, -(ex * dD[0] + ez * dD[1]) / L];
}

export function montar(P: V2, al0: number, b: number, h: number, Q: V2, L0: number): Geo {
  const { D } = pontos({ P, b, h, U: [0, 0] }, al0);
  const ex = Q[0] - D[0], ez = Q[1] - D[1];
  const k = Math.hypot(ex, ez);
  return { P: [P[0], P[1]], b, h, U: [D[0] + (L0 * ex) / k, D[1] + (L0 * ez) / k] };
}

export function calibrar(m: Geo, al0: number, kAl: number, cAl: number, torque0: number): Monoshock {
  const [L, dl] = comprimento(m, al0);
  const ks = kAl / (dl * dl);
  return { ...m, ks, cs: cAl / (dl * dl), Llivre: L + torque0 / (ks * dl) };
}

export function torque(m: Monoshock, al: number, wal: number): number {
  const [L, dl] = comprimento(m, al);
  return (m.ks * (m.Llivre - L) - m.cs * dl * wal) * dl;
}

export function energia(m: Monoshock, al: number): number {
  const [L] = comprimento(m, al);
  return 0.5 * m.ks * (m.Llivre - L) ** 2;
}

/** Ao longo do curso: curso da roda, do amortecedor, relação de alavanca e taxa de roda (só a mola). */
export function curva(m: Monoshock, Lb: number, al0: number, alMin: number, alMax: number, n = 25) {
  const out = { curso: [] as number[], cursoAmort: [] as number[], relacao: [] as number[], taxa: [] as number[] };
  const [L0] = comprimento(m, al0);
  for (let i = 0; i <= n; i++) {
    const al = alMax + ((alMin - alMax) * i) / n;
    const [L, dl] = comprimento(m, al);
    const h = 1e-6;
    const dlp = comprimento(m, al + h)[1], dlm = comprimento(m, al - h)[1];
    const d2l = (dlp - dlm) / (2 * h);
    const lev = Lb * Math.cos(al);
    const kal = m.ks * dl * dl - m.ks * (m.Llivre - L) * d2l;
    out.curso.push((al0 - al) * Lb * Math.cos(al0));
    out.cursoAmort.push(L0 - L);
    out.relacao.push(dl / lev);
    out.taxa.push(kal / (lev * lev));
  }
  return out;
}
