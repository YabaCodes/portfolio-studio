import { describe, expect, it } from 'vitest';
import { canPlayScene, clamp01, isLineClipped, mapRange, phaseAt, pilotFrame, scrollProgress, smoothstep,
  restoresScroll,
} from '../../src/packs/aviation/lib/sceneMath';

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

describe('scrollProgress', () => {
  // A 5200px track holding an 800px stage leaves 4400px of scroll.
  it('is 0 until the track reaches the pin line', () => {
    expect(scrollProgress(300, 0, 5200, 800)).toBe(0);
    expect(scrollProgress(0, 0, 5200, 800)).toBe(0);
  });
  it('runs to 1 as the track scrolls past', () => {
    expect(scrollProgress(-2200, 0, 5200, 800)).toBe(0.5);
    expect(scrollProgress(-4400, 0, 5200, 800)).toBe(1);
    expect(scrollProgress(-9000, 0, 5200, 800)).toBe(1);
  });
  it('starts from the pin line when the stage sticks below a top bar', () => {
    expect(scrollProgress(50, 50, 5200, 800)).toBe(0);
    expect(scrollProgress(-2150, 50, 5200, 800)).toBe(0.5);
  });
  it('stays at the gate when the track is no taller than the stage', () => {
    expect(scrollProgress(-100, 0, 800, 800)).toBe(0);
  });
});

describe('canPlayScene', () => {
  it('plays on phones held upright and on larger screens', () => {
    expect(canPlayScene(false, 568)).toBe(true);
    expect(canPlayScene(false, 800)).toBe(true);
  });
  it('stays on the static frame when the screen is too short for the scene', () => {
    // A phone on its side: the headline would sit on top of the aircraft.
    expect(canPlayScene(false, 390)).toBe(false);
    expect(canPlayScene(false, 479)).toBe(false);
  });
  it('stays on the static frame with reduced motion', () => {
    expect(canPlayScene(true, 800)).toBe(false);
  });
});

describe('isLineClipped', () => {
  it('is false when the whole line fits', () => {
    expect(isLineClipped(120, 120, 700, 800)).toBe(false);
  });
  it('is true when the line clamp cut the text', () => {
    expect(isLineClipped(240, 172, 700, 800)).toBe(true);
  });
  it('is true when the text runs past the bottom of the stage', () => {
    expect(isLineClipped(172, 172, 499, 480)).toBe(true);
  });
});

describe('restoresScroll', () => {
  it('is true when the browser brings back a saved scroll position', () => {
    expect(restoresScroll('reload')).toBe(true);
    expect(restoresScroll('back_forward')).toBe(true);
  });

  it('is false for a first visit, a prerender, or an unknown navigation', () => {
    expect(restoresScroll('navigate')).toBe(false);
    expect(restoresScroll('prerender')).toBe(false);
    expect(restoresScroll(undefined)).toBe(false);
  });
});
