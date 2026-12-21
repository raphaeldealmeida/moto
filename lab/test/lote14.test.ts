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
