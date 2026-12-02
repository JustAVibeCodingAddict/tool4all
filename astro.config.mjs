// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://tool4all.pedrolguedes16.workers.dev',
  base: '/',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Workers precisam de formato ES para carregar as ferramentas sob demanda (import dinâmico).
  // assetsInlineLimit 0: nenhum script embutido no HTML, para a CSP (public/_headers) aceitar só arquivos do site.
  vite: { worker: { format: 'es' }, build: { assetsInlineLimit: 0 } },
});
