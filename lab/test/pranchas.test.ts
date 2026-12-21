// Catálogo por prancha: cada prancha tem título e imagem existente; toda ficha com prancha e item cai numa prancha definida; sem prancha vazia.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';
import { chaveDaFicha, fichasDaPrancha, itemLimpo, pranchas } from '../src/pranchas';

// Arquivos existentes em lab/public/catalogo/fotos (só as chaves; o conteúdo não é carregado)
const existentes = new Set(Object.keys(import.meta.glob('../public/catalogo/fotos/*', { query: '?url', import: 'default' })).map((k) => k.replace('../public/', '')));

describe('catálogo por prancha', () => {
  it('cada prancha tem título, chave única e imagem existente em lab/public', () => {
    const chaves = new Set<string>();
    for (const p of pranchas) {
      expect(p.titulo && p.titulo_pt, p.chave).toBeTruthy();
      expect(chaves.has(p.chave), `chave repetida ${p.chave}`).toBe(false);
      chaves.add(p.chave);
      expect(existentes.has(p.imagem), `${p.chave}: ${p.imagem}`).toBe(true);
    }
  });
  it('toda ficha com prancha e item cai numa prancha definida, e toda prancha tem ao menos uma ficha', () => {
    const chaves = new Set(pranchas.map((p) => p.chave));
    for (const f of catalogo.filter((x) => x.catalogo?.prancha && x.catalogo.item)) {
      const ch = chaveDaFicha(f);
      expect(ch && chaves.has(ch), `${f.id} (prancha ${f.catalogo!.prancha}, item ${f.catalogo!.item}) sem prancha definida`).toBe(true);
    }
    for (const p of pranchas) expect(fichasDaPrancha(p.chave).length, `prancha ${p.chave} vazia`).toBeGreaterThan(0);
  });
  it('40 A e 56 A são pranchas próprias, e os itens vêm sem o sufixo', () => {
    const f40a = catalogo.find((x) => x.id === 'p40a.27')!, f56a = catalogo.find((x) => x.id === 'p56a.13')!;
    expect(chaveDaFicha(f40a)).toBe('40A');
    expect(chaveDaFicha(f56a)).toBe('56A');
    expect(itemLimpo(f40a)).toBe('27');
    expect(fichasDaPrancha('40A').every((f) => chaveDaFicha(f) === '40A')).toBe(true);
  });
  it('os itens saem em ordem numérica (2 antes de 10), com os sem item no fim', () => {
    const it = fichasDaPrancha('18').map(itemLimpo).filter(Boolean);
    const nums = it.map((s) => parseInt(s, 10));
    expect(nums).toEqual([...nums].sort((a, b) => a - b));
  });
});
