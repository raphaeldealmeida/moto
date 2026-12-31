// O caminho de cada peça ao separar a suspensão: primeiro o que prende, depois o que estava preso, sem uma atravessar a outra. Puro.
// O lugar final é o de ../../pecas/susp-viva.ts (a vista explodida de sempre); aqui só se diz por onde e quando cada uma vai até lá.
import { deslocarSusp, PARTES, quadroDe, type EstadoSusp, type P3 } from '../../pecas/susp-viva';

/** O que separar: a suspensão inteira, ou só o amortecedor, com a balança no lugar. */
export type FocoS = 'sistema' | 'amort';
const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Paradas do caminho: [de quando, até quando, deslocamento em mm]. Sem nada: em linha reta, o tempo todo. */
type Caminho = [number, number, P3][];
/** No separar da suspensão inteira, o amortecedor só começa a abrir depois que o quadro saiu de cima dele. */
const VEZ = 0.4;

/** Espaçador que entra 3 mm no alojamento do cubo: sai junto com a roda, solta-se dela para o lado (`y`), desce e volta por baixo da balança.
 *  A roda recua no referencial dela, e a balança está inclinada: o recuo é passado para os eixos da balança. */
function comRoda(y: number, e: EstadoSusp): Caminho {
  const r = quadroDe('roda', e).x, b = quadroDe('balanca', e), v = [b.x, b.z].map((q) => -330 * (r[0] * q[0] + r[1] * q[1] + r[2] * q[2])), [x, z] = v;
  return [[0.2, 0.52, [x, 0, z]], [0.52, 0.57, [x, y, z]], [0.57, 0.64, [x, y, z - 78]], [0.64, 0.68, [x, 0, z - 78]], [0.68, 0.92, [0, 0, -78]]];
}
const COM_RODA: Record<string, number> = { espacador_roda_e: 8, espacador_roda_d2: -8 };

/** Peças da balança, da roda e do quadro, no tempo do conjunto. */
const CONJUNTO: Record<string, Caminho> = {
  tampa_pivo_e: [[0, 0.05, [0, 60, 0]], [0.05, 0.1, [0, 60, -110]], [0.3, 0.42, [150, 60, -110]], [0.66, 0.74, [150, 60, 0]]], tampa_pivo_d: [[0, 0.06, [0, -80, 0]], [0.06, 0.2, [150, -80, 0]]],
  porca_pivo: [[0.08, 0.14, [0, -40, 0]], [0.16, 0.3, [150, -40, 0]]], eixo_pivo: [[0.08, 0.24, [0, 300, 0]], [0.34, 0.46, [150, 300, 0]], [0.46, 0.62, [150, 0, 0]]],
  quadro: [[0.24, 0.5, [150, 0, 330]]], parafuso_cima: [[0.24, 0.5, [150, 0, 330]]], protetor_corrente: [[0.62, 0.7, [0, 60, 0]], [0.7, 0.9, [265, 60, 0]]],
  pneu: [[0.2, 0.52, [-330, 0, 0]]], aro: [[0.2, 0.52, [-330, 0, 0]]], aro_usinado: [[0.2, 0.52, [-330, 0, 0]]], rolamento_t_dir: [[0.2, 0.52, [-330, 0, 0]]], rolamento_t_esq: [[0.2, 0.52, [-330, 0, 0]]], luva_t: [[0.2, 0.52, [-330, 0, 0]]], espacador_roda_d: [[0.5, 0.6, [0, 0, -78]]],
  calco_esticador_e: [[0.22, 0.4, [0, 110, 0]]], calco_esticador_d: [[0.22, 0.4, [0, -110, 0]]], esticador_e: [[0.26, 0.44, [0, 70, 0]]], esticador_d: [[0.26, 0.44, [0, -70, 0]]],
};
/** Peças do amortecedor, no tempo dele: sobe inteiro; a haste sai por cima, com o pistão; a mola passa por cima do tubo; por fim abrem o tubo e o reservatório. */
const DE_CIMA: Caminho = [[0.05, 0.15, [0, 0, 120]], [0.16, 0.36, [0, 0, 235]], [0.36, 0.56, [240, 0, 235]], [0.56, 0.7, [240, 0, 120]]], SOBE: Caminho = [[0.05, 0.15, [0, 0, 120]]];
const AMORT: Record<string, Caminho> = {
  mola: [...SOBE, [0.5, 0.66, [0, 0, 245]], [0.66, 0.8, [120, 0, 245]], [0.8, 0.92, [120, 0, 140]]], tubo: [...SOBE, [0.82, 1, [0, 0, 175]]], anel_mola: [...SOBE, [0.82, 1, [0, 0, 142]]],
  tampa_reservatorio: [...SOBE, [0.16, 0.26, [0, 0, 215]], [0.26, 0.34, [-75, 0, 215]], [0.54, 0.62, [-75, 0, 155]]], pistao_flutuante: [...SOBE, [0.3, 0.38, [0, 0, 156]], [0.38, 0.46, [-75, 0, 156]], [0.46, 0.54, [-75, 0, 130]]],
};
/** Peças que nascem dentro de outra e não saem por caminho reto (parafuso e eixo com porca nas duas pontas, luvas dentro do tubo da balança, guia da haste): somem no lugar e aparecem já fora.
 *  [some entre, aparece entre], no tempo de quem as leva. */
const ESCONDIDAS: Record<string, [number, number, number, number]> = { parafuso_cima: [0, 0.05, 0.52, 0.62], espacador_central: [0, 0.05, 0.8, 0.95], luva_e: [0, 0.05, 0.8, 0.95], luva_d: [0, 0.05, 0.8, 0.95], guia_haste: [0, 0.04, 0.97, 1], parafuso_baixo: [0, 0.03, 0.3, 0.45], eixo_roda: [0, 0.05, 0.62, 0.78] };
/** O tempo da peça: o do conjunto ou, para o amortecedor, o dele. */
const tempoDe = (nome: string, u: number, foco: FocoS) => (PARTES[nome].arquivo === 'amortecedor' || nome === 'parafuso_baixo' ? (foco === 'amort' ? u : Math.max(0, (u - VEZ) / (1 - VEZ))) : foco === 'amort' ? 0 : u);
/** Quanto a peça aparece enquanto se separa (0 a 1). */
export function aparece(nome: string, u: number, foco: FocoS): number { const q = ESCONDIDAS[nome], t = tempoDe(nome, u, foco); return q && t > 0 ? Math.max(1 - entre(t, q[0], q[1]), entre(t, q[2], q[3])) : 1; }
/** Quanto a peça sai do lugar, no referencial do arquivo dela (mm). */
export function separar(nome: string, e: EstadoSusp, u: number, foco: FocoS): P3 {
  const p = PARTES[nome], base = deslocarSusp(nome, e, 0), t = tempoDe(nome, u, foco); if (t <= 0) return base;
  const some = ESCONDIDAS[nome], c = p.arquivo === 'amortecedor' ? (AMORT[nome] ?? (p.anda === 'cima' ? DE_CIMA : nome === 'guia_haste' ? undefined : SOBE)) : COM_RODA[nome] ? comRoda(COM_RODA[nome], e) : CONJUNTO[nome];
  if (!c) { const k = some ? +(t > (some[1] + some[2]) / 2) : entre(t, 0, 1); return [0, 1, 2].map((i) => base[i] + p.ex[i] * k) as P3; }   // escondida: troca de lugar enquanto não aparece
  let d: P3 = [0, 0, 0]; for (const [a, b, ate] of c) { const k = entre(t, a, b); if (k > 0) d = [0, 1, 2].map((i) => d[i] + (ate[i] - d[i]) * k) as P3; }
  return [0, 1, 2].map((i) => base[i] + d[i]) as P3;
}
