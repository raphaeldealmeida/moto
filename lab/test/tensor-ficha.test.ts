// O tensor e as peças do comando nas fichas do catálogo: as malhas existem, e o modelo simples (o da moto) fica no mesmo lugar e com o mesmo tamanho delas.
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

describe('peças do comando nas fichas do catálogo', () => {
  const comPartes = catalogo.filter((f) => /^(p05|u4)\./.test(f.id) && f.modelo3d.detalhado?.partes && f.modelo3d.detalhado.arquivo.endsWith('valv-comando.glb'));
  it('as 15 fichas da prancha 5 e as 7 da UG2 que são a mesma peça; toda malha pedida existe', () => {
    const ids = comPartes.map((f) => f.id); expect(ids.filter((x) => x.startsWith('p05.'))).toHaveLength(15); expect(ids).toContain('p05.13'); expect(ids.filter((x) => x.startsWith('u4.'))).toHaveLength(7); expect(ficha('u4.3')?.modelo3d.detalhado?.partes).toEqual(['placa_guia']); expect(INDICE_FITA.length).toBeGreaterThan(0);
    for (const f of comPartes) for (const p of f.modelo3d.detalhado!.partes!) if (!['mola_tensor', 'corrente'].includes(p)) expect(j.nodes.some((x: { name: string }) => x.name === p), p).toBe(true);
    for (const f of comPartes) if (f.modelo3d.mesmaDe) expect(ficha(f.modelo3d.mesmaDe)?.modelo3d.detalhado, f.id).toBeTruthy();
  });
  it('cada ficha leva à página das válvulas; o tensor, a ele por dentro e separado', () => { for (const f of comPartes) for (const p of f.modelo3d.detalhado!.porDentro!) expect(p.rota).toMatch(/^F5-TREM\/valvulas(\/tensor(\/separado)?)?$/); expect(ficha('p05.9')!.modelo3d.detalhado!.porDentro).toHaveLength(2); });
  it('o nome do tensor não diz mais "conjunto", e a ficha diz o que não vem com ele', () => { expect(ficha('p05.9')!.nome).toBe('Tensor da corrente do comando'); expect(ficha('p05.9')!.funcao).toContain('têm código próprio'); });
  it('nas peças do comando, o simples tem o tamanho do detalhado, com até 5 mm de diferença em cada direção', () => {
    for (const f of comPartes) {
      if (f.modelo3d.detalhado!.partes!.includes('corrente') || f.id === 'p05.13') continue;   // a corrente é montada em código; a p05.13 é conferida em fichas-malhas.test.ts
      const d = new THREE.Box3(); for (const p of f.modelo3d.detalhado!.partes!) if (!['mola_tensor', 'chave_tensor'].includes(p)) d.union(caixaGlb(p));
      const a = caixaSimples(f.modelo3d.mesmaDe ?? f.id).getSize(new THREE.Vector3()), b2 = d.getSize(new THREE.Vector3());
      const eixo = f.modelo3d.detalhado!.partes!.includes('eixo_comando');   // no simples os dois ressaltos apontam para o mesmo lado: só o comprimento se compara
      for (const k of eixo ? (['z'] as const) : (['x', 'y', 'z'] as const)) expect(Math.abs(a[k] - b2[k]) * 1000, `${f.id} ${k}: ${a[k] * 1000} e ${b2[k] * 1000}`).toBeLessThan(f.id === 'p05.6' ? 8 : 5);   // na roda, o simples desenha os dentes para fora do raio primitivo
    }
  });
  it('no tensor, no anel O e na junta, o simples e o detalhado ocupam o mesmo lugar: cada face da caixa, no eixo do motor, a menos de 0,5 mm', () => {
    for (const f of comPartes.filter((x) => ['p05.9', 'p05.10', 'p05.12'].includes(x.id))) {
      const d = new THREE.Box3(), s = caixaSimples(f.id); for (const p of f.modelo3d.detalhado!.partes!) if (!['mola_tensor', 'chave_tensor'].includes(p)) d.union(caixaGlb(p));
      for (const k of ['x', 'y', 'z'] as const) for (const m of ['min', 'max'] as const) expect(Math.abs(s[m][k] - d[m][k]) * 1000, `${f.id} ${m} ${k}`).toBeLessThan(0.5);
    }
  });
});
