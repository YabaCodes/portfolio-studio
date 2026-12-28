#!/usr/bin/env node
/**
 * Scaffolds a new client folder under `clients/<slug>/` from a starter demo preset.
 *
 * Usage:
 *   npm run new-client -- jane-doe --preset=cad-blueprint
 *   npm run new-client -- jane-doe --preset=editorial-executive
 *   npm run new-client -- jane-doe --preset=campus-bento
 */
import fs from 'node:fs';
import path from 'node:path';

const PRESET_TO_DEMO = {
  'cad-blueprint': '_demo-engineer',
  'obsidian-systems': '_demo-software',
  'dev-terminal': '_demo-terminal',
  'editorial-executive': '_demo-manager',
  'split-dossier': '_demo-pm',
  'campus-bento': '_demo-student',
  'academic-notebook': '_demo-researcher',
  'medical-clinical': 'tinsae-mekdim',
  'aviation-pilot': '_demo-pilot',
  'aviation-supply': '_demo-supply',
  'aviation-hangar': '_demo-technician',
  'aviation-cabin': '_demo-cabin',
};

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const presetArg = args.find((a) => a.startsWith('--preset='));
const preset = presetArg ? presetArg.split('=')[1] : 'cad-blueprint';

if (!slug) {
  console.error(
    'Usage: npm run new-client -- <client-slug> [--preset=medical-clinical|cad-blueprint|obsidian-systems|dev-terminal|editorial-executive|split-dossier|campus-bento|academic-notebook|aviation-pilot|aviation-supply|aviation-hangar|aviation-cabin]',
  );
  process.exit(1);
}

if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`Invalid slug "${slug}". Use lowercase letters, numbers, and hyphens only (e.g. "maya-lin").`);
  process.exit(1);
}

const sourceDemo = PRESET_TO_DEMO[preset];
if (!sourceDemo) {
  console.error(`Unknown preset "${preset}". Valid presets: ${Object.keys(PRESET_TO_DEMO).join(', ')}`);
  process.exit(1);
}

const root = process.cwd();
const targetDir = path.join(root, 'clients', slug);
const assetsDir = path.join(targetDir, 'assets');

if (fs.existsSync(targetDir)) {
  console.error(`Client folder already exists: ${targetDir}`);
  process.exit(1);
}

fs.mkdirSync(assetsDir, { recursive: true });

const templatePath = path.join(root, 'clients', sourceDemo, 'profile.json');
const data = JSON.parse(fs.readFileSync(templatePath, 'utf-8'));

// Stamp clean placeholder title so you remember to personalize it
const displayName = slug
  .split('-')
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
  .join(' ');
data.profile.name = displayName;
data.profile.monogram = displayName
  .split(' ')
  .map((w) => w[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();
data.seo.title = `${displayName} — Portfolio`;

fs.writeFileSync(path.join(targetDir, 'profile.json'), JSON.stringify(data, null, 2) + '\n', 'utf-8');
fs.writeFileSync(path.join(assetsDir, '.gitkeep'), '', 'utf-8');

console.log(`Created new client: clients/${slug}/ (preset: ${preset})`);
console.log('Next steps:');
console.log(`  1. Edit clients/${slug}/profile.json (and drop optional cv.pdf / avatar.webp in clients/${slug}/assets/)`);
console.log(`  2. Validate: npm run validate -- ${slug}`);
console.log(`  3. Preview:  CLIENT=${slug} npm run dev`);
