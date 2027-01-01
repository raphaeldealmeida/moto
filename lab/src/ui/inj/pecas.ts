// As peças da injeção na página do molde: onde os GLB ficam na moto, que ficha cada um abre, material e as cores do que se move. Nada muda nas formas.
import { doMotor, PARTES_INJ, ROTOR, type P3 } from '../../pecas/inj-viva';
import { PARTES_CAIXA } from '../../pecas/inj-caixa';
import { refInjecao } from '../../pecas/injecao';
import { aoGlb, daGlb } from '../../pecas/inj-tanque';
import { valor } from '../../parametros';
import type { Acabamento } from '../estudio';

/** Uma cor, um papel em toda a página: azul, ar; amarelo-âmbar, gasolina (mais clara sem pressão); violeta, sinal elétrico; verde, força (mola, cabo, ímã).
 *  Magenta é só a tinta que marca o que gira; o escuro, para que lado gira. */
export const COR = { ar: 0x2f86e0, gas: 0xf2a200, solta: 0xf6cd5a, sinal: 0x9b3fd6, forca: 0x1c9e58, borda: 0x06381c, claro: 0xf4f1e8, sentido: 0x2b3038, tinta: 0xe0218a } as const;
export const HEX = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

/** A origem dos GLB (o eixo da borboleta) na cena (mm): X para a direita da moto, Y para cima, Z para trás. */
export const ORIGEM: P3 = (() => { const [x, y, z] = refInjecao().corpo.map((v) => v * 1000); return [-y, z, -x]; })();
/** Do referencial dos GLB (X para a frente, Y para cima, Z para a direita) para a cena: ponto e direção, em mm. O referencial deles é o da admissão, que pende a frente para baixo (P101). */
export const doGlb = (p: P3): P3 => { const [x, y, z] = daGlb(p); return [ORIGEM[0] + z, ORIGEM[1] + y, ORIGEM[2] - x]; };
export const dirGlb = (p: P3): P3 => { const [x, y, z] = daGlb(p); return [z, y, -x]; };
export const paraGlb = ([x, y, z]: P3): P3 => aoGlb([ORIGEM[2] - z, y - ORIGEM[1], x - ORIGEM[0]]);

// ---------- O virabrequim por baixo do pistão (formas simples, desenhadas aqui) ----------
/** O pino do pistão, com ele no alto (mm, com o cilindro em pé: `doMotor` leva ao lugar). */
export const PINO: P3 = [135, -42, 0];
export const MANIVELA = (valor('motor.curso') * 1000) / 2, BIELA = valor('motor.biela') * 1000;
export const EIXO_VIRA: P3 = [PINO[0], PINO[1] - MANIVELA - BIELA, 0];
/** O rotor e o sensor de rotação vão para a ponta do virabrequim, do lado esquerdo (na versão anterior ficavam fora do lugar, para caber). */
export const LEVA_ROTOR: P3 = (([x, y]) => [x - ROTOR[0], y - ROTOR[1], -24] as P3)(doMotor(EIXO_VIRA));
export const NO_VIRA = new Set(['rotor', 'sensor_virabrequim']);

/** Peças dos GLB que a página não desenha: a central do GLB ficava ao lado do cabeçote; aqui ela está no lugar dela na moto (forma simples). */
export const FORA = new Set(['central']);

/** A ficha de cada peça dos GLB. */
export function idDe(nome: string): string {
  if (PARTES_CAIXA[nome]) return PARTES_CAIXA[nome].ficha;
  if (/^inj_|^adaptador|^presilha|^gas_injetor|^gas_adaptador|^parafuso_injetor/.test(nome)) return 'injecao.injetor';
  if (nome === 'disco' || nome === 'eixo' || nome === 'porca_eixo') return 'injecao.borboleta';
  if (nome === 'capa_cabo') return 'injecao.cabo_acelerador';
  if (nome === 'luva' || /^abracadeira/.test(nome)) return 'injecao.coletor';
  if (/tps/.test(nome)) return 'injecao.tps';
  if (/tmap/.test(nome)) return 'injecao.tmap';
  if (/passo/.test(nome)) return 'injecao.motor_passo';
  if (nome === 'bomba_tela' || nome === 'gas_succao') return 'injecao.tela_bomba';
  if (nome === 'boia' || /^sensor_(base|braco)$/.test(nome)) return 'injecao.boia';
  if (nome === 'mangueira' || nome === 'engate' || nome === 'gas_mangueira' || nome === 'mangueira_filtro' || nome === 'engates_filtro') return 'injecao.mangueira_combustivel';
  if (/^filtro_|^gas_filtro/.test(nome)) return 'injecao.filtro_gasolina';
  if (nome === 'tanque') return 'u41.1';
  if (/^bomba|^regulador|^fio_|^placa_bomba|^parafusos_bomba|^gas_bomba|^gas_coluna/.test(nome)) return 'injecao.bomba';
  if (nome === 'sensor_temperatura') return 'arref.sensor_temperatura';
  if (nome === 'rotor') return 'eletrica.rotor';
  if (nome === 'sensor_virabrequim') return 'eletrica.estator';
  if (nome === 'pistao') return 'motor.pistao';
  if (PARTES_INJ[nome]?.arquivo === 'motor') return 'motor.cilindro';
  return 'injecao.corpo_borboleta';
}
/** Cor e acabamento de cada peça. As cores de função (ar, gasolina, sinal, força) ficam só para o que se move e as molas. */
export function aparencia(nome: string): { cor: string; acab: Acabamento; risco: 1 | -1 } {
  const x = (cor: string, acab: Acabamento, risco: 1 | -1 = 1) => ({ cor, acab, risco }) as const, p = PARTES_INJ[nome], da = PARTES_CAIXA[nome];
  if (da) return x(da.cor, da.acab);
  if (nome === 'sensor_base') return x('#aab1bb', 'aco'); if (nome === 'sensor_braco') return x('#8a5a3c', 'plastico'); if (nome === 'gasolina') return x(HEX(COR.solta), 'plastico');
  if (nome === 'filtro_corpo') return x('#e9e6da', 'plastico'); if (nome === 'filtro_papel') return x('#c9a36a', 'plastico'); if (nome === 'engates_filtro') return x('#8a3b2a', 'plastico'); if (nome === 'gas_filtro') return x('#f2a200', 'plastico');
  if (nome === 'mangueira_filtro' || p.borracha) return x('#2b2f36', 'plastico');
  if (/mola/.test(nome)) return x(HEX(COR.forca), 'escuro');
  if (/^parafuso|^porca|^presilha|^abracadeira/.test(nome)) return x('#b4bbc5', 'aco');
  switch (nome) {
    case 'inj_agulha': return x('#2f3541', 'aco', -1);
    case 'inj_tubo': return x('#d5dae2', 'aco');
    case 'inj_sede': return x('#8d96a6', 'aco', -1);
    case 'inj_placa': return x('#eef1f5', 'aco');
    case 'inj_nucleo': return x('#6d7583', 'fundido', -1);
    case 'inj_bobina': return x('#b4603a', 'cobre');
    case 'inj_carretel': return x('#4a4f59', 'plastico', -1);
    case 'inj_carcaca': return x('#b9c0ca', 'aco');
    case 'inj_filtro': return x('#d9d2c0', 'plastico');
    case 'inj_capa': return x('#3b3f47', 'plastico');
    case 'inj_pinos': return x('#c9ced6', 'aco');
    case 'disco': return x('#39414f', 'aco');
    case 'eixo': return x('#8d96a6', 'aco');
    case 'polia': return x('#3b3f47', 'escuro');
    case 'corpo_borboleta': return x('#aab1bb', 'fundido');
    case 'valvula_admissao': case 'valvula_escape': return x('#e3e7ee', 'aco', -1);
    case 'regulador_esfera': return x('#e3e7ee', 'aco', -1);
    case 'bomba_roda': return x('#c9ced6', 'aco');
    case 'tanque': return x('#5b6f8a', 'escuro');
    case 'boia': return x('#8a7a6a', 'plastico');
    case 'fio_vermelho': return x('#d0202a', 'plastico');
    case 'fio_preto': return x('#23262b', 'plastico');
    case 'fio_branco': return x('#f4f4f4', 'plastico');
    case 'tubo_escape': return x('#8f8578', 'fundido', -1);
    case 'cabecote': return x('#848d9a', 'fundido', -1);
    case 'cilindro': return x('#949ca8', 'fundido');
    case 'pistao': return x('#d3d8df', 'aco', -1);
    case 'rotor': return x('#aab1bb', 'aco');
    case 'sonda': case 'sensor_temperatura': case 'sensor_virabrequim': case 'tps': case 'tmap': return x('#4b5261', 'escuro');
    default: return x(p.cor, p.arquivo === 'bomba' ? 'plastico' : 'escuro');
  }
}
