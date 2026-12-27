# Aviation Technician Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the `aviation-hangar` preset, whose scroll-driven scene plays a hangar check: lights on, four panels inspected and closed, a release stamp signed with the person's name, and a tow-out into the dawn, matching the approved prototype.

**Architecture:** Builds on the aviation foundation and reuses the hangar and parked-aircraft artwork made for the supply chain theme. One pure function turns scroll progress into every number the scene needs, including the camera position and each panel's state, so the whole sequence is unit tested without a browser. No canvas is used.

**Tech Stack:** Astro 5, Tailwind 4, TypeScript, Zod, Vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-27-aviation-family-design.md`

**Prototype to match:** `docs/superpowers/prototypes/aviation-hangar-check.html`

**Depends on:** the aviation foundation (pull request #16) and the supply chain theme (pull request #17), both merged to `main`. This plan was checked against that code on 2026-12-27 (87 tests passing, pilot and supply chain builds and checks passing). `src/packs/aviation/scenes/supply/SupplyScene.astro` is the pattern to follow: `data-el` hooks, `playScene` and `drawStars` from `src/packs/aviation/lib/scenePlayer.ts`, a `reset()` hook that restores the static frame, the `--accent-text` colour variable, and the closing words marked up the same way. Where the code differs from this plan, follow the code and keep this plan's behaviour.

## Global Constraints

- No new dependencies. No canvas, no raster images.
- Existing client profiles and both existing aviation samples must validate and build unchanged, and look unchanged.
- Motion uses `transform` and `opacity` only (SVG `opacity` attributes count), driven by scroll position.
- Every word on the page comes from `profile.json`, except scenery: the tracker texts, the four panel names, `Tasks n/4`, `Released to service`, `Signed`, and generated task codes. The stamp's signature is `profile.name`.
- Track height `520vh`. The scene sits below the demo top bar using `var(--studio-demo-offset, 0px)`.
- Panels, in order: Engine, Hydraulics, Nose gear, Avionics. Each check starts at `p = 0.24`, `0.36`, `0.50`, `0.58` and lasts `0.05`.
- Default accent `#FFB23E`; checked colour `#3DDC97`.
- Sample profiles are clearly fictional and labelled as samples.
- Commit after every task, on a new branch `feat/aviation-hangar` from `main`. Do not push to `main`.

## Review Focus

1. Scroll position restored at the end on reload: the frame at `p = 1` is correct on its own, with all four panels checked. (Task 1)
2. No JavaScript, reduced motion, or a viewport shorter than 480px: the static frame shows the hangar lit, not dark, so the page does not open on a near-black picture. (Task 3)
3. A 60-character `profile.name`: the signature wraps inside the stamp and the page does not scroll sideways at 360px. (Task 3)
4. Scrolling backwards through a check: a panel returns to amber and open, with no state left over from the forward pass. (Task 1)
5. The supply chain scene after `Hangar.astro` gains its new props: its hangar is the same width and all its lamps are lit, as before. (Task 3)

---

## File Structure

| File | Responsibility |
|---|---|
| `src/packs/aviation/lib/hangarScene.ts` | Panels, camera path, `hangarFrame`, tracker text |
| `src/packs/aviation/scenes/hangar/InspectionPanel.astro` | One panel: opening, sliding cover, light, ring, tick, label |
| `src/packs/aviation/scenes/hangar/HangarScene.astro` | Scene markup, styles and client script |
| `src/packs/aviation/scenes/supply/Hangar.astro` | Gains optional width and per-lamp hooks (existing file) |
| `src/packs/aviation/scenes/supply/ParkedAircraft.astro` | Gains a default slot for overlays (existing file) |
| `clients/_demo-technician/profile.json` | Fictional technician sample |
| `tests/aviation/hangarScene.test.ts` | Unit tests |

---

### Task 1: Hangar scene frame

**Files:**
- Create: `src/packs/aviation/lib/hangarScene.ts`
- Test: `tests/aviation/hangarScene.test.ts`

**Interfaces:**
- Consumes: `clamp01`, `mapRange`, `smoothstep` from `sceneMath.ts`
- Produces:
  - `interface Panel { name: string; start: number; cx: number; cy: number; r: number; hole: { x: number; y: number; w: number; h: number }; label: { x: number; y: number } }`
  - `const PANELS: Panel[]` with, in aircraft-local SVG units: Engine `start 0.24, c (30, 413), r 54, hole (6, 398, 48, 34), label (94, 399)`; Hydraulics `0.36, (355, 353), 40, (322, 341, 66, 24), (404, 339)`; Nose gear `0.50, (800, 440), 44, (770, 356, 60, 14), (852, 426)`; Avionics `0.58, (878, 322), 34, (852, 310, 52, 24), (716, 262)`
  - `cameraAt(p: number): number` (aircraft-local x at the centre of the view; keyframes `[0, 30] [0.30, 30] [0.36, 355] [0.42, 355] [0.50, 840] [1, 840]`, smoothstep between)
  - `interface PanelState { check: number; coverX: number; light: number; done: boolean }` (`coverX = -(hole.w + 8) * (1 - smoothstep(check))`, `light = sin(π · check)` while `0 < check < 1`, else `0`)
  - `interface HangarFrame { cardOut: number; hintOpacity: number; hudOpacity: number; darkness: number; lamps: number[]; camera: number; panels: PanelState[]; tasksDone: number; stamp: { opacity: number; scale: number }; tug: { x: number; opacity: number }; hangarX: number; planeX: number; dawn: number; day: number; stars: number; worldY: number; deck: number; away: { opacity: number; x: number; y: number; scale: number }; arrive: number; trackerText: string; trackerDots: number }`
  - `hangarFrame(p: number, stageWidth: number, stageHeight: number, lampCount: number): HangarFrame`

`hangarX` and `planeX` are offsets in SVG units, added to the camera shift by the scene (`30 - camera`). `trackerDots` is the number of filled dots out of five: panels done, plus one once released.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { PANELS, cameraAt, hangarFrame } from '../../src/packs/aviation/lib/hangarScene';

describe('cameraAt', () => {
  it('holds on each area and ends at the nose', () => {
    expect(cameraAt(0)).toBe(30);
    expect(cameraAt(0.28)).toBe(30);
    expect(cameraAt(0.40)).toBe(355);
    expect(cameraAt(0.6)).toBe(840);
    expect(cameraAt(1)).toBe(840);
  });
  it('is between stops while moving', () => {
    expect(cameraAt(0.33)).toBeGreaterThan(30);
    expect(cameraAt(0.33)).toBeLessThan(355);
  });
});

describe('hangarFrame', () => {
  it('starts dark with every panel open', () => {
    const f = hangarFrame(0, 390, 780, 12);
    expect(f.darkness).toBeCloseTo(0.8);
    expect(f.lamps).toHaveLength(12);
    expect(f.lamps.every((l) => l === 0)).toBe(true);
    expect(f.panels.every((s) => !s.done)).toBe(true);
    expect(f.panels[0].coverX).toBeCloseTo(-(PANELS[0].hole.w + 8));
    expect(f.tasksDone).toBe(0);
    expect(f.trackerText).toBe('Aircraft in');
    expect(f.trackerDots).toBe(0);
  });
  it('has the lights on before the first check', () => {
    const f = hangarFrame(0.23, 390, 780, 12);
    expect(f.darkness).toBeCloseTo(0);
    expect(f.lamps.every((l) => l === 1)).toBe(true);
    expect(f.trackerText).toBe('Lights on');
  });
  it('is mid-check on the engine at 0.265', () => {
    const s = hangarFrame(0.265, 390, 780, 12).panels[0];
    expect(s.done).toBe(false);
    expect(s.light).toBeGreaterThan(0.9);
    expect(s.coverX).toBeLessThan(0);
  });
  it('names the next open panel', () => {
    expect(hangarFrame(0.30, 390, 780, 12).trackerText).toBe('Hydraulics');
    expect(hangarFrame(0.30, 390, 780, 12).tasksDone).toBe(1);
  });
  it('reopens a panel when scrolled back', () => {
    expect(hangarFrame(0.30, 390, 780, 12).panels[0].done).toBe(true);
    expect(hangarFrame(0.20, 390, 780, 12).panels[0].done).toBe(false);
  });
  it('lands the stamp after the last check', () => {
    expect(hangarFrame(0.64, 390, 780, 12).trackerText).toBe('Sign-off');
    const f = hangarFrame(0.72, 390, 780, 12);
    expect(f.stamp.opacity).toBe(1);
    expect(f.stamp.scale).toBeCloseTo(1);
    expect(f.trackerText).toBe('Released');
    expect(f.trackerDots).toBe(5);
  });
  it('is correct at the end without earlier frames', () => {
    const f = hangarFrame(1, 390, 780, 12);
    expect(f.panels.every((s) => s.done)).toBe(true);
    expect(f.tasksDone).toBe(4);
    expect(f.stamp.opacity).toBe(0);
    expect(f.hangarX).toBe(-3300);
    expect(f.planeX).toBe(1700);
    expect(f.deck).toBe(1);
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL (module not found).
- [ ] **Step 3: Implement `hangarScene.ts`**

Port `render(p)` and `camAt` from the prototype, returning numbers. Keep every constant: card out `0.03–0.13`; darkness `0.8 * (1 - smoothstep(0.10–0.21))`; lamp `i` on over `0.10 + 0.008·i` to `0.115 + 0.008·i`; stamp in `0.66–0.70` with a cubic ease-out from scale `2.4` to `1`, out `0.78–0.82`; tug from `+700` over `0.72–0.79`, opacity `0.72–0.74`; hangar `-3300` over `0.80–0.91`; aircraft `1700 · t²` over `0.89–0.96`; dawn `0.60–0.80`; day `0.84–0.94`; stars out `0.60–0.76`; world drop `0.88–0.97` by `stageHeight * 1.05`; deck and headline `0.90–0.97`. Tracker text: `Aircraft in` below `0.12`, `Lights on` below `0.24`, then the first panel not yet done, then `Sign-off`, then `Released` from `0.70`.

- [ ] **Step 4: Run to verify pass** — `npm test`, expected PASS.
- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation/lib/hangarScene.ts tests/aviation/hangarScene.test.ts
git commit -m "add hangar check scene frame maths"
```

---

### Task 2: Register the preset, headings and sample client

**Files:**
- Modify: `src/packs/aviation/lib/headings.ts` (add `'aviation-hangar'` to `AviationPreset`; add the heading set with `legPrefix: 'TASK'`)
- Modify: the preset lists (`profile.schema.ts`, `validate-client.mjs` including the `_showcase` list, `new-client.mjs`, `BaseLayout.astro` font map with the same font URL as the other aviation presets)
- Modify: `package.json` (script `"dev:technician": "CLIENT=_demo-technician astro dev"`)
- Modify: `scripts/check-aviation-build.mjs` (a `_demo-technician` entry in `EXPECTATIONS`)
- Create: `clients/_demo-technician/profile.json`
- Modify: `tests/aviation/careerLog.test.ts`

**Interfaces:**
- Consumes: `getHeadings`, `AviationHeadings` with `legPrefix`, `check:aviation -- <slug>`.
- Produces: preset `'aviation-hangar'`; sample client `_demo-technician`.

Heading values (exact copy):

| Block | eyebrow | title |
|---|---|---|
| metrics | Tech log | The numbers that matter first |
| experience | Work orders | Experience, one task card at a time |
| projects | Major checks | Selected work |
| competencies | Authorisations | Licences and type ratings |
| education | Training record | Education and training |
| contact | Duty contact | Get in touch |

`cardTitle: 'Task card'`, `cardFrom: 'Started as'`, `cardTo: 'Now'`.

Sample profile: fictional "Dawit Alemu" as in the prototype. `profile.role: "Licensed Aircraft Engineer, B1"`, `profile.location: "Addis Ababa"`, tagline `"Every aircraft leaves airworthy."`. Experience newest first with roles exactly `Licensed Aircraft Engineer` (`2021 – Present`), `Aircraft Technician` (`2018 – 2021`), `Apprentice Technician` (`2016 – 2018`). Metrics in order: `6` Years licensed, `3` Aircraft types, `14` Heavy checks led, `6` Technicians on shift. Invented employer names, `seo.title` ending `(sample profile)`, `contact.email: "dawit@example.com"`, link URLs on `https://example.com`. Until Task 3, the family renderer shows the identity card above the log for this preset.

- [ ] **Step 1: Add the failing test and check expectations**

```ts
it('returns technician wording', () => {
  const h = getHeadings('aviation-hangar');
  expect(h.eyebrow.experience).toBe('Work orders');
  expect(h.cardTitle).toBe('Task card');
  expect(h.legPrefix).toBe('TASK');
});
```

```js
const must = [
  'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
  'Dawit Alemu', 'Task card', 'Apprentice Technician, 2016', 'Licensed Aircraft Engineer, 2021',
  'TASK 01', 'TASK 03', 'Work orders', 'Duty contact', 'dawit@example.com',
];
const mustNot = ['WPT 01', 'LEG 01', 'Boarding pass', 'Parts order', '<form', 'undefined', 'NaN'];
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL on the new test.
- [ ] **Step 3: Make the changes listed above**
- [ ] **Step 4: Run to verify pass**

Run: `npm test && CLIENT=_demo-technician npm run build && npm run check:aviation -- _demo-technician`
Expected: tests PASS; check prints `aviation build OK`.

- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation src/schema/profile.schema.ts scripts src/components/BaseLayout.astro package.json clients/_demo-technician tests/aviation/careerLog.test.ts
git commit -m "register aviation-hangar preset with sample client"
```

---

### Task 3: Hangar check scene

**Files:**
- Modify: `src/packs/aviation/scenes/supply/Hangar.astro` (today `LEFT = -1700`, `RIGHT = 1250`, pillars `-1600…1100`, lamps `-530…890` and the truss end are fixed constants. Turn them into optional props `left`, `right`, `lampFrom`, `lampTo` whose defaults reproduce today's output exactly, with pillars from `left + 100` and the truss ending at `right - 70`. Wrap each lamp's light cone and lit fixture in `<g data-lamp>`, drawn above a new unlit fixture, `#39447a`, of the same shape)
- Modify: `src/packs/aviation/scenes/supply/ParkedAircraft.astro` (a default `<slot />` inside the aircraft's coordinate group, after the airframe)
- Create: `src/packs/aviation/scenes/hangar/InspectionPanel.astro`, `src/packs/aviation/scenes/hangar/HangarScene.astro`
- Modify: `src/themes/AviationFamily.astro` (render `HangarScene` for `aviation-hangar`)
- Modify: `scripts/check-aviation-build.mjs`

**Interfaces:**
- Consumes: `hangarFrame`, `PANELS`, `Hangar.astro`, `ParkedAircraft.astro`, `IdentityCard.astro`, `playScene` and `drawStars` (`scenePlayer.ts`), `headlineSize` (`sceneText.ts`).
- Produces:
  - `InspectionPanel.astro` `Props { panel: Panel; index: number }`, root `<g data-panel={index}>` with children hooked as `data-el="cover"`, `"light"`, `"ring"`, `"tick"`, `"label"`
  - `HangarScene.astro` `Props { card: IdentityCardData; headings: AviationHeadings; headline: string; line: string; signer: string; sampleLabel?: string }`, root `<section data-aviation-scene="hangar">` with a `[data-stage]` and a `[data-stamp]`

Behaviour:
- Markup, layers and colours come from the prototype. The hangar is used with `left={-2600}`, `right={2300}`, `lampFrom={-1950}`, `lampTo={2145}`; the aircraft with `marker={false}` and the four `InspectionPanel`s and the tug in its slot. Ring, label and tick colours follow the existing `ParkedAircraft` marker: `var(--accent-text)` while open, `#3ddc97` when checked, and the ring pulses only under `is-live`.
- **Static state is lit.** Without `is-live`, lamps are lit and there is no darkness layer; panels are open with amber rings. The darkness layer and lamp opacities are written only by `render`, and `reset()` removes them. `playScene` decides when the scene is live, as in the other scenes.
- Each animation frame: call `hangarFrame(p, width, height, lampCount)` and apply it. A panel's ring colour, pulse, label colour and tick come from `PanelState.done` alone, and are changed only when it flips.
- The stamp reads `Released to service`, then `Signed · {signer}` where `signer` is `profile.name`. It is rotated `-7deg`, sits at `12%` from the top, is at most `82vw` or `520px` wide, and its signature line may wrap.
- The tracker shows five dots and `Tasks {tasksDone}/4`. On screens up to 520px wide the word `Tasks` is hidden.
- `@media print`: scene hidden, print header shown.

- [ ] **Step 1: Extend the build check (failing)**

Add to the technician `must` list: `'data-aviation-scene="hangar"'`, `'data-stage'`, `'data-stamp'`, `'data-panel="3"'`, `'Released to service'`, `'Every aircraft leaves airworthy.'`, `'data-el="arrive" aria-hidden="true"'`.

Run: `CLIENT=_demo-technician npm run build && npm run check:aviation -- _demo-technician`
Expected: FAIL on the scene markers.

- [ ] **Step 2: Extend `Hangar.astro` and `ParkedAircraft.astro`, build the two new components, wire the family renderer**
- [ ] **Step 3: Run to verify pass**

Run: `CLIENT=_demo-technician npm run build && npm run check:aviation -- _demo-technician && CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply && npm test && npx astro check`
Expected: all pass.

- [ ] **Step 4: Commit**

```bash
git add src/packs/aviation/scenes src/themes/AviationFamily.astro scripts/check-aviation-build.mjs
git commit -m "add hangar check scene"
```

---

### Task 4: Showcase entry, CI, docs and visual sign-off

**Files:**
- Modify: `src/lib/clientLoader.ts` (add a `SHOWCASE_DEMOS` entry: `slug: 'aviation-hangar'`, `clientSlug: '_demo-technician'`, `category: 'Aviation'`, `label: 'Aviation: Technician'`, `audience: 'Aircraft technicians and maintenance engineers'`, `themeName: 'Aviation Technician: Hangar check'`, `blurb: 'A hangar check from lights-on to release to service, then a maintenance-worded career record.'`)
- Modify: `.github/workflows/deploy-pages.yml` (build `CLIENT=_demo-technician`, then `npm run check:aviation -- _demo-technician`)
- Modify: `README.md`, `docs/SCHEMA.md` (add the preset row)

- [ ] **Step 1: Make the changes above**
- [ ] **Step 2: Verify builds**

Run: `npm run validate -- _showcase && CLIENT=_showcase npm run build:showcase && CLIENT=_demo-technician npm run build && npm run check:aviation -- _demo-technician && npm test`
Expected: every command succeeds.

- [ ] **Step 3: Visual checks against the prototype**

Run `npm run dev:technician` and compare with the prototype at widths 390px and 1280px, at scroll positions 0, 15, 27, 33, 40, 53, 62, 70, 77, 86 and 100% of the scene. Confirm:
- frames match the prototype, and the stamp does not cover the aircraft's nose at 1280px;
- scrolling back from 40% to 20% reopens the engine panel and returns its ring to amber;
- reloading while scrolled to the end shows the released state;
- with reduced motion emulated, and with JavaScript disabled, the scene is one static, lit hangar frame followed by the log;
- print preview shows the plain header and the log;
- with `profile.name` temporarily set to a 60-character string, the signature wraps inside the stamp and `document.documentElement.scrollWidth` equals the viewport width at 360px (revert afterwards);
- `npm run dev:supply` still looks as it did before this plan.

- [ ] **Step 4: Commit, push and open a pull request**

```bash
git add src/lib/clientLoader.ts .github/workflows/deploy-pages.yml README.md docs/SCHEMA.md
git commit -m "add aviation technician to showcase, CI and docs"
git push -u origin feat/aviation-hangar
```

Open a pull request into `main` titled "Aviation technician theme". Yaba reviews the demo on his phone, ideally with a working technician, before this theme is sold.
