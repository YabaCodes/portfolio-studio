import { describe, expect, it } from 'vitest';
import { PANELS, cameraAt, hangarFrame } from '../../src/packs/aviation/lib/hangarScene';

describe('PANELS', () => {
  it('lists the four checks in order, each starting after the one before has finished', () => {
    expect(PANELS.map((panel) => panel.name)).toEqual(['Engine', 'Hydraulics', 'Nose gear', 'Avionics']);
    expect(PANELS.map((panel) => panel.start)).toEqual([0.24, 0.36, 0.5, 0.58]);
    for (let i = 1; i < PANELS.length; i++) {
      expect(PANELS[i].start).toBeGreaterThanOrEqual(PANELS[i - 1].start + 0.05);
    }
  });
});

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
  it('stays at the ends for progress outside 0 to 1', () => {
    expect(cameraAt(-0.2)).toBe(30);
    expect(cameraAt(1.4)).toBe(840);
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
  it('shows the card and the hint, and nothing of the ending, at the start', () => {
    const f = hangarFrame(0, 390, 780, 12);
    expect(f.cardOut).toBe(0);
    expect(f.hintOpacity).toBeCloseTo(0.9);
    expect(f.hudOpacity).toBe(0);
    expect(f.camera).toBe(30);
    expect(f.hangarX).toBe(0);
    expect(f.planeX).toBe(0);
    expect(f.worldY).toBe(0);
    expect(f.stamp.opacity).toBe(0);
    expect(f.tug.opacity).toBe(0);
    expect(f.tug.x).toBe(700);
    expect(f.dawn).toBe(0);
    expect(f.day).toBe(0);
    expect(f.stars).toBe(1);
    expect(f.deck).toBe(0);
    expect(f.arrive).toBe(0);
    expect(f.away.opacity).toBe(0);
  });
  it('switches the lamps on one after another, from the tail', () => {
    const f = hangarFrame(0.13, 390, 780, 12);
    expect(f.lamps[0]).toBe(1);
    expect(f.lamps[3]).toBeGreaterThan(0);
    expect(f.lamps[3]).toBeLessThan(1);
    expect(f.lamps[11]).toBe(0);
  });
  it('has the lights on before the first check', () => {
    const f = hangarFrame(0.23, 390, 780, 12);
    expect(f.darkness).toBeCloseTo(0);
    expect(f.lamps.every((l) => l === 1)).toBe(true);
    expect(f.trackerText).toBe('Lights on');
  });
  it('gives no lamps for a hangar without any', () => {
    expect(hangarFrame(0.5, 390, 780, 0).lamps).toEqual([]);
  });
  it('is mid-check on the engine at 0.265', () => {
    const s = hangarFrame(0.265, 390, 780, 12).panels[0];
    expect(s.done).toBe(false);
    expect(s.light).toBeGreaterThan(0.9);
    expect(s.coverX).toBeLessThan(0);
  });
  it('closes the cover and puts the light out once a panel is checked', () => {
    const s = hangarFrame(0.30, 390, 780, 12).panels[0];
    expect(s.done).toBe(true);
    expect(s.check).toBe(1);
    expect(s.coverX).toBeCloseTo(0);
    expect(s.light).toBe(0);
  });
  it('names the next open panel', () => {
    expect(hangarFrame(0.30, 390, 780, 12).trackerText).toBe('Hydraulics');
    expect(hangarFrame(0.30, 390, 780, 12).tasksDone).toBe(1);
    expect(hangarFrame(0.30, 390, 780, 12).trackerDots).toBe(1);
    expect(hangarFrame(0.45, 390, 780, 12).trackerText).toBe('Nose gear');
    expect(hangarFrame(0.56, 390, 780, 12).trackerText).toBe('Avionics');
  });
  it('reopens a panel when scrolled back', () => {
    expect(hangarFrame(0.30, 390, 780, 12).panels[0].done).toBe(true);
    const back = hangarFrame(0.20, 390, 780, 12).panels[0];
    expect(back.done).toBe(false);
    expect(back.check).toBe(0);
    expect(back.light).toBe(0);
    expect(back.coverX).toBeCloseTo(-(PANELS[0].hole.w + 8));
  });
  it('lands the stamp after the last check', () => {
    expect(hangarFrame(0.64, 390, 780, 12).trackerText).toBe('Sign-off');
    expect(hangarFrame(0.64, 390, 780, 12).trackerDots).toBe(4);
    const f = hangarFrame(0.72, 390, 780, 12);
    expect(f.stamp.opacity).toBe(1);
    expect(f.stamp.scale).toBeCloseTo(1);
    expect(f.trackerText).toBe('Released');
    expect(f.trackerDots).toBe(5);
  });
  it('drops the stamp in from large', () => {
    const f = hangarFrame(0.66, 390, 780, 12);
    expect(f.stamp.opacity).toBe(0);
    expect(f.stamp.scale).toBeCloseTo(2.4);
    const mid = hangarFrame(0.68, 390, 780, 12);
    expect(mid.stamp.scale).toBeGreaterThan(1);
    expect(mid.stamp.scale).toBeLessThan(1.4);
  });
  it('brings the tug to the nose gear before the tow', () => {
    const f = hangarFrame(0.79, 390, 780, 12);
    expect(f.tug.x).toBeCloseTo(0);
    expect(f.tug.opacity).toBe(1);
    expect(f.hangarX).toBe(0);
  });
  it('is correct at the end without earlier frames', () => {
    const f = hangarFrame(1, 390, 780, 12);
    expect(f.panels.every((s) => s.done)).toBe(true);
    expect(f.tasksDone).toBe(4);
    expect(f.stamp.opacity).toBe(0);
    expect(f.hangarX).toBe(-3300);
    expect(f.planeX).toBe(1700);
    expect(f.deck).toBe(1);
    expect(f.arrive).toBe(1);
    expect(f.darkness).toBe(0);
    expect(f.lamps.every((l) => l === 1)).toBe(true);
    expect(f.cardOut).toBe(1);
    expect(f.day).toBe(1);
    expect(f.stars).toBe(0);
    expect(f.worldY).toBeCloseTo(780 * 1.05);
    expect(f.trackerText).toBe('Released');
    expect(f.trackerDots).toBe(5);
  });
  it('scales the departure to the stage', () => {
    const f = hangarFrame(1, 1280, 800, 12);
    expect(f.away.x).toBeCloseTo(1280 * 0.64);
    expect(f.away.y).toBeCloseTo(800 * 0.52);
    expect(f.away.scale).toBeCloseTo(0.75);
    expect(f.away.opacity).toBe(1);
  });
  it('gives finite numbers for a stage with no size', () => {
    const f = hangarFrame(0.5, 0, 0, 12);
    expect(Number.isFinite(f.worldY)).toBe(true);
    expect(Number.isFinite(f.away.x)).toBe(true);
  });
});

// The approved sequence: which beat owns which part of the scroll. These pin
// the windows themselves, so a moved or stretched beat fails here.
describe('hangarFrame timings', () => {
  const at = (p: number) => hangarFrame(p, 390, 780, 12);

  it('gives each check 0.05 of the scroll', () => {
    PANELS.forEach((panel, index) => {
      expect(at(panel.start).panels[index].check).toBe(0);
      expect(at(panel.start + 0.025).panels[index].check).toBeCloseTo(0.5);
      expect(at(panel.start + 0.049).panels[index].done).toBe(false);
      expect(at(panel.start + 0.05).panels[index].done).toBe(true);
    });
  });
  it('keeps the view still on a panel for the whole of its check', () => {
    const stops = [30, 355, 840, 840];
    PANELS.forEach((panel, index) => {
      expect(cameraAt(panel.start)).toBe(stops[index]);
      expect(cameraAt(panel.start + 0.025)).toBe(stops[index]);
      expect(cameraAt(panel.start + 0.05)).toBe(stops[index]);
    });
  });
  it('walks between the stops at the set moments', () => {
    expect(cameraAt(0.3)).toBe(30);
    expect(cameraAt(0.33)).toBeCloseTo(192.5);
    expect(cameraAt(0.36)).toBe(355);
    expect(cameraAt(0.42)).toBe(355);
    expect(cameraAt(0.46)).toBeCloseTo(597.5);
    expect(cameraAt(0.5)).toBe(840);
  });
  it('changes the tracker text at 0.12, 0.24 and 0.70', () => {
    expect(at(0.119).trackerText).toBe('Aircraft in');
    expect(at(0.12).trackerText).toBe('Lights on');
    expect(at(0.239).trackerText).toBe('Lights on');
    expect(at(0.24).trackerText).toBe('Engine');
    expect(at(0.699).trackerText).toBe('Sign-off');
    expect(at(0.699).trackerDots).toBe(4);
    expect(at(0.7).trackerText).toBe('Released');
    expect(at(0.7).trackerDots).toBe(5);
  });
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
  it('turns the lights on between 0.10 and 0.21', () => {
    expect(at(0.1).darkness).toBeCloseTo(0.8);
    expect(at(0.155).darkness).toBeCloseTo(0.4);
    expect(at(0.21).darkness).toBeCloseTo(0);
    expect(at(0.1).lamps[0]).toBe(0);
    expect(at(0.115).lamps[0]).toBe(1);
    expect(at(0.188).lamps[11]).toBe(0);
    expect(at(0.1955).lamps[11]).toBeCloseTo(0.5);
    expect(at(0.203).lamps[11]).toBe(1);
  });
  it('keeps the ending out of the inspection', () => {
    const f = at(0.6);
    expect(f.dawn).toBe(0);
    expect(f.day).toBe(0);
    expect(f.stars).toBe(1);
    expect(f.worldY).toBe(0);
    expect(f.deck).toBe(0);
    expect(f.arrive).toBe(0);
    expect(f.hangarX).toBe(0);
    expect(f.planeX).toBe(0);
    expect(f.tug.opacity).toBe(0);
    expect(f.tug.x).toBe(700);
    expect(f.away.opacity).toBe(0);
    expect(f.stamp.opacity).toBe(0);
  });
  it('holds the stamp from 0.70 to 0.78 and clears it by 0.82', () => {
    expect(at(0.66).stamp.opacity).toBe(0);
    expect(at(0.68).stamp.opacity).toBeCloseTo(0.5);
    expect(at(0.7).stamp.opacity).toBe(1);
    expect(at(0.7).stamp.scale).toBeCloseTo(1);
    expect(at(0.78).stamp.opacity).toBe(1);
    expect(at(0.8).stamp.opacity).toBeCloseTo(0.5);
    expect(at(0.82).stamp.opacity).toBe(0);
  });
  it('brings the tug in only after the sign-off', () => {
    expect(at(0.72).tug.opacity).toBe(0);
    expect(at(0.72).tug.x).toBe(700);
    expect(at(0.73).tug.opacity).toBeCloseTo(0.5);
    expect(at(0.74).tug.opacity).toBe(1);
    expect(at(0.755).tug.x).toBeCloseTo(350);
    expect(at(0.79).tug.x).toBeCloseTo(0);
  });
  it('tows out from 0.80 and lets the aircraft roll from 0.89', () => {
    expect(at(0.8).hangarX).toBe(0);
    expect(at(0.855).hangarX).toBeCloseTo(-1650);
    expect(at(0.91).hangarX).toBe(-3300);
    expect(at(0.89).planeX).toBe(0);
    expect(at(0.925).planeX).toBeCloseTo(425);
    expect(at(0.96).planeX).toBe(1700);
  });
  it('moves from night to dawn to day in order', () => {
    expect(at(0.7).dawn).toBeCloseTo(0.5);
    expect(at(0.8).dawn).toBe(1);
    expect(at(0.68).stars).toBeCloseTo(0.5);
    expect(at(0.76).stars).toBe(0);
    expect(at(0.84).day).toBe(0);
    expect(at(0.89).day).toBeCloseTo(0.5);
    expect(at(0.94).day).toBe(1);
  });
  it('drops the ground and brings the closing frame in at the end', () => {
    expect(at(0.88).worldY).toBe(0);
    expect(at(0.925).worldY).toBeCloseTo(780 * 1.05 * 0.5);
    expect(at(0.97).worldY).toBeCloseTo(780 * 1.05);
    expect(at(0.9).deck).toBe(0);
    expect(at(0.935).deck).toBeCloseTo(0.5);
    expect(at(0.97).deck).toBe(1);
    expect(at(0.89).away.opacity).toBe(0);
    expect(at(0.91).away.opacity).toBeCloseTo(0.5);
    expect(at(0.93).away.opacity).toBe(1);
    expect(at(0.945).away.x).toBeCloseTo(390 * (0.22 + 0.42 * 0.5));
    expect(at(0.945).away.scale).toBeCloseTo(0.875);
  });
});
