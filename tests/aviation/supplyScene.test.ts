import { describe, expect, it } from 'vitest';
import { SUPPLY_STEPS, countdown, supplyFrame, supplyStep } from '../../src/packs/aviation/lib/supplyScene';

describe('supplyStep', () => {
  it('uses the spec thresholds', () => {
    expect(supplyStep(0)).toBe(0);
    expect(supplyStep(0.14)).toBe(1);
    expect(supplyStep(0.62)).toBe(2);
    expect(supplyStep(0.74)).toBe(3);
    expect(supplyStep(0.82)).toBe(4);
  });
  it('stays on a step until its threshold', () => {
    expect(supplyStep(0.139)).toBe(0);
    expect(supplyStep(0.619)).toBe(1);
    expect(supplyStep(0.739)).toBe(2);
    expect(supplyStep(0.819)).toBe(3);
    expect(supplyStep(1)).toBe(4);
  });
  it('names five steps', () => {
    expect(SUPPLY_STEPS).toEqual(['Part required', 'In transit', 'Arrived', 'Fitted', 'Released']);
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
  it('pads hours and minutes', () => {
    expect(countdown(0.739)).toMatch(/^00:0\d$/);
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
  it('keeps the part, the cart and the departing aircraft out of the first frame', () => {
    const f = supplyFrame(0, 390, 780);
    expect(f.part.opacity).toBe(0);
    expect(f.crateX).toBe(-760);
    expect(f.away.opacity).toBe(0);
    expect(f.gapOpacity).toBe(1);
    expect(f.markOpacity).toBe(1);
    expect(f.step).toBe(0);
    expect(f.clock).toBe('19:00');
  });
  it('shows the globe mid-journey with the hangar out of view', () => {
    const f = supplyFrame(0.42, 390, 780);
    expect(f.globeOpacity).toBe(1);
    expect(f.worldY).toBeCloseTo(780 * 1.05);
    expect(f.routeProgress).toBeGreaterThan(1);
    expect(f.routeProgress).toBeLessThan(2);
  });
  it('zooms into the globe as the part reaches home', () => {
    expect(supplyFrame(0.42, 390, 780).globeZoom).toBe(1);
    expect(supplyFrame(0.7, 390, 780).globeZoom).toBeCloseTo(1.9);
    expect(supplyFrame(0.6, 390, 780).routeProgress).toBeCloseTo(3);
  });
  it('is back in the hangar for the fitting', () => {
    const f = supplyFrame(0.72, 390, 780);
    expect(f.worldY).toBeCloseTo(0);
    expect(f.globeOpacity).toBe(0);
    expect(f.crateX).toBeCloseTo(0);
    expect(f.fitted).toBe(false);
  });
  it('lifts the part from the cart in an arc', () => {
    const start = supplyFrame(0.714, 390, 780).part;
    const mid = supplyFrame(0.725, 390, 780).part;
    expect(start.opacity).toBe(1);
    expect(mid.x).toBeGreaterThan(468);
    expect(mid.x).toBeLessThan(535);
    expect(mid.y).toBeLessThan(413);
  });
  it('flips to fitted at 0.74', () => {
    expect(supplyFrame(0.74, 390, 780).fitted).toBe(true);
    expect(supplyFrame(0.74, 390, 780).part.x).toBeCloseTo(535);
    expect(supplyFrame(0.74, 390, 780).part.y).toBeCloseTo(413);
  });
  it('hides the gap and the part once fitted, then the marker', () => {
    const f = supplyFrame(0.76, 390, 780);
    expect(f.gapOpacity).toBe(0);
    expect(f.part.opacity).toBe(0);
    expect(f.markOpacity).toBe(1);
    expect(supplyFrame(0.81, 390, 780).markOpacity).toBeCloseTo(0);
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
  it('places the departing aircraft by stage size', () => {
    const f = supplyFrame(1, 1000, 800);
    expect(f.away.opacity).toBe(1);
    expect(f.away.x).toBeCloseTo(640);
    expect(f.away.y).toBeCloseTo(416);
    expect(f.away.scale).toBeCloseTo(0.75);
    expect(f.worldY).toBeCloseTo(840);
  });
  it('stays finite and in range outside 0 to 1', () => {
    for (const p of [-0.5, 1.5]) {
      const f = supplyFrame(p, 390, 780);
      const numbers = [f.cardOut, f.hintOpacity, f.hudOpacity, f.worldY, f.globeOpacity, f.routeProgress, f.dawn, f.day, f.stars];
      expect(numbers.every(Number.isFinite)).toBe(true);
    }
    expect(supplyFrame(-0.5, 390, 780).cardOut).toBe(0);
    expect(supplyFrame(1.5, 390, 780).arrive).toBe(1);
  });
});
