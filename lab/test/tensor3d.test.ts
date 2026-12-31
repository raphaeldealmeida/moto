// P77: o tensor por dentro. Nada atravessa nada, no curso todo e ao separar; o sentido é o dos manuais; a fita não muda de comprimento.
import { describe, expect, it } from 'vitest';
import { PARTES_VALV, COTAS_VALV } from '../src/pecas/valv-viva';
import { COMPRIMENTO, CURSO_T, emCenaT, estadoEm, faseEm, FITA, giroDoParafuso, INDICE_FITA, linhaDaFita, noLugarT, PARTES_T, PASSO_T, poseT, posFita, PRONTO, raioDaFita, separarT, T, type EstadoT, type PoseT } from '../src/pecas/tensor-vivo';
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
  it('as cotas do manual estão na chave, e o que não tem fonte aparece como suposto', () => {
    const t = bruto.get('chave_tensor')!, faixa = (k: number) => { let a = Infinity, b = -Infinity; for (let i = k; i < t.length; i += 3) { a = Math.min(a, t[i]); b = Math.max(b, t[i]); } return b - a; }; expect(faixa(0)).toBeCloseTo(18, 1); expect(faixa(2)).toBeCloseTo(8.5, 1);
    for (const o of ['Tensor por dentro', 'Quanto a haste avança']) expect(COTAS_VALV.find((c) => c.o === o)?.origem, o).toBe('suposto');
  });
});
