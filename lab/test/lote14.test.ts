// Lote 14 da F8: primeira rodada de lojas e fotos de anúncio (21/12/2026).
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 14 (lojas e fotos de anúncio)', () => {
  const ids = ['p28.1', 'quadro.balanca', 'freio.d.cilindro_mestre', 'arref.radiador', 'freio.t.pinca'];
  it('cada ficha da rodada tem loja verificada, foto de anúncio com URL e sem pendência de loja', () => {
    for (const id of ids) {
      const f = catalogo.find((x) => x.id === id)!;
      expect(f.compra.length, id).toBeGreaterThan(0);
      expect(f.compra.every((c) => c.verificado && c.url.startsWith('https://')), id).toBe(true);
      expect(f.fotos.some((ft) => ft.tipo === 'anuncio' && ft.url && ft.sha256), id).toBe(true);
      expect(f.pendencias.some((p) => p.startsWith('loja:')), id).toBe(false);
    }
  });
  it('só o anúncio que cita a variante (Promart: "Pulsar 200 NS FI") confirma o código do monoshock', () => {
    const f = catalogo.find((x) => x.id === 'p28.1')!;
    expect(f.codigos.some((c) => c.status === 'confirmado' && c.variante.includes('FI'))).toBe(true);
    for (const id of ids.filter((i) => i !== 'p28.1')) expect(catalogo.find((x) => x.id === id)!.codigos.every((c) => c.status === 'a confirmar'), id).toBe(true);
  });
});

describe('lote 14 (códigos Euro IV do catálogo da bajaj.by)', () => {
  it('as fichas de ABS, freio e injeção ganharam o código da versão Euro IV, com a fonte do catálogo', () => {
    const quer: [string, string][] = [['freio.t.pinca', 'DT131826'], ['freio.d.pinca', 'DT131853'], ['abs.unidade', 'JL131929'], ['injecao.corpo_borboleta', 'DT611210'], ['injecao.injetor', 'JG611007'], ['injecao.ecu', 'JF351404']];
    for (const [id, cod] of quer) {
      const c = catalogo.find((x) => x.id === id)!.codigos.find((k) => k.codigo === cod);
      expect(c, `${id} ${cod}`).toBeTruthy();
      expect(c!.status).toBe('a confirmar');
      expect(c!.fonte.documento).toContain('euro3-4-parts-catalogue');
    }
  });
  it('as pernas K16A-ABS são do garfo convencional (pendência de variante resolvida)', () => {
    for (const id of ['p40a.27', 'p40a.28']) expect(catalogo.find((x) => x.id === id)!.pendencias.some((p) => p.includes('CONVENCIONAL')), id).toBe(true);
  });
});
