// P128: o quadro em 3D. Só verificação: confere o desenho contra ele mesmo, contra os lugares que já estavam no 3D e contra os textos da Aula 17; não diz que uma medida é a da moto.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { naMotoDir, PARTES_DIR, separarDir } from '../src/pecas/direcao-viva';
import { aceso, ALCANCE, CAMINHOS, DO_EIXO, FAIXA, FIXA, giroDaRoda, luzEm, MEIO_VIGA, NOMES_Q, PARTES_Q, SAI_GARFO, SAI_Q, type Sit } from '../src/pecas/quadro-vivo';
import { geometriaFreioD, referencias } from '../src/pecas/freio-d';
import { CURSO_PARADA, deslocarSusp, estadoSusp, PARTES, quadroDe, type P3 } from '../src/pecas/susp-viva';
import { FONTES_Q, VANTAGENS } from '../src/ui/quadro/apoio';
import { grupoNoQuadro, NOMES } from '../src/ui/quadro/cena';
import { DEFINICAO, FRASE_BAJAJ, naCenaQ, PASSOS, type NomeVistaQ } from '../src/ui/quadro/definicao';
import { trechos } from '../src/ui/quadro/forca';
import { doPasso, livre, ORDEM, SITUACOES, textoDoPe } from '../src/ui/quadro/quadro';
import { dentro, pecasDoGlb, solido, type Solido } from './glb';

const E = estadoSusp(CURSO_PARADA), Q = new Map<string, Float64Array>(), resto = new Map<string, { t: Float64Array; sai: P3 }>(), SITS: Sit[] = ['contorno', 'frear', 'acelerar', 'buraco_d', 'buraco_t'];
const leva = (t: Float64Array, f: (p: P3) => readonly number[]) => { const r = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) r.set(f([t[i], t[i + 1], t[i + 2]]), i); return r; }, soma = (t: Float64Array, d: readonly number[]) => leva(t, (p) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]]), glb = (n: string) => pecasDoGlb(`../public/pecas/detalhado/${n}.glb`);
const gira = (qual: 'd' | 't', c: readonly number[], lombada: boolean) => { const a = (giroDaRoda(qual, lombada) * Math.PI) / 180, k = Math.cos(a), s = Math.sin(a); return (p: P3) => [c[0] + p[0] * k - p[2] * s, p[1], c[2] + p[0] * s + p[2] * k]; };
beforeAll(() => {
  for (const [n, t] of glb('quadro')) Q.set(n, t);
  for (const [n, t] of glb('direcao-conjunto')) if (/^(coluna|mesa_superior|mesa_inferior|porca|parafuso|capa)/.test(n) && PARTES_DIR[n]) resto.set(`direcao/${n}`, { t: leva(t, (p) => naMotoDir(p).map((x) => x * 1000)), sai: DO_EIXO(separarDir(n, 1)) });
  for (const a of ['balanca', 'amortecedor'] as const) for (const [n, t] of glb(`susp-t-${a}`)) { const q = quadroDe(a, E, PARTES[n].anda), d = deslocarSusp(n, E, 0); resto.set(`${a}/${n}`, { t: leva(t, (p) => [0, 1, 2].map((k) => q.o[k] + (p[0] + d[0]) * q.x[k] + (p[1] + d[1]) * q.y[k] + (p[2] + d[2]) * q.z[k])), sai: a === 'balanca' ? SAI_Q.roda_t : SAI_Q.amortecedor }); }
  const r = referencias().eixoRoda.map((x) => x * 1000); for (const [n, t] of glb('roda-d')) resto.set(`roda_d/${n}`, { t: leva(t, gira('d', r, false)), sai: DO_EIXO(SAI_GARFO) }); for (const [n, t] of glb('susp-t-roda')) resto.set(`roda_t/${n}`, { t: leva(t, gira('t', E.eixo, false)), sai: SAI_Q.roda_t });
});
const cruza = (A: Solido, B: Solido) => { for (let k = 0; k < 3; k++) if (A.min[k] >= B.max[k] || A.max[k] <= B.min[k]) return 0; let n = 0; for (const [X, Y] of [[A, B], [B, A]]) { const a = X.amostras; for (let i = 0; i < a.length; i += 3) if (a[i] > Y.min[0] && a[i] < Y.max[0] && a[i + 1] > Y.min[1] && a[i + 1] < Y.max[1] && a[i + 2] > Y.min[2] && a[i + 2] < Y.max[2] && dentro(Y, a[i], a[i + 1], a[i + 2])) n++; } return n; };

describe('quadro em 3D (P128)', () => {
  it('toda malha do arquivo está na lista, e a lista não tem peça que falte', () => expect([...Q.keys()].sort()).toEqual([...NOMES_Q].sort()));
  it('é perimetral: as duas vigas saem da caixa de direção, passam pelos lados do motor e chegam ao pivô, sem nada do quadro embaixo do motor', () => {
    const cx = (n: string) => { const s = solido(Q.get(n)!, 0, 50); return [...s.min, ...s.max]; }, [, , , , , ] = cx('caixa');
    for (const [n, s] of [['viga_e', 1], ['viga_d', -1]] as const) { const b = cx(n), c = cx('caixa'); expect(b[3]).toBeGreaterThan(c[0]); expect(Math.min(...[1, 4].map((k) => s * b[k]))).toBeGreaterThan(0); expect(b[0]).toBeLessThan(E.P[0]); expect(b[2]).toBeLessThan(E.P[2]); }
    for (const p of MEIO_VIGA.filter((x) => x[0] > 560 && x[0] < 900)) expect(p[1], `viga em ${p[0]}`).toBeGreaterThan(95);   // dos lados do cilindro, que tem 75 mm para cada lado
    for (const [n, t] of Q) for (let i = 0; i < t.length; i += 3) if (t[i] > 640 && t[i] < 900 && t[i + 2] < 450) throw new Error(`${n} passa por baixo do motor`);
  });
  it('cada ponto de fixação desenhado está no furo da malha, a menos de 5 mm; um lugar 8 mm fora é acusado', () => {
    // O centro do furo: a média dos pontos da malha na parede dele.
    const furo = (f: (typeof FIXA)[number], dx = 0) => { const t = Q.get(f.malha)!, deitado = f.y.length > 0, [a, b] = [f.em[0] + dx, f.em[1]], k = deitado ? 2 : 1, R = f.id === 'pivo' ? 8.1 : f.r + 0.2, l: [number, number][] = []; for (let i = 0; i < t.length; i += 3) { const d = Math.hypot(t[i] - a, t[i + k] - b); if (d < R + 6) l.push([t[i], t[i + k]]); } let m = Infinity; for (let u = -10; u <= 10; u += 0.5) for (let v = -10; v <= 10; v += 0.5) { const c = [a + u, b + v]; let perto = Infinity; for (const p of l) perto = Math.min(perto, Math.hypot(p[0] - c[0], p[1] - c[1])); if (perto > R - 0.6) m = Math.min(m, Math.hypot(u, v)); } return m; };
    const fora = FIXA.map((f) => `${f.id} ${furo(f).toFixed(1)}`).filter((x) => Number(x.split(' ')[1]) > 1); expect(fora).toEqual([]); expect(furo(FIXA.find((f) => f.id === 'motor_2')!, 8)).toBeGreaterThan(5);
    const de = (id: string) => FIXA.find((f) => f.id === id)!.em; expect(Math.hypot(de('pivo')[0] - E.P[0], de('pivo')[1] - E.P[2])).toBeLessThan(5); expect(Math.hypot(de('amortecedor')[0] - E.U[0], de('amortecedor')[1] - E.U[2])).toBeLessThan(5);
    for (const [id, x, z] of [['motor_1', 847.2, 595.6], ['motor_2', 875.7, 624], ['motor_1', 842, 596.5], ['motor_2', 871, 624.5]] as const) expect(Math.hypot(de(id)[0] - x, de(id)[1] - z), `${id} contra as fotos e a casca`).toBeLessThan(5);
  });
  it('a força corre dentro das peças: cada ponto do caminho está dentro da peça ou a menos de 15 mm do metal, fora o motor, o óleo do amortecedor e o oco do pneu', () => {
    const grade = new Map<string, number[][]>(), C = 15, poe = (t: Float64Array) => { for (let i = 0; i < t.length; i += 9) { const L = Math.max(Math.hypot(t[i] - t[i + 3], t[i + 1] - t[i + 4], t[i + 2] - t[i + 5]), Math.hypot(t[i] - t[i + 6], t[i + 1] - t[i + 7], t[i + 2] - t[i + 8])), n = Math.min(60, Math.max(1, Math.ceil(L / 6))); for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { const p = [0, 1, 2].map((k) => t[i + k] + ((t[i + 3 + k] - t[i + k]) * a + (t[i + 6 + k] - t[i + k]) * b) / n), k = p.map((x) => Math.floor(x / C)).join(); const l = grade.get(k); if (l) { if (l.length < 160) l.push(p); } else grade.set(k, [p]); } } };
    const perto = (p: readonly number[]) => { const c = p.map((x) => Math.floor(x / C)); let m = Infinity; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let d = -2; d <= 2; d++) for (const q of grade.get([c[0] + a, c[1] + b, c[2] + d].join()) ?? []) m = Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); return m; };
    /** No oco de uma peça: há parede dos dois lados, e também em cima e embaixo, ou na frente e atrás. */
    const paredes = (p: readonly number[], k: number, ate: number) => [1, -1].every((s) => { for (let d = 0; d <= ate; d += C / 2) { const q = [...p]; q[k] += s * d; for (const x of grade.get(q.map((v) => Math.floor(v / C)).join()) ?? []) if (s * (x[k] - p[k]) > 0 && Math.hypot(...[0, 1, 2].filter((i) => i !== k).map((i) => x[i] - p[i])) < 11) return true; } return false; }), noOco = (p: readonly number[]) => paredes(p, 1, 60) && (paredes(p, 2, 95) || paredes(p, 0, 95));
    const r = referencias().eixoRoda.map((x) => x * 1000), fora: string[] = [], tubos = geometriaFreioD().find((g) => g.id === 'garfo.tubos')!.formas.filter((f) => f.tipo === 'cilindro'), noGarfo = (p: readonly number[]) => tubos.some((f) => { if (f.tipo !== 'cilindro') return false; const v = p.map((x, k) => x / 1000 - f.centro[k]), s = v[0] * f.eixo[0] + v[1] * f.eixo[1] + v[2] * f.eixo[2]; return Math.abs(s) < f.comprimento / 2 + 0.015 && Math.hypot(...v.map((x, k) => x - s * f.eixo[k])) < f.raio + 0.015; });
    for (const lombada of [false, true]) { grade.clear(); for (const t of Q.values()) poe(t); for (const [n, x] of resto) if (!n.startsWith('roda')) poe(x.t); for (const t of glb('roda-d').values()) poe(leva(t, gira('d', r, lombada))); for (const t of glb('susp-t-roda').values()) poe(leva(t, gira('t', E.eixo, lombada)));
      for (const sit of SITS) if ((sit.startsWith('buraco')) === lombada) for (const t of CAMINHOS[sit]) for (let i = 1; i < t.p.length; i++) { const a = t.p[i - 1], b = t.p[i], n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 12); for (let j = 0; j <= n; j++) { const p = a.map((x, k) => x + ((b[k] - x) * j) / n); if (p[0] > 590 && p[0] < 865 && Math.abs(p[1]) < 82 && p[2] < 626 && (sit === 'frear' || sit === 'acelerar')) continue;   // já no motor, que é o da moto translúcida
        if ([r, E.eixo].some((c) => Math.hypot(p[0] - c[0], p[2] - c[2]) > 225 && Math.hypot(p[0] - c[0], p[2] - c[2]) < 308 && Math.abs(p[1]) < 40)) continue; const d = perto(p); if (d > 15 && !(sit === 'buraco_t' && Math.abs(p[1]) < 0.5 && p[2] > E.D[2] && p[2] < E.U[2]) && !noGarfo(p) && !noOco(p)) fora.push(`${sit} ${p.map((x) => x.toFixed(0)).join(' ')}: ${d === Infinity ? 'longe' : d.toFixed(0)}`); } } }
    expect(fora).toEqual([]); expect(noOco([700, 0, 700]) || perto([700, 0, 700]) < 15, 'no ar, entre as vigas, não vale').toBe(false);
  }, 60000);
  it('a força vai no sentido da Aula 17, e passa pelos lugares que o texto diz, nessa ordem', () => {
    const r = referencias().eixoRoda.map((x) => x * 1000), L = { chao_d: [r[0], 0, 0], chao_t: [0, 0, 0], eixo_d: [r[0], 60, r[2]], garfo: [1214, 95, 583], caixa: naMotoDir([0, 10, 60]).map((x) => x * 1000), viga: [796, 122, 661], motor: [780, 0, 480], eixo_t: [0, 135, E.eixo[2]], balanca: [290, 108, 356], pivo: [E.P[0], 112, E.P[2]], amortecedor: [(E.D[0] + E.U[0]) / 2, 0, (E.D[2] + E.U[2]) / 2], travessa: [462, 60, 716] } as Record<string, number[]>;
    const ordem = (sit: Sit, nomes: string[]) => { const s = nomes.map((n) => aceso(L[n], sit)); s.forEach((x, i) => expect(x.d, `${sit}: ${nomes[i]}`).toBeLessThan(FAIXA.cheia)); for (let i = 1; i < s.length; i++) expect(s[i].s, `${sit}: ${nomes[i]} depois de ${nomes[i - 1]}`).toBeGreaterThan(s[i - 1].s); };
    ordem('frear', ['chao_d', 'eixo_d', 'garfo', 'caixa', 'viga', 'motor']); ordem('acelerar', ['chao_t', 'eixo_t', 'balanca', 'pivo', 'viga', 'motor']); ordem('buraco_t', ['eixo_t', 'balanca', 'pivo', 'viga']); ordem('buraco_t', ['balanca', 'amortecedor', 'travessa']); ordem('buraco_d', ['eixo_d', 'garfo', 'caixa', 'viga']); ordem('contorno', ['caixa', 'viga', 'pivo']);
    expect(aceso(L.balanca, 'frear').d).toBeGreaterThan(FAIXA.fim); expect(aceso(L.garfo, 'acelerar').d).toBeGreaterThan(FAIXA.fim);
    for (const s of SITS) { const t = trechos(s); expect(t.n).toBeLessThanOrEqual(t.a.length); expect(ALCANCE[s]).toBeGreaterThan(500); }
    // As marcas andam para a frente do caminho, e a ponta delas também aponta para lá.
    const meio = (t: number, d: number) => { let m = 0, q = -1; for (let x = 400; x < 400 + FAIXA.passo; x += 1) { const v = luzEm({ s: x, d }, 1e6, t).marca; if (v > q) { q = v; m = x; } } return m; }, anda = ((meio(0.1, 0) - meio(0, 0)) % FAIXA.passo + FAIXA.passo) % FAIXA.passo, recua = ((meio(0, 0) - meio(0, 20)) % FAIXA.passo + FAIXA.passo) % FAIXA.passo; expect(anda).toBeGreaterThan(5); expect(anda).toBeLessThan(FAIXA.passo / 2); expect(recua).toBeGreaterThan(5); expect(recua).toBeLessThan(FAIXA.passo / 2);
  });
  it('no lugar, e enquanto as peças se afastam, nada entra no quadro; uma colisão posta de propósito é acusada', () => {
    const S = new Map([...Q].map(([n, t]) => [n, solido(t, 0.6, 6)])), ruins: string[] = [], MONTADA = (a: string, b: string) => /^balanca\/(eixo_pivo|tampa_pivo|porca_pivo|luva|espacador_central)/.test(a) && /^viga/.test(b);
    for (const u of [0, 0.03, 0.1, 0.25, 0.5, 0.75, 1]) for (const [n, x] of resto) { const B = solido(soma(x.t, x.sai.map((k) => k * u)), 0.6, 6); for (const [q, s] of S) { if (MONTADA(n, q) || (n === 'direcao/coluna' && q === 'caixa')) continue; const k = cruza(B, s); if (k > 3) ruins.push(`${u} ${n} × ${q}: ${k}`); } }
    expect(ruins).toEqual([]); const x = resto.get('balanca/balanca')!; expect(cruza(solido(soma(x.t, [0, 30, 0]), 0.6, 6), S.get('viga_e')!)).toBeGreaterThan(3);
  }, 90000);
});

// ---------- A página ----------
const ao = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: number[]) => a.map((x) => x / Math.hypot(...a)), vet = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Quanto do meio quadro o ponto usa (1: na beira), pela conta da câmera do molde. */
function noQuadro(vista: string, estreita: boolean, p: number[]): number { const v = DEFINICAO.vistas(vista, estreita), d = unit([...v.d]), r = unit(vet(v.up ? [v.up[0], v.up[1], v.up[2] ?? 0] : [0, 1, 0], d)), u = vet(d, r), L = Math.max(v.h, v.w * 0.6) / (2 * Math.tan(Math.PI / 12)), e = p.map((x, i) => x - v.a[i]), k = L / (L - ao(e, d)); return Math.max((Math.abs(ao(e, r)) * k) / (v.w / 2), (Math.abs(ao(e, u)) * k) / (v.h / 2)); }
const VISTAS_DO_PASSEIO = [...new Set(PASSOS.flatMap((p) => p.cam.map(([, v]) => v)))];
describe('página do quadro (P128)', () => {
  it('o quadro inteiro cabe na área livre em todas as vistas do passeio, em tela larga e em 390 pixels', () => {
    const P: number[][] = []; for (const t of Q.values()) for (let i = 0; i < t.length; i += 99) P.push(naCenaQ([t[i], t[i + 1], t[i + 2]])); const fora: string[] = [];
    for (const v of VISTAS_DO_PASSEIO) for (const e of [false, true]) { const m = Math.max(...P.map((p) => noQuadro(v, e, p))); if (m > 1) fora.push(`${v}${e ? ' estreita' : ''}: ${m.toFixed(2)}`); } expect(fora).toEqual([]);
  });
  it('todo nome cabe no quadro da vista dele, e toca a peça dele a menos de 8 mm', () => {
    const fora: string[] = [], ver = (v: NomeVistaQ, l: string) => { for (const e of [false, true]) for (const n of NOMES) if ((n.l as string[]).includes(l) && !(e && n.largo)) { const d = l === 'separada' ? ({ garfo: DO_EIXO(SAI_GARFO), balanca: SAI_Q.roda_t, motor: SAI_Q.motor } as Record<string, P3>)[n.g] ?? [0, 0, 0] : [0, 0, 0], q = noQuadro(v, e, naCenaQ(n.em.map((x, k) => x + d[k]))); if (q > 1) fora.push(`${v}${e ? ' estreita' : ''}: ${n.t} ${q.toFixed(2)}`); } };
    for (const p of PASSOS) { const v = p.cam.at(-1)![1]; ver(v, doPasso(p, 1, false, v).lista); } ver('lado', 'geral'); ver('corte', 'corte'); ver('separada', 'separada'); expect(fora).toEqual([]);
    const T = new THREE.Triangle(), o = new THREE.Vector3(), q = new THREE.Vector3(), longe: string[] = [], de = (g: string) => (g === 'viga' || g === 'tras' ? [...Q].filter(([n]) => PARTES_Q[n].grupo === g).map(([, t]) => t) : g === 'roda_d' || g === 'roda_t' || g === 'balanca' || g === 'amortecedor' ? [...resto].filter(([n]) => n.startsWith(`${g}/`)).map(([, x]) => x.t) : []);
    for (const n of NOMES) { if (n.t === 'Lombada') continue; const ts = de(n.g); if (!ts.length) continue; let m = Infinity; q.set(...n.em); for (const t of ts) for (let i = 0; i < t.length; i += 9) { if (Math.abs(t[i] - q.x) > 90 && Math.abs(t[i + 3] - q.x) > 90) continue; T.a.fromArray(t, i); T.b.fromArray(t, i + 3); T.c.fromArray(t, i + 6); m = Math.min(m, T.closestPointToPoint(q, o).distanceTo(q)); } if (m > 8) longe.push(`${n.t} (${n.l.join()}): ${m.toFixed(1)}`); } expect(longe).toEqual([]);
  });
  it('cada passo mostra o que a pergunta pede, e a força só acende depois que a câmera começa a chegar', () => {
    const fim = PASSOS.map((p) => { const v = p.cam.at(-1)![1]; return doPasso(p, 1, false, v); }); expect(fim.map((x) => x.sit)).toEqual(['contorno', '', 'frear', 'acelerar', 'buraco_d', 'buraco_t', 'contorno', '']); expect(fim.map((x) => x.lista)).toEqual(['contorno', 'fixa', 'frear', 'acelerar', 'buraco_d', 'buraco_t', 'ganha', 'custa']); for (const p of PASSOS) expect(doPasso(p, 1, true, p.cam[0][1]).sit).toBe('');
    expect(livre({ sit: '', ver: 'tudo', corte: true, separa: false, vista: 'corte' }).lista).toBe('corte'); expect(ORDEM).toEqual(SITS);
  });
  it('os textos são os da Aula 17, e dizem o nome nas duas línguas, as vantagens com fonte e versão, o outro lado e o que é suposto', () => {
    const des = readFileSync(new URL('../../aulas/quadro-desenho.js', import.meta.url), 'utf8') as string, aula = readFileSync(new URL('../../aulas/17-quadro-e-direcao.html', import.meta.url), 'utf8') as string, liso = (x: string) => x.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    for (const s of ['frear', 'acelerar', 'buraco_d', 'buraco_t'] as const) { expect(des, SITUACOES[s].titulo).toContain(SITUACOES[s].titulo); expect(des, SITUACOES[s].caminho).toContain(SITUACOES[s].caminho); }
    for (const t of ['É o quadro que segura essa massa, que quer continuar andando.', 'O chão empurra a roda para a frente.', 'O garfo encolhe e gasta parte do golpe', 'são mais difíceis de torcer', 'sobra menos lugar para a mão e a ferramenta']) { expect(liso(aula)).toContain(t); expect(liso(PASSOS.map((p) => `${p.resposta} ${p.mais}`).join(' ')), t).toContain(t.replace('O garfo encolhe e gasta', 'O garfo encolhe e gasta')); }
    const pe = textoDoPe({ sit: 'contorno', fixa: false, so: true, lista: 'contorno', m: 1, corte: false }).join(' '); expect(liso(pe)).toMatch(/perimetral.*Perimeter Frame/); for (const v of VANTAGENS) { expect(v.fonte.length).toBeGreaterThan(10); expect(v.versao.length).toBeGreaterThan(5); } expect(VANTAGENS.length).toBeGreaterThanOrEqual(2);
    expect(PASSOS[6].mais).toContain(FRASE_BAJAJ); expect(PASSOS[6].mais).toMatch(/É frase do fabricante; não foi medido nem calculado/); expect(FONTES_Q.filter((x) => x[3] === 'suposto').length).toBeGreaterThanOrEqual(5); expect(textoDoPe({ sit: '', fixa: false, so: true, lista: 'corte', m: 0, corte: true })[2]).toContain('supostos');
    expect(PASSOS.map((p) => `${p.resposta} ${p.mais}`).join(' ')).not.toMatch(/\bN\/mm|MPa|validad/);
  });
  it('na moto translúcida, a viga dela dá lugar ao quadro, e o motor continua', () => { expect(grupoNoQuadro([0.482, 0.256, 0.075], [0.924, 0.741, 0.161])).toBe('fora'); expect(grupoNoQuadro([0.57, 0.191, -0.035], [0.939, 0.565, 0.035])).toBe('motor'); expect(grupoNoQuadro([-0.232, 0.075, -0.069], [0.232, 0.539, 0.068])).toBe('fora'); expect(grupoNoQuadro([0.599, 0.195, 0.095], [0.924, 0.337, 0.15])).toBe(''); });
});
