import { defineConfig } from 'vitest/config';

// A base de dados fica fora do pacote (../dados); o servidor de desenvolvimento precisa poder lê-la.
// No Pages, o laboratório é servido em /moto/lab/ (o workflow passa --base).
export default defineConfig({
  server: { fs: { allow: ['..'] }, port: 5173 },
  test: { include: ['test/**/*.test.ts'] },
});
