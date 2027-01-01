// Os nomes das peças da lubrificação: que peça, onde o traço toca nela e em que vistas cabe; e o estado, escrito ao lado quando muda. Só dados.
// `em`: milímetros no referencial dos GLB, com a peça montada; nas partes do motor (`parte` começa com '@'), na cena.
import { doGlb, naCena, noMotor } from './pecas';
import { EIXO_EMBREAGEM, EIXO_MOTOR, type P3 } from '../../pecas/oleo-viva';

export type Lista = 'engrenagens' | 'bomba' | 'valvula' | 'linha' | 'filtro' | 'motor' | 'aberta' | 'desmonta';
export interface Agora { aberta: boolean }
export interface NomeO { t: string; parte: string; em: P3; l: Lista[]; largo?: true; s?: (e: Agora) => string }
const n = (t: string, parte: string, em: P3, l: Lista[], x: Partial<NomeO> = {}): NomeO => ({ t, parte, em, l, ...x });
const largo = { largo: true } as const;
const iso = (p: P3) => naCena(p);
export const NOMES: NomeO[] = [
  n('Engrenagem do virabrequim', 'engrenagem_motor', [39.4 + EIXO_MOTOR[0] - EIXO_EMBREAGEM[0], 105.5 + EIXO_MOTOR[1] - EIXO_EMBREAGEM[1], 33], ['engrenagens']), n('Engrenagem da embreagem', 'engrenagem_embreagem', [8, 132, 31], ['engrenagens']), n('Engrenagem da bomba', 'engrenagem_bomba', [-22, -14, 31.5], ['engrenagens']),
  n('Rotor de dentro', 'rotor_dentro', [3, 3, 9], ['bomba']), n('Rotor de fora', 'rotor_fora', [-12, -8.5, 8.2], ['bomba']), n('Corpo da bomba', 'corpo_bomba', [21, -12, 8.2], ['bomba']), n('Entrada do óleo', '@entrada', [-25, -18, 12], ['bomba']), n('Saída do óleo', '@saida', [30, 8, 12], ['bomba']), n('Válvula de alívio', 'corpo_bomba', [-16, 34, 8.2], ['bomba'], largo),
  n('Pistão', 'pistao_alivio', [1, 32, 8.2], ['valvula'], { s: (e) => (e.aberta ? 'recuado' : 'encostado') }), n('Mola', 'mola_alivio', [-15, 23.5, 8.2], ['valvula']), n('Furo de retorno', '@furo', [1.5, 26, 9], ['valvula']), n('Para a entrada da bomba', '@retorno', [-10, 6, 9], ['valvula']), n('Saída da bomba', '@porta', [12, 26, 9], ['valvula']),
  n('Tela', 'gaiola_tela', [128, -22, -96], ['linha']), n('Bomba', 'corpo_bomba', [-14, 0, 8], ['linha']), n('Filtro de papel', 'papel', [109, 0, 34], ['linha']),
  n('Papel em pregas', 'papel', [105, 0, 44], ['filtro']), n('Óleo sujo', '@sujo', [113, 0, 30], ['filtro']), n('Óleo limpo', '@limpo', [90, 0, 45], ['filtro']), n('Saída do filtro', '@boca', [90, 0, -10], ['filtro']), n('Tampa do filtro', 'tampa_filtro', [115, 0, 70], ['filtro'], largo),
  n('Filtro', '@filtro', doGlb([112, 0, 35]), ['motor']), n('Bomba', '@bomba', doGlb([-20, -15, 20]), ['motor']), n('Tela', '@tela', doGlb([112, -22, -140]), ['motor']), n('Virabrequim', '@virabrequim', noMotor(0, 0, -60), ['motor']), n('Cabeçote', '@cabecote', noMotor(185, -1, -45), ['motor']), n('Câmbio', '@cambio', iso([690, 45, 390]), ['motor']), n('Jato do pistão', '@bico', noMotor(59, -40, 30), ['motor']), n('Interruptor de pressão', '@interruptor', noMotor(215, -103, 33), ['motor']),
  n('Corpo da bomba', 'corpo_bomba', [-17, -10, 14], ['aberta']), n('Rotor de dentro', 'rotor_dentro', [0, 9, 12.9], ['aberta']), n('Rotor de fora', 'rotor_fora', [0, 17.5, 8], ['aberta']), n('Engrenagem da bomba', 'engrenagem_bomba', [0, 27, 31.5], ['aberta']), n('Trava', 'trava', [-6.3, 0, 32.9], ['aberta'], largo), n('Pistão', 'pistao_alivio', [-2, 32.6, 8.2], ['aberta']), n('Mola', 'mola_alivio', [-12, 31.4, 8.2], ['aberta']), n('Arruela', 'arruela_alivio', [-27.4, 32.4, 8.2], ['aberta'], largo),
  n('Papel do filtro', 'papel', [90, 19, 45], ['aberta']), n('Tampa do filtro', 'tampa_filtro', [90, 22, 80], ['aberta']), n('Tela', 'gaiola_tela', [112, -6, -100], ['aberta']), n('Tampa da tela', 'tampa_tela', [112, -6, -185], ['aberta']), n('Face do motor', 'face_motor', [-20, 20, -0.1], ['aberta'], largo),
  n('Filtro', '@filtro', doGlb([112, 0, 35]), ['desmonta']), n('Bomba', '@bomba', doGlb([-20, -15, 20]), ['desmonta']), n('Tela', '@tela', doGlb([112, -22, -140]), ['desmonta']),
];
