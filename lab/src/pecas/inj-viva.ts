// P45: a injeção que trabalha. Quem é cada peça dos GLB (ref/blender/inj_ug2.py), com quem ela anda, e a conta do ciclo: quanto
// ar e quanta gasolina entram, por quanto tempo o injetor fica aberto e em que ponto do ciclo. Puro (sem Three.js).
// Gasolina e ar por ciclo são os da página F5-INJ, em cima da E019 (modelos/consumo.ts); nada aqui mexe em fato nem em modelo.
// Referencial (mm): origem no eixo da borboleta; X para a frente (sentido do ar), Y para cima, Z para o lado direito.
import { fato } from '../fatos';
import { ponto } from '../modelos/consumo';
import { reducaoTotal } from '../modelos/trem';
import { configTeste, entradaAceleracao, entradaConsumo, valor } from '../parametros';
import { DA_BOCA, TOMBO } from './lugar-motor';

export type P3 = [number, number, number];
export type ArquivoInj = 'injetor' | 'corpo' | 'bomba' | 'motor';
export type AndaInj = 'parada' | 'borboleta' | 'agulha' | 'admissao' | 'escape' | 'pistao' | 'rotor' | 'roda';
/** Gasolina do tanque (sem pressão) ou depois da bomba (com pressão). */
export type CorGas = 'solta' | 'pressao';
export interface ParteInj { arquivo: ArquivoInj; anda: AndaInj; cor: string; ex: P3; gas?: CorGas; borracha?: boolean }

const S = Math.SQRT1_2;
// ---------- O motor simples pende menos que a admissão (P116) ----------
/** Boca da admissão nas contas do motor simples, feitas com o cilindro em pé (ref/blender/inj_ug2.py, BOCA_M). */
const BOCA_M = [50.35, 6.3], CT = Math.cos(TOMBO), ST = Math.sin(TOMBO);
/** Direção do motor com o cilindro em pé para o referencial dos GLB, e o ponto; e a volta do ponto. */
export const giraMotor = ([x, y, z]: P3): P3 => [CT * x - ST * y, ST * x + CT * y, z];
export const doMotor = ([x, y, z]: P3): P3 => { const d = giraMotor([x - BOCA_M[0], y - BOCA_M[1], z]); return [d[0] + 1000 * DA_BOCA.vao, d[1] + 1000 * DA_BOCA.abaixo, z]; };
export const noMotor = ([x, y, z]: P3): P3 => { const a = x - 1000 * DA_BOCA.vao, b = y - 1000 * DA_BOCA.abaixo; return [CT * a + ST * b + BOCA_M[0], CT * b - ST * a + BOCA_M[1], z]; };
/** As peças que pendem com o cilindro. O rotor, o sensor dele e a central ficam no referencial dos GLB. */
export const PENDEM = new Set(['cabecote', 'valvula_admissao', 'valvula_escape', 'cilindro', 'pistao', 'tubo_escape', 'sonda', 'sensor_temperatura']);
/** Injetor: ponta no furo do corpo, eixo que sobe para trás a 45 graus (foto da p. 57) e lado do conector. */
export const PONTA: P3 = [21.5, 16.5, 0], EIXO: P3 = [-S, S, 0], FRENTE: P3 = [S, S, 0];
/** Ponto do injetor: `s` mm acima da ponta, `x` mm para o lado do conector, `z` para a direita. */
export const noInjetor = (s: number, x = 0, z = 0): P3 => [PONTA[0] + EIXO[0] * s + FRENTE[0] * x, PONTA[1] + EIXO[1] * s + FRENTE[1] * x, z];
const uf = (u: number, f = 0): P3 => [EIXO[0] * u + FRENTE[0] * f, EIXO[1] * u + FRENTE[1] * f, 0];
/** Curso DESENHADO da agulha (mm). O manual (p. 54) diz menos de 0,1 mm, que não se veria. */
export const CURSO = 1.6;
export const CURSO_MANUAL = 0.1;
const TOPO_AGULHA = 21, FUNDO_MOLA = 30;
/** Centro do rotor de 23 dentes no desenho: fora do lugar, para caber ao lado do cilindro. */
export const ROTOR: P3 = [8, -86, 0];
const BOMBA: P3 = [0, 116, 0];                    // eixo da roda da bomba, deitado: o giro dela é em volta de X, em y = 214

export const COR_GAS: Record<CorGas, string> = { solta: '#f0c75a', pressao: '#e8730c' };
const ACO = '#c3c9d2', ALUM = '#aab1bb', PRETO = '#3b3f47', BRANCO = '#ece8dc', MOTOR = '#878f9b';
const p = (arquivo: ArquivoInj, cor: string, ex: P3 = [0, 0, 0], anda: AndaInj = 'parada', borracha = false): ParteInj => ({ arquivo, anda, cor, ex, borracha });
const g = (arquivo: ArquivoInj, gas: CorGas): ParteInj => ({ arquivo, anda: 'parada', cor: COR_GAS[gas], ex: [0, 0, 0], gas });
const B = 40, LADO = 38, SOBE = 140;              // explosão: o injetor sai do corpo, em duas fileiras; o módulo da bomba sobe
const N_TMAP: P3 = [0, 0.78, 0.626], tn = (k: number): P3 => [0, N_TMAP[1] * k, N_TMAP[2] * k];
export const PARTES_INJ: Record<string, ParteInj> = {
  // Injetor
  inj_placa: p('injetor', '#d9a93a', uf(B - 14)), inj_sede: p('injetor', '#58b58f', uf(B - 9)), inj_tubo: p('injetor', ACO, uf(B)),
  inj_agulha: p('injetor', '#3a86d8', uf(B + 28), 'agulha'), inj_mola: p('injetor', '#c8202c', uf(B + 31), 'agulha'), inj_nucleo: p('injetor', '#8f97a5', uf(B + 43)), inj_filtro: p('injetor', '#e3b678', uf(B + 58)),
  inj_arruela: p('injetor', PRETO, uf(B - 4, LADO)), inj_anel_baixo: p('injetor', '#7a4630', uf(B + 5, LADO), 'parada', true), inj_carcaca: p('injetor', ACO, uf(B + 9, LADO)),
  inj_carretel: p('injetor', '#4a4f59', uf(B + 30, LADO)), inj_bobina: p('injetor', '#c9763a', uf(B + 30, LADO)), inj_capa: p('injetor', PRETO, uf(B + 42, LADO)), inj_pinos: p('injetor', '#d9a93a', uf(B + 42, LADO)),
  inj_anel_cima: p('injetor', '#23262b', uf(B + 45, LADO), 'parada', true), presilha: p('injetor', ACO, uf(B + 56, LADO)), adaptador: p('injetor', PRETO, uf(B + 64, LADO)),
  // Corpo de borboleta
  corpo_borboleta: p('corpo', ALUM), disco: p('corpo', '#d9a93a', [-75, 0, 0], 'borboleta'), eixo: p('corpo', '#7f8792', [0, 0, -100], 'borboleta'), polia: p('corpo', PRETO, [0, 0, -130], 'borboleta'), porca_eixo: p('corpo', ACO, [0, 0, -145], 'borboleta'),
  mola_borboleta: p('corpo', '#c8202c', [0, 0, -75]), parafuso_batente: p('corpo', ACO, [-30, 0, 0]), suporte_cabo: p('corpo', '#8f97a5', [0, 0, -40]), capa_cabo: p('corpo', '#23262b', [0, 0, -40], 'parada', true),
  motor_passo: p('corpo', PRETO, uf(60)), pino_passo: p('corpo', '#a487d6', uf(40)), parafusos_passo: p('corpo', ACO, uf(95)), parafuso_injetor: p('corpo', ACO, uf(B + 85, LADO)),
  tps: p('corpo', '#3f6f63', [0, 0, 45]), parafuso_tps: p('corpo', ACO, [0, 0, 75]), tmap: p('corpo', '#4b5a7a', tn(40)), anel_tmap: p('corpo', '#23262b', tn(25), 'parada', true), parafuso_tmap: p('corpo', ACO, tn(65)),
  luva: p('corpo', '#33363b', [50, 0, 0], 'parada', true), abracadeira_1: p('corpo', ACO, [22, 0, 0]), abracadeira_2: p('corpo', ACO, [70, 0, 0]),
  // Bomba no tanque
  bomba_flange: p('bomba', BRANCO, [0, SOBE, 0]), bomba_carcaca: p('bomba', BRANCO, [-30, SOBE, 0]), bomba_motor: p('bomba', '#8f97a5', [-88, SOBE, 0]), bomba_roda: p('bomba', '#58b58f', [-100, SOBE, 0], 'roda'), bomba_cotovelo: p('bomba', '#dcd6c4', [-150, SOBE, 0]), bomba_tela: p('bomba', '#f3efe4', [-160, SOBE, -45]),
  regulador: p('bomba', ACO, [0, SOBE + 22, 0]), regulador_esfera: p('bomba', '#3a86d8', [0, SOBE + 50, 0]), regulador_mola: p('bomba', '#c8202c', [0, SOBE + 60, 0]),
  bomba_conector: p('bomba', PRETO, [0, SOBE - 22, 0]), bomba_chicote: p('bomba', PRETO, [0, SOBE, 50]), fio_vermelho: p('bomba', '#d0202a', [0, SOBE, 50]), fio_preto: p('bomba', '#23262b', [0, SOBE, 50]), fio_branco: p('bomba', '#f4f4f4', [0, SOBE, 50]),
  placa_bomba: p('bomba', '#8f97a5', [0, SOBE - 45, 0]), parafusos_bomba: p('bomba', ACO, [0, SOBE - 75, 0]), tanque: p('bomba', '#5b7fa6', [0, 270, 0]), boia: p('bomba', '#8a5a33', [0, SOBE, 110]),
  engate: p('bomba', '#8a5a33', [0, 0, -70]), mangueira: p('bomba', '#2b2e33', [0, 0, -120], 'parada', true),
  // Motor em forma simples, sensores e central
  cabecote: p('motor', MOTOR, [130, 0, 0]), valvula_admissao: p('motor', '#3a86d8', [130, 0, 0], 'admissao'), valvula_escape: p('motor', '#a4683a', [130, 0, 0], 'escape'), cilindro: p('motor', '#9aa2ad', [130, -60, 0]), pistao: p('motor', '#c9ced6', [130, -150, 0], 'pistao'),
  tubo_escape: p('motor', '#a08a72', [170, 0, 0]), sonda: p('motor', '#7a5aa8', [170, 40, 0]), sensor_temperatura: p('motor', '#2f8f7a', [85, -24, 0]), rotor: p('motor', '#8f97a5', [0, -60, 0], 'rotor'), sensor_virabrequim: p('motor', '#b0563a', [30, -60, 0]), central: p('motor', '#4a5262', [130, 60, 0]),
  // Gasolina
  gas_injetor: g('injetor', 'pressao'), gas_adaptador: g('injetor', 'pressao'), gas_mangueira: g('bomba', 'pressao'), gas_coluna: g('bomba', 'pressao'), gas_bomba: g('bomba', 'pressao'), gas_succao: g('bomba', 'solta'),
};
export const NOMES_INJ = Object.keys(PARTES_INJ);

// ---------- Quanto ar e quanta gasolina por ciclo (a conta da página F5-INJ) ----------
const E = entradaConsumo(), EA = entradaAceleracao(configTeste());
const CILINDRADA = (Math.PI / 4) * valor('motor.diametro') ** 2 * valor('motor.curso'), AFR = valor('combustivel.estequiometrica');
/** Poder calorífico com que o fato do gasto em marcha lenta foi escrito (J/kg). */
const PCI = 42e6;
/** Vazão do injetor aberto (mm³ por milissegundo). SUPOSTA: não é publicada; escolhida para o tempo caber em 1,5 a 10 ms (manual, p. 54). */
export const VAZAO_ABERTO = 160 / 60;
export const TEMPO_MANUAL = [1.5, 10] as const;
/** Faixa da velocidade da página: acima dela a conta simples da E019 pede mais ar do que cabe no cilindro. */
export const KMH_MIN = 70, KMH_MAX = 105;
export const ABERTURA_LENTA = 3, ABERTURA_MAX = 80;
export interface Regime { kmh: number; rpm: number; gasolina: number; ar: number; enchimento: number; tempo: number; ciclo: number; borboleta: number; vazao: number }
/** `kmh` = 0: moto parada, motor em marcha lenta. gasolina em mm³ e ar em mg por ciclo; tempo e ciclo em ms; borboleta em graus. */
export function regime(kmh: number): Regime {
  let w: number, vazao: number;
  if (kmh <= 0) { w = valor('motor.rot_marcha_lenta'); vazao = valor('motor.potencia_combustivel_lenta') / (PCI * E.rhoComb); }
  else { const v = kmh / 3.6; vazao = v / ponto(E, v).economia; w = (v / EA.trem.raioRoda) * reducaoTotal(EA.trem, 6); }
  const ciclos = w / (4 * Math.PI), porCiclo = vazao / ciclos, ar = AFR * porCiclo * E.rhoComb, enchimento = ar / (E.rho * CILINDRADA), gasolina = porCiclo * 1e9;
  return { kmh, rpm: (w * 30) / Math.PI, gasolina, ar: ar * 1e6, enchimento, tempo: gasolina / VAZAO_ABERTO, ciclo: 1000 / ciclos, borboleta: kmh <= 0 ? ABERTURA_LENTA : Math.min(1, enchimento) * ABERTURA_MAX, vazao };
}

// ---------- O ciclo: 720 graus do virabrequim; 0 = pistão no alto, começo da admissão ----------
/** Quando as válvulas abrem e fecham (graus): manual de serviço da versão a carburador, p. 1-9. O curso (mm) é suposto
 *  e é o mesmo da página do comando de válvulas. */
export const VALVULAS = { adm: [0, 210], esc: [-215, 0], curso: 6.5 } as const;
/** O jato ACABA quando a admissão começa (suposto): quanto mais gasolina, mais cedo ele começa. */
export const FIM_JATO = 0;
export const grausPorMs = (r: Regime) => 720 / r.ciclo;
export const inicioJato = (r: Regime) => FIM_JATO - r.tempo * grausPorMs(r);
const volta = (x: number, m = 720) => ((x % m) + m) % m;
const levanta = (fase: number, [a, b]: readonly [number, number]) => { const d = volta(fase - a); return d < b - a ? VALVULAS.curso * Math.sin((Math.PI * d) / (b - a)) ** 2 : 0; };
export const injetando = (fase: number, r: Regime) => volta(fase - inicioJato(r)) < r.tempo * grausPorMs(r);
/** Quanto a agulha subiu (0 a 1); ela leva 3 graus de virabrequim para abrir e para fechar no desenho. */
export function subida(fase: number, r: Regime): number { const d = volta(fase - inicioJato(r)), t = r.tempo * grausPorMs(r); return d < t ? Math.min(1, d / 3, (t - d) / 3) : 0; }
/** Tempo de voo de uma gota, da ponta do injetor até a válvula de admissão (ms). Suposto. */
export const VOO = 2.5;
/** Duto de admissão por dentro: (x, y, raio), da entrada do corpo de borboleta até a sede da válvula (as mesmas medidas do script Blender). */
export const DUTO: P3[] = [[-34, 0, 18], [-15, 0, 16.5], [44, 0, 16.5], ...([[50.35, 6.3, 16.5], [64, 6.4, 16.3], [80, 6.5, 15.2], [94, 4.5, 13.8], [105, -2, 12.4], [111.5, -12, 11.3], [115, -23, 11], [116, -29.5, 11]] as P3[]).map(doMotor)];
/** Prende um ponto dentro do duto, com `folga` da parede. */
export function noDuto([x, y, z]: P3, folga = 1.6): P3 {
  let m = Infinity, c: P3 = DUTO[0];
  for (let i = 1; i < DUTO.length; i++) {
    const [a, b] = [DUTO[i - 1], DUTO[i]], u = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))), q: P3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], d = Math.hypot(x - q[0], y - q[1]);
    if (d < m) { m = d; c = q; }
  }
  const d = Math.hypot(x - c[0], y - c[1], z), k = d > c[2] - folga ? (c[2] - folga) / d : 1;
  return [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, z * k];
}
/** Eixo da válvula de admissão (X), com o cilindro em pé. */
export const VALV_ADM = 116;
/** Cilindro por dentro, com ele em pé (`doMotor` leva ao lugar): centro em x, raio e altura do teto; o alto do pistão no ponto mais alto. */
export const CILINDRO = { x: 135, r: 36, teto: -27, pistao: -28.5 } as const;
const acaso = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const mistura = (a: P3, b: P3, u: number): P3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
/** Gota `i` de `n`: voa do injetor até perto da válvula, espera no duto se a válvula está fechada, passa pela borda da válvula
 *  aberta e vira névoa no cilindro até a queima. Sempre atrás do corte (z < 0) e dentro das paredes. */
export function gota(i: number, n: number, fase: number, r: Regime): { onde: 'voo' | 'espera' | 'entra' | 'cilindro'; em: P3 } | null {
  const g = grausPorMs(r), ini = inicioJato(r), agora = ini + volta(fase - ini), f = i / n, sai = ini + f * r.tempo * g, chega = sai + VOO * g, entra = Math.max(chega, 12 + 60 * acaso(i, 1)), dura = 35;
  if (agora < sai || agora > 345) return null;
  const a = acaso(i, 2) * Math.PI, k = Math.sqrt(acaso(i, 3)), ate = 0.8 + 0.2 * acaso(i, 4), lado: P3 = [Math.cos(a) * k, Math.cos(a) * k, -Math.abs(Math.sin(a)) * k];
  const voa = (u: number): P3 => { const q = naLinha(JATO, u * ate), abre = 1 + 13 * u; return noDuto([q[0] + lado[0] * abre * 0.6, q[1] + lado[1] * abre * 0.8, -0.8 + lado[2] * abre]); };
  if (agora < chega) return { onde: 'voo', em: voa((agora - sai) / (chega - sai)) };
  if (agora < entra) return { onde: 'espera', em: voa(1) };
  const topo = CILINDRO.pistao - descida(fase) + 1.2, teto = CILINDRO.teto - 1.2, q = Math.PI * (0.05 + 0.9 * acaso(i, 5)), h = acaso(i, 6), y = topo + (Math.max(topo, teto) - topo) * h;
  const nevoa = doMotor([CILINDRO.x + (CILINDRO.r - 2) * Math.cos(a) * k, y, -0.8 - (CILINDRO.r - 3) * Math.abs(Math.sin(a)) * k]);
  if (agora >= entra + dura) return { onde: 'cilindro', em: nevoa };
  const u = (agora - entra) / dura, borda = doMotor([VALV_ADM + 10.4 * Math.cos(q), CILINDRO.teto + 1, -0.8 - 10.4 * Math.sin(q)]), fora = doMotor([VALV_ADM + 13.6 * Math.cos(q), Math.max(topo, CILINDRO.pistao), -0.8 - 13.6 * Math.sin(q)]);
  return { onde: 'entra', em: u < 0.4 ? noDuto(mistura(voa(1), borda, u / 0.4), 0.6) : u < 0.55 ? mistura(borda, fora, (u - 0.4) / 0.15) : mistura(fora, nevoa, (u - 0.55) / 0.45) };
}
function naLinha(L: P3[], u: number): P3 {
  const d = L.slice(1).map((q, i) => Math.hypot(q[0] - L[i][0], q[1] - L[i][1], q[2] - L[i][2])); let s = u * d.reduce((x, y) => x + y, 0);
  for (let i = 0; i < d.length; i++) { if (s <= d[i] || i === d.length - 1) return mistura(L[i], L[i + 1], Math.min(1, s / d[i])); s -= d[i]; }
  return L[0];
}
const MANIVELA = (valor('motor.curso') * 1000) / 2, BIELA = valor('motor.biela') * 1000;
/** Descida do pistão (mm). O comprimento da biela é o fato motor.biela (suposto); o curso é o do manual. */
export const descida = (fase: number) => { const a = (fase * Math.PI) / 180, x = MANIVELA * Math.sin(a); return MANIVELA * (1 - Math.cos(a)) + BIELA - Math.sqrt(BIELA ** 2 - x * x); };
export const TEMPOS = ['Admissão', 'Compressão', 'Queima', 'Escape'] as const;
export const tempoDoCiclo = (fase: number) => TEMPOS[Math.floor(volta(fase) / 180)];
export interface Movimento { fase: number; agulha: number; borboleta: number; admissao: number; escape: number; pistao: number }
export const movimento = (fase: number, r: Regime): Movimento => ({ fase, agulha: subida(fase, r), borboleta: r.borboleta, admissao: levanta(fase, VALVULAS.adm), escape: levanta(fase, VALVULAS.esc), pistao: descida(fase) });

// ---------- Onde cada peça está ----------
/** Giro (rad) em volta do eixo dado e deslocamento (mm). */
export interface Pose { a: number; eixo: 'x' | 'z'; centro: P3; o: P3 }
const RAD = Math.PI / 180;
export function poseInj(nome: string, m: Movimento, ex = 0, giroBomba = 0): Pose {
  const { anda, ex: d } = PARTES_INJ[nome], em = (x = 0, y = 0): P3 => { const o: P3 = [d[0] * ex + x, d[1] * ex + y, d[2] * ex]; return PENDEM.has(nome) ? giraMotor(o) : o; }, z = { a: 0, eixo: 'z' as const, centro: [0, 0, 0] as P3 };
  switch (anda) {
    case 'borboleta': return { ...z, a: -m.borboleta * RAD, o: em() };           // o alto do disco vai para a frente
    case 'agulha': { if (nome === 'inj_mola') return { ...z, o: em() }; const k = CURSO * m.agulha; return { ...z, o: em(EIXO[0] * k, EIXO[1] * k) }; }
    case 'admissao': return { ...z, o: em(0, -m.admissao) };
    case 'escape': return { ...z, o: em(0, -m.escape) };
    case 'pistao': return { ...z, o: em(0, -m.pistao) };
    // O rotor gira como a roda da moto; a falha de um dente passa pelo sensor 60 graus antes do ponto alto (suposto).
    case 'rotor': return { ...z, a: -(m.fase + 150) * RAD, o: em(ROTOR[0], ROTOR[1]) };
    case 'roda': return { a: giroBomba, eixo: 'x', centro: [0, BOMBA[1] + 98, 0], o: em() };
    default: return { ...z, o: em() };
  }
}

// ---------- Mola da agulha: encurta quando a bobina puxa ----------
const VOLTAS = 7, FIO = 0.2, RM = 1.24, NV = 20, NS = 8;
export function posMolaInj(ab: number, out = new Float32Array((VOLTAS * NV + 1) * NS * 3)): Float32Array {
  const s0 = TOPO_AGULHA + CURSO * ab + FIO + 0.02, s1 = FUNDO_MOLA - FIO - 0.02, n = VOLTAS * NV;
  for (let i = 0, k = 0; i <= n; i++) {
    const a = (2 * Math.PI * i) / NV, s = s0 + ((s1 - s0) * i) / n;
    for (let j = 0; j < NS; j++, k += 3) { const b = (2 * Math.PI * j) / NS, r = RM + FIO * Math.cos(b), q = noInjetor(s + FIO * Math.sin(b), r * Math.cos(a), r * Math.sin(a)); out[k] = q[0]; out[k + 1] = q[1]; out[k + 2] = q[2]; }
  }
  return out;
}
export const INDICE_MOLA_INJ: number[] = (() => {
  const f: number[] = [], n = VOLTAS * NV;
  for (let i = 0; i < n; i++) for (let j = 0; j < NS; j++) { const k = (j + 1) % NS, a = i * NS + j, b = i * NS + k, c = a + NS, d = b + NS; f.push(a, d, c, a, b, d); }
  for (let j = 1; j < NS - 1; j++) { f.push(0, j + 1, j); const u = n * NS; f.push(u, u + j, u + j + 1); }
  return f;
})();

/** Capa do cabo do acelerador, do suporte para cima (ref/blender/inj_ug2.py): na moto ela sobe entre o motor e o tanque. */
export const CAPA_CABO: P3[] = [[38, 15.9, -49.5], [50, 19, -55], [57, 28, -65], [58, 42, -72], [54, 60, -76]];
/** Cabo: do suporte até o alto da polia e em volta dela, até a ponta presa na polia, que gira com ela. */
export function caminhoCabo(borboleta: number): P3[] {
  const r = 16.05, z = -49.5, fim = 205 - borboleta, out: P3[] = [[31, r, z], [20, r, z], [10, r, z]];
  for (let a = 90; a < fim; a += 8) out.push([r * Math.cos(a * RAD), r * Math.sin(a * RAD), z]);
  out.push([r * Math.cos(fim * RAD), r * Math.sin(fim * RAD), z]); return out;
}

// ---------- Caminhos das setas (mm) ----------
export const CAMINHOS: Record<string, P3[]> = {
  tela: [[-96, 226, -26], [-80, 220, -26], [-60, 214, -22], [-60, 214, -8], [-54, 214, 0], [-46, 214, 0]],
  bomba: [[-40, 214, 0], [-37, 226.5, 0], [-20, 227.8, 0], [0, 227.8, 0], [3, 220, 0], [12, 214, 0], [24, 214, 0]],
  desce: [[26, 214, 0], [26, 195, 0], [26, 175, 0], [26, 158, 0]],
  regula: [[26, 216, 0], [26, 226, 0], [26, 233, 0]],
  volta: [[30, 239, 0], [36, 242, 0], [48, 242, 0], [64, 236, 0], [74, 224, 0]],
  mangueira: [[26, 155.4, -20], [26, 155.4, -42], [15, 150, -65], [-10, 138, -68], [-33, 118, -48], [-42, 96, -20], [-36.5, 76, -2], [-26.6, 64.6, 0], [-14, 52, 0]],
  injetor: [noInjetor(62), noInjetor(50), noInjetor(38), noInjetor(31), noInjetor(23)],
  entrada: [[-66, 0, 0], [-46, 0, 0], [-26, 0, 0]],
  porCima: [[-25, 9, 0], [-12, 11.5, 0], [12, 11.5, 0], [25, 9, 0]], porBaixo: [[-25, -9, 0], [-12, -11.5, 0], [12, -11.5, 0], [25, -9, 0]],
  duto: [[30, 0, 0], [44, 0.1, 0], ...([[58, 6.3, 0], [76, 6.4, 0], [92, 4, 0], [104, -3, 0], [112, -13, 0]] as P3[]).map(doMotor)],
  cilindro: ([[104, -33, 0], [107, -45, 0], [116, -57, 0], [128, -65, 0]] as P3[]).map(doMotor),
  desvio: [[-26, 2, -6], [-20, 7, -9], [-8, 22, -22], [2, 28, -27], [11, 19, -26], [18, 13, -17], [26, 6, -8], [36, 2, -4]],
};
/** Jato: sai da ponta no rumo do eixo, abre em leque e é levado pelo ar até a válvula de admissão. */
export const JATO: P3[] = [noInjetor(-1), noInjetor(-8), noInjetor(-15), [46, -2, 0], ...([[62, 2.9, 0], [80, 3, 0], [94, 1, 0], [104, -5, 0], [110, -13, 0]] as P3[]).map(doMotor)];

const br = (v: number, casas = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const mm = (id: string) => `${br(fato(id).valor * 1000, 1)} mm`;
export interface CotaInj { o: string; valor: string; origem: 'manual' | 'publicado' | 'pela foto' | 'suposto'; fonte: string; /** só vale para a página no molde, não para a versão anterior. */ nova?: true }
export const COTAS_INJ: CotaInj[] = [
  { o: 'Pressão da gasolina', valor: '2,5 a 2,9 bar', origem: 'manual', fonte: 'manual de serviço da FI ABS, p. 68; a tabela da nota de treinamento se contradiz (3,5 bar e 2,5 kg/cm², que são 2,45 bar)' },
  { o: 'Quanto a bomba manda', valor: '110 ml em 10 segundos', origem: 'manual', fonte: 'nota de treinamento da FI, com a mangueira solta; o manual de serviço, p. 67, traz 180 ml' },
  { o: 'Curso da agulha', valor: 'menos de 0,1 mm', origem: 'manual', fonte: `manual de serviço, p. 54; no desenho ela sobe ${br(CURSO)} mm, mais de 16 vezes o real, para dar para ver` },
  { o: 'Tempo com o injetor aberto', valor: '1,5 a 10 milissegundos', origem: 'manual', fonte: 'manual de serviço, p. 54' },
  { o: 'Um jato por ciclo', valor: '1 a cada 2 voltas', origem: 'manual', fonte: 'nota de treinamento da FI, tabela de defeitos, código P0107' },
  { o: 'Quem a central lê', valor: 'borboleta, pressão e temperatura do ar, temperatura do motor, virabrequim, oxigênio', origem: 'manual', fonte: 'manual de serviço, p. 51 e 55' },
  { o: 'Rotor com 23 dentes e uma falha', valor: '23 + 1 vão', origem: 'manual', fonte: 'manual de serviço, p. 60; no desenho ele está fora do lugar, para caber' },
  { o: 'Diâmetro do pistão e curso', valor: `${mm('motor.diametro')} e ${mm('motor.curso')}`, origem: 'manual', fonte: 'ficha técnica' },
  { o: 'Interior do injetor', valor: 'arranjo do corte', origem: 'manual', fonte: 'corte da p. 54, sem medidas: as espessuras são supostas' },
  { o: 'Injetor preso no corpo de borboleta, depois da borboleta', valor: 'posição e inclinação', origem: 'pela foto', fonte: 'fotos das p. 51, 52 e 57 e prancha 18 da UG2' },
  { o: 'Forma do corpo, da polia, do motor de passo, dos sensores e da bomba', valor: 'proporções', origem: 'pela foto', fonte: 'p. 52, 53 e 57; anúncios do DT611210 e da AA201375; sem escala' },
  { o: 'Lugar do sensor de temperatura do motor', valor: 'atrás do cabeçote, à direita da admissão', origem: 'pela foto', fonte: 'prancha 2 do catálogo da UG2 e manual de serviço da carburada, p. 4-18 e 5-22; a distância até a admissão é suposta', nova: true },
  { o: 'Voltas da mola da borboleta', valor: 'cerca de 16', origem: 'pela foto', fonte: 'contadas na foto da p. 57; é desenhada parada' },
  { o: 'Furo do corpo de borboleta', valor: mm('injecao.borboleta_diametro'), origem: 'suposto', fonte: 'dá a escala do corpo inteiro' },
  { o: 'Flange da bomba', valor: mm('injecao.bomba_flange_diametro'), origem: 'pela foto', fonte: 'dá a escala da bomba: o tamanho em que ela passa na boca de 55 mm do tanque; na versão anterior desta página ela tem 90 mm' },
  { o: 'Tanque', valor: 'forma e lugar', origem: 'pela foto', fonte: 'o da ficha JL171116: cinco fotos de anúncio, com a escala do círculo de furos da tampa (pode errar uns 4 %)', nova: true },
  { o: 'Altura da gasolina para cada litro', valor: 'volume de dentro do tanque desenhado', origem: 'suposto', fonte: 'aproximada, com a moto em pé e sem descontar a bomba; cheio até o teto, o desenho leva 13,2 litros, e o manual diz 12', nova: true },
  { o: 'Sensor de nível', valor: 'haste, braço e boia', origem: 'suposto', fonte: 'o lugar é a abertura de cima do tanque; o tamanho do braço é suposto, e perto do vazio a boia para antes do fundo', nova: true },
  { o: 'Elemento do filtro de ar', valor: '160 × 175 × 26 mm', origem: 'publicado', fonte: 'fichas de dois elementos paralelos (BMC FM01021 e K&N BA-3717), vendidos no lugar do DT581062; dá a escala da caixa', nova: true },
  { o: 'Caixa do filtro de ar', valor: 'forma e proporções', origem: 'pela foto', fonte: 'catorze fotos de anúncio de peça usada', nova: true },
  { o: 'Inclinação da admissão', valor: '26° para a frente', origem: 'pela foto', fonte: 'caixa de ar, corpo de borboleta e injetor pendem juntos. Quatro figuras da nota de treinamento da FI USD (versão anterior, painel de antes do TFT), p. 37, 39, 45 e 47, dão uns 30°, de 26 a 34°; o desenho usa a ponta de baixo, porque o cabeçote pende só 10° e a luva de borracha entre os dois já dobra 16°', nova: true },
  { o: 'Cabeçote e cilindro', valor: 'forma simples', origem: 'suposto', fonte: 'estão a menos de 15 mm do lugar que têm na moto inteira, com o cilindro uns 6° mais inclinado', nova: true },
  { o: 'Duto de entrada do ar', valor: 'quanto sobe em relação à tampa', origem: 'suposto', fonte: 'a curva vista de cima e o comprimento são os das fotos, em que ele sobe uns 27°; aqui são 25,5°, com a curva 5 % mais curta para caber atrás da unidade do ABS desenhada', nova: true },
  { o: 'Mangueiras da gasolina', valor: 'caminho', origem: 'suposto', fonte: 'a prancha 41 da UG2 mostra um tubo em laço da bomba ao filtro e outro saindo dele; o caminho até o injetor não aparece', nova: true },
  { o: 'Filtro de gasolina em linha', valor: 'corpo de 30 × 61 mm', origem: 'suposto', fonte: 'lugar pela prancha 41 da UG2, sem medida; forma e proporção pela foto do DT171814, da versão anterior; a escala supõe um bico de 6,3 mm', nova: true },
  { o: 'Tamanho do injetor', valor: 'anel de borracha de 14,6 mm', origem: 'suposto', fonte: 'dá a escala; tamanho comum neste tipo de injetor' },
  { o: 'Gasolina que passa com o injetor aberto', valor: `${br(VAZAO_ABERTO)} mm³ por milissegundo`, origem: 'suposto', fonte: 'não é publicada; escolhida para o tempo caber na faixa do manual. Todos os tempos da tela dependem dela' },
  { o: 'Gasolina e ar por ciclo, andando', valor: `${KMH_MIN} a ${KMH_MAX} km/h em 6ª`, origem: 'suposto', fonte: 'conta da E019 (consumo), não medida; acima dessa velocidade ela pede mais ar do que cabe no cilindro' },
  { o: 'Gasolina em marcha lenta', valor: `${br(regime(0).gasolina)} mm³ por ciclo`, origem: 'suposto', fonte: 'gasto da E017 (3,5 kW de combustível), consumo típico de motos deste tamanho; não vem da conta da E019' },
  { o: 'Momento do jato', valor: 'acaba quando a admissão começa', origem: 'suposto', fonte: 'o manual só diz que a gasolina e o ar vão juntos para a válvula; o tempo de voo das gotas (2,5 milissegundos) também é suposto' },
  { o: 'Quando as válvulas abrem e fecham', valor: 'admissão de 0° a 30° depois do ponto baixo; escape de 35° antes do ponto baixo a 0°', origem: 'manual', fonte: 'manual da versão a carburador, p. 1-9; o quanto elas abrem é suposto, e a moto tem 4 válvulas (o desenho mostra uma de cada)' },
  { o: 'Quatro furinhos na ponta', valor: '4', origem: 'suposto', fonte: 'o corte do manual mostra uma saída só; as fotos não deixam contar' },
  { o: 'Ângulo da borboleta', valor: 'acompanha o ar por ciclo', origem: 'suposto', fonte: 'é desenho, não uma conta da borboleta' },
  { o: 'Bomba por dentro e lugar do regulador', valor: 'aproximados', origem: 'suposto', fonte: 'o manual mostra o regulador na bomba antiga (p. 53), fora dela; na atual ele foi posto no alto da coluna' },
];
