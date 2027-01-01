// P48: o câmbio que trabalha. Nada atravessa nada, um só par preso por vez, e a relação de cada marcha na cena é a dos dentes do manual.
import { describe, expect, it } from 'vitest';
import { valor } from '../src/parametros';
import { ALVO, Caixa, CAMINHO, COTAS, curso, DURACAO, EIXO_E, EIXO_T, INDICE_MOLA, NOMES, PARTES, pose, POSICAO, posMola, PRENDE, presos, relacao, SEQUENCIA, TAMBOR, total, type Desliza, type Estado, type Marcha, type Par } from '../src/pecas/cambio-viva';
import { refTrem } from '../src/pecas/trem-forca';
import { DESVIO_CAMBIO } from '../src/ui/cambio-no-lugar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const PASTA = '../public/pecas/detalhado', bruto = new Map((['entrada', 'saida', 'seletor', 'troca'] as const).flatMap((a) => [...pecasDoGlb(`${PASTA}/cambio-${a}.glb`)]));
const mola = (d: number) => { const v = posMola(d), t = new Float64Array(INDICE_MOLA.length * 3); INDICE_MOLA.forEach((i, k) => { for (let c = 0; c < 3; c++) t[k * 3 + c] = v[i * 3 + c]; }); return t; };
function posta(nome: string, e: Estado, ex: number, erro: P = [0, 0, 0], giro = 0): Float64Array {
  const t = (nome === 'mola_garra' ? mola(e.garra) : bruto.get(nome)!).slice(), { a, c, o } = pose(nome, e, ex), k = Math.cos(a + giro), s = Math.sin(a + giro);
  for (let i = 0; i < t.length; i += 3) { const y = t[i + 1] - c[0], z = t[i + 2] - c[1]; t[i] += o[0] + erro[0]; t[i + 1] = c[0] + k * y - s * z + o[1] + erro[1]; t[i + 2] = c[1] + s * y + k * z + o[2] + erro[2]; }
  return t;
}
/** Malha facetada com folga de décimos raspa em poucos pontos. */
const LASCAS = 5, GIRA = NOMES.filter((n) => ['entrada', 'saida'].includes(PARTES[n].arquivo)), TROCA = NOMES.filter((n) => PARTES[n].arquivo === 'troca' || PARTES[n].arquivo === 'seletor');
function colisoes(e: Estado, ex = 0, so = NOMES, erro: Record<string, P> = {}, giro: Record<string, number> = {}): string[] {
  const nomes = so.filter((n) => !(ex > 0 && PARTES[n].fixa)), z: P = [0, 0, 0], out: string[] = [], S = new Map<string, Solido>(nomes.map((n) => [n, solido(posta(n, e, ex, erro[n], giro[n]), 0.12, 2)]));
  for (const a of nomes) for (const b of nomes) if (a < b) { const n = penetra(S.get(a)!, z, S.get(b)!, z) + penetra(S.get(b)!, z, S.get(a)!, z); if (n > LASCAS) out.push(`${a} × ${b}: ${n}`); }
  return out;
}
const PARES: Par[] = [1, 2, 3, 4, 5, 6], W = 1.1, DT = 1 / 60;
const rodar = (c: Caixa, s: number) => { for (let t = 0; t < s; t += DT) c.passo(DT, W); };
const emMarcha = (m: Marcha, s = 0.7) => { const c = new Caixa(m); rodar(c, s); return c; };

describe('câmbio que trabalha (P48)', () => {
  it('os GLB trazem exatamente as peças da lista (a mola da garra é gerada em código)', () => { expect([...bruto.keys(), 'mola_garra'].sort()).toEqual([...NOMES].sort()); });
  for (const m of SEQUENCIA) it(`nada atravessa nada ${m ? `na ${m}ª` : 'no neutro'}`, () => { expect(colisoes(emMarcha(m, 0.3 + m * 0.37).estado)).toEqual([]); }, 60000);
  it('nem na vista explodida', () => { expect(colisoes(new Caixa(0).estado, 1)).toEqual([]); }, 60000);
  it('os dentes de todos os pares passam uns pelos outros por um passo inteiro, nas sete posições', () => {
    for (const m of SEQUENCIA) for (let i = 0; i < 6; i++) { const c = new Caixa(m); if (!m) c.B = 0.3 + i * 0.05; c.passo(1, (2 * Math.PI / 12 / 6) * (i + 0.5)); expect(colisoes(c.estado, 0, ['eixo_entrada', 'e2', 'e34', 'e5', 'e6', 's1', 's2', 's3', 's4', 's5', 's6'])).toEqual([]); }
  }, 120000);
  it('em cada troca, para cima e para baixo, nada atravessa nada em oito momentos', () => {
    const erros: string[] = [];
    for (const [ida, volta] of [[SEQUENCIA, false], [[...SEQUENCIA].reverse(), true]] as const) for (let i = 1; i < ida.length; i++) {
      const c = emMarcha(ida[i - 1]); c.pede(ida[i]);
      for (const f of [0.16, 0.24, 0.32, 0.48, 0.62, 0.7, 0.77, 0.87]) { while (!c.troca || c.troca.t < f) c.passo(DT, W); erros.push(...colisoes(c.estado, 0, f < 0.2 || f > 0.75 ? TROCA : [...GIRA, ...TROCA]).map((x) => `${ida[i - 1]}→${ida[i]}${volta ? ' (desce)' : ''} em ${f}: ${x}`)); }
    }
    expect([...new Set(erros)]).toEqual([]);
  }, 240000);
  it('P82: o pinhão tem os dentes e o passo da corrente 520: vale do rolete no raio primitivo menos o raio do vale (5,15 mm)', () => {
    const z = valor('trans.z_pinhao'), rp = (valor('corrente.passo') * 1000) / 2 / Math.sin(Math.PI / z), t = bruto.get('pinhao')!, fundos = new Map<number, number>(); let ponta = 0;
    for (let i = 0; i < t.length; i += 3) { const r = Math.hypot(t[i + 1], t[i + 2]), k = (Math.atan2(t[i + 2], t[i + 1]) / (2 * Math.PI)) * z, d = Math.round(k); ponta = Math.max(ponta, r); if (Math.abs(k - d) < 0.005 && t[i] > 141 && t[i] < 144.5 && r > 24) fundos.set((d + z) % z, r); }
    expect(2 * rp).toBeCloseTo(71.3, 1); expect(fundos.size).toBe(z); for (const r of fundos.values()) expect(r + 5.15).toBeCloseTo(rp, 1);
    expect(ponta - rp).toBeGreaterThan(3); expect(ponta - rp).toBeLessThan(5);      // a ponta do dente passa do rolete, sem chegar à placa de fora da corrente
  });
  it('o teste acusa uma colisão forçada: garra girada para fora da janela, garfo fora do sulco, dente fora de passo', () => {
    const e = emMarcha(1).estado;
    expect(colisoes(e, 0, ['s1', 'garras_s6d'], {}, { garras_s6d: 0.4 }).join()).toContain('garras_s6d × s1');
    expect(colisoes(e, 0, ['garfo_6', 'tambor'], { garfo_6: [1.5, 0, 0] }).join()).toContain('garfo_6 × tambor');
    expect(colisoes(e, 0, ['eixo_entrada', 's1'], {}, { s1: 0.09 }).join()).toContain('eixo_entrada × s1');
  });
  it('nunca há dois pares presos, e cada posição do tambor prende só a marcha dela', () => {
    for (let f = 0; f <= 300; f += 0.25) expect(presos(f).length).toBeLessThanOrEqual(1);
    for (const m of SEQUENCIA) expect(presos(POSICAO[m])).toEqual(m ? [m] : []);
    for (let i = 1; i < SEQUENCIA.length; i++) { const v: number[] = []; for (let k = 0; k <= 200; k++) { const p = presos(POSICAO[SEQUENCIA[i - 1]] + ((POSICAO[SEQUENCIA[i]] - POSICAO[SEQUENCIA[i - 1]]) * k) / 200)[0] ?? 0; if (v.at(-1) !== p) v.push(p); } expect(v).toEqual([SEQUENCIA[i - 1], 0, SEQUENCIA[i]].filter((x, j, l) => x !== l[j - 1])); }
  });
  it('o garfo segue o sulco: o pino fica dentro dele em toda a volta do tambor', () => {
    for (let fi = 0; fi <= 300; fi += 7.5) expect(colisoes({ A: 0, B: 0, fi, troca: 0, garra: 0 }, 0, ['tambor', 'garfo_6', 'garfo_5', 'garfo_34', 'estrela', 'rolete', 'braco_trinco'])).toEqual([]);
  }, 60000);
  it('a relação de cada marcha na cena é a dos dentes do manual, e a total bate com os fatos', () => {
    for (const k of PARES) {
      const c = emMarcha(k), a = c.A, b = c.B; rodar(c, 5); expect(-(c.A - a) / (c.B - b)).toBeCloseTo(valor(`trans.marcha${k}_z_saida`) / valor(`trans.marcha${k}_z_entrada`), 9);
      expect(relacao(k)).toBeCloseTo(valor(`trans.marcha${k}`), 2); expect(total(k) / (valor('trans.primaria') * valor(`trans.marcha${k}`) * valor('trans.final'))).toBeCloseTo(1, 2);
      expect(CAMINHO[k]).toContain(PRENDE[k]); expect(Math.abs(curso(PRENDE[k] as Desliza, POSICAO[k]))).toBe(5); expect(ALVO[PRENDE[k]][k]).toBeTruthy();
    }
    for (let k = 2; k <= 6; k++) expect(relacao(k as Par)).toBeLessThan(relacao((k - 1) as Par));
  });
  it('no neutro a entrada gira e a saída para; na troca os eixos não dão salto', () => {
    const c = emMarcha(1); c.pede(0); rodar(c, DURACAO + 3); const b = c.B, a = c.A; rodar(c, 1); expect(c.B).toBeCloseTo(b, 6); expect(a - c.A).toBeGreaterThan(1);
    const d = emMarcha(1); d.pede(6); let A = d.A, B = d.B, pior = 0; for (let i = 0; i < 60 * DURACAO * 8; i++) { d.passo(DT, W); pior = Math.max(pior, Math.abs(d.A - A), Math.abs(d.B - B)); A = d.A; B = d.B; } expect(d.marcha).toBe(6); expect(pior).toBeLessThan(0.12);
  });
  it('o que não tem fonte aparece como suposto', () => { for (const t of ['Lugar dos eixos dos garfos e do trinco', 'Desenho dos sulcos do tambor', 'Folga da garra na janela']) expect(COTAS.find((c) => c.o === t)?.origem).toBe('suposto'); });
  it('P121: a entrada fica à frente e abaixo da saída; o tambor e o eixo da troca, abaixo dos dois; e a malha é a desse lugar', () => {
    expect(EIXO_E[1]).toBeGreaterThan(38); expect(EIXO_E[0]).toBeLessThan(-15); expect(TAMBOR[0]).toBeLessThan(EIXO_E[0] - 20); expect(EIXO_T[1]).toBeLessThan(-20);
    for (const [n, c] of [['eixo_entrada', EIXO_E], ['eixo_saida', [0, 0]], ['tambor', TAMBOR], ['eixo_troca', EIXO_T]] as const) { const v = bruto.get(n)!, l = [1, 2].map((e) => { let a = 1e9, b = -1e9; for (let i = e; i < v.length; i += 3) { a = Math.min(a, v[i]); b = Math.max(b, v[i]); } return (a + b) / 2; }); l.forEach((x, i) => expect(Math.abs(x - c[i]), n).toBeLessThan(0.3)); }
    let a = 1e9, b = -1e9; const v = bruto.get('pinhao')!; for (let i = 0; i < v.length; i += 3) if (Math.hypot(v[i + 1], v[i + 2]) > 33) { a = Math.min(a, v[i]); b = Math.max(b, v[i]); }
    expect(Math.abs((a + b) / 2 - DESVIO_CAMBIO - Math.abs(refTrem().yCorrente) * 1000)).toBeLessThan(0.5);      // os dentes do pinhão na linha da corrente
  });
});
