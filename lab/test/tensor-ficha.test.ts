// O tensor na ficha do catálogo: as malhas existem, e o modelo simples (o da moto) fica no mesmo lugar e com o mesmo tamanho delas.
// @ts-expect-error: os testes rodam em Node, sem @types/node instalado
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { catalogo, ficha } from '../src/catalogo';
import { geometriaLote18 } from '../src/pecas/lote18';
import { INDICE_FITA } from '../src/pecas/tensor-vivo';
import { LUGAR_MOTOR } from '../src/ui/cambio-no-lugar';
import { malha } from '../src/ui/tres';

const b = readFileSync(new URL('../public/pecas/detalhado/valv-comando.glb', import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString());
const caixaGlb = (nome: string) => { const no = j.nodes.find((x: { name: string }) => x.name === nome), a = j.accessors[j.meshes[no.mesh].primitives[0].attributes.POSITION]; return new THREE.Box3(new THREE.Vector3(...a.min as [number, number, number]), new THREE.Vector3(...a.max as [number, number, number])); };
const caixaSimples = (id: string) => { const g = new THREE.Group(); for (const f of geometriaLote18().find((x) => x.id === id)!.formas) g.add(malha(f, new THREE.MeshBasicMaterial())); g.applyMatrix4(LUGAR_MOTOR.clone().invert()); g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(g, true); };

describe('tensor na ficha do catálogo', () => {
  const comPartes = catalogo.filter((f) => f.modelo3d.detalhado?.partes);
  it('três fichas usam as malhas da página das válvulas, e todas existem', () => {
    expect(comPartes.map((f) => f.id).sort()).toEqual(['p05.10', 'p05.12', 'p05.9']); expect(INDICE_FITA.length).toBeGreaterThan(0);
    for (const f of comPartes) for (const p of f.modelo3d.detalhado!.partes!) if (p !== 'mola_tensor') expect(j.nodes.some((x: { name: string }) => x.name === p), p).toBe(true);
  });
  it('cada ficha leva ao tensor por dentro', () => { for (const f of comPartes) for (const p of f.modelo3d.detalhado!.porDentro!) expect(p.rota).toMatch(/^F5-TREM\/valvulas\/tensor(\/separado)?$/); expect(ficha('p05.9')!.modelo3d.detalhado!.porDentro).toHaveLength(2); });
  it('o simples e o detalhado ocupam o mesmo lugar: cada face da caixa, no eixo do motor, a menos de 0,5 mm', () => {
    for (const f of comPartes) {
      const d = new THREE.Box3(), s = caixaSimples(f.id); for (const p of f.modelo3d.detalhado!.partes!) if (!['mola_tensor', 'chave_tensor'].includes(p)) d.union(caixaGlb(p));
      for (const k of ['x', 'y', 'z'] as const) for (const m of ['min', 'max'] as const) expect(Math.abs(s[m][k] - d[m][k]) * 1000, `${f.id} ${m} ${k}`).toBeLessThan(0.5);
    }
  });
});
