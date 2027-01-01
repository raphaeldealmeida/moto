// As peças da lubrificação na página do molde: onde os GLB ficam na moto, que ficha cada um abre, material e as cores do que se move. Nada muda nas formas.
import * as THREE from 'three';
import { PARTES_OLEO, type P3 } from '../../pecas/oleo-viva';
import { refOleo } from '../../pecas/lubrificacao';
import type { Acabamento } from '../estudio';

/** Uma cor, um papel em toda a página: marrom, óleo sujo (antes do filtro); amarelo, óleo limpo; azul, vão que cresce e puxa; vermelho-alaranjado, vão que encolhe e empurra;
 *  roxo, a força do óleo no pistão; verde, a mola e a força dela; rosa, a tinta que marca as engrenagens; escuro, para que lado gira; preto, o vão acompanhado. */
export const COR = { sujo: 0x8d4f16, limpo: 0xf2bd10, puxa: 0x2a7de0, empurra: 0xe4461d, forca: 0x8b3fd1, bordaForca: 0x2a0a4a, mola: 0x2fa06a, bordaMola: 0x083d20, tinta: 0xe0218a, sentido: 0x2b3038, claro: 0xf4f1e8, contorno: 0x0b0d10, particula: 0x1a0f05 } as const;

/** Do referencial da moto (ISO, mm) para a cena (mm: X para a direita, Y para cima, Z para trás). */
export const naCena = ([x, y, z]: P3): P3 => [-y, z, -x];
/** A origem dos GLB (o eixo da bomba, na face do motor) na cena, em mm: a engrenagem da bomba cai no lugar dela na moto (o meio dela fica em z = 27,5). */
/** Um ponto do motor na cena: `e` mm do virabrequim ao longo do cilindro, `f` para a frente dele e `y` para a esquerda. Anda com o lugar do motor (P116). */
export const noMotor = (e: number, f: number, y: number): P3 => { const r = refOleo(); return naCena([1000 * r.virabrequim[0] + e * r.e[0] + f * r.f[0], y, 1000 * r.virabrequim[2] + e * r.e[2] + f * r.f[2]]); };
export const ORIGEM: P3 = (() => { const g = naCena(refOleo().engrenagem.map((v) => v * 1000) as P3); return [g[0] - 27.5, g[1], g[2]]; })();
/** Do referencial dos GLB (X para a frente, Y para cima, Z para a direita) para a cena: ponto e direção, em mm. */
export const doGlb = ([x, y, z]: P3): P3 => [ORIGEM[0] + z, ORIGEM[1] + y, ORIGEM[2] - x];
export const dirGlb = ([x, y, z]: P3): P3 => [z, y, -x];
/** Matriz do grupo que leva as peças dos GLB (em metros). */
export const LUGAR_GLB = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(ORIGEM[0] / 1000, ORIGEM[1] / 1000, ORIGEM[2] / 1000);

/** A ficha de cada peça dos GLB. Os alojamentos e a face onde a bomba encosta são da carcaça do motor. */
export function idDe(nome: string): string {
  if (/^alojamento|^face_motor/.test(nome)) return 'motor.carcaca';
  if (nome === 'engrenagem_motor') return 'motor.virabrequim';
  if (nome === 'engrenagem_embreagem') return 'embreagem.cesta';
  if (nome === 'engrenagem_bomba' || nome === 'trava') return 'oleo.engrenagem_bomba';
  if (/alivio/.test(nome) && !nome.startsWith('oleo')) return 'oleo.valvula_alivio';
  if (nome === 'tampa_tela') return 'oleo.tampa_tela';
  if (/tela/.test(nome) && !nome.startsWith('oleo')) return 'oleo.tela';
  if (/^(tampa_filtro|anel_filtro|parafuso_filtro)/.test(nome)) return 'oleo.tampa_filtro';
  if (/^(boca_filtro|tampa_boca_filtro|papel|tampa_cega_filtro)$/.test(nome)) return 'oleo.filtro';
  if (nome.startsWith('oleo_')) return /filtro|pregas|boca|saida$/.test(nome) && nome !== 'oleo_tela_saida' ? 'oleo.filtro' : nome === 'oleo_tela' || nome === 'oleo_entrada' ? 'oleo.tela' : /recalque/.test(nome) ? 'oleo.galeria_recalque' : /alivio|retorno/.test(nome) ? 'oleo.valvula_alivio' : 'oleo.galeria_succao';
  return 'oleo.bomba';
}
export function aparencia(nome: string): { cor: string; acab: Acabamento; risco: 1 | -1 } {
  const x = (cor: string, acab: Acabamento, risco: 1 | -1 = 1) => ({ cor, acab, risco }) as const;
  if (PARTES_OLEO[nome].borracha) return x('#2b2f36', 'plastico');
  if (/^(parafuso|guia)/.test(nome)) return x('#aeb5bf', 'aco');
  switch (nome) {
    case 'corpo_bomba': return x('#a4acb8', 'fundido');
    case 'rotor_fora': return x('#5b6574', 'aco', -1);
    case 'rotor_dentro': return x('#e6eaf0', 'aco');
    case 'engrenagem_bomba': return x('#ebe7da', 'plastico');
    case 'trava': return x('#3b3f47', 'escuro');
    case 'pistao_alivio': return x('#d3d8df', 'aco', -1);
    case 'mola_alivio': return x('#2fa06a', 'escuro');
    case 'arruela_alivio': return x('#b9c0ca', 'aco');
    case 'face_motor': return x('#6f7885', 'fundido', -1);
    case 'engrenagem_motor': return x('#c3cad3', 'aco');
    case 'engrenagem_embreagem': return x('#7d8694', 'aco', -1);
    case 'papel': return x('#e8cfa2', 'plastico', -1);
    case 'gaiola_tela': return x('#8a6a4a', 'fundido');
    case 'malha_tela': return x('#b9bfc8', 'aco');
    case 'tampa_tela': return x('#9aa3af', 'aco');
    case 'tampa_filtro': return x('#99a1ac', 'fundido', -1);
    case 'tampa_cega_filtro': case 'tampa_boca_filtro': return x('#aeb5bf', 'aco');
    default: return x('#848d9a', 'fundido');
  }
}
