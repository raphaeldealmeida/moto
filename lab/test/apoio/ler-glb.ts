// P100: os testes leem qualquer GLB do site por aqui. O arquivo comprimido volta ao formato comum (um bloco só, sem extensão), que os leitores de cada teste já entendem.
// @ts-expect-error o projeto não instala os tipos do Node; o Vitest roda nele
import { readFileSync } from 'node:fs';
import { abrir } from '../../ferramentas/glb.mjs';

export const bytesDoGlb = (arquivo: URL) => abrir(readFileSync(arquivo));
