// P56: o alternador numa linha do tempo. A cena é função de `t`, a emenda da volta não dá salto, e os números são os de elet-viva.ts.
import { describe, expect, it } from 'vitest';
import { ALT, ENTRADA_ELET, estadoElet, EXEMPLARES, LENTA_RPM, onda, PARTES_ELET, poseElet } from '../src/pecas/elet-viva';
import { ALTA_RPM, chegada, instante, ONDAS, poseAberta, REGULA_RPM, ritmo, TAMPA_SOME, type Controles, type Historia } from '../src/pecas/elet-viva2';
import { pecasDoGlb, penetra, solido, type P } from './glb';

const base: Controles = { historia: 'onda', rpm: 1600, farol: true, ventoinha: true };
const HIST: Historia[] = ['onda', 'monta', 'regula', 'estrada'], TAU = 2 * Math.PI, demora = { n: 4, em: 0, quanto: 0.8 };
const cena = (t: number, c: Partial<Controles> = {}) => { const s = instante(t, { ...base, ...c }); return [s, ...EXEMPLARES.map((x) => poseAberta(x.nome, x.k, s.teta, s.abre))]; };

describe('linha do tempo do alternador (P56)', () => {
  it('o mesmo instante dá a mesma cena, em qualquer ordem de visita', () => {
    for (const historia of HIST) { const antes = cena(0.37, { historia }); cena(0.9, { historia }); cena(5, { historia: 'onda', demora }); expect(cena(0.37, { historia })).toEqual(antes); }
  });
  it('contínuo na emenda da volta, e a volta termina com o rotor onde começou', () => {
    for (const historia of HIST) {
      const T = historia === 'onda' ? ALT.pares : 1, a = instante(T - 1e-7, { ...base, historia }), b = instante(T, { ...base, historia }), z = instante(0, { ...base, historia });
      expect(b.teta).toBeCloseTo(a.teta, 5); expect(b.e.rpm).toBeCloseTo(a.e.rpm, 1); expect(b.abre).toBeCloseTo(a.abre, 5); expect(b.saida).toBeCloseTo(a.saida, 2);
      expect((b.teta - z.teta) / TAU).toBeCloseTo(Math.round((b.teta - z.teta) / TAU), 9); expect(b.teta).toBeGreaterThan(1); b.w.forEach((x, f) => expect(x).toBeCloseTo(z.w[f], 9));
    }
  });
  it('o rotor nunca volta para trás nem salta, nem com a câmera mais lenta nos instantes marcados', () => {
    for (const c of [{ historia: 'onda', demora }, { historia: 'onda', demora: { n: 3, em: 0.25, quanto: 0.8 } }, { historia: 'monta' }, { historia: 'regula' }, { historia: 'estrada' }] as Partial<Controles>[])
      for (let t = 0; t < 2; t += 0.001) { const d = instante(t + 0.001, { ...base, ...c }).teta - instante(t, { ...base, ...c }).teta; expect(d).toBeGreaterThan(0); expect(d).toBeLessThan(0.025); }
  });
  it('mexer na rotação muda o ritmo e a conta, não o ângulo do rotor', () => {
    expect(instante(2.3, { ...base, rpm: 9000 }).teta).toBe(instante(2.3, base).teta); expect(ritmo('onda', 3000, 400)).toBeCloseTo(300 / 400, 12);
    expect(ritmo('estrada', 9000, 400)).toBe(ritmo('estrada', 1000, 400));
  });
  it('corrente, consumo e saldo são os de estadoElet, e as ondas são as de onda()', () => {
    for (const historia of HIST) for (const [farol, ventoinha] of [[true, true], [true, false], [false, false]]) for (const t of [0, 0.2, 0.35, 0.61, 0.93]) {
      const s = instante(t, { ...base, historia, farol, ventoinha }); expect(s.e).toEqual(estadoElet(s.e.rpm, farol, ventoinha)); s.w.forEach((x, f) => expect(x).toBe(onda(f, s.teta)));
    }
  });
  it('ímã na frente: corrente zero; troca de ímã: máxima, para um lado e depois para o outro; e ali a imagem anda mais devagar', () => {
    const w = [0, 0.25, 0.5, 0.75].map((t) => instante(t, { ...base, demora }).w[0]); [0, 1, 0, -1].forEach((x, i) => expect(w[i]).toBeCloseTo(x, 9));
    const passo = (t: number) => instante(t + 0.005, { ...base, demora }).teta - instante(t - 0.005, { ...base, demora }).teta; expect(passo(0.25)).toBeLessThan(0.25 * passo(0.125));
  });
  it('a rotação sobe e desce; a saída para no limite enquanto o alternador solto continua', () => {
    expect(instante(0.1, { ...base, historia: 'estrada' }).e.rpm).toBe(LENTA_RPM); expect(instante(0.6, { ...base, historia: 'estrada' }).e.rpm).toBe(ALTA_RPM);
    const a = instante(0, { ...base, historia: 'regula' }), b = instante(0.7, { ...base, historia: 'regula' }); expect([a.e.rpm, b.e.rpm]).toEqual(REGULA_RPM);
    expect(a.saida).toBeLessThanOrEqual(ENTRADA_ELET.Vreg); expect(b.saida).toBe(ENTRADA_ELET.Vreg); expect(b.e.vazio).toBeGreaterThan(5 * b.saida); expect(ONDAS.regula % ALT.pares).toBe(0);
  });
  it('os "e se": sem limite, a saída vai ao valor em vazio da conta; sem corrente, a bateria cede o consumo inteiro', () => {
    const a = instante(0.7, { ...base, historia: 'regula', falha: 'naoLimita' }); expect(a.saida).toBe(estadoElet(a.e.rpm, true, true).vazio);
    const b = instante(0.7, { ...base, historia: 'estrada', falha: 'semCorrente' }); expect(b.e.alternador).toBe(0); expect(b.e.saldo).toBe(-estadoElet(ALTA_RPM, true, true).consumo); expect(b.w).toEqual([0, 0, 0]);
  });
  it('a corrente chega na ordem do caminho', () => { for (const [x, y] of [['fase_0', 'saida'], ['saida', 'farol'], ['saida', 'fusivel_a'], ['fusivel_a', 'fusivel_b'], ['farol', 'terra_farol']] as const) { expect(chegada(y, 1.2)).toBeLessThanOrEqual(chegada(x, 1.2)); expect(chegada(y, 6)).toBe(1); } });

  it('fechado e todo aberto, as peças estão onde poseElet as põe', () => { for (const u of [0, 1]) for (const x of EXEMPLARES) poseAberta(x.nome, x.k, 0.7, u).o.forEach((v, i) => expect(v).toBeCloseTo(poseElet(x.nome, x.k, 0.7, u).o[i], 9)); });

  const bruto = new Map([...pecasDoGlb('../public/pecas/detalhado/elet-alternador.glb')]), Z: P = [0, 0, 0];
  const colisoes = (t: number, erro = 0) => {
    const s = instante(t, { ...base, historia: 'monta' });
    const S = EXEMPLARES.filter((x) => PARTES_ELET[x.nome].arquivo === 'alternador' && (x.nome !== 'tampa_magneto' || s.abre > TAMPA_SOME / 3)).map(({ id, nome, k }) => {
      const v = bruto.get(nome)!.slice(), { a, o } = poseAberta(nome, k, s.teta, s.abre), c = Math.cos(a), n = Math.sin(a), dx = /ima|copo/.test(nome) ? erro : 0;
      for (let i = 0; i < v.length; i += 3) { const x = v[i], y = v[i + 1]; v[i] = c * x - n * y + o[0] + dx; v[i + 1] = n * x + c * y + o[1]; v[i + 2] += o[2]; }
      return [id, solido(v)] as const;
    }), out: string[] = [];
    for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const n = penetra(S[i][1], Z, S[j][1], Z) + penetra(S[j][1], Z, S[i][1], Z); if (n > 5) out.push(`${S[i][0]} × ${S[j][0]}: ${n}`); }
    return out;
  };
  it('nada atravessa nada enquanto o alternador fecha e abre girando', () => { for (const t of [0.05, 0.2, 0.4, 0.42, 0.44, 0.46, 0.48, 0.5, 0.52, 0.54, 0.6, 0.75, 0.88, 0.9, 0.92, 0.94, 0.98]) expect(colisoes(t), `t=${t}`).toEqual([]); }, 300000);
  it('o teste acusa: rotor 1,5 mm fora do centro', () => { expect(colisoes(0.7, 1.5).join()).toMatch(/nucleo_estator|ima/); }, 60000);
});
