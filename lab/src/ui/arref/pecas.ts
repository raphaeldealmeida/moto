// As peças do arrefecimento na página do molde: que material, que ficha, e as cores do que se move. As formas são os GLB de sempre; nada muda aqui.
import * as THREE from 'three';
import { PARTES, QUADROS, type Arquivo, type P3 } from '../../pecas/arref-viva';
import { PARTES_VALV } from '../../pecas/valv-viva';
import type { Acabamento } from '../estudio';

/** Uma cor, um papel: vermelho, líquido quente; azul, líquido frio; cinza, líquido parado; branco, o vento; verde-água, o ar que a ventoinha puxa e a marca de quando ela liga; amarelo, a cera e o empurrão dela; verde, a mola; escuro, para que lado gira; rosa, a tinta no pneu; limão, a tinta numa pá. */
export const COR = { quente: 0xe2362a, morno: 0x9a4fb8, frio: 0x1f78e6, parado: 0x7e8894, ar: 0xffffff, bordaAr: 0x20262e, puxado: 0x12b3a8, bordaPuxado: 0x04332f, cera: 0xffc21a, ceraFria: 0xeadfc2, bordaCera: 0x4a3a00, mola: 0x2fa06a, bordaMola: 0x083d20, tinta: 0xe0218a, tintaPa: 0xc6ea1e, sentido: 0x2b3038, claro: 0xf4f1e8 } as const;
const AZUL = new THREE.Color(COR.frio), ROXO = new THREE.Color(COR.morno), VERM = new THREE.Color(COR.quente);
/** A cor do líquido a `T` °C: azul até 40, vermelho a partir de 97 (motor quente). */
export const corT = (T: number, em = new THREE.Color()) => { const f = Math.min(1, Math.max(0, (T - 40) / 57)); return f < 0.5 ? em.lerpColors(AZUL, ROXO, f * 2) : em.lerpColors(ROXO, VERM, f * 2 - 1); };
/** A cor do que sai do radiador: a conta tem uma temperatura só, e este tom frio é do desenho. */
export const corFria = (T: number, em = new THREE.Color()) => corT(T, em).lerp(AZUL, 0.97);

export function aparencia(nome: string): { cor: string; acab: Acabamento; risco: 1 | -1 } {
  const p = PARTES[nome], x = (cor: string, acab: Acabamento, risco: 1 | -1 = 1) => ({ cor, acab, risco }) as const;
  if (/^mangueira|^vedacao/.test(nome)) return x('#4c535e', 'plastico', nome === 'vedacao_termostato' ? -1 : 1);
  if (/^(abracadeira|parafuso|porca|eixo_bomba|cinta|mola_ponta)/.test(nome)) return x('#aeb5bf', 'aco');
  switch (nome) {
    case 'mola': return x('#2fa06a', 'escuro'); case 'valvula': return x('#d9b25a', 'latao', -1); case 'corpo_termostato': return x('#aeb6c0', 'aco'); case 'aletas': return x('#a7afba', 'fundido'); case 'tubos': return x('#c3cad3', 'aco');
    case 'rotor': return x('#c9ced6', 'fundido'); case 'pas_rotor': return x('#f1f3f6', 'aco'); case 'carcaca_bomba': case 'trecho_cabecote': return x('#8f98a4', 'fundido'); case 'tampa_bomba': return x('#a9b1bc', 'fundido', -1); case 'tampa_termostato': case 'bico_derivacao': return x('#9aa3af', 'fundido', -1);
    case 'tampa_pressao': return x('#c9ccd1', 'aco'); case 'tubo_t': return x('#a5adb8', 'fundido'); case 'moldura': return x('#596170', 'plastico'); case 'pas': return x('#a3abb7', 'plastico'); case 'motor_ventoinha': return x('#474d58', 'plastico'); case 'reservatorio': return x('#dfe5e6', 'plastico'); case 'tampa_reservatorio': return x('#3b4049', 'plastico');
    default: return p.arquivo === 'radiador' ? x('#6f7885', 'fundido') : x('#9aa3af', 'fundido');
  }
}
/** As peças do motor que situam a página: as do comando de válvulas, no lugar delas. */
export const DO_MOTOR = ['cilindro', 'cabecote', 'tampa', 'pistao', 'pino_pistao', 'biela', 'virabrequim'].filter((n) => PARTES_VALV[n]);
/** A ficha de cada peça. O pedaço de cabeçote em volta do termostato é do motor. */
export const idDe = (nome: string): string => (nome === 'sensor' ? 'arref.sensor_temperatura' : nome === 'roda' ? 'roda.d' : nome === 'trecho_cabecote' || ['cilindro', 'cabecote', 'tampa'].includes(nome) ? 'motor.cilindro' : /^pi(stao|no_pistao)$/.test(nome) ? 'motor.pistao' : nome === 'biela' || nome === 'virabrequim' ? `motor.${nome}` : PARTES[nome].ficha);

// ---------- Do referencial da moto (ISO, mm) e do arquivo de cada peça para a cena (mm: X para a direita, Y para cima, Z para trás) ----------
export const naCena = ([x, y, z]: P3): P3 => [-y, z, -x];
/** Matriz do referencial de um arquivo para a cena, em metros. */
export function lugarDe(a: Arquivo): THREE.Matrix4 { const q = QUADROS[a], v = (p: P3) => new THREE.Vector3(...naCena(p)); return new THREE.Matrix4().makeBasis(v(q.x), v(q.y), v(q.z)).setPosition(v(q.o).divideScalar(1000)); }
