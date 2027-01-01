// Todas as geometrias 3D do laboratório (L1 da F5 e A dos lotes), para achar a peça pelo id do catálogo.
import { geometriaArref } from './arrefecimento';
import { geometriaDirecao } from './direcao';
import { geometriaEletrica } from './eletrica';
import { geometriaFreioD, type Geometria, type V3 } from './freio-d';
import { geometriaFreioT } from './freio-t';
import { geometriaInjecao } from './injecao';
import { geometriaOleo } from './lubrificacao';
import { geometriaTrem } from './trem-forca';
import { geometriaLote01 } from './lote01';
import { geometriaLote17 } from './lote17';
import { geometriaLote18 } from './lote18';
import { geometriaLote19 } from './lote19';
import { geometriaLote20 } from './lote20';
import { geometriaLote21 } from './lote21';
import { geometriaLote22 } from './lote22';
import { geometriaLote24 } from './lote24';
import { geometriaDaMalha, NA_MOTO } from './simples-da-malha';

/** Página 3D de sistema que desenha cada grupo (as peças A dos lotes só aparecem na moto inteira). */
export function todasGeometrias(): { g: Geometria; pagina: string | null; /** Só na ficha: em #MOTO a peça já faz parte do conjunto dela. */ soFicha?: true }[] {
  return [
    ...geometriaFreioD().map((g) => ({ g, pagina: /^(direcao|garfo)\./.test(g.id) ? 'F5-DIRECAO' : 'F5' })),
    ...geometriaDirecao().map((g) => ({ g, pagina: 'F5-DIRECAO' })),
    ...geometriaTrem().map((g) => ({ g, pagina: 'F5-TREM' })),
    ...geometriaFreioT().map((g) => ({ g, pagina: 'F5-FREIOT' })),
    ...geometriaArref().map((g) => ({ g, pagina: 'F5-ARREF' })),
    ...geometriaOleo().map((g) => ({ g, pagina: 'F5-OLEO' })),
    ...geometriaEletrica().map((g) => ({ g, pagina: 'F5-ELET' })),
    ...geometriaInjecao().map((g) => ({ g, pagina: 'F5-INJ' })),
    ...geometriaLote01().map((g) => ({ g, pagina: null })),
    ...geometriaLote17().map((g) => ({ g, pagina: null })),
    ...geometriaLote18().map((g) => ({ g, pagina: null })),
    ...geometriaLote19().map((g) => ({ g, pagina: null })),
    ...geometriaLote20().map((g) => ({ g, pagina: null })),
    ...geometriaLote21().map((g) => ({ g, pagina: null })),
    ...geometriaLote22().map((g) => ({ g, pagina: null })),
    ...geometriaLote24().map((g) => ({ g, pagina: null })),
    ...geometriaDaMalha().map((g) => ({ g, pagina: null, ...(g.id in NA_MOTO ? {} : { soFicha: true as const }) })),
  ];
}
/** A balança é contexto (translúcida) nas páginas do freio e do trem de força, e peça como as outras na moto inteira (P107), onde se separa para cá (m). As mesas e a coluna
 *  da direção saem pelo eixo delas, com os vãos da página da direção (P126); nas outras páginas, seguem com a separação própria. */
export const CONTEXTO_NA_MOTO: Record<string, V3> = { 'quadro.balanca': [0.0215, 0, -0.0088], 'direcao.coluna': [0.0242, 0, -0.0556], 'direcao.mesa_inferior': [0.0102, 0, -0.039], 'direcao.mesa_superior': [-0.0267, 0, 0.0367] };
/** A peça aparece em "Peças por dentro" da moto inteira (#MOTO)? */
export const apareceNaMoto = (x: { g: Geometria; soFicha?: true }) => !x.soFicha && (!x.g.contexto || x.g.id in CONTEXTO_NA_MOTO);
export const geometriaDe = (id: string) => todasGeometrias().find((x) => x.g.id === id);
