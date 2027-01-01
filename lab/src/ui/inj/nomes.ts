// Os nomes na cena da injeção, uma lista para cada vista. `em`: ponto no referencial dos GLB (mm); nas peças do módulo da bomba, no do módulo. `p`: a peça que anda com o nome (some se ela não se vê) e que a ficha abre.
import { MANGUEIRA, noFiltro, noModulo, noTanque } from '../../pecas/inj-tanque';
import { doMotor, noInjetor, type P3 } from '../../pecas/inj-viva';
import { naBarra, type V3 } from '../../pecas/freio-d';
import { caboAoPunho } from '../../pecas/injecao';
import { LEVA_ROTOR, paraGlb } from './pecas';

export type Lista = 'tubo' | 'sobra' | 'injetor' | 'punho' | 'central' | 'ciclo' | 'corpo' | 'aberta' | 'abertaInj' | 'abertaBomba' | 'abertaCaixa' | 'ar' | 'tudo' | 'evap' | 'desmonta';
export interface NomeI { t: string; p: string; em: P3; l: Lista[]; /** só em tela larga. */ largo?: true }
const J = noInjetor;
/** Ponto da moto (m), `sobe` mm mais alto. */
const naMoto = ([x, y, z]: V3, sobe: number): P3 => paraGlb([-1000 * y, 1000 * z + sobe, -1000 * x]);
/** No sensor de rotação, que vai com o rotor à ponta do virabrequim. */
const NO_SENSOR: P3 = [47 + LEVA_ROTOR[0], -89 + LEVA_ROTOR[1], -24];
export const NOMES: NomeI[] = [
  { t: 'Injetor', p: 'inj_capa', em: J(48, 8), l: ['tubo', 'ciclo', 'central', 'corpo', 'tudo'] },
  { t: 'Borboleta', p: 'disco', em: [0, -9, 0], l: ['tubo', 'corpo', 'punho', 'ciclo', 'central'] },
  { t: 'Ar', p: '@ar', em: [-58, 12, -3], l: ['tubo'] },
  { t: 'Jato de gasolina', p: '@jato', em: [42, -2, -2], l: ['tubo'] },
  { t: 'Válvula de admissão', p: 'valvula_admissao', em: doMotor([116, 7, 0]), l: ['tubo', 'ciclo', 'tudo'] },
  { t: 'Pistão', p: 'pistao', em: doMotor([158, -43, 0]), l: ['ciclo', 'aberta'] },
  { t: 'Virabrequim', p: '@vira', em: doMotor([122, -179, 0]), l: ['ciclo'] },
  { t: 'Tanque', p: 'tanque', em: noTanque([-96, -60, -96]), l: ['sobra', 'tudo', 'aberta'] },
  { t: 'Bomba', p: 'bomba_motor', em: [-22, 222, 0], l: ['sobra', 'tudo', 'aberta'] },
  { t: 'Tela', p: 'bomba_tela', em: [-84, 192, -24], l: ['sobra'] },
  { t: 'Regulador de pressão', p: 'regulador', em: [30, 250, 0], l: ['sobra', 'abertaBomba'] },
  { t: 'Sobra, de volta ao tanque', p: '@volta', em: noModulo([82, 200, 0]), l: ['sobra'] },
  { t: 'Mangueira', p: 'mangueira', em: MANGUEIRA[6], l: ['sobra', 'tudo', 'aberta'] },
  { t: 'Filtro de gasolina', p: 'filtro_corpo', em: noFiltro(52, -8), l: ['sobra', 'tudo', 'aberta', 'abertaBomba'] },
  { t: 'Sensor de nível', p: 'sensor_base', em: noTanque([-163, 10, -62]), l: ['sobra', 'tudo', 'aberta'], largo: true },
  { t: 'Agulha', p: 'inj_agulha', em: J(9, -0.5), l: ['injetor', 'abertaInj'] }, { t: 'Mola', p: 'inj_mola', em: J(26, -1), l: ['injetor', 'abertaInj'] },
  { t: 'Bobina', p: 'inj_bobina', em: J(19, -5), l: ['injetor', 'abertaInj'] }, { t: 'Sede', p: 'inj_sede', em: J(3, 2.4), l: ['injetor', 'abertaInj'] },
  { t: 'Filtro', p: 'inj_filtro', em: J(44, 1.6), l: ['abertaInj'] }, { t: 'Conector elétrico', p: 'inj_capa', em: J(32, 21), l: ['injetor', 'abertaInj'] },
  { t: 'Placa com furinhos', p: 'inj_placa', em: J(0.5, 0), l: ['abertaInj'] }, { t: 'Tubo da agulha', p: 'inj_tubo', em: J(14, 0), l: ['abertaInj'] }, { t: 'Entrada da mangueira', p: 'adaptador', em: J(62, 2), l: ['abertaInj'] },
  { t: 'Punho do acelerador', p: '@punho', em: naMoto(naBarra(-0.34), 20), l: ['punho'] },
  { t: 'Cabo', p: '@cabo', em: naMoto(caboAoPunho()[6], 3), l: ['punho'] },
  { t: 'Polia', p: 'polia', em: [-6, -14, -52], l: ['punho', 'corpo'] },
  { t: 'Central', p: '@central', em: paraGlb([-60, 782, -365]), l: ['central', 'tudo'] },
  { t: 'Sensor da borboleta', p: 'tps', em: [0, -26, 46], l: ['central', 'corpo'] },
  { t: 'Sensor do ar', p: 'tmap', em: [6, 46, 28], l: ['central', 'corpo'] },
  { t: 'Temperatura do motor', p: 'sensor_temperatura', em: doMotor([50, -14.7, 40]), l: ['central'], largo: true },
  { t: 'Giro do motor', p: 'sensor_virabrequim', em: NO_SENSOR, l: ['central'] },
  { t: 'Oxigênio do escape', p: 'sonda', em: doMotor([195, 37, 0]), l: ['central'], largo: true },
  { t: 'Motor de passo', p: 'motor_passo', em: [-24, 54, -32], l: ['corpo'] },
  { t: 'Caixa do filtro de ar', p: 'caixa_baixo', em: [-170, -40, 66], l: ['tudo', 'ar', 'aberta'] },
  { t: 'Entrada do ar', p: 'duto', em: [90, 62, -8], l: ['ar'] }, { t: 'Duto de entrada', p: 'duto', em: [60, 74, 66], l: ['abertaCaixa'] },
  { t: 'Filtro (elemento)', p: 'elemento_quadro', em: [-150, 48, 78], l: ['ar', 'abertaCaixa'] }, { t: 'Tubo de ligação', p: 'tubo_ligacao', em: [-46, 10, 24], l: ['ar', 'abertaCaixa'] },
  { t: 'Tampa', p: 'tampa', em: [-150, 96, 68], l: ['abertaCaixa', 'desmonta'] }, { t: 'Parafusos', p: 'parafusos_caixa', em: [-47, 78, 56], l: ['abertaCaixa'] }, { t: 'Juntas', p: 'junta_cima', em: [-190, 60, 77], l: ['abertaCaixa'] },
  { t: 'Caixa', p: 'caixa_baixo', em: [-170, -40, 66], l: ['abertaCaixa'] }, { t: 'Respiro', p: 'respiro_tubo', em: [-21, -136, 54], l: ['abertaCaixa'] }, { t: 'Dreno', p: 'dreno_tubo', em: [-198, -235, 60], l: ['abertaCaixa'] },
  { t: 'Cânister', p: '@canister', em: paraGlb([0, 867, -185]), l: ['evap'] },
  { t: 'Válvula de purga', p: '@purga', em: paraGlb([72, 598, -675]), l: ['evap'] },
  { t: 'Tanque', p: 'tanque', em: noTanque([-90, -40, 0]), l: ['evap'] },
  { t: 'Bomba de combustível', p: 'bomba_flange', em: [40, 160, 50], l: ['desmonta'] }, { t: 'Corpo de borboleta', p: 'corpo_borboleta', em: [0, 24, -20], l: ['desmonta', 'evap', 'aberta'] }, { t: 'Injetor', p: 'inj_capa', em: J(48, 8), l: ['desmonta', 'aberta'] },
];
