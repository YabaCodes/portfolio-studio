# Aviation Foundation and Pilot Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the shared aviation theme foundation and the first preset, `aviation-pilot`, whose scroll-driven take-off scene matches the approved prototype and whose career log fills itself from `profile.json`.

**Architecture:** One family renderer (`AviationFamily.astro`) picks a scene and a heading set from the preset, then renders a shared career log. All data shaping lives in small pure TypeScript modules that are unit tested; the scene's per-frame numbers come from one pure function so the motion is testable without a browser. The scene is static by default and only pins and animates once its client script adds `is-live`, which gives the reduced-motion, no-JavaScript and print fallbacks for free.

**Tech Stack:** Astro 5, Tailwind 4, TypeScript, Zod (all existing). Vitest added as a dev dependency for unit tests. No new runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-27-aviation-family-design.md`

**Prototype to match:** `docs/superpowers/prototypes/aviation-pilot-liftoff.html` (open it in a browser; it is the visual and timing reference for the scene and the log).

**Scope:** This plan covers build-order step 1 of the spec only. `aviation-cargo`, `aviation-hangar` and `aviation-cabin` each get their own plan after their prototype is approved; do not register those presets here.

## Global Constraints

- No new runtime dependencies. Dev dependencies allowed: `vitest` only.
- Existing client profiles must validate and build unchanged.
- Motion uses `transform` and `opacity` only, driven by scroll position. No animation library.
- No raster images in the scene.
- Every word on the page comes from `profile.json`, except scenery: phase labels, the `GS` and `ALT` readouts, and generated waypoint codes.
- No contact form, no light/dark toggle; `theme.mode` is ignored for aviation presets.
- Default accent `#FFB23E`; `theme.accentColor` replaces it when set.
- Pinned scene length: track height `520vh`. Phase thresholds: At gate `< 0.10`, Take-off roll `< 0.44`, Rotate `< 0.54`, Climb `< 0.88`, Cruise from `0.88`.
- The scene sits below the demo top bar: use `var(--studio-demo-offset, 0px)` for `top` and subtract it from the stage height.
- Dials show a number and tick marks, with no proportional fill.
- Sample profiles are clearly fictional and labelled as samples.
- Commit after every task. Work on branch `feat/aviation-family`; do not push to `main`.

## Review Focus

1. A profile with zero or one `experience` entry: the identity card shows no From/To row instead of a blank or duplicated one. (Task 2)
2. An experience `period` with no four-digit year (for example `"Present"`): the role is shown without a year, never `undefined` or `NaN`. (Task 2)
3. Fewer than two `metrics`, or none: the card shows only the fields it has, and the dial block is omitted with no empty frame. (Tasks 2 and 3)
4. `theme.sectionOrder` naming sections this theme does not render (`about`, `testimonials`, `publications`): they are skipped silently and the build succeeds. (Task 3)
5. A long name or role (60 characters) at 360px width: text wraps inside the card and the page does not scroll sideways. (Task 7)

---

## File Structure

| File | Responsibility |
|---|---|
| `src/packs/aviation/lib/sceneMath.ts` | `clamp01`, `mapRange`, `smoothstep`, `phaseAt`, `pilotFrame` |
| `src/packs/aviation/lib/identityCard.ts` | Build identity card fields from a profile |
| `src/packs/aviation/lib/careerLog.ts` | Waypoints, dial split, section filtering |
| `src/packs/aviation/lib/headings.ts` | Heading set per aviation preset |
| `src/packs/aviation/IdentityCard.astro` | The boarding pass card markup |
| `src/packs/aviation/Dial.astro` | One instrument dial |
| `src/packs/aviation/CareerLog.astro` | The shared log below any scene |
| `src/packs/aviation/scenes/pilot/PilotScene.astro` | Pilot scene markup, styles, client script |
| `src/packs/aviation/scenes/pilot/Aircraft.astro` | The aircraft SVG (swappable part) |
| `src/themes/AviationFamily.astro` | Family renderer |
| `clients/_demo-pilot/profile.json` | Fictional pilot sample |
| `tests/aviation/*.test.ts` | Unit tests |
| `scripts/check-aviation-build.mjs` | Asserts on the built HTML |

---

### Task 1: Test tooling and scene maths

**Files:**
- Modify: `package.json` (add dev dependency `vitest`, script `"test": "vitest run"`)
- Create: `src/packs/aviation/lib/sceneMath.ts`
- Test: `tests/aviation/sceneMath.test.ts`

**Interfaces:**
- Produces:
  - `clamp01(v: number): number`
  - `mapRange(p: number, a: number, b: number): number` (0 at `a`, 1 at `b`, clamped)
  - `smoothstep(t: number): number` (`t*t*(3-2*t)`)
  - `type Phase = 'At gate' | 'Take-off roll' | 'Rotate' | 'Climb' | 'Cruise'`
  - `phaseAt(p: number): Phase`
  - `interface PilotFrame { passOut: number; hintOpacity: number; hudOpacity: number; lightsX: number; dashesX: number; groundY: number; groundVisible: boolean; dawn: number; day: number; stars: number; farCloud: { opacity: number; x: number; y: number }; nearCloud: { opacity: number; x: number; y: number }; whiteout: number; deckVisible: boolean; deckX: number; deckY: number; plane: { x: number; y: number; pitch: number; scale: number }; gear: number; silhouette: number; groundSpeed: number; altitude: number; phase: Phase; arrive: number }`
  - `pilotFrame(p: number, stageHeight: number, wide: boolean): PilotFrame`

- [ ] **Step 1: Install vitest and add the script**

Run: `npm install --save-dev vitest`

- [ ] **Step 2: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { clamp01, mapRange, phaseAt, pilotFrame, smoothstep } from '../../src/packs/aviation/lib/sceneMath';

describe('helpers', () => {
  it('clamps and maps', () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(mapRange(0.5, 0, 1)).toBe(0.5);
    expect(mapRange(0.05, 0.1, 0.5)).toBe(0);
    expect(smoothstep(0.5)).toBe(0.5);
  });
});

describe('phaseAt', () => {
  it('uses the spec thresholds', () => {
    expect(phaseAt(0)).toBe('At gate');
    expect(phaseAt(0.1)).toBe('Take-off roll');
    expect(phaseAt(0.44)).toBe('Rotate');
    expect(phaseAt(0.54)).toBe('Climb');
    expect(phaseAt(0.88)).toBe('Cruise');
  });
});

describe('pilotFrame', () => {
  it('rests at the gate', () => {
    const f = pilotFrame(0, 800, false);
    expect(f.passOut).toBe(0);
    expect(f.groundSpeed).toBe(0);
    expect(f.altitude).toBe(0);
    expect(f.plane.pitch).toBeCloseTo(0);
    expect(f.silhouette).toBe(1);
    expect(f.groundVisible).toBe(true);
    expect(f.deckVisible).toBe(false);
  });
  it('is nose-up and climbing mid-climb', () => {
    const f = pilotFrame(0.62, 800, false);
    expect(f.plane.pitch).toBeCloseTo(-11);
    expect(f.altitude).toBeGreaterThan(0);
    expect(f.gear).toBeLessThan(0.2);
  });
  it('peaks the whiteout at 0.71', () => {
    expect(pilotFrame(0.71, 800, false).whiteout).toBeCloseTo(1);
    expect(pilotFrame(0.6, 800, false).whiteout).toBe(0);
  });
  it('levels off in cruise', () => {
    const f = pilotFrame(1, 800, false);
    expect(f.plane.pitch).toBeCloseTo(0);
    expect(f.altitude).toBe(35000);
    expect(f.groundSpeed).toBe(450);
    expect(f.deckVisible).toBe(true);
    expect(f.arrive).toBe(1);
  });
  it('shifts the aircraft right in cruise only on wide stages', () => {
    expect(pilotFrame(1, 800, true).plane.x).toBeGreaterThan(pilotFrame(1, 800, false).plane.x);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL, module `sceneMath` not found.

- [ ] **Step 4: Implement `sceneMath.ts`**

Port the body of `render(p)` from the prototype's `<script>` into `pilotFrame`, returning numbers instead of writing styles. Keep every constant from the prototype unchanged (roll `0.10–0.52`, rotate `0.44–0.54`, climb `0.50–0.70`, level `0.76–0.92`, whiteout centre `0.71` half-width `0.065`, pitch `-11`, cruise scale `0.62`, wide cruise shift `14`, ground speed `155` at lift-off rising to `450`, altitude `35000`). `plane.x` is a percentage of the aircraft's own width, `plane.y` is pixels.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json src/packs/aviation/lib/sceneMath.ts tests/aviation/sceneMath.test.ts
git commit -m "add aviation scene maths with tests"
```

---

### Task 2: Identity card data

**Files:**
- Create: `src/packs/aviation/lib/identityCard.ts`
- Test: `tests/aviation/identityCard.test.ts`

**Interfaces:**
- Consumes: `PortfolioProfile` from `src/schema/profile.schema.ts`
- Produces:
  - `interface CardField { label: string; value: string }`
  - `interface IdentityCardData { name: string; role: string; corner: string; journey: { from: string; to: string } | null; extras: CardField[] }`
  - `startYear(period: string): string | null` (first four-digit year in the string)
  - `buildIdentityCard(profile: PortfolioProfile): IdentityCardData`

Rules: `experience` is stored newest first. `journey.from` is the oldest entry as `"<role>, <year>"`, `journey.to` the newest; drop `", <year>"` when `startYear` is null. `journey` is `null` when there are fewer than two entries. `extras` are the first two `metrics` as `{ label: metric.label, value: metric.value }`. `corner` is `profile.location`.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { buildIdentityCard, startYear } from '../../src/packs/aviation/lib/identityCard';

const base = {
  profile: { name: 'Liya Bekele', role: 'First Officer, Boeing 737', location: 'Addis Ababa, Ethiopia' },
  metrics: [
    { value: '4,200 h', label: 'Total time', sublabel: '' },
    { value: '2', label: 'Type ratings', sublabel: '' },
    { value: '38', label: 'Destinations', sublabel: '' },
  ],
  experience: [
    { role: 'First Officer', period: '2021 – Present' },
    { role: 'First Officer, Dash 8', period: '2018 – 2021' },
    { role: 'Cadet', period: '2016 – 2018' },
  ],
} as any;

describe('startYear', () => {
  it('finds the first year', () => expect(startYear('2018 – 2021')).toBe('2018'));
  it('returns null without a year', () => expect(startYear('Present')).toBeNull());
});

describe('buildIdentityCard', () => {
  it('maps name, role, corner and two extras', () => {
    const c = buildIdentityCard(base);
    expect(c.name).toBe('Liya Bekele');
    expect(c.role).toBe('First Officer, Boeing 737');
    expect(c.corner).toBe('Addis Ababa, Ethiopia');
    expect(c.extras).toEqual([
      { label: 'Total time', value: '4,200 h' },
      { label: 'Type ratings', value: '2' },
    ]);
  });
  it('builds the journey from oldest to newest', () => {
    expect(buildIdentityCard(base).journey).toEqual({ from: 'Cadet, 2016', to: 'First Officer, 2021' });
  });
  it('omits the journey with fewer than two roles', () => {
    expect(buildIdentityCard({ ...base, experience: base.experience.slice(0, 1) }).journey).toBeNull();
    expect(buildIdentityCard({ ...base, experience: [] }).journey).toBeNull();
  });
  it('drops the year when the period has none', () => {
    const c = buildIdentityCard({ ...base, experience: [{ role: 'Captain', period: 'Present' }, { role: 'Cadet', period: 'Earlier' }] });
    expect(c.journey).toEqual({ from: 'Cadet', to: 'Captain' });
  });
  it('returns only the metrics it has', () => {
    expect(buildIdentityCard({ ...base, metrics: [base.metrics[0]] }).extras).toHaveLength(1);
    expect(buildIdentityCard({ ...base, metrics: [] }).extras).toEqual([]);
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL (module not found).
- [ ] **Step 3: Implement `identityCard.ts`** to the interface and rules above.
- [ ] **Step 4: Run to verify pass** — `npm test`, expected PASS.
- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation/lib/identityCard.ts tests/aviation/identityCard.test.ts
git commit -m "add aviation identity card data builder"
```

---

### Task 3: Career log data and headings

**Files:**
- Create: `src/packs/aviation/lib/careerLog.ts`, `src/packs/aviation/lib/headings.ts`
- Test: `tests/aviation/careerLog.test.ts`

**Interfaces:**
- Produces (`careerLog.ts`):
  - `type LogBlock = 'metrics' | 'experience' | 'projects' | 'competencies' | 'education' | 'contact'`
  - `buildWaypoints<T>(experience: T[]): { code: string; entry: T }[]` (same order as input, newest first; oldest gets `WPT 01`, codes zero-padded to two digits)
  - `splitMetrics<T>(metrics: T[]): { dials: T[]; rest: T[] }` (first four are dials)
  - `logBlocks(sectionOrder: string[], profile: PortfolioProfile): LogBlock[]` (keeps `sectionOrder` order; drops names that are not a `LogBlock`; drops `hero`; drops a block whose data is empty; `competencies` and `education` are separate blocks)
- Produces (`headings.ts`):
  - `type AviationPreset = 'aviation-pilot'`
  - `interface AviationHeadings { eyebrow: Record<LogBlock, string>; title: Record<LogBlock, string>; cardTitle: string; cardFrom: string; cardTo: string }`
  - `getHeadings(preset: AviationPreset): AviationHeadings`

Pilot heading values (exact copy):

| Block | eyebrow | title |
|---|---|---|
| metrics | Flight log | The numbers that matter first |
| experience | Route flown | Experience, one waypoint at a time |
| projects | Flight plan | Selected work |
| competencies | Papers on board | Skills and ratings |
| education | Training record | Education and training |
| contact | Cleared to contact | Get in touch |

`cardTitle: 'Boarding pass'`, `cardFrom: 'From'`, `cardTo: 'To'`.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { buildWaypoints, logBlocks, splitMetrics } from '../../src/packs/aviation/lib/careerLog';
import { getHeadings } from '../../src/packs/aviation/lib/headings';

describe('buildWaypoints', () => {
  it('numbers from the oldest role', () => {
    const w = buildWaypoints(['new', 'mid', 'old']);
    expect(w.map((x) => x.code)).toEqual(['WPT 03', 'WPT 02', 'WPT 01']);
    expect(w[0].entry).toBe('new');
  });
  it('handles none', () => expect(buildWaypoints([])).toEqual([]));
});

describe('splitMetrics', () => {
  it('puts the first four on dials', () => {
    const s = splitMetrics([1, 2, 3, 4, 5, 6]);
    expect(s.dials).toEqual([1, 2, 3, 4]);
    expect(s.rest).toEqual([5, 6]);
  });
  it('handles none', () => expect(splitMetrics([])).toEqual({ dials: [], rest: [] }));
});

describe('logBlocks', () => {
  const profile = {
    metrics: [{}], experience: [{}], projects: [], competencies: [{}], education: [{}],
    contact: { email: 'a@example.com', links: [] },
  } as any;
  it('follows sectionOrder and skips unknown, hero and empty blocks', () => {
    expect(logBlocks(['hero', 'about', 'experience', 'testimonials', 'projects', 'metrics', 'publications', 'contact'], profile))
      .toEqual(['experience', 'metrics', 'contact']);
  });
  it('omits metrics when there are none', () => {
    expect(logBlocks(['metrics', 'contact'], { ...profile, metrics: [] })).toEqual(['contact']);
  });
});

describe('getHeadings', () => {
  it('returns pilot wording', () => {
    const h = getHeadings('aviation-pilot');
    expect(h.eyebrow.experience).toBe('Route flown');
    expect(h.title.contact).toBe('Get in touch');
    expect(h.cardTitle).toBe('Boarding pass');
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL.
- [ ] **Step 3: Implement both modules** to the interfaces and the table above.
- [ ] **Step 4: Run to verify pass** — `npm test`, expected PASS.
- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation/lib/careerLog.ts src/packs/aviation/lib/headings.ts tests/aviation/careerLog.test.ts
git commit -m "add aviation career log data and pilot headings"
```

---

### Task 4: Register the preset and add the sample pilot

**Files:**
- Modify: `src/schema/profile.schema.ts` (add `'aviation-pilot'` to `ThemePresetSchema`)
- Modify: `scripts/validate-client.mjs` (add to `VALID_PRESETS`; add `'_demo-pilot'` to the `_showcase` slug list)
- Modify: `scripts/new-client.mjs` (map `'aviation-pilot': '_demo-pilot'`; add to the usage string)
- Modify: `src/components/BaseLayout.astro` (add `'aviation-pilot'` to the `fontPreset` union and to `FONT_URLS` with `https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&family=IBM+Plex+Mono:wght@400;500&display=swap`)
- Modify: `package.json` (script `"dev:pilot": "CLIENT=_demo-pilot astro dev"`)
- Create: `clients/_demo-pilot/profile.json`
- Create: `src/themes/AviationFamily.astro` (placeholder that renders the profile name in an element with `data-aviation-root`)
- Modify: `src/themes/ThemeRenderer.astro` (render `AviationFamily` when `preset.startsWith('aviation-')`)

**Interfaces:**
- Produces: preset string `'aviation-pilot'`; `AviationFamily.astro` with `Props { data: PortfolioProfile }`; sample client slug `_demo-pilot`.

Sample profile content: fictional First Officer "Liya Bekele" as in the prototype (name, role `First Officer, Boeing 737`, three experience entries newest first with roles exactly `First Officer`, `First Officer`, `Cadet` and periods `2021 – Present`, `2018 – 2021`, `2016 – 2018` (aircraft types go in each entry's `summary`), four metrics `4,200 h` Total time, `3,100 h` On the 737, `2,450` Sectors flown, `2` Type ratings). `theme.preset: "aviation-pilot"`, `theme.accentColor: null`, `theme.sectionOrder: ["hero","metrics","experience","competencies","education","contact"]`. Employers are invented names; `seo.title` ends with `(sample profile)`; `contact.email` is `liya@example.com`; link URLs use `https://example.com`.

- [ ] **Step 1: Run validate to see the preset rejected**

Create `clients/_demo-pilot/profile.json` first, then run: `npm run validate -- _demo-pilot`
Expected: FAIL with `theme.preset must be one of`.

- [ ] **Step 2: Make the registrations listed above**
- [ ] **Step 3: Verify**

Run: `npm run validate -- _demo-pilot && CLIENT=_demo-pilot npm run build && npm run validate -- _showcase`
Expected: `[OK] clients/_demo-pilot/profile.json (aviation-pilot / light)`, build completes, all showcase clients `[OK]`.

- [ ] **Step 4: Commit**

```bash
git add src/schema/profile.schema.ts scripts/validate-client.mjs scripts/new-client.mjs src/components/BaseLayout.astro package.json clients/_demo-pilot src/themes/AviationFamily.astro src/themes/ThemeRenderer.astro
git commit -m "register aviation-pilot preset with sample client"
```

---

### Task 5: Career log, dials and identity card components

**Files:**
- Create: `src/packs/aviation/IdentityCard.astro`, `src/packs/aviation/Dial.astro`, `src/packs/aviation/CareerLog.astro`
- Modify: `src/themes/AviationFamily.astro`
- Create: `scripts/check-aviation-build.mjs`
- Modify: `package.json` (script `"check:aviation": "node scripts/check-aviation-build.mjs"`)

**Interfaces:**
- Consumes: `buildIdentityCard`, `buildWaypoints`, `splitMetrics`, `logBlocks`, `getHeadings`.
- Produces:
  - `IdentityCard.astro` `Props { card: IdentityCardData; headings: AviationHeadings; sampleLabel?: string }`, root element `[data-aviation-card]`
  - `Dial.astro` `Props { value: string; label: string; tone: 'sky' | 'accent' }`
  - `CareerLog.astro` `Props { data: PortfolioProfile; headings: AviationHeadings }`, root element `[data-aviation-log]`, one `<section data-log-block="<LogBlock>">` per block
  - `AviationFamily.astro` root `[data-aviation-root]` with inline style `--theme-accent: <accentColor or #FFB23E>`; renders a slot position for the scene (Task 6), then `CareerLog`. Until Task 6, it renders `IdentityCard` directly above the log.
  - A print-only header `[data-aviation-print-header]` containing name, role, location and email.

Design tokens (scoped under `[data-aviation-root]`): `--night:#070b1a; --sky:#2c6fe6; --navy:#16224d; --paper:#f4f6fb; --ink:#0d1530; --muted:#5a6482;` accent from `--theme-accent`. Display type `Archivo` at `font-stretch: 118%` weight 800; labels `IBM Plex Mono` 12px uppercase with `0.12em` tracking. Match the prototype's log layout: dials in a four-column grid that drops to two columns below 620px, experience as a dashed vertical route with diamond markers, competencies as outlined pills, contact as a navy panel. Contact lists `contact.links`, `contact.email` and `contact.note`; do not render `ContactForm`.

Dial: a circle outline with 24 tick marks, the value centred, the label beneath. No arc proportional to anything.

- [ ] **Step 1: Write the failing build check**

`scripts/check-aviation-build.mjs` reads `dist/index.html` and exits non-zero unless all hold:

```js
const must = [
  'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
  'Liya Bekele', 'Boarding pass', 'Cadet, 2016', 'First Officer, 2021',
  'WPT 01', 'WPT 03', 'Route flown', 'Cleared to contact', 'liya@example.com',
];
const mustNot = ['Ten years in the air', 'JETFO', 'TURBO', '<form', 'undefined', 'NaN'];
```

Check `must` against the whole file. Check `mustNot` against the file with every `<script>…</script>` and `<style>…</style>` block removed, so bundled code cannot trip it. Print each missing or forbidden string, then `process.exit(1)` if any; otherwise print `aviation build OK`.

- [ ] **Step 2: Run to verify failure**

Run: `CLIENT=_demo-pilot npm run build && npm run check:aviation`
Expected: FAIL listing the missing markers.

- [ ] **Step 3: Build the three components and wire `AviationFamily.astro`**
- [ ] **Step 4: Run to verify pass**

Run: `CLIENT=_demo-pilot npm run build && npm run check:aviation && npm test`
Expected: check prints `aviation build OK`; tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation src/themes/AviationFamily.astro scripts/check-aviation-build.mjs package.json
git commit -m "add aviation identity card and shared career log"
```

---

### Task 6: Pilot scene

**Files:**
- Create: `src/packs/aviation/scenes/pilot/Aircraft.astro`, `src/packs/aviation/scenes/pilot/PilotScene.astro`
- Modify: `src/themes/AviationFamily.astro` (render `PilotScene` for `aviation-pilot`, passing the card)
- Modify: `scripts/check-aviation-build.mjs`

**Interfaces:**
- Consumes: `pilotFrame`, `IdentityCard.astro`, `buildIdentityCard`, `profile.tagline`, first item of `profile.summary`.
- Produces: `PilotScene.astro` `Props { card: IdentityCardData; headings: AviationHeadings; headline: string; line: string }`, root `<section data-aviation-scene="pilot">` containing a `[data-stage]`.

Behaviour:
- Markup, layers, colours and the aircraft SVG come from the prototype. `Aircraft.astro` holds only the SVG, so richer artwork can replace it later. The tail stripe and the readout numbers use `var(--theme-accent)`.
- **Static by default:** without the `is-live` class the section is not pinned, has the height of one stage, and shows the gate frame with the identity card. This is the no-JavaScript, reduced-motion and first-frame state.
- The client script (`<script>` in `PilotScene.astro`, importing `pilotFrame`) adds `is-live` to the section only when `matchMedia('(prefers-reduced-motion: reduce)')` does not match. With `is-live`: track height `520vh`, stage `position: sticky; top: var(--studio-demo-offset, 0px); height: calc(100svh - var(--studio-demo-offset, 0px))`.
- On scroll and resize, inside one `requestAnimationFrame`, compute `p` from the track's bounding rect, call `pilotFrame(p, stage.offsetHeight, stage.offsetWidth > 800)` and apply the values exactly as the prototype's `render` does.
- The cruise text shows `headline` (the tagline) and `line` (first summary paragraph).
- `@media print`: the scene is `display: none`; `[data-aviation-print-header]` is shown.
- The star canvas is drawn once at load with the prototype's seeded generator.

- [ ] **Step 1: Extend the build check (failing)**

Add to `must`: `'data-aviation-scene="pilot"'`, `'data-stage'`, `'At gate'`, the sample profile's tagline string. Keep `'Ten years in the air'` in `mustNot`.

Run: `CLIENT=_demo-pilot npm run build && npm run check:aviation`
Expected: FAIL on the scene markers.

- [ ] **Step 2: Build `Aircraft.astro` and `PilotScene.astro`, wire into `AviationFamily.astro`**
- [ ] **Step 3: Run to verify pass**

Run: `CLIENT=_demo-pilot npm run build && npm run check:aviation && npm test && npx astro check`
Expected: all pass, no type errors in the new files.

- [ ] **Step 4: Commit**

```bash
git add src/packs/aviation/scenes src/themes/AviationFamily.astro scripts/check-aviation-build.mjs
git commit -m "add pilot take-off scene"
```

---

### Task 7: Showcase entry, CI, docs and visual sign-off

**Files:**
- Modify: `src/lib/clientLoader.ts` (add `'Aviation'` to the `category` union; add a `SHOWCASE_DEMOS` entry: `slug: 'aviation-pilot'`, `clientSlug: '_demo-pilot'`, `category: 'Aviation'`, `label: 'Aviation: Pilot'`, `audience: 'Pilots and flight crew'`, `themeName: 'Aviation Pilot: Take-off'`, `blurb: 'Scroll-driven take-off from gate to cruise, then a flight-log career record.'`, no `modeOverride`)
- Modify: `src/pages/demo/[slug].astro` (`TIER_BY_CATEGORY` gets `Aviation: 'engineer-pro'`; the top bar class list treats presets starting `aviation-` like `medical-clinical`, that is `relative md:sticky`)
- Modify: `.github/workflows/deploy-pages.yml` (add a step building `CLIENT=_demo-pilot`, then `npm run check:aviation`, and a step running `npm test`)
- Modify: `README.md` and `docs/SCHEMA.md` (add the preset row; note that `theme.mode` is ignored and that there is no contact form)

- [ ] **Step 1: Make the changes above**
- [ ] **Step 2: Verify builds**

Run: `npm run validate -- _showcase && CLIENT=_showcase npm run build:showcase && CLIENT=tinsae-mekdim npm run build && CLIENT=_demo-pilot npm run build && npm run check:aviation && npm test`
Expected: every command succeeds.

- [ ] **Step 3: Visual checks against the prototype**

Run `npm run dev:pilot` and compare with `docs/superpowers/prototypes/aviation-pilot-liftoff.html` at widths 390px and 1280px, at scroll positions 0, 25, 50, 62, 71, 80 and 97% of the scene. Confirm:
- frames match the prototype and no text overlaps the aircraft;
- with reduced motion emulated, the scene is one static gate frame followed by the log;
- with JavaScript disabled, the same;
- print preview shows the plain header and the log, no scene;
- at 360px width with `profile.name` temporarily set to a 60-character string, the card wraps and `document.documentElement.scrollWidth` equals the viewport width (revert the name afterwards);
- in `npm run dev:showcase`, the demo page for `aviation-pilot` pins the scene below the demo top bar.

- [ ] **Step 4: Commit and open a pull request**

```bash
git add src/lib/clientLoader.ts "src/pages/demo/[slug].astro" .github/workflows/deploy-pages.yml README.md docs/SCHEMA.md
git commit -m "add aviation pilot to showcase, CI and docs"
git push -u origin feat/aviation-family
```

Open a pull request into `main` titled "Aviation foundation and pilot theme". Yaba reviews the demo on his phone before merging.
