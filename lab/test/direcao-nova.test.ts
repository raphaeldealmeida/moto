// P126: a direção por dentro. Só verificação: confere o desenho contra ele mesmo e contra a conta do E009 (modelos/direcao.ts); não diz que o lugar de uma peça é o da moto.
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { esterco } from '../src/modelos/direcao';
import { geoDirecao, valor } from '../src/parametros';
import { ABRE, BALANCA, lugarDirecao, naMotoDir, naPilha, NOMES_DIR, PARTES_DIR, PILHA, poseDir, separarDir, SO_EMBAIXO, TOMBA, TUBO, VAO, Z_CIMA, type ArquivoDir } from '../src/pecas/direcao-viva';
import { refDirecao } from '../src/pecas/direcao';
import { geometriaFreioD, referencias, type V3 } from '../src/pecas/freio-d';
import { grupoDaMoto, NOMES, type NomeDir } from '../src/ui/direcao/cena';
import { deltaDe, D_MAX as FIM, estadoDir, noPuxa, noTomba, noToque, RETO, TRAIL_FIM, TRAIL_RETO } from '../src/ui/direcao/conta';
import { DEFINICAO, ERGUE, naCenaMm, PASSOS, type NomeVistaDir } from '../src/ui/direcao/definicao';
import { doPasso, LISTA } from '../src/ui/direcao/quadro';
import { dentro, pecasDoGlb, solido, type Solido } from './glb';

const D_MAX = valor('dir.esterco_max'), RECUO = 0.25, malhas = new Map<string, Float64Array>();
const caso = (nome: string, o: { delta?: number; u?: number; abre?: number; a?: number } = {}) => { const t = malhas.get(nome)!, r = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) r.set(poseDir(nome, [t[i], t[i + 1], t[i + 2]], o.delta ?? 0, o.u, o.abre, o.a), i); return r; };
/** Pontos da casca de uma dentro da outra, nos dois sentidos. */
const cruza = (A: Solido, B: Solido) => { for (let k = 0; k < 3; k++) if (A.min[k] >= B.max[k] || A.max[k] <= B.min[k]) return 0; let n = 0; for (const [X, Y] of [[A, B], [B, A]]) { const a = X.amostras; for (let i = 0; i < a.length; i += 3) if (a[i] > Y.min[0] && a[i] < Y.max[0] && a[i + 1] > Y.min[1] && a[i + 1] < Y.max[1] && a[i + 2] > Y.min[2] && a[i + 2] < Y.max[2] && dentro(Y, a[i], a[i + 1], a[i + 2])) n++; } return n; };
const prontos = new Map<string, Solido>(), S = (nome: string, o: Parameters<typeof caso>[1] = {}, recuo = RECUO) => { const g = PARTES_DIR[nome].gira, k = [nome, recuo, g ? o.delta ?? 0 : 0, o.u ?? 0, o.abre ?? 0, g === 1 ? o.a ?? 0 : 0].join(); let s = prontos.get(k); if (!s) prontos.set(k, s = solido(caso(nome, o), recuo, 2)); return s; };
/** O que é montado uma na outra, com ajuste: a lâmina usinada na mesa, a coluna prensada na mesa e a rosca. */
const JUNTAS = (a: string, b: string) => [a, b].sort().join() in { 'coluna,porca': 1, 'coluna,parafuso': 1, 'coluna,rosca_coluna': 1, 'porca,rosca_porca': 1 } || a.replace('_usinada', '') === b.replace('_usinada', '');
beforeAll(() => { for (const a of ['caixa', 'conjunto', 'guidao'] as ArquivoDir[]) for (const [n, t] of pecasDoGlb(`../public/pecas/detalhado/direcao-${a}.glb`)) { expect(PARTES_DIR[n]?.arquivo, n).toBe(a); malhas.set(n, t); } });

describe('direção por dentro (P126)', () => {
  it('toda malha dos arquivos está na lista, e a lista não tem peça que falte', () => expect([...malhas.keys()].sort()).toEqual([...NOMES_DIR].sort()));
  it('o arquivo cai na linha do E009: a origem e o Z dele estão no eixo de direção, e os tubos do garfo passam pelos furos das mesas', () => {
    const l = lugarDirecao(), r = refDirecao(), d = l.o.map((x, i) => x - r.pontoNoSolo[i]), s = d[0] * r.u[0] + d[2] * r.u[2]; expect(Math.hypot(d[0] - s * r.u[0], d[1], d[2] - s * r.u[2])).toBeLessThan(1e-12);
    const tubo = geometriaFreioD().find((g) => g.id === 'garfo.tubos')!.formas[1]; if (tubo.tipo !== 'cilindro') throw new Error('tubo');
    const noFuro = naMotoDir([45, 95, 0]), v = tubo.centro.map((x, i) => x - noFuro[i]) as V3, ao = v[0] * r.u[0] + v[2] * r.u[2]; expect(Math.hypot(v[0] - ao * r.u[0], v[1], v[2] - ao * r.u[2]) * 1000).toBeLessThan(0.1);
  });
  it('reto, nenhuma peça entra na outra', () => {
    const ruins: string[] = []; for (const [i, a] of NOMES_DIR.entries()) for (const b of NOMES_DIR.slice(i + 1)) { if (JUNTAS(a, b)) continue; const n = cruza(S(a), S(b)); if (n > 3) ruins.push(`${a} × ${b}: ${n}`); } expect(ruins).toEqual([]);
  }, 60000);
  it('de batente a batente, de 3 em 3 graus, o que gira não entra no que fica parado, nem as esferas nas pistas', () => {
    const parados = NOMES_DIR.filter((n) => PARTES_DIR[n].gira === 0), ruins: string[] = [];
    for (let g = -12; g <= 12; g++) { const delta = Math.max(-D_MAX, Math.min(D_MAX, (g * 3 * Math.PI) / 180)); for (const a of NOMES_DIR) for (const b of NOMES_DIR) { const ga = PARTES_DIR[a].gira, gb = PARTES_DIR[b].gira; if (!(ga === 1 && parados.includes(b)) && !(ga === 0.5 && gb !== 0.5)) continue; const n = cruza(S(a, { delta }), S(b, { delta })); if (n > 3) ruins.push(`${(delta * 57.3).toFixed(0)}° ${a} × ${b}: ${n}`); } for (const k of [...prontos.keys()]) if (!k.includes(',0,0,0,0')) prontos.delete(k); }
    expect(ruins).toEqual([]);
  }, 120000);
  it('no ângulo do E009 o chifre encosta no dente do quadro, dos dois lados, com menos de 0,5 mm; meio grau depois, entraria nele', () => {
    const dente = solido(malhas.get('caixa')!, 0), vao = (s: number, mais = 0) => { const t = caso('mesa_inferior_usinada', { delta: s * (D_MAX + mais) }); let m = Infinity; for (let i = 0; i < t.length; i += 3) { const [x, y, z] = t.subarray(i, i + 3); if (x > -30 || z > -6 || z < -16) continue; const a = Math.atan2(y, -x), r = Math.hypot(x, y); if (r > 32.2 && r < 41.5 && Math.abs(a) < 0.35) m = Math.min(m, r * (Math.abs(a) - 7.611 / 57.2958)); } return m; };
    for (const s of [1, -1]) { expect(Math.abs(vao(s)), `lado ${s}`).toBeLessThan(0.5); expect(cruza(S('mesa_inferior_usinada', { delta: s * (D_MAX + 0.035) }, 0.05), dente)).toBeGreaterThan(0); }
  });
  it('separadas, as peças correm só no eixo da direção, com o mesmo vão entre vizinhas, na ordem da montagem, e a mais externa fica na ponta', () => {
    for (const [lado, s] of [['cima', 1], ['baixo', -1]] as const) { let ponta = TUBO[s > 0 ? 1 : 0]; for (const { nomes, z } of PILHA[lado]) { const d = separarDir(nomes[0], 1); for (const n of nomes) expect(separarDir(n, 1)).toBe(d); const perto = (s > 0 ? z[0] : z[1]) + d; expect(s * (perto - ponta)).toBeCloseTo(VAO, 9); ponta = (s > 0 ? z[1] : z[0]) + d; } expect(PILHA[lado].at(-1)!.nomes[0]).toBe(s > 0 ? 'parafuso' : 'mesa_inferior'); }
    for (const { nomes, z } of [...PILHA.cima, ...PILHA.baixo]) if (!/mesa_/.test(nomes[0])) { const c = nomes.map((n) => solido(malhas.get(n)!, 0)), lo = Math.min(...c.map((x) => x.min[2])), hi = Math.max(...c.map((x) => x.max[2])); expect(Math.abs(lo - z[0]), nomes[0]).toBeLessThan(0.6); expect(Math.abs(hi - z[1]), nomes[0]).toBeLessThan(0.6); }
  });
  it('nenhuma peça entra na outra no caminho da separação', () => {
    const N = NOMES_DIR.filter(naPilha), ruins: string[] = []; for (const u of [0.02, 0.06, 0.15, 0.35, 0.6, 1]) for (const [i, a] of N.entries()) for (const b of N.slice(i + 1)) { if (JUNTAS(a, b) || separarDir(a, 1) === separarDir(b, 1)) continue; const n = cruza(S(a, { u }), S(b, { u })); if (n > 3) ruins.push(`${u} ${a} × ${b}: ${n}`); } expect(ruins).toEqual([]);
  }, 120000);
  it('com a porca frouxa do desenho, a coluna balança e a pista não entra nas esferas', () => {
    for (const a of [BALANCA, -BALANCA]) for (const [x, y] of [['pista_porca', 'esferas_cima'], ['pista_mesa', 'esferas_baixo'], ['coluna', 'caixa'], ['mesa_inferior', 'caixa'], ['capa', 'caixa'], ['pista_porca', 'pista_quadro_cima'], ['pista_mesa', 'pista_quadro_baixo']]) expect(cruza(S(x, { abre: ABRE, a }, 0.35), S(y, { abre: ABRE, a }, 0.35)), `${x} × ${y} a ${a}`).toBeLessThanOrEqual(3);
  });
  it('sem o rolamento de baixo, a coluna tomba em volta do de cima e encosta no tubo sem entrar nele; um sexto de ângulo a mais, entraria', () => {
    const giram = NOMES_DIR.filter((n) => PARTES_DIR[n].gira === 1 && naPilha(n) && !SO_EMBAIXO.has(n)), fixas = ['caixa', 'pista_quadro_cima', 'esferas_cima', 'gaiola_cima'], em = (n: string, a: number) => { const t = malhas.get(n)!, r = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) r.set(poseDir(n, [t[i], t[i + 1], t[i + 2]], 0, 0, ABRE / 2, a, Z_CIMA), i); return solido(r, 0.1, 2); }, P = fixas.map((n) => solido(malhas.get(n)!, 0.1, 2));
    for (const a of [-TOMBA / 2, -TOMBA]) for (const n of giram) for (const [i, f] of fixas.entries()) expect(cruza(em(n, a), P[i]), `${n} × ${f} a ${a}`).toBeLessThanOrEqual(3); expect(cruza(em('coluna', -TOMBA * 1.17), P[0])).toBeGreaterThan(3); expect(Math.min(...Array.from({ length: 60 }, (_, i) => noTomba(i / 15)))).toBeCloseTo(-TOMBA, 9);
  }, 60000);
  it('a conferência acusa uma colisão posta de propósito: 6 graus além do batente, e a porca 4 mm para baixo', () => {
    expect(cruza(S('mesa_inferior', { delta: D_MAX + 0.105 }), S('caixa'))).toBeGreaterThan(3); expect(cruza(S('pista_porca', { abre: -1.5 }), S('esferas_cima'))).toBeGreaterThan(3);
  });
  it('roda e guidão viram juntos e para o mesmo lado, em volta do eixo inclinado, e o contato do pneu cai onde a conta do E009 diz', () => {
    const r = referencias(), l = lugarDirecao(), noArquivo = (p: V3) => { const d = p.map((x, i) => x - l.o[i]); return [l.x, l.y, l.z].map((e) => 1000 * (d[0] * e[0] + d[1] * e[1] + d[2] * e[2])); }, gira = (p: V3, delta: number) => naMotoDir(poseDir('coluna', noArquivo(p), delta));
    for (const delta of [0.3, D_MAX, -D_MAX]) {
      const A = gira(r.eixoRoda, delta), B = gira([r.eixoRoda[0] + 0.1, 0, r.eixoRoda[2]], delta), frente = Math.atan2(B[1] - A[1], B[0] - A[0]); expect(Math.sign(frente)).toBe(Math.sign(delta));   // para a esquerda, a frente da roda vai para +y
      const e = naMotoDir(poseDir('manopla_e', [0, 350, 340], delta)), d = naMotoDir(poseDir('manopla_d', [0, -350, 340], delta)); expect(Math.sign(d[0] - e[0])).toBe(Math.sign(delta));   // e a manopla direita vai para a frente
      // O ponto mais baixo do pneu, pela roda girada aqui, contra `esterco`.
      const n = sub3(gira([r.eixoRoda[0], 0.1, r.eixoRoda[2]], delta), A).map((x) => x * 10), k = Math.hypot(n[0], n[1]), R = valor('pneu.d.raio'), P = [A[0] + (R * n[2] * n[0]) / k, A[1] + (R * n[2] * n[1]) / k, A[2] - R * k], c = esterco(geoDirecao(), delta);
      expect(P[2]).toBeCloseTo(c.queda, 9); expect(P[1]).toBeCloseTo(c.contato[1], 9); expect(P[0] - r.eixoRoda[0]).toBeCloseTo(c.contato[0], 9);
    }
  });
});

// ---------- A página: nomes no quadro e na peça, e o que cada passo mostra ----------
const ao = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: number[]) => a.map((x) => x / Math.hypot(...a)), vet = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Quanto do meio quadro o ponto usa (1: na beira), pela conta da câmera do molde, como em vistas-motor.test.ts. */
function noQuadro(vista: string, estreita: boolean, p: number[]): number {
  const v = DEFINICAO.vistas(vista, estreita), d = unit([...v.d]), r = unit(vet(v.up ? [v.up[0], v.up[1], v.up[2] ?? 0] : [0, 1, 0], d)), u = vet(d, r), L = Math.max(v.h, v.w * 0.6) / (2 * Math.tan(Math.PI / 12)), e = p.map((x, i) => x - v.a[i]), k = L / (L - ao(e, d)); return Math.max((Math.abs(ao(e, r)) * k) / (v.w / 2), (Math.abs(ao(e, u)) * k) / (v.h / 2));
}
const onde = (n: NomeDir, delta: number, u: number, sobe: number) => naCenaMm(soma3(naMotoDir(poseDir(n.parte in PARTES_DIR ? n.parte : 'coluna', n.em, delta, n.parte in PARTES_DIR ? u : 0)), [0, 0, sobe])), soma3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Cada vista com nomes: de que esterço a que esterço ela é vista, a separação e se a moto está erguida. */
const VISTOS: [NomeVistaDir, NomeDir['l'][number], number[], number, number][] = [
  ['lado', 'longe', [0.3, 0, -0.3], 0, 0], ['frente', 'frente', [D_MAX, 0, -D_MAX], 0, 0], ['frente', 'frente', [0.1, -0.1], 0, ERGUE], ['garfo', 'garfo', [0], 0, 0], ['garfo', 'garfo', [0], 0, ERGUE], ['pecas', 'pecas', [0.3, 0, -0.3], 0, 0],
  ['corte', 'corte', [0], 0, 0], ['corte', 'sem', [0], 0, 0], ['cima', 'cima', [0], 0, ERGUE], ['baixo', 'baixo', [0], 0, 0], ['separada', 'separada', [0], 1, 0], ['batente', 'batente', [D_MAX, 0, -D_MAX], 0, 0],
];
describe('página da direção (P126)', () => {
  it('todo nome cabe no quadro da vista dele, em tela larga e em 390 pixels; uma vista olhada fora do lugar é acusada', () => {
    const fora: string[] = []; for (const [v, l, giros, u, sobe] of VISTOS) for (const e of [false, true]) for (const d of giros) for (const n of NOMES) if (n.l.includes(l) && !(e && n.largo)) { const q = noQuadro(v, e, onde(n, d, u, sobe)); if (q > 1) fora.push(`${v}${e ? ' estreita' : ''} a ${(d * 57.3).toFixed(0)}°: ${n.t} ${q.toFixed(2)}`); }
    expect(fora).toEqual([]); expect(NOMES.filter((n) => n.l.includes('cima') && noQuadro('cima', false, onde(n, 0, 0, -0.04)) > 1).length).toBeGreaterThan(3);
  });
  it('cada nome toca a peça dele: a menos de 6 mm da casca, ou dentro dela nas vistas em corte', () => {
    const longe: string[] = []; for (const n of NOMES) { const nome = /^esferas/i.test(n.t) && n.parte === 'caixa' ? (n.em[2] > 100 ? 'esferas_cima' : 'esferas_baixo') : n.parte, t = malhas.get(nome); if (!t || n.so === 'frouxa') continue; let m = Infinity; const q = new THREE.Vector3(...n.em), T = new THREE.Triangle(), o = new THREE.Vector3(); for (let i = 0; i < t.length; i += 9) { T.a.fromArray(t, i); T.b.fromArray(t, i + 3); T.c.fromArray(t, i + 6); m = Math.min(m, T.closestPointToPoint(q, o).distanceTo(q)); } if (m > 6 && !dentro(solido(t, 0), n.em[0], n.em[1], n.em[2])) longe.push(`${n.t} (${n.l.join()}): ${m.toFixed(1)}`); } expect(longe).toEqual([]);
  });
  it('o esterço e o trail da tela são os da conta do E009, e o controle para a direita vira para a direita', () => {
    for (const m of [0, 0.2, RETO, 0.8, 1]) { const e = estadoDir(m), c = esterco(geoDirecao(), deltaDe(m)); expect([e.trail, e.queda, ...e.contato, ...e.eixo]).toEqual([c.trailSolo, c.queda, c.contato[0], c.contato[1], c.eixoNoSolo[0], c.eixoNoSolo[1]]); } expect(deltaDe(1)).toBe(-FIM); expect(deltaDe(RETO)).toBe(0); expect(TRAIL_RETO).toBeCloseTo(0.085, 9); expect(TRAIL_FIM).toBeLessThan(TRAIL_RETO);
  });
  it('os testes do manual: com a folga certa o toque leva até o batente; apertada, para antes; só frouxa a coluna balança', () => { const fim = (f: 'certa' | 'frouxa' | 'apertada') => noToque(4, f); expect(fim('certa')).toBe(1); expect(fim('apertada')).toBeLessThan(0.65); expect(fim('apertada')).toBeGreaterThan(0.52); const balanca = (f: 'certa' | 'frouxa' | 'apertada') => Math.max(...[0.2, 0.4, 0.9].map((t) => Math.abs(noPuxa(t, f)))); expect(balanca('certa') + balanca('apertada')).toBe(0); expect(balanca('frouxa')).toBe(BALANCA); });
  it('na casca, o para-lama, o farol e os espelhos viram com o guidão, e nada da roda fica para trás', () => {
    const r = referencias().eixoRoda, caixa = (x: number, y: number, z: number, h: number): [number[], number[]] => [[x - h, y - h, z - h], [x + h, y + h, z + h]];
    for (const [n, a, b] of [['para-lama', [1.03, 0.23, -0.07], [1.53, 0.63, 0.07]], ['farol', [1.2, 0.74, -0.13], [1.33, 0.97, 0.13]], ['espelho', [0.9, 1.15, 0.3], [0.94, 1.23, 0.42]]] as [string, number[], number[]][]) expect(grupoDaMoto(a, b), n).toBe('vira');   // caixas lidas da casca
    for (let g = 0; g < 360; g += 15) expect(grupoDaMoto(...caixa(r[0] + 0.288 * Math.cos((g * Math.PI) / 180), r[2] + 0.288 * Math.sin((g * Math.PI) / 180), 0.03, 0.015)), `gomo a ${g}°`).toBe('fora');
    expect(grupoDaMoto([0.48, 0.27, 0.08], [0.92, 0.75, 0.16])).toBe('');
  });
  it('cada passo mostra o que a pergunta pede', () => {
    const fim = PASSOS.map((p) => { const v = p.cam.at(-1)![1]; return doPasso(p, 1, false, v, v); }); expect(fim.map((x) => x.lista)).toEqual(['frente', 'sem', '', 'cima', 'cima', 'batente', 'chao']); expect(fim.map((x) => x.corte)).toEqual([false, true, false, true, true, false, false]);
    expect(fim[0].gira && !!fim[2].abre && fim[3].folga === 'frouxa' && fim[4].folga === 'apertada' && fim[5].batente && fim[6].trail).toBe(true); for (const p of PASSOS) expect(doPasso(p, 1, true, p.cam[0][1], p.cam[0][1]).corte, 'a troca de passo chega sem corte').toBe(false); expect(LISTA.cima).toBe('cima');
  });
});
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
