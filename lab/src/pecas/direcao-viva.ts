// A direção por dentro (P126): que peça é cada malha dos GLB, onde elas ficam na moto, quem gira e quanto cada uma sai ao separar. Puro (sem Three.js).
// Referencial do arquivo (mm): origem no eixo de direção, no plano da boca de baixo do tubo do quadro; Z ao longo do eixo, para cima; X para a frente; Y para a esquerda.
// O mesmo lugar serve ao quadro (P128): a caixa de direção é arquivo próprio, com esta origem. As malhas saem de ref/blender/direcao_ug2.py.
import { valor } from '../parametros';
import { refDirecao } from './direcao';
import { esc, soma, type V3 } from './freio-d';

export type ArquivoDir = 'caixa' | 'conjunto' | 'guidao';
/** gira: 1, com o guidão; 0, parada no quadro; 0,5, a gaiola e as esferas, que rolam entre as duas pistas e andam metade do caminho. */
export interface ParteDir { arquivo: ArquivoDir; peca: string; cor: string; acab: 'aco' | 'fundido' | 'plastico' | 'escuro' | 'latao'; gira: 0 | 0.5 | 1 }
const C = (peca: string, cor: string, acab: ParteDir['acab'], gira: ParteDir['gira'] = 1): ParteDir => ({ arquivo: 'conjunto', peca, cor, acab, gira }), G = (cor: string, acab: ParteDir['acab']): ParteDir => ({ arquivo: 'guidao', peca: 'direcao.guidao', cor, acab, gira: 1 });
const ROL = 'direcao.rolamentos', lados = (n: string, p: ParteDir): [string, ParteDir][] => [[`${n}_e`, p], [`${n}_d`, p]];
/** O laranja é do desenho: marca o que é do quadro e não gira. */
export const PARTES_DIR: Record<string, ParteDir> = {
  caixa: { arquivo: 'caixa', peca: 'u25.1', cor: '#c06a32', acab: 'fundido', gira: 0 },
  mesa_inferior: C('direcao.mesa_inferior', '#3b414b', 'fundido'), mesa_inferior_usinada: C('direcao.mesa_inferior', '#c9ced6', 'aco'), retentor: C('direcao.mesa_inferior', '#24272c', 'plastico'), coluna: C('direcao.coluna', '#7d858f', 'aco'),
  pista_mesa: C(ROL, '#c9ced6', 'aco'), gaiola_baixo: C(ROL, '#c9a24a', 'latao', 0.5), esferas_baixo: C(ROL, '#dfe4ea', 'aco', 0.5), pista_quadro_baixo: C(ROL, '#a9b4c4', 'aco', 0),
  pista_porca: C(ROL, '#c9ced6', 'aco'), gaiola_cima: C(ROL, '#c9a24a', 'latao', 0.5), esferas_cima: C(ROL, '#dfe4ea', 'aco', 0.5), pista_quadro_cima: C(ROL, '#a9b4c4', 'aco', 0),
  capa: C('u25.8', '#24272c', 'plastico'), porca: C('p27.11', '#b9bec6', 'aco'), parafuso: C('p40a.26', '#c9ced6', 'aco'),
  mesa_superior: C('direcao.mesa_superior', '#3b414b', 'fundido'), mesa_superior_usinada: C('direcao.mesa_superior', '#c9ced6', 'aco'),
  ...Object.fromEntries([...lados('allen_1', C('u39.17', '#aab0b8', 'aco')), ...lados('allen_2', C('u39.17', '#aab0b8', 'aco')), ...lados('suporte', G('#2f343c', 'fundido')), ...lados('barra', G('#4a5058', 'aco')), ...lados('manopla', G('#1f2226', 'plastico')), ...lados('peso', G('#6b727c', 'aco'))]),
};
export const NOMES_DIR = Object.keys(PARTES_DIR);

/** Onde a origem do arquivo fica no eixo de direção, a partir do ponto em que ele fura o chão (m). Sai do lugar das mesas na casca da moto (suposto, mais ou menos 20 mm). */
export const BOCA = 0.8167;
/** O referencial do arquivo na moto (ISO 8855, m). */
export function lugarDirecao(): { o: V3; x: V3; y: V3; z: V3 } {
  const r = refDirecao(), e = valor('dir.caster'); return { o: soma(r.pontoNoSolo, esc(r.u, BOCA)), x: [Math.cos(e), 0, Math.sin(e)], y: [0, 1, 0], z: r.u };
}
const L = lugarDirecao();
/** Ponto do arquivo (mm) na moto (ISO, m), com o guidão reto. */
export const naMotoDir = (p: readonly number[]): V3 => soma(L.o, soma(esc(L.x, p[0] / 1000), soma(esc(L.y, p[1] / 1000), esc(L.z, p[2] / 1000))));

// ---------- Separar: tudo ao longo do eixo da direção, com o mesmo vão entre vizinhas ----------
/** Vão entre duas vizinhas, com tudo separado (mm). */
export const VAO = 16;
/** De dentro para fora. `z`: de onde a onde a peça vai no eixo (mm), no corpo dela (os pinos e as orelhas que passam ao lado das vizinhas não contam). */
export const PILHA: Record<'cima' | 'baixo', { nomes: string[]; z: [number, number] }[]> = {
  cima: [
    { nomes: ['pista_quadro_cima'], z: [149.2, 156.1] }, { nomes: ['gaiola_cima', 'esferas_cima'], z: [152.1, 158.1] }, { nomes: ['pista_porca'], z: [153.5, 162.7] }, { nomes: ['capa'], z: [153.7, 164.5] }, { nomes: ['porca'], z: [164.5, 174.5] },
    { nomes: ['mesa_superior', 'mesa_superior_usinada'], z: [172, 203.55] }, { nomes: ['parafuso'], z: [172.1, 217.1] },
  ],
  baixo: [
    { nomes: ['pista_quadro_baixo'], z: [0.1, 7] }, { nomes: ['gaiola_baixo', 'esferas_baixo'], z: [-1.9, 4.1] }, { nomes: ['pista_mesa'], z: [-6.35, 2.85] }, { nomes: ['retentor'], z: [-7, -1.9] },
    { nomes: ['mesa_inferior', 'mesa_inferior_usinada', 'coluna', 'allen_1_e', 'allen_1_d', 'allen_2_e', 'allen_2_d'], z: [-45.5, -2.5] },
  ],
};
/** O tubo do quadro, que não sai do lugar. */
export const TUBO: [number, number] = [0, 156.2];
const SAI: Record<string, number> = {};
{ let p = TUBO[1]; for (const { nomes, z } of PILHA.cima) { const d = p + VAO - z[0]; for (const n of nomes) SAI[n] = d; p = z[1] + d; } p = TUBO[0]; for (const { nomes, z } of PILHA.baixo) { const d = p - VAO - z[1]; for (const n of nomes) SAI[n] = d; p = z[0] + d; } }
/** Quanto a peça anda no eixo (mm) com a separação em `u` (0 a 1). O guidão não entra na pilha: a cena o tira antes. */
export const separarDir = (nome: string, u: number) => (SAI[nome] ?? 0) * u;
/** Guidão, garfo e roda saem de cena ao separar, para se ver a pilha. */
export const naPilha = (nome: string) => nome === 'caixa' || nome in SAI;

// ---------- Folga: só ilustração ----------
/** Centro do rolamento de baixo no eixo (mm): com a porca frouxa, a coluna balança em volta dele, porque o peso o mantém encostado. */
export const Z_BAIXO = 1.1;
/** Quanto o desenho abre a porca (mm) e quanto a coluna balança com isso (rad). Exagero: a folga de verdade é pequena demais para se ver, e nenhum manual diz quanto é. */
export const ABRE = 2, BALANCA = 0.006;
/** E se houvesse só o rolamento de cima? Sem o de baixo, a coluna tomba em volta do de cima (centro em `Z_CIMA`, mm) até encostar na boca do tubo: `TOMBA` (rad) é o ângulo em que isso acontece neste desenho. */
export const SO_EMBAIXO = new Set(['pista_quadro_baixo', 'gaiola_baixo', 'esferas_baixo', 'pista_mesa', 'retentor']), Z_CIMA = 155, TOMBA = 0.036;
/** O que sobe quando a porca é solta. */
export const SOBE = new Set(['pista_porca', 'capa', 'porca', 'mesa_superior', 'mesa_superior_usinada', 'parafuso', 'suporte_e', 'suporte_d', 'barra_e', 'barra_d', 'manopla_e', 'manopla_d', 'peso_e', 'peso_d']);

export type P3 = [number, number, number];
/** Ponto de uma peça (mm, no arquivo) com o guidão em `delta` (rad, positivo para a esquerda), a porca aberta `abre` mm, a coluna inclinada `a` rad (positivo: o alto vai para a frente) e a separação `u`; ela se inclina em volta de `zc`. É a mesma conta da cena. */
export function poseDir(nome: string, p: readonly number[], delta: number, u = 0, abre = 0, a = 0, zc = Z_BAIXO): P3 {
  const g = PARTES_DIR[nome].gira, d = delta * g, c = Math.cos(d), s = Math.sin(d), x = c * p[0] - s * p[1], y = s * p[0] + c * p[1], z = p[2] + separarDir(nome, u) + (SOBE.has(nome) ? abre : 0) - zc; if (g < 1) return [x, y, z + zc];
  return [Math.cos(a) * x + Math.sin(a) * z, y, -Math.sin(a) * x + Math.cos(a) * z + zc];
}
