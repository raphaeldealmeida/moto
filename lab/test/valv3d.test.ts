// P49: o comando de válvulas que trabalha. Nada atravessa nada; o rolete roda encostado no ressalto sem furar; a altura do ressalto e
// os ângulos são os do manual; o comando dá uma volta a cada duas do virabrequim; e as válvulas não tocam o pistão nem uma à outra.
import { describe, expect, it } from 'vitest';
import { VALVULAS } from '../src/pecas/inj-viva';
import { ALTURA, ateOPistao, batida, COTAS_VALV, D, DENTES_COMANDO, DENTES_VIRABREQUIM, descida, elo, ELOS, FOLGA, GRAUS_POR_DENTE, INDICE_MOLAS, LADOS, LEVANTAMENTO, NOMES_VALV, PARTES_VALV, PASSO, posMolas, poseValv, RAIO_ROLETE, tempoDoCiclo, Z_CORRENTE, type EstadoValv, type LadoId } from '../src/pecas/valv-viva';
import { CURSO_T, INDICE_FITA, noLugarT, posFita } from '../src/pecas/tensor-vivo';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['comando', 'valvulas', 'motor'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/valv-${a}.glb`)]));
const molasEm = (id: LadoId, ab: number) => { const v = posMolas(id, ab), t = new Float64Array(INDICE_MOLAS.length * 3); INDICE_MOLAS.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
const fita = () => { const v = posFita(CURSO_T), t = new Float64Array(INDICE_FITA.length * 3); INDICE_FITA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
/** A chave do tensor sai da moto depois de montar: só `tensor3d.test.ts` a confere. */
const FIXAS = NOMES_VALV.filter((n) => PARTES_VALV[n].anda !== 'elo' && n !== 'chave_tensor'), TODAS = [...FIXAS, ...Array.from({ length: ELOS }, (_, i) => `elo:${i}`)];
function posta(nome: string, e: EstadoValv, erro: P = [0, 0, 0]): Float64Array {
  if (nome.startsWith('elo:')) {
    const i = Number(nome.slice(4)), q = elo(i, e.f), ex = PARTES_VALV.elo_par.ex, k = e.ex ?? 0, t = bruto.get(i % 2 ? 'elo_impar' : 'elo_par')!.slice(), c = Math.cos(q.a), s = Math.sin(q.a);
    for (let j = 0; j < t.length; j += 3) { const x = t[j], y = t[j + 1]; t[j] = c * x - s * y + q.em[0] + ex[0] * k + erro[0]; t[j + 1] = s * x + c * y + q.em[1] + ex[1] * k + erro[1]; t[j + 2] += Z_CORRENTE + ex[2] * k + erro[2]; }
    return t;
  }
  const { lado } = PARTES_VALV[nome], t = (nome.startsWith('molas_') ? molasEm(lado!, LADOS[lado!].abertura(e.f)) : nome === 'mola_tensor' ? fita() : bruto.get(nome)!).slice(), { a, centro, o, x: rx } = poseValv(nome, e), c = Math.cos(a), s = Math.sin(a);
  if (PARTES_VALV[nome].anda === 'tensor') { for (let i = 0; i < t.length; i += 3) { const p = noLugarT([t[i], t[i + 1], t[i + 2]], { x: 0, giro: rx ?? 0, abre: 1 }); for (let k = 0; k < 3; k++) t[i + k] = p[k] + o[k] + erro[k]; } return t; }
  for (let i = 0; i < t.length; i += 3) { const x = t[i] - centro[0], y = t[i + 1] - centro[1]; t[i] = c * x - s * y + centro[0] + o[0] + erro[0]; t[i + 1] = s * x + c * y + centro[1] + o[1] + erro[1]; t[i + 2] += centro[2] + o[2] + erro[2]; }
  return t;
}
/** Rosca e furo quase do mesmo raio: a malha facetada raspa em poucos pontos. */
const LASCAS = 5;
function colisoes(e: EstadoValv, so = TODAS, erro: Record<string, P> = {}, fino = false): string[] {
  const out: string[] = [], z: P = [0, 0, 0], S = new Map<string, Solido>(so.map((n) => [n, solido(posta(n, e, erro[n]), fino ? 0.06 : 0.12, fino ? 0.5 : 2)]));
  for (const a of so) for (const b of so) if (a < b) { const n = penetra(S.get(a)!, z, S.get(b)!, z) + penetra(S.get(b)!, z, S.get(a)!, z); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); }
  return out;
}

describe('comando de válvulas que trabalha (P49)', () => {
  it('os GLB trazem exatamente as peças da lista (as molas são geradas em código)', () => { expect([...bruto.keys(), 'molas_adm', 'molas_esc', 'mola_tensor'].sort()).toEqual([...NOMES_VALV].sort()); });
  for (const f of [0, 105, 200, 360, 470, 612]) it(`nada atravessa nada a ${f} graus (${tempoDoCiclo(f)})`, () => { expect(colisoes({ f })).toEqual([]); }, 60000);
  it('nem na vista explodida', () => { expect(colisoes({ f: 360, ex: 1 })).toEqual([]); }, 60000);
  it('o comando dá uma volta inteira com o rolete encostado, sem furar o ressalto (a cada 10 graus, amostra fina)', () => {
    for (const id of ['adm', 'esc'] as const) for (let f = 0; f < 720; f += 10) {
      expect(colisoes({ f }, [`ressalto_${id}`, `rolete_${id}`, `balancim_${id}`, 'eixo_comando'], {}, true)).toEqual([]);
      // Encosta mesmo: do centro do rolete até o contorno do ressalto há exatamente o raio dele.
      const l = LADOS[id], [cx, cy] = l.rolete(f), a = (-f / 2) * (Math.PI / 180), P = l.perfil(2880).map(([x, y]) => Math.hypot(x * Math.cos(a) - y * Math.sin(a) - cx, x * Math.sin(a) + y * Math.cos(a) - cy));
      expect(Math.min(...P)).toBeCloseTo(RAIO_ROLETE, 2);
    }
  }, 120000);
  it('o trem de válvulas anda sem se tocar, em 24 posições', () => { const so = FIXAS.filter((n) => ['trem', 'comando'].includes(PARTES_VALV[n].grupo) || n === 'pistao' || n.startsWith('torre')); for (let f = 0; f < 720; f += 30) expect(colisoes({ f }, so)).toEqual([]); }, 120000);
  it('a corrente engrena nas duas rodas em um passo inteiro, sem atravessar dente nem guia', () => {
    const so = TODAS.filter((n) => n.startsWith('elo:') || ['roda_comando', 'roda_virabrequim', 'guia_movel', 'guia_fixa', 'cabecote', 'cilindro'].includes(n)), umPasso = 360 / DENTES_VIRABREQUIM;
    for (let k = 0; k < 4; k++) expect(colisoes({ f: 40 + (umPasso * k) / 4 }, so)).toEqual([]);
  }, 120000);
  it('o teste acusa: válvula 3 mm fora do lugar, rolete 0,5 mm baixo e roda meio dente adiantada', () => {
    expect(colisoes({ f: 105 }, ['valvulas_adm', 'cabecote', 'guias_adm'], { valvulas_adm: [3, 0, 0] }).length).toBeGreaterThan(0);
    expect(colisoes({ f: 105 }, ['rolete_adm', 'ressalto_adm'], { rolete_adm: [0, -0.5, 0] }, true).join()).toContain('ressalto_adm × rolete_adm');
    expect(colisoes({ f: 0 }, TODAS.filter((n) => n.startsWith('elo:') || n === 'roda_comando'), { roda_comando: [0, 3, 0] }).length).toBeGreaterThan(0);
  });
  it('a altura do ressalto é a do manual, na conta e na peça', () => {
    expect(ALTURA.adm).toBeCloseTo(30.34, 9); expect(ALTURA.esc).toBeCloseTo(30.29, 9);
    for (const id of ['adm', 'esc'] as const) {
      expect(LADOS[id].altura()).toBeCloseTo(ALTURA[id], 3); const t = bruto.get(`ressalto_${id}`)!; let m = 0;
      for (let k = 0; k < 180; k++) { const a = (Math.PI * k) / 180, d: number[] = []; for (let i = 0; i < t.length; i += 3) d.push(t[i] * Math.cos(a) + t[i + 1] * Math.sin(a)); m = Math.max(m, d.reduce((x, y) => Math.max(x, y)) - d.reduce((x, y) => Math.min(x, y))); }
      expect(Math.abs(m - ALTURA[id])).toBeLessThan(0.02);
      expect(Math.max(...LADOS[id].perfil().map((q) => Math.hypot(...q)))).toBeLessThan(17.5);   // passa pelo furo do rolamento de 35 mm
    }
  });
  it('as válvulas abrem e fecham nos ângulos do manual, com um grau de margem, e nunca as duas juntas', () => {
    for (const id of ['adm', 'esc'] as const) {
      const l = LADOS[id], abertos: number[] = []; for (let f = -360; f < 360; f += 0.25) if (l.abertura(f) > 0) abertos.push(f);
      expect(Math.abs(abertos[0] - VALVULAS[id][0])).toBeLessThanOrEqual(1); expect(Math.abs(abertos[abertos.length - 1] - VALVULAS[id][1])).toBeLessThanOrEqual(1);
      expect(Math.max(...abertos.map((f) => l.abertura(f)))).toBeCloseTo(LEVANTAMENTO, 6);
    }
    for (let f = 0; f < 720; f++) expect(Math.min(LADOS.adm.abertura(f), LADOS.esc.abertura(f))).toBe(0);
    expect(VALVULAS.adm).toEqual([0, 210]); expect(VALVULAS.esc).toEqual([-215, 0]);
  });
  it('a folga entre o parafuso e a haste, com o comando na parte redonda, é a do manual', () => {
    for (const id of ['adm', 'esc'] as const) { expect(LADOS[id].ponta(360)).toBe(0); expect(LADOS[id].abertura(360)).toBe(0); expect(LADOS[id].abertura(360, -0.05)).toBeCloseTo(0.05, 9); expect(LADOS[id].abertura(100 * (id === 'adm' ? 1 : -1), FOLGA[id] + 0.2)).toBeLessThan(LADOS[id].abertura(100 * (id === 'adm' ? 1 : -1))); }
    expect(FOLGA.adm).toBeCloseTo(0.05, 9); expect(FOLGA.esc).toBeCloseTo(0.08, 9);
  });
  it('uma volta do comando a cada duas do virabrequim, e a corrente anda junto', () => {
    expect(DENTES_COMANDO).toBe(2 * DENTES_VIRABREQUIM); expect(poseValv('roda_comando', { f: 720 }).a).toBeCloseTo(-2 * Math.PI, 9); expect(poseValv('virabrequim', { f: 720 }).a).toBeCloseTo(-4 * Math.PI, 9);
    const a = elo(0, 360), b = elo(DENTES_VIRABREQUIM, 0); expect(a.em[0]).toBeCloseTo(b.em[0], 6); expect(a.em[1]).toBeCloseTo(b.em[1], 6);
    for (let i = 0; i < ELOS; i++) { const p = elo(i, 33).em, q = elo(i + 1, 33).em; expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeGreaterThan(PASSO * 0.94); expect(p[1]).toBeGreaterThan(-D - 20); }
  });
  it('as válvulas nunca chegam ao pistão no tempo certo; com a corrente bem fora do lugar, chegam (só neste desenho)', () => {
    for (let f = 0; f < 720; f++) for (const id of ['adm', 'esc'] as const) expect(ateOPistao(id, f)).toBeGreaterThan(0.5);
    expect(batida(0)).toBeNull(); expect([1, 2, 3, 4, 5].some((n) => batida(n) !== null)).toBe(true); expect(GRAUS_POR_DENTE).toBeCloseTo(21.18, 2); expect(descida(180)).toBeCloseTo(49, 9);
  });
  it('a mola fica entre a livre e a esmagada, e encurta o que a válvula desce', () => {
    const alto = (ab: number) => { const v = posMolas('adm', ab), u = LADOS.adm.u, d: number[] = []; for (let i = 0; i < v.length; i += 3) d.push(v[i] * u[0] + v[i + 1] * u[1]); return Math.max(...d) - Math.min(...d); };
    expect(alto(0)).toBeLessThan(38.9); expect(alto(0) - alto(LEVANTAMENTO)).toBeCloseTo(LEVANTAMENTO, 3);
  });
  it('o que não tem fonte aparece como suposto na tela', () => { expect(COTAS_VALV.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(8); expect(COTAS_VALV.find((c) => c.o === 'Quanto a válvula abre')!.origem).toBe('suposto'); });
});
