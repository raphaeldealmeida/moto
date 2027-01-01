import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

const RAIZ = resolve(import.meta.dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

/** Só no servidor local: os mesmos endereços do Pages. Peças e Manutenção vêm deste projeto; o resto, das pastas do repositório. */
const siteInteiro = {
  name: 'site-inteiro',
  configureServer(servidor) {
    servidor.middlewares.use((req, res, seguir) => {
      const caminho = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
      const modulo = /^\/moto\/(pecas|manutencao)\/$/.exec(caminho);
      if (modulo) { req.url = `/moto/lab/${modulo[1]}/index.html`; return seguir(); }
      if (!caminho.startsWith('/moto/') || caminho.startsWith('/moto/lab/')) return seguir();
      const arquivo = join(RAIZ, caminho.slice('/moto/'.length), caminho.endsWith('/') ? 'index.html' : '');
      if (!arquivo.startsWith(RAIZ) || !existsSync(arquivo) || !statSync(arquivo).isFile()) return seguir();
      res.setHeader('content-type', TIPOS[extname(arquivo)] ?? 'application/octet-stream');
      createReadStream(arquivo).pipe(res);
    });
  },
};

// A base de dados fica fora do pacote (../dados); o servidor de desenvolvimento precisa poder lê-la.
// Três páginas, um programa. O build sai em dist/ e .github/montar-site.sh leva pecas/ e manutencao/ para a raiz do site;
// imagens, GLB e scripts dos três módulos ficam em /moto/lab/ (a base).
export default defineConfig({
  base: '/moto/lab/',
  plugins: [siteInteiro],
  server: { fs: { allow: ['..'] }, port: 5173 },
  build: { rollupOptions: { input: ['index.html', 'pecas/index.html', 'manutencao/index.html'].map((p) => resolve(import.meta.dirname, p)) } },
  // 60 s por teste: a máquina do GitHub às vezes é dez vezes mais lenta, e os 5 s de fábrica barravam a publicação sem haver defeito.
  test: { include: ['test/**/*.test.ts'], testTimeout: 60000 },
});
