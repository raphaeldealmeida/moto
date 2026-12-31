// As peças do comando de válvulas na página do molde: que material, que ficha, e onde ficam as marcas de tinta. As formas são os GLB de sempre; nada muda aqui.
import * as THREE from 'three';
import { D, NOMES_VALV, PARTES_VALV, type P3 } from '../../pecas/valv-viva';
import type { Acabamento } from '../estudio';
import { LUGAR_MOTOR } from '../cambio-no-lugar';
import { pintar } from '../tinta';

/** Azul é da admissão; laranja, do escape; verde, da mola. O amarelo é a força do motor, da corrente ao empurrão do ressalto; o vermelho, de calor e batida; o rosa, da tinta para comparar giros; o escuro, do sentido em que a peça anda. */
export const COR = { adm: '#2f7fd6', esc: '#d2622a', admClara: '#7fb0e6', escClara: '#e8a582', mola: '#2fa06a', trava: '#00a3b0', aco: '#b4bac3', escuro: '#565d69', cabecote: '#a3abb6', sede: '#dfe3ea', guia: '#a07f55', borracha: '#5a4038', elo: '#9aa2ae', elo2: '#7b838f', guiaCorrente: '#8a8069', gravado: '#23272e',
  forca: 0xffd000, empurraMola: 0x18a35c, quente: 0xff3414, marca: 0xe0218a, sentido: 0x2b3038, claro: 0xf4f1e8, mistura: 0x3f97ea, queimado: 0xe8702c } as const;
const RISCO = new Set(['cilindro', 'sedes_adm', 'sedes_esc', 'guias_adm', 'guias_esc', 'eixo_comando', 'assentos_adm', 'assentos_esc', 'pratos_adm', 'pratos_esc']);
export function aparencia(nome: string): { cor: string; acab: Acabamento; risco: 1 | -1 } {
  const x = (cor: string, acab: Acabamento = 'aco') => ({ cor, acab, risco: RISCO.has(nome) ? -1 : 1 }) as const, esc = PARTES_VALV[nome]?.lado === 'esc', base = nome.replace(/_(adm|esc)$/, '');
  switch (base) {
    case 'ressalto': case 'valvulas': return x(esc ? COR.esc : COR.adm); case 'balancim': return x(esc ? COR.escClara : COR.admClara, 'escuro'); case 'molas': return x(COR.mola, 'escuro'); case 'travas': case 'travasb': return x(COR.trava, 'escuro');
    case 'sedes': return x(COR.sede); case 'guias': return x(COR.guia, 'latao'); case 'retentores': return x(COR.borracha, 'plastico'); case 'porcas': case 'pino_rolete': case 'parafuso_comando': case 'anel_trava': case 'parafuso_pivo': case 'aneis': case 'parafusos_placa': case 'parafuso_carburada': return x(COR.escuro, 'escuro');
    case 'elo_par': return x(COR.elo); case 'elo_impar': return x(COR.elo2); case 'guia_movel': case 'guia_fixa': return x(COR.guiaCorrente, 'plastico'); case 'tensor': return x('#7a838f', 'fundido'); case 'mola_tensor': return x(COR.mola, 'escuro'); case 'haste_tensor': case 'ponta_tensor': return x('#434a55', 'escuro'); case 'parafuso_tensor': return x('#cfd4db'); case 'placa_tensor': return x(COR.guia, 'latao'); case 'anel_tensor': return x(COR.escuro, 'escuro'); case 'chave_tensor': return x('#e0218a', 'plastico'); case 'anelo_tensor': case 'junta_tensor': return x(COR.borracha, 'plastico'); case 'marcas_roda': return x(COR.gravado, 'plastico');
    case 'cabecote': case 'tampa': case 'cilindro': return x(COR.cabecote, 'fundido'); case 'torre_esquerda': case 'torre_direita': return x('#8b939f', 'fundido'); case 'pistao': return x('#c3c9d2', 'fundido'); case 'virabrequim': return x('#8d95a1'); default: return x(COR.aco);
  }
}
/** A ficha de cada peça: quatro estão no grafo; as outras, só no catálogo. */
const FICHA: [RegExp, string][] = [
  [/^valvulas_adm$/, 'p04.2'], [/^valvulas_esc$/, 'p04.3'], [/^(balancim|rolete|pino_rolete|parafusos|porcas)_adm$/, 'p04.4'], [/^(balancim|rolete|pino_rolete|parafusos|porcas)_esc$/, 'p04.5'], [/^eixo_balancim/, 'p04.6'], [/^placa_trava$/, 'u3.7'], [/^parafusos_placa$/, 'u3.8'], [/^travas/, 'p04.9'], [/^(molas|pratos|assentos)_/, 'p04.10'], [/^arruelas_/, 'p04.12'], [/^retentores_/, 'p04.1'],
  [/^(eixo_comando|ressalto_.*)$/, 'p05.1'], [/^rolamento_maior$/, 'p05.2'], [/^rolamento_menor$/, 'p05.3'], [/^anel_trava$/, 'p05.4'], [/^espacador$/, 'p05.5'], [/^(roda_comando|marcas_roda)$/, 'p05.6'], [/^parafuso_comando$/, 'p05.7'], [/^elo_/, 'p05.8'], [/^anelo_tensor$/, 'p05.10'], [/^junta_tensor$/, 'p05.12'], [/^parafusos_tensor$/, 'p05.11'], [/tensor$/, 'p05.9'], [/^parafuso_pivo$/, 'p05.14'], [/^guia_/, 'p05.15'],
  [/^(pistao|pino_pistao)$/, 'motor.pistao'], [/^aneis$/, 'p06.2'], [/^biela$/, 'motor.biela'], [/^(virabrequim|roda_virabrequim)$/, 'motor.virabrequim'],
];
export const idDe = (nome: string): string => FICHA.find(([e]) => e.test(nome))?.[1] ?? 'motor.cilindro';
export const IDS = [...new Set(NOMES_VALV.map(idDe))];

// ---------- Marcas de tinta: uma na roda do comando, uma no virabrequim; as duas para cima no começo do ciclo ----------
export interface Marca { nome: string; em: string; raio: [number, number]; z: [number, number]; larga: number; centro: number }
export const MARCAS: Marca[] = [{ nome: 'm_comando', em: 'roda_comando', raio: [14.5, 34], z: [55, 59], larga: 5, centro: 0 }, { nome: 'm_vira', em: 'virabrequim', raio: [17, 43], z: [22, 34], larga: 6, centro: -D }];
/** Troca os eixos em volta (Z da peça vira X): a tinta e os arcos comuns contam o giro em volta do X. */
export const TROCA = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));
/** Um risco para cima, no referencial da peça com o ciclo em 0. */
export function risco(geo: THREE.BufferGeometry, m: Marca): THREE.BufferGeometry {
  const g = geo.clone().translate(0, -m.centro / 1000, 0).applyMatrix4(TROCA.clone().invert());
  return pintar(g, { nome: m.nome, id: '', em: m.em, raio: [m.raio[0] / 1000, m.raio[1] / 1000], eixo: [m.z[0] / 1000, m.z[1] / 1000], larga: m.larga / 1000, a: Math.PI }).applyMatrix4(TROCA).translate(0, m.centro / 1000, 0);
}

/** Do referencial do motor (mm) para a cena (mm), e uma direção de lá para cá. */
export const naCena = (p: P3): P3 => { const v = new THREE.Vector3(...p).divideScalar(1000).applyMatrix4(LUGAR_MOTOR).multiplyScalar(1000); return [v.x, v.y, v.z]; };
export const direcao = (p: P3): P3 => { const v = new THREE.Vector3(...p).transformDirection(LUGAR_MOTOR); return [v.x, v.y, v.z]; };
