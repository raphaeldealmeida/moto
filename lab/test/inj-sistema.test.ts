// P63.8: a injeção no molde. Os números continuam os de antes, o que passou a se mexer nesta página não atravessa nada, e os movimentos são contínuos.
import { describe, expect, it } from 'vitest';
import { ponto } from '../src/modelos/consumo';
import { entradaConsumo } from '../src/parametros';
import { CILINDRO, INDICE_MOLA_INJ, KMH_MAX, KMH_MIN, movimento, NOMES_INJ, PARTES_INJ, posMolaInj, regime, type Movimento } from '../src/pecas/inj-viva';
import { A, consumo, DURA, instante, LENTA, PARADA, regimeDe, type Historia } from '../src/ui/inj/conta';
import { BIELA, EIXO_VIRA, FORA, MANIVELA, PINO } from '../src/ui/inj/pecas';
import { daGlb, DO_TANQUE, giroDoSensor, nivelDe, NO_MODULO, noModulo, noTanque, lisa, MANGUEIRA, MANGUEIRA_FILTRO, PELO_FILTRO } from '../src/pecas/inj-tanque';
import { dentroDaCaixa, DUTO_AR, NOMES_CAIXA, PAPEL } from '../src/pecas/inj-caixa';
import { posta, separar } from '../src/ui/inj/separar';
import { dentro, pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

/** As peças que a página desenha: as de inj-bomba.glb que vão com o módulo, as que ligam a bomba ao tanque e o tanque detalhado, já no referencial dos GLB da injeção. */
const arq = (a: string) => pecasDoGlb(`../public/pecas/detalhado/${a}.glb`), TANQUE = [...arq('tanque-interno')].map(([n, t]): [string, Float64Array] => { const o = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) o.set(noTanque([t[i], t[i + 1], t[i + 2]]), i); return [`tanque_${n}`, o]; });
const bruto = new Map([...['injetor', 'corpo', 'motor'].flatMap((a) => [...arq(`inj-${a}`)]), ...[...arq('inj-bomba')].filter(([n]) => NO_MODULO.has(n)), ...arq('inj-tanque'), ...arq('inj-caixa'), ...TANQUE]);
const molaEm = (ab: number) => { const v = posMolaInj(ab), t = new Float64Array(INDICE_MOLA_INJ.length * 3); INDICE_MOLA_INJ.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
interface Estado { m: Movimento; u?: number; regulador?: number; litros?: number; erro?: Record<string, P> }
function triangulos(nome: string, e: Estado): Float64Array {
  const t = (nome === 'inj_mola' ? molaEm(e.m.agulha) : bruto.get(nome)!).slice(), { a, eixo, centro, o, escala } = posta(nome.startsWith('tanque_') ? 'tanque' : nome, e.m, e.u ?? 0, e.m.fase / 40, e.regulador ?? 0, e.litros), c = Math.cos(a), s = Math.sin(a), erro = e.erro?.[nome] ?? [0, 0, 0];
  for (let i = 0; i < t.length; i += 3) {
    const x = t[i] - centro[0], y = (t[i + 1] - centro[1]) * escala, z = t[i + 2] - centro[2], q = eixo === 'z' ? [c * x - s * y, s * x + c * y, z] : [x, c * y - s * z, s * y + c * z];
    const w = q.map((v, k) => v + centro[k] + o[k]) as P, g = NO_MODULO.has(nome) ? noModulo(w) : w; for (let k = 0; k < 3; k++) t[i + k] = g[k] + erro[k];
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
const SOLIDAS = [...new Set([...NOMES_INJ, ...DO_TANQUE, ...NOMES_CAIXA])].filter((n) => bruto.has(n) && !PARTES_INJ[n]?.gas && !/^gas/.test(n) && !FORA.has(n) || n === 'inj_mola'), CASCO = TANQUE.map(([n]) => n), R = regime(KMH_MAX);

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
  it('o braço do sensor acompanha o nível sem bater no tanque nem na bomba', () => {
    const outras = [...CASCO, ...SOLIDAS.filter((n) => NO_MODULO.has(n)), 'sensor_base'];
    for (const litros of [12, 9, 6, 4, 2, 0]) expect(pares({ m: movimento(0, R), litros }, ['sensor_braco'], outras), `${litros} L`).toEqual([]);
    for (let l = 0.5; l <= 12; l += 0.5) expect(giroDoSensor(l)).toBeGreaterThanOrEqual(giroDoSensor(l - 0.5));
  }, 60000);
  it('a bomba, a placa dela, o sensor e a mangueira não atravessam o tanque (P98)', () => {
    // As roscas encostam: o parafuso na sede e as porcas nos prisioneiros são o encaixe.
    const fora = new Set(['parafusos_bomba × tanque_sede_bomba', 'sensor_base × tanque_prisioneiros']);
    expect(pares({ m: movimento(150, R) }, SOLIDAS, [...CASCO, ...SOLIDAS]).filter((x) => !fora.has(x.split(':')[0]))).toEqual([]);
  }, 60000);
  it('a gasolina fica dentro do tanque em todos os níveis, e o nível sobe com os litros', () => {
    const g = bruto.get('gasolina')!; let v = 0, alto = -Infinity; for (let i = 0; i < g.length; i += 9) { v += (g[i] * (g[i + 4] * g[i + 8] - g[i + 5] * g[i + 7]) - g[i + 1] * (g[i + 3] * g[i + 8] - g[i + 5] * g[i + 6]) + g[i + 2] * (g[i + 3] * g[i + 7] - g[i + 4] * g[i + 6])) / 6; alto = Math.max(alto, g[i + 1], g[i + 4], g[i + 7]); }
    expect(Math.abs(v) / 1e6).toBeGreaterThan(12.8); expect(Math.abs(v) / 1e6).toBeLessThan(13.8); expect(nivelDe(12)).toBeLessThan(alto);   // o oco desenhado leva os 12 litros e sobra um pouco
    for (const n of ['tanque_casco_cima', 'tanque_casco_baixo']) { const a = solido(g, 0, 3), b = solido(bruto.get(n)!, 0, 4); expect(cruza(a, b), n).toBe(0); }
    for (let l = 0.5; l <= 12; l += 0.5) expect(nivelDe(l)).toBeGreaterThan(nivelDe(l - 0.5));
    // O volume abaixo de cada nível é o dos litros: pontos de 5 mm no oco.
    const S = solido(g, 0, 9), ys: number[] = [], min = S.min, max = S.max; for (let x = min[0] + 2.5; x < max[0]; x += 5) for (let y = min[1] + 2.5; y < max[1]; y += 5) for (let z = min[2] + 2.5; z < max[2]; z += 5) if (dentro(S, x, y, z)) ys.push(daGlb([x, y, z])[1]);      // na vertical da moto
    for (const l of [3, 6, 9, 12]) expect((ys.filter((y) => y < nivelDe(l)).length * 125) / 1e6, `${l} L`).toBeCloseTo(l, 0);
  }, 60000);
  it('o tubo de ligação da caixa do filtro veste a boca do corpo de borboleta (P97)', () => {
    const lim = (n: string, k: number, f: (p: P) => boolean = () => true) => { const t = bruto.get(n)!; let a = Infinity, b = -Infinity; for (let i = 0; i < t.length; i += 3) { const p: P = [t[i], t[i + 1], t[i + 2]]; if (f(p)) { a = Math.min(a, p[k]); b = Math.max(b, p[k]); } } return [a, b]; };
    const boca = lim('corpo_borboleta', 0)[0], tubo = lim('tubo_ligacao', 0)[1]; expect(tubo - boca).toBeGreaterThan(2); expect(tubo - boca).toBeLessThan(6);
    const raio = (n: string, f: (p: P) => boolean, qual: 'min' | 'max') => { const t = bruto.get(n)!; let r = qual === 'min' ? Infinity : 0; for (let i = 0; i < t.length; i += 3) if (f([t[i], t[i + 1], t[i + 2]])) r = Math[qual](r, Math.hypot(t[i + 1], t[i + 2])); return r; };
    const fora = raio('corpo_borboleta', (p) => p[0] < -31.5, 'max'), dentro_ = raio('tubo_ligacao', (p) => p[0] > -33, 'min'); expect(dentro_ - fora).toBeGreaterThan(0); expect(dentro_ - fora).toBeLessThan(1.5);
  });
  it('o ar passa por dentro do duto, atravessa o papel e sai pelo tubo de ligação (P97)', () => {
    const S = Object.fromEntries(['caixa_baixo', 'tampa', 'duto', 'tubo_ligacao', 'elemento_quadro'].map((n) => [n, solido(bruto.get(n)!, 0, 4)]));
    for (const lado of [1, -1]) {
      const pts = lisa([...DUTO_AR.map(([x, y, z]): P => [x, y + 5 * lado, z]), ...dentroDaCaixa(lado)]);
      for (const q of pts.slice(1)) for (const [n, s] of Object.entries(S)) expect(dentro(s, ...q), `${n} em ${q.map(Math.round).join()}`).toBe(false);
      const papel = pts.filter((q) => q[1] > PAPEL[0] && q[1] < PAPEL[1] && q[0] < -100); expect(papel.length).toBeGreaterThan(2); for (const q of papel) { expect(Math.abs(q[2])).toBeLessThan(60); expect(Math.abs(q[0] + 142)).toBeLessThan(70); }
    }
  });
  it('o que corre nas mangueiras corre por dentro delas; no filtro em linha, a gasolina entra por fora do papel, atravessa-o e sai pelo meio (P103)', () => {
    const S = solido(bruto.get('gas_mangueira')!, 0, 4); for (const q of [...lisa(MANGUEIRA_FILTRO).slice(1, -1), ...lisa(MANGUEIRA).slice(1, -1)]) expect(dentro(S, ...q), q.join()).toBe(true);
    // 0,6 mm fora do eixo: no eixo, as malhas torneadas têm um furo de 0,01 mm.
    const gas = solido(bruto.get('gas_filtro')!, 0, 4), corpo = solido(bruto.get('filtro_corpo')!, 0, 4), papel = solido(bruto.get('filtro_papel')!, 0, 4), cam = lisa(PELO_FILTRO).map(([x, y, z]): P => [x, y + 0.5, z + 0.3]), no = cam.map((q) => dentro(papel, ...q));
    for (const q of cam) { expect(dentro(gas, ...q), q.join()).toBe(true); expect(dentro(corpo, ...q), q.join()).toBe(false); }
    expect(no.filter(Boolean).length).toBeGreaterThan(0); expect(no.slice(no.indexOf(true), no.lastIndexOf(true) + 1).every(Boolean)).toBe(true); expect(no[0] || no.at(-1)).toBe(false);   // uma travessia só
    // A linha não tem emenda solta: bomba, filtro e injetor em sequência.
    const L = [...lisa(MANGUEIRA_FILTRO), ...cam, ...lisa(MANGUEIRA)]; for (let i = 1; i < L.length; i++) expect(Math.hypot(...L[i].map((v, k) => v - L[i - 1][k]))).toBeLessThan(13);
  });
  it('o virabrequim e a biela desenhados: o pino do pistão fica a uma biela do pino do virabrequim, sem sair do cilindro', () => {
    for (let fase = 0; fase < 720; fase += 3) {
      const a = (fase * Math.PI) / 180, yP = PINO[1] - movimento(fase, R).pistao, px = EIXO_VIRA[0] + MANIVELA * Math.sin(a), py = EIXO_VIRA[1] + MANIVELA * Math.cos(a);
      expect(Math.hypot(px - PINO[0], yP - py)).toBeCloseTo(BIELA, 1); expect(Math.abs(px - CILINDRO.x) + 5.5).toBeLessThan(CILINDRO.r);
      expect(yP - 8).toBeGreaterThan(EIXO_VIRA[1] + 33);   // o disco (raio 33) não alcança o pistão
    }
  });
  it('separando, em oito pontos do caminho, nada atravessa nada', () => {
    // O tanque sobe primeiro (até 0,3): nesse trecho a bomba e a tela passam pela boca do fundo, e o sensor, pela de cima, o que na moto se faz com a peça torta na mão. Só esses pares ficam de fora.
    const boca = (x: string) => /tanque_/.test(x) && SOLIDAS.some((n) => (NO_MODULO.has(n) || n.startsWith('sensor_b')) && x.includes(n));
    // A abraçadeira do tubo de ligação sai com o parafuso solto, aberta: passa por cima do ressalto da borracha.
    for (const u of [0.25, 0.5, 0.75, 1, 0.08, 0.42, 0.67, 0.92]) expect(pares({ m: movimento(150, regime(0)), u }, SOLIDAS, [...SOLIDAS, 'tanque_casco_cima', 'tanque_casco_baixo', 'tanque_sede_bomba', 'tanque_ponte']).filter((x) => (u >= 0.3 || !boca(x)) && !/^abracadeira_tubo_\d × tubo_ligacao/.test(x)), `separar ${u}`).toEqual([]);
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
