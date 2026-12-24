// P46: o alternador que gira. Nada atravessa nada, as três ondas ficam a 120 graus, e a corrente é a da E012.
import { describe, expect, it } from 'vitest';
import * as EL from '../src/modelos/eletrica';
import { entradaEletrica } from '../src/parametros';
import { ALT, COTAS_ELET, estadoElet, EXEMPLARES, faseDoDente, FIOS, fluxo, frequencia, LENTA_RPM, LUGAR, NOMES_ELET, onda, PARTES_ELET, poseElet, retificada, solidoFio, type NomeFio } from '../src/pecas/elet-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['alternador', 'caixas', 'cargas'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/elet-${a}.glb`)]));
const Z: P = [0, 0, 0], LASCAS = 5;
function posta(nome: string, k: number, teta: number, ex: number, erro: P): Float64Array {
  const t = bruto.get(nome)!.slice(), { a, o } = poseElet(nome, k, teta, ex), c = Math.cos(a), s = Math.sin(a);
  for (let i = 0; i < t.length; i += 3) { const x = t[i], y = t[i + 1]; t[i] = c * x - s * y + o[0] + erro[0]; t[i + 1] = s * x + c * y + o[1] + erro[1]; t[i + 2] += o[2] + erro[2]; }
  return t;
}
const fios = Object.entries(FIOS).map(([n, f]) => { const { pos, ix } = solidoFio(f), t = new Float64Array(ix.length * 3); ix.forEach((i, k) => { for (let q = 0; q < 3; q++) t[k * 3 + q] = pos[i * 3 + q]; }); return [`fio_${n}`, t] as const; });
/** O que não gira nem sai do lugar é preparado uma vez só. */
const parados = new Map<string, Solido>();
function colisoes(teta: number, ex = 0, erro: Record<string, P> = {}, so?: (n: string) => boolean): string[] {
  const S = new Map<string, Solido>();
  for (const { id, nome, k } of EXEMPLARES) {
    if (so && !so(nome)) continue;
    const fixo = !PARTES_ELET[nome].gira && !erro[nome], ch = `${id}@${PARTES_ELET[nome].ex[2] * ex}`;
    const s = (fixo && parados.get(ch)) || solido(posta(nome, k, teta, ex, erro[nome] ?? Z)); if (fixo) parados.set(ch, s); S.set(id, s);
  }
  if (!ex && !so) for (const [n, t] of fios) { const s = parados.get(n) ?? solido(t); parados.set(n, s); S.set(n, s); }   // na vista explodida os fios somem
  const N = [...S.keys()], out: string[] = [];
  for (const a of N) for (const b of N) if (a < b) { const n = penetra(S.get(a)!, Z, S.get(b)!, Z) + penetra(S.get(b)!, Z, S.get(a)!, Z); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); }
  return out;
}
const TAU = 2 * Math.PI, ROTOR = (n: string) => ['copo_rotor', 'ima', 'nucleo_estator', 'bobina', 'sensor', 'parafuso_estator', 'parafuso_rotor'].includes(n);

describe('alternador que gira (P46)', () => {
  it('os GLB trazem exatamente as peças da lista', () => { expect([...bruto.keys()].sort()).toEqual([...NOMES_ELET].sort()); });
  for (const k of [0, 1, 2, 3, 4]) it(`nada atravessa nada na posição ${k + 1} de 5, com os fios`, () => { expect(colisoes(TAU * (k * 0.21 + 0.013))).toEqual([]); }, 60000);
  it('nem na vista explodida, nem no meio do caminho dela', () => { for (const x of [0.25, 0.5, 0.75, 1]) for (const t of [0.3, 3.4]) expect(colisoes(t, x), `abertura ${x}`).toEqual([]); }, 60000);
  it('o rotor dá uma volta inteira, em 24 posições, sem tocar o estator nem o sensor', () => { for (let k = 0; k < 24; k++) expect(colisoes((TAU * k) / 24 + 0.02, 0, {}, ROTOR)).toEqual([]); }, 60000);
  it('o teste acusa: com o rotor 1,5 mm fora do centro, os ímãs entram nos dentes', () => { expect(colisoes(0.1, 0, { ima: [1.5, 0, 0], copo_rotor: [1.5, 0, 0] }, ROTOR).join()).toMatch(/ima#\d+ × nucleo_estator/); });
  it('as três ondas somam zero e ficam a 120 graus elétricos; em uma volta cada uma vai e volta tantas vezes quantos são os pares de polos', () => {
    for (let k = 0; k < 50; k++) { const t = k * 0.137; expect(onda(0, t) + onda(1, t) + onda(2, t)).toBeCloseTo(0, 12); for (const f of [1, 2]) expect(onda(f, t + (f * TAU) / 3 / ALT.pares)).toBeCloseTo(onda(0, t), 12); }
    let sobe = 0; const N = 7200; for (let i = 0; i < N; i++) if (onda(0, (TAU * (i - 0.5)) / N) < 0 && onda(0, (TAU * (i + 0.5)) / N) >= 0) sobe++;
    expect(sobe).toBe(ALT.pares); expect(frequencia(3000)).toBeCloseTo((3000 / 60) * ALT.pares, 12); expect(ALT.imas).toBe(2 * ALT.pares);
  });
  it('a corrente nasce da troca de ímãs: a onda de cada dente é o ritmo com que o fluxo dele muda, e os 18 dentes se dividem em três grupos de seis', () => {
    for (let k = 0; k < ALT.dentes; k++) for (const t of [0.05, 0.4, 1.3]) expect(-(fluxo(k, t + 1e-6) - fluxo(k, t - 1e-6)) / 2e-6 / ALT.pares).toBeCloseTo(onda(faseDoDente(k), t), 6);
    for (const f of [0, 1, 2]) expect(Array.from({ length: ALT.dentes }, (_, k) => faseDoDente(k)).filter((x) => x === f)).toHaveLength(6);
  });
  it('depois do retificador a corrente nunca troca de sentido nem chega a zero', () => { for (let i = 0; i < 360; i++) { const r = retificada((i * TAU) / 360 / ALT.pares); expect(r).toBeGreaterThan(0.86); expect(r).toBeLessThan(1.0001); } });
  it('corrente, consumo e saldo são os da E012; em marcha lenta com tudo ligado a bateria cede, em rotação alta recebe', () => {
    const e = entradaEletrica();
    for (const n of [1400, 3000, 9000]) for (const [f, v] of [[true, true], [true, false], [false, false]]) { const s = estadoElet(n, f, v); expect(s.alternador).toBe(EL.corrente(e, (n * Math.PI) / 30, e.Vreg)); expect(s.consumo).toBeCloseTo(EL.consumo(e, f, v), 12); expect(s.farol + s.ventoinha + s.central).toBeCloseTo(s.consumo, 12); expect(s.saldo).toBeCloseTo(s.alternador - s.consumo, 12); }
    expect(LENTA_RPM).toBe(1400); expect(estadoElet(LENTA_RPM, true, true).saldo).toBeLessThan(0); expect(estadoElet(5000, true, true).saldo).toBeGreaterThan(0);
  });
  it('23 ressaltos e uma falha passam na frente do sensor, e a ponta dele fica a 0,5 a 0,7 mm deles (nota de treinamento)', () => {
    const t = bruto.get('copo_rotor')!, cheio = new Set<number>(); let maior = 0; for (let i = 0; i < t.length; i += 3) if (t[i + 2] > -25.4 && t[i + 2] < -19.1) { const r = Math.hypot(t[i], t[i + 1]); maior = Math.max(maior, r); }
    for (let i = 0; i < t.length; i += 3) if (t[i + 2] < -18.9 && t[i + 2] > -25.6 && Math.hypot(t[i], t[i + 1]) > 58.9) cheio.add(Math.round((((Math.atan2(t[i + 1], t[i]) * 180) / Math.PI + 360) % 360) / 15) % 24);
    expect(cheio.size).toBe(ALT.ressaltos); const s = bruto.get('sensor')!; let ponta = 99; for (let i = 0; i < s.length; i += 3) ponta = Math.min(ponta, s[i]); expect(ponta - 59.3).toBeGreaterThan(0.5); expect(ponta - 59.3).toBeLessThan(0.7); expect(maior).toBeLessThan(ponta);
  });
  it('os fios encostam no que ligam: a emenda, o regulador e os bornes', () => {
    const fim = (n: NomeFio) => FIOS[n].p[FIOS[n].p.length - 1]; for (const n of ['fase_0', 'fase_1', 'fase_2'] as const) expect(fim(n)[1]).toBeCloseTo(FIOS.saida.p[0][1], 6);
    for (const n of ['terra_farol', 'terra_ventoinha', 'terra_central'] as const) expect(Math.abs(fim(n)[1] - LUGAR.quadroCargas[1])).toBeLessThan(2);   // as cargas voltam ao metal
    expect(Math.abs(fim('saida')[0] - FIOS.emenda.p[2][0])).toBeLessThan(0.5); expect(Math.abs(FIOS.farol.p[0][0] - FIOS.emenda.p[0][0])).toBeLessThan(0.5);
  });
  it('o que não tem fonte aparece como suposto', () => { expect(COTAS_ELET.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(6); expect(COTAS_ELET.find((c) => c.o.startsWith('Ímãs'))!.origem).toBe('suposto'); });
});
