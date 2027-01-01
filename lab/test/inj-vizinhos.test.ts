// P97, P98 e P99: a caixa do filtro com o duto, o tanque com a placa da bomba e a mangueira de gasolina no meio das outras peças da moto, sem exceção. Nada entra no amortecedor, na bateria, no radiador, na unidade do ABS nem nas quatro mangueiras de freio.
// Tudo em mm, nos eixos da moto: [frente, esquerda, cima]. O quadro não tem peça modelada: só existe na casca do artista, e fica de fora desta conta.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { DA_BOCA, fioDoSensor, refArref } from '../src/pecas/arrefecimento';
import { percurso, solidoFio } from '../src/pecas/elet-viva';
import { geometriaFreioD, referencias } from '../src/pecas/freio-d';
import { geometriaFreioT } from '../src/pecas/freio-t';
import { DUTO_AR, PARTES_CAIXA } from '../src/pecas/inj-caixa';
import { daInjecao, refInjecao } from '../src/pecas/injecao';
import { doMotor, noMotor } from '../src/pecas/inj-viva';
import { refTrem } from '../src/pecas/trem-forca';
import { EIXO_VIRA } from '../src/ui/inj/pecas';
import { todasGeometrias } from '../src/pecas/todas';
import { malha } from '../src/ui/tres';
import { montada } from './apoio/malhas';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const O: P = [0, 0, 0], LASCAS = 5;
const daInj = (arq: string, pega: (n: string) => boolean) => [...pecasDoGlb(`../public/pecas/detalhado/${arq}.glb`)].filter(([n]) => pega(n)).map(([n, t]) => { const r = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) r.set(daInjecao(refInjecao().corpo, [t[i], t[i + 1], t[i + 2]]).map((v) => v * 1000), i); return [n, solido(r, 0.15, 3)] as const; });
const MINHAS = [...daInj('inj-caixa', () => true), ...daInj('inj-tanque', (n) => !/^(gas|agua)/.test(n)), ...daInj('inj-bomba', (n) => n === 'mangueira')];
function daCena(o: THREE.Object3D): [string, Solido][] {
  const r: [string, Solido][] = [], v = new THREE.Vector3(); o.updateMatrixWorld(true);
  o.traverse((x) => { if (!(x instanceof THREE.Mesh)) return; const g = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry, p = g.getAttribute('position'), t = new Float64Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld); t.set([-v.z * 1000, -v.x * 1000, v.y * 1000], i * 3); } r.push([x.name, solido(t, 0.15, 3)]); });
  return r;
}
/** A malha detalhada da ficha; sem ela, o modelo simples. A malha do sensor de temperatura é a da página da injeção, cujo cabeçote é simples: na moto o lugar é o do modelo simples, na face do cabeçote detalhado. */
async function peca(id: string): Promise<[string, Solido][]> {
  const d = ficha(id)?.modelo3d.detalhado; if (d?.partes && id !== 'arref.sensor_temperatura') return daCena(await montada(d.arquivo, d.partes)).map(([n, s]) => [`${id} ${n}`, s]);
  const g = new THREE.Group(); for (const f of todasGeometrias().find((p) => p.g.id === id)!.g.formas) g.add(malha(f, new THREE.MeshBasicMaterial())); return daCena(g).map(([, s]) => [id, s]);
}
const IDS = ['p28.1', 'quadro.balanca', 'eletrica.bateria', 'arref.radiador', 'arref.ventoinha', 'arref.termostato', 'arref.tampa_termostato', 'arref.mangueira_termostato_radiador', 'arref.sensor_temperatura'];
const ELETRICA = ['eletrica.chicote', 'eletrica.fios_estator', 'eletrica.cabo_carga', 'eletrica.cabo_partida', 'eletrica.cabo_terra', 'eletrica.regulador'];
const DENTRO_DO_ABS = (): [string, Solido][] => { const abs = referencias().abs.map((x) => x * 1000); return [...pecasDoGlb('../public/pecas/detalhado/abs-unidade.glb')].map(([n, t]) => [n, solido(t.map((v, i) => v + abs[i % 3]), 0.15, 3)]); };
const mangueiras = [...geometriaFreioD(), ...geometriaFreioT()].filter((g) => /mangueira_|abs\.sensor/.test(g.id)).flatMap((g) => g.formas.flatMap((f): [string, Solido][] => { if (f.tipo !== 'tubo') return [];
  const { pos, ix } = solidoFio({ cor: '', r: f.raio * 1000, p: f.pontos.map((p) => p.map((x) => x * 1000) as P) }); return [[g.id, solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])), 0.15, 3)]]; }));
const batem = (V: [string, Solido][]) => { const r: string[] = []; for (const [n, s] of MINHAS) for (const [m, t] of V) { const q = penetra(s, O, t, O) + penetra(t, O, s, O); if (q > LASCAS) r.push(`${n} × ${m}: ${q}`); } return r; };

describe('caixa do filtro, tanque e mangueira de gasolina entre os vizinhos (P97 e P98)', () => {
  it.each(IDS)('não entram em %s', async (id) => { const V = await peca(id); expect(V.length).toBeGreaterThan(0); expect(batem(V)).toEqual([]); }, 60000);
  it('não entram na unidade do ABS, no suporte nem nos parafusos das mangueiras', () => {
    const V = DENTRO_DO_ABS();
    expect(batem(V)).toEqual([]);
  }, 60000);
  it('não entram nas quatro mangueiras de freio nem nos cabos dos sensores', () => { expect(new Set(mangueiras.map(([n]) => n)).size).toBe(6); expect(batem(mangueiras)).toEqual([]); }, 60000);
  it('o sensor de temperatura e os cabos elétricos não entram na unidade do ABS nem na caixa de ar (P99)', async () => {
    const ABS = DENTRO_DO_ABS(), CAIXA = MINHAS.filter(([n]) => n in PARTES_CAIXA), ruim: string[] = [];
    for (const id of ['arref.sensor_temperatura', ...ELETRICA]) for (const [n, s] of await peca(id)) for (const [m, t] of [...ABS, ...CAIXA]) { const q = penetra(s, O, t, O) + penetra(t, O, s, O); if (q > LASCAS) ruim.push(`${n} × ${m}: ${q}`); }
    for (const id of ['arref.ventoinha', 'arref.radiador']) for (const [n, s] of await peca('arref.sensor_temperatura')) for (const [m, t] of await peca(id)) if (penetra(s, O, t, O) + penetra(t, O, s, O) > LASCAS) ruim.push(`${n} × ${m}`);
    expect(ruim).toEqual([]);
  }, 60000);
  it('P102: o sensor de temperatura sai da face de trás do cabeçote, à direita da boca da admissão e abaixo dela, na moto e na página da injeção, com as mesmas distâncias', async () => {
    const r = refArref(), [[, hex], [, corpoS]] = await peca('arref.sensor_temperatura'), mm = (p: readonly number[]) => p.map((x) => x * 1000), s = mm(r.sensor), cab = mm(r.cabecote);
    const aoLongo = (v: readonly number[], eixo: readonly number[]) => v.reduce((a, x, i) => a + (x - cab[i]) * eixo[i], 0);
    expect(aoLongo(s, r.f)).toBeLessThan(-60); expect(s[1]).toBeCloseTo(-1000 * DA_BOCA.direita, 6); expect(corpoS.min[0]).toBeLessThan(hex.min[0]);      // atrás, à direita, com o conector para trás
    const [, motor] = (await montada('pecas/detalhado/valv-motor.glb', ['cabecote']).then(daCena))[0];
    expect(penetra(hex, O, motor, O) + penetra(motor, O, hex, O)).toBeLessThanOrEqual(LASCAS); expect(penetra(hex, [6 * r.f[0], 0, 6 * r.f[2]], motor, O)).toBeGreaterThan(LASCAS);   // encosta no cabeçote detalhado: 6 mm para a frente, entra
    const g = pecasDoGlb('../public/pecas/detalhado/inj-motor.glb'), emPe = (v: Float64Array) => { const r = new Float64Array(v.length); for (let i = 0; i < v.length; i += 3) r.set(noMotor([v[i], v[i + 1], v[i + 2]]), i); return r; }, c = solido(emPe(g.get('cabecote')!), 0.15, 3), t = solido(emPe(g.get('sensor_temperatura')!), 0.15, 3), face = 70, boca = 6.3;      // com o cilindro em pé (P116): a face de trás do cabeçote simples, e a altura do eixo da boca da admissão nela
    expect(t.min[0]).toBeLessThan(face - 25); expect(t.max[0]).toBeGreaterThan(face); expect((t.min[2] + t.max[2]) / 2).toBeCloseTo(1000 * DA_BOCA.direita, 0); expect((t.min[1] + t.max[1]) / 2).toBeCloseTo(boca - 1000 * DA_BOCA.abaixo, 0); expect(penetra(t, O, c, O) + penetra(c, O, t, O)).toBe(0);
  }, 60000);
  it('P102: o fio do sensor, do conector à central, não entra em nenhuma vizinha', async () => {
    const { pos, ix } = solidoFio({ cor: '', r: 2.5, p: fioDoSensor(refArref()).map((p) => p.map((x) => x * 1000) as P) }), fio = solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])), 0.15, 3);
    const V = [...MINHAS, ...DENTRO_DO_ABS(), ...mangueiras]; for (const id of ['p28.1', 'quadro.balanca', 'eletrica.bateria', 'eletrica.caixa_bateria', 'eletrica.rele_partida', 'eletrica.cabo_partida', 'eletrica.cabo_terra', 'injecao.canister', 'injecao.valvula_purga', 'arref.termostato']) V.push(...await peca(id));
    expect(V.filter(([, s]) => penetra(fio, O, s, O) + penetra(s, O, fio, O) > LASCAS).map(([n]) => n)).toEqual([]);
  }, 60000);
  it('o duto tem o comprimento da foto, 347 mm do lado de fora da tampa, com 10 % de folga (P99)', () => {
    const fora = DUTO_AR.filter(([x]) => x > -55); let L = 0; for (let i = 1; i < fora.length; i++) L += Math.hypot(...fora[i].map((v, k) => v - fora[i - 1][k])); expect(Math.abs(L - 347)).toBeLessThan(34.7);
    const duto = MINHAS.find(([n]) => n === 'duto')![1], ponta = DUTO_AR[0]; expect(duto.max[0]).toBeGreaterThan(1000 * Math.max(...DUTO_AR.map((p) => daInjecao(refInjecao().corpo, p)[0])) + 15); expect(Math.abs(duto.max[1] + ponta[2])).toBeLessThan(9);      // a boca olha uns 15 graus para a frente, e a beira dela passa do meio
       // a malha segue o caminho
  });
  it('P101: a admissão pende para a frente o que o fato diz, a saída do corpo encontra a boca do cabeçote detalhado, e o duto corre num plano só', async () => {
    const r = refInjecao(), graus = (Math.atan2(r.d[2], -r.d[0]) * 180) / Math.PI; expect(graus).toBeGreaterThanOrEqual(25.99); expect(graus).toBeLessThanOrEqual(34);
    const [, cab] = (await montada('pecas/detalhado/valv-motor.glb', ['cabecote']).then(daCena))[0], K = refTrem(), ao = (p: readonly number[], e: readonly number[]) => p.reduce((a, x, i) => a + x * e[i], 0), v = r.corpo.map((x, i) => (x - K.virabrequim[i]) * 1000);
    // No cabeçote, a boca é o que fica mais atrás: 80 mm atrás do eixo do cilindro e a 180 mm do virabrequim ao longo dele.
    const boca = r.e.map((x, i) => 180 * x - 80 * r.f[i]), dif = boca.map((x, i) => x - v[i]), para = r.d.map((x) => -x), vao = ao(dif, para) - 44, lado = Math.abs(ao(dif, r.cima)); expect(vao).toBeGreaterThan(0); expect(vao).toBeLessThan(10); expect(lado).toBeLessThan(6);
    let atras = Infinity; for (let i = 0; i < cab.t.length; i += 3) atras = Math.min(atras, ao([cab.t[i] - K.virabrequim[0] * 1000, cab.t[i + 1], cab.t[i + 2] - K.virabrequim[2] * 1000], r.f)); expect(atras).toBeCloseTo(-80, 0);
    const fora = DUTO_AR.filter(([x]) => x > -45), sobe = (fora[0][1] - fora.at(-1)![1]) / (fora[0][0] - fora.at(-1)![0]); for (let i = 1; i < fora.length; i++) expect(Math.abs(fora[i - 1][1] - fora[i][1] - sobe * (fora[i - 1][0] - fora[i][0]))).toBeLessThan(0.3);
    expect((Math.atan(sobe) * 180) / Math.PI).toBeGreaterThanOrEqual(24); expect((Math.atan(sobe) * 180) / Math.PI).toBeLessThanOrEqual(30);
  }, 60000);
  it('P101: o cabeçote simples e o sensor da página da injeção ficam a menos de 15 mm do lugar do detalhado', () => {
    const r = refInjecao(), K = refTrem(), mm = (p: readonly number[]) => p.map((x) => x * 1000), dist = (a: readonly number[], b: readonly number[]) => Math.hypot(...a.map((x, i) => x - b[i])), no = (u: number) => mm(r.corpo.map((_, i) => K.virabrequim[i] + r.e[i] * u));
    const g = pecasDoGlb('../public/pecas/detalhado/inj-motor.glb'), emPe = (v: Float64Array) => { const q = new Float64Array(v.length); for (let i = 0; i < v.length; i += 3) q.set(noMotor([v[i], v[i + 1], v[i + 2]]), i); return q; }, cil = solido(emPe(g.get('cilindro')!), 0, 3), sen = solido(emPe(g.get('sensor_temperatura')!), 0, 3), na = (p: P) => mm(daInjecao(r.corpo, doMotor(p)));
    expect(dist(na([(cil.min[0] + cil.max[0]) / 2, cil.max[1], 0]), no(K.manivela + K.biela + 0.035))).toBeLessThan(15);      // face do cilindro
    expect(dist(na([EIXO_VIRA[0], EIXO_VIRA[1], 0]), mm(K.virabrequim))).toBeLessThan(15);
    expect(dist(na([70, (sen.min[1] + sen.max[1]) / 2, (sen.min[2] + sen.max[2]) / 2]), mm(refArref().sensor))).toBeLessThan(15);
  });
  it('o teste acusa uma colisão forçada: a placa da bomba 45 mm para baixo entra no duto', () => { const a = MINHAS.find(([n]) => n === 'placa_bomba')![1], b = MINHAS.find(([n]) => n === 'duto')![1]; expect(penetra(a, [0, 0, -45], b, O) + penetra(b, O, a, [0, 0, -45])).toBeGreaterThan(LASCAS); });
  it('o teste acusa uma colisão forçada: a caixa 30 mm para trás entra no amortecedor', async () => { const V = await peca('p28.1'); let q = 0; for (const [, s] of MINHAS) for (const [, t] of V) q += penetra(s, [-30, 0, 0], t, O); expect(q).toBeGreaterThan(LASCAS); }, 60000);
});
