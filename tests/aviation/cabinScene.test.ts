import { describe, expect, it } from 'vitest';
import {
  CABIN_BOUNDS,
  CABIN_STEPS,
  EXIT_WINDOW,
  ROW_COUNT,
  cabinFrame,
  cabinStep,
  rowX,
  sceneWidth,
  windowPath,
} from '../../src/packs/aviation/lib/cabinScene';

describe('layout', () => {
  it('places 17 rows 130 apart', () => {
    expect(ROW_COUNT).toBe(17);
    expect(rowX(0)).toBe(-330);
    expect(rowX(16)).toBe(1750);
  });
  it('puts the exit window over the last row', () => {
    expect(EXIT_WINDOW).toEqual({ x: 1770, y: 290, w: 46, h: 80 });
    expect(EXIT_WINDOW.x).toBe(rowX(ROW_COUNT - 1) + 20);
  });
  it('draws each window as a rounded opening beside its seat', () => {
    expect(windowPath(0)).toBe(
      'M-315 250H-305Q-287 250 -287 268V312Q-287 330 -305 330H-315Q-333 330 -333 312V268Q-333 250 -315 250Z',
    );
  });
  it('centres the exit window on the last row\'s opening', () => {
    // The last opening runs from x 1747 to 1793 and y 250 to 330.
    expect(windowPath(ROW_COUNT - 1)).toContain('Q1793 250 1793 268');
    expect(windowPath(ROW_COUNT - 1)).toContain('Q1747 330 1747 312');
    expect(EXIT_WINDOW.x).toBe((1747 + 1793) / 2);
    expect(EXIT_WINDOW.y).toBe((250 + 330) / 2);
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
  it('stays on a step until the next threshold', () => {
    expect(cabinStep(0.099)).toBe(0);
    expect(cabinStep(0.239)).toBe(1);
    expect(cabinStep(0.639)).toBe(2);
    expect(cabinStep(0.699)).toBe(3);
    expect(cabinStep(1)).toBe(4);
  });
  it('names five steps', () => {
    expect([...CABIN_STEPS]).toEqual(['Pre-flight', 'Cabin ready', 'Boarding', 'Doors armed', 'Airborne']);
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
  it('shows the card and the hint, and nothing of the flight, at the start', () => {
    const f = cabinFrame(0, 390, 780);
    expect(f.cardOut).toBe(0);
    expect(f.hintOpacity).toBeCloseTo(0.9);
    expect(f.hudOpacity).toBe(0);
    expect(f.cabinX).toBe(0);
    expect(f.lever).toBe(0);
    expect(f.dawn).toBe(0);
    expect(f.day).toBe(0);
    expect(f.stars).toBe(1);
    expect(f.clouds).toHaveLength(2);
    expect(f.clouds.every((c) => c.opacity === 0)).toBe(true);
    expect(f.tilt).toBe(0);
    expect(f.deck).toBe(0);
    expect(f.arrive).toBe(0);
    expect(f.step).toBe(0);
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
  it('shows nothing but sky at full zoom: every corner of the stage looks through the glass', () => {
    // The glass is the window opening less the half of the frame's stroke that
    // overlaps it: 41 x 75 units with corners of radius 15.5, centred on EXIT_WINDOW.
    const seenThroughGlass = (x: number, y: number) => {
      const ax = Math.abs(x);
      const ay = Math.abs(y);
      if (ax > 20.5 || ay > 37.5) return false;
      if (ax <= 5 || ay <= 22) return true;
      return (ax - 5) ** 2 + (ay - 22) ** 2 <= 15.5 ** 2;
    };
    const sizes = [[390, 844], [390, 780], [360, 640], [768, 1024], [1280, 720], [1920, 1080], [2560, 700]];
    for (const [w, h] of sizes) {
      const f = cabinFrame(0.86, w, h);
      const unit = sceneWidth(w, h) / 1200;
      // The cabin is drawn scaled and tilted about the window, so undo both.
      const angle = (-f.tilt * Math.PI) / 180;
      for (const [sx, sy] of [[0, 0], [w, 0], [0, h], [w, h]]) {
        const dx = (sx - f.zoom.originX) / (unit * f.zoom.scale);
        const dy = (sy - f.zoom.originY) / (unit * f.zoom.scale);
        const x = dx * Math.cos(angle) - dy * Math.sin(angle);
        const y = dx * Math.sin(angle) + dy * Math.cos(angle);
        expect(seenThroughGlass(x, y), `${w}x${h} corner ${sx},${sy}`).toBe(true);
      }
    }
  });
  it('never shows where the cabin stops, on any screen shape', () => {
    // Phones, desktops, an ultrawide, and monitors turned on their side.
    const sizes = [[390, 844], [1280, 720], [2560, 700], [3440, 1440], [5120, 1440], [1080, 1920], [1440, 2560], [2160, 3840]];
    for (const [w, h] of sizes) {
      const unit = sceneWidth(w, h) / 1200;
      // Before the walk, after it, and tilted nose-up just before the push.
      for (const p of [0, 0.6, 0.72]) {
        const f = cabinFrame(p, w, h);
        const angle = (-f.tilt * Math.PI) / 180;
        for (const [sx, sy] of [[0, 0], [w, 0], [0, h], [w, h]]) {
          // The stage corner in the cabin's own units, undoing the tilt about the window.
          const dx = (sx - f.zoom.originX) / unit;
          const dy = (sy - f.zoom.originY) / unit;
          const x = EXIT_WINDOW.x + dx * Math.cos(angle) - dy * Math.sin(angle);
          const y = EXIT_WINDOW.y + dx * Math.sin(angle) + dy * Math.cos(angle);
          const where = `${w}x${h} at ${p}, corner ${sx},${sy}`;
          expect(x, where).toBeGreaterThanOrEqual(CABIN_BOUNDS.left);
          expect(x, where).toBeLessThanOrEqual(CABIN_BOUNDS.right);
          expect(y, where).toBeGreaterThanOrEqual(CABIN_BOUNDS.top);
          expect(y, where).toBeLessThanOrEqual(CABIN_BOUNDS.bottom);
        }
      }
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
  it('gives finite numbers for a stage with no size', () => {
    const f = cabinFrame(0.8, 0, 0);
    expect(Number.isFinite(f.zoom.scale)).toBe(true);
    expect(Number.isFinite(f.zoom.originX)).toBe(true);
    expect(Number.isFinite(f.zoom.originY)).toBe(true);
  });
});

// The approved sequence: which beat owns which part of the scroll. These pin
// the windows themselves, so a moved or stretched beat fails here.
describe('cabinFrame timings', () => {
  const at = (p: number) => cabinFrame(p, 390, 780);

  it('takes the card and the hint away, and brings the tracker in, before the lights', () => {
    expect(at(0.03).cardOut).toBe(0);
    expect(at(0.08).cardOut).toBeCloseTo(0.5);
    expect(at(0.13).cardOut).toBe(1);
    expect(at(0.02).hintOpacity).toBeCloseTo(0.45);
    expect(at(0.04).hintOpacity).toBe(0);
    expect(at(0.08).hudOpacity).toBe(0);
    expect(at(0.11).hudOpacity).toBeCloseTo(0.5);
    expect(at(0.14).hudOpacity).toBe(1);
  });
  it('brings the lights up between 0.10 and 0.22, row by row from the back', () => {
    expect(at(0.1).darkness).toBeCloseTo(0.78);
    expect(at(0.16).darkness).toBeCloseTo(0.39);
    expect(at(0.22).darkness).toBeCloseTo(0);
    expect(at(0.1).rows[0].strip).toBe(0);
    expect(at(0.106).rows[0].strip).toBeCloseTo(0.5);
    expect(at(0.112).rows[0].strip).toBe(1);
    expect(at(0.196).rows[16].strip).toBeCloseTo(0);
    expect(at(0.202).rows[16].strip).toBeCloseTo(0.5);
    expect(at(0.208).rows[16].strip).toBeCloseTo(1);
  });
  it('walks the aisle between 0.24 and 0.60', () => {
    expect(at(0.24).cabinX).toBe(0);
    expect(at(0.42).cabinX).toBeCloseTo(-662.5);
    expect(at(0.6).cabinX).toBe(-1325);
    expect(at(0.24).rowsBoarded).toBe(0);
    expect(at(0.42).rowsBoarded).toBe(10);
    expect(at(0.6).rowsBoarded).toBe(17);
  });
  it('seats a row, then closes its bin, then lifts its shade', () => {
    // At 0.42 the wave is at x = 940, so the rows around it are mid-change.
    const f = at(0.42);
    expect(f.rows[10].boarded).toBeCloseTo(0.25);
    expect(f.rows[10].binScale).toBeCloseTo(0.12);
    expect(f.rows[9].boarded).toBe(1);
    // Row 9 is 100 units behind the wave: 40% through its bin closing (eased to 0.352).
    expect(f.rows[9].binScale).toBeCloseTo(0.12 + 0.88 * 0.352);
    expect(f.rows[9].shadeScale).toBeCloseTo(1);
    // Row 8 is 230 behind: bin shut, shade 75% of the way up (eased to 0.84375).
    expect(f.rows[8].binScale).toBeCloseTo(1);
    expect(f.rows[8].shadeScale).toBeCloseTo(1 - 0.92 * 0.84375);
    expect(f.rows[7].shadeScale).toBeCloseTo(0.08);
  });
  it('turns the door lever between 0.61 and 0.64', () => {
    expect(at(0.61).lever).toBe(0);
    expect(at(0.625).lever).toBeCloseTo(-45);
    expect(at(0.64).lever).toBeCloseTo(-90);
    expect(at(0.639).armed).toBe(false);
    expect(at(0.659).beltsOn).toBe(false);
  });
  it('moves from night to dawn while boarding and to day after take-off', () => {
    expect(at(0.26).dawn).toBe(0);
    expect(at(0.39).dawn).toBeCloseTo(0.5);
    expect(at(0.52).dawn).toBe(1);
    expect(at(0.26).stars).toBe(1);
    expect(at(0.355).stars).toBeCloseTo(0.5);
    expect(at(0.45).stars).toBe(0);
    expect(at(0.72).day).toBe(0);
    expect(at(0.79).day).toBeCloseTo(0.5);
    expect(at(0.86).day).toBe(1);
  });
  it('keeps the take-off out of the boarding', () => {
    const f = at(0.64);
    expect(f.tilt).toBe(0);
    expect(f.zoom.scale).toBe(1);
    expect(f.worldOpacity).toBe(1);
    expect(f.day).toBe(0);
    expect(f.deck).toBe(0);
    expect(f.arrive).toBe(0);
    expect(f.clouds.every((c) => c.opacity === 0)).toBe(true);
  });
  it('tilts nose-up between 0.66 and 0.72 and brings the clouds past the windows', () => {
    expect(at(0.66).tilt).toBe(0);
    expect(at(0.69).tilt).toBeCloseTo(-1.25);
    expect(at(0.72).tilt).toBeCloseTo(-2.5);
    const [far, near] = at(0.83).clouds;
    expect(at(0.68).clouds[0].opacity).toBe(0);
    expect(at(0.71).clouds[0].opacity).toBeCloseTo(0.5);
    expect(at(0.74).clouds[0].opacity).toBe(1);
    expect(at(0.7).clouds[1].opacity).toBe(0);
    expect(at(0.73).clouds[1].opacity).toBeCloseTo(0.5);
    expect(at(0.76).clouds[1].opacity).toBe(1);
    expect(far.x).toBeCloseTo(20 - 60 * 0.5);
    expect(far.y).toBeCloseTo(-20 + 50 * 0.5);
    expect(near.x).toBeCloseTo(30 - 90 * 0.5);
    expect(near.y).toBeCloseTo(-40 + 90 * 0.5);
  });
  it('pushes through the window between 0.72 and 0.86, slowly at first', () => {
    const full = at(0.86).zoom.scale;
    expect(at(0.72).zoom.scale).toBe(1);
    expect(at(0.79).zoom.scale).toBeCloseTo(1 + (full - 1) * 0.125);
    expect(at(1).zoom.scale).toBe(full);
  });
  it('zooms no further than the window needs to fill the view', () => {
    // The approved scale: the window 1.4 times the size of the stage. It grows
    // only where the window sits off-centre and its rounded corners would show.
    for (const [w, h] of [[390, 780], [390, 664], [360, 640], [320, 568], [768, 1024], [1280, 720], [2560, 700]]) {
      const unit = sceneWidth(w, h) / 1200;
      const approved = 1.4 * Math.max(w / (46 * unit), h / (80 * unit));
      const full = cabinFrame(0.86, w, h).zoom.scale;
      expect(full, `${w}x${h}`).toBeGreaterThanOrEqual(approved);
      // Phones need up to 28% more than the approved scale.
      expect(full, `${w}x${h}`).toBeLessThan(approved * 1.3);
    }
    // A wide desktop window needs no more than the approved scale.
    const unit = sceneWidth(2560, 700) / 1200;
    expect(cabinFrame(0.86, 2560, 700).zoom.scale).toBeCloseTo(1.4 * (2560 / (46 * unit)));
  });
  it('aims the zoom at the exit window', () => {
    // Scene width 1380.6 on a 390 x 780 stage, so one unit is 1.1505px.
    const f = at(0.8);
    expect(f.zoom.originX).toBeCloseTo(195 - 0.446 * 1380.6 + (1770 - 1325) * 1.1505);
    expect(f.zoom.originY).toBeCloseTo(780 - 1380.6 / 2 + 290 * 1.1505);
    // Before the walk the window is far off to the right.
    expect(at(0).zoom.originX).toBeCloseTo(195 - 0.446 * 1380.6 + 1770 * 1.1505);
  });
  it('fades the cabin out as the window fills the view', () => {
    expect(at(0.845).worldOpacity).toBe(1);
    expect(at(0.86).worldOpacity).toBeCloseTo(0.5);
    expect(at(0.875).worldOpacity).toBe(0);
  });
  it('brings the closing frame in between 0.90 and 0.97', () => {
    expect(at(0.9).deck).toBe(0);
    expect(at(0.935).deck).toBeCloseTo(0.5);
    expect(at(0.97).deck).toBe(1);
    expect(at(0.935).arrive).toBeCloseTo(0.5);
  });
});
