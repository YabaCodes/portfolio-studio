import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const clientSlug = process.env.CLIENT || '_demo-engineer';
const clientAssetsDir = path.resolve(`./clients/${clientSlug}/assets`);
const hasClientAssets = clientSlug !== '_showcase' && fs.existsSync(clientAssetsDir);

export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  publicDir: hasClientAssets ? clientAssetsDir : './public',
  vite: {
    plugins: [tailwindcss()],
  },
});
