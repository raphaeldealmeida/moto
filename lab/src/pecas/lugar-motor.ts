// P116: o que nasce do lugar do motor na moto e é preciso em mais de um arquivo: a boca da admissão no cabeçote e o eixo da borboleta. A origem é uma só: refTrem
// (virabrequim e cilindro, dos fatos). ref/blender/lugar_motor.py faz as mesmas contas para os scripts das malhas. Puro (sem Three.js). Metros, no referencial da moto.
import { valor, type Subst } from '../parametros';
import { esc, soma, type V3 } from './freio-d';
import { refTrem } from './trem-forca';

/** Boca da admissão no cabeçote detalhado (ref/blender/valv_ug2.py, ponta do pescoço): a partir do virabrequim, ao longo do cilindro e para trás. */
export const BOCA_CABECOTE = { aoLongo: 0.18, atras: 0.08 };
/** Da boca do cabeçote ao eixo da borboleta, no eixo da admissão e para baixo dele. O cabeçote pende 10° e a admissão 26°: a luva de borracha faz a curva de 16° nos 9,5 mm que sobram entre as duas pontas (P116). */
export const DA_BOCA = { vao: 0.0535, abaixo: 0.0014 };
/** Direções do cilindro (e, para cima; f, para a frente) e da admissão (d, para trás e para cima; cima). */
export function rumos(s: Subst = {}) {
  const e = refTrem(s).cilindro, f: V3 = [e[2], 0, -e[0]], inc = valor('injecao.admissao_inclinacao', s), d: V3 = [-Math.cos(inc), 0, Math.sin(inc)], cima: V3 = [d[2], 0, -d[0]];
  return { e, f, d, cima, inc };
}
export const bocaDoCabecote = (s: Subst = {}): V3 => { const { e, f } = rumos(s); return soma(soma(refTrem(s).virabrequim, esc(e, BOCA_CABECOTE.aoLongo)), esc(f, -BOCA_CABECOTE.atras)); };
/** Eixo da borboleta, no meio da moto. */
export const eixoDaBorboleta = (s: Subst = {}): V3 => { const { d, cima } = rumos(s); return soma(soma(bocaDoCabecote(s), esc(d, DA_BOCA.vao)), esc(cima, -DA_BOCA.abaixo)); };
/** Quanto o cabeçote está girado em relação à admissão (rad): a frente dele, mais para cima. */
export const TOMBO = valor('injecao.admissao_inclinacao') - valor('motor.inclinacao_cilindro');
