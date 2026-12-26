// P63.8: a injeção no molde. Os números continuam os de antes, o que passou a se mexer nesta página não atravessa nada, e os movimentos são contínuos.
import { describe, expect, it } from 'vitest';
import { ponto } from '../src/modelos/consumo';
import { entradaConsumo } from '../src/parametros';
import { CILINDRO, INDICE_MOLA_INJ, KMH_MAX, KMH_MIN, movimento, NOMES_INJ, PARTES_INJ, posMolaInj, regime, type Movimento } from '../src/pecas/inj-viva';
import { A, consumo, DURA, instante, LENTA, PARADA, regimeDe, type Historia } from '../src/ui/inj/conta';
import { BIELA, EIXO_VIRA, FORA, MANIVELA, PINO } from '../src/ui/inj/pecas';
import { ehBraco, giroDaBoia, PIVO_BOIA, posta, separar } from '../src/ui/inj/separar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['injetor', 'corpo', 'bomba', 'motor'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/inj-${a}.glb`)]));
const parte = (t: Float64Array, sim: boolean) => { const l: number[] = []; for (let i = 0; i < t.length; i += 9) if (ehBraco((t[i] + t[i + 3] + t[i + 6]) / 3, (t[i + 1] + t[i + 4] + t[i + 7]) / 3) === sim) l.push(...t.subarray(i, i + 9)); return Float64Array.from(l); };
const molaEm = (ab: number) => { const v = posMolaInj(ab), t = new Float64Array(INDICE_MOLA_INJ.length * 3); INDICE_MOLA_INJ.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
interface Estado { m: Movimento; u?: number; regulador?: number; erro?: Record<string, P> }
function triangulos(nome: string, e: Estado): Float64Array {
  const t = (nome === 'inj_mola' ? molaEm(e.m.agulha) : bruto.get(nome)!).slice(), { a, eixo, centro, o, escala } = posta(nome, e.m, e.u ?? 0, e.m.fase / 40, e.regulador ?? 0), c = Math.cos(a), s = Math.sin(a), erro = e.erro?.[nome] ?? [0, 0, 0];
  for (let i = 0; i < t.length; i += 3) {
    const x = t[i] - centro[0], y = (t[i + 1] - centro[1]) * escala, z = t[i + 2] - centro[2], q = eixo === 'z' ? [c * x - s * y, s * x + c * y, z] : [x, c * y - s * z, s * y + c * z];
    for (let k = 0; k < 3; k++) t[i + k] = q[k] + centro[k] + o[k] + erro[k];
  }
  return t;
}
const Z: P = [0, 0, 0], LASCAS = 5;
const cruza = (a: Solido, b: Solido) => penetra(a, Z, b, Z) + penetra(b, Z, a, Z);
function pares(e: Estado, nomes: string[], com = nomes): string[] {
  const S = new Map<string, Solido>([...new Set([...nomes, ...com])].map((n) => [n, solido(triangulos(n, e), 0.12, 2)])), out: string[] = [], vistos = new Set<string>();
  for (const a of nomes) for (const b of com) { const k = [a, b].sort().join(' × '); if (a === b || vistos.has(k)) continue; vistos.add(k); const n = cruza(S.get(a)!, S.get(b)!); if (n > LASCAS) out.push(`${k}: ${n}`); }
  return out;
}
const SOLIDAS = NOMES_INJ.filter((n) => !PARTES_INJ[n].gas && !FORA.has(n)), R = regime(KMH_MAX);

describe('injeção no molde: os números são os de antes', () => {
  const e = entradaConsumo();
  it('o consumo por marcha e litros é o da E019, como na versão anterior', () => {
    for (const [kmh, marcha, litros] of [[50, 4, 3], [80, 6, 12], [105, 5, 8], [130, 6, 0.5]]) {
      const x = consumo(kmh, marcha, litros), p = ponto(e, kmh / 3.6);
      expect(x.vazao).toBeCloseTo(kmh / 3.6 / p.economia, 15); expect(x.autonomia).toBeCloseTo((litros / 1000) * p.economia, 9); expect(x.porCiclo).toBeCloseTo(x.vazao / x.ciclos, 18);
    }
    for (const k of [KMH_MIN, 80, KMH_MAX]) expect(consumo(k, 6, 12).porCiclo * 1e9).toBeCloseTo(regime(k).gasolina, 6);
  });
  it('a velocidade do controle leva ao mesmo regime; abaixo da faixa, marcha lenta', () => {
    for (const k of [KMH_MIN, 90, KMH_MAX]) expect(regimeDe(k)).toEqual(regime(k));
    expect(regimeDe(PARADA)).toEqual(regime(0)); expect(LENTA).toBe(100);
  });
});

describe('injeção no molde: o que passou a se mexer não atravessa nada', () => {
  it('o rotor, na ponta do virabrequim, gira sem tocar as peças dos GLB', () => {
    for (const fase of [0, 7, 100, 333, 540]) expect(pares({ m: movimento(fase, R) }, ['rotor', 'sensor_virabrequim'], SOLIDAS)).toEqual([]);
  }, 30000);
  it('o regulador abre e fecha sem furar o corpo dele', () => {
    for (const regulador of [0, 0.5, 1]) expect(pares({ m: movimento(0, R), regulador }, ['regulador_esfera', 'regulador_mola'], ['regulador', 'regulador_esfera', 'regulador_mola'])).toEqual([]);
  });
  it('o braço da boia desce com o nível sem bater no tanque nem na bomba', () => {
    const braco = parte(bruto.get('boia')!, true), outras = ['tanque', 'bomba_motor', 'bomba_flange', 'bomba_corpo'].filter((n) => bruto.has(n));
    expect(braco.length).toBeGreaterThan(0); expect(outras).toContain('tanque');
    for (const cheio of [1, 0.66, 0.33, 0]) {
      const t = braco.slice(), a = giroDaBoia(cheio), c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < t.length; i += 3) { const x = t[i] - PIVO_BOIA[0], y = t[i + 1] - PIVO_BOIA[1]; t[i] = PIVO_BOIA[0] + c * x - s * y; t[i + 1] = PIVO_BOIA[1] + s * x + c * y; }
      const B = solido(t, 0.12, 2);
      for (const n of outras) expect(cruza(B, solido(bruto.get(n)!, 0.12, 2)), `${n} com o tanque em ${cheio}`).toBeLessThanOrEqual(LASCAS);
    }
  }, 30000);
  it('o virabrequim e a biela desenhados: o pino do pistão fica a uma biela do pino do virabrequim, sem sair do cilindro', () => {
    for (let fase = 0; fase < 720; fase += 3) {
      const a = (fase * Math.PI) / 180, yP = PINO[1] - movimento(fase, R).pistao, px = EIXO_VIRA[0] + MANIVELA * Math.sin(a), py = EIXO_VIRA[1] + MANIVELA * Math.cos(a);
      expect(Math.hypot(px - PINO[0], yP - py)).toBeCloseTo(BIELA, 1); expect(Math.abs(px - CILINDRO.x) + 5.5).toBeLessThan(CILINDRO.r);
      expect(yP - 8).toBeGreaterThan(EIXO_VIRA[1] + 33);   // o disco (raio 33) não alcança o pistão
    }
  });
  it('separando, em três pontos do caminho, nada atravessa nada', () => {
    for (const u of [0.25, 0.5, 0.75, 1, 0.08, 0.42, 0.67, 0.92]) expect(pares({ m: movimento(150, regime(0)), u }, SOLIDAS), `separar ${u}`).toEqual([]);
  }, 120000);
  it('o teste acusa: uma peça forçada para dentro de outra durante a separação', () => {
    const d = separar('inj_agulha', 0.5), n = separar('inj_sede', 0.5);
    expect(pares({ m: movimento(150, regime(0)), u: 0.5, erro: { inj_agulha: [n[0] - d[0] + 0.57, n[1] - d[1] - 0.57, n[2] - d[2]] } }, ['inj_agulha'], ['inj_sede', 'inj_tubo']).length).toBeGreaterThan(0);
  });
});

describe('injeção no molde: movimentos contínuos', () => {
  for (const h of Object.keys(DURA) as Historia[]) it(`história "${h}": sem saltos e sem valor inválido`, () => {
    const dt = 1 / 60; let a = instante(h, 0);
    for (let t = dt; t < DURA[h] * 2; t += dt) {
      const b = instante(h, t);
      for (const [k, v] of Object.entries(b)) if (typeof v === 'number') expect(Number.isFinite(v), k).toBe(true);
      expect(Math.abs(b.agulha - a.agulha), `agulha em ${t}`).toBeLessThan(0.3); expect(Math.abs(b.borboleta - a.borboleta)).toBeLessThan(4); expect(Math.abs(b.kmh - a.kmh) < 2 || a.kmh === 0 || b.kmh === 0, `km/h em ${t}`).toBe(true);
      const df = ((b.fase - a.fase) % 720 + 720) % 720; expect(Math.min(df, 720 - df), `fase em ${t}`).toBeLessThan(12);
      for (const k of ['enche', 'regulador', 'retorno', 'sinais', 'ordem'] as const) if (t % DURA[h] > 0.1) expect(Math.abs(b[k] - a[k])).toBeLessThan(0.1);
      a = b;
    }
  });
  it('na agulha, a causa vem antes do efeito e os dois estados duram', () => {
    expect(A.ordem).toBeLessThan(A.bobina); expect(A.bobina).toBeLessThan(A.sobe); expect(A.desliga).toBeLessThan(A.solta); expect(A.solta).toBeLessThan(A.desce);
    expect(A.desce - A.subiu).toBeGreaterThan(3); expect(A.fim - A.desceu + A.sobe).toBeGreaterThan(3);
  });
});
