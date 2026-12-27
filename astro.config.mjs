import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://maberdour.github.io',
  base: process.env.PR_PREVIEW === 'true' ? '/learning-futures-brighton-preview' : '/learning-futures-brighton',
});
