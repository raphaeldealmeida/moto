// P96: ao separar as peças em #MOTO, a tampa da embreagem (u15.1) sai por fora de tudo o que ela cobre, na ordem de montagem.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { PECAS_EMBREAGEM } from '../src/pecas/embreagem';
import { refInjecao } from '../src/pecas/injecao';
import { todasGeometrias } from '../src/pecas/todas';
import { valor } from '../src/parametros';
import { aoSepararNaMoto, malha, v3 } from '../src/ui/tres';

const centro = v3([valor('moto.entre_eixos') / 2, 0, 0.5]);   // o mesmo de ui/moto.ts
const pecas = new Map(todasGeometrias().filter((p) => !p.soFicha && !p.g.contexto).map(({ g }) => {
  const o = new THREE.Group(); for (const f of g.formas) o.add(malha(f, new THREE.MeshBasicMaterial()));
  const caixa = new THREE.Box3().setFromObject(o); return [g.id, { caixa, dir: aoSepararNaMoto(caixa.getCenter(new THREE.Vector3()), centro, g.explosao) }] as const;
}));
/** Do lado direito da moto (x da cena): onde a peça começa e acaba com a separação em f. */
const lado = (id: string, f: number) => { const p = pecas.get(id)!; return [p.caixa.min.x + p.dir.x * f, p.caixa.max.x + p.dir.x * f]; };
// O que fica atrás da tampa, além da embreagem: a tampa só sai inteira se passar por todas.
const COBERTAS = [...PECAS_EMBREAGEM, 'trans.primaria_motora', 'oleo.bomba', 'oleo.engrenagem_bomba', 'p07.8', 'cambio.eixo_entrada', 'cambio.eixo_saida'];

describe('separar as peças na moto inteira', () => {
  it.each([0.5, 0.75, 1])('com a separação em %f, a tampa da embreagem começa depois do fim de todas as peças que cobre', (f) => {
    const tampa = lado('u15.1', f)[0];
    for (const id of COBERTAS) expect(lado(id, f)[1], id).toBeLessThan(tampa);
  });
  it.each([0.1, 0.25])('com a separação em %f, ela já é a mais externa; só o acionador ainda está dentro dela', (f) => {
    const [dentro, fora] = lado('u15.1', f);
    for (const id of COBERTAS) { expect(lado(id, f)[1], id).toBeLessThan(fora); if (!['p16.6', 'p18.14'].includes(id)) expect(lado(id, f)[1], id).toBeLessThan(dentro); }
  });
  it('a 100 %, o espaço entre a tampa e a última peça é o mesmo que há, em média, entre as da fileira', () => {
    const fila = PECAS_EMBREAGEM.map((id) => lado(id, 1)).sort((a, b) => a[0] - b[0]), vaos = fila.slice(1).map((p, i) => p[0] - fila[i][1]), media = vaos.reduce((s, v) => s + v, 0) / vaos.length;
    const vao = lado('u15.1', 1)[0] - Math.max(...fila.map((p) => p[1]));
    expect(vao, `média ${media}`).toBeGreaterThan(media * 0.8); expect(vao, `média ${media}`).toBeLessThan(media * 1.2);
  });
  it('montada, a tampa encosta na embreagem: nada foi mexido no lugar dela', () => {
    expect(lado('u15.1', 0)[0]).toBeLessThan(lado('p16.6', 0)[1]); expect(lado('u15.1', 0)[0]).toBeCloseTo(0.1165, 3);
  });
  it('o tanque sobe por baixo da tampa de abastecimento, e a bomba sai por baixo dele', () => {
    const alto = (id: string, f: number) => { const p = pecas.get(id)!; return [p.caixa.min.y + p.dir.y * f, p.caixa.max.y + p.dir.y * f]; };
    for (const f of [0.25, 0.5, 1]) { expect(alto('p42.2', f)[1]).toBeGreaterThan(alto('u41.1', f)[1]); expect(alto('injecao.bomba', f)[0]).toBeLessThan(alto('u41.1', f)[0]); }
    expect(alto('p42.2', 1)[0]).toBeGreaterThan(alto('u41.1', 1)[1]); expect(alto('injecao.bomba', 1)[1]).toBeLessThan(alto('u41.1', 1)[0]);
  });
  it('a boia sai pela abertura de cima do tanque: vista do tanque, anda no eixo da abertura e acaba acima dele (P98)', () => {
    const boia = pecas.get('injecao.boia')!, tanque = pecas.get('u41.1')!, anda = boia.dir.clone().sub(tanque.dir), eixo = v3(refInjecao().zTanque);
    expect(anda.clone().normalize().dot(eixo)).toBeGreaterThan(0.9995); expect(boia.caixa.min.y + boia.dir.y).toBeGreaterThan(tanque.caixa.max.y + tanque.dir.y);
  });
});
