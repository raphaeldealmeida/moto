// Modelo puro do motor monocilíndrico de 4 tempos da NS200, para a figura interativa.
// Tudo o que a figura mostra (posição do pistão, válvulas, pressão, leitura) sai daqui.
// Unidades: mm, cm³, bar (absoluto), graus. Ângulo do ciclo c em [0, 720): 0 = PMS no início da admissão.
// Fontes: dados/fatos.json (ids citados) e aulas 03/04. Os valores marcados "suposição" não têm fonte.

export const M = {
  diametro: 72, // motor.diametro (documento, ficha técnica 72 × 49 mm)
  curso: 49, // motor.curso (documento)
  biela: 95, // motor.biela (suposição: razão biela/manivela típica)
  taxa: 11, // motor.taxa_compressao (documento, 11:1)
  gama: 1.3, // motor.gama_mistura (literatura)
  pPico: 60, // motor.pressao_pico (suposição: 6 MPa a plena carga)
  pAdm: 0.95, // suposição: pressão no cilindro durante a admissão a plena carga
  pEsc: 1.1, // suposição: contrapressão do escape
  // Tempos de válvula do perfil "NS200" da aula 3 (manual de serviço): ADM abre 0° antes do PMS, fecha 30° depois do PMI;
  // ESC abre 35° antes do PMI, fecha 0° depois do PMS.
  adm: { abre: 0, fecha: 210 },
  esc: { abre: 505, fecha: 720 },
  levante: 8, // mm, levantamento máximo da válvula (estimado na aula 3)
  avanco: 25, // ° antes do PMS: manual, 5° a 1.500 rpm até 36° a 10.000 rpm; a 8.000 rpm e plena carga, ~25° (mesma regra da aula 4)
  queima: 55, // ° de duração da combustão (literatura: 40–60°; suposição)
  rpm: 8000, // motor.rot_torque_max (documento): rotação de referência do ciclo mostrado
  camAltura: { adm: 30.34, esc: 30.29 }, // motor.comando_ressalto_* (documento, p. 5-6)
  folga: { adm: 0.05, esc: 0.08 }, // motor.folga_valvula_* (documento)
};

const RAD = Math.PI / 180;
export const RM = M.curso / 2;
export const area = (Math.PI * M.diametro * M.diametro) / 4; // mm²
export const Vd = (area * M.curso) / 1000; // cm³
export const Vc = Vd / (M.taxa - 1); // cm³
export const mod = (a, m) => ((a % m) + m) % m;

/** Altura do pino do pistão acima do eixo do virabrequim (mm). */
export function pinoZ(c) {
  const t = c * RAD;
  return RM * Math.cos(t) + Math.sqrt(M.biela * M.biela - RM * RM * Math.sin(t) ** 2);
}
/** Posição do moente (mm), no plano x–z: x para o lado do escape. */
export const moente = (c) => [RM * Math.sin(c * RAD), RM * Math.cos(c * RAD)];
/** Distância do pistão ao PMS (mm). */
export const curso = (c) => RM + M.biela - pinoZ(c);
/** Volume no cilindro (cm³). */
export const volume = (c) => Vc + (area * curso(c)) / 1000;
/** d(curso)/dθ em mm por radiano. */
export function dCurso(c) {
  const t = c * RAD;
  const s = Math.sin(t);
  return RM * s * (1 + (RM * Math.cos(t)) / Math.sqrt(M.biela * M.biela - RM * RM * s * s));
}

const janela = (c, { abre, fecha }) => {
  const x = mod(c - abre, 720);
  const dur = mod(fecha - abre, 720) || 720;
  return x < dur ? x / dur : -1;
};
/** Levantamento da válvula (mm): seno² na janela, zero fora dela. */
export function levante(c, qual) {
  const u = janela(c, M[qual]);
  return u < 0 ? 0 : M.levante * Math.sin(Math.PI * u) ** 2;
}

export const centelha = 360 - M.avanco;
/** Fração de massa queimada (Wiebe, a = 5, m = 2). */
export function queimado(c) {
  const x = (mod(c, 720) - centelha) / M.queima;
  if (x <= 0) return 0;
  return 1 - Math.exp(-5 * Math.min(x, 1.6) ** 3);
}

const cIVC = M.adm.fecha;
const pComp = (c) => 1.0 * (volume(cIVC) / volume(c)) ** M.gama; // politrópica desde o fechamento da admissão
let K = 1;
const pSemEscape = (c) => pComp(c) * (1 + K * queimado(c));
// Ajusta K para que o pico seja motor.pressao_pico.
(() => {
  let lo = 0, hi = 20;
  for (let i = 0; i < 60; i++) {
    K = (lo + hi) / 2;
    let pico = 0;
    for (let c = 300; c < 480; c += 0.25) pico = Math.max(pico, pSemEscape(c));
    if (pico > M.pPico) hi = K; else lo = K;
  }
})();

/** Pressão absoluta no cilindro (bar). Modelo didático de ciclo real simplificado. */
export function pressao(cc) {
  const c = mod(cc, 720);
  if (c < 180) return M.pAdm + (M.pEsc - M.pAdm) * Math.exp(-c / 12);
  if (c < cIVC) return M.pAdm + ((1 - M.pAdm) * (c - 180)) / (cIVC - 180);
  if (c < M.esc.abre) return pSemEscape(c);
  return M.pEsc + (pSemEscape(c) - M.pEsc) * Math.exp(-(c - M.esc.abre) / 22);
}

/** Torque instantâneo que o gás faz no virabrequim (N·m), sem inércia nem atrito. */
export const torqueGas = (c) => ((pressao(c) - 1) * 1e5 * area * 1e-6 * dCurso(c)) / 1000;

export const TEMPOS = [
  { nome: "admissão", de: 0, ate: 180, curto: "ADM" },
  { nome: "compressão", de: 180, ate: 360, curto: "COMP" },
  { nome: "expansão", de: 360, ate: 540, curto: "EXP" },
  { nome: "escape", de: 540, ate: 720, curto: "ESC" },
];
export const tempo = (c) => TEMPOS[Math.floor(mod(c, 720) / 180)];

/** Estado do gás para a cor: fresco (0–1), queimado (0–1), calor (0–1), fluxos nos dutos (0–1). */
export function gas(cc) {
  const c = mod(cc, 720);
  const xb = queimado(c);
  let fresco;
  if (c < M.adm.fecha) fresco = c < 180 ? 1 - Vc / volume(c) : 1;
  else fresco = 1;
  let queim = c >= centelha && c < 720 ? xb : 0;
  if (c < 180) queim = Vc / volume(c) * Math.exp(-c / 60); // gás residual que sobra do ciclo anterior
  if (c >= centelha) fresco = 1 - xb;
  const calor = c >= centelha ? Math.min(1, Math.sqrt(Math.max(0, pressao(c) - 1) / (M.pPico - 1)) * xb) : 0;
  const dV = volume(c + 1) - volume(c - 1);
  const fluxoAdm = Math.min(1, (levante(c, "adm") / M.levante) * Math.max(0, dV) / 4);
  const sopro = c >= M.esc.abre ? Math.exp(-(c - M.esc.abre) / 30) : 0;
  const fluxoEsc = Math.min(1, (levante(c, "esc") / M.levante) * (Math.max(0, -dV) / 4 + sopro * 1.5));
  return { fresco: Math.max(0, Math.min(1, fresco)), queimado: Math.max(0, Math.min(1, queim)), calor, fluxoAdm, fluxoEsc, xb };
}

/** Duração de um ciclo (720°) na rotação de referência, em ms. */
export const cicloMs = (rpm = M.rpm) => (2 * 60000) / rpm;
