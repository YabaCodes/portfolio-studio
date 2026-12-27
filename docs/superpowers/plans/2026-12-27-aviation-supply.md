# Aviation Supply Chain Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the `aviation-supply` preset, whose scroll-driven scene follows one spare part from a grounded aircraft's hangar, across a dotted globe, and back to the aircraft, matching the approved prototype.

**Architecture:** Builds on the aviation foundation (family renderer, identity card, shared career log). The scene's per-frame numbers come from one pure function, and the globe's geometry from a second pure module, so both are unit tested without a browser. The globe is the only part drawn on a canvas; everything else is SVG and HTML moved with transforms and opacity. As with the pilot scene, the section is static until its client script adds `is-live`.

**Tech Stack:** Astro 5, Tailwind 4, TypeScript, Zod, Vitest (all present after the foundation plan). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-27-aviation-family-design.md`

**Prototype to match:** `docs/superpowers/prototypes/aviation-supply-part-journey.html`

**Depends on:** the aviation foundation and pilot theme, merged to `main` in pull request #16. This plan was checked against that code on 2026-12-27 (42 tests passing, pilot build and check passing). `src/packs/aviation/scenes/pilot/PilotScene.astro` is the pattern to follow for scene structure: `data-el` hooks, `scrollProgress`, `canPlayScene`, `isLineClipped`, `headlineSize` and the optional `sampleLabel` prop. Where the code differs from this plan, follow the code and keep this plan's behaviour.

## Global Constraints

- No new dependencies.
- Existing client profiles, including `_demo-pilot`, must validate and build unchanged.
- Motion uses `transform` and `opacity` only, except the globe, which is redrawn on a canvas each frame and only while its opacity is above zero.
- No raster images.
- Every word on the page comes from `profile.json`, except scenery: tracker step names, the countdown clock, `PART REQUIRED` and `FITTED`, the globe labels `SUPPLIER` and `HUB`, and generated leg codes. The globe's home label is `profile.location`, upper-cased.
- The globe is decorative. Do not shape its dots into real continents and do not add real place names.
- Track height `520vh`. Tracker thresholds: Part required `< 0.14`, In transit `< 0.62`, Arrived `< 0.74`, Fitted `< 0.82`, Released from `0.82`.
- Countdown starts at `19:00`, runs from `p = 0.24` to `p = 0.74`, then reads `On time`.
- Default accent `#FFB23E`; fitted colour `#3DDC97`.
- The scene sits below the demo top bar using `var(--studio-demo-offset, 0px)`.
- Sample profiles are clearly fictional and labelled as samples.
- Commit after every task, on branch `feat/aviation-supply`. Do not push to `main`.

## Review Focus

1. A long `profile.location` (40 characters): the globe's home label is truncated to 24 characters with an ellipsis, so it cannot run off a phone screen. (Task 1)
2. `profile.location` empty or whitespace: the home label falls back to `HOME BASE`. (Task 1)
3. Scroll position jumping straight to the end (a restored scroll position on reload): the frame at `p = 1` is correct on its own, with the ring already green and no dependence on earlier frames. (Task 2)
4. A stage narrower than 360px or shorter than 500px: the globe radius is still positive and nothing divides by zero. (Task 1)
5. Canvas unsupported or its context unavailable: the scene still plays without the globe, and no error is thrown. (Task 4)

---

## File Structure

| File | Responsibility |
|---|---|
| `src/packs/aviation/lib/globe.ts` | Sphere maths: points, great-circle interpolation, projection, label text |
| `src/packs/aviation/lib/supplyScene.ts` | `supplyFrame`, tracker step, countdown text |
| `src/packs/aviation/scenes/supply/Hangar.astro` | Hangar back wall, trusses, lamps, floor, door frame |
| `src/packs/aviation/scenes/supply/ParkedAircraft.astro` | Side-on aircraft with engine, marker ring and label |
| `src/packs/aviation/scenes/supply/SupplyScene.astro` | Scene markup, styles and client script |
| `clients/_demo-supply/profile.json` | Fictional supply chain sample |
| `tests/aviation/globe.test.ts`, `tests/aviation/supplyScene.test.ts` | Unit tests |

`Hangar.astro` and `ParkedAircraft.astro` are separate so the technician's hangar theme can reuse them later.

---

### Task 1: Globe maths

**Files:**
- Create: `src/packs/aviation/lib/globe.ts`
- Test: `tests/aviation/globe.test.ts`

**Interfaces:**
- Produces:
  - `type Vec3 = [number, number, number]`
  - `latLon(latDeg: number, lonDeg: number): Vec3` (`[cos(lat)·sin(lon), sin(lat), cos(lat)·cos(lon)]`)
  - `slerp(a: Vec3, b: Vec3, t: number): Vec3`
  - `fibonacciSphere(n: number): Vec3[]` (golden-angle spiral, angle `2.399963`)
  - `interface View { lat0: number; lon0: number; cx: number; cy: number; r: number }` (angles in radians)
  - `project(v: Vec3, view: View, lift?: number): { x: number; y: number; z: number }` (orthographic; `z > 0` means facing the viewer; `lift` scales the vector, default `1`)
  - `viewFor(centre: Vec3, width: number, height: number, zoom: number): View` (`r = max(width, height) * 0.52 * zoom`, `cx = width / 2`, `cy = height * 0.58`)
  - `homeLabel(location: string | undefined): string`
  - `ROUTE: { v: Vec3; name: 'SUPPLIER' | 'HUB' | 'HOME' }[]` built from `(50,-72)`, `(45,-18)`, `(27,20)`, `(9,44)`
  - `NETWORK: { v: Vec3; to: 0 | 1 | 2 | 3 }[]` built from the prototype's `extra` list, unchanged

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { fibonacciSphere, homeLabel, latLon, project, slerp, viewFor } from '../../src/packs/aviation/lib/globe';

const len = (v: number[]) => Math.hypot(v[0], v[1], v[2]);

describe('latLon and slerp', () => {
  it('returns unit vectors', () => expect(len(latLon(50, -72))).toBeCloseTo(1));
  it('hits both ends and stays on the sphere', () => {
    const a = latLon(50, -72), b = latLon(9, 44);
    expect(slerp(a, b, 0)[0]).toBeCloseTo(a[0]);
    expect(slerp(a, b, 1)[1]).toBeCloseTo(b[1]);
    expect(len(slerp(a, b, 0.5))).toBeCloseTo(1);
  });
  it('survives identical points', () => {
    const a = latLon(10, 10);
    expect(slerp(a, a, 0.5).every(Number.isFinite)).toBe(true);
  });
});

describe('fibonacciSphere', () => {
  it('returns n unit vectors', () => {
    const pts = fibonacciSphere(2600);
    expect(pts).toHaveLength(2600);
    expect(len(pts[1300])).toBeCloseTo(1);
  });
});

describe('project', () => {
  it('puts the view centre at the middle, facing the viewer', () => {
    const c = latLon(27, 20);
    const view = viewFor(c, 390, 780, 1);
    const q = project(c, view);
    expect(q.x).toBeCloseTo(view.cx);
    expect(q.y).toBeCloseTo(view.cy);
    expect(q.z).toBeCloseTo(1);
  });
  it('marks the far side as hidden', () => {
    const c = latLon(0, 0);
    expect(project(latLon(0, 180), viewFor(c, 390, 780, 1)).z).toBeLessThan(0);
  });
  it('keeps a positive radius on tiny stages', () => {
    expect(viewFor(latLon(0, 0), 300, 400, 1).r).toBeGreaterThan(0);
  });
});

describe('homeLabel', () => {
  it('upper-cases the location', () => expect(homeLabel('Addis Ababa')).toBe('ADDIS ABABA'));
  it('falls back when empty', () => {
    expect(homeLabel('')).toBe('HOME BASE');
    expect(homeLabel('   ')).toBe('HOME BASE');
    expect(homeLabel(undefined)).toBe('HOME BASE');
  });
  it('truncates long locations to 24 characters with an ellipsis', () => {
    const out = homeLabel('Bole International Airport, Addis Ababa, Ethiopia');
    expect(out).toHaveLength(24);
    expect(out.endsWith('…')).toBe(true);
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL (module not found).
- [ ] **Step 3: Implement `globe.ts`**

Port `vec`, `slerp` and the projection inside `drawGlobe` from the prototype. The projection rotates about the vertical axis by `lon0`, then tilts by `lat0`, so the view centre lands at `(cx, cy)`.

- [ ] **Step 4: Run to verify pass** — `npm test`, expected PASS.
- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation/lib/globe.ts tests/aviation/globe.test.ts
git commit -m "add globe maths for the supply chain scene"
```

---

### Task 2: Supply scene frame

**Files:**
- Create: `src/packs/aviation/lib/supplyScene.ts`
- Test: `tests/aviation/supplyScene.test.ts`

**Interfaces:**
- Consumes: `clamp01`, `mapRange`, `smoothstep` from `src/packs/aviation/lib/sceneMath.ts`
- Produces:
  - `const SUPPLY_STEPS = ['Part required', 'In transit', 'Arrived', 'Fitted', 'Released'] as const`
  - `supplyStep(p: number): 0 | 1 | 2 | 3 | 4`
  - `countdown(p: number): string` (`HH:MM`, or `On time` from `0.74`)
  - `interface SupplyFrame { cardOut: number; hintOpacity: number; hudOpacity: number; worldY: number; globeOpacity: number; routeProgress: number; globeZoom: number; dawn: number; day: number; stars: number; crateX: number; part: { x: number; y: number; opacity: number }; gapOpacity: number; fitted: boolean; markOpacity: number; hangarX: number; planeX: number; deck: number; away: { opacity: number; x: number; y: number; scale: number }; arrive: number; step: 0 | 1 | 2 | 3 | 4; clock: string }`
  - `supplyFrame(p: number, stageWidth: number, stageHeight: number): SupplyFrame`

`worldY`, `away.x` and `away.y` are pixels. `crateX`, `part`, `hangarX` and `planeX` are SVG user units in the scene's `0 0 1200 600` view box. `routeProgress` runs from `0` to `3` (one unit per leg).

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { countdown, supplyFrame, supplyStep } from '../../src/packs/aviation/lib/supplyScene';

describe('supplyStep', () => {
  it('uses the spec thresholds', () => {
    expect(supplyStep(0)).toBe(0);
    expect(supplyStep(0.14)).toBe(1);
    expect(supplyStep(0.62)).toBe(2);
    expect(supplyStep(0.74)).toBe(3);
    expect(supplyStep(0.82)).toBe(4);
  });
});

describe('countdown', () => {
  it('starts at 19:00 and ends on time', () => {
    expect(countdown(0)).toBe('19:00');
    expect(countdown(0.24)).toBe('19:00');
    expect(countdown(0.49)).toBe('09:30');
    expect(countdown(0.74)).toBe('On time');
    expect(countdown(1)).toBe('On time');
  });
});

describe('supplyFrame', () => {
  it('rests in the hangar', () => {
    const f = supplyFrame(0, 390, 780);
    expect(f.cardOut).toBe(0);
    expect(f.worldY).toBe(0);
    expect(f.globeOpacity).toBe(0);
    expect(f.fitted).toBe(false);
    expect(f.hangarX).toBeCloseTo(0);
    expect(f.planeX).toBeCloseTo(0);
  });
  it('shows the globe mid-journey with the hangar out of view', () => {
    const f = supplyFrame(0.42, 390, 780);
    expect(f.globeOpacity).toBe(1);
    expect(f.worldY).toBeCloseTo(780 * 1.05);
    expect(f.routeProgress).toBeGreaterThan(1);
    expect(f.routeProgress).toBeLessThan(2);
  });
  it('is back in the hangar for the fitting', () => {
    const f = supplyFrame(0.72, 390, 780);
    expect(f.worldY).toBeCloseTo(0);
    expect(f.globeOpacity).toBe(0);
    expect(f.crateX).toBeCloseTo(0);
    expect(f.fitted).toBe(false);
  });
  it('flips to fitted at 0.74', () => {
    expect(supplyFrame(0.74, 390, 780).fitted).toBe(true);
    expect(supplyFrame(0.74, 390, 780).part.x).toBeCloseTo(535);
  });
  it('is correct at the end without earlier frames', () => {
    const f = supplyFrame(1, 390, 780);
    expect(f.fitted).toBe(true);
    expect(f.step).toBe(4);
    expect(f.clock).toBe('On time');
    expect(f.hangarX).toBe(-2500);
    expect(f.planeX).toBe(1700);
    expect(f.deck).toBe(1);
    expect(f.arrive).toBe(1);
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL.
- [ ] **Step 3: Implement `supplyScene.ts`**

Port `render(p)` from the prototype, returning numbers. Keep every constant: card out `0.03–0.13`; world leaves `0.10–0.20`, returns `0.60–0.68`, drops `0.88–0.97`, each by `stageHeight * 1.05`; globe in `0.13–0.22`, out `0.60–0.70`; route `3 * smoothstep(0.24–0.60)`; zoom `1 + 0.9 * smoothstep(0.58–0.70)`; dawn `0.50–0.70`; day `0.84–0.94`; stars out `0.50–0.66`; crate from `-760` over `0.64–0.71`; part from `(468, 438)` to `(535, 413)` over `0.71–0.74` with a `34`-unit arc; gap and part fade `0.74–0.76`; mark fade `0.78–0.81`; hangar `-2500` over `0.80–0.90`; aircraft `1700 * t²` over `0.88–0.96`; deck and headline `0.90–0.97`.

- [ ] **Step 4: Run to verify pass** — `npm test`, expected PASS.
- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation/lib/supplyScene.ts tests/aviation/supplyScene.test.ts
git commit -m "add supply chain scene frame maths"
```

---

### Task 3: Register the preset, headings and sample client

**Files:**
- Modify: `src/packs/aviation/lib/headings.ts` (`AviationPreset` becomes `'aviation-pilot' | 'aviation-supply'`; add a `legPrefix: string` field to `AviationHeadings`, `'WPT'` for pilot and `'LEG'` for supply; add the supply heading set)
- Modify: `src/packs/aviation/lib/careerLog.ts` (`buildWaypoints<T>(experience: T[], prefix = 'WPT')`)
- Modify: `src/packs/aviation/CareerLog.astro` (pass `headings.legPrefix`)
- Modify: the preset lists registered by the foundation plan (`profile.schema.ts`, `validate-client.mjs` including the `_showcase` slug list, `new-client.mjs`, `BaseLayout.astro` font map with the same font URL as `aviation-pilot`)
- Modify: `package.json` (script `"dev:supply": "CLIENT=_demo-supply astro dev"`)
- Modify: `scripts/check-aviation-build.mjs` (take the client slug as its first argument, default `_demo-pilot`, and pick the expectations for that slug)
- Create: `clients/_demo-supply/profile.json`
- Modify: `tests/aviation/careerLog.test.ts`

**Interfaces:**
- Consumes: `getHeadings`, `buildWaypoints`, `AviationFamily.astro` from the foundation.
- Produces: preset `'aviation-supply'`; sample client `_demo-supply`; `npm run check:aviation -- _demo-supply`.

Supply heading values (exact copy):

| Block | eyebrow | title |
|---|---|---|
| metrics | Load sheet | The numbers that matter first |
| experience | Routing | Experience, one leg at a time |
| projects | Special handling | Selected work |
| competencies | Manifest | Skills and certificates |
| education | Training record | Education and training |
| contact | Notify party | Get in touch |

`cardTitle: 'Parts order'`, `cardFrom: 'Origin'`, `cardTo: 'Destination'`.

Sample profile: fictional "Hana Tesfaye" as in the prototype. `profile.role: "Supply Chain Specialist, aircraft spares"`, `profile.location: "Addis Ababa"`, tagline `"Keeping aircraft parts moving."`. Experience newest first with roles exactly `Supply Chain Specialist` (`2022 – Present`), `Cargo Operations Officer` (`2019 – 2022`), `Logistics Trainee` (`2017 – 2019`). Metrics in order: `9` Years in aviation, `120` Suppliers managed, `1,400` Shipments a month, `3` Stations supported. Invented employer names, `seo.title` ending `(sample profile)`, `contact.email: "hana@example.com"`, link URLs on `https://example.com`. Until Task 4, the family renderer shows the identity card above the log for this preset.

- [ ] **Step 1: Add the failing tests**

```ts
it('accepts a prefix', () => {
  expect(buildWaypoints(['new', 'old'], 'LEG').map((x) => x.code)).toEqual(['LEG 02', 'LEG 01']);
});
it('returns supply wording', () => {
  const h = getHeadings('aviation-supply');
  expect(h.eyebrow.contact).toBe('Notify party');
  expect(h.cardTitle).toBe('Parts order');
  expect(h.legPrefix).toBe('LEG');
});
```

Supply expectations for the build check:

```js
const must = [
  'data-aviation-root', 'data-aviation-card', 'data-aviation-log',
  'Hana Tesfaye', 'Parts order', 'Logistics Trainee, 2017', 'Supply Chain Specialist, 2022',
  'LEG 01', 'LEG 03', 'Routing', 'Notify party', 'hana@example.com',
];
const mustNot = ['WPT 01', 'Boarding pass', '<form', 'undefined', 'NaN'];
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL on the two new tests.
- [ ] **Step 3: Make the changes listed above**
- [ ] **Step 4: Run to verify pass**

Run: `npm test && CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply && CLIENT=_demo-pilot npm run build && npm run check:aviation -- _demo-pilot`
Expected: tests PASS; both checks print `aviation build OK`.

- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation src/schema/profile.schema.ts scripts src/components/BaseLayout.astro package.json clients/_demo-supply tests/aviation/careerLog.test.ts
git commit -m "register aviation-supply preset with sample client"
```

---

### Task 4: Supply scene

**Files:**
- Create: `src/packs/aviation/scenes/supply/Hangar.astro`, `ParkedAircraft.astro`, `SupplyScene.astro`
- Modify: `src/themes/AviationFamily.astro` (render `SupplyScene` for `aviation-supply`)
- Modify: `scripts/check-aviation-build.mjs`

**Interfaces:**
- Consumes: `supplyFrame`, `SUPPLY_STEPS`, `latLon`, `slerp`, `fibonacciSphere`, `project`, `viewFor`, `homeLabel`, `ROUTE`, `NETWORK`, `IdentityCard.astro`, and from the foundation `scrollProgress`, `canPlayScene`, `isLineClipped` (`sceneMath.ts`) and `headlineSize` (`sceneText.ts`).
- Produces: `SupplyScene.astro` `Props { card: IdentityCardData; headings: AviationHeadings; headline: string; line: string; location: string; sampleLabel?: string }`, root `<section data-aviation-scene="supply">` with a `[data-stage]` and a `<canvas data-globe>`.

Behaviour:
- Markup, layers and colours come from the prototype. `Hangar.astro` holds the wall, trusses, lamps, floor and door frame. `ParkedAircraft.astro` holds the aircraft, the engine gap, the marker ring and its label, with a prop `marker: boolean`.
- Static by default, pinned only with `is-live`, exactly as the pilot scene does it: `canPlayScene` decides, so reduced motion or a viewport shorter than 480px keeps the static frame, and the closing words sit as plain text under the stage. The static frame is the hangar with the card and the amber ring.
- Each animation frame: call `supplyFrame`, apply the values as the prototype's `render` does, and switch the ring colour, ring pulse and label text from `frame.fitted` alone.
- Globe: skip all drawing when `globeOpacity` is `0`. Build `fibonacciSphere(2600)` once. Mark a dot bright with the prototype's noise test. Cap device pixel ratio at `2`. If `getContext('2d')` returns `null`, hide the canvas and carry on.
- The home label is `homeLabel(location)`, passed to the script through a `data-home` attribute.
- The tracker's five dots get `done` or `now` classes from `frame.step`; only touch the DOM when the step changes.
- `@media print`: scene hidden, print header shown.

- [ ] **Step 1: Extend the build check (failing)**

Add to the supply `must` list: `'data-aviation-scene="supply"'`, `'data-globe'`, `'data-home="ADDIS ABABA"'`, `'Part required'`, `'Keeping aircraft parts moving.'`.

Run: `CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply`
Expected: FAIL on the scene markers.

- [ ] **Step 2: Build the three components and wire the family renderer**
- [ ] **Step 3: Run to verify pass**

Run: `CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply && npm test && npx astro check`
Expected: all pass.

- [ ] **Step 4: Commit**

```bash
git add src/packs/aviation/scenes/supply src/themes/AviationFamily.astro scripts/check-aviation-build.mjs
git commit -m "add supply chain part-journey scene"
```

---

### Task 5: Showcase entry, CI, docs and visual sign-off

**Files:**
- Modify: `src/lib/clientLoader.ts` (add a `SHOWCASE_DEMOS` entry: `slug: 'aviation-supply'`, `clientSlug: '_demo-supply'`, `category: 'Aviation'`, `label: 'Aviation: Supply chain'`, `audience: 'Supply chain, logistics and procurement staff'`, `themeName: 'Aviation Supply Chain: Part journey'`, `blurb: 'A spare part travels the globe to a grounded aircraft, then a logistics-worded career record.'`)
- Modify: `.github/workflows/deploy-pages.yml` (build `CLIENT=_demo-supply`, then `npm run check:aviation -- _demo-supply`)
- Modify: `README.md`, `docs/SCHEMA.md` (add the preset row; note the globe is decorative)

- [ ] **Step 1: Make the changes above**
- [ ] **Step 2: Verify builds**

Run: `npm run validate -- _showcase && CLIENT=_showcase npm run build:showcase && CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply && npm test`
Expected: every command succeeds.

- [ ] **Step 3: Visual checks against the prototype**

Run `npm run dev:supply` and compare with the prototype at widths 390px and 1280px, at scroll positions 0, 7, 24, 42, 60, 66, 73, 77, 85, 91 and 100% of the scene. Confirm:
- frames match the prototype;
- reloading while scrolled to the end shows the released state, with a green ring if the mark is still visible;
- with reduced motion emulated, and with JavaScript disabled, the scene is one static hangar frame followed by the log;
- print preview shows the plain header and the log;
- with `profile.location` temporarily set to a 49-character string, the globe's home label is truncated and stays on screen at 390px (revert afterwards);
- scrolling through the globe section on a mid-range phone, or with 4x CPU throttling in browser dev tools, stays smooth.

- [ ] **Step 4: Commit, push and open a pull request**

```bash
git add src/lib/clientLoader.ts .github/workflows/deploy-pages.yml README.md docs/SCHEMA.md
git commit -m "add aviation supply chain to showcase, CI and docs"
git push -u origin feat/aviation-supply
```

Open a pull request into `main` titled "Aviation supply chain theme". Yaba reviews the demo on his phone. Refinement of the animation (more context, more realism) is a separate pass he has asked for after this build.
