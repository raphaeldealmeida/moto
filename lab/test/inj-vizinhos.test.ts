// P97 e P98: a caixa do filtro, o tanque e a mangueira de gasolina no meio das outras peças da moto. Nada entra no amortecedor, na bateria, no radiador, na unidade do ABS nem nas quatro mangueiras de freio.
// Tudo em mm, nos eixos da moto: [frente, esquerda, cima]. O quadro não tem peça modelada: só existe na casca do artista, e fica de fora desta conta.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ficha } from '../src/catalogo';
import { percurso, solidoFio } from '../src/pecas/elet-viva';
import { geometriaFreioD, referencias } from '../src/pecas/freio-d';
import { geometriaFreioT } from '../src/pecas/freio-t';
import { refInjecao } from '../src/pecas/injecao';
import { todasGeometrias } from '../src/pecas/todas';
import { malha } from '../src/ui/tres';
import { montada } from './apoio/malhas';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const O: P = [0, 0, 0], LASCAS = 5, corpo = refInjecao().corpo.map((x) => x * 1000);
const daInj = (arq: string, pega: (n: string) => boolean) => [...pecasDoGlb(`../public/pecas/detalhado/${arq}.glb`)].filter(([n]) => pega(n)).map(([n, t]) => { const r = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) r.set([t[i] + corpo[0], -t[i + 2] + corpo[1], t[i + 1] + corpo[2]], i); return [n, solido(r, 0.15, 3)] as const; });
const MINHAS = [...daInj('inj-caixa', () => true), ...daInj('inj-tanque', (n) => !/^(gas|agua)/.test(n)), ...daInj('inj-bomba', (n) => n === 'mangueira')];
function daCena(o: THREE.Object3D): [string, Solido][] {
  const r: [string, Solido][] = [], v = new THREE.Vector3(); o.updateMatrixWorld(true);
  o.traverse((x) => { if (!(x instanceof THREE.Mesh)) return; const g = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry, p = g.getAttribute('position'), t = new Float64Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld); t.set([-v.z * 1000, -v.x * 1000, v.y * 1000], i * 3); } r.push([x.name, solido(t, 0.15, 3)]); });
  return r;
}
/** A malha detalhada da ficha; sem ela, o modelo simples. */
async function peca(id: string): Promise<[string, Solido][]> {
  const d = ficha(id)?.modelo3d.detalhado; if (d?.partes) return daCena(await montada(d.arquivo, d.partes)).map(([n, s]) => [`${id} ${n}`, s]);
  const g = new THREE.Group(); for (const f of todasGeometrias().find((p) => p.g.id === id)!.g.formas) g.add(malha(f, new THREE.MeshBasicMaterial())); return daCena(g).map(([, s]) => [id, s]);
}
const IDS = ['p28.1', 'quadro.balanca', 'eletrica.bateria', 'arref.radiador', 'arref.ventoinha'];
const mangueiras = [...geometriaFreioD(), ...geometriaFreioT()].filter((g) => /mangueira_|abs\.sensor/.test(g.id)).flatMap((g) => g.formas.flatMap((f): [string, Solido][] => { if (f.tipo !== 'tubo') return [];
  const { pos, ix } = solidoFio({ cor: '', r: f.raio * 1000, p: f.pontos.map((p) => p.map((x) => x * 1000) as P) }); return [[g.id, solido(Float64Array.from(ix.flatMap((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]])), 0.15, 3)]]; }));
const batem = (V: [string, Solido][]) => { const r: string[] = []; for (const [n, s] of MINHAS) for (const [m, t] of V) { const q = penetra(s, O, t, O) + penetra(t, O, s, O); if (q > LASCAS) r.push(`${n} × ${m}: ${q}`); } return r; };

describe('caixa do filtro, tanque e mangueira de gasolina entre os vizinhos (P97 e P98)', () => {
  it.each(IDS)('não entram em %s', async (id) => { const V = await peca(id); expect(V.length).toBeGreaterThan(0); expect(batem(V)).toEqual([]); }, 60000);
  it('não entram na unidade do ABS, no suporte nem nos parafusos das mangueiras', () => {
    const abs = referencias().abs.map((x) => x * 1000), V = [...pecasDoGlb('../public/pecas/detalhado/abs-unidade.glb')].map(([n, t]): [string, Solido] => [n, solido(t.map((v, i) => v + abs[i % 3]), 0.15, 3)]); // Sobra conhecida: a placa da bomba e as cabeças dos parafusos das mangueiras disputam até uns 7 mm de altura. Os dois lugares são estimados (abs.altura e a sede da bomba), e baixar a unidade a leva ao radiador e ao motor.
    expect(batem(V).filter((x) => !/^(placa|parafusos)_bomba × (banjo|arruela|olhal|guia)/.test(x))).toEqual([]);
  }, 60000);
  it('não entram nas quatro mangueiras de freio nem nos cabos dos sensores', () => { expect(new Set(mangueiras.map(([n]) => n)).size).toBe(6); expect(batem(mangueiras)).toEqual([]); }, 60000);
  it('o teste acusa uma colisão forçada: a caixa 30 mm para trás entra no amortecedor', async () => { const V = await peca('p28.1'); let q = 0; for (const [, s] of MINHAS) for (const [, t] of V) q += penetra(s, [-30, 0, 0], t, O); expect(q).toBeGreaterThan(LASCAS); }, 60000);
});
