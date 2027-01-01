// @ts-check
import { defineConfig } from 'astro/config';

import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import rehypeTabelaResponsiva from './src/plugins/rehype-tabela-responsiva.mjs';
import rehypeCtaMeio from './src/plugins/rehype-cta-meio.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { MEMBROS, AVATARES_CTA, MIN_POSTS_INDEXAR_CATEGORIA } from './src/config/membros.mjs';

const pastaPosts = new URL('./src/content/blog/', import.meta.url);
const postsPorCategoria = {};
for (const arquivo of readdirSync(pastaPosts).filter((a) => /\.mdx?$/.test(a))) {
  const categoria = readFileSync(new URL(arquivo, pastaPosts), 'utf-8').match(/^category:\s*["']?([\w-]+)/m)?.[1];
  if (categoria) postsPorCategoria[categoria] = (postsPorCategoria[categoria] || 0) + 1;
}

const indexavel = (pagina) => {
  const categoria = pagina.match(/\/categoria\/([^/]+)\/$/)?.[1];
  return !categoria || (postsPorCategoria[categoria] || 0) >= MIN_POSTS_INDEXAR_CATEGORIA;
};

// https://astro.build/config
export default defineConfig({
  site: 'https://blog.firststeplab.com.br',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: indexavel })],
  compressHTML: true,
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeTabelaResponsiva, [rehypeCtaMeio, { membros: MEMBROS, avatares: AVATARES_CTA }]],
    }),
  },
  vite: {
    build: {
      cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'],
    },
  },
});
