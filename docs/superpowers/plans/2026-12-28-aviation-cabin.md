# Aviation Cabin Crew Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the `aviation-cabin` preset, whose scroll-driven scene prepares a cabin for departure (lights up, boarding, bins and shades, door armed) and ends by pushing through a window into the sky, matching the approved prototype.

**Architecture:** Builds on the aviation foundation and the shared scene player. One pure function turns scroll progress into every number the scene needs, including each seat row's state and the zoom that carries the view through the window, so the sequence is unit tested without a browser. The cabin wall is one SVG path with real window openings, and the sky and clouds sit behind it as HTML layers. No canvas is used apart from the shared star field.

**Tech Stack:** Astro 5, Tailwind 4, TypeScript, Zod, Vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-27-aviation-family-design.md`

**Prototype to match:** `docs/superpowers/prototypes/aviation-cabin-departure.html`

**Depends on:** the aviation foundation, supply chain and technician themes (pull requests #16, #17, #18), all merged to `main`. This plan was written against that code on 2026-12-28. `src/packs/aviation/scenes/hangar/HangarScene.astro` and `src/packs/aviation/lib/hangarScene.ts` are the pattern to follow: a frame function with pinned timings, `data-el` hooks, `playScene` and `drawStars` from `scenePlayer.ts`, a `reset()` hook that restores the static frame, and a `count` entry in the build check. Where the code differs from this plan, follow the code and keep this plan's behaviour.

## Global Constraints

- No new dependencies. No raster images.
- Existing client profiles and the three existing aviation samples must validate and build unchanged, and look unchanged.
- Motion uses `transform` and `opacity` only (SVG attributes for opacity and fill count), driven by scroll position.
- Every word on the page comes from `profile.json`, except scenery: the tracker step names, `Rows boarded n/17`, `EXIT`, `DISARMED`, `ARMED`, and generated duty codes.
- Track height `520vh`. The stage pins below the demo top bar the way the other scenes do.
- This scene's artwork is wider than the others: scene width is `min(354vw, 1500px, 185vh)`, so a phone shows about two and a half seat rows.
- 17 seat rows, row `i` at `x = -330 + 130·i` in the scene's `0 0 1200 600` view box. The exit window is the last row's, centred at `(1770, 290)`, and is `46 × 80` units.
- Tracker thresholds: Pre-flight `< 0.10`, Cabin ready `< 0.24`, Boarding `< 0.64`, Doors armed `< 0.70`, Airborne from `0.70`.
- Default accent `#FFB23E` (headrest covers, readouts, the lit seatbelt signs); armed colour `#3DDC97`.
- Sample profiles are clearly fictional and labelled as samples.
- Commit after every task, on branch `feat/aviation-cabin`. Do not push to `main`.

## Review Focus

1. Scroll position restored at the end on reload: the frame at `p = 1` is correct on its own, with 17 rows boarded, the door armed and the seatbelt signs lit. (Task 1)
2. A very wide, short desktop window (2560 × 700) and a tall phone (390 × 844): at full zoom the exit window covers the whole stage in both directions. (Task 1)
3. Scrolling back below 64%: the door label returns to `DISARMED` and the seatbelt signs go dark. (Task 1)
4. No JavaScript, reduced motion, or a viewport shorter than 480px: the static frame shows the cabin lit, with shades closed and bins open, not a near-black picture. (Task 3)
5. Mid-zoom at 360px width: the enlarged cabin stays clipped to the stage and the page does not scroll sideways. (Task 3)

---

## File Structure

| File | Responsibility |
|---|---|
| `src/packs/aviation/lib/cabinScene.ts` | Row positions, `cabinFrame`, tracker step |
| `src/packs/aviation/scenes/cabin/CabinShell.astro` | Wall with window openings, ceiling, floor, galley, door with lever and label |
| `src/packs/aviation/scenes/cabin/SeatRow.astro` | One row: shade, window frame, bin, light strip, seatbelt sign, passenger, seat |
| `src/packs/aviation/scenes/cabin/CabinScene.astro` | Scene markup, styles and client script |
| `clients/_demo-cabin/profile.json` | Fictional cabin crew sample |
| `tests/aviation/cabinScene.test.ts` | Unit tests |

---

### Task 1: Cabin scene frame

**Files:**
- Create: `src/packs/aviation/lib/cabinScene.ts`
- Test: `tests/aviation/cabinScene.test.ts`

**Interfaces:**
- Consumes: `clamp01`, `mapRange`, `smoothstep` from `sceneMath.ts`
- Produces:
  - `const ROW_COUNT = 17`, `rowX(i: number): number`
  - `const EXIT_WINDOW = { x: 1770, y: 290, w: 46, h: 80 }`
  - `const CABIN_STEPS = ['Pre-flight', 'Cabin ready', 'Boarding', 'Doors armed', 'Airborne'] as const`
  - `cabinStep(p: number): 0 | 1 | 2 | 3 | 4`
  - `sceneWidth(stageWidth: number, stageHeight: number): number` (`min(3.54·w, 1500, 1.85·h)`)
  - `interface RowState { strip: number; boarded: number; binScale: number; shadeScale: number }`
  - `interface CabinFrame { cardOut: number; hintOpacity: number; hudOpacity: number; darkness: number; cabinX: number; rows: RowState[]; rowsBoarded: number; lever: number; armed: boolean; beltsOn: boolean; dawn: number; day: number; stars: number; clouds: { opacity: number; x: number; y: number }[]; zoom: { scale: number; originX: number; originY: number }; tilt: number; worldOpacity: number; deck: number; arrive: number; step: 0 | 1 | 2 | 3 | 4 }`
  - `cabinFrame(p: number, stageWidth: number, stageHeight: number): CabinFrame`

`cabinX` is in SVG units. `lever` and `tilt` are degrees. `clouds` has two entries, far then near, with `x` and `y` in percent of the layer. `zoom.originX` and `zoom.originY` are pixels from the stage's top-left corner.

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from 'vitest';
import { EXIT_WINDOW, ROW_COUNT, cabinFrame, cabinStep, rowX, sceneWidth } from '../../src/packs/aviation/lib/cabinScene';

describe('layout', () => {
  it('places 17 rows 130 apart', () => {
    expect(ROW_COUNT).toBe(17);
    expect(rowX(0)).toBe(-330);
    expect(rowX(16)).toBe(1750);
  });
  it('sizes the scene wider than the other themes on phones', () => {
    expect(sceneWidth(390, 780)).toBeCloseTo(1380.6);
    expect(sceneWidth(1280, 720)).toBeCloseTo(1332);
    expect(sceneWidth(2560, 1400)).toBe(1500);
  });
});

describe('cabinStep', () => {
  it('uses the spec thresholds', () => {
    expect(cabinStep(0)).toBe(0);
    expect(cabinStep(0.10)).toBe(1);
    expect(cabinStep(0.24)).toBe(2);
    expect(cabinStep(0.64)).toBe(3);
    expect(cabinStep(0.70)).toBe(4);
  });
});

describe('cabinFrame', () => {
  it('starts dark, empty and closed up', () => {
    const f = cabinFrame(0, 390, 780);
    expect(f.darkness).toBeCloseTo(0.78);
    expect(f.rows).toHaveLength(17);
    expect(f.rows.every((r) => r.strip === 0 && r.boarded === 0)).toBe(true);
    expect(f.rows[0].binScale).toBeCloseTo(0.12);
    expect(f.rows[0].shadeScale).toBeCloseTo(1);
    expect(f.rowsBoarded).toBe(0);
    expect(f.armed).toBe(false);
    expect(f.beltsOn).toBe(false);
    expect(f.zoom.scale).toBeCloseTo(1);
    expect(f.worldOpacity).toBe(1);
  });
  it('has the lights on before boarding', () => {
    const f = cabinFrame(0.23, 390, 780);
    expect(f.darkness).toBeCloseTo(0);
    expect(f.rows.every((r) => r.strip === 1)).toBe(true);
    expect(f.rowsBoarded).toBe(0);
  });
  it('boards the back rows first, with bins and shades following', () => {
    const f = cabinFrame(0.42, 390, 780);
    expect(f.rowsBoarded).toBeGreaterThan(4);
    expect(f.rowsBoarded).toBeLessThan(17);
    expect(f.rows[0].boarded).toBe(1);
    expect(f.rows[0].binScale).toBeCloseTo(1);
    expect(f.rows[0].shadeScale).toBeCloseTo(0.08);
    expect(f.rows[16].boarded).toBe(0);
    expect(f.rows[16].shadeScale).toBeCloseTo(1);
  });
  it('arms the door at 0.64 and disarms it when scrolled back', () => {
    expect(cabinFrame(0.64, 390, 780).armed).toBe(true);
    expect(cabinFrame(0.64, 390, 780).lever).toBeCloseTo(-90);
    expect(cabinFrame(0.63, 390, 780).armed).toBe(false);
    expect(cabinFrame(0.66, 390, 780).beltsOn).toBe(true);
    expect(cabinFrame(0.65, 390, 780).beltsOn).toBe(false);
  });
  it('covers the stage with the exit window at full zoom', () => {
    for (const [w, h] of [[390, 844], [1280, 720], [2560, 700]]) {
      const f = cabinFrame(0.86, w, h);
      const unit = sceneWidth(w, h) / 1200;
      expect(EXIT_WINDOW.w * unit * f.zoom.scale).toBeGreaterThanOrEqual(w);
      expect(EXIT_WINDOW.h * unit * f.zoom.scale).toBeGreaterThanOrEqual(h);
    }
  });
  it('is correct at the end without earlier frames', () => {
    const f = cabinFrame(1, 390, 780);
    expect(f.rowsBoarded).toBe(17);
    expect(f.armed).toBe(true);
    expect(f.beltsOn).toBe(true);
    expect(f.cabinX).toBe(-1325);
    expect(f.worldOpacity).toBe(0);
    expect(f.deck).toBe(1);
    expect(f.arrive).toBe(1);
    expect(f.step).toBe(4);
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL (module not found).
- [ ] **Step 3: Implement `cabinScene.ts`**

Port `render(p)` from the prototype, returning numbers. Keep every constant: card out `0.03–0.13`; darkness `0.78 · (1 - smoothstep(0.10–0.22))`; strip `i` on over `0.10 + 0.006·i` to `0.112 + 0.006·i`; walk `t = smoothstep(0.24–0.60)`, `cabinX = -1325·t`, wave `W = -560 + 3000·t`; for a row at `x`, with `d = W - x`: `boarded = mapRange(d, -60, 60)`, `binScale = 0.12 + 0.88·smoothstep(mapRange(d, 60, 160))`, `shadeScale = 1 - 0.92·smoothstep(mapRange(d, 140, 260))`; lever `-90·smoothstep(0.61–0.64)`; armed from `0.64`; belts from `0.66`; dawn `0.26–0.52`; day `0.72–0.86`; stars out `0.26–0.45`; far clouds opacity `0.68–0.74`, position `(20 - 60c, -20 + 50c)`; near clouds opacity `0.70–0.76`, position `(30 - 90c, -40 + 90c)`, with `c = mapRange(p, 0.66, 1)`; tilt `-2.5·smoothstep(0.66–0.72)`; zoom `z = mapRange(p, 0.72, 0.86)`, `scale = 1 + (1.4·max(w / (46·unit), h / (80·unit)) - 1)·z³` where `unit = sceneWidth / 1200`; zoom origin `x = w/2 - 0.446·sceneWidth + (1770 + cabinX)·unit`, `y = h - sceneWidth/2 + 290·unit`; world opacity `1 - mapRange(p, 0.845, 0.875)`; deck and headline `smoothstep(0.90–0.97)`.

- [ ] **Step 4: Run to verify pass** — `npm test`, expected PASS.
- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation/lib/cabinScene.ts tests/aviation/cabinScene.test.ts
git commit -m "add cabin departure scene frame maths"
```

---

### Task 2: Register the preset, headings and sample client

**Files:**
- Modify: `src/packs/aviation/lib/headings.ts` (add `'aviation-cabin'` to `AviationPreset`; add the heading set with `legPrefix: 'DUTY'`)
- Modify: the preset lists (`profile.schema.ts`, `validate-client.mjs` including the `_showcase` list, `new-client.mjs`, `BaseLayout.astro` font map with the same font URL as the other aviation presets)
- Modify: `package.json` (script `"dev:cabin": "CLIENT=_demo-cabin astro dev"`)
- Modify: `scripts/check-aviation-build.mjs` (a `_demo-cabin` entry in `EXPECTATIONS`)
- Create: `clients/_demo-cabin/profile.json`
- Modify: `tests/aviation/careerLog.test.ts`

**Interfaces:**
- Consumes: `getHeadings`, `AviationHeadings`, `check:aviation -- <slug>`.
- Produces: preset `'aviation-cabin'`; sample client `_demo-cabin`.

Heading values (exact copy):

| Block | eyebrow | title |
|---|---|---|
| metrics | Flight record | The numbers that matter first |
| experience | Duty roster | Experience, one posting at a time |
| projects | Special flights | Selected work |
| competencies | Safety and service | Training and languages |
| education | Training record | Education and training |
| contact | Call bell | Get in touch |

`cardTitle: 'Crew ID'`, `cardFrom: 'Joined as'`, `cardTo: 'Now'`.

Sample profile: fictional "Selam Girma" as in the prototype. `profile.role: "Senior Cabin Crew, long-haul"`, `profile.location: "Addis Ababa"`, tagline `"Calm cabins, happy passengers."`. Experience newest first with roles exactly `Senior Cabin Crew` (`2022 – Present`), `Cabin Crew` (`2019 – 2022`), `Cabin Crew` (`2017 – 2019`). Metrics in order: `9` Years flying, `4` Languages, `3` Aircraft types, `42` Destinations. Invented employer names, `seo.title` ending `(sample profile)`, `contact.email: "selam@example.com"`, link URLs on `https://example.com`. Until Task 3, the family renderer shows the identity card above the log for this preset.

- [ ] **Step 1: Add the failing test and check expectations**

```ts
it('returns cabin crew wording', () => {
  const h = getHeadings('aviation-cabin');
  expect(h.eyebrow.contact).toBe('Call bell');
  expect(h.cardTitle).toBe('Crew ID');
  expect(h.legPrefix).toBe('DUTY');
});
```

```js
'_demo-cabin': {
  must: [
    'data-aviation-root', 'data-aviation-card', 'data-aviation-log', 'data-aviation-print-header',
    'Selam Girma', 'Crew ID', 'Cabin Crew, 2017', 'Senior Cabin Crew, 2022',
    'DUTY 01', 'DUTY 03', 'Duty roster', 'Call bell', 'selam@example.com',
  ],
  mustNot: ['WPT 01', 'LEG 01', 'TASK 01', 'Boarding pass', 'Parts order', 'Task card', '<form', 'undefined', 'NaN'],
},
```

- [ ] **Step 2: Run to verify failure** — `npm test`, expected FAIL on the new test.
- [ ] **Step 3: Make the changes listed above**
- [ ] **Step 4: Run to verify pass**

Run: `npm test && CLIENT=_demo-cabin npm run build && npm run check:aviation -- _demo-cabin`
Expected: tests PASS; check prints `aviation build OK`.

- [ ] **Step 5: Commit**

```bash
git add src/packs/aviation src/schema/profile.schema.ts scripts src/components/BaseLayout.astro package.json clients/_demo-cabin tests/aviation/careerLog.test.ts
git commit -m "register aviation-cabin preset with sample client"
```

---

### Task 3: Cabin departure scene

**Files:**
- Create: `src/packs/aviation/scenes/cabin/CabinShell.astro`, `SeatRow.astro`, `CabinScene.astro`
- Modify: `src/themes/AviationFamily.astro` (render `CabinScene` for `aviation-cabin`)
- Modify: `scripts/check-aviation-build.mjs`

**Interfaces:**
- Consumes: `cabinFrame`, `CABIN_STEPS`, `ROW_COUNT`, `rowX`, `EXIT_WINDOW`, `sceneWidth`, `IdentityCard.astro`, `playScene` and `drawStars` (`scenePlayer.ts`), `headlineSize` (`sceneText.ts`).
- Produces:
  - `SeatRow.astro` `Props { index: number; x: number }`, root `<g data-row={index}>` with children hooked as `data-el="shade"`, `"bin"`, `"strip"`, `"belt"`, `"passenger"`
  - `CabinShell.astro` with a default `<slot />` for the rows, and hooks `data-el="lever"` and `data-el="arm"`
  - `CabinScene.astro` `Props { card: IdentityCardData; headings: AviationHeadings; headline: string; line: string; sampleLabel?: string }`, root `<section data-aviation-scene="cabin">` with a `[data-stage]`

Behaviour:
- Markup, layers and colours come from the prototype. The wall is one path filled with `fill-rule="evenodd"`: the outer rectangle plus one rounded-rectangle sub-path per row, so each window is a real opening onto the sky and cloud layers behind the SVG.
- Shades and bins scale from their top edge (`transform-box: fill-box; transform-origin: top`). The door lever turns about a point 12% down its length.
- Layer order, back to front: sky, stars, two cloud layers, the cabin "world", the darkness layer, the cloud deck, the identity card, the tracker, the closing words.
- The zoom and tilt are applied to the world layer as `scale() rotate()` with `transform-origin` set from `frame.zoom`. The stage clips its overflow.
- **Static state is lit.** Without `is-live`: no darkness layer, light strips on, shades closed, bins open, no passengers, door disarmed. Darkness and strip opacities are written only by `render`, and `reset()` removes them.
- Each animation frame: call `cabinFrame` and apply it. The door label text and colour come from `frame.armed`, the seatbelt signs from `frame.beltsOn`, and the DOM is touched only when either flips. The counter shows `frame.rowsBoarded` of 17.
- The tracker has a dark gradient behind it, because the lit cabin wall is pale.
- `@media print`: scene hidden, print header shown.

- [ ] **Step 1: Extend the build check (failing)**

Add to the cabin `must` list: `'data-aviation-scene="cabin"'`, `'data-stage'`, `'data-row="16"'`, `'DISARMED'`, `'Pre-flight'`, `'Calm cabins, happy passengers.'`, `'data-el="arrive" aria-hidden="true"'`. Add `count: { 'data-row="': 17 }`.

Run: `CLIENT=_demo-cabin npm run build && npm run check:aviation -- _demo-cabin`
Expected: FAIL on the scene markers.

- [ ] **Step 2: Build the three components and wire the family renderer**
- [ ] **Step 3: Run to verify pass**

Run: `CLIENT=_demo-cabin npm run build && npm run check:aviation -- _demo-cabin && npm test && npx astro check`
Expected: all pass.

- [ ] **Step 4: Commit**

```bash
git add src/packs/aviation/scenes/cabin src/themes/AviationFamily.astro scripts/check-aviation-build.mjs
git commit -m "add cabin departure scene"
```

---

### Task 4: Showcase entry, CI, docs and visual sign-off

**Files:**
- Modify: `src/lib/clientLoader.ts` (add a `SHOWCASE_DEMOS` entry: `slug: 'aviation-cabin'`, `clientSlug: '_demo-cabin'`, `category: 'Aviation'`, `label: 'Aviation: Cabin crew'`, `audience: 'Cabin crew and pursers'`, `themeName: 'Aviation Cabin Crew: Departure'`, `blurb: 'A cabin prepared for departure, from lights-up to airborne, then a crew-worded career record.'`)
- Modify: `.github/workflows/deploy-pages.yml` (build `CLIENT=_demo-cabin`, then `npm run check:aviation -- _demo-cabin`)
- Modify: `README.md`, `docs/SCHEMA.md` (add the preset row)

- [ ] **Step 1: Make the changes above**
- [ ] **Step 2: Verify builds**

Run: `npm run validate -- _showcase && CLIENT=_showcase npm run build:showcase && CLIENT=_demo-cabin npm run build && npm run check:aviation -- _demo-cabin && npm test`
Expected: every command succeeds.

- [ ] **Step 3: Visual checks against the prototype**

Run `npm run dev:cabin` and compare with the prototype at widths 390px and 1280px, at scroll positions 0, 17, 30, 42, 55, 65, 74, 79, 83, 87 and 100% of the scene. Confirm:
- frames match the prototype, and the tracker is readable over the lit cabin wall;
- at 87% nothing of the cabin is visible, at 390 × 844, 1280 × 720 and 2560 × 700;
- at 80%, at 360px width, `document.documentElement.scrollWidth` equals the viewport width;
- scrolling back from 70% to 60% disarms the door and darkens the seatbelt signs;
- reloading while scrolled to the end shows the airborne state;
- with reduced motion emulated, and with JavaScript disabled, the scene is one static, lit cabin frame followed by the log;
- print preview shows the plain header and the log;
- scrolling through the boarding section on a mid-range phone, or with 4x CPU throttling in browser dev tools, stays smooth. If it does not, write styles only for rows within one screen width of the view.

- [ ] **Step 4: Commit, push and open a pull request**

```bash
git add src/lib/clientLoader.ts .github/workflows/deploy-pages.yml README.md docs/SCHEMA.md
git commit -m "add aviation cabin crew to showcase, CI and docs"
git push -u origin feat/aviation-cabin
```

Open a pull request into `main` titled "Aviation cabin crew theme". Yaba reviews the demo on his phone, ideally with working cabin crew, before this theme is sold.
