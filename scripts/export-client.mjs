#!/usr/bin/env node
/**
 * Exports a clean, standalone copy of a single client's portfolio into `exports/<slug>/`
 * for Engineers or clients who purchase full GitHub repo handoff ownership.
 *
 * Usage:
 *   npm run export-client -- daniel-sato
 */
import fs from 'node:fs';
import path from 'node:path';

const slug = process.argv[2];
if (!slug) {
  console.error('Usage: npm run export-client -- <client-slug>');
  process.exit(1);
}

const root = process.cwd();
const clientDir = path.join(root, 'clients', slug);
if (!fs.existsSync(path.join(clientDir, 'profile.json'))) {
  console.error(`Client not found: clients/${slug}/profile.json`);
  process.exit(1);
}

const outDir = path.join(root, 'exports', slug);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const copyRecursive = (src, dest) => {
  if (!fs.existsSync(src)) return;
  fs.cpSync(src, dest, { recursive: true });
};

// Copy core starter files
for (const file of ['.gitignore', 'package.json', 'tsconfig.json']) {
  copyRecursive(path.join(root, file), path.join(outDir, file));
}
copyRecursive(path.join(root, 'public'), path.join(outDir, 'public'));
copyRecursive(path.join(root, 'src'), path.join(outDir, 'src'));
copyRecursive(path.join(root, 'scripts', 'validate-client.mjs'), path.join(outDir, 'scripts', 'validate-client.mjs'));
copyRecursive(clientDir, path.join(outDir, 'clients', slug));

// Remove demo showcase, preview & storefront order routes from standalone handoff bundle
fs.rmSync(path.join(outDir, 'src', 'pages', 'demo'), { recursive: true, force: true });
fs.rmSync(path.join(outDir, 'src', 'pages', 'order'), { recursive: true, force: true });
fs.rmSync(path.join(outDir, 'src', 'pages', 'preview'), { recursive: true, force: true });

// Bake CLIENT default into astro.config.mjs so client just runs `npm run dev` / `npm run build`
const astroConfig = `import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const clientSlug = process.env.CLIENT || '${slug}';
const clientAssetsDir = path.resolve(\`./clients/\${clientSlug}/assets\`);
const hasClientAssets = fs.existsSync(clientAssetsDir);

export default defineConfig({
  output: 'static',
  publicDir: hasClientAssets ? clientAssetsDir : './public',
  vite: {
    plugins: [tailwindcss()],
  },
});
`;
fs.writeFileSync(path.join(outDir, 'astro.config.mjs'), astroConfig, 'utf-8');

// Patch default client slug in clientLoader.ts so dev/build works cross-platform without env prefix
const loaderPath = path.join(outDir, 'src', 'lib', 'clientLoader.ts');
const loaderSrc = fs.readFileSync(loaderPath, 'utf-8').replace("'_demo-engineer'", `'${slug}'`);
fs.writeFileSync(loaderPath, loaderSrc, 'utf-8');

// Bake default slug into package.json build script (cross-platform)
const pkg = JSON.parse(fs.readFileSync(path.join(outDir, 'package.json'), 'utf-8'));
pkg.name = `${slug}-portfolio`;
pkg.scripts = {
  dev: 'astro dev',
  build: `node scripts/validate-client.mjs ${slug} && astro build`,
  preview: 'astro preview',
  validate: `node scripts/validate-client.mjs ${slug}`,
};
fs.writeFileSync(path.join(outDir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n', 'utf-8');

const clientProfile = JSON.parse(fs.readFileSync(path.join(clientDir, 'profile.json'), 'utf-8'));
const clientReadme = `# ${clientProfile.profile.name} — Personal Portfolio

Built with Astro + Tailwind CSS. All site content lives in a single file: \`clients/${slug}/profile.json\`.

## Quick Edits
1. Edit \`clients/${slug}/profile.json\` (update roles, metrics, projects, or links).
2. Drop any updated CV PDF or photo into \`clients/${slug}/assets/\`.
3. Preview locally:
   \`\`\`bash
   npm install
   npm run dev
   \`\`\`
4. Build for production:
   \`\`\`bash
   npm run build
   \`\`\`
`;
fs.writeFileSync(path.join(outDir, 'README.md'), clientReadme, 'utf-8');

console.log(`Standalone client handoff exported to: exports/${slug}/`);
console.log('You can initialize a fresh git repo inside that folder and transfer it directly to your client.');
