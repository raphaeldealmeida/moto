// O lugar do câmbio e do motor na moto (cena das páginas de Peças: X para a direita, Y para cima, Z para trás, em metros). Usado pelo trem de força, pelo câmbio e pelas válvulas.
import * as THREE from 'three';
import { refTrem } from '../pecas/trem-forca';
import { h } from './comum';
import { v3 } from './tres';

const r = refTrem();
/** Do câmbio: mm, X para a esquerda da moto, Y para cima, Z para a frente, origem no eixo de saída. O eixo fica 1,5 mm para dentro do pinhão, para a ponta caber na embreagem. */
export const DESVIO_CAMBIO = 41.5;
export const LUGAR_CAMBIO = new THREE.Matrix4().makeRotationY(Math.PI).setPosition(v3([r.pinhao[0], -DESVIO_CAMBIO / 1000, r.pinhao[2]]));
/** Do motor: mm, X para a frente, Y ao longo do cilindro, Z para a direita, origem no eixo do comando, 223 mm acima do virabrequim. */
export const LUGAR_MOTOR = (() => { const e = v3(r.cilindro), f = v3([r.cilindro[2], 0, -r.cilindro[0]]), K = v3(r.virabrequim); return new THREE.Matrix4().makeBasis(f, e, new THREE.Vector3(1, 0, 0)).setPosition(K.addScaledVector(e, 0.223)); })();

/** Os três mecanismos do motor têm cada um a sua página; `aqui` é a que não precisa de link. */
const PAGINAS: [string, string, string][] = [['trem', 'F5-TREM', 'Ver o trem de força, do pistão ao pneu'], ['cambio', 'F5-TREM/cambio', 'Ver o câmbio por dentro'], ['valvulas', 'F5-TREM/valvulas', 'Ver as válvulas por dentro']];
export function vizinhas(aqui: 'trem' | 'cambio' | 'valvulas'): HTMLElement { const p = h('p'); p.innerHTML = PAGINAS.filter(([k]) => k !== aqui).map(([, r, x]) => `<a class="convite" style="display:inline-block;text-decoration:none;margin:0 8px 8px 0" href="#${r}">${x}</a>`).join(''); return p; }
