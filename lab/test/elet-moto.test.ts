// P56, segunda versão: as peças e os fios no lugar delas na moto. Cada fio começa e termina onde deve, e nada atravessa nada.
import { describe, expect, it } from 'vitest';
import { ALT, estadoElet, EXEMPLARES, NOMES_ELET, onda, PARTES_ELET, percurso, poseElet, retificada, solidoFio, type P3 } from '../src/pecas/elet-viva';
import { balanco, chegadaMoto, conduz, conjuntoDe, DENTRO, DIODOS, ENTRE_CLAROES, FAROL_ACESO, FIOS_DENTRO, FIOS_MOTO, levar, MOTO, NESTA_CENA, NOMES_DENTRO, NOMES_FIO, PERCURSOS, travessia } from '../src/pecas/elet-moto';
import { pecasDoGlb, penetra, solido, type P } from './glb';

const Z: P = [0, 0, 0], fim = (n: keyof typeof FIOS_MOTO) => FIOS_MOTO[n].p[FIOS_MOTO[n].p.length - 1], ini = (n: keyof typeof FIOS_MOTO) => FIOS_MOTO[n].p[0];
const glb = new Map(['alternador', 'caixas', 'cargas'].flatMap((a) => [...pecasDoGlb(`../public/pecas/detalhado/elet-${a}.glb`)]));
const pecas = (desvio: P3 = [0, 0, 0]) => EXEMPLARES.filter((x) => NESTA_CENA(x.nome) && x.nome !== 'tampa_magneto' && x.nome !== 'carcaca').map(({ id, nome, k }) => {
  const v = glb.get(nome)!.slice(), c = conjuntoDe(nome), { a, o } = poseElet(nome, k, 0.3, 0), co = Math.cos(a), se = Math.sin(a);
  for (let i = 0; i < v.length; i += 3) { const p: P3 = [v[i], v[i + 1], v[i + 2]], q: P3 = c ? levar(c, p) : [co * p[0] - se * p[1] + o[0], se * p[0] + co * p[1] + o[1], p[2] + o[2]]; for (let j = 0; j < 3; j++) v[i + j] = q[j] + (c ? desvio[j] : 0); }
  return [id, solido(v)] as const;
});
const fios = () => NOMES_FIO.map((n) => { const { pos, ix } = solidoFio(FIOS_MOTO[n]); return [n, solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])))] as const; });
/** O fio entra na peça em que está ligado: capa do alternador, terminais do regulador, borne, farol e ventoinha. */
const LIGA: Record<string, RegExp> = { fase: /capa_estator|pontas_estator|chicote_regulador/, saida: /chicote_regulador/, bateria: /borne_mais/, farol: /farol/, ventoinha: /ventoinha/, cargas: /^$/ };
const cruzam = (P: ReturnType<typeof pecas>, F: ReturnType<typeof fios>) => F.flatMap(([f, a]) => P.filter(([p]) => !LIGA[f.split('_')[0]].test(p)).flatMap(([p, b]) => { const n = penetra(a, Z, b, Z) + penetra(b, Z, a, Z); return n > 2 ? [`${f} × ${p}: ${n}`] : []; }));

describe('o alternador no lugar dele na moto (P56)', () => {
  it('cada conjunto está inteiro, e só entram peças que existem', () => {
    for (const c of ['regulador', 'bateria', 'farol', 'ventoinha']) expect(NOMES_ELET.filter((n) => conjuntoDe(n) === c).length).toBeGreaterThan(1);
    for (const n of NOMES_ELET) if (PARTES_ELET[n].arquivo === 'alternador') expect(conjuntoDe(n)).toBeNull();
  });
  it('a moto está apoiada no chão, e o alternador à esquerda dela', () => { expect(MOTO[1]).toBeLessThan(-350); expect(MOTO[2]).toBeLessThan(-100); });
  it('a corrente segue sem falha: cada fio começa onde o anterior termina', () => {
    for (const [a, b] of [['saida', 'cargas'], ['saida', 'bateria'], ['cargas', 'farol'], ['cargas', 'ventoinha']] as const) expect(ini(b)).toEqual(fim(a));
    for (const [a, b] of [['fase_0', 'saida'], ['saida', 'cargas'], ['cargas', 'farol']] as const) { expect(chegadaMoto(b, 1.7)).toBeLessThanOrEqual(chegadaMoto(a, 1.7)); }
    for (const n of NOMES_FIO) expect(chegadaMoto(n, FAROL_ACESO)).toBe(1);
  });
  it('o fio da bateria chega ao borne positivo', () => {
    const v = glb.get('borne_mais')!, p = fim('bateria'); let perto = Infinity; for (let i = 0; i < v.length; i += 3) { const q = levar('bateria', [v[i], v[i + 1], v[i + 2]]); perto = Math.min(perto, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); } expect(perto).toBeLessThan(9);
  });
  it('o clarão para quando a corrente é zero e anda no sentido dela', () => {
    for (const f of [0, 1, 2]) for (let i = 0; i < 40; i++) { const teta = i * 0.031, d = 1e-5, v = (balanco({ teta: teta + d, pares: ALT.pares }, f) - balanco({ teta: teta - d, pares: ALT.pares }, f)) / (2 * d); expect(v / (42 * ALT.pares)).toBeCloseTo(onda(f, teta), 4); }
    expect(2 * 42).toBeLessThan(ENTRE_CLAROES / 2); expect(estadoElet(1400, true, true).saldo).toBeLessThan(0);
  });
  it('nenhum fio atravessa peça nem outro fio', () => {
    const P = pecas(), F = fios(); expect(cruzam(P, F)).toEqual([]);
    const juntos = [/^fase/, /^(saida|cargas|bateria)$/, /^(cargas|farol|ventoinha)$/], out: string[] = [];
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { if (juntos.slice(1).some((re) => re.test(F[i][0]) && re.test(F[j][0]))) continue; const n = penetra(F[i][1], Z, F[j][1], Z) + penetra(F[j][1], Z, F[i][1], Z); if (n > 0) out.push(`${F[i][0]} × ${F[j][0]}: ${n}`); }
    expect(out).toEqual([]);
  }, 60000);
  it('o teste acusa: bateria e regulador 60 mm mais à frente', () => { expect(cruzam(pecas([-60, 0, 0]), fios()).length).toBeGreaterThan(0); }, 60000);
  it('as peças grandes não se atravessam', () => {
    const G = pecas().filter(([p]) => /^(regulador|caixa_bateria|tampa_bateria|copo_rotor|farol_corpo|ventoinha_aro)/.test(p)), out: string[] = [];
    for (const [a, A] of G) for (const [b, B] of G) if (a < b && conjuntoDe(a) !== conjuntoDe(b) && penetra(A, Z, B, Z) + penetra(B, Z, A, Z) > 0) out.push(`${a} × ${b}`); expect(out).toEqual([]);
  }, 60000);
});

describe('dentro do regulador (P56, cena 5)', () => {
  it('seis diodos, dois por fio; o que sai por uns volta pelos outros, e cada fio conduz por um só de cada vez', () => {
    expect(DIODOS).toHaveLength(6);
    for (let i = 0; i < 240; i++) {
      const teta = i * 0.017, w = [0, 1, 2].map((f) => onda(f, teta)), soma = (saida: boolean) => DIODOS.filter((d) => d.saida === saida).reduce((s, d) => s + conduz(saida, w[d.f]), 0);
      expect(soma(true)).toBeCloseTo(retificada(teta), 12); expect(soma(false)).toBeCloseTo(soma(true), 12); for (const x of w) expect(conduz(true, x) * conduz(false, x)).toBe(0);
    }
  });
  it('o clarão atravessa o diodo enquanto ele conduz, sempre no mesmo sentido', () => {
    for (const saida of [true, false]) for (const f of [0, 1, 2]) for (let i = 0; i < 200; i++) { const teta = i * 0.011, k = { teta, pares: ALT.pares }, w = conduz(saida, onda(f, teta)), u = travessia(saida, f, k); if (w > 0.02) { expect(u).toBeGreaterThan(0); expect(u).toBeLessThan(1); expect(travessia(saida, f, { ...k, teta: teta + 1e-4 })).toBeGreaterThan(u); } }
  });
  it('os fios de dentro começam nos terminais dos de fora e se encontram nas emendas', () => {
    const F = FIOS_DENTRO, fimD = (n: keyof typeof F) => F[n].p[F[n].p.length - 1], perto = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (const f of [0, 1, 2] as const) { expect(perto(F[`entra_${f}`].p[0], fim(`fase_${f}`))).toBeLessThan(0.01); expect(fimD(`entra_${f}`)).toEqual(F[`sobe_${f}`].p[0]); expect(fimD(`desce_${f}`)).toEqual(F[`sobe_${f}`].p[0]); }
    expect(perto(fimD('barra_saida'), ini('saida'))).toBeLessThan(0.01);
  });
  const cabos = () => NOMES_DENTRO.map((n) => { const { pos, ix } = solidoFio(FIOS_DENTRO[n]); return [n, solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])))] as const; });
  /** Emendas: os três trechos de um fio se encontram no meio, e os de saída e de volta tocam a barra deles. */
  const emenda = (a: string, b: string) => { const [p, q] = [a, b].map((n) => n.split('_')); return p[1] === q[1] || [p, q].some(([x], i) => { const y = [q, p][i]; return y[0] === 'barra' && ((x === 'sobe' && y[1] === 'saida') || (x === 'desce' && y[1] === 'volta')); }); };
  it('nada se atravessa fora das emendas, e tudo cabe na caixa', () => {
    const C = cabos(), out: string[] = []; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) if (!emenda(C[i][0], C[j][0]) && penetra(C[i][1], Z, C[j][1], Z) + penetra(C[j][1], Z, C[i][1], Z) > 0) out.push(`${C[i][0]} × ${C[j][0]}`);
    // Diodos: longe dos fios que não são os dele.
    for (const d of DIODOS) for (const n of NOMES_DENTRO) if (n !== `${d.saida ? 'sobe' : 'desce'}_${d.f}`) for (const p of FIOS_DENTRO[n].p.length ? percurso(FIOS_DENTRO[n].p).p : []) {
      const c = levar('regulador', d.o), e = levar('regulador', [d.o[0] + 1, d.o[1], d.o[2]]), q = [0, 1, 2].map((i) => p[i] - c[i]), ao = q.reduce((s, x, i) => s + x * (e[i] - c[i]), 0), dx = Math.max(0, Math.abs(ao) - DENTRO.comprimento / 2), r = Math.sqrt(Math.max(0, q.reduce((s, x) => s + x * x, 0) - ao * ao)); if (dx === 0 && r < DENTRO.raio + 1.3) out.push(`diodo ${d.f} ${d.saida} × ${n}`);
    }
    expect(out).toEqual([]);
    const v = glb.get('regulador')!; let zMax = 0, xMax = 0; for (let i = 0; i < v.length; i += 3) { xMax = Math.max(xMax, v[i]); zMax = Math.max(zMax, v[i + 2]); }
    for (const d of DIODOS) { expect(d.o[2] - DENTRO.raio).toBeGreaterThan(0); expect(d.o[2] + DENTRO.raio).toBeLessThan(zMax); } expect(Math.max(DENTRO.saida, -DENTRO.volta) + 1.3).toBeLessThan(xMax);
  }, 60000);
});
