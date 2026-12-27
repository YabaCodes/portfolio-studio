/**
 * Per-frame numbers for the supply chain scene: one spare part travels from a
 * supplier to a grounded aircraft, is fitted, and the aircraft flies again.
 *
 * `supplyFrame` is a pure function of scroll progress and stage size, so any
 * frame is correct on its own (a page reloaded at the end of the scene shows
 * the released state without having played the frames before it).
 */
import { mapRange, smoothstep } from './sceneMath';

/** Tracker steps, in order. Scenery: the same words for every profile. */
export const SUPPLY_STEPS = ['Part required', 'In transit', 'Arrived', 'Fitted', 'Released'] as const;

export type SupplyStep = 0 | 1 | 2 | 3 | 4;

/** Progress at which the part is fitted and the clock stops. */
const FITTED_AT = 0.74;

export function supplyStep(p: number): SupplyStep {
  if (p < 0.14) return 0;
  if (p < 0.62) return 1;
  if (p < FITTED_AT) return 2;
  if (p < 0.82) return 3;
  return 4;
}

const COUNTDOWN_MINUTES = 19 * 60;
const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Time left to get the aircraft back in service, as `HH:MM`, then `On time`. */
export function countdown(p: number): string {
  if (p >= FITTED_AT) return 'On time';
  const left = Math.round(COUNTDOWN_MINUTES * (1 - mapRange(p, 0.24, FITTED_AT)));
  return `${twoDigits(Math.floor(left / 60))}:${twoDigits(left % 60)}`;
}

export interface SupplyFrame {
  /** 0 to 1: how far the identity card has left the frame. */
  cardOut: number;
  hintOpacity: number;
  hudOpacity: number;
  /** Pixels the hangar world is moved down, out of view. */
  worldY: number;
  globeOpacity: number;
  /** 0 to 3, one unit per leg of the route. */
  routeProgress: number;
  globeZoom: number;
  dawn: number;
  day: number;
  stars: number;
  /** Scene units (the `0 0 1200 600` view box), as are `part`, `hangarX` and `planeX`. */
  crateX: number;
  part: { x: number; y: number; opacity: number };
  gapOpacity: number;
  fitted: boolean;
  markOpacity: number;
  hangarX: number;
  planeX: number;
  deck: number;
  /** The aircraft climbing away; `x` and `y` are pixels. */
  away: { opacity: number; x: number; y: number; scale: number };
  arrive: number;
  step: SupplyStep;
  clock: string;
}

export function supplyFrame(p: number, stageWidth: number, stageHeight: number): SupplyFrame {
  const ease = (from: number, to: number) => smoothstep(mapRange(p, from, to));

  // The view leaves the hangar for the globe, comes back, then drops away for the departure.
  const worldY = stageHeight * 1.05 * (ease(0.1, 0.2) - ease(0.6, 0.68) + ease(0.88, 0.97));

  // The part is lifted from the cart into the engine.
  const lift = ease(0.71, FITTED_AT);
  const partOut = mapRange(p, FITTED_AT, 0.76);

  const roll = mapRange(p, 0.88, 0.96);
  const deck = ease(0.9, 0.97);
  const fly = ease(0.89, 1);

  return {
    cardOut: ease(0.03, 0.13),
    hintOpacity: 0.9 * (1 - mapRange(p, 0, 0.04)),
    hudOpacity: mapRange(p, 0.08, 0.14),
    worldY,
    globeOpacity: ease(0.13, 0.22) * (1 - ease(0.6, 0.7)),
    routeProgress: 3 * ease(0.24, 0.6),
    globeZoom: 1 + 0.9 * ease(0.58, 0.7),
    dawn: ease(0.5, 0.7),
    day: ease(0.84, 0.94),
    stars: 1 - mapRange(p, 0.5, 0.66),
    crateX: -760 * (1 - ease(0.64, 0.71)),
    part: {
      x: 468 + 67 * lift,
      y: 438 - 25 * lift - 34 * Math.sin(Math.PI * lift),
      opacity: mapRange(p, 0.708, 0.714) * (1 - partOut),
    },
    gapOpacity: 1 - partOut,
    fitted: p >= FITTED_AT,
    markOpacity: 1 - mapRange(p, 0.78, 0.81),
    // The view follows the aircraft out, so the hangar slides away behind it.
    hangarX: -2500 * ease(0.8, 0.9),
    planeX: 1700 * roll * roll,
    deck,
    away: {
      opacity: mapRange(p, 0.89, 0.93),
      x: stageWidth * (0.22 + 0.42 * fly),
      y: stageHeight * (0.66 - 0.14 * fly),
      scale: 1 - 0.25 * fly,
    },
    arrive: deck,
    step: supplyStep(p),
    clock: countdown(p),
  };
}
