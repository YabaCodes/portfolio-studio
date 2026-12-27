import { describe, expect, it } from 'vitest';
import {
  NETWORK,
  ROUTE,
  fibonacciSphere,
  homeLabel,
  isBrightDot,
  latLon,
  project,
  routeAt,
  slerp,
  viewFor,
} from '../../src/packs/aviation/lib/globe';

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
  it('stays on the sphere for identical points', () => {
    const a = latLon(10, 10);
    expect(len(slerp(a, a, 0.5))).toBeCloseTo(1);
  });
  it('takes the short way between points more than a quarter turn apart', () => {
    const mid = slerp(latLon(0, -60), latLon(0, 60), 0.5);
    expect(mid[0]).toBeCloseTo(0);
    expect(mid[2]).toBeCloseTo(1);
  });
});

describe('fibonacciSphere', () => {
  it('returns n unit vectors', () => {
    const pts = fibonacciSphere(2600);
    expect(pts).toHaveLength(2600);
    expect(len(pts[1300])).toBeCloseTo(1);
  });
  it('returns nothing for a count of zero', () => {
    expect(fibonacciSphere(0)).toEqual([]);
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
  it('keeps every number finite on a stage with no size', () => {
    const view = viewFor(latLon(0, 0), 0, 0, 1);
    expect(view.r).toBeGreaterThan(0);
    const q = project(latLon(20, 30), view);
    expect([q.x, q.y, q.z].every(Number.isFinite)).toBe(true);
  });
  it('puts north above the centre and east to its right', () => {
    const view = viewFor(latLon(0, 0), 400, 400, 1);
    expect(project(latLon(30, 0), view).y).toBeLessThan(view.cy);
    expect(project(latLon(0, 30), view).x).toBeGreaterThan(view.cx);
  });
  it('lifts a point away from the surface', () => {
    const view = viewFor(latLon(0, 0), 400, 400, 1);
    const flat = project(latLon(0, 30), view);
    const lifted = project(latLon(0, 30), view, 1.1);
    expect(lifted.x - view.cx).toBeCloseTo((flat.x - view.cx) * 1.1);
  });
  it('grows with zoom', () => {
    const c = latLon(0, 0);
    expect(viewFor(c, 390, 780, 1.9).r).toBeCloseTo(viewFor(c, 390, 780, 1).r * 1.9);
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
  it('leaves a location of exactly 24 characters alone', () => {
    expect(homeLabel('abcdefghijklmnopqrstuvwx')).toBe('ABCDEFGHIJKLMNOPQRSTUVWX');
  });
});

describe('ROUTE and NETWORK', () => {
  it('runs supplier, two hubs, home', () => {
    expect(ROUTE.map((stop) => stop.name)).toEqual(['SUPPLIER', 'HUB', 'HUB', 'HOME']);
    expect(ROUTE[0].v[1]).toBeCloseTo(latLon(50, -72)[1]);
    expect(ROUTE[3].v[0]).toBeCloseTo(latLon(9, 44)[0]);
  });
  it('joins every other station to a stop on the route', () => {
    expect(NETWORK).toHaveLength(11);
    expect(NETWORK.every((link) => link.to >= 0 && link.to <= 3)).toBe(true);
    expect(len(NETWORK[0].v)).toBeCloseTo(1);
  });
});

describe('routeAt', () => {
  it('starts at the supplier and ends at home', () => {
    expect(routeAt(0)).toMatchObject({ leg: 0, t: 0 });
    expect(routeAt(0).v[1]).toBeCloseTo(ROUTE[0].v[1]);
    expect(routeAt(3)).toMatchObject({ leg: 2, t: 1 });
    expect(routeAt(3).v[0]).toBeCloseTo(ROUTE[3].v[0]);
  });
  it('is part-way along the second leg at 1.5', () => {
    const at = routeAt(1.5);
    expect(at.leg).toBe(1);
    expect(at.t).toBeCloseTo(0.5);
    expect(len(at.v)).toBeCloseTo(1);
  });
  it('clamps progress outside the route', () => {
    expect(routeAt(-1)).toMatchObject({ leg: 0, t: 0 });
    expect(routeAt(9)).toMatchObject({ leg: 2, t: 1 });
  });
});

describe('isBrightDot', () => {
  it('lights some dots and not others, the same way every time', () => {
    const dots = fibonacciSphere(2600);
    const bright = dots.filter(isBrightDot).length;
    expect(bright).toBeGreaterThan(400);
    expect(bright).toBeLessThan(2200);
    expect(dots.filter(isBrightDot).length).toBe(bright);
  });
});
