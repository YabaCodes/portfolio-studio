#!/usr/bin/env node
/**
 * Asserts on the built aviation sample page (dist/index.html).
 *
 * Usage:
 *   CLIENT=_demo-pilot npm run build && npm run check:aviation
 */
import fs from 'node:fs';
import path from 'node:path';

const file = path.join(process.cwd(), 'dist', 'index.html');
if (!fs.existsSync(file)) {
  console.error(`[ERROR] ${file} not found. Run "CLIENT=_demo-pilot npm run build" first.`);
  process.exit(1);
}

const html = fs.readFileSync(file, 'utf-8');
// Bundled code and styles are not page content, so they cannot trip the forbidden list.
const content = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');

const must = [
  'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
  'Liya Bekele', 'Boarding pass', 'Cadet, 2016', 'First Officer, 2021',
  'WPT 01', 'WPT 03', 'Route flown', 'Cleared to contact', 'liya@example.com',
  'data-aviation-scene="pilot"', 'data-stage', 'At gate', 'Calm hands, clear calls, on time.',
];
const mustNot = ['Ten years in the air', 'JETFO', 'TURBO', '<form', 'undefined', 'NaN'];

const missing = must.filter((text) => !html.includes(text));
const forbidden = mustNot.filter((text) => content.includes(text));

missing.forEach((text) => console.error(`[MISSING] ${text}`));
forbidden.forEach((text) => console.error(`[FORBIDDEN] ${text}`));

if (missing.length > 0 || forbidden.length > 0) process.exit(1);
console.log('aviation build OK');
