/**
 * Per-frame numbers for the technician's scene: a hangar check. The lamps come
 * on, the view walks along the aircraft while four open panels are inspected
 * and closed, a release stamp lands, and a tug tows the aircraft out at dawn.
 *
 * `hangarFrame` is a pure function of scroll progress and stage size, so any
 * frame is correct on its own: a page reloaded at the end shows every panel
 * checked, and scrolling back through a check reopens its panel.
 */
import { mapRange, smoothstep } from './sceneMath';

/** One inspection point. Positions are in the aircraft's own drawing units. */
export interface Panel {
  /** Scenery: the same four names for every profile. */
  name: string;
  /** Scroll progress at which this check starts. */
  start: number;
  /** Centre and radius of the ring drawn round the check. */
  cx: number;
  cy: number;
  r: number;
  /** The opening, and the cover that slides over it. */
  hole: { x: number; y: number; w: number; h: number };
  /** Top-left corner of the name label. */
  label: { x: number; y: number };
}

export const PANELS: Panel[] = [
  { name: 'Engine', start: 0.24, cx: 30, cy: 413, r: 54, hole: { x: 6, y: 398, w: 48, h: 34 }, label: { x: 94, y: 399 } },
  { name: 'Hydraulics', start: 0.36, cx: 355, cy: 353, r: 40, hole: { x: 322, y: 341, w: 66, h: 24 }, label: { x: 404, y: 339 } },
  { name: 'Nose gear', start: 0.5, cx: 800, cy: 440, r: 44, hole: { x: 770, y: 356, w: 60, h: 14 }, label: { x: 852, y: 426 } },
  { name: 'Avionics', start: 0.58, cx: 878, cy: 322, r: 34, hole: { x: 852, y: 310, w: 52, h: 24 }, label: { x: 716, y: 262 } },
];

/** How much of the scroll one check takes. */
const CHECK_LENGTH = 0.05;
/** Progress from which the tracker reads `Released`. */
const RELEASED_AT = 0.7;

/** Where the view is centred, as [progress, aircraft x]: it holds on the engine, the wing root and the nose. */
const CAMERA_PATH: ReadonlyArray<readonly [number, number]> = [
  [0, 30],
  [0.3, 30],
  [0.36, 355],
  [0.42, 355],
  [0.5, 840],
  [1, 840],
];

/** The aircraft x at the centre of the view. The scene shifts its artwork by `30 - cameraAt(p)`. */
export function cameraAt(p: number): number {
  for (let i = 0; i < CAMERA_PATH.length - 1; i++) {
    const [fromAt, from] = CAMERA_PATH[i];
    const [toAt, to] = CAMERA_PATH[i + 1];
    if (p <= toAt) return from + (to - from) * smoothstep(mapRange(p, fromAt, toAt));
  }
  return CAMERA_PATH[CAMERA_PATH.length - 1][1];
}

export interface PanelState {
  /** 0 to 1 through this panel's check. */
  check: number;
  /** Offset of the cover: fully aside at the start, 0 when shut. */
  coverX: number;
  /** Brightness of the inspection light, which flares only during the check. */
  light: number;
  done: boolean;
}

function panelState(panel: Panel, p: number): PanelState {
  const check = mapRange(p, panel.start, panel.start + CHECK_LENGTH);
  return {
    check,
    coverX: -(panel.hole.w + 8) * (1 - smoothstep(check)),
    light: check > 0 && check < 1 ? Math.sin(Math.PI * check) : 0,
    done: check >= 1,
  };
}

export interface HangarFrame {
  /** 0 to 1: how far the identity card has left the frame. */
  cardOut: number;
  hintOpacity: number;
  hudOpacity: number;
  /** Opacity of the layer that keeps the hangar dark before the lamps are on. */
  darkness: number;
  /** One brightness per lamp, 0 to 1, from the tail end of the hangar. */
  lamps: number[];
  /** See `cameraAt`. */
  camera: number;
  panels: PanelState[];
  tasksDone: number;
  stamp: { opacity: number; scale: number };
  /** The tug, in aircraft units to the right of its place at the nose gear. */
  tug: { x: number; opacity: number };
  /** Scene units, added to the camera shift: the hangar slides away as the view follows the aircraft out. */
  hangarX: number;
  planeX: number;
  dawn: number;
  day: number;
  stars: number;
  /** Pixels the ground drops out of view at the end. */
  worldY: number;
  deck: number;
  /** The aircraft climbing away; `x` and `y` are pixels. */
  away: { opacity: number; x: number; y: number; scale: number };
  arrive: number;
  trackerText: string;
  /** Filled tracker dots out of five: one per panel checked, plus one once released. */
  trackerDots: number;
}

export function hangarFrame(p: number, stageWidth: number, stageHeight: number, lampCount: number): HangarFrame {
  const ease = (from: number, to: number) => smoothstep(mapRange(p, from, to));

  const panels = PANELS.map((panel) => panelState(panel, p));
  const tasksDone = panels.filter((state) => state.done).length;
  const nextOpen = PANELS.find((_, index) => !panels[index].done);
  const released = p >= RELEASED_AT;

  // The stamp drops in from large and settles, then clears before the tow.
  const stampIn = mapRange(p, 0.66, 0.7);
  const settle = 1 - Math.pow(1 - stampIn, 3);

  const roll = mapRange(p, 0.89, 0.96);
  const deck = ease(0.9, 0.97);
  const fly = ease(0.89, 1);

  let trackerText: string;
  if (p < 0.12) trackerText = 'Aircraft in';
  else if (p < 0.24) trackerText = 'Lights on';
  else if (nextOpen) trackerText = nextOpen.name;
  else trackerText = released ? 'Released' : 'Sign-off';

  return {
    cardOut: ease(0.03, 0.13),
    hintOpacity: 0.9 * (1 - mapRange(p, 0, 0.04)),
    hudOpacity: mapRange(p, 0.08, 0.14),
    darkness: 0.8 * (1 - ease(0.1, 0.21)),
    lamps: Array.from({ length: Math.max(0, lampCount) }, (_, i) => mapRange(p, 0.1 + i * 0.008, 0.115 + i * 0.008)),
    camera: cameraAt(p),
    panels,
    tasksDone,
    stamp: { opacity: stampIn * (1 - mapRange(p, 0.78, 0.82)), scale: 2.4 - 1.4 * settle },
    tug: { x: 700 * (1 - ease(0.72, 0.79)), opacity: mapRange(p, 0.72, 0.74) },
    hangarX: 0 - 3300 * ease(0.8, 0.91),
    planeX: 1700 * roll * roll,
    dawn: ease(0.6, 0.8),
    day: ease(0.84, 0.94),
    stars: 1 - mapRange(p, 0.6, 0.76),
    worldY: stageHeight * 1.05 * ease(0.88, 0.97),
    deck,
    away: {
      opacity: mapRange(p, 0.89, 0.93),
      x: stageWidth * (0.22 + 0.42 * fly),
      y: stageHeight * (0.66 - 0.14 * fly),
      scale: 1 - 0.25 * fly,
    },
    arrive: deck,
    trackerText,
    trackerDots: tasksDone + (released ? 1 : 0),
  };
}
