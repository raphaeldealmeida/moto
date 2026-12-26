// Os nomes das peças do comando de válvulas: que peça, onde o traço toca nela e em que vistas cabe. Só dados. Milímetros, no referencial do motor, com a peça montada em 0°.
import { COROA, D, LADOS, Z_CORRENTE as C, type LadoId, type P3 } from '../../pecas/valv-viva';

export interface NomeV { t: string; parte: string; em: P3; l: string[]; /** só com espaço de sobra. */ largo?: true; /** o ponto gira com a peça. */ gira?: true; /** só com esta condição. */ se?: 'folga' }
const n3 = (id: LadoId, k: number, w = 0, z = 13.5): P3 => { const q = LADOS[id].no(k, w); return [q[0], q[1], z]; }, E = LADOS.esc;
/** A ponta do bico de cada ressalto, com o ciclo em 0. */
export const bico = (id: LadoId, k = 0.9): P3 => { const q = LADOS[id].perfil(360).reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a)); return [q[0] * k, q[1] * k, id === 'adm' ? -3 : 13]; };
const n = (t: string, parte: string, em: P3, l: string[], x: Partial<NomeV> = {}): NomeV => ({ t, parte, em, l, ...x });
export const NOMES: NomeV[] = [
  n('Virabrequim', 'virabrequim', [30, -D - 22, 40], ['conjunto', 'metade']), n('Roda pequena', 'roda_virabrequim', [-10, -D + 6, C + 3], ['conjunto', 'metade'], { largo: true }), n('Corrente', 'elo_par', [21, -110, C + 3], ['conjunto', 'metade']), n('Roda grande', 'roda_comando', [-20, 20, C + 3], ['conjunto', 'aberta']), n('Roda grande', 'roda_comando', [22, -16, C + 3], ['metade']),
  n('Eixo de comando', 'eixo_comando', [0, 6, 20], ['conjunto']), n('Válvula', 'valvulas_esc', n3('esc', 9), ['conjunto']), n('Pistão', 'pistao', [33, COROA - 18, 6], ['conjunto'], { largo: true }), n('Balancim', 'balancim_esc', [30, 30, 6], ['conjunto'], { largo: true }),
  // O lado do escape, cortado.
  n('Ressalto', 'ressalto_esc', bico('esc', 0.8), ['empurra'], { gira: true }), n('Rolete', 'rolete_esc', [E.C0[0] - 3, E.C0[1] + 3, 13], ['empurra', 'folga'], { largo: true }), n('Balancim', 'balancim_esc', [31, 23.5, 13], ['empurra', 'mola']), n('Parafuso', 'parafusos_esc', n3('esc', 104), ['empurra', 'folga']), n('Mola', 'molas_esc', n3('esc', 56, 9), ['empurra', 'mola']), n('Válvula de escape', 'valvulas_esc', n3('esc', 1, 4), ['empurra', 'mola']), n('Sede', 'sedes_esc', n3('esc', 1, -12), ['empurra', 'mola']), n('Ressalto', 'ressalto_esc', bico('esc', 0.8), ['mola'], { gira: true }),
  n('Haste da válvula', 'valvulas_esc', n3('esc', 30), ['folga', 'semFolga']), n('Balancim', 'balancim_esc', [31, 23.5, 13], ['folga', 'semFolga'], { largo: true }), n('Parafuso', 'parafusos_esc', n3('esc', 104), ['semFolga']), n('Folga', 'valvulas_esc', n3('esc', 90), ['semFolga'], { se: 'folga' }), n('Válvula de escape', 'valvulas_esc', n3('esc', 1, 4), ['folga']),
  // Os quatro tempos.
  n('Válvula de admissão', 'valvulas_adm', n3('adm', 84), ['tempos']), n('Válvula de escape', 'valvulas_esc', n3('esc', 84), ['tempos']), n('Pistão', 'pistao', [27, COROA - 30, 13], ['tempos']), n('Cilindro', 'cilindro', [40, -150, 13], ['tempos'], { largo: true }),
  // As marcas.
  n('Letra T', 'marcas_roda', [0, -26.4, C + 3], ['marcas'], { gira: true }), n('Tensor', 'tensor', [-72, -106, C], ['marcas']), n('Guia que o tensor empurra', 'guia_movel', [-30, -140, C], ['marcas'], { largo: true }), n('Pistão', 'pistao', [20, COROA - 12, 34], ['marcas']), n('Roda grande', 'roda_comando', [-20, 20, C + 3], ['marcas']),
  // Separado.
  n('Parafuso do comando', 'parafuso_comando', [0, 0, 66], ['aberta'], { largo: true }),   n('Balancim', 'balancim_esc', [22, 30, 0], ['aberta']), n('Rolete', 'rolete_esc', [E.C0[0], E.C0[1], 5], ['aberta'], { largo: true }), n('Parafusos', 'parafusos_esc', n3('esc', 108), ['aberta'], { largo: true }), n('Ressalto da admissão', 'ressalto_adm', bico('adm', 0.7), ['aberta'], { gira: true }), n('Ressalto do escape', 'ressalto_esc', bico('esc', 0.7), ['aberta'], { gira: true }), n('Prato e travas', 'pratos_esc', n3('esc', 80, 8), ['aberta'], { largo: true }), n('Mola', 'molas_esc', n3('esc', 60, 9), ['aberta']), n('Válvulas de escape', 'valvulas_esc', n3('esc', 10), ['aberta']), n('Válvulas de admissão', 'valvulas_adm', n3('adm', 10), ['aberta']), n('Cabeçote', 'cabecote', [-50, -30, 40], ['aberta'], { largo: true }),
];
