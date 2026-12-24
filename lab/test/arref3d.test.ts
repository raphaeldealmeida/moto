// P42: o arrefecimento que se mexe. Nada atravessa nada, a válvula anda o que o modelo manda e o líquido segue o caminho do manual.
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { abertura } from '../src/modelos/arrefecimento';
import { AGUAS, ALERTA, CENTRO_PAS, COTAS_ARREF, CURSO, curso, deslocar, DESLIGA, DIAS, ENTRADA, ESPIRAIS, INDICE_MOLA, LIGA, naMoto, NA_CAMARA, NOMES, PARTES, posMola, QUADROS, TRECHOS, ventoinha, type P3 } from '../src/pecas/arref-viva';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map((['radiador', 'termostato', 'bomba', 'mangueiras'] as const).flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/arref-${a}.glb`)]));
interface Estado { T: number; rotor: number; pas: number }
function posta(nome: string, e: Estado, ex: number, erro: P = [0, 0, 0]): Float64Array {
  let t: Float64Array;
  if (nome === 'mola') { const v = posMola(e.T); t = new Float64Array(INDICE_MOLA.length * 3); INDICE_MOLA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); } else t = bruto.get(nome)!.slice();
  const { arquivo, anda } = PARTES[nome], d = deslocar(nome, e.T, ex);
  for (let i = 0; i < t.length; i += 3) {
    let [x, y, z] = [t[i], t[i + 1], t[i + 2]];
    if (anda === 'rotor') { const c = Math.cos(e.rotor), s = Math.sin(e.rotor); [x, y] = [c * x - s * y, s * x + c * y]; }
    if (anda === 'pas') { const c = Math.cos(e.pas), s = Math.sin(e.pas), b = y - CENTRO_PAS[1]; [y, z] = [CENTRO_PAS[1] + c * b - s * z, s * b + c * z]; }
    const q = naMoto(arquivo, [x + d[0] + erro[0], y + d[1] + erro[1], z + d[2] + erro[2]]); t[i] = q[0]; t[i + 1] = q[1]; t[i + 2] = q[2];
  }
  return t;
}
const LASCAS = 5, GRANDES = new Set(['tanque_e', 'tanque_d', 'moldura', 'reservatorio', 'mangueira_ladrao', 'travessa_cima', 'travessa_baixo', 'tubos', 'aletas']);
const guardados = new Map<string, Solido>();
const fixa = (n: string, ex: number) => { const k = `${n}|${ex}`; if (!guardados.has(k)) guardados.set(k, solido(posta(n, { T: 20, rotor: 0, pas: 0 }, ex), 0.12, GRANDES.has(n) ? 6 : 2.5)); return guardados.get(k)!; };
function colisoes(e: Estado, ex = 0, erro: Record<string, P> = {}): string[] {
  const S = new Map(NOMES.map((n) => [n, PARTES[n].anda === 'fixa' && !erro[n] ? fixa(n, ex) : solido(posta(n, e, ex, erro[n]), 0.12, 2)])), out: string[] = [], o: P = [0, 0, 0];
  const parada = (n: string) => PARTES[n].anda === 'fixa' && !erro[n];
  for (const a of NOMES) for (const b of NOMES) if (a < b && !(parada(a) && parada(b) && feito.has(`${a}|${b}|${ex}`))) {
    const n = penetra(S.get(a)!, o, S.get(b)!, o) + penetra(S.get(b)!, o, S.get(a)!, o);
    if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); else if (parada(a) && parada(b)) feito.add(`${a}|${b}|${ex}`);   // duas peças paradas só precisam de uma conferência
  }
  return out;
}
const feito = new Set<string>();

describe('arrefecimento que se mexe (P42)', () => {
  it('os GLB trazem exatamente as peças da lista (a mola é gerada em código; as águas são só líquido)', () => { expect([...bruto.keys(), 'mola'].sort()).toEqual([...NOMES, ...AGUAS].sort()); });
  [[30, 0], [90, 0.21], [92, 0.42], [94, 0.63], [97, 0.84]].forEach(([T, k]) => it(`nada atravessa nada a ${T} °C, com os rotores em ${k} rad`, () => { expect(colisoes({ T, rotor: k, pas: k * 1.5 })).toEqual([]); }));
  it('nem na vista explodida', () => { expect(colisoes({ T: 30, rotor: 0, pas: 0 }, 1)).toEqual([]); });
  it('o teste acusa: com o rotor 3 mm de lado, ele entra na carcaça', () => { expect(colisoes({ T: 30, rotor: 0, pas: 0 }, 0, { rotor: [-3, 0, 0] }).join()).toContain('rotor'); });
  it('a válvula desenhada anda o que o modelo manda, com menos de 0,1 mm de erro, de 30 a 115 °C', () => {
    const alto = (T: number) => { const t = posta('valvula', { T, rotor: 0, pas: 0 }, 0), q = QUADROS.termostato; let m = -1e9; for (let i = 0; i < t.length; i += 3) m = Math.max(m, (t[i] - q.o[0]) * q.z[0] + (t[i + 2] - q.o[2]) * q.z[2]); return m; };
    const z0 = alto(30);
    for (let T = 30; T <= 115; T += 1) expect(Math.abs(z0 - alto(T) - abertura(ENTRADA, T + 273.15) * fato('arrefecimento.termostato_curso').valor * 1000)).toBeLessThan(0.1);
  });
  it('fechada a 88 °C, 3 mm a 92 °C e toda aberta, 6 mm, a 96 °C (temperaturas do manual, P43)', () => { [[88, 0], [92, 3], [96, 6], [110, 6]].forEach(([T, mm]) => expect(curso(T)).toBeCloseTo(mm, 9)); });
  it('fechada, a válvula encosta na sede; toda aberta, o segundo prato encosta no furo da derivação', () => {
    const z = (n: string, f: (a: number, b: number) => number) => { const t = bruto.get(n)!; let m = f === Math.max ? -1e9 : 1e9; for (let i = 0; i < t.length; i += 3) m = f(m, t[i + 2]); return m; };
    expect(z('valvula', Math.max)).toBeCloseTo(-1.05, 1); const t = bruto.get('valvula')!; let prato = 0; for (let i = 0; i < t.length; i += 3) if (Math.hypot(t[i], t[i + 1]) > 11.5 && t[i + 2] < -30) prato = Math.min(prato, t[i + 2]);
    expect(-43.6 - (prato - CURSO)).toBeGreaterThan(-0.3); expect(-43.6 - (prato - CURSO)).toBeLessThan(0.05);
  });
  it('a mola do termostato fica entre o prato e o fundo da gaiola, e as voltas não encostam', () => {
    for (const T of [30, 92, 97]) { const v = posMola(T); let a = -1e9, b = 1e9; for (let i = 2; i < v.length; i += 3) { a = Math.max(a, v[i]); b = Math.min(b, v[i]); } expect(a).toBeLessThanOrEqual(-3.05 - curso(T)); expect(b).toBeGreaterThan(-23.35); }
  });
  it('a ventoinha liga a 98 °C e só desliga a 92 °C', () => { expect([ventoinha(97, false), ventoinha(98, false), ventoinha(95, true), ventoinha(92, true)]).toEqual([false, true, true, false]); expect([LIGA, DESLIGA, ALERTA].map(Math.round)).toEqual([98, 92, 115]); });
  it('o caminho do líquido não tem buraco: cada trecho começa onde o anterior acaba', () => {
    const d = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), fim = (k: string) => TRECHOS[k].pts.at(-1)!, ini = (k: string) => TRECHOS[k].pts[0];
    expect(d(fim('fria'), ini('volta'))).toBeLessThan(1); expect(d(fim('derivacao'), ini('volta'))).toBeLessThan(12); expect(d(fim('volta'), ESPIRAIS[0][0])).toBeLessThan(8); expect(d(ESPIRAIS[0].at(-1)!, TRECHOS.motor.pts[1])).toBeLessThan(8);
    expect(d(fim('motor'), NA_CAMARA[0].pts[1])).toBeLessThan(8);
  });
  it('o líquido entra no radiador no alto da esquerda e sai embaixo na direita', () => { const e = TRECHOS.quente.pts.at(-1)!, s = TRECHOS.fria.pts[0]; expect(e[1]).toBeGreaterThan(100); expect(s[1]).toBeLessThan(-100); expect(e[2]).toBeGreaterThan(s[2] + 120); });
  it('na E017 a ventoinha nem entra; no dia muito quente ela liga e desliga várias vezes', () => {
    const trocas = (v: number[]) => v.filter((x, i) => i && x !== v[i - 1]).length; expect(trocas(DIAS.ameno.serie.ventoinha)).toBe(0); expect(trocas(DIAS.quente.serie.ventoinha)).toBeGreaterThan(4);
  });
  it('o que não tem fonte aparece como suposto', () => { expect(COTAS_ARREF.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(6); });
});
