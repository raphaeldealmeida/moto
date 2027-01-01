// Erro de reprojeção (F5): a máquina (câmera, contorno, ajuste) e a regra aplicada à foto do manual BR.
import { describe, expect, it } from 'vitest';
import { valor } from '../src/parametros';
import { peca } from '../src/pecas/grafo';
import {
  ajustarCamera, amostrar, avaliarFoto, casco, comprimentoPeca, distanciaBorda, fotos, modelo, projetar, residuosMarca, retroprojetar,
  type Camera, type Marca,
} from '../src/pecas/reprojecao';
import { refTrem } from '../src/pecas/trem-forca';

const foto = fotos[0];
const graus = Math.PI / 180;

describe('máquina da reprojeção', () => {
  it('câmera sem giro: x para a frente vai para a direita, z para cima vai para cima, y não aparece', () => {
    const c: Camera = [400, 0, 0, 0, 100, 600];
    expect(projetar(c, [0, 0, 0])).toEqual([100, 600]);
    expect(projetar(c, [1, 0.3, 0])[0]).toBeCloseTo(500, 12);
    expect(projetar(c, [1, 0.3, 0])[1]).toBeCloseTo(600, 12);
    expect(projetar(c, [0, 0, 0.5])[1]).toBeCloseTo(400, 12);
  });

  it('guinada positiva leva o lado direito da moto (y < 0) para a frente na foto; arfagem positiva, para baixo', () => {
    const c: Camera = [400, 10 * graus, 0, 0, 0, 0];
    expect(projetar(c, [0, -0.1, 0])[0]).toBeGreaterThan(0);
    const d: Camera = [400, 0, 10 * graus, 0, 0, 0];
    expect(projetar(d, [0, -0.1, 0])[1]).toBeGreaterThan(0);
  });

  it('casco convexo e distância com sinal à borda', () => {
    const q = casco([[0, 0], [2, 0], [2, 2], [0, 2], [1, 1], [0.5, 1.5]]);
    expect(q).toHaveLength(4);
    expect(distanciaBorda(q, [1, 1])).toBeCloseTo(-1, 12);
    expect(distanciaBorda(q, [3, 1])).toBeCloseTo(1, 12);
    expect(distanciaBorda(q, [3, 3])).toBeCloseTo(Math.SQRT2, 12);
  });

  it('o contorno amostrado do pneu tem o diâmetro externo do pneu', () => {
    const g = modelo().geo.get('roda.d')!;
    const pts = amostrar(g.formas[0], 96);
    const xs = pts.map((p) => p[0]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(2 * valor('pneu.d.raio'), 3);
    expect(comprimentoPeca(g)).toBeCloseTo(2 * valor('pneu.d.raio'), 3);
    expect(comprimentoPeca(modelo().geo.get('freio.d.disco')!)).toBeCloseTo(valor('freio.d.disco_diametro'), 3);
  });

  it('recupera uma câmera conhecida a partir de marcas sintéticas, inclusive o sinal da guinada', () => {
    const mod = modelo();
    const verdade: Camera = [430, 12 * graus, 6 * graus, 2 * graus, 250, 600];
    // Marcas sintéticas: o contorno projetado de cada âncora (pontos do casco) e os pontos nomeados.
    const sint: Marca[] = foto.marcas.map((m) => {
      if (m.tipo === 'contorno') {
        const pol = casco(amostrar(mod.geo.get(m.peca)!.formas[m.forma ?? 0]).map((p) => projetar(verdade, p)));
        return { ...m, pontos: pol.filter((_, i) => i % 3 === 0) };
      }
      if (m.tipo === 'ponto') return { ...m, pontos: [projetar(verdade, mod.pontos[m.modelo!])] };
      const { p, d } = mod.retas[m.modelo!];
      return { ...m, pontos: [0.3, 0.35, 0.4].map((k) => projetar(verdade, [p[0] + k * d[0], p[1] + k * d[1], p[2] + k * d[2]])) };
    });
    const { c } = ajustarCamera(sint, mod);
    expect(c[0] / verdade[0]).toBeCloseTo(1, 4);
    for (const i of [1, 2, 3]) expect(c[i]).toBeCloseTo(verdade[i], 3);
    for (const m of sint) for (const r of residuosMarca(c, m, mod)) expect(Math.abs(r)).toBeLessThan(0.05);
  });

  it('retroprojetar desfaz projetar', () => {
    const c: Camera = [424, 13 * graus, -1.5 * graus, 1.5 * graus, 255, 596];
    const p = retroprojetar(c, projetar(c, [0.55, -0.12, 0.38]), -0.12);
    expect(p[0]).toBeCloseTo(0.55, 9);
    expect(p[2]).toBeCloseTo(0.38, 9);
  });
});

describe('marcas da foto (dados/fotos.json)', () => {
  it('cada marca aponta para uma peça do grafo com geometria, tem σ e pontos dentro da foto', () => {
    const mod = modelo();
    expect(foto.ancoras.length).toBeGreaterThanOrEqual(2);
    for (const id of foto.ancoras) expect(foto.marcas.some((m) => m.id === id)).toBe(true);
    for (const m of foto.marcas) {
      expect(() => peca(m.peca)).not.toThrow();
      expect(mod.geo.has(m.peca)).toBe(true);
      expect(m.sigma_px).toBeGreaterThan(0);
      expect(m.metodo.length).toBeGreaterThan(10);
      if (m.tipo === 'ponto') expect(mod.pontos[m.modelo!]).toBeDefined();
      if (m.tipo === 'reta') expect(mod.retas[m.modelo!]).toBeDefined();
      for (const [u, v] of m.pontos) {
        expect(u).toBeGreaterThanOrEqual(0); expect(u).toBeLessThanOrEqual(foto.largura);
        expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(foto.altura);
      }
    }
  });
});

describe('regra das âncoras, foto lateral do manual BR', () => {
  const r = avaliarFoto(foto);
  const de = (id: string) => r.pecas.find((p) => p.peca === id)!;

  it('a câmera fica à frente do lado direito, perto da altura da moto, e a escala é a de uma foto de 1063 px', () => {
    const [s, psi, th] = r.global.c;
    expect(s).toBeGreaterThan(400); expect(s).toBeLessThan(450);
    expect(psi / graus).toBeGreaterThan(10); expect(psi / graus).toBeLessThan(17);
    expect(Math.abs(th / graus)).toBeLessThan(5);
  });

  it('as âncoras fecham dentro da margem (a foto serve para julgar as outras peças)', () => {
    for (const id of ['roda.t', 'roda.d', 'freio.d.disco']) expect(de(id).veredito).toBe('âncora');
  });

  it('vereditos registrados no caderno F5-reprojecao', () => {
    expect(de('freio.d.pinca').veredito).toBe('a foto não resolve');
    expect(de('garfo.tubos').veredito).toBe('falha');
    expect(de('garfo.tubos').erro).toBeGreaterThan(0.015);
    expect(de('embreagem.cesta').veredito).toBe('a foto não resolve');   // falhava por 19 mm até o câmbio mudar de lugar (P121): agora erra 13
    expect(de('embreagem.cesta').erro).toBeLessThan(0.015);
    expect(de('quadro.balanca').veredito).toBe('calibrada pela foto');
  });

  it('a mola do monoshock: o ponto retroprojetado no plano do meio é o dos fatos', () => {
    const m = foto.marcas.find((x) => x.id === 'mola-traseira')!;
    expect(m.calibra).toEqual(['monoshock.x_foto', 'monoshock.z_foto']);
    const P = retroprojetar(r.global.c, m.pontos[0], 0);
    const A = refTrem().eixoTraseiro;
    expect(P[0] - A[0]).toBeCloseTo(valor('monoshock.x_foto'), 3);
    expect(P[2] - A[2]).toBeCloseTo(valor('monoshock.z_foto'), 3);
  });

  it('o pivô não sai mais desta foto (P111): a marca dela confere o das fotos do giro, e fica a menos de 30 mm', () => {
    const m = foto.marcas.find((x) => x.id === 'pivo-balanca')!;
    expect(m.calibra).toBeUndefined();
    const P = retroprojetar(r.global.c, m.pontos[0], -0.12);
    const A = refTrem().eixoTraseiro;
    expect(Math.hypot(P[0], P[2] - A[2])).toBeCloseTo(0.553, 3);   // o que esta foto dizia, com a câmera dela
    expect(Math.hypot(P[0] - refTrem().pivo[0], P[2] - refTrem().pivo[2])).toBeLessThan(0.03);
  });

  it('o lado do disco não sai do ajuste: o espelho (disco à esquerda, câmera atrás) dá o mesmo custo', () => {
    const anc = foto.marcas.filter((m) => foto.ancoras.includes(m.id));
    const dir = ajustarCamera(anc, modelo()), esq = ajustarCamera(anc, modelo({ 'freio.d.lado': 1 }));
    expect(esq.custo / dir.custo).toBeCloseTo(1, 3);
    expect(Math.sign(esq.c[1])).toBe(-Math.sign(dir.c[1]));
  });
});

describe('rodada 1, com a regra escrita antes (registro)', () => {
  // Fatos de antes: disco à esquerda e pivô da constante de arranjo (6 cm à frente do pinhão).
  const antes = { 'freio.d.lado': 1, 'balanca.comprimento': 0.7046, 'balanca.angulo_pivo': 0.0761 };
  it('câmera ajustada com todas as outras peças: o pivô errado contamina e quase tudo falha', () => {
    // As marcas daquela rodada: a da mola do monoshock entrou depois (20/12/2026, E011).
    const daquela = { ...foto, marcas: foto.marcas.filter((m) => m.id !== 'mola-traseira') };
    const r = avaliarFoto(daquela, antes, 'deixa-uma-fora');
    const v = Object.fromEntries(r.pecas.map((p) => [p.peca, p.veredito]));
    expect(v).toEqual({
      'roda.t': 'falha', 'roda.d': 'falha', 'freio.d.disco': 'falha', 'freio.d.pinca': 'a foto não resolve',
      'garfo.tubos': 'falha', 'quadro.balanca': 'falha', 'embreagem.cesta': 'falha',
    });
    expect(r.pecas.find((p) => p.peca === 'quadro.balanca')!.erro).toBeGreaterThan(0.06);
  }, 60000);
});

describe('rodada 2: foto independente (manual da Índia, BS6), mesma regra de docs/margens.md', () => {
  const f2 = fotos.find((f) => f.id === 'om-india-lado-direito')!;
  const r2 = avaliarFoto(f2);
  const de2 = (id: string) => r2.pecas.find((p) => p.peca === id)!;

  it('as marcas apontam para peças com geometria e ficam dentro da foto', () => {
    const mod = modelo();
    for (const m of f2.marcas) {
      expect(mod.geo.has(m.peca)).toBe(true);
      if (m.tipo === 'ponto') expect(mod.pontos[m.modelo!]).toBeDefined();
      for (const [u, v] of m.pontos) { expect(u).toBeGreaterThanOrEqual(0); expect(u).toBeLessThanOrEqual(f2.largura); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(f2.altura); }
    }
  });

  it('as âncoras fecham dentro da margem de 2 % e a foto é de lado (escala ~450 px/m, guinada pequena)', () => {
    for (const id of ['roda.t', 'roda.d', 'freio.d.disco']) { expect(de2(id).veredito).toBe('âncora'); expect(de2(id).erroRel).toBeLessThan(0.02); }
    const [s, psi] = r2.global.c;
    expect(s).toBeGreaterThan(430); expect(s).toBeLessThan(480);
    expect(Math.abs(psi / graus)).toBeLessThan(15);
  });

  it('vereditos da rodada 2 (registrados em docs/pendencias.md, P20)', () => {
    expect(de2('garfo.tubos').veredito).toBe('passa');
    expect(de2('freio.d.pinca').veredito).toBe('a foto não resolve');
    expect(de2('embreagem.cesta').veredito).toBe('a foto não resolve');
    expect(de2('abs.fonica_d').veredito).toBe('a foto não resolve');
  });
});

describe('rodada 3: fotos do dono (BR, UG2), mesma regra de docs/margens.md', () => {
  const dir = fotos.find((f) => f.id === 'dono-lado-direito')!;
  const esq = fotos.find((f) => f.id === 'dono-lado-esquerdo')!;
  const rd = avaliarFoto(dir), re = avaliarFoto(esq);
  const de = (r: typeof rd, id: string) => r.pecas.find((p) => p.peca === id)!;

  it('as marcas apontam para peças com geometria e ficam dentro da foto', () => {
    const mod = modelo();
    for (const f of [dir, esq]) for (const m of f.marcas) {
      expect(mod.geo.has(m.peca)).toBe(true);
      if (m.tipo === 'ponto') expect(mod.pontos[m.modelo!]).toBeDefined();
      for (const [u, v] of m.pontos) { expect(u).toBeGreaterThanOrEqual(0); expect(u).toBeLessThanOrEqual(f.largura); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(f.altura); }
    }
  });

  it('rodada 3b (disco por programa): direita fecha as três âncoras; esquerda reprova (pneu dianteiro e disco)', () => {
    for (const id of ['roda.t', 'roda.d', 'freio.d.disco']) { expect(de(rd, id).veredito).toBe('âncora'); expect(de(rd, id).erroRel).toBeLessThan(0.02); }
    expect(de(re, 'roda.t').veredito).toBe('âncora');
    expect(de(re, 'roda.d').veredito).toBe('âncora ruim');   // 2,7 %: foto esquerda encerrada para a P20 (docs/margens.md, rodada 4)
    expect(de(re, 'freio.d.disco').veredito).toBe('âncora'); // 1,9 %
  });

  it('vereditos da foto do lado direito (registrados em docs/pendencias.md, P20)', () => {
    expect(de(rd, 'garfo.tubos').veredito).toBe('passa');
    expect(de(rd, 'freio.d.pinca').veredito).toBe('a foto não resolve');
    expect(de(rd, 'abs.fonica_d').veredito).toBe('a foto não resolve');
  });

  it('escala de 695 a 710 px/m na direita; o espelho da esquerda converge com κ identificado (0 < κ < 0,5)', () => {
    expect(rd.global.c[0]).toBeGreaterThan(695); expect(rd.global.c[0]).toBeLessThan(710);
    expect(re.global.c[0]).toBeGreaterThan(0);
    expect(re.global.c[6]).toBeGreaterThan(0.01); expect(re.global.c[6]).toBeLessThan(0.5);
  });
});
