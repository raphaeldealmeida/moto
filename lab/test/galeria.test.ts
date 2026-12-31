// Nome e descrição das imagens de referência no visualizador (o resto se confere no navegador: tests/galeria.mjs).
import { describe, expect, it } from 'vitest';
import { nomeEDescricao } from '../src/ui/galeria';

describe('galeria: nome e descrição', () => {
  it('texto alternativo e legenda diferentes: um é o nome, a outra a descrição, com os links dela', () => {
    expect(nomeEDescricao('Bomba', 'Prancha 14, origem', 'Prancha 14, <a href="x">origem</a>')).toEqual({ nome: 'Bomba', descricao: 'Prancha 14, <a href="x">origem</a>' });
  });
  it('iguais: o que vem antes dos dois-pontos é o nome', () => {
    expect(nomeEDescricao('Prancha 3: termostato e sensor', 'Prancha 3: termostato e sensor')).toEqual({ nome: 'Prancha 3', descricao: 'Termostato e sensor' });
    expect(nomeEDescricao('Prancha 3', 'Prancha 3: termostato')).toEqual({ nome: 'Prancha 3', descricao: 'Termostato' });
  });
  it('sem dois-pontos, só o nome; sem nada, um nome genérico; sinais de HTML não viram código', () => {
    expect(nomeEDescricao('Bomba aberta', 'Bomba aberta')).toEqual({ nome: 'Bomba aberta', descricao: '' });
    expect(nomeEDescricao('', '').nome).toBe('Imagem de referência');
    expect(nomeEDescricao('', 'Filtro: <b>41</b>').descricao).toBe('&lt;b&gt;41&lt;/b&gt;');
  });
});
