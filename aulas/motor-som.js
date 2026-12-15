// Som de motor em tempo real (AudioWorklet), por modelo físico simplificado.
//
// Em vez de tocar uma gravação, o processador calcula o som amostra por amostra:
//   1. o virabrequim gira na rotação atual e, quando cada cilindro chega ao ângulo da sua explosão,
//      solta um pulso de pressão (um estalo curto + um "corpo" mais longo + uma cauda);
//   2. o pulso corre por um coletor de escape curto, pelo tubo e pelo silencioso. Cada trecho é uma
//      linha de atraso com reflexão negativa e um filtro que abafa o agudo: é isso que dá o timbre
//      "de tubo" e as ressonâncias que mudam com a rotação;
//   3. somam-se o ruído de admissão (que sobe com a rotação), o ruído mecânico e um limitador suave.
// Como a rotação é lida a cada amostra, subir ou descer o giro muda o tom continuamente.
// A ideia segue a do CrankLab (cranklab.mroy.dev); o código e os parâmetros aqui são próprios.

const WORKLET = `
class Linha {
  constructor(sr, seg, refl, hz) {
    this.atraso = Math.max(2, seg * sr); this.buf = new Float64Array(Math.ceil(this.atraso) + 3);
    this.i = 0; this.f = 0; this.refl = refl; this.k = 1 - Math.exp(-2 * Math.PI * Math.min(hz, sr * 0.4) / sr);
  }
  passo(x) {
    let p = this.i - this.atraso; if (p < 0) p += this.buf.length;
    const a = Math.floor(p), fr = p - a;
    const y = this.buf[a] * (1 - fr) + this.buf[(a + 1) % this.buf.length] * fr;
    this.f += this.k * (y - this.f);
    this.buf[this.i] = x + this.f * this.refl;
    this.i = (this.i + 1) % this.buf.length;
    return this.f;
  }
  zera() { this.buf.fill(0); this.f = 0; }
}

class Motor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.m = null; this.rpm = 0; this.alvo = 0; this.carga = 0.55; this.cargaAlvo = 0.55;
    this.ang = 0; this.ganho = 0; this.ligado = false; this.sem = 1729;
    this.ar = 0; this.mec = 0; this.dcIn = 0; this.dcOut = 0;
    this.port.onmessage = (e) => {
      const d = e.data;
      if (d.t === 'cfg') this.config(d.m);
      else if (d.t === 'rpm') { this.alvo = d.rpm; this.cargaAlvo = d.carga; if (!this.rpm) this.rpm = d.rpm; }
      else if (d.t === 'on') this.ligado = d.on;
    };
  }
  rnd() { this.sem = (Math.imul(1664525, this.sem) + 1013904223) >>> 0; return this.sem / 2147483648 - 1; }
  config(m) {
    const sr = sampleRate, c = m.carater; this.m = m;
    this.dc = Math.exp(-2 * Math.PI * 28 / sr);
    this.kBrilho = 1 - Math.exp(-2 * Math.PI * Math.min(c.brilho, sr * 0.35) / sr);
    this.kAr = 1 - Math.exp(-2 * Math.PI * 2300 / sr);
    this.kMec = 1 - Math.exp(-2 * Math.PI * 420 / sr);
    this.admissao = new Linha(sr, m.admissaoSeg, -0.3, 2800);
    this.cil = m.cil.map(y => ({
      a0: y.ang, n: -1e9, rapido: 0, corpo: 0, cauda: 0, forca: y.forca, banco: y.banco,
      dR: Math.exp(-1 / (sr * y.pulso * 0.088)), dC: Math.exp(-1 / (sr * y.pulso * 0.72)), dK: Math.exp(-1 / (sr * y.pulso * 4.4)),
      coletor: new Linha(sr, y.coletorSeg, 0, 6500)
    }));
    this.bancos = m.bancos.map(b => ({
      tubo: new Linha(sr, b.tuboSeg, c.reflexao, c.tuboHz), silenc: new Linha(sr, b.silencSeg, 0.32, c.silencHz),
      entrada: 0, baixa: 0, e: Math.cos((b.pan + 1) * Math.PI / 4), d: Math.sin((b.pan + 1) * Math.PI / 4)
    }));
  }
  process(_, saidas) {
    const o = saidas[0], L = o[0], R = o[1] || o[0], sr = sampleRate;
    if (!this.m) { L.fill(0); if (R !== L) R.fill(0); return true; }
    const m = this.m, c = m.carater, ciclo = m.ciclo;
    const passo = 1 / (sr * 0.008);
    for (let n = 0; n < L.length; n++) {
      // o giro acompanha o alvo com um pouco de atraso (o volante tem inércia)
      const tau = this.alvo > this.rpm ? 0.05 : 0.12;
      this.rpm += (this.alvo - this.rpm) * (1 - Math.exp(-1 / (sr * tau)));
      this.carga += (this.cargaAlvo - this.carga) * 0.0005;
      const quer = this.ligado && this.rpm > 200;
      this.ganho = quer ? Math.min(1, this.ganho + passo) : Math.max(0, this.ganho - passo);
      if (this.ganho === 0) { L[n] = 0; R[n] = 0; continue; }
      this.ang += this.rpm * 6 / sr;
      const carga = this.carga, nivel = Math.min(1, this.rpm / 6500);
      for (const b of this.bancos) b.entrada = 0;
      for (const y of this.cil) {
        // dispara quando o virabrequim passa do ângulo desta explosão
        const k = Math.floor((this.ang - y.a0) / ciclo);
        if (k > y.n) {
          y.n = k;
          const f = y.forca * (0.3 + carga * 0.85) * (1 + this.rnd() * c.aspereza);
          y.rapido += f; y.corpo += f; y.cauda += f;
        }
        y.rapido *= y.dR; y.corpo *= y.dC; y.cauda *= y.dK;
        const p = y.corpo - y.rapido - 0.14 * y.cauda;
        this.bancos[y.banco].entrada += y.coletor.passo(p + this.rnd() * y.corpo * (0.2 + carga * 0.4));
      }
      const r = this.rnd();
      this.ar += this.kAr * (r - this.ar); this.mec += this.kMec * (r - this.mec);
      const rad = this.ang * Math.PI / 180;
      const ar = this.ar * (0.025 + carga * 0.055) * Math.sqrt(nivel) * (0.7 + 0.3 * Math.sin(rad * m.cil.length * 360 / ciclo));
      const adm = (ar + this.admissao.passo(ar) * 0.45) * c.admissao;
      const mec = this.mec * 0.022 * c.mecanico * nivel * (0.7 + 0.3 * Math.sin(rad * 2));
      let sl = 0, sr_ = 0;
      for (const b of this.bancos) {
        const t = b.tubo.passo(b.entrada), s = b.silenc.passo(b.entrada + t * 0.4);
        const x = b.entrada * 0.5 + t * 0.48 + s * 0.32;
        b.baixa += this.kBrilho * (x - b.baixa);
        const y = b.baixa - this.dcIn + this.dc * this.dcOut; this.dcIn = b.baixa; this.dcOut = y;
        const v = y + adm + mec; sl += v * b.e; sr_ += v * b.d;
      }
      const esc = 2.4 * m.escala / Math.sqrt(1 + this.rpm / 1800);
      L[n] = Math.tanh(sl * esc) * 0.88 * this.ganho; R[n] = Math.tanh(sr_ * esc) * 0.88 * this.ganho;
    }
    return true;
  }
}
registerProcessor('motor-som', Motor);
`;

// Timbres: comprimento do escape, brilho, reflexões, ruídos.
const CARATER = {
  moto: { brilho: 5200, tuboHz: 2600, silencHz: 1500, reflexao: -0.4, aspereza: 0.09, admissao: 1.1, mecanico: 0.9, coletorM: 0.5, tuboM: 0.8, silencM: 0.55 },
  bicil: { brilho: 4500, tuboHz: 2400, silencHz: 1200, reflexao: -0.42, aspereza: 0.1, admissao: 0.8, mecanico: 0.9, coletorM: 0.62, tuboM: 0.95, silencM: 0.75 },
  esportiva: { brilho: 6500, tuboHz: 3300, silencHz: 1900, reflexao: -0.36, aspereza: 0.06, admissao: 1.4, mecanico: 0.7, coletorM: 0.6, tuboM: 0.9, silencM: 0.7 }
};

/** Monta o modelo de áudio a partir de uma configuração de cilindros: [{ off (graus, 0–720), bank (graus), x }]. */
export function modeloDeCilindros(cil, opc = {}) {
  const ciclo = opc.ciclo || 720, cc = opc.ccPorCilindro || 200, n = cil.length;
  const tipo = opc.carater || (n === 1 ? 'moto' : n === 2 ? 'bicil' : 'esportiva');
  const c = CARATER[tipo], escalaDim = Math.cbrt(cc / 200);
  const lados = [...new Set(cil.map(y => Math.sign(y.bank)))].sort();
  const idxBanco = y => Math.max(0, lados.indexOf(Math.sign(y.bank)));
  const xs = cil.map(y => y.x), xMax = Math.max(...xs);
  const forca = Math.sqrt(cc / 200) * 0.65, pulso = 0.0025 * Math.cbrt(cc / 200) * 0.75;
  return {
    ciclo, carater: c,
    admissaoSeg: 2 * (0.18 + 0.072 * escalaDim) / 343,
    escala: 2.5 / Math.sqrt(Math.max(1, n / 2)),
    bancos: lados.map((l, i) => ({ pan: lados.length === 1 ? 0 : -l * 0.65, tuboSeg: 2 * (c.tuboM * escalaDim + i * 0.025) / 520, silencSeg: 2 * (c.silencM * escalaDim + i * 0.035) / 460 })),
    cil: cil.map(y => ({
      ang: (y.off + (ciclo === 720 ? 140 : 115)) % ciclo, banco: idxBanco(y), forca, pulso,
      coletorSeg: (c.coletorM * escalaDim + (xMax - y.x) / 1000 * 0.4) / 520
    }))
  };
}

export class MotorSom {
  constructor() { this.ctx = null; this.no = null; this.mestre = null; this.pronto = null; this.ligado = false; this.volume = 0.5; this.erro = ''; this.cfg = null; }
  static suportado() { return typeof AudioContext !== 'undefined' && typeof AudioWorkletNode !== 'undefined'; }
  async _iniciar() {
    if (this.pronto) return this.pronto;
    this.pronto = (async () => {
      this.ctx = new AudioContext({ latencyHint: 'interactive' });
      this.mestre = this.ctx.createGain(); this.mestre.gain.value = 0; this.mestre.connect(this.ctx.destination);
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
      try { await this.ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
      this.no = new AudioWorkletNode(this.ctx, 'motor-som', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
      this.no.connect(this.mestre);
      if (this.cfg) this.no.port.postMessage({ t: 'cfg', m: this.cfg });
    })();
    try { await this.pronto; } catch (e) { this.pronto = null; this.ctx?.close(); this.ctx = null; throw e; }
    return this.pronto;
  }
  /** Liga o som (precisa vir de um toque/clique do usuário). */
  async ligar() {
    this.erro = '';
    if (!MotorSom.suportado()) { this.erro = 'Este navegador não tem AudioWorklet; o som em tempo real não funciona.'; return false; }
    try {
      await this._iniciar(); await this.ctx.resume();
      this.ligado = true; this.no.port.postMessage({ t: 'on', on: true });
      this.mestre.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      return true;
    } catch (e) { this.erro = 'Não foi possível iniciar o áudio: ' + (e.message || e); return false; }
  }
  desligar() {
    this.ligado = false;
    if (this.no) this.no.port.postMessage({ t: 'on', on: false });
    if (this.mestre) this.mestre.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
  }
  configurar(modelo) { this.cfg = modelo; if (this.no) this.no.port.postMessage({ t: 'cfg', m: modelo }); }
  /** rpm: rotação atual; carga: 0 a 1 (acelerador). */
  rotacao(rpm, carga = 0.55) { if (this.no) this.no.port.postMessage({ t: 'rpm', rpm, carga }); }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); if (this.mestre && this.ligado) this.mestre.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02); }
}
