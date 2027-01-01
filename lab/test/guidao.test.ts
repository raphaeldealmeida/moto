// P132: o guidão tem uma origem só (`naBarra`, em pecas/freio-d.ts), no lugar da casca da moto, e tudo o que se prende nele vai junto: punhos, comandos, manetes, cilindro mestre, interruptores, cabos e mangueira.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { geometriaDirecao } from '../src/pecas/direcao';
import { eixosDaDirecao, eixosDoMestre, geometriaFreioD, naBarra, noMestre, norma, referencias, rumoDaBarra, soma, sub, type Forma, type V3 } from '../src/pecas/freio-d';
import { caboAoPunho, geometriaInjecao } from '../src/pecas/injecao';
import { geometriaLote19 } from '../src/pecas/lote19';
import { geometriaLote20 } from '../src/pecas/lote20';
import { geometriaLote21 } from '../src/pecas/lote21';
import { DEFINICAO as FREIO, PECAS_D } from '../src/ui/freiod/definicao';
import { DEFINICAO as INJ } from '../src/ui/inj/definicao';
import { NOMES as DA_INJ } from '../src/ui/inj/nomes';
import { doGlb } from '../src/ui/inj/pecas';
import type { Definicao } from '../src/ui/sistema/definicao';
import { pecasDoGlb } from './glb';

const todas = (s = {}) => new Map([...geometriaFreioD(s), ...geometriaInjecao(s), ...geometriaLote19(s), ...geometriaLote20(s), ...geometriaLote21(s), ...geometriaDirecao(s)].map((g) => [g.id, g.formas]));
const P = todas(), tubo = (id: string, m = P) => (m.get(id)!.find((f) => f.tipo === 'tubo') as Extract<Forma, { tipo: 'tubo' }>).pontos, mm = (a: V3, b: V3) => norma(sub(a, b)) * 1000;
/** Quanto o ponto está fora da caixa alinhada com a moto (mm); 0, dentro. */
const foraDa = (p: V3, f: Forma) => { if (f.tipo !== 'caixa') throw new Error('caixa'); return Math.hypot(...[0, 1, 2].map((k) => Math.max(0, Math.abs(p[k] - f.centro[k]) - f.dims[k] / 2))) * 1000; };
/** Distância do ponto ao eixo da barra, do lado dele (mm). */
const daBarra = (p: V3) => { const l = Math.sign(p[1]), a = naBarra(l * 0.09), e = rumoDaBarra(l), v = sub(p, a), t = v[0] * e[0] + v[1] * e[1] + v[2] * e[2]; return norma(sub(v, [e[0] * t, e[1] * t, e[2] * t])) * 1000; };

describe('guidão (P132)', () => {
  it('é a barra da casca da moto: seis pontos a menos de 10 mm, lidos do script dela', () => {
    const py = readFileSync(new URL('../../ref/blender/casca_ug2_pecas.py', import.meta.url), 'utf8') as string, n = py.match(/G = lambda y, z=0\.0, x=0\.0: R\(float\(np\.interp\(y, \[([\d., ]+)\], \[([\d., ]+)\]\)\) \+ x, y, float\(np\.interp\(y, \[[\d., ]+\], \[([\d., ]+)\]\)\)/)!.slice(1).map((t) => t.split(',').map(Number));
    for (const l of [1, -1]) for (const y of [0.09, 0.25, 0.4]) { const k = (y - n[0][0]) / (n[0][1] - n[0][0]), c: V3 = [n[1][0] + k * (n[1][1] - n[1][0]), l * y, n[2][0] + k * (n[2][1] - n[2][0])]; expect(mm(naBarra(l * y), c), `y ${l * y}`).toBeLessThan(1); }
    const m = py.match(/Matrix\.Translation\(\(([\d.]+), (-?\.\d+), ([\d.]+)\)\)/)!.slice(1).map(Number) as V3; expect(mm(referencias().mestre, m)).toBeLessThan(10);   // e o cilindro mestre também
  });
  it('as malhas da direção têm a barra no mesmo eixo que as formas simples', () => {
    const G = pecasDoGlb('../public/pecas/detalhado/direcao-guidao.glb'), e = eixosDaDirecao();
    for (const [n, l] of [['barra_e', 1], ['barra_d', -1]] as const) { const t = G.get(n)!; for (let i = 0; i < t.length; i += 3) { const p = soma(e.o, [0, 1, 2].map((k) => (t[i] * e.x[k] + t[i + 1] * e.y[k] + t[i + 2] * e.z[k]) / 1000) as V3); expect(Math.sign(p[1])).toBe(l); expect(daBarra(p)).toBeLessThan(11.6); } }
  });
  it('a braçadeira do cilindro mestre abraça a barra, e o cilindro fica de pé, ao longo dela', () => {
    const e = eixosDoMestre(); expect(daBarra(noMestre([-33, 15, 0]))).toBeLessThan(0.01); expect(e.o[1]).toBeCloseTo(-0.178, 9);
    for (const [a, b] of [[e.x, e.y], [e.y, e.z], [e.z, e.x]]) expect(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]).toBeCloseTo(0, 9);
    expect(e.x[2]).toBe(0); expect(e.x[0]).toBeGreaterThan(0.9); expect(e.z[2]).toBeGreaterThan(0.99); expect(e.x[0] * (e.y[1] * e.z[2] - e.y[2] * e.z[1]) - e.x[1] * (e.y[0] * e.z[2] - e.y[2] * e.z[0]) + e.x[2] * (e.y[0] * e.z[1] - e.y[1] * e.z[0])).toBeCloseTo(1, 9);   // sem espelho
  });
  it('cabos e mangueira ligados: cada ponta a menos de 3 mm da peça em que entra', () => {
    expect(mm(tubo('freio.d.mangueira_mestre_abs')[0], noMestre([0, 51, -19]))).toBeLessThan(0.01);                                    // dentro do bocal, no arquivo do cilindro
    expect(foraDa(tubo('injecao.cabo_acelerador').at(-1)!, P.get('p39.20')![0])).toBeLessThan(3); expect(caboAoPunho().at(-1)).toEqual(tubo('injecao.cabo_acelerador').at(-1));
    expect(foraDa(tubo('p48.2')[0], P.get('p39.11')![0])).toBeLessThan(3); expect(mm(tubo('p48.2').at(-1)!, tubo('p48.2').at(-2)!)).toBeLessThan(120);
    for (const id of ['p39.19', 'p39.20']) expect(daBarra((P.get(id)![0] as Extract<Forma, { tipo: 'caixa' }>).centro), id).toBeLessThan(0.01);
    for (const [id, de] of [['p39.13', 'p39.11'], ['p39.11', 'p39.19']] as const) { const a = P.get(id)![0], b = P.get(de)![0]; if (a.tipo !== 'caixa' || b.tipo !== 'caixa') throw new Error(id); expect(Math.hypot(...[0, 1, 2].map((k) => Math.max(0, Math.abs(a.centro[k] - b.centro[k]) - (a.dims[k] + b.dims[k]) / 2))) * 1000, `${id} junto de ${de}`).toBeLessThan(12); }
  });
  it('uma origem só: se a direção muda de lugar, tudo o que se prende à barra anda junto', () => {
    const d = { 'dir.trail': 0.085 + 0.02 }, Q = todas(d), anda = sub(naBarra(0.2, d), naBarra(0.2)); expect(norma(anda)).toBeCloseTo(0.02, 6);
    const centro = (m: typeof P, id: string): V3 => { const f = m.get(id)![0]; return f.tipo === 'tubo' ? f.pontos[0] : f.centro; };
    for (const id of ['direcao.guidao', 'freio.d.cilindro_mestre', 'freio.d.manete', 'freio.d.mangueira_mestre_abs', 'p34.9', 'p39.11', 'p39.13', 'p39.19', 'p39.20', 'p48.2']) expect(norma(sub(sub(centro(Q, id), centro(P, id)), anda)), id).toBeLessThan(1e-9);
    expect(norma(sub(sub(tubo('injecao.cabo_acelerador', Q).at(-1)!, tubo('injecao.cabo_acelerador').at(-1)!), anda))).toBeLessThan(1e-9);
  });
});

// ---------- Câmeras: a peça inteira na área livre, e não só o nome dela (conta de `doVista`, sistema/pagina.ts, a mesma de vistas-motor.test.ts) ----------
const ao = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], un = (a: number[]) => a.map((x) => x / Math.hypot(...a)), vet = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cena = ([x, y, z]: readonly number[]) => [-1000 * y, 1000 * z, -1000 * x];
function usa(D: Pick<Definicao, 'vistas'>, vista: string, estreita: boolean, p: number[]) {
  const v = D.vistas(vista, estreita), d = un([...v.d]), r = un(vet((v.up ? [v.up[0], v.up[1], v.up[2] ?? 0] : [0, 1, 0]) as number[], d)), u = vet(d, r), L = Math.max(v.h, v.w * 0.6) / (2 * Math.tan(Math.PI / 12)), e = p.map((x, i) => x - v.a[i]), k = L / (L - ao(e, d));
  return [(Math.abs(ao(e, r)) * k) / (v.w / 2), (Math.abs(ao(e, u)) * k) / (v.h / 2)];
}
/** Pontos da superfície de uma forma simples, em metros: o bastante para achar a beira. */
function beira(f: Forma): V3[] {
  const cubo = (c: V3, r: number): V3[] => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => soma(c, [d[0] * r, d[1] * r, d[2] * r]));
  if (f.tipo === 'tubo') return f.pontos.flatMap((p) => cubo(p, f.raio)); if (f.tipo === 'cilindro') return [-0.5, 0.5].flatMap((k) => cubo(soma(f.centro, [f.eixo[0] * k * f.comprimento, f.eixo[1] * k * f.comprimento, f.eixo[2] * k * f.comprimento]), f.raio * 0.9));
  if (f.tipo === 'caixa') return cubo(f.centro, 0).concat([0, 1, 2].flatMap((k) => [-0.5, 0.5].map((s) => soma(f.centro, [0, 1, 2].map((i) => (i === k ? s * f.dims[k] : 0)) as V3)))); return [f.centro];
}
const passa = (D: Pick<Definicao, 'vistas'>, vista: string, pontos: [string, number[]][]) => [false, true].flatMap((e) => pontos.flatMap(([id, p]) => { const q = Math.max(...usa(D, vista, e, p)); return q > 1 ? [`${vista}${e ? ' em pé' : ''} ${id} ${q.toFixed(2)}`] : []; }));
const doFreio = (...ids: string[]) => ids.flatMap((id) => PECAS_D.find((g) => g.id === id)!.formas.flatMap(beira).map((p): [string, number[]] => [id, cena(p)]));
const M_ = [...pecasDoGlb('../public/pecas/detalhado/freio-d-mestre.glb')], malhaMestre = (so: RegExp) => M_.filter(([n]) => so.test(n)).flatMap(([n, t]) => { const r: [string, number[]][] = []; for (let i = 0; i < t.length; i += 30) r.push([n, cena(noMestre([t[i], t[i + 1], t[i + 2]]))]); return r; });
const so1 = (l: string[]) => [...new Map(l.map((x) => [x.replace(/ [\d.]+$/, ''), x])).values()];

describe('câmeras que mostram o guidão (P132)', () => {
  it('freio dianteiro: a manete com o cilindro cabe inteira na vista dela; no corte, o cilindro', () => {
    expect(so1([...passa(FREIO, 'guidao', malhaMestre(/corpo|tampa|brac|saida/)), ...[false].flatMap(() => passa({ vistas: (v, e) => FREIO.vistas(v as never, e && false) }, 'guidao', malhaMestre(/manete/))), ...passa(FREIO, 'guidaoCorte', malhaMestre(/corpo|tampa|pistao|mola/))])).toEqual([]);
  });
  it('freio dianteiro: nas vistas de longe, o guidão e a mangueira cabem junto com a roda', () => {
    const tudo = doFreio('direcao.guidao', 'freio.d.cilindro_mestre', 'freio.d.manete', 'freio.d.mangueira_mestre_abs', 'abs.unidade');
    expect(so1([...passa(FREIO, 'lado', tudo), ...passa(FREIO, 'frente', tudo), ...passa(FREIO, 'freio', tudo), ...passa(FREIO, 'direcao', tudo.filter(([id]) => id !== 'abs.unidade')), ...passa(FREIO, 'caminho', doFreio('freio.d.cilindro_mestre', 'freio.d.mangueira_mestre_abs', 'abs.unidade', 'freio.d.pinca')), ...passa(FREIO, 'separado', doFreio('direcao.guidao', 'freio.d.cilindro_mestre'))])).toEqual([]);
  });
  it('injeção: no passo do acelerador, o punho inteiro, o cabo e a polia', () => {
    const punho = [-0.2, -0.3115, -0.402].flatMap((y) => beira({ tipo: 'tubo', pontos: [naBarra(y)], raio: 0.0195 })).map((p): [string, number[]] => ['punho', cena(p)]), cabo = caboAoPunho().map((p): [string, number[]] => ['cabo', cena(p)]), nomes = DA_INJ.filter((n) => (n.l as readonly string[]).includes('punho')).map((n): [string, number[]] => [n.t, doGlb(n.em)]);
    expect(so1(passa(INJ, 'punho', [...punho, ...cabo, ...nomes]))).toEqual([]);
    expect(daBarra(((p) => [-p[2] / 1000, -p[0] / 1000, p[1] / 1000] as V3)(doGlb(DA_INJ.find((n) => n.p === '@punho')!.em)))).toBeLessThan(30);
  });
  it('E009 e página antiga do freio: de lado e de frente, o guidão e a roda cabem na altura e, com a tela em pé (3 por 4), na largura', () => {
    const num = (t: string) => t.split(',').map((x) => { const m = x.trim(); return m === 'L - 0.1' ? 1.363 - 0.1 : m.startsWith('r.lado * ') ? -Number(m.slice(9)) : Number(m); }), T = Math.tan((16 * Math.PI) / 180), ruins: string[] = [], tudo = [...doFreio('direcao.guidao'), ...[0, 90, 180, 270].map((g): [string, number[]] => ['roda', cena([1.363 + 0.296 * Math.cos((g * Math.PI) / 180), 0, 0.296 + 0.296 * Math.sin((g * Math.PI) / 180)])])];
    for (const arq of ['e009', 'f5freio']) { const s = readFileSync(new URL(`../src/ui/${arq}.ts`, import.meta.url), 'utf8') as string; for (const v of ['lado', 'frente']) {
      const m = s.match(new RegExp(`\\n    ${v}: (?:\\(\\) => )?\\[\\[([^\\]]+)\\], \\[([^\\]]+)\\]\\]`))!, a = cena(num(m[1])), d0 = cena(num(m[2])), L = Math.hypot(...d0), d = un(d0), r = un(vet([0, 1, 0], d)), u = vet(d, r);
      for (const [id, p] of tudo) { const e = p.map((x, i) => x - a[i]), k = L - ao(e, d), q = [Math.abs(ao(e, u)) / (k * T), Math.abs(ao(e, r)) / (k * T * 0.75)]; if (Math.max(...q) > 1) ruins.push(`${arq} ${v} ${id} ${q.map((x) => x.toFixed(2))}`); } } }
    expect(ruins).toEqual([]);
  });
  it('o teste acusa: a câmera de antes, com o guidão 154 mm mais alto', () => { const antes = { vistas: (v: string, e: boolean) => { const q = FREIO.vistas(v as never, e); return { ...q, a: [q.a[0], q.a[1] - 154, q.a[2] - 53] as [number, number, number] }; } }; expect(passa(antes, 'guidao', malhaMestre(/corpo|tampa/)).length).toBeGreaterThan(3); });
});
