// A moto só anda para a frente: nas páginas em que a roda gira, o alto dela vai para a frente.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { girarEmYMoto, v3 } from '../src/ui/tres';

const FONTES = import.meta.glob('../src/ui/{f5arrefece,f5freiod,f5freiot,f5susptras,f5freio,arref/cena}.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const ler = (p: string) => FONTES[`../src/ui/${p}`];

describe('sentido da roda', () => {
  it('ângulo positivo leva o alto da roda para a frente da moto', () => {
    const centro: [number, number, number] = [1.3, 0, 0.3], roda = new THREE.Object3D(), alto = v3([1.3, 0, 0.6]);
    girarEmYMoto(roda, centro, 0.1, new THREE.Vector3(), new THREE.Quaternion());
    const foi = alto.clone().applyQuaternion(roda.quaternion).add(roda.position).sub(alto);
    expect(foi.dot(v3([1, 0, 0]))).toBeGreaterThan(0.02);
  });
  it.each([['f5arrefece.ts', 'giroRoda'], ['f5freiod.ts', 'estado.giro'], ['f5freiot.ts', 'estado.giro'], ['f5susptras.ts', 'estado.giro'], ['f5freio.ts', 'giro']])('%s: a roda só soma ângulo', (arq, nome) => {
    const t = ler(arq), n = nome.replace('.', '\\.');
    expect(t).toMatch(new RegExp(`${n} \\+= `)); expect(t).not.toMatch(new RegExp(`${n} -= `));
  });
  it('arrefecimento: a estrada corre para trás quando a roda anda para a frente', () => {
    expect(ler('arref/cena.ts')).toContain('opRoda : 0, q.giroRoda * RAIO_RODA)');
  });
});
