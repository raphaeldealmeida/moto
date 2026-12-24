// Navegação (P35): todo experimento, guia e página tem lugar num módulo, e os endereços antigos levam ao certo.
import { describe, expect, it } from 'vitest';
import { experimentos } from '../src/fatos';
import { manutencoes } from '../src/manutencao';
import { grafo } from '../src/pecas/grafo';
import { enderecoForaDaqui, GRUPOS_LAB, GRUPOS_MANUTENCAO, GRUPOS_PECAS, lerRota, moduloDaRota, PERGUNTAS_LAB } from '../src/modulos';

const rotas = (g: typeof GRUPOS_PECAS) => g.flatMap((x) => x.itens.map((i) => i.rota));

describe('módulos do site', () => {
  it('cada experimento aparece uma vez na entrada do Laboratório', () => {
    expect(GRUPOS_LAB.flatMap((g) => g.ids).sort()).toEqual(experimentos.map((x) => x.id).sort());
  });
  it('cada experimento tem a pergunta em linguagem comum', () => {
    for (const x of experimentos) expect(PERGUNTAS_LAB[x.id], x.id).toMatch(/\?$/);
  });
  it('cada guia aparece uma vez na entrada da Manutenção', () => {
    expect(rotas(GRUPOS_MANUTENCAO).sort()).toEqual(Object.keys(manutencoes).map((k) => `MAN/${k}`).sort());
  });
  it('as rotas de cada entrada são do próprio módulo, e as páginas do grafo têm dono', () => {
    for (const r of rotas(GRUPOS_PECAS)) expect(moduloDaRota(lerRota(r).id), r).toBe('pecas');
    for (const r of rotas(GRUPOS_MANUTENCAO)) expect(moduloDaRota(lerRota(r).id), r).toBe('manutencao');
    for (const s of grafo.sistemas) if (s.pagina) expect(moduloDaRota(s.pagina), s.id).not.toBeNull();
  });
  it('endereço antigo do laboratório vai para o módulo certo, com o caminho preservado', () => {
    const de = (h: string) => enderecoForaDaqui(h, 'lab', '/moto/lab/');
    expect(de('#CAT/ug2/prancha-12/3')).toBe('/moto/pecas/#CAT/ug2/prancha-12/3');
    expect(de('#MOTO')).toBe('/moto/pecas/#MOTO');
    expect(de('#F5-TREM')).toBe('/moto/pecas/#F5-TREM');
    expect(de('#MAN/motor')).toBe('/moto/manutencao/#MAN/motor');
    for (const h of ['#E001', '#SENS', '#sens-E005', '#', '#nada']) expect(de(h), h).toBeNull();
    expect(enderecoForaDaqui('#E017', 'pecas', '/moto/lab/')).toBe('/moto/lab/#E017');
  });
});
