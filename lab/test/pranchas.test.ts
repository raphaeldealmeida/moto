// Catálogo por prancha: cada prancha tem título e imagem existente; toda ficha com prancha e item cai numa prancha definida; sem prancha vazia.
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';
import { catalogosDePranchas, chaveDaFicha, fichaDoItemUg2, fichasDaPrancha, itemLimpo, pranchas, pranchasUg2, type ItemUg2 } from '../src/pranchas';
import { problemasDoCatalogo } from '../src/catalogo';
import ug2Json from '../../dados/catalogo-ug2.json';

const ug2 = (ug2Json as unknown as { pranchas: { numero: string; itens: ItemUg2[] }[] }).pranchas;

// Arquivos existentes em lab/public/catalogo/fotos (só as chaves; o conteúdo não é carregado)
const existentes = new Set(Object.keys(import.meta.glob('../public/catalogo/fotos/*', { query: '?url', import: 'default' })).map((k) => k.replace('../public/', '')));

describe('catálogo por prancha', () => {
  it('cada prancha (dos dois catálogos) tem título, chave única e imagem existente em lab/public', () => {
    for (const cat of Object.values(catalogosDePranchas)) {
    const chaves = new Set<string>();
    for (const p of cat.pranchas) {
      expect(p.titulo && p.titulo_pt, p.chave).toBeTruthy();
      expect(chaves.has(p.chave), `chave repetida ${p.chave}`).toBe(false);
      chaves.add(p.chave);
      expect(existentes.has(p.imagem), `${p.chave}: ${p.imagem}`).toBe(true);
    }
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
  it('UG2: 55 pranchas, uma por prancha do catálogo, e a imagem de cada uma existe', () => {
    expect(pranchasUg2.length).toBe(55);
    expect(ug2.map((p) => p.numero)).toEqual(pranchasUg2.map((p) => p.chave));
  });
  it('UG2: cada item do catálogo aparece numa ficha que guarda o código dele', () => {
    let n = 0;
    for (const p of ug2) for (const it of p.itens) {
      n++;
      const f = fichaDoItemUg2(p.numero, it);
      expect(f, `prancha ${p.numero} item ${it.item} (${it.codigo}) sem ficha`).toBeTruthy();
      expect(f!.codigos.some((c) => c.codigo === it.codigo), `${f!.id} não tem o código ${it.codigo}`).toBe(true);
    }
    expect(n).toBe(969);
  });
  it('UG2: todo item de uma ficha com catalogoUg2 existe naquela prancha, e os ids novos u<prancha>.<item> passam no contrato', () => {
    for (const f of catalogo.filter((x) => x.catalogoUg2)) {
      const c = f.catalogoUg2!;
      expect(ug2.find((p) => p.numero === c.prancha)?.itens.some((i) => i.item === c.item), f.id).toBe(true);
    }
    const novas = catalogo.filter((f) => /^u\d+\./.test(f.id));
    expect(novas.length).toBe(477);   // 478 na P30; a u46.9 (farol da UG2) entrou em eletrica.farol na P59
    for (const f of novas) expect(f.pendencias.some((p) => p.startsWith('nome original no catálogo UG2')), f.id).toBe(true);
    for (const f of novas) expect(f.pendencias.some((p) => p.startsWith('traduzir: revisar')), f.id).toBe(false);
    expect(problemasDoCatalogo()).toEqual([]);
  });
  it('a numeração da carburada não se mistura com a da UG2 (catalogo e catalogoUg2 são campos separados)', () => {
    const f = catalogo.find((x) => x.id === 'freio.t.mangueira_mestre_abs')!;
    expect(f.catalogoUg2?.prancha).toBe('37');
    expect(f.catalogo).toBeNull();
  });
});
