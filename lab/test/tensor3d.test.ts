// P77: o tensor por dentro. Nada atravessa nada, no curso todo e ao separar; o sentido é o dos manuais; a fita não muda de comprimento.
import { describe, expect, it } from 'vitest';
import { PARTES_VALV, COTAS_VALV } from '../src/pecas/valv-viva';
import { arcoDoGiro, COMPRIMENTO, CURSO_T, EIXO_T, emCenaT, estadoEm, faseEm, FITA, GIRO_E, giroDoParafuso, INDICE_FITA, linhaDaFita, noLugarT, PARTES_T, PASSO_T, poseT, posFita, PRONTO, raioDaFita, separarT, T, type EstadoT, type PoseT, X_PLACA } from '../src/pecas/tensor-vivo';
import { pecasDoGlb, penetra, solido, type P } from './glb';

const bruto = new Map([...pecasDoGlb('../public/pecas/detalhado/valv-comando.glb'), ...pecasDoGlb('../public/pecas/detalhado/valv-motor.glb')]);
const fita = (d: number) => { const v = posFita(d), t = new Float64Array(INDICE_FITA.length * 3); INDICE_FITA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
const posta = (nome: string, p: PoseT, d: number) => { const t = (nome === 'mola_tensor' ? fita(d) : bruto.get(nome)!).slice(); for (let i = 0; i < t.length; i += 3) { const q = noLugarT([t[i], t[i + 1], t[i + 2]], p); t[i] = q[0]; t[i + 1] = q[1]; t[i + 2] = q[2]; } return t; };
/** Facetas de rosca e furo quase do mesmo raio raspam em poucos pontos. */
const LASCAS = 5, z: P = [0, 0, 0];
function colisoes(poses: Record<string, PoseT>, d: number, fixas: string[] = []): string[] {
  const nomes = Object.keys(poses), S = new Map([...nomes.map((n) => [n, solido(posta(n, poses[n], d), 0.09, 1.2)] as const), ...fixas.map((n) => [n, solido(bruto.get(n)!, 0.09, 1.2)] as const)]), out: string[] = [], todas = [...S.keys()];
  for (const a of nomes) for (const b of todas) if (a !== b && (fixas.includes(b) || a < b)) { const n = penetra(S.get(a)!, z, S.get(b)!, z) + penetra(S.get(b)!, z, S.get(a)!, z); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); } return out;
}
const todas = (f: (n: string) => PoseT, sem: string[] = []) => Object.fromEntries(PARTES_T.filter((n) => !sem.includes(n)).map((n) => [n, f(n)]));
const em = (e: EstadoT) => todas((n) => poseT(n, e), PARTES_T.filter((n) => !emCenaT(n, e))), VIZINHAS = ['guia_movel', 'cilindro'];

describe('tensor da corrente do comando por dentro (P77)', () => {
  it('nada atravessa nada em 13 posições do curso, com a chave antes e o tampão no fim', () => {
    const erros: string[] = []; for (let i = 0; i <= 12; i++) { const d = (CURSO_T * i) / 12; erros.push(...colisoes(em({ d, chave: i ? 1 : 0, tampa: i === 12 ? 1 : 0 }), d, VIZINHAS).map((x) => `${d}: ${x}`)); } expect(erros).toEqual([]);
  }, 60000);
  it('nem ao separar, em 40 pontos do caminho', () => { const erros: string[] = []; for (let i = 0; i <= 40; i++) { const u = i / 40; erros.push(...colisoes(todas((n) => separarT(n, u), ['chave_tensor']), CURSO_T, VIZINHAS).map((x) => `${u}: ${x}`)); } expect(erros).toEqual([]); }, 120000);
  it('o teste acusa: haste avançada sem o parafuso girar, haste girada na placa, e haste passando da guia', () => {
    const p = em(PRONTO); expect(colisoes({ ...p, haste_tensor: { ...p.haste_tensor, x: CURSO_T + PASSO_T / 2 } }, CURSO_T).join()).toContain('haste_tensor × parafuso_tensor');
    expect(colisoes({ ...p, haste_tensor: { ...p.haste_tensor, giro: Math.PI / 2 }, parafuso_tensor: { ...p.parafuso_tensor, giro: p.parafuso_tensor.giro + Math.PI / 2 } }, CURSO_T).join()).toContain('haste_tensor × placa_tensor');
    expect(colisoes({ ponta_tensor: { ...p.ponta_tensor, x: CURSO_T + 1 } }, CURSO_T, VIZINHAS).join()).toContain('guia_movel');
  });
  it('no horário, visto de fora, a haste recolhe, como mandam os manuais; e a ponta encosta na guia no fim do curso', () => {
    // De fora se olha para +X. Horário para quem olha para +X é giro positivo em volta do X (regra da mão direita).
    expect(giroDoParafuso(0) - giroDoParafuso(CURSO_T)).toBeGreaterThan(0); expect(giroDoParafuso(PASSO_T)).toBeCloseTo(-2 * Math.PI, 9);
    const maior = (n: string) => bruto.get(n)!.reduce((m, x, i) => (i % 3 ? m : Math.max(m, x)), -Infinity); let perto = Infinity; const g = bruto.get('guia_movel')!; for (let i = 0; i < g.length; i += 3) if (Math.abs(g[i + 1] + 106) < 4) perto = Math.min(perto, g[i]);
    expect(perto - maior('ponta_tensor') - CURSO_T).toBeGreaterThan(-0.05); expect(perto - maior('ponta_tensor') - CURSO_T).toBeLessThan(0.6);
  });
  it('a fita guarda o comprimento, não se atravessa, e perde uma volta por volta do parafuso', () => {
    for (let d = 0; d <= CURSO_T; d += 0.5) { const f = raioDaFita(d); expect(Math.abs(f.L - COMPRIMENTO) / COMPRIMENTO).toBeLessThan(0.002); for (let v = 0; v + 1 <= f.n; v += 0.05) expect(f.r(v) - f.r(v + 1), `${d} ${v}`).toBeGreaterThan(FITA.grossa); expect(linhaDaFita(d).flat().every(Number.isFinite)).toBe(true); }
    expect(raioDaFita(0).n - raioDaFita(PASSO_T).n).toBeCloseTo(1, 9); expect(posFita(0).length).toBe(posFita(CURSO_T).length);
  });
  it('o tempo: a chave só sai com a haste parada, o tampão só entra depois, e nada salta', () => {
    let a = estadoEm(0); for (let t = 0; t < T.volta - 0.01; t += 0.02) { const b = estadoEm(t); if (b.d > 0) expect(b.chave).toBe(1); if (b.tampa > 0) expect(b.d).toBe(CURSO_T); expect(b.d - a.d).toBeGreaterThanOrEqual(0); expect(b.d - a.d).toBeLessThan(0.08); a = b; } expect(a).toEqual(PRONTO); expect([0, 3, 6, 9, 14].map(faseEm)).toEqual(['chave', 'saindo', 'avanca', 'segura', 'pronto']);
    for (const n of PARTES_T) { const s = separarT(n, 0), p = poseT(n); expect(s.x).toBeCloseTo(p.x, 9); expect(s.giro).toBeCloseTo(p.giro, 9); expect(PARTES_VALV[n], n).toBeDefined(); }
  });
  it('P79: a seta do giro parece curva de onde a página olha, e aponta no anti-horário visto de fora, de qualquer lado', () => {
    const un = (v: P): P => { const l = Math.hypot(...v); return v.map((x) => x / l) as P; }, cruz = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], esc = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const de of [[-0.38, 0.24, 1], [-1, 0.2, 0.3], [-0.8, 0.25, 0.7], [0.62, 0.2, 0.9], [0.05, 0.07, 1], [0.25, 1, 0.35], [1, 0, 0.1], [-0.4, 0.3, -0.9]] as P[]) {
      const d = un(de), olho = d.map((x) => -x) as P, p = arcoDoGiro(olho), r = un(cruz([0, 1, 0], d)), u = cruz(d, r), tela = p.map((q) => [esc(q as P, r), esc(q as P, u)]), faixa = (k: number) => Math.max(...tela.map((q) => q[k])) - Math.min(...tela.map((q) => q[k]));
      let giro = 0; for (let i = 1; i < p.length; i++) { const a = Math.atan2(p[i - 1][2] - EIXO_T[2], p[i - 1][1] - EIXO_T[1]), b = Math.atan2(p[i][2] - EIXO_T[2], p[i][1] - EIXO_T[1]); giro += ((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; }
      const menor = Math.min(faixa(0), faixa(1)) / Math.max(faixa(0), faixa(1)); expect(menor, `${de}`).toBeGreaterThan(0.4); expect(giro, `${de}`).toBeLessThan(-Math.PI); expect(Math.sign(giro)).toBe(Math.sign(giroDoParafuso(1)));
      for (const q of p) expect(q[0]).toBeLessThan(EIXO_T[0] - 10.5);   // atrás do flange, sem entrar nele
    }
  });
  it('P79: no corte da lente, o furo da placa e a haste têm os mesmos dois lados retos, e a haste não cabe girada', () => {
    /** Raio da seção em X = X_PLACA em 72 direções em volta do eixo: o contorno mais de fora, ou o mais de dentro. */
    const secao = (nome: string, fora: boolean) => {
      const t = bruto.get(nome)!, seg: [number, number][][] = []; for (let i = 0; i < t.length; i += 9) { const c: [number, number][] = []; for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) { const xa = t[i + a] - X_PLACA, xb = t[i + b] - X_PLACA; if (xa * xb < 0) { const k = xa / (xa - xb); c.push([t[i + a + 1] + k * (t[i + b + 1] - t[i + a + 1]) - EIXO_T[1], t[i + a + 2] + k * (t[i + b + 2] - t[i + a + 2]) - EIXO_T[2]]); } } if (c.length === 2) seg.push(c); }
      return Array.from({ length: 72 }, (_, j) => { const q = ((j + 0.37) * Math.PI) / 36, c = Math.cos(q), s = Math.sin(q), rs: number[] = []; for (const [[y0, z0], [y1, z1]] of seg) { const d0 = c * z0 - s * y0, d1 = c * z1 - s * y1; if (d0 * d1 > 0 || d0 === d1) continue; const k = d0 / (d0 - d1), r = c * (y0 + k * (y1 - y0)) + s * (z0 + k * (z1 - z0)); if (r > 0) rs.push(r); } return fora ? Math.max(...rs) : Math.min(...rs); });
    };
    const furo = secao('placa_tensor', false), haste = secao('haste_tensor', true); expect(furo.every(Number.isFinite)).toBe(true); expect(Math.min(...haste)).toBeGreaterThan(0);
    for (let j = 0; j < 72; j++) expect(furo[j] - haste[j], `${j * 5}°`).toBeGreaterThan(0.02);                                                    // no lugar, cabe
    for (const passo of [4, 9, 18]) expect(furo.some((r, j) => r < haste[(j + passo) % 72] - 0.1), `girada ${passo * 5}°`).toBe(true);            // girada 20, 45 ou 90 graus, não cabe
    expect(Math.max(...furo) - Math.min(...furo)).toBeGreaterThan(0.6);
  });
  /** Vértices da peça em [ao longo do eixo, ao longo da lâmina, através dela], com a lâmina girada de GIRO_E em volta do eixo. */
  const noPlanoDaChave = (nome: string, giro = GIRO_E) => { const t = bruto.get(nome)!, c = Math.cos(giro), s = Math.sin(giro), out: P[] = []; for (let i = 0; i < t.length; i += 3) { const u = t[i + 2] - EIXO_T[2], w = EIXO_T[1] - t[i + 1]; out.push([t[i] - EIXO_T[0], u * c + w * s, w * c - u * s]); } return out; };
  it('P113: a estrela do fundo, a chave, o rasgo do parafuso e a ponta de dentro da fita estão no mesmo ângulo, girado 30° como na foto 2', () => {
    expect(GIRO_E).toBeCloseTo(-Math.PI / 6, 9);
    const fim = linhaDaFita(0).at(-1)!, meia = (x: number) => Math.abs(Math.sin(x)); expect(meia(Math.atan2(fim[1], fim[0]) - GIRO_E)).toBeLessThan(1e-6);
    // No parafuso, as paredes do rasgo estão a 0,55 mm do plano da lâmina; no corpo, as do rasgo da estrela, a 0,65. Sem o giro, não.
    const parede = (nome: string, meiaLargura: number, giro?: number) => noPlanoDaChave(nome, giro).filter(([x, l, a]) => x < -4.5 && x > -7.2 && Math.abs(l) > 1.2 && Math.abs(Math.abs(a) - meiaLargura) < 0.005).length;
    const corpo = (giro?: number) => noPlanoDaChave('tensor', giro).filter(([x, l, a]) => x < -4.5 && x > -7.2 && Math.abs(l) > 4.7 && Math.abs(l) < 5.4 && Math.abs(Math.abs(a) - 0.65) < 0.01).length;
    expect(parede('parafuso_tensor', 0.55)).toBeGreaterThan(4); expect(parede('parafuso_tensor', 0.55, 0)).toBe(0); expect(corpo()).toBeGreaterThan(4); expect(corpo(0)).toBe(0);
  });
  it('as cotas do manual estão na chave, e o que não tem fonte aparece como suposto', () => {
    const t = noPlanoDaChave('chave_tensor'), faixa = (k: number) => Math.max(...t.map((p) => p[k])) - Math.min(...t.map((p) => p[k])); expect(faixa(0)).toBeCloseTo(18, 1); expect(faixa(1)).toBeCloseTo(8.5, 1); expect(faixa(2)).toBeLessThan(1);
    for (const o of ['Tensor por dentro', 'Quanto a haste avança']) expect(COTAS_VALV.find((c) => c.o === o)?.origem, o).toBe('suposto');
  });
});
