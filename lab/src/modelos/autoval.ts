// Autovalores de matriz real não simétrica: balanceamento, Hessenberg por eliminação e QR de Francis com
// deslocamento duplo (balanc/elmhes/hqr do EISPACK). Espelho de ref/modelos/autoval.py: mesma conta, na mesma ordem.

function balancear(a: number[][]) {
  const n = a.length, radix = 2, sqrdx = radix * radix;
  let feito = false;
  while (!feito) {
    feito = true;
    for (let i = 0; i < n; i++) {
      let r = 0, c = 0;
      for (let j = 0; j < n; j++) if (j !== i) { c += Math.abs(a[j][i]); r += Math.abs(a[i][j]); }
      if (c !== 0 && r !== 0) {
        let g = r / radix, f = 1;
        const s = c + r;
        while (c < g) { f *= radix; c *= sqrdx; }
        g = r * radix;
        while (c > g) { f /= radix; c /= sqrdx; }
        if ((c + r) / f < 0.95 * s) {
          feito = false;
          g = 1 / f;
          for (let j = 0; j < n; j++) a[i][j] *= g;
          for (let j = 0; j < n; j++) a[j][i] *= f;
        }
      }
    }
  }
}

function hessenberg(a: number[][]) {
  const n = a.length;
  for (let m = 1; m < n - 1; m++) {
    let x = 0, i = m;
    for (let j = m; j < n; j++) if (Math.abs(a[j][m - 1]) > Math.abs(x)) { x = a[j][m - 1]; i = j; }
    if (i !== m) {
      for (let j = m - 1; j < n; j++) { const tmp = a[i][j]; a[i][j] = a[m][j]; a[m][j] = tmp; }
      for (let j = 0; j < n; j++) { const tmp = a[j][i]; a[j][i] = a[j][m]; a[j][m] = tmp; }
    }
    if (x !== 0) {
      for (i = m + 1; i < n; i++) {
        let y = a[i][m - 1];
        if (y !== 0) {
          y /= x;
          a[i][m - 1] = y;
          for (let j = m; j < n; j++) a[i][j] -= y * a[m][j];
          for (let j = 0; j < n; j++) a[j][m] += y * a[j][i];
        }
      }
    }
  }
  for (let i = 2; i < n; i++) for (let j = 0; j < i - 1; j++) a[i][j] = 0;
}

function hqr(a: number[][]): [number[], number[]] {
  const n = a.length;
  const wr = new Array(n).fill(0), wi = new Array(n).fill(0);
  let anorm = 0;
  for (let i = 0; i < n; i++) for (let j = Math.max(i - 1, 0); j < n; j++) anorm += Math.abs(a[i][j]);
  let nn = n - 1, t = 0;
  let p = 0, q = 0, r = 0, s = 0, w = 0, x = 0, y = 0, z = 0;
  while (nn >= 0) {
    let its = 0;
    for (;;) {
      let l = nn;
      while (l >= 1) {
        s = Math.abs(a[l - 1][l - 1]) + Math.abs(a[l][l]);
        if (s === 0) s = anorm;
        if (Math.abs(a[l][l - 1]) + s === s) { a[l][l - 1] = 0; break; }
        l--;
      }
      x = a[nn][nn];
      if (l === nn) { wr[nn] = x + t; wi[nn] = 0; nn--; break; }
      y = a[nn - 1][nn - 1];
      w = a[nn][nn - 1] * a[nn - 1][nn];
      if (l === nn - 1) {
        p = 0.5 * (y - x);
        q = p * p + w;
        z = Math.sqrt(Math.abs(q));
        x += t;
        if (q >= 0) {
          z = p + (p >= 0 ? z : -z);
          wr[nn - 1] = wr[nn] = x + z;
          if (z !== 0) wr[nn] = x - w / z;
          wi[nn - 1] = wi[nn] = 0;
        } else {
          wr[nn - 1] = wr[nn] = x + p;
          wi[nn - 1] = -z;
          wi[nn] = z;
        }
        nn -= 2;
        break;
      }
      if (its === 60) throw new Error('QR não convergiu');
      if (its === 10 || its === 20) {
        t += x;
        for (let i = 0; i <= nn; i++) a[i][i] -= x;
        s = Math.abs(a[nn][nn - 1]) + Math.abs(a[nn - 1][nn - 2]);
        y = x = 0.75 * s;
        w = -0.4375 * s * s;
      }
      its++;
      let m = nn - 2;
      while (m >= l) {
        z = a[m][m];
        r = x - z;
        s = y - z;
        p = (r * s - w) / a[m + 1][m] + a[m][m + 1];
        q = a[m + 1][m + 1] - z - r - s;
        r = a[m + 2][m + 1];
        s = Math.abs(p) + Math.abs(q) + Math.abs(r);
        p /= s; q /= s; r /= s;
        if (m === l) break;
        const u = Math.abs(a[m][m - 1]) * (Math.abs(q) + Math.abs(r));
        const v = Math.abs(p) * (Math.abs(a[m - 1][m - 1]) + Math.abs(z) + Math.abs(a[m + 1][m + 1]));
        if (u + v === v) break;
        m--;
      }
      for (let i = m; i < nn - 1; i++) {
        a[i + 2][i] = 0;
        if (i !== m) a[i + 2][i - 1] = 0;
      }
      for (let k = m; k <= nn - 1; k++) {
        if (k !== m) {
          p = a[k][k - 1];
          q = a[k + 1][k - 1];
          r = 0;
          if (k + 1 !== nn) r = a[k + 2][k - 1];
          x = Math.abs(p) + Math.abs(q) + Math.abs(r);
          if (x !== 0) { p /= x; q /= x; r /= x; }
        }
        s = Math.sqrt(p * p + q * q + r * r);
        if (p < 0) s = -s;
        if (s !== 0) {
          if (k === m) { if (l !== m) a[k][k - 1] = -a[k][k - 1]; } else a[k][k - 1] = -s * x;
          p += s;
          x = p / s; y = q / s; z = r / s; q /= p; r /= p;
          for (let j = k; j <= nn; j++) {
            p = a[k][j] + q * a[k + 1][j];
            if (k + 1 !== nn) { p += r * a[k + 2][j]; a[k + 2][j] -= p * z; }
            a[k + 1][j] -= p * y;
            a[k][j] -= p * x;
          }
          const mmin = nn < k + 3 ? nn : k + 3;
          for (let i = l; i <= mmin; i++) {
            p = x * a[i][k] + y * a[i][k + 1];
            if (k + 1 !== nn) { p += z * a[i][k + 2]; a[i][k + 2] -= p * r; }
            a[i][k + 1] -= p * q;
            a[i][k] -= p;
          }
        }
      }
    }
  }
  return [wr, wi];
}

const arred9 = (v: number) => Math.round(v * 1e9) / 1e9;

/** Autovalores de A, como pares [real, imaginária], do maior real para o menor. */
export function autovalores(A: number[][]): [number, number][] {
  const a = A.map((r) => r.map(Number));
  balancear(a);
  hessenberg(a);
  const [wr, wi] = hqr(a);
  const pares = wr.map((v, i) => [v, wi[i]] as [number, number]);
  return pares.sort((p1, p2) => (arred9(p2[0]) - arred9(p1[0])) || (p2[1] - p1[1]));
}
