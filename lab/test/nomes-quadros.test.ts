// Os nomes das peças não ficam em cima dos quadros (lente, visor) que a página põe sobre a cena.
import { describe, expect, it } from 'vitest';
import { foraDosQuadros } from '../src/ui/sistema/nomes';

describe('nomes fora dos quadros', () => {
  const lente = { x: 575, y: 240, w: 210, h: 210 }, visor = { x: 10, y: 345, w: 176, h: 104 };
  it('à direita, o nome vai para a esquerda da lente; à esquerda, para a direita do visor', () => {
    expect(foraDosQuadros(545, 280, 100, true, 352, [lente, visor])).toBe(467);
    expect(foraDosQuadros(150, 400, 75, false, 311, [lente, visor])).toBe(194);
  });
  it('sem quadro no caminho, ou sem lugar entre o quadro e a peça, o nome não anda', () => {
    expect(foraDosQuadros(545, 100, 100, true, 352, [lente, visor])).toBe(545);
    expect(foraDosQuadros(600, 280, 100, true, 560, [lente])).toBe(600);
  });
});
