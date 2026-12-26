// P38: o freio dianteiro que se mexe. Nada atravessa nada, as duas pastilhas encostam, e a ordem dos movimentos.
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { referencias } from '../src/pecas/freio-d';
import { ANGULO, COTAS_FREIO, deslocarFreio, estadoFreio, FOLGA, MOLA_M, NOMES, PARTES, PIVO, torcao, torce, XP, type Estado } from '../src/pecas/freio-vivo';
import { separar } from '../src/ui/freiod/separar';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const bruto = new Map([...pecasDoGlb('../public/pecas/detalhado/freio-d-pinca.glb'), ...pecasDoGlb('../public/pecas/detalhado/freio-d-mestre.glb'),
  // O disco tem origem no eixo da roda; a pinça, no raio efetivo.
  ...[...pecasDoGlb('../public/pecas/detalhado/freio-d-disco.glb')].map(([k, t]) => [k, t.map((v, i) => (i % 3 === 1 ? v - fato('freio.d.raio_efetivo').valor * 1000 : v))] as const)]);
const fixos = new Map<string, Solido>([...bruto].map(([k, t]) => [k, solido(t)]));
/** A manete gira e a mola do mestre encolhe: essas duas mudam de forma ou de pose. */
function noEstado(nome: string, e: Estado, ex: number): Solido {
  const borracha = nome.startsWith('vedador_');
  if (ex || (nome !== 'manete' && nome !== 'mola_mestre' && !borracha)) return fixos.get(nome)!;
  const t = bruto.get(nome)!.slice(), c = Math.cos(-e.angulo), s = Math.sin(-e.angulo), k = (MOLA_M.fim - MOLA_M.ini - e.curso) / (MOLA_M.fim - MOLA_M.ini);
  for (let i = 0; i < t.length; i += 3) {
    if (nome === 'manete') { const x = t[i] - PIVO[0], y = t[i + 1] - PIVO[1]; t[i] = PIVO[0] + c * x - s * y; t[i + 1] = PIVO[1] + s * x + c * y; }
    else if (borracha) t[i + 2] += torce(Math.hypot(t[i] - (nome === 'vedador_1' ? XP : -XP), t[i + 1]), e);
    else t[i + 1] = MOLA_M.fim - (MOLA_M.fim - t[i + 1]) * k;
  }
  return solido(t);
}
/** Quina quebrada deixa lascas de menos de 0,1 mm: até 5 pontos, entre milhares, não contam. 1 mm de invasão dá centenas (teste abaixo). */
const LASCAS = 5;
function colisoes(m: number, ex = 0, erro: Record<string, P> = {}, desloca = deslocarFreio): string[] {
  const e = estadoFreio(m), out: string[] = [], S = new Map(NOMES.map((n) => [n, noEstado(n, e, ex)]));
  const d = (n: string): P => { const a = desloca(n, e, ex), b = erro[n] ?? [0, 0, 0]; return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; };
  for (const a of NOMES) for (const b of NOMES) {
    if (a >= b || (PARTES[a].arquivo === 'mestre') !== (PARTES[b].arquivo === 'mestre')) continue;
    const n = penetra(S.get(a)!, d(a), S.get(b)!, d(b)) + penetra(S.get(b)!, d(b), S.get(a)!, d(a));
    if (n > LASCAS) out.push(`${a} × ${b}: ${n}`);
  }
  return out;
}
const extremo = (n: string, eixo: number, lado: 'min' | 'max', m: number) => fixos.get(n)![lado][eixo] + deslocarFreio(n, estadoFreio(m), 0)[eixo];

describe('freio dianteiro que se mexe (P38)', () => {
  it('os GLB trazem exatamente as peças da lista, e o lado é o direito', () => {
    expect([...bruto.keys()].sort()).toEqual([...NOMES].sort());
    expect(referencias().lado).toBe(-1);              // com o lado trocado, a base da pinça viraria espelho
  });
  for (const m of [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 1]) it(`nada atravessa nada com a manete em ${m * 100} %`, () => { expect(colisoes(m)).toEqual([]); });
  it('nem na vista explodida', () => { expect(colisoes(0, 1)).toEqual([]); });
  // O caminho do separar é da página nova (P63.1). As borrachas saem do canal apertadas, como na oficina: só elas podem encostar na metade dos pistões.
  const semBorracha = (l: string[]) => l.filter((x) => !(/vedador|guarda_po/.test(x) && x.includes('metade_pistoes')));
  for (const ex of [0.03, 0.08, 0.15, 0.22, 0.3, 0.37, 0.45, 0.5, 0.55, 0.62, 0.7, 0.8, 0.9, 1]) it(`nem no caminho de separar, em ${ex * 100} %`, () => { expect(semBorracha(colisoes(0, ex, {}, separar))).toEqual([]); });
  it('o teste acusa: em linha reta, a manete atravessaria o eixo dela', () => { expect(colisoes(0, 0.15).join()).toContain('manete × pivo'); });
  it('o teste acusa: com a pastilha 1 mm além, ela entra no disco', () => {
    expect(colisoes(1, 0, { pastilha_pistao_atrito: [0, 0, -1] }).join()).toContain('pastilha_pistao_atrito');
  });
  it('solta, há folga nos dois lados; puxada, as duas pastilhas encostam no disco', () => {
    const e = fato('freio.d.disco_espessura').valor * 500;
    expect(extremo('pastilha_pistao_atrito', 2, 'min', 0) - e).toBeCloseTo(FOLGA, 1); expect(-e - extremo('pastilha_fixa_atrito', 2, 'max', 0)).toBeCloseTo(FOLGA, 1);
    expect(extremo('pastilha_pistao_atrito', 2, 'min', 1)).toBeCloseTo(e, 1); expect(extremo('pastilha_fixa_atrito', 2, 'max', 1)).toBeCloseTo(-e, 1);
  });
  it('o pistão empurra a pastilha dele, e o dedo da pinça puxa a outra: sem vão entre eles', () => {
    for (const m of [0.5, 0.8, 1]) {
      expect(Math.abs(extremo('pistao_0', 2, 'min', m) - extremo('pastilha_pistao_placa', 2, 'max', m))).toBeLessThan(0.1);
    }
    expect(Math.abs(extremo('pastilha_fixa_placa', 2, 'min', 1) - (-14.9 + FOLGA))).toBeLessThan(0.1);
  });
  it('a pastilha está do lado certo: corcova e orelha para fora do disco, orelha na ponta de baixo, borda de dentro côncava', () => {
    for (const n of ['pastilha_pistao_placa', 'pastilha_fixa_placa']) {
      const t = bruto.get(n)!, s = fixos.get(n)!; let alto = 0, orelha = 0, baixoNoMeio = 0;
      for (let i = 0; i < t.length; i += 3) { if (Math.abs(t[i]) < 9) { alto = Math.max(alto, t[i + 1]); baixoNoMeio = Math.min(baixoNoMeio, t[i + 1]); } if (t[i] < -40) orelha = Math.max(orelha, t[i + 1]); }
      expect(alto).toBeGreaterThan(-s.min[1] + 2); expect(orelha).toBeGreaterThan(18); expect(s.min[0]).toBeLessThan(-s.max[0] - 5); expect(baixoNoMeio).toBeGreaterThan(s.min[1] + 1);
    }
  });
  it('a borracha se deforma com o pistão e volta quando a manete solta', () => { expect(torcao(estadoFreio(0))).toBe(0); expect(torcao(estadoFreio(1))).toBeGreaterThan(1.5); });
  it('só há força depois que as duas pastilhas encostam', () => {
    for (const m of [0, 0.3, 0.6, 0.8]) expect(estadoFreio(m).forca).toBe(0);
    expect(estadoFreio(0.9).forca).toBeGreaterThan(0);
  });
  it('medidas da base: disco, espessura, pastilha, pistões e razão da manete', () => {
    const t = (n: string, k: number) => fixos.get(n)!.max[k] - fixos.get(n)!.min[k], f = (id: string) => fato(id).valor * 1000;
    expect(t('pista', 0)).toBeCloseTo(f('freio.d.disco_diametro'), 1); expect(t('pista', 2)).toBeCloseTo(f('freio.d.disco_espessura'), 1);
    expect(fixos.get('pastilha_pistao_placa')!.max[2] - fixos.get('pastilha_pistao_atrito')!.min[2]).toBeCloseTo(f('freio.d.pastilha_espessura'), 1);
    expect(t('pistao_0', 0)).toBeCloseTo(f('freio.d.pistao_pinca_diametro'), 1); expect(XP).toBe(18.6);
    expect(estadoFreio(1).curso).toBeGreaterThan(5); expect(ANGULO).toBeLessThan(0.4);
    expect(COTAS_FREIO.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(4);
  });
});
