// Assuntos ligados entre os módulos (P35.3): todo link existe, tem o nome da página de destino e tem volta.
import { describe, expect, it } from 'vitest';
import { ASSUNTOS, AULAS, enderecoRota, ligacoesDe, PONTOS, TITULOS, TRECHOS } from '../../comum/assuntos.js';
import { ficha } from '../src/catalogo';
import { GRUPOS_LAB, GRUPOS_MANUTENCAO, GRUPOS_PECAS, enderecoModulo, lerRota, moduloDaRota, PERGUNTAS_LAB } from '../src/modulos';
import { geometriaDe } from '../src/pecas/todas';

const titulos = new Map([...GRUPOS_PECAS, ...GRUPOS_MANUTENCAO].flatMap((g) => g.itens.map((i) => [i.rota, i.titulo] as const)));
const textos = import.meta.glob<string>('../../aulas/*.html', { eager: true, query: '?raw', import: 'default' });
const lerAula = (n: string) => textos[`../../aulas/${AULAS[n][0]}`];
const pontos = Object.entries(PONTOS).flatMap(([n, p]) => [...Object.values(p.passos), ...Object.values(p.pecas)].flat().map(([rota, texto]) => ({ n: Number(n), rota, texto })));

describe('assuntos ligados', () => {
  it('toda rota existe, é do módulo certo e usa o nome da tela de entrada', () => {
    for (const r of [...ASSUNTOS.flatMap((a) => [...a.pecas, ...a.guias, ...a.testes]), ...pontos.map((p) => p.rota)]) {
      const { id, arg } = lerRota(r), dono = moduloDaRota(id);
      expect(dono, r).not.toBeNull();
      expect(enderecoRota(r, '/moto/'), r).toBe(`${enderecoModulo(dono!, '/moto/lab/')}#${r}`);
      if (id === 'MOTO') { expect(geometriaDe(arg!), r).toBeDefined(); expect(geometriaDe(arg!)!.g.contexto, `${r}: a moto inteira não mostra peça de contexto`).toBeFalsy(); }
      else if (dono === 'lab') { expect(GRUPOS_LAB.flatMap((g) => g.ids), r).toContain(r); expect(TITULOS[r], r).toBe(PERGUNTAS_LAB[r]); }
      else if (r === 'F5-TREM/embreagem') expect(TITULOS[r], r).toBe('Embreagem por dentro, em 3D');   // passeio dentro da página do trem
      else if (r === 'F5/pinca') expect(TITULOS[r], r).toBe('Freio por dentro, em 3D');   // idem, na página do freio
      else if (r === 'F5-FREIOT/pinca') expect(TITULOS[r], r).toBe('Freio traseiro por dentro, em 3D');
      else if (r === 'F5-OLEO/dentro') expect(TITULOS[r], r).toBe('Bomba de óleo por dentro, em 3D');   // cena própria na página do sistema
      else if (r === 'F5-ARREF/dentro') expect(TITULOS[r], r).toBe('Arrefecimento por dentro, em 3D');
      else if (r === 'F5-TREM/cambio') expect(TITULOS[r], r).toBe('Câmbio por dentro, em 3D');
      else if (r === 'F5-TREM/valvulas') expect(TITULOS[r], r).toBe('Válvulas por dentro, em 3D');
      else if (r === 'F5-INJ/dentro') expect(TITULOS[r], r).toBe('Injetor por dentro, em 3D');
      else if (r === 'F5-ELET/partida') expect(TITULOS[r], r).toBe('Partida por dentro, em 3D');
      else if (r === 'F5-ELET/partida-nova') expect(TITULOS[r], r).toBe('Partida por dentro, versão nova');
      else if (r === 'F5-ELET/partida-comparar') expect(TITULOS[r], r).toBe('Partida: Nova 1 e Nova 2 lado a lado');
      else if (r === 'F5-ELET/partida-nova2') expect(TITULOS[r], r).toBe('Partida por dentro, nova 2');
      else if (r === 'F5-ELET/dentro') expect(TITULOS[r], r).toBe('Alternador por dentro, em 3D');
      else if (id !== 'CAT') { const [b, trecho] = [r.replace(/^(MAN\/[^/]+)\/.*/, '$1'), r.split('/')[2]]; expect(TITULOS[b], r).toBe(`${titulos.get(b)}${dono === 'pecas' ? ' em 3D' : ''}`); if (trecho) expect(TRECHOS[trecho], r).toBeTruthy(); }
    }
    for (const r of ASSUNTOS.flatMap((a) => a.pecas)) expect(TITULOS[r], r).toBeTruthy();
  });
  it('as aulas existem, e cada passo e peça citados existem na aula', () => {
    for (const n of Object.keys(AULAS)) expect(lerAula(n), n).toBeTruthy();
    for (const [n, p] of Object.entries(PONTOS)) for (const nome of Object.keys(p.pecas)) expect(lerAula(n), `aula ${n}: ${nome}`).toContain(`name: '${nome}'`);
  });
  it('tem volta: o destino de cada link da aula leva de novo à aula', () => {
    const semVolta = pontos.filter((p) => !ligacoesDe(p.rota).aulas.includes(p.n)).map((p) => `${p.n} → ${p.rota}`);
    // Peças de outro sistema citadas de passagem: a ficha leva à aula do sistema delas.
    expect(semVolta.sort()).toEqual(['13 → MOTO/arref.ventoinha', '4 → MOTO/arref.sensor_temperatura', '4 → MOTO/arref.ventoinha', '7 → MOTO/trans.pinhao']);
    for (const s of semVolta) expect(ligacoesDe(s.split('→ ')[1]).aulas.length, s).toBeGreaterThan(0);
  });
  it('dentro de um assunto, toda página leva às outras três partes', () => {
    for (const a of ASSUNTOS) for (const r of [...a.pecas, ...a.guias, ...a.testes]) {
      const l = ligacoesDe(r);
      for (const k of ['aulas', 'pecas', 'guias', 'testes'] as const) for (const x of a[k]) if (x !== r) expect(l[k], `${a.id}: ${r} → ${x}`).toContain(x);
    }
  });
  it('sem par, sem link; e todo começo de ficha pega alguma peça', () => {
    for (const r of ['E008', 'E011', 'MAN/tanque_luzes', 'MAN/cavaletes_banco', 'CAT/u54.13', 'CAT', 'CAT/lista', 'MOTO']) expect(Object.values(ligacoesDe(r)).flat(), r).toEqual([]);
    for (const n of [9, 11]) expect(Object.values(ligacoesDe({ aula: n })).flat(), `aula ${n}`).toEqual([]);
    for (const f of ASSUNTOS.flatMap((a) => a.fichas)) if (!f.endsWith('.')) expect(ficha(f), f).toBeDefined();
  });
});
