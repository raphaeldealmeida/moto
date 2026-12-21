// Lote 14 da F8: primeira rodada de lojas e fotos de anúncio (21/12/2026).
import { describe, it, expect } from 'vitest';
import { catalogo } from '../src/catalogo';

describe('lote 14 (lojas e fotos de anúncio)', () => {
  const ids = ['p28.1', 'quadro.balanca', 'freio.d.cilindro_mestre', 'arref.radiador', 'freio.t.pinca', 'freio.t.cilindro_mestre', 'freio.d.pinca', 'abs.unidade', 'injecao.corpo_borboleta', 'injecao.injetor'];
  it('cada ficha da rodada tem loja verificada, foto de anúncio com URL e sem pendência de loja', () => {
    for (const id of ids) {
      const f = catalogo.find((x) => x.id === id)!;
      expect(f.compra.length, id).toBeGreaterThan(0);
      expect(f.compra.every((c) => c.verificado && c.url.startsWith('https://')), id).toBe(true);
      expect(f.fotos.some((ft) => ft.tipo === 'anuncio' && ft.url && ft.sha256), id).toBe(true);
      expect(f.pendencias.some((p) => p.startsWith('loja:')), id).toBe(false);
    }
  });
  it('só o anúncio que cita a variante (FI) confirma o código; os outros ficam "a confirmar"', () => {
    const confirmados: Record<string, string> = { 'p28.1': 'JL122006', 'freio.t.pinca': 'DT131826', 'injecao.corpo_borboleta': 'DT611210' };
    for (const id of ids) {
      const f = catalogo.find((x) => x.id === id)!;
      const conf = f.codigos.filter((c) => c.status === 'confirmado');
      if (confirmados[id]) {
        expect(conf.length, id).toBeGreaterThan(0);
        expect(conf.every((c) => c.codigo === confirmados[id] && /FI/.test(c.variante) && c.fonte.documento.startsWith('https://')), id).toBe(true);
      } else expect(conf.length, id).toBe(0);
    }
  });
  it('a unidade ABS achada é de UM canal e a ficha avisa (a BR tem dois)', () => {
    expect(catalogo.find((x) => x.id === 'abs.unidade')!.pendencias.some((p) => p.includes('UM canal') && p.includes('JR131984'))).toBe(true);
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

describe('lote 14 (folha de emendas do catálogo de dezembro de 2019)', () => {
  it('os códigos novos e substituídos entram nas fichas, como "a confirmar", com a fonte local', () => {
    const quer: [string, string][] = [['embreagem.cesta', 'DT551409'], ['embreagem.discos', '36DT0084'], ['arref.ventoinha', 'JP601235'], ['oleo.interruptor', 'JL402219'], ['abs.unidade', 'JL131926'], ['injecao.ecu', 'JL351411']];
    for (const [id, cod] of quer) {
      const c = catalogo.find((x) => x.id === id)!.codigos.find((k) => k.codigo === cod);
      expect(c, `${id} ${cod}`).toBeTruthy();
      expect(c!.status).toBe('a confirmar');
      expect(c!.fonte.documento).toContain('motosqro');
    }
  });
});

describe('lote 14 (catálogo da BikeAparts, NS200 2025 BS6)', () => {
  it('os códigos de 2 canais, garfo invertido e injeção BS6 entram nas fichas, a confirmar, com a fonte da BikeAparts', () => {
    const quer: [string, string][] = [['abs.unidade', 'JR131984'], ['abs.sensor_t', 'JR403608'], ['freio.d.pinca', 'JL131960'], ['freio.t.pinca', 'JR131883'], ['garfo.tubos', 'JL121032'],
      ['injecao.corpo_borboleta', 'JL611205'], ['injecao.ecu', 'JL351478'], ['injecao.bomba', 'AA201375'], ['p28.1', 'JF122134'], ['arref.ventoinha', 'JP601235']];
    for (const [id, cod] of quer) {
      const c = catalogo.find((x) => x.id === id)!.codigos.find((k) => k.codigo === cod && k.fonte.documento.includes('bikeaparts.com/catalog'));
      expect(c, `${id} ${cod}`).toBeTruthy();
      expect(c!.status).toBe('a confirmar');
    }
  });
});
