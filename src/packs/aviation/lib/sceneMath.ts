/**
 * Pure maths for the aviation scenes. Everything here is a function of scroll
 * progress `p` (0 at the top of the pinned track, 1 at the end), so the motion
 * can be unit tested without a browser. The client script only applies the
 * numbers these functions return.
 */

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** 0 at `a`, 1 at `b`, clamped outside that range. */
export function mapRange(p: number, a: number, b: number): number {
  return clamp01((p - a) / (b - a));
}

export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export type Phase = 'At gate' | 'Take-off roll' | 'Rotate' | 'Climb' | 'Cruise';

export function phaseAt(p: number): Phase {
  if (p < 0.1) return 'At gate';
  if (p < 0.44) return 'Take-off roll';
  if (p < 0.54) return 'Rotate';
  if (p < 0.88) return 'Climb';
  return 'Cruise';
}

export interface PilotFrame {
  /** 0 while the boarding pass sits on the gate frame, 1 once it has torn away. */
  passOut: number;
  hintOpacity: number;
  hudOpacity: number;
  /** Runway light and centre-line offsets, in pixels. */
  lightsX: number;
  dashesX: number;
  /** How far the ground has dropped away, in pixels. */
  groundY: number;
  groundVisible: boolean;
  dawn: number;
  day: number;
  stars: number;
  /** Cloud layers: opacity, then x and y as percentages of the layer's own size. */
  farCloud: { opacity: number; x: number; y: number };
  nearCloud: { opacity: number; x: number; y: number };
  whiteout: number;
  deckVisible: boolean;
  /** Cloud deck offsets, as percentages of the deck's own size. */
  deckX: number;
  deckY: number;
  /** `x` is a percentage of the aircraft's own width, `y` is pixels, `pitch` is degrees. */
  plane: { x: number; y: number; pitch: number; scale: number };
  gear: number;
  silhouette: number;
  groundSpeed: number;
  altitude: number;
  phase: Phase;
  arrive: number;
}

/** The moment the aircraft is inside the cloud: the whiteout peaks and the scenery swaps. */
const CLOUD_TOP = 0.71;

export function pilotFrame(p: number, stageHeight: number, wide: boolean): PilotFrame {
  const roll = mapRange(p, 0.1, 0.52);
  const rotate = smoothstep(mapRange(p, 0.44, 0.54));
  const climb = smoothstep(mapRange(p, 0.5, 0.7));
  const level = smoothstep(mapRange(p, 0.76, 0.92));
  const settle = smoothstep(mapRange(p, 0.72, 0.92));
  const above = p > CLOUD_TOP;

  const distance = roll * roll * 9000 + mapRange(p, 0.52, 0.72) * 5200;
  const far = mapRange(p, 0.55, 0.74);
  const near = mapRange(p, 0.6, 0.76);

  return {
    passOut: smoothstep(mapRange(p, 0.03, 0.13)),
    hintOpacity: 0.9 * (1 - mapRange(p, 0, 0.04)),
    hudOpacity: mapRange(p, 0.08, 0.14),
    lightsX: -(distance % 120),
    dashesX: -((distance * 1.7) % 160),
    groundY: climb * stageHeight * 0.7,
    groundVisible: !above,
    dawn: smoothstep(mapRange(p, 0.3, 0.62)),
    day: smoothstep(mapRange(p, 0.685, 0.725)),
    stars: 1 - mapRange(p, 0.3, 0.55),
    farCloud: { opacity: above ? 0 : clamp01(far * 4), x: -far * 8, y: -70 + far * 150 },
    nearCloud: { opacity: above ? 0 : clamp01(near * 4), x: -near * 14, y: -90 + near * 210 },
    whiteout: clamp01(1 - Math.abs(p - CLOUD_TOP) / 0.065),
    deckVisible: above,
    deckX: -mapRange(p, CLOUD_TOP, 1) * 5,
    deckY: (1 - smoothstep(mapRange(p, CLOUD_TOP, 0.8))) * 18,
    plane: {
      x: -56 + 6 * smoothstep(mapRange(p, 0.1, 0.5)) + (wide ? 14 : 0) * settle,
      y: -(climb * stageHeight * 0.1) - settle * stageHeight * 0.03,
      pitch: -11 * rotate * (1 - level),
      scale: 1 - 0.38 * settle,
    },
    gear: 1 - mapRange(p, 0.56, 0.63),
    silhouette: 1 - smoothstep(mapRange(p, 0.34, 0.62)),
    groundSpeed: p < 0.52 ? roll * roll * 155 : 155 + mapRange(p, 0.52, 0.9) * 295,
    altitude: smoothstep(mapRange(p, 0.52, 0.9)) * 35000,
    phase: phaseAt(p),
    arrive: smoothstep(mapRange(p, 0.86, 0.95)),
  };
}

/**
 * Scroll progress through a pinned track, 0 to 1. `trackTop` is the track's
 * viewport top, and `pinTop` is where the stage sticks (0, or the height of a
 * bar pinned above it). Progress starts when the track reaches that line.
 */
export function scrollProgress(trackTop: number, pinTop: number, trackHeight: number, stageHeight: number): number {
  const span = trackHeight - stageHeight;
  return span <= 0 ? 0 : clamp01((pinTop - trackTop) / span);
}

/** Shortest viewport, in pixels, on which a scene plays. Below it (a phone on its side) the text has no room above the artwork. */
export const MIN_SCENE_HEIGHT = 480;

/** Whether a scene should pin and play. Otherwise the page keeps its static first frame. */
export function canPlayScene(reducedMotion: boolean, viewportHeight: number): boolean {
  return !reducedMotion && viewportHeight >= MIN_SCENE_HEIGHT;
}

/**
 * Whether this page load brings back a scroll position saved on an earlier
 * visit (a reload, or back/forward). That position was measured with the
 * scene playing, so it must be kept as a number when the scene starts.
 * `navigationType` is the browser's navigation timing type.
 */
export function restoresScroll(navigationType: string | undefined): boolean {
  return navigationType === 'reload' || navigationType === 'back_forward';
}

/**
 * Whether a scene's closing line is cut short: either its line clamp dropped
 * text, or it runs past the bottom of the stage. `lineBottom` is measured from
 * the top of the stage.
 */
export function isLineClipped(scrollHeight: number, clientHeight: number, lineBottom: number, stageHeight: number): boolean {
  return scrollHeight > clientHeight + 1 || lineBottom > stageHeight + 1;
}
