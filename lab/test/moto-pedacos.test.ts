// P90: os pedaços da casca e a regra de quem tapa o ponto em foco.
// @ts-expect-error o projeto não traz os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { cobertura, donosEm, pedacosDe, quemTapa, type Cone } from '../src/ui/moto-pedacos';

const caixa = (x: number, y: number, z: number, l: number, nome = 'fosco') => { const g = new THREE.BoxGeometry(l, l, 0.02), m = new THREE.Mesh(g); m.position.set(x, y, z); m.userData.acabamento = nome; return m; };
const cone = (o: Partial<Cone> = {}): Cone => ({ olho: new THREE.Vector3(0, 0, 1), alvo: new THREE.Vector3(0, 0, 0), raio: 0.07, folga: 0.03, fica: new Set(), ...o });

describe('quem tapa o foco', () => {
  const P = pedacosDe([caixa(0, 0, 0, 0.3), caixa(0, 0, 0.4, 0.3), caixa(0.5, 0, 0.4, 0.3), caixa(0, 0, 0.414, 0.05, 'faixa_tanque')]);
  it('some a chapa na frente, com a faixa colada nela; ficam o alvo e a chapa do lado', () => { expect(P.n).toBe(4); expect(P.dono[3]).toBe(1); expect([...quemTapa(P, cone())]).toEqual([1]); });
  it('de costas, é o que está atrás que tapa; o pedaço tocado nunca some', () => { const c = cone({ olho: new THREE.Vector3(0, 0, 1), alvo: new THREE.Vector3(0, 0, -0.3) }); expect([...quemTapa(P, c)]).toEqual([0, 1]); expect([...quemTapa(P, { ...c, fica: new Set([0]) })]).toEqual([1]); });
  it('sem nada no caminho, nada some', () => expect(cobertura(P.am, () => 0, 1, cone({ olho: new THREE.Vector3(0, 0, -1) }))[0]).toBe(0));
});

it('o que cabe na região é achado inteiro', () => { const Q = pedacosDe([caixa(0, 0, 0, 0.1), caixa(1, 0, 0, 0.1)]); expect([...donosEm(Q, (x) => x < 0.5)]).toEqual([0]); expect([...donosEm(Q, (x) => x < 0)]).toEqual([]); });

it('na casca publicada, olhando o disco traseiro pela esquerda, a roda some e o disco fica', async () => {
  const b = readFileSync(new URL('../public/pecas/terceiros/ns200-ug2.glb', import.meta.url)), g = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, ''), l: THREE.Mesh[] = [];
  g.scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.acabamento = (o.material as THREE.Material).name; l.push(o); } }); const t0 = performance.now(), P = pedacosDe(l), ms = performance.now() - t0;
  // glTF da casca: x para a frente, y para cima, z para a direita.
  const acab = new Map<number, string>(); for (const m of l) { const q = (m.geometry as THREE.BufferGeometry).getAttribute('pedaco'); for (let i = 0; i < q.count; i++) acab.set(q.getX(i), m.userData.acabamento as string); }
  const some = [...quemTapa(P, { olho: new THREE.Vector3(0, 0.33, -0.7), alvo: new THREE.Vector3(0, 0.3069, 0.063), raio: 0.07, folga: 0.03, fica: new Set() })].map((i) => acab.get(i));
  expect(some).toContain('aro'); expect(some).not.toContain('disco'); expect(some).not.toContain('pneu'); expect(P.n).toBeLessThan(20000); expect(ms).toBeLessThan(8000);
  console.log(`${P.n} pedaços, ${P.de.length} amostras, ${Math.round(ms)} ms`);
});
