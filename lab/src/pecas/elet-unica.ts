// P58: a elétrica inteira numa cena só. Quem é o rotor único, o que fica no lugar na moto além do que a página do alternador já põe
// (relé, caixa de fusíveis, painel, cabos de partida e de terra), a que peça do grafo cada malha pertence e para onde cada uma vai ao
// desmontar. Puro (sem Three.js). Referencial (mm): o de elet-viva.ts e de partida-viva.ts, que têm a mesma origem.
import { refEletrica, geometriaEletrica } from './eletrica';
import { conjuntoDe, doQuadro, FIOS_MOTO, levar, MOTO, naCena, NA_MOTO, porEm, type Conjunto, type FioMoto, type Lugar } from './elet-moto';
import { PARTES_ELET, type Fio, type P3 } from './elet-viva';
import { EIXOS, pose, type Giros, type Pose } from './partida-viva';

const r = refEletrica();
/** A origem da moto (chão, no pneu traseiro) neste referencial. */
export const ORIGEM_MOTO = MOTO;

// ---------- Um rotor só ----------
/** Do rotor do alternador para o nome da mesma peça na partida: na partida, estas é que giram e levam a força. */
export const ADOTA: Record<string, string> = { copo_rotor: 'rotor', ima: 'imas', arruela_rotor: 'arruela_rotor', parafuso_rotor: 'parafuso_rotor' };
/** Peças da partida que não entram na cena: são as do alternador que fazem o papel delas. A ponta do virabrequim fica: a do
 *  alternador, mais simples, atravessaria o rolamento de agulhas (sondagem da etapa 1). As duas têm a mesma forma por fora. */
export const SAEM_DA_PARTIDA = new Set(Object.values(ADOTA));
/** Os furos do copo e do corpo da embreagem ficaram a uns 0,2 mm um do outro, porque as peças foram modeladas em separado. Para passar
 *  pelos dois, o parafuso vai 0,25 mm mais perto do eixo e é desenhado 4 % mais fino. */
const PARAFUSO = -0.25;
export const FINO: Record<string, number> = { parafuso_embreagem: 0.96 };
export function poseUnica(nome: string, i: number, g: Giros, explosao = 0): Pose {
  const q = pose(nome, i, g, explosao);
  return nome === 'parafuso_embreagem' || nome === 'arruela_dentada' ? { ...q, fora: [q.fora[0] + PARAFUSO, q.fora[1]] } : q;
}
/** Com o trem da partida na tela, o que do alternador fica: só o rotor. O estator bateria nas cabeças dos parafusos da embreagem (2 mm)
 *  e a tampa, na intermediária: as duas modelagens foram feitas separadas. */
export const ficaComPartida = (nome: string) => nome in ADOTA;

// ---------- O que está no lugar, na moto ----------
export type ConjuntoU = Conjunto | 'rele';
/** O relé fica no lado direito da moto, com os bornes para fora. */
const RELE: Lugar = { o: naCena(r.rele), giro: 180 };
export const LUGAR_U: Record<ConjuntoU, Lugar> = { ...NA_MOTO, rele: RELE };
export const conjuntoU = (nome: string): ConjuntoU | null => (/_rele|fusivel/.test(nome) ? 'rele' : conjuntoDe(nome));
export const NESTA_PAGINA = (nome: string) => nome !== 'farol_lampada' && (PARTES_ELET[nome].arquivo === 'alternador' || conjuntoU(nome) !== null);
/** Ponto do relé (mm, no referencial do arquivo) no lugar dele. */
export const noRele = (p: P3): P3 => porEm(RELE, p);
/** Peças que só existem em L1 e aparecem com a forma simples. `motor_partida` só enquanto a detalhada não chega. */
export const PECAS_L1 = { 'eletrica.painel': /cilindro/, 'eletrica.chicote': /caixa/, 'eletrica.caixa_bateria': /./, 'eletrica.motor_partida': /./ } as Record<string, RegExp>;
export const formasL1 = (id: string) => geometriaEletrica().find((g) => g.id === id)!.formas.filter((f) => PECAS_L1[id].test(f.tipo));

// ---------- Fios ----------
export type FioU = FioMoto | 'rele' | 'painel' | 'partida' | 'terra';
const VERM = '#c0342b', PRETO = '#3a3f47', E: P3 = FIOS_MOTO.bateria.p[0], POLO = noRele([-9, 8.5, 16]), POLO2 = noRele([-9, -8.5, 16]), MAIS = FIOS_MOTO.bateria.p[FIOS_MOTO.bateria.p.length - 1], MENOS = levar('bateria', [62.5, 45.5, 30]);
const CF = naCena(r.caixaFusiveis), PAINEL = naCena(r.painel), BORNE: P3 = [EIXOS.motor[0] - 7.3, EIXOS.motor[1] + 38, -131];
/** Do primeiro ponto ao último é o sentido da corrente positiva: para dentro da bateria em `rele` e `bateria`; para o motor de partida em `partida`. */
export const FIOS_U: Record<FioU, Fio> = {
  ...FIOS_MOTO,
  rele: { cor: VERM, r: 2, p: [E, doQuadro([212, 316, -88]), doQuadro([236, 322, -165]), doQuadro([276, 312, -218]), doQuadro([274, 286, -237]), noRele([12.6, 18.2, 12.5])] },
  bateria: { cor: VERM, r: 2.6, p: [POLO, [POLO[0] + 12, POLO[1] + 24, POLO[2] + 2], doQuadro([304, 350, -220]), doQuadro([296, 400, -184]), doQuadro([306, 420, -142]), [MAIS[0] - 6, MAIS[1] + 14, MAIS[2] - 8], MAIS] },
  painel: { cor: VERM, r: 1.6, p: [E, doQuadro([214, 304, -31]), doQuadro([270, 314, -27]), doQuadro([420, 376, -26]), doQuadro([540, 432, -42]), doQuadro([650, 460, -110]), [CF[0] - 30, CF[1] - 6, CF[2]], [CF[0], CF[1] + 5, CF[2]], [CF[0] - 24, CF[1] + 14, CF[2] + 34], doQuadro([645, 478, -96]), doQuadro([540, 448, -36]), doQuadro([420, 390, -20]), doQuadro([270, 328, -20]), doQuadro([205, 322, -24]), doQuadro([180, 372, -30]), doQuadro([30, 428, -34]), doQuadro([-130, 462, -60]), doQuadro([-236, 520, -96]), [PAINEL[0] + 26, PAINEL[1] - 34, PAINEL[2]]] },
  partida: { cor: VERM, r: 2.6, p: [POLO2, [POLO2[0] - 4, POLO2[1] - 16, POLO2[2] - 9], doQuadro([272, 198, -240]), doQuadro([225, 178, -192]), doQuadro([180, 173, -152], 0.6), doQuadro([120, 182, -134], 0.3), [80, 172, -131], BORNE] },
  terra: { cor: PRETO, r: 2.4, p: [MENOS, [MENOS[0] + 12, MENOS[1] + 11, MENOS[2] - 6], doQuadro([474, 462, -150]), doQuadro([470, 438, -198]), doQuadro([410, 362, -207]), doQuadro([346, 280, -208]), doQuadro([318, 214, -206]), doQuadro([286, 178, -196]), doQuadro([230, 128, -140], 0.5), [165, 92, -90], naCena([r.motorPartida[0] - 0.04, 0.05, r.motorPartida[2] - 0.045])] },
};
export const NOMES_FIO_U = Object.keys(FIOS_U) as FioU[];
/** Quanto passa em cada fio (A), com a conta da E012. No fio da emenda para as cargas vai só o que segue para o farol e a ventoinha: o
 *  da central, do painel e do ABS sai pela caixa de fusíveis. */
export function correnteNoFio(n: FioU, b: { alternador: number; consumo: number; saldo: number; farol: number; ventoinha: number; central: number }): number {
  switch (n) {
    case 'saida': return b.alternador; case 'rele': case 'bateria': return b.saldo; case 'painel': return b.central;
    case 'cargas': return b.farol + b.ventoinha; case 'farol': return b.farol; case 'ventoinha': return b.ventoinha; default: return 0;
  }
}

// ---------- A que peça do grafo cada malha pertence ----------
const DONO: [RegExp, string][] = [
  [/^(copo_rotor|ima|arruela_rotor|parafuso_rotor|chaveta|rotor|imas)$/, 'eletrica.rotor'], [/^(ponta_virabrequim|virabrequim)$/, 'motor.virabrequim'], [/^carcaca$/, 'motor.carcaca'],
  [/^tampa_magneto$/, 'eletrica.tampa_magneto'], [/estator|^bobina$|sensor/, 'eletrica.estator'], [/regulador/, 'eletrica.regulador'], [/_rele|fusivel/, 'eletrica.rele_partida'],
  [/_bateria|^borne_m/, 'eletrica.bateria'], [/^farol/, 'eletrica.farol'], [/^ventoinha/, 'arref.ventoinha'],
  [/^(corpo_embreagem|gaiola|trava|arruela_dentada|parafuso_embreagem)$/, 'eletrica.rotor'], [/^(motor_|pinhao_motor|lim_|marca_|intermediaria|engrenagem_embreagem|agulhas|eixo_)/, 'eletrica.motor_partida'],
];
export function pecaDaMalha(nome: string): string { const d = DONO.find(([re]) => re.test(nome)); if (!d) throw new Error(`malha sem peça: ${nome}`); return d[1]; }
export const PECA_DO_FIO: Record<FioU, string> = { fase_0: 'eletrica.fios_estator', fase_1: 'eletrica.fios_estator', fase_2: 'eletrica.fios_estator', saida: 'eletrica.cabo_carga', rele: 'eletrica.cabo_carga', bateria: 'eletrica.cabo_carga',
  cargas: 'eletrica.chicote', farol: 'eletrica.chicote', ventoinha: 'eletrica.chicote', painel: 'eletrica.chicote', partida: 'eletrica.cabo_partida', terra: 'eletrica.cabo_terra' };
/** Peças sem ficha própria no grafo: a ficha aberta é a da peça-mãe, e a linha de cima diz em que se clicou. */
export const SEM_FICHA: [RegExp, string, string?][] = [
  [/^sensor|cabo_sensor|parafuso_sensor/, 'Sensor de rotação'], [/^chaveta$/, 'Chaveta'], [/^parafuso_rotor$|^arruela_rotor$/, 'Parafuso e arruela do rotor'],
  [/^lim_|^marca_/, 'Limitador de torque'], [/^intermediaria$/, 'Engrenagem intermediária'], [/^engrenagem_embreagem$/, 'Engrenagem da embreagem', 'p23.6'], [/^agulhas$/, 'Rolamento de agulhas'],
  [/^(trava|gaiola)$/, 'Travas e gaiola da embreagem de partida'], [/^corpo_embreagem$/, 'Corpo da embreagem de partida', 'p23.9'], [/^(parafuso_embreagem|arruela_dentada)$/, 'Parafusos da embreagem'], [/fusivel/, 'Fusível principal de 30 A'], [/^pinhao_motor$/, 'Pinhão do motor de partida'],
];

// ---------- Desmontar ----------
/** Direção da vista explodida do sistema (mm), por peça do grafo: a mesma da página da elétrica no lugar. */
export const EXPLODE: Record<string, P3> = Object.fromEntries(geometriaEletrica().map((g): [string, P3] => [g.id, [-g.explosao[0] * 1000, g.explosao[2] * 1000, g.explosao[1] * 1000]]));
EXPLODE['eletrica.estator'] = [0, 0, 270]; EXPLODE['eletrica.tampa_magneto'] = [0, 0, 400];   // as peças detalhadas são mais fundas que as do L1
/** Para onde cada passo do procedimento leva cada peça (mm). O caminho e a ordem são os do manual; a distância é do desenho. O estator sai
 *  junto com a tampa, em que é parafusado, e só depois se separa dela: puxar o rotor antes o faria atravessar as bobinas. */
export const MOVE: Record<string, Record<string, P3>> = {
  eb1: { 'eletrica.cabo_terra': [0, 10, 60] }, eb2: { 'eletrica.cabo_carga': [0, 10, -50] }, eb3: { 'eletrica.bateria': [0, 200, 0] },
  em1: { 'eletrica.tampa_magneto': [0, 0, 330], 'eletrica.estator': [0, 0, 330] }, em2: { 'eletrica.rotor': [0, 0, 120] }, em3: { 'eletrica.estator': [0, 0, -110] },
};
