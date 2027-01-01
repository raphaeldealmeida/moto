// P45: a injeção que trabalha. Nada atravessa nada, a agulha não fura a sede, a borboleta não toca o corpo, e a conta é a da E019.
import { describe, expect, it } from 'vitest';
import { ponto } from '../src/modelos/consumo';
import { entradaConsumo } from '../src/parametros';
import { ABERTURA_MAX, CILINDRO, COTAS_INJ, CURSO, CURSO_MANUAL, FIM_JATO, gota, grausPorMs, INDICE_MOLA_INJ, inicioJato, injetando, KMH_MAX, KMH_MIN, movimento, noDuto, noMotor, NOMES_INJ, PARTES_INJ, posMolaInj, poseInj, regime, subida, TEMPO_MANUAL, VALVULAS, VAZAO_ABERTO, type Movimento } from '../src/pecas/inj-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['injetor', 'corpo', 'bomba', 'motor'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/inj-${a}.glb`)]));
const molaEm = (ab: number) => { const v = posMolaInj(ab), t = new Float64Array(INDICE_MOLA_INJ.length * 3); INDICE_MOLA_INJ.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
function posta(nome: string, m: Movimento, ex: number, erro: P = [0, 0, 0]): Float64Array {
  const t = (nome === 'inj_mola' ? molaEm(m.agulha) : bruto.get(nome)!).slice(), { a, eixo, centro, o } = poseInj(nome, m, ex, m.fase / 40), c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < t.length; i += 3) {
    const x = t[i] - centro[0], y = t[i + 1] - centro[1], z = t[i + 2] - centro[2], q = eixo === 'z' ? [c * x - s * y, s * x + c * y, z] : [x, c * y - s * z, s * y + c * z];
    for (let k = 0; k < 3; k++) t[i + k] = q[k] + centro[k] + o[k] + erro[k];
  }
  return t;
}
/** Rosca e furo têm o mesmo raio a menos de 0,1 mm: a malha facetada raspa em poucos pontos. */
const LASCAS = 5;
function colisoes(m: Movimento, ex = 0, erro: Record<string, P> = {}, so = NOMES_INJ, fino = false): string[] {
  const nomes = so.filter((n) => !(ex > 0 && PARTES_INJ[n].gas)), out: string[] = [], z: P = [0, 0, 0];
  const S = new Map<string, Solido>(nomes.map((n) => [n, solido(posta(n, m, ex, erro[n]), fino ? 0.06 : 0.12, fino ? 0.4 : 2)]));
  for (const a of nomes) for (const b of nomes) if (a < b) { const n = penetra(S.get(a)!, z, S.get(b)!, z) + penetra(S.get(b)!, z, S.get(a)!, z); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); }
  return out;
}
const R = regime(KMH_MAX);

describe('injeção que trabalha (P45)', () => {
  it('os GLB trazem exatamente as peças da lista (a mola da agulha é gerada em código)', () => { expect([...bruto.keys(), 'inj_mola'].sort()).toEqual([...NOMES_INJ].sort()); });
  for (const [k, fase, abre] of [[1, 0, 0], [2, 45, 20], [3, 105, 40], [4, 330, 60], [5, 560, 80]]) it(`nada atravessa nada na posição ${k} de 5 (ciclo e borboleta)`, () => { expect(colisoes({ ...movimento(fase, R), borboleta: abre })).toEqual([]); });
  it('nem na vista explodida', () => { expect(colisoes(movimento(150, regime(0)), 1)).toEqual([]); });
  it('a borboleta gira de fechada a aberta, em 17 posições, sem tocar o corpo', () => { for (let a = 0; a <= ABERTURA_MAX; a += 5) expect(colisoes({ ...movimento(150, R), borboleta: a }, 0, {}, ['disco', 'eixo', 'polia', 'porca_eixo', 'corpo_borboleta', 'inj_tubo', 'inj_arruela', 'mola_borboleta', 'tmap', 'tps'])).toEqual([]); }, 30000);
  it('a agulha anda o curso desenhado sem furar a sede nem a bobina (amostra fina)', () => {
    for (const ab of [0, 0.25, 0.5, 0.75, 1]) expect(colisoes({ ...movimento(150, R), agulha: ab }, 0, {}, ['inj_agulha', 'inj_sede', 'inj_placa', 'inj_tubo', 'inj_nucleo', 'inj_mola', 'inj_bobina', 'gas_injetor'], true)).toEqual([]);
  }, 60000);
  it('o teste acusa: agulha 0,8 mm abaixo da sede, e borboleta 1 mm fora do lugar', () => {
    const fechada = { ...movimento(150, R), agulha: 0 };
    expect(colisoes(fechada, 0, { inj_agulha: [0.57, -0.57, 0] }, ['inj_agulha', 'inj_sede'], true).join()).toContain('inj_agulha × inj_sede');
    expect(colisoes({ ...fechada, borboleta: 3 }, 0, { disco: [0, 1, 0] }, ['corpo_borboleta', 'disco']).join()).toContain('corpo_borboleta × disco');
  });
  it('gasolina e ar por ciclo são os da conta da E019', () => {
    const e = entradaConsumo();
    for (const k of [KMH_MIN, 90, KMH_MAX]) { const r = regime(k), v = k / 3.6, vazao = v / ponto(e, v).economia; expect(r.gasolina).toBeCloseTo((vazao * 1e9 * 120) / r.rpm, 9); expect(r.enchimento).toBeLessThanOrEqual(1); }
    expect(regime(KMH_MIN).gasolina).toBeGreaterThan(regime(0).gasolina); expect(regime(0).rpm).toBeCloseTo(1500, 0);
  });
  it('mais tempo aberto, mais gasolina, e o tempo cabe na faixa do manual', () => {
    let antes = 0; for (const k of [0, 70, 80, 90, 100, 105]) { const r = regime(k); expect(r.tempo).toBeCloseTo(r.gasolina / VAZAO_ABERTO, 9); expect(r.tempo).toBeGreaterThan(antes); antes = r.tempo; expect(r.tempo).toBeGreaterThanOrEqual(TEMPO_MANUAL[0]); expect(r.tempo).toBeLessThanOrEqual(TEMPO_MANUAL[1]); }
  });
  it('um jato só por ciclo (duas voltas), que acaba quando a admissão começa e entra no mesmo ciclo', () => {
    for (const k of [0, 90, 105]) {
      const r = regime(k); let abre = 0, dentro = 0; const N = 7200;
      for (let i = 0; i < N; i++) { const f = i / 10, a = injetando(f, r), b = injetando(f + 0.1, r); if (!a && b) abre++; if (a) dentro++; }
      expect(abre).toBe(1); expect((dentro / N) * r.ciclo).toBeCloseTo(r.tempo, 0); expect(inicioJato(r) + r.tempo * grausPorMs(r)).toBeCloseTo(FIM_JATO, 9);
      for (const i of [0, 20, 40]) expect(gota(i, 41, VALVULAS.adm[1] + 1, r)?.onde).toBe('cilindro');   // a válvula fechou de novo: nada ficou no duto
      expect(subida(FIM_JATO + 5, r)).toBe(0); expect(subida(FIM_JATO - 10, r)).toBe(1);
    }
  });
  it('as gotas ficam dentro do duto e do cilindro, atrás do corte e acima do pistão', () => {
    for (const k of [0, 90, 105]) for (let fase = 0; fase < 720; fase += 5) for (let i = 0; i < 120; i++) {
      const g = gota(i, 120, fase, regime(k)); if (!g) continue; const [x, y, z] = noMotor(g.em), topo = CILINDRO.pistao - movimento(fase, regime(k)).pistao;
      expect(z).toBeLessThan(0);
      if (g.onde === 'voo' || g.onde === 'espera') noDuto(g.em, 0.5).forEach((v, j) => expect(v).toBeCloseTo(g.em[j], 6));
      if (g.onde === 'cilindro' || y < CILINDRO.teto - 2) { expect(Math.hypot(x - CILINDRO.x, z)).toBeLessThan(CILINDRO.r); expect(y).toBeGreaterThan(topo); }
    }
  });
  it('o curso desenhado é maior que o do manual e a tela diz isso; o que não tem fonte aparece como suposto', () => {
    expect(CURSO).toBeGreaterThan(CURSO_MANUAL); expect(COTAS_INJ.find((c) => c.o === 'Curso da agulha')!.fonte).toContain('1,6'); expect(COTAS_INJ.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(8);
  });
});
