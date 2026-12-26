// Do pistão ao pneu, com a embreagem no meio: os números da versão anterior da página, tirados das mesmas contas que giram as peças
// (../../modelos/trem.ts e embreagem.ts; ../../pecas/embreagem.ts e cambio-viva.ts). Puro, sem tela: o teste roda igual.
import { bielaManivela, cadeiaTorque, interpolar } from '../../modelos/trem';
import { capacidade, resumo } from '../../modelos/embreagem';
import { curvaTorque, entradaEmbreagem, trem, valor } from '../../parametros';
import { Caixa, FINAL, PRIMARIA, type Marcha } from '../../pecas/cambio-viva';
import { afastamento, AMPLIA, aperto, LADO, MANETE_FOLGA, MANETE_LIVRE, passoCubo, PECAS_EMBREAGEM, refEmbreagem } from '../../pecas/embreagem';
import { refTrem } from '../../pecas/trem-forca';
import { num } from '../comum';

export const T = trem(), r = refTrem(), re = refEmbreagem(), GRAUS = Math.PI / 180;
const curva = curvaTorque(), e013 = entradaEmbreagem(), CURSO_PLATO = valor('embreagem.curso_afastamento');
export const MASSA = valor('moto.massa_ordem_de_marcha') + valor('piloto.massa'), RAIO_RODA = valor('pneu.t.raio') * valor('pneu.fator_raio_dinamico');
const DA_EMBREAGEM = new Set(PECAS_EMBREAGEM), ate = (x: number, m: number) => ((x % m) + m) % m;
/** O fato da primária é arredondado (3,272); os dentes dão 72 ÷ 22. Só para o giro desenhado: presos, os dois lados andam exatamente juntos. */
const EXATA = T.primaria / PRIMARIA;
/** Capacidade com as molas inteiras (N·m). */
const CAP = capacidade(e013, e013.x0);
export const N = (x: number) => `${num(x, 0)} N`, Nm = (x: number) => `${num(x, 1)} N·m`, rpmDe = (w: number) => `${num((w * 30) / Math.PI, 0)} rpm`;
/** O curso da manete: onde as molas começam a ceder, onde os discos ficam livres. */
export { AMPLIA, MANETE_FOLGA, MANETE_LIVRE };
export const naMao = (m: number) => (m < 0.005 ? 'solta' : m > 0.995 ? 'toda puxada' : `${num(m * 100, 0)} % puxada`);

export class Movimento {
  rpm = 3000; manete = 0; /** quantas vezes mais devagar. */ lenta = 100;
  /** virabrequim (rad), cubo (rad/s de verdade). */ theta = 0; wCubo = (3000 * Math.PI) / 30 / T.primaria; travado = true; /** segundos com os dois lados juntos. */ juntos = 0;
  /** só para ilustrar: o câmbio fica nesta fração do giro da cesta (discos gastos); 0, sem isso. */ escorrega = 0;
  /** voltas desde que o passo começou. */ voltas = { motor: 0, roda: 0 };
  /** segundos da tela para o câmbio parar, com a moto freada; 0: o tempo de cair com uma torre bem no corte. */ freiaEm = 0;
  readonly caixa = new Caixa(1); private desvio = 0; private freada = 0;
  get marcha(): Marcha { return this.caixa.marcha; }
  /** Troca de marcha na hora, sem o eixo de entrada saltar. */
  engata(m: Marcha) { if (m === this.marcha) return; const a = this.aEntrada; this.caixa.poe(m); this.desvio = a - this.caixa.A; }
  // Ângulos (rad; positivo: o de cima vai para a frente).
  get aCesta() { return -this.theta / PRIMARIA; } get aEntrada() { return this.caixa.A + this.desvio; } get aSaida() { return this.caixa.B; } get aRoda() { return this.caixa.B / FINAL; }
  /** Quanto aperta, quanto torque aguenta e se o cubo já acompanha a cesta. */
  embreagem() {
    const w = (this.rpm * Math.PI) / 30, wCesta = w / T.primaria, ap = aperto(this.manete), cap = CAP * ap, pedido = interpolar(curva, w) * T.primaria, aberta = ap === 0;
    if (this.travado && !aberta && cap >= pedido) this.wCubo = wCesta;       // já presa e com reserva: mudar a rotação do motor não a faz patinar
    const junto = !aberta && this.wCubo > wCesta * 0.999; this.travado = junto;
    return { wCesta, ap, cap, pedido, aberta, junto, patina: !aberta && !junto, folga: afastamento(this.manete, CURSO_PLATO) };
  }
  valores() {
    const w = (this.rpm * Math.PI) / 30, Tm = interpolar(curva, w), em = this.embreagem(), acoplado = !em.aberta && this.marcha > 0;
    const Tpassa = em.patina ? Math.min(em.cap, em.pedido) / T.primaria : Tm, ef = Math.pow(T.eficiencia, 1 / 3);   // patinando, à roda só chega o que os discos passam; a eficiência se reparte igual pelas três reduções
    const tCesta = (acoplado ? Tpassa : Tm) * T.primaria * ef, ig = this.marcha > 0 ? T.marchas[this.marcha - 1] : 0, tSaida = tCesta * ig * ef;
    return { w, Tm, em, acoplado, tCesta, ig, tSaida, fCorrente: tSaida / r.rPinhao, c: acoplado ? cadeiaTorque(T, this.marcha, Tpassa, this.wCubo * T.primaria) : null };
  }
  /** Freada do cubo (rad/s²): na câmera lenta de 100 vezes, ele para com uma torre em cima, bem no corte. */
  private freio(wCesta: number) {
    if (this.wCubo === 0 || aperto(this.manete) > 0) return (this.freada = 0);
    if (this.freiaEm) return wCesta / this.freiaEm;
    if (!this.freada) { const passo = (2 * Math.PI) / 3; let d = ate(this.aEntrada, passo); if (d < 0.25) d += passo; this.freada = this.lenta === 100 ? this.wCubo ** 2 / (2 * d * this.lenta) : wCesta / 0.4; }
    return this.freada;
  }
  /** Prende os dois lados de uma vez, com a manete solta. */
  prende() { this.wCubo = (this.rpm * Math.PI) / 30 / T.primaria; this.travado = true; }
  /** Anda `dt` segundos da tela. */
  passo(dt: number) {
    const w = (this.rpm * Math.PI) / 30, em = this.embreagem(), red = this.marcha ? T.marchas[this.marcha - 1] * T.final : 0, b0 = this.caixa.B; this.theta += (w / this.lenta) * dt;
    this.wCubo = passoCubo(this.wCubo, em.wCesta, { capacidade: em.cap, pedido: em.pedido, inercia: red ? (MASSA * RAIO_RODA ** 2) / red ** 2 : 1, aberta: em.aberta, freio: this.freio(em.wCesta), neutro: this.marcha === 0 }, dt);
    if (this.escorrega && !em.aberta) { this.wCubo = Math.min(this.wCubo, em.wCesta * this.escorrega); this.travado = false; }
    this.juntos = em.junto ? this.juntos + dt : 0; if (dt > 0) this.caixa.passo(dt, (this.wCubo / this.lenta) * EXATA);
    this.voltas.motor += ((w / this.lenta) * dt) / (2 * Math.PI); this.voltas.roda += (this.caixa.B - b0) / FINAL / (2 * Math.PI);
  }
  /** Com o motor parado: gira os dois lados até `theta` e `A`, com a caixa junto. */
  girarAte(theta: number, A: number) { this.theta = theta; const d = this.aEntrada - A; if (Math.abs(d) > 1e-12) this.caixa.passo(1, d); }
  /** O próximo giro em que o corte passa por um dedo da cesta e, em cima, por uma mola ou por uma torre do platô. */
  repouso(emCima: 'mola' | 'torre') {
    const dedo = 22.5 * GRAUS, p = 45 * GRAUS, t = 120 * GRAUS, a = -this.aEntrada; return { theta: this.theta + ate(dedo - ate(-this.aCesta, p), p) * PRIMARIA, A: -(a + ate((emCima === 'mola' ? 60 * GRAUS : 0) - ate(a, t), t)) };
  }
  zerarVoltas() { this.voltas.motor = this.voltas.roda = 0; }
}

/** Quanto a cesta ainda ganha do cubo (rad), da moto parada até prenderem, com a manete solta no ritmo `dura` (s por curso inteiro). Pela mesma conta, passo a passo. */
export function escorregao(lenta: number, dura: (m: number, junto: boolean) => number): number {
  const x = new Movimento(), dt = 1 / 120; x.lenta = lenta; x.manete = 1; x.wCubo = 0; x.travado = false; let ganho = 0;
  for (let t = 0; t < 60; t += dt) { const em = x.embreagem(); if (em.junto) break; x.manete = Math.max(0, x.manete - dt / dura(x.manete, em.junto)); ganho += ((em.wCesta - x.wCubo) / lenta) * dt; x.passo(dt); }
  return ganho;
}

// ---------- O que a tela diz ----------
export function leituras(m: Movimento): [string, string][] {
  const v = m.valores();
  return v.c ? [
    ['Redução total', `${num(v.c.reducao, 2)} : 1`], ['Torque no motor', Nm(v.Tm)], ['Força na corrente', N(v.fCorrente)], ['Torque na roda', Nm(v.c.torqueRoda)],
    ['Força no solo', `${N(v.c.forcaPneu)} (${num(v.c.forcaPneu / MASSA / 9.80665, 2)} g)`], ['Velocidade', `${num(v.c.velocidade * 3.6, 1)} km/h`],
  ] : [['Torque no motor', Nm(v.Tm)], ['Câmbio', v.em.aberta ? 'embreagem aberta' : 'neutro'], ['Força no solo', '0 N']];
}
/** Os dois lados: rotação de cada um, e por quê. */
export function lados(m: Movimento) {
  const em = m.embreagem();
  return { motor: rpmDe(em.wCesta), porque: `virabrequim a ${num(m.rpm, 0)} ÷ ${num(T.primaria, 2)} (engrenagens)`, cambio: rpmDe(m.wCubo), estado: em.aberta ? (m.wCubo > 0 ? 'freando até parar' : 'parado') : em.patina ? 'acelerando: os discos escorregam' : 'igual à cesta', fracao: m.wCubo / em.wCesta };
}
export function situacao(m: Movimento) {
  const em = m.embreagem();
  return em.aberta ? 'Solta: nada passa para o câmbio' : em.patina ? 'Patinando: passa parte da força' : em.cap < em.pedido ? 'Juntos, mas sem reserva: com o motor dando tudo, patina' : 'Presa: motor e câmbio giram juntos';
}
export const folgaPorFace = (m: Movimento) => { const em = m.embreagem(); return `Aperto das molas nos discos: ${num(em.ap * 100, 0)} %. Folga em cada face: ${num((em.folga / (2 * re.nF)) * 1000, 2)} mm${em.folga ? ` (o desenho mostra ${AMPLIA} vezes maior)` : ''}.`; };
export function legenda(m: Movimento) {
  const v = m.valores();
  return v.em.patina && v.c ? 'Patinando: os discos já se tocam, mas o cubo ainda gira menos que a cesta. Só parte do torque chega à roda; o resto do trabalho vira calor nos discos.'
    : v.c ? `Em ${m.marcha}ª o virabrequim dá ${num(v.c.reducao, 2)} voltas para cada volta da roda. O par destacado no câmbio é o que está levando o torque; os outros giram em vão (engrenamento constante).`
      : v.em.aberta ? 'Embreagem aberta, moto parada no freio: o motor, a cesta e os discos de fricção giram; os discos de aço, o cubo e o câmbio param.' : 'Neutro: o eixo de entrada gira com o motor, mas nenhuma engrenagem está travada no eixo de saída.';
}
export function valorDaPeca(id: string, m: Movimento): string | null {
  const v = m.valores(), { em } = v;
  if (!v.acoplado && !['motor.pistao', 'motor.biela', 'motor.virabrequim', 'trans.primaria_motora'].includes(id) && !DA_EMBREAGEM.has(id)) return em.aberta ? 'sem ligação com o motor: a embreagem está aberta' : 'em neutro: nenhum par engatado leva torque adiante';
  if (DA_EMBREAGEM.has(id)) {
    if (LADO[id] === 'acionador') return em.ap === 1 ? 'sem empurrar: a manete está solta' : 'empurrando a placa para dentro, contra as molas';
    return LADO[id] === 'motor' ? `gira com o motor: ${rpmDe(em.wCesta)}` : `gira com o câmbio: ${rpmDe(m.wCubo)}`;
  }
  switch (id) {
    case 'motor.pistao': case 'motor.biela': return `ângulo do virabrequim ${num(ate(m.theta / GRAUS, 360), 0)}° · braço efetivo agora ${num(bielaManivela({ curso: 2 * r.manivela, biela: r.biela }, m.theta % (2 * Math.PI), 1).braco * 1000, 1)} mm (máximo ~25 mm perto de 77°, E004)`;
    case 'motor.virabrequim': case 'trans.primaria_motora': return `${num(m.rpm, 0)} rpm · torque médio ${Nm(v.Tm)} (curva estimada)`;
    case 'cambio.eixo_entrada': return `${num(m.rpm / T.primaria, 0)} rpm · ${Nm(v.tCesta)} · par engatado ${m.marcha}ª (${r.zEntrada[m.marcha - 1]} dentes)`;
    case 'cambio.eixo_saida': case 'trans.pinhao': return `${num(m.rpm / T.primaria / v.ig, 0)} rpm · ${Nm(v.tSaida)}`;
    case 'trans.corrente': return `trecho de cima puxando com ${N(v.fCorrente)}`;
    case 'trans.coroa': case 'roda.t': return `${num((v.c!.omegaRoda * 30) / Math.PI, 0)} rpm · ${Nm(v.c!.torqueRoda)} · força no solo ${N(v.c!.forcaPneu)} · ${num(v.c!.velocidade * 3.6, 1)} km/h`;
    default: return null;
  }
}

// ---------- O caminho da força, do pistão ao pneu ----------
/** Em que ordem ela passa pelas peças. */
export const CAMINHO = ['motor.pistao', 'motor.biela', 'motor.virabrequim', 'trans.primaria_motora', 'embreagem.cesta', 'cambio.eixo_entrada', 'cambio.eixo_saida', 'trans.pinhao', 'trans.corrente', 'trans.coroa', 'roda.t'] as const;
/** Segundos em cada trecho; a corrente é comprida e leva mais. Depois, tudo aceso, e apaga. */
const TRECHO: number[] = CAMINHO.map((id) => (id === 'trans.corrente' ? 1.8 : id === 'motor.pistao' ? 1 : id === 'trans.coroa' || id === 'trans.pinhao' ? 0.5 : 0.8)), CHEGA = TRECHO.reduce<number[]>((l, x) => [...l, (l.at(-1) ?? 0) + x], []), FICA = 2.6, APAGA = 0.7;
export const VOLTA_DA_FORCA = CHEGA.at(-1)! + FICA + APAGA;
/** Quanto da peça a força já percorreu `t` segundos depois do empurrão no pistão (0 a 1). A corrente enche do pinhão para a coroa. */
export function caminhoAceso(t: number): Record<string, number> { const x = ate(t, VOLTA_DA_FORCA); return Object.fromEntries(CAMINHO.map((id, i) => [id, Math.max(0, Math.min(1, (x - (i ? CHEGA[i - 1] : 0)) / TRECHO[i]))])); }
/** O brilho do caminho inteiro: fica aceso até a força chegar à roda, e apaga. */
export const brilhoDoCaminho = (t: number) => 1 - Math.max(0, Math.min(1, (ate(t, VOLTA_DA_FORCA) - CHEGA.at(-1)! - FICA) / APAGA));
/** Desgaste no limite do manual (mm, na pilha inteira), e quantas vezes o desenho o amplia. */
export const GASTO = resumo(e013).perdaPilha * 1000, AMPLIA_GASTO = 2.5;
/** Dentro da embreagem, a força das molas anda por elas, pela placa, pelo platô e chega aos discos. `t`: segundos. */
export const DAS_MOLAS = [['u17.10'], ['u17.8', 'u17.11'], ['u17.5'], ['embreagem.discos', 'u17.7', 'u17.9']] as const, TEMPO_DAS_MOLAS = 6.4;
export function molasAcesas(t: number): number[] { const x = ate(t, TEMPO_DAS_MOLAS), some = Math.max(0, (x - 5.7) / 0.7); return DAS_MOLAS.map((_, i) => Math.max(0, Math.min(1, (x - i * 0.9) / 0.7)) * (1 - some)); }
