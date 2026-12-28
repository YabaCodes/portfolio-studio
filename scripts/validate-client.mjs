#!/usr/bin/env node
/**
 * Validates one client's profile.json (or the active CLIENT env var / all demos in showcase mode)
 * and checks soft visual guardrails (tagline word count, metric length, etc.).
 *
 * Usage:
 *   npm run validate -- jane-doe
 *   CLIENT=jane-doe npm run validate
 */
import fs from 'node:fs';
import path from 'node:path';

const VALID_PRESETS = new Set([
  'cad-blueprint',
  'obsidian-systems',
  'dev-terminal',
  'editorial-executive',
  'split-dossier',
  'campus-bento',
  'academic-notebook',
  'medical-clinical',
  'aviation-pilot',
  'aviation-supply',
  'aviation-hangar',
  'aviation-cabin',
]);
const VALID_SECTIONS = new Set([
  'hero',
  'metrics',
  'about',
  'experience',
  'projects',
  'competencies',
  'testimonials',
  'education',
  'publications',
  'contact',
]);

const argSlug = process.argv[2];
const targetSlug = argSlug || process.env.CLIENT || '_demo-engineer';
const slugsToCheck =
  targetSlug === '_showcase'
    ? [
        'tinsae-mekdim',
        '_demo-engineer',
        '_demo-software',
        '_demo-terminal',
        '_demo-manager',
        '_demo-pm',
        '_demo-student',
        '_demo-researcher',
        '_demo-pilot',
        '_demo-supply',
        '_demo-technician',
        '_demo-cabin',
      ]
    : [targetSlug];

let hasErrors = false;

for (const slug of slugsToCheck) {
  const filePath = path.join(process.cwd(), 'clients', slug, 'profile.json');
  if (!fs.existsSync(filePath)) {
    console.error(`[ERROR] Missing profile.json for "${slug}" at ${filePath}`);
    hasErrors = true;
    continue;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error(`[ERROR] Invalid JSON in clients/${slug}/profile.json: ${err.message}`);
    hasErrors = true;
    continue;
  }

  const errors = [];
  const warnings = [];

  if (data.schemaVersion !== '1.0') errors.push('schemaVersion must be "1.0"');
  if (!data.theme || !VALID_PRESETS.has(data.theme.preset)) {
    errors.push(`theme.preset must be one of: ${[...VALID_PRESETS].join(', ')}`);
  }
  if (!Array.isArray(data.theme?.sectionOrder) || data.theme.sectionOrder.length === 0) {
    errors.push('theme.sectionOrder must be a non-empty array');
  } else {
    for (const s of data.theme.sectionOrder) {
      if (!VALID_SECTIONS.has(s)) errors.push(`Unknown section "${s}" in theme.sectionOrder`);
    }
  }
  if (data.theme?.accentColor && !/^#[0-9A-Fa-f]{6}$/.test(data.theme.accentColor)) {
    errors.push('theme.accentColor must be a 6-digit hex code (e.g. #0284C7) or null');
  }

  if (!data.profile?.name) errors.push('profile.name is required');
  if (!data.profile?.role) errors.push('profile.role is required');
  if (!data.profile?.tagline) errors.push('profile.tagline is required');
  if (!data.contact?.email || !data.contact.email.includes('@')) {
    errors.push('contact.email must be a valid email address');
  }

  // Soft visual guardrails
  const taglineWords = (data.profile?.tagline || '').trim().split(/\s+/).filter(Boolean).length;
  if (taglineWords > 14) {
    warnings.push(`profile.tagline has ${taglineWords} words (recommended: 4–10 words for crisp hero typography)`);
  }
  if (Array.isArray(data.metrics) && data.metrics.length > 4) {
    warnings.push(`metrics has ${data.metrics.length} items (recommended: 3 items for clean grid alignment)`);
  }
  for (const m of data.metrics || []) {
    if ((m.value || '').length > 10) {
      warnings.push(`metric value "${m.value}" is long (recommended: <= 8 characters)`);
    }
  }

  if (errors.length > 0) {
    hasErrors = true;
    console.error(`\n[FAIL] clients/${slug}/profile.json`);
    errors.forEach((e) => console.error(`  - ${e}`));
  } else {
    console.log(`[OK] clients/${slug}/profile.json (${data.theme.preset} / ${data.theme.mode || 'light'})`);
  }

  if (warnings.length > 0) {
    warnings.forEach((w) => console.warn(`  [WARN] ${w}`));
  }
}

if (hasErrors) {
  process.exit(1);
}
