// A figura aulas/motor-monocilindrico.html usa um modelo próprio, em aulas/figuras/monocilindrico/.
// Aqui: os números batem com dados/fatos.json, o ciclo é coerente e nenhuma peça móvel atravessa outra.
import { describe, expect, it } from 'vitest';
import dados from '../../dados/fatos.json';
// @ts-ignore: módulo JavaScript puro, sem declaração de tipos
import * as modelo from '../../aulas/figuras/monocilindrico/modelo.mjs';
// @ts-ignore: idem
import * as forma from '../../aulas/figuras/monocilindrico/forma.mjs';

const fatos = (Array.isArray(dados.fatos) ? Object.fromEntries((dados.fatos as any[]).map((f) => [f.id, f])) : dados.fatos) as Record<string, { valor: number }>;
const { M, Vd, Vc, volume, pressao, levante, pinoZ, moente } = modelo as any;
const { GEO, eixoValvula, noEixo, bracoPoly, balancimDe, cameloPoly } = forma as any;
const graus = Array.from({ length: 1440 }, (_, i) => i / 2);

describe('figura do motor monocilíndrico', () => {
  it('usa os valores de fatos.json', () => {
    const v = (id: string) => fatos[id].valor;
    expect(M.diametro).toBeCloseTo(v('motor.diametro') * 1000, 6);
    expect(M.curso).toBeCloseTo(v('motor.curso') * 1000, 6);
    expect(M.biela).toBeCloseTo(v('motor.biela') * 1000, 6);
    expect(M.taxa).toBe(v('motor.taxa_compressao'));
    expect(M.gama).toBe(v('motor.gama_mistura'));
    expect(M.pPico * 1e5).toBeCloseTo(v('motor.pressao_pico'), 3);
    expect(M.camAltura.adm).toBeCloseTo(v('motor.comando_ressalto_admissao') * 1000, 6);
    expect(M.camAltura.esc).toBeCloseTo(v('motor.comando_ressalto_escape') * 1000, 6);
  });
  it('geometria: cilindrada, taxa e biela de comprimento constante', () => {
    expect(Vd).toBeCloseTo(199.5, 1);
    expect(volume(180) / Vc).toBeCloseTo(11, 9);
    for (const c of graus) {
      const [x, z] = moente(c);
      expect(Math.hypot(x, pinoZ(c) - z)).toBeCloseTo(M.biela, 9);
    }
  });
  it('válvulas fechadas da compressão à abertura do escape, e a pressão não salta', () => {
    for (let c = 210; c <= 505; c += 0.5) expect(levante(c, 'adm') + levante(c, 'esc')).toBeCloseTo(0, 9);
    expect(Math.max(...graus.map((c) => pressao(c) as number))).toBeCloseTo(60, 1);
    for (const c of graus) expect(Math.abs(pressao(c + 0.5) - pressao(c))).toBeLessThan(2.5);
  });
  it('válvulas e contrapeso não tocam o pistão', () => {
    for (const c of graus) {
      const coroa = pinoZ(c) + GEO.pistao.coroa;
      for (const q of ['adm', 'esc']) {
        const F = eixoValvula(q), r = GEO.cabecaV[q];
        const baixo = Math.min(noEixo(F, -levante(c, q), r)[2], noEixo(F, -levante(c, q), -r)[2]);
        expect(baixo - coroa, `${q} em ${c}°`).toBeGreaterThan(0);
      }
      const topo = Math.max(...bracoPoly(c).map((p: number[]) => p[1]));
      if (topo > 0) expect(pinoZ(c) - GEO.pistao.saia - topo, `contrapeso em ${c}°`).toBeGreaterThan(0);
    }
  });
  it('o rolete do balancim acompanha o ressalto', () => {
    for (const q of ['adm', 'esc']) for (const c of graus.filter((_, i) => i % 10 === 0)) {
      const { Q } = balancimDe(c, q);
      const pol = cameloPoly(c, q) as number[][];
      const d = Math.min(...pol.map((p, i) => {
        const b = pol[(i + 1) % pol.length], dx = b[0] - p[0], dy = b[1] - p[1];
        const t = Math.min(1, Math.max(0, ((Q[0] - p[0]) * dx + (Q[1] - p[1]) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(Q[0] - p[0] - t * dx, Q[1] - p[1] - t * dy);
      }));
      expect(Math.abs(d - 4.5), `${q} em ${c}°`).toBeLessThan(0.8);
    }
  });
});
