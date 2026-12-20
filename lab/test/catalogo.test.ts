// Contrato do catálogo de peças (F8): fichas, fontes, fotos com proveniência e links.
// Que cada foto existe e o hash bate fica em ref/test_catalogo.py (Python lê os arquivos).
import { describe, expect, it } from 'vitest';
import { catalogo, problemasDoCatalogo } from '../src/catalogo';

describe('catálogo de peças', () => {
  it('respeita o contrato (ids, sistemas, códigos com fonte, fotos com proveniência, links)', () => {
    expect(problemasDoCatalogo()).toEqual([]);
  });

  it('o contrato pega uma ficha sem fonte no código e um link sem https', () => {
    const ruim = structuredClone(catalogo[0]);
    ruim.id = 'teste.ruim';
    ruim.codigos = [{ codigo: 'JL123456', variante: 'x', status: 'confirmado', fonte: { documento: '', local: '' } }];
    ruim.compra = [{ url: 'http://x', loja: 'L', pais: 'BR', titulo: 't', data: '2026-12-20', verificado: false }];
    const erros = problemasDoCatalogo([...catalogo, ruim], {});
    expect(erros.some((e) => e.includes('sem fonte'))).toBe(true);
    expect(erros.some((e) => e.includes('sem https'))).toBe(true);
  });
});
