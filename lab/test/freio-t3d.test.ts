// P39: o freio traseiro que se mexe. Nada atravessa nada, as duas pastilhas encostam com um pistão só, e a ordem dos movimentos.
import { describe, expect, it } from 'vitest';
import { fato } from '../src/fatos';
import { refFreioT } from '../src/pecas/freio-t';
import { ANGULO_T, BORRACHA_FORA_T, COTAS_FREIO_T, deslocarFreioT, estadoFreioT, FOLGA_T, giroFreioT, MOLA_T, NOMES_T, PARTES_T, PIVO_T, PONTA_HASTE, torcaoT, torceT, type EstadoT } from '../src/pecas/freio-t-vivo';
import { pecasDoGlb, penetra, solido, type P, type Solido } from './glb';

const glb = (q: string) => pecasDoGlb(`../public/pecas/detalhado/freio-t-${q}.glb`);
const bruto = new Map([...glb('pinca'), ...glb('mestre'), ...glb('reserva'),   // freio-t-avulsas só aparece nas fichas
 
  // O disco tem origem no eixo da roda; a pinça, no raio efetivo.
  ...[...glb('disco')].map(([k, t]) => [k, t.map((v, i) => (i % 3 === 1 ? v - fato('freio.t.raio_efetivo').valor * 1000 : v))] as const)]);
const fixos = new Map<string, Solido>([...bruto].map(([k, t]) => [k, solido(t)]));
const grupo = (n: string) => (PARTES_T[n].arquivo === 'disco' ? 'pinca' : PARTES_T[n].arquivo);
/** O pedal e a haste giram, a mola do mestre encolhe e a borracha entorta: essas mudam de forma ou de pose. */
function noEstado(nome: string, e: EstadoT): Solido {
  const g = giroFreioT(nome, e), borracha = nome === 'vedador', mola = nome === 'mola_mestre';
  if (!(g && g.a) && !borracha && !mola) return fixos.get(nome)!;
  const t = bruto.get(nome)!.slice(), k = (MOLA_T.fim - MOLA_T.ini - e.curso) / (MOLA_T.fim - MOLA_T.ini);
  for (let i = 0; i < t.length; i += 3) {
    if (g) { const x = t[i] - g.em[0], z = t[i + 2] - g.em[1], c = Math.cos(g.a), s = Math.sin(g.a); t[i] = g.em[0] + c * x + s * z; t[i + 2] = g.em[1] - s * x + c * z; }
    else if (borracha) t[i + 2] += torceT(Math.hypot(t[i], t[i + 1]), e);
    else t[i + 2] = MOLA_T.fim - (MOLA_T.fim - t[i + 2]) * k;
  }
  return solido(t);
}
/** Quina quebrada deixa lascas de menos de 0,1 mm: até 5 pontos, entre milhares, não contam. 1 mm de invasão dá centenas (teste abaixo). */
const LASCAS = 5;
function colisoes(m: number, ex = 0, erro: Record<string, P> = {}): string[] {
  const e = estadoFreioT(m), out: string[] = [], S = new Map(NOMES_T.map((n) => [n, noEstado(n, e)]));
  const d = (n: string): P => { const a = deslocarFreioT(n, e, ex), b = erro[n] ?? [0, 0, 0]; return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; };
  for (const a of NOMES_T) for (const b of NOMES_T) {
    if (a >= b || grupo(a) !== grupo(b)) continue;
    const n = penetra(S.get(a)!, d(a), S.get(b)!, d(b)) + penetra(S.get(b)!, d(b), S.get(a)!, d(a));
    if (n > LASCAS) out.push(`${a} × ${b}: ${n}`);
  }
  return out;
}
const extremo = (n: string, eixo: number, lado: 'min' | 'max', m: number) => fixos.get(n)![lado][eixo] + deslocarFreioT(n, estadoFreioT(m), 0)[eixo];

describe('freio traseiro que se mexe (P39)', () => {
  it('os GLB trazem exatamente as peças da lista, e o lado é o direito', () => {
    expect([...bruto.keys()].sort()).toEqual([...NOMES_T].sort());
    expect(refFreioT().lado).toBe(-1);                 // com o lado trocado, a base da pinça viraria espelho
  });
  for (const m of [0, 0.2, 0.35, 0.5, 0.65, 0.8, 1]) it(`nada atravessa nada com o pedal em ${m * 100} %`, () => { expect(colisoes(m)).toEqual([]); });
  it('nem na vista explodida, nem no caminho até ela', () => {
    // As duas borrachas moram em canais mais largos que o furo: para sair, elas se espremem. Só esse par não conta, e só no caminho.
    const espreme = /^(corpo_pinca × (vedador|guarda_po)|contrapino × pino_garfo):/;   // o contrapino se endireita para sair do pino; isso não é desenhado
    for (const ex of [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.53, 0.56, 0.59, 0.62, 0.66, 0.7, 0.74, 0.78, 0.82, 0.86, 0.9, 0.95]) expect(colisoes(0, ex).filter((c) => !espreme.test(c)), `explosão ${ex}`).toEqual([]);
    expect(colisoes(0, 1)).toEqual([]);
  });
  it('o teste acusa: com a pastilha 1 mm além, ela entra no disco', () => {
    expect(colisoes(1, 0, { pastilha_pistao_atrito: [0, 0, -1] }).join()).toContain('pastilha_pistao_atrito');
  });
  it('solto, há folga nos dois lados; pisado, as duas pastilhas encostam no disco', () => {
    const e = fato('freio.t.disco_espessura').valor * 500;
    expect(extremo('pastilha_pistao_atrito', 2, 'min', 0) - e).toBeCloseTo(FOLGA_T, 1); expect(-e - extremo('pastilha_fixa_atrito', 2, 'max', 0)).toBeCloseTo(FOLGA_T, 1);
    expect(extremo('pastilha_pistao_atrito', 2, 'min', 1)).toBeCloseTo(e, 1); expect(extremo('pastilha_fixa_atrito', 2, 'max', 1)).toBeCloseTo(-e, 1);
  });
  it('um pistão só, de um lado: ele empurra uma pastilha e o dedo da pinça puxa a outra, sem vão', () => {
    expect(NOMES_T.filter((n) => PARTES_T[n].anda === 'pistao')).toEqual(['pistao']); expect(fixos.get('pistao')!.min[2]).toBeGreaterThan(0);
    for (const m of [0.5, 0.8, 1]) expect(Math.abs(extremo('pistao', 2, 'min', m) - extremo('pastilha_pistao_placa', 2, 'max', m))).toBeLessThan(0.1);
    expect(Math.abs(extremo('pastilha_fixa_placa', 2, 'min', 1) - (-14.05 + FOLGA_T))).toBeLessThan(0.15);
  });
  it('a pastilha está do lado certo: orelha furada atrás e para fora do disco, aba na frente, bico na borda de fora, borda de dentro côncava', () => {
    for (const n of ['pastilha_pistao_placa', 'pastilha_fixa_placa']) {
      const t = bruto.get(n)!, s = fixos.get(n)!; let orelha = 0, frente = 0, bico = 0, meio = 0, ponta = 0;
      for (let i = 0; i < t.length; i += 3) {
        const x = t[i], y = t[i + 1];
        if (x < -28) orelha = Math.max(orelha, y); if (x > 28) frente = Math.max(frente, y);
        if (Math.abs(x + 7.5) < 3) bico = Math.max(bico, y); if (Math.abs(x) < 3) meio = Math.min(meio, y); if (Math.abs(x - 18) < 4) ponta = Math.min(ponta, y);
      }
      expect(orelha).toBeGreaterThan(22); expect(orelha).toBeGreaterThan(frente + 5); expect(bico).toBeGreaterThan(17.5); expect(ponta).toBeLessThan(meio - 1); expect(s.max[1]).toBeGreaterThan(-s.min[1]);
    }
  });
  it('o olhal do suporte cai no eixo da roda', () => {
    const s = fixos.get('arruela_eixo')!, R = fato('freio.t.raio_efetivo').valor * 1000;
    expect((s.min[0] + s.max[0]) / 2).toBeCloseTo(0, 1); expect((s.min[1] + s.max[1]) / 2).toBeCloseTo(-R, 1);
  });
  it('pedal, garfo e haste andam juntos: o braço curto acompanha o pino e a ponta da haste fica no eixo do pistão', () => {
    for (const m of [0, 0.2, 0.5, 1]) {
      const e = estadoFreioT(m), c = Math.cos(e.angulo), s = Math.sin(e.angulo), dx = -PIVO_T[0];
      expect(PIVO_T[0] + c * dx).toBeCloseTo(e.pino[0], 6); expect(-s * dx).toBeCloseTo(e.pino[2], 6);
      expect(e.pino[0] + PONTA_HASTE * Math.sin(e.haste)).toBeCloseTo(0, 6); expect(e.pino[2] + PONTA_HASTE * Math.cos(e.haste) - PONTA_HASTE).toBeCloseTo(e.curso, 6);
    }
    expect(estadoFreioT(1).angulo).toBeCloseTo(ANGULO_T, 6);
  });
  it('a borracha se deforma com o pistão, presa por fora, e volta quando o pedal solta', () => {
    expect(torcaoT(estadoFreioT(0))).toBe(0); expect(torcaoT(estadoFreioT(1))).toBeGreaterThan(1.5); expect(torceT(BORRACHA_FORA_T, estadoFreioT(1))).toBeCloseTo(0, 6);
  });
  it('só há força depois que as duas pastilhas encostam', () => {
    for (const m of [0, 0.3, 0.6, 0.8]) expect(estadoFreioT(m).forca).toBe(0);
    expect(estadoFreioT(0.9).forca).toBeGreaterThan(0);
  });
  it('medidas da base: disco, pastilha, pistão, razão do pedal', () => {
    const t = (n: string, k: number) => fixos.get(n)!.max[k] - fixos.get(n)!.min[k], f = (id: string) => fato(id).valor * 1000;
    expect(t('disco', 0)).toBeCloseTo(f('freio.t.disco_diametro'), 1); expect(t('disco', 2)).toBeCloseTo(f('freio.t.disco_espessura'), 1);
    expect(fixos.get('pastilha_pistao_placa')!.max[2] - fixos.get('pastilha_pistao_atrito')!.min[2]).toBeCloseTo(f('freio.t.pastilha_espessura'), 1);
    expect(t('pistao', 0)).toBeCloseTo(f('freio.t.pistao_pinca_diametro'), 1);
    expect(PIVO_T[0]).toBeCloseTo(f('freio.t.pedal_comprimento') / fato('freio.t.razao_pedal').valor, 6);
    const r = refFreioT(); expect(PIVO_T[1]).toBeCloseTo((r.pivoPedal[1] - r.fimBraco[1]) * 1000, 6);
    expect(COTAS_FREIO_T.filter((c) => c.origem === 'suposto').length).toBeGreaterThanOrEqual(4);
  });
});
