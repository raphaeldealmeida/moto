// Modelos "roda" (E006) e "abs" (E007): frenagem só com o freio dianteiro, roda com inércia,
// pneu com fórmula mágica e comprimento de relaxação. Espelham ref/modelos/roda.py.

export interface FormulaMagica { B: number; C: number; D: number; E: number }

/**
 * Fator de curvatura E que faz |μ(roda travada)| / μ(pico) = razao, com B e C dados.
 * Com 1 < C ≤ 2 o pico vale exatamente D (o seno chega a 1). Na roda travada (κ = 1) o argumento do seno
 * precisa ser π − asen(razao), no lado que desce depois do pico. Isso só existe se C > 2 (π − asen(razao)) / π.
 */
export function eDaRazao(B: number, C: number, razao: number): number {
  const alvo = (Math.PI - Math.asin(razao)) / C;
  if (!(C > 1 && C <= 2) || !(razao > 0 && razao < 1) || alvo >= Math.PI / 2) throw new Error('razão travada/pico impossível com esse C');
  const X = Math.tan(alvo);
  return (B - X) / (B - Math.atan(B));
}

/** μ longitudinal em função do escorregamento κ (negativo freando). */
export function mu(mf: FormulaMagica, kappa: number): number {
  const Bk = mf.B * kappa;
  return mf.D * Math.sin(mf.C * Math.atan(Bk - mf.E * (Bk - Math.atan(Bk))));
}

export interface ParametrosAbs {
  Ts: number;          // s, período do controlador
  lambdaLim: number;   // escorregamento que manda aliviar
  lambdaRe: number;    // escorregamento abaixo do qual volta a apertar
  aRodaLim: number;    // m/s², desaceleração da roda (medida na periferia) que manda aliviar
  aRefMax: number;     // m/s², maior desaceleração que a moto pode ter (para estimar a velocidade de referência)
  margemRef: number;   // a cada escorregamento, a referência passa a cair a margemRef × a desaceleração que a pressão daquele instante daria
  vMin: number;        // m/s, abaixo disto o ABS desliga
  tauInc: number;      // s, constante de tempo para a pressão subir
  taxaSubida: number;  // Pa/s, taxa da reaplicação lenta (o modulador reaplica em degraus, não de uma vez)
  fracaoRapida: number; // fração da pressão em que a roda escorregou até onde a reaplicação é rápida
  tauRel: number;      // s, constante de tempo para a pressão cair
  tauFiltro: number;   // s, filtro passa-baixa da aceleração da roda (o sinal cru vibra com o pneu)
}

export interface EntradaRoda {
  g: number; massa: number; L: number; x: number; h: number;
  raio: number; inercia: number; mf: FormulaMagica; sigma: number;
  torquePorPascal: number; pressaoMax: number; tSubida: number;
  rho: number; cda: number; crr: number;
  v0: number; abs: ParametrosAbs | null;
  dt: number; tMax: number;
}

export type ModoAbs = 'apertar' | 'apertar-rapido' | 'segurar' | 'aliviar' | 'desligado';

export interface AmostraRoda { t: number; v: number; vRoda: number; kappa: number; fx: number; fz: number; p: number; modo: ModoAbs }

export interface SaidaRoda {
  distancia: number; tempo: number; travou: boolean; tempoTravado: number; desacMedia: number;
  /** A traseira sairia do chão em algum instante (stoppie): o resultado passa do limite do modelo. */
  traseiraLevantou: boolean;
  ciclosAbs: number; amostras: AmostraRoda[];
}

const OMEGA0 = 0.5; // rad/s: abaixo disto o torque de atrito do freio some suavemente (roda parada não gira para trás)
const V0 = 0.1;     // m/s: regularização da resistência ao rolamento perto de parar

/** Estado: [s, v, ω, κ, p]. Devolve as derivadas e as forças do instante. */
function derivadas(e: EntradaRoda, t: number, y: number[], modo: ModoAbs) {
  const [, v, w, k, pEstado] = y;
  const pMestre = e.pressaoMax * Math.min(1, t / e.tSubida);
  const p = e.abs ? pEstado : pMestre;
  const Tb = e.torquePorPascal * p * Math.tanh(w / OMEGA0);
  const m = mu(e.mf, k);
  const Fres = (0.5 * e.rho * e.cda * v * v + e.crr * e.massa * e.g) * Math.tanh(v / V0);
  // Fz_d = m(g x − a h)/L e m a = μ Fz_d − Fres  →  a = (μ g x/L − Fres/m)/(1 + μ h/L).
  let a = ((m * e.g * e.x) / e.L - Fres / e.massa) / (1 + (m * e.h) / e.L);
  let fz = (e.massa * (e.g * e.x - a * e.h)) / e.L;
  if (fz < 0) { fz = 0; a = -Fres / e.massa; }
  const levantou = fz > e.massa * e.g;
  if (levantou) {
    // A traseira sairia do chão (stoppie): toda a carga na frente e a desaceleração no limite de tombar
    // para a frente. Daqui em diante o modelo quase estático não vale; a saída avisa.
    fz = e.massa * e.g;
    a = (-e.g * (e.L - e.x)) / e.h;
  }
  const fx = m * fz;
  let dp = 0;
  if (e.abs) {
    if (modo === 'aliviar') dp = -pEstado / e.abs.tauRel;
    else if (modo === 'desligado' || modo === 'apertar-rapido') dp = (pMestre - pEstado) / e.abs.tauInc;
    else if (modo === 'apertar') dp = Math.min(e.abs.taxaSubida, (pMestre - pEstado) / e.abs.tauInc);
    else dp = Math.min(0, (pMestre - pEstado) / e.abs.tauInc); // segurar: só cai se o piloto soltar
  }
  const dy = [v, a, (-fx * e.raio - Tb) / e.inercia, (w * e.raio - v - Math.abs(v) * k) / e.sigma, dp];
  return { dy, fx, fz, p, levantou };
}

export function frenagemRoda(e: EntradaRoda): SaidaRoda {
  let t = 0;
  let y = [0, e.v0, e.v0 / e.raio, 0, 0];
  let modo: ModoAbs = e.abs ? 'apertar-rapido' : 'desligado';
  let vRef = e.v0, vRodaAnt = e.v0, aRoda = 0, ciclos = 0, pEscorregou = Infinity;
  let aRef = e.abs ? e.abs.aRefMax : 0, aEstimada = 0;
  const passosControle = e.abs ? Math.max(1, Math.round(e.abs.Ts / e.dt)) : 0;
  const passoAmostra = Math.max(1, Math.round(0.005 / e.dt));
  const amostras: AmostraRoda[] = [];
  let travou = false, tempoTravado = 0, k = 0, traseiraLevantou = false;
  while (t < e.tMax && y[1] > 0.1) {
    if (e.abs && k % passosControle === 0) {
      const vRoda = y[2] * e.raio;
      vRef = Math.max(vRoda, vRef - aRef * e.abs.Ts);
      const lambda = (vRef - vRoda) / Math.max(vRef, 1);
      const aCru = (vRoda - vRodaAnt) / e.abs.Ts;
      aRoda += (e.abs.Ts / (e.abs.Ts + e.abs.tauFiltro)) * (aCru - aRoda);
      vRodaAnt = vRoda;
      const anterior = modo;
      // Máquina de estados clássica: aperta até escorregar demais, alivia até a roda voltar a girar,
      // segura enquanto ela recupera e volta a apertar quando o escorregamento cai.
      if (vRef < e.abs.vMin) modo = 'desligado';
      else if (lambda > e.abs.lambdaLim || aRoda < -e.abs.aRodaLim) modo = 'aliviar';
      else if (modo === 'aliviar') modo = aRoda > 0 ? 'segurar' : 'aliviar';
      else if (modo === 'segurar') modo = lambda < e.abs.lambdaRe ? 'apertar-rapido' : 'segurar';
      else if (modo === 'apertar-rapido') modo = y[4] < e.abs.fracaoRapida * pEscorregou ? 'apertar-rapido' : 'apertar';
      else if (modo === 'desligado') modo = 'apertar-rapido';
      if (modo === 'aliviar' && anterior !== 'aliviar') {
        pEscorregou = y[4];
        // Como um ABS real: a pressão em que a roda escorregou diz quanto a moto consegue desacelerar.
        // Sem isso a referência cai a aRefMax (1,3 g), despenca abaixo da moto no molhado e o ABS deixa a roda travar.
        // Guarda a maior estimativa: aliviar cedo, com pressão baixa, não pode puxar a estimativa para baixo
        // (isso realimenta e a frenagem vai ficando cada vez mais fraca).
        aEstimada = Math.max(aEstimada, (e.abs.margemRef * e.torquePorPascal * y[4]) / (e.raio * e.massa));
        aRef = Math.min(e.abs.aRefMax, aEstimada);
      }
      if (modo === 'aliviar' && anterior !== 'aliviar') ciclos++;
    }
    const r1 = derivadas(e, t, y, modo);
    if (r1.levantou) traseiraLevantou = true;
    if (k % passoAmostra === 0) amostras.push({ t, v: y[1], vRoda: y[2] * e.raio, kappa: y[3], fx: r1.fx, fz: r1.fz, p: r1.p, modo });
    const h = e.dt;
    const y2 = y.map((yi, i) => yi + 0.5 * h * r1.dy[i]);
    const r2 = derivadas(e, t + 0.5 * h, y2, modo);
    const y3 = y.map((yi, i) => yi + 0.5 * h * r2.dy[i]);
    const r3 = derivadas(e, t + 0.5 * h, y3, modo);
    const y4 = y.map((yi, i) => yi + h * r3.dy[i]);
    const r4 = derivadas(e, t + h, y4, modo);
    y = y.map((yi, i) => yi + (h / 6) * (r1.dy[i] + 2 * r2.dy[i] + 2 * r3.dy[i] + r4.dy[i]));
    if (y[2] < 0) y[2] = 0;
    t += h; k++;
    if (y[1] > 1 && y[2] * e.raio < 0.2 * y[1]) { travou = true; tempoTravado += h; }
  }
  return { distancia: y[0], tempo: t, travou, tempoTravado, desacMedia: e.v0 / t, ciclosAbs: ciclos, traseiraLevantou, amostras };
}
