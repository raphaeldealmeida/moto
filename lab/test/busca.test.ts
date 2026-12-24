import { describe, expect, it } from 'vitest';
import { combina, relevancia } from '../src/busca';

describe('busca de peças em linguagem comum', () => {
  const pastilha = 'Pastilha do lado dos pistões (externa) Freio dianteiro com ABS JR131827';
  it('aceita frase, plural e falta de acento', () => {
    for (const q of ['pastilha do freio', 'pastilhas freio dianteiro', 'pistoes', 'jr131827']) expect(combina(pastilha, q), q).toBe(true);
    expect(combina(pastilha, 'pastilha traseira')).toBe(false);
  });
  it('põe o nome igual antes', () => {
    expect(['Mangueira do radiador', 'Radiador', 'Radiador, suporte'].sort((a, b) => relevancia(a, 'radiador') - relevancia(b, 'radiador'))[0]).toBe('Radiador');
    expect(['Mola das pastilhas', 'Pastilha externa'].sort((a, b) => relevancia(a, 'pastilha do freio') - relevancia(b, 'pastilha do freio'))[0]).toBe('Pastilha externa');
  });
});
