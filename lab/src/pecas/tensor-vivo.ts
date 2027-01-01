// O tensor da corrente do comando por dentro (P77): a fita de mola gira o parafuso, a haste não gira e por isso avança. Puro (sem tela). Milímetros.
// Referencial do motor (./valv-viva.ts). O eixo do tensor é o X: a haste avança para +X, até a guia. As peças saem de ref/blender/valv_ug2.py com a haste recolhida.
export type P3 = [number, number, number];
export const EIXO_T: P3 = [-92.7, -106, 54];
/** Onde a lente corta: a base da placa (X, mm), abaixo do sulco, onde o furo de lados retos e as abas aparecem como uma peça só. */
export const X_PLACA = EIXO_T[0] + 14.95;
/** Passo da rosca e quanto a haste anda, da chave até a guia (supostos). */
export const PASSO_T = 2.5, CURSO_T = 6;
const DOIS = 2 * Math.PI;
/** Giro do parafuso (rad, em volta do X) com a haste `d` mm avançada. Negativo: anti-horário para quem olha de fora, por trás. Os manuais mandam girar no horário para recolher. */
export const giroDoParafuso = (d: number) => (-DOIS * d) / PASSO_T;
export interface EstadoT { /** quanto a haste avançou (mm). */ d: number; /** a chave: 0 encaixada, 1 fora. */ chave: number; /** o tampão: 0 fora, 1 no lugar. */ tampa: number }
/** Como o tensor trabalha no motor montado. */
export const PRONTO: EstadoT = { d: CURSO_T, chave: 1, tampa: 1 };

// ---------- A montagem no tempo ----------
/** Segundos: chave no lugar; a chave sai; a haste avança; a corrente empurra; o tampão entra; fim. */
export const T = { sai: 2.5, solta: 4, encosta: 8, empurra: 8.4, tampa: 12, fim: 13.2, volta: 15.5 } as const;
const entre = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
export const estadoEm = (t: number): EstadoT => { const s = ((t % T.volta) + T.volta) % T.volta; return { chave: entre(s, T.sai, T.solta), d: CURSO_T * entre(s, T.solta, T.encosta), tampa: entre(s, T.tampa, T.fim) }; };
export type FaseT = 'chave' | 'saindo' | 'avanca' | 'segura' | 'pronto';
export const faseEm = (t: number): FaseT => { const s = ((t % T.volta) + T.volta) % T.volta; return s < T.sai ? 'chave' : s < T.solta ? 'saindo' : s < T.encosta ? 'avanca' : s < T.tampa ? 'segura' : 'pronto'; };

// ---------- A fita da mola ----------
/** Espessura e largura da fita, raio de dentro e de fora do rolo, passo do rolo apertado, e voltas com a haste recolhida (supostos; a largura, pela foto). */
export const FITA = { grossa: 0.28, de: 0.7, ate: 4.9, ri: 3.72, ro: 9.05, junto: 0.38, voltas: 8.5 - 1 / 12 } as const;
/** Quanto a estrela do fundo, a chave, o rasgo do parafuso e a ponta de dentro da fita estão girados em volta do eixo (rad), como na foto 2 do JC101034 (P113). O mesmo GIRO_E de ref/blender/valv_ug2.py. */
export const GIRO_E = -Math.PI / 6;
const FIO = Math.asin(1.35 / FITA.ro), NE = 40, voltasEm = (d: number) => FITA.voltas - FIO / DOIS - d / PASSO_T;
/** Raio ao longo do rolo, de fora (0) para dentro (n voltas): um pedaço apertado junto do miolo ou junto da luva, e o resto solto. */
function rolo(n: number, k: number, dentro: boolean) {
  const { ri, ro, junto } = FITA, solto = n - k, r = (v: number) => { if (dentro) { const m = ri + junto * k; return v < solto ? ro + ((m - ro) * v) / solto : ri + junto * (n - v); } const m = ro - junto * k; return v < k ? ro - junto * v : m + ((ri - m) * (v - k)) / solto; };
  const m = dentro ? (k * (ri + (junto * k) / 2) + (solto * (ro + ri + junto * k)) / 2) : (k * (ro - (junto * k) / 2) + (solto * (ro - junto * k + ri)) / 2);
  return { r, L: DOIS * m };
}
/** O comprimento da fita não muda: é o do rolo com a haste recolhida, metade das voltas apertadas no miolo. */
export const COMPRIMENTO = rolo(voltasEm(0), 7.2, true).L;
export function raioDaFita(d: number): { n: number; r: (v: number) => number; L: number } {
  const n = voltasEm(d), dentro = rolo(n, 0, true).L > COMPRIMENTO; let lo = 0, hi = n - 0.4;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, L = rolo(n, m, dentro).L; if (dentro ? L > COMPRIMENTO : L < COMPRIMENTO) lo = m; else hi = m; }
  return { n, ...rolo(n, (lo + hi) / 2, dentro) };
}
/** A linha do meio da fita, da ponta de fora à de dentro, no plano do rolo (u para a direita da moto, w para baixo): o gancho por fora da luva, a passagem pela fenda, o rolo e a ponta no rasgo do parafuso. */
export function linhaDaFita(d: number): [number, number][] {
  const { n, r } = raioDaFita(d), p: [number, number][] = [], em = (a: number, x: number) => p.push([x * Math.cos(a), x * Math.sin(a)]), rg = 13.02;
  for (let i = 0; i <= 8; i++) em(0.42 + ((Math.asin(1.75 / rg) - 0.42) * i) / 8, rg);
  p.push([12.72, 1.36], [11.8, 1.35], [11, 1.35]);
  const N = Math.ceil(n * NE); for (let i = 0; i <= N; i++) { const v = (n * i) / N; em(FIO + DOIS * v, r(v)); }
  const a = FIO + DOIS * n; for (const x of [3.3, 2.8, 2.3]) em(a, x);
  return p;
}
const ESTACOES = 9 + 3 + Math.ceil(voltasEm(0) * NE) + 1 + 3;
/** Vértices da fita (mm, no referencial do motor). O número de vértices é sempre o mesmo. */
export function posFita(d: number, out = new Float32Array(ESTACOES * 8 * 3)): Float32Array {
  const c = linhaDaFita(d), n = c.length, h = FITA.grossa / 2;
  const q = Array.from({ length: ESTACOES }, (_, i) => (i < 12 ? c[i] : i >= ESTACOES - 3 ? c[n - (ESTACOES - i)] : (() => { const x = 12 + ((n - 16) * (i - 12)) / (ESTACOES - 16), k = Math.min(n - 5, Math.floor(x)), t = x - k; return [c[k][0] + (c[k + 1][0] - c[k][0]) * t, c[k][1] + (c[k + 1][1] - c[k][1]) * t] as [number, number]; })()));
  let j = 0; for (let i = 0; i < ESTACOES; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(ESTACOES - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    // Quatro faces, cada uma com os seus vértices: as quinas da fita ficam vivas.
    const v = ([[h, FITA.de], [h, FITA.ate], [-h, FITA.ate], [-h, FITA.de]] as const).map(([s, z]): P3 => [EIXO_T[0] + z, EIXO_T[1] - (q[i][1] + ny * s), EIXO_T[2] + q[i][0] + nx * s]);
    for (const [x, y] of [[0, 1], [1, 2], [2, 3], [3, 0]]) for (const w of [v[x], v[y]]) for (const k of w) out[j++] = k;
  }
  return out;
}
export const INDICE_FITA: number[] = (() => {
  const f: number[] = []; for (let i = 0; i < ESTACOES - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 8 + k * 2, b = a + 1, c = a + 8, d = b + 8; f.push(a, b, c, b, d, c); }
  const u = (ESTACOES - 1) * 8; f.push(0, 4, 2, 0, 6, 4, u, u + 2, u + 4, u, u + 4, u + 6); return f;
})();

// ---------- A seta do giro ----------
/** O arco da seta: raio, quanto fica atrás do flange (mm) e quanto dá de volta (rad). */
export const SETA_G = { raio: 8.5, atras: 17, volta: 4.9, passos: 40 } as const;
/** Por onde corre a seta que diz para que lado o parafuso gira, do rabo à ponta. O arco fica em volta do eixo, mas inclinado para quem olha (`olho`: para onde a câmera olha):
 *  de perfil, um arco em volta do X vira uma reta. O sentido é sempre o do parafuso: anti-horário visto de fora, por trás. */
export function arcoDoGiro(olho: P3): P3[] {
  const { raio, atras, volta, passos } = SETA_G, nu = (v: P3): P3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, cruz = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // `f`: o lado do X que olha para a câmera; a normal do arco fica entre ele e a câmera, e por isso o sentido nunca se inverte.
  const para = nu([-olho[0], -olho[1], -olho[2]]), f = para[0] < 0 ? -1 : 1, m = nu([f + 0.9 * para[0], 0.9 * para[1], 0.9 * para[2]]), w = Math.abs(para[1]) < 0.95 ? nu(cruz(m, [0, 1, 0])) : nu(cruz(m, [0, 0, 1])), v = cruz(w, m);   // v: o alto do arco; w: o lado
  const c: P3 = [EIXO_T[0] - atras, EIXO_T[1], EIXO_T[2]], s = f;   // de `w` para `v` o ângulo cresce no negativo da normal; com ela para +X, é o negativo do X
  return Array.from({ length: passos + 1 }, (_, i): P3 => { const a = s * (-volta / 2 + (volta * i) / passos) - Math.PI / 2, x = Math.cos(a) * raio, y = Math.sin(a) * raio; return [c[0] + w[0] * x + v[0] * y, c[1] + w[1] * x + v[1] * y, c[2] + w[2] * x + v[2] * y]; });
}

// ---------- Onde cada peça está ----------
export const PARTES_T = ['tensor', 'placa_tensor', 'anel_tensor', 'parafuso_tensor', 'haste_tensor', 'ponta_tensor', 'chave_tensor', 'tampa_tensor', 'anelo_tensor', 'junta_tensor', 'parafusos_tensor', 'mola_tensor'] as const;
export const doTensor = (nome: string) => (PARTES_T as readonly string[]).includes(nome);
/** `x`: quanto anda ao longo do eixo; `giro`: em volta dele; `abre`: quanto o anel de arame se abre (1: nada). */
export interface PoseT { x: number; giro: number; abre: number }
export function poseT(nome: string, e: EstadoT = PRONTO): PoseT {
  const p = { x: 0, giro: 0, abre: 1 };
  if (nome === 'haste_tensor' || nome === 'ponta_tensor') p.x = e.d; if (nome === 'parafuso_tensor') p.giro = giroDoParafuso(e.d);
  if (nome === 'chave_tensor') p.x = -34 * e.chave; if (nome === 'tampa_tensor' || nome === 'anelo_tensor') p.x = -26 * (1 - e.tampa);
  return p;
}
/** A chave só está em cena até sair, e o tampão, com o anel O, só a partir de quando entra. */
export const emCenaT = (nome: string, e: EstadoT) => (nome === 'chave_tensor' ? e.chave < 0.8 : nome === 'tampa_tensor' || nome === 'anelo_tensor' ? e.tampa > 0 : true);
/** Para onde o conjunto sai: para trás, por onde se tira na moto. */
export const SAI = -140;
/** O caminho de cada peça ao separar, na ordem em que a forma deixa: parafusos, conjunto, tampão, junta, anel, placa, haste (desrosqueando), ponta, parafuso e, por último, a fita, pela fenda. */
export function separarT(nome: string, u: number): PoseT {
  const { x, giro, abre } = poseT(nome), k = (a: number, b: number) => entre(u, a, b), conj = SAI * k(0.06, 0.28), R = 62 * k(0.53, 0.72), p = { x: x + conj, giro, abre };
  switch (nome) {
    case 'parafusos_tensor': p.x = SAI * k(0, 0.2) - 18 * k(0.2, 0.3); break;
    case 'tampa_tensor': p.x -= 38 * k(0.3, 0.4); break; case 'anelo_tensor': p.x -= 27 * k(0.32, 0.42); break; case 'junta_tensor': p.x += 22 * k(0.3, 0.38); break;
    case 'anel_tensor': p.abre = 1 + 0.12 * (k(0.38, 0.42) - entre(p.x - conj + 107 * k(0.42, 0.5), 2.6, 5)); p.x += 107 * k(0.42, 0.5); break;
    case 'placa_tensor': p.x += 5 * k(0.5, 0.53) + R + 35 * k(0.76, 0.84); break; case 'haste_tensor': p.x += R; break; case 'ponta_tensor': p.x += R + 24 * k(0.72, 0.8); break;
    case 'parafuso_tensor': p.x += 44 * k(0.76, 0.88); break; case 'mola_tensor': p.x += 30 * k(0.88, 0.97); break;
  }
  if (['placa_tensor', 'haste_tensor', 'ponta_tensor'].includes(nome)) p.giro += (DOIS * Math.min(R, 15)) / PASSO_T;   // a placa já saiu da luva: a haste gira livre e se solta da rosca
  return p;
}
/** Um ponto da peça (mm, com a haste recolhida) depois da pose. */
export function noLugarT(p: P3, { x, giro, abre }: PoseT): P3 { const y = (p[1] - EIXO_T[1]) * abre, z = (p[2] - EIXO_T[2]) * abre, c = Math.cos(giro), s = Math.sin(giro); return [p[0] + x, EIXO_T[1] + c * y - s * z, EIXO_T[2] + s * y + c * z]; }

export const fraseT: Record<FaseT, string> = {
  chave: 'O tensor mantém esticada a corrente que move as válvulas. Ele é montado com a haste recolhida: gira-se o parafuso de dentro no sentido horário, visto por trás, e uma chave chata o trava, com a mola enrolada. A chave só sai depois de o tensor estar preso no motor.',
  saindo: 'Com o tensor já preso no motor pelos dois parafusos de fora, a chave é puxada. Agora nada trava o parafuso de dentro.',
  avanca: 'Sem a chave, a fita de mola, enrolada como corda de relógio, gira o parafuso de dentro. A haste é a porca dele: tem rosca por dentro e dois lados retos por fora, justos no furo da placa, como mostra o quadro ao lado. Como não pode girar, ela avança.',
  segura: 'A haste encostou na guia, e a corrente empurra a guia contra ela. A haste não volta: para recuar, teria de fazer o parafuso girar, e o atrito na rosca não deixa. É como um parafuso comum, que não se solta por ser empurrado.',
  pronto: 'O tampão fecha o furo de trás, por onde a chave entrou. Com o uso, a corrente fica um pouco mais comprida. A mola gira o parafuso mais um pouco, e a haste avança sozinha.',
};
export const SEPARADO_T = 'O tensor inteiro sai por trás do motor, com os dois parafusos de fora. O furo da placa tem dois lados retos, iguais aos da haste, e por isso a haste não gira. O anel de trava prende a placa no corpo. A fita de mola tem uma ponta presa no parafuso de dentro e a outra na fenda do corpo.';
