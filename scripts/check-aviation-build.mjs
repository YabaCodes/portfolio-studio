#!/usr/bin/env node
/**
 * Asserts on a built aviation sample page (dist/index.html).
 *
 * Usage:
 *   CLIENT=_demo-pilot npm run build && npm run check:aviation
 *   CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply
 *
 * The argument names the sample that was built (default: _demo-pilot) and
 * picks the expectations for it: text the page must have, text it must not
 * have, and how many times a marker must appear in the page's markup.
 */
import fs from 'node:fs';
import path from 'node:path';

const EXPECTATIONS = {
  '_demo-pilot': {
    must: [
      'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
      'Liya Bekele', 'Boarding pass', 'Cadet, 2016', 'First Officer, 2021',
      'WPT 01', 'WPT 03', 'Route flown', 'Cleared to contact', 'liya@example.com',
      'data-aviation-scene="pilot"', 'data-stage', 'At gate', 'Calm hands, clear calls, on time.',
      'data-el="arrive" aria-hidden="true"',
    ],
    mustNot: ['Ten years in the air', 'JETFO', 'TURBO', 'LEG 01', 'TASK 01', 'DUTY 01', 'Parts order', 'Task card', 'Crew ID', '<form', 'undefined', 'NaN'],
  },
  '_demo-supply': {
    must: [
      'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
      'Hana Tesfaye', 'Parts order', 'Logistics Trainee, 2017', 'Supply Chain Specialist, 2022',
      'LEG 01', 'LEG 03', 'Routing', 'Notify party', 'hana@example.com',
      'data-aviation-scene="supply"', 'data-stage', 'data-globe', 'data-home="ADDIS ABABA"',
      'Part required', 'Keeping aircraft parts moving.', 'data-el="arrive" aria-hidden="true"',
    ],
    mustNot: ['WPT 01', 'TASK 01', 'DUTY 01', 'Boarding pass', 'Task card', 'Crew ID', '<form', 'undefined', 'NaN'],
    // The hangar is shared with the technician's scene: here it keeps its five lamps.
    count: { '<g data-lamp': 5 },
  },
  '_demo-technician': {
    must: [
      'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
      'Dawit Alemu', 'Task card', 'Apprentice Technician, 2016', 'Licensed Aircraft Engineer, 2021',
      'TASK 01', 'TASK 03', 'Work orders', 'Duty contact', 'dawit@example.com',
      'data-aviation-scene="hangar"', 'data-stage', 'data-stamp', 'data-panel="3"', 'Released to service',
      'Every aircraft leaves airworthy.', 'data-el="arrive" aria-hidden="true"',
      // The release stamp is signed with the person's name.
      'Signed · Dawit Alemu',
    ],
    mustNot: ['WPT 01', 'LEG 01', 'DUTY 01', 'Boarding pass', 'Parts order', 'Crew ID', '<form', 'undefined', 'NaN'],
    count: { '<g data-lamp': 12, 'data-panel="': 4 },
  },
  '_demo-cabin': {
    must: [
      'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
      'Selam Girma', 'Crew ID', 'Cabin Crew, 2017', 'Senior Cabin Crew, 2022',
      'DUTY 01', 'DUTY 03', 'Duty roster', 'Call bell', 'selam@example.com',
      'data-aviation-scene="cabin"', 'data-stage', 'data-row="16"', 'DISARMED', 'Pre-flight',
      'Calm cabins, happy passengers.', 'data-el="arrive" aria-hidden="true"',
      // The door's moving parts, and the wall cut so each window is a real opening.
      'data-el="lever"', 'data-el="arm"', 'fill-rule="evenodd"',
    ],
    mustNot: ['WPT 01', 'LEG 01', 'TASK 01', 'Boarding pass', 'Parts order', 'Task card', '<form', 'undefined', 'NaN'],
    // One seat row per window, each with every part the scene moves, and each shade clipped to its window.
    count: {
      'data-row="': 17,
      'data-el="shade"': 17,
      'data-el="bin"': 17,
      'data-el="strip"': 17,
      'data-el="belt"': 17,
      'data-el="passenger"': 17,
      'clip-path="url(#av-cabin-window-': 17,
    },
  },
};

const slug = process.argv[2] || '_demo-pilot';
const expected = EXPECTATIONS[slug];
if (!expected) {
  console.error(`[ERROR] No expectations for "${slug}". Known samples: ${Object.keys(EXPECTATIONS).join(', ')}.`);
  process.exit(1);
}

const file = path.join(process.cwd(), 'dist', 'index.html');
if (!fs.existsSync(file)) {
  console.error(`[ERROR] ${file} not found. Run "CLIENT=${slug} npm run build" first.`);
  process.exit(1);
}

const html = fs.readFileSync(file, 'utf-8');
// Bundled code and styles are not page content, so they cannot trip the forbidden list.
const content = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '');

const missing = expected.must.filter((text) => !html.includes(text));
const forbidden = expected.mustNot.filter((text) => content.includes(text));

const miscounted = Object.entries(expected.count ?? {})
  .map(([text, wanted]) => ({ text, wanted, found: content.split(text).length - 1 }))
  .filter(({ wanted, found }) => wanted !== found);

missing.forEach((text) => console.error(`[MISSING] ${text}`));
forbidden.forEach((text) => console.error(`[FORBIDDEN] ${text}`));
miscounted.forEach(({ text, wanted, found }) => console.error(`[COUNT] ${text}: expected ${wanted}, found ${found}`));

if (missing.length > 0 || forbidden.length > 0 || miscounted.length > 0) process.exit(1);
console.log('aviation build OK');
