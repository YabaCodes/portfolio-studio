/**
 * Per-frame numbers for the cabin crew scene: preparing a cabin for departure.
 * The lights come up row by row, the view walks up the aisle while passengers
 * board, bins close and shades rise, the door is armed, and after take-off the
 * view pushes through the last window into the sky.
 *
 * `cabinFrame` is a pure function of scroll progress and stage size, so any
 * frame is correct on its own: a page reloaded at the end shows a full cabin
 * with the door armed, and scrolling back disarms it.
 */
import { mapRange, smoothstep } from './sceneMath';

export const ROW_COUNT = 17;
const ROW_PITCH = 130;
const FIRST_ROW_X = -330;

/** Where seat row `i` is drawn, in the scene's `0 0 1200 600` view box. Row 0 is at the back. */
export function rowX(i: number): number {
  return FIRST_ROW_X + ROW_PITCH * i;
}

/** The last row's window, which the view pushes through: its centre and size in scene units. */
export const EXIT_WINDOW = { x: rowX(ROW_COUNT - 1) + 20, y: 290, w: 46, h: 80 };

export const CABIN_STEPS = ['Pre-flight', 'Cabin ready', 'Boarding', 'Doors armed', 'Airborne'] as const;

export type CabinStep = 0 | 1 | 2 | 3 | 4;

/** Progress at which the door reads `ARMED`, and at which the seatbelt signs light. */
const ARMED_AT = 0.64;
const BELTS_AT = 0.66;

export function cabinStep(p: number): CabinStep {
  if (p < 0.1) return 0;
  if (p < 0.24) return 1;
  if (p < ARMED_AT) return 2;
  if (p < 0.7) return 3;
  return 4;
}

/**
 * Width of the scene's artwork in pixels. Wider than the other aviation
 * scenes, so a phone shows about two and a half seat rows.
 */
export function sceneWidth(stageWidth: number, stageHeight: number): number {
  return Math.min(3.54 * stageWidth, 1500, 1.85 * stageHeight);
}

/** Where the artwork's left edge sits: its centre is this share of its width left of the stage's centre. */
const SCENE_ANCHOR = 0.446;
/** How far the cabin slides, in scene units, as the view walks from the back row to the door. */
const WALK = 1325;
/** The boarding wave starts behind the back row and runs past the front one. */
const WAVE_FROM = -560;
const WAVE_SPAN = 3000;
/** The zoom ends with the window this much larger than the stage, so its rounded corners are out of view. */
const ZOOM_MARGIN = 1.4;

export interface RowState {
  /** Brightness of the row's light strip, 0 to 1. */
  strip: number;
  /** Opacity of the row's passenger, 0 to 1. */
  boarded: number;
  /** Vertical scale of the overhead bin door: 0.12 open, 1 shut. */
  binScale: number;
  /** Vertical scale of the window shade: 1 closed, 0.08 raised. */
  shadeScale: number;
}

export interface CabinFrame {
  /** 0 to 1: how far the identity card has left the frame. */
  cardOut: number;
  hintOpacity: number;
  hudOpacity: number;
  /** Opacity of the layer that keeps the cabin dark before the lights are on. */
  darkness: number;
  /** Scene units the cabin has slid left as the view walks up the aisle. */
  cabinX: number;
  rows: RowState[];
  /** Rows with a passenger fully seated. */
  rowsBoarded: number;
  /** Door lever rotation in degrees. */
  lever: number;
  armed: boolean;
  beltsOn: boolean;
  dawn: number;
  day: number;
  stars: number;
  /** Far then near cloud layer; `x` and `y` are percentages of the layer's own size. */
  clouds: { opacity: number; x: number; y: number }[];
  /** The push through the exit window. The origin is in pixels from the stage's top-left corner. */
  zoom: { scale: number; originX: number; originY: number };
  /** Nose-up tilt of the cabin in degrees. */
  tilt: number;
  /** Opacity of the cabin, which fades as the window fills the view. */
  worldOpacity: number;
  deck: number;
  arrive: number;
  step: CabinStep;
}

function rowState(index: number, p: number, wave: number): RowState {
  // How far the boarding wave has passed this row: first the passenger sits,
  // then the bin closes, then the shade goes up.
  const passed = wave - rowX(index);
  return {
    strip: mapRange(p, 0.1 + index * 0.006, 0.112 + index * 0.006),
    boarded: mapRange(passed, -60, 60),
    binScale: 0.12 + 0.88 * smoothstep(mapRange(passed, 60, 160)),
    shadeScale: 1 - 0.92 * smoothstep(mapRange(passed, 140, 260)),
  };
}

export function cabinFrame(p: number, stageWidth: number, stageHeight: number): CabinFrame {
  const ease = (from: number, to: number) => smoothstep(mapRange(p, from, to));

  const width = sceneWidth(stageWidth, stageHeight);
  const unit = width / 1200;

  const walk = ease(0.24, 0.6);
  const cabinX = 0 - WALK * walk;
  const wave = WAVE_FROM + WAVE_SPAN * walk;
  const rows = Array.from({ length: ROW_COUNT }, (_, index) => rowState(index, p, wave));

  // The push starts slowly, so the window is recognisable before it fills the view.
  const push = mapRange(p, 0.72, 0.86);
  const fullScale =
    unit > 0 ? ZOOM_MARGIN * Math.max(stageWidth / (EXIT_WINDOW.w * unit), stageHeight / (EXIT_WINDOW.h * unit)) : 1;

  const drift = mapRange(p, 0.66, 1);
  const deck = ease(0.9, 0.97);

  return {
    cardOut: ease(0.03, 0.13),
    hintOpacity: 0.9 * (1 - mapRange(p, 0, 0.04)),
    hudOpacity: mapRange(p, 0.08, 0.14),
    darkness: 0.78 * (1 - ease(0.1, 0.22)),
    cabinX,
    rows,
    rowsBoarded: rows.filter((row) => row.boarded >= 1).length,
    lever: 0 - 90 * ease(0.61, ARMED_AT),
    armed: p >= ARMED_AT,
    beltsOn: p >= BELTS_AT,
    dawn: ease(0.26, 0.52),
    day: ease(0.72, 0.86),
    stars: 1 - mapRange(p, 0.26, 0.45),
    clouds: [
      { opacity: mapRange(p, 0.68, 0.74), x: 20 - 60 * drift, y: -20 + 50 * drift },
      { opacity: mapRange(p, 0.7, 0.76), x: 30 - 90 * drift, y: -40 + 90 * drift },
    ],
    zoom: {
      scale: 1 + (fullScale - 1) * push * push * push,
      originX: stageWidth / 2 - SCENE_ANCHOR * width + (EXIT_WINDOW.x + cabinX) * unit,
      originY: stageHeight - width / 2 + EXIT_WINDOW.y * unit,
    },
    tilt: 0 - 2.5 * ease(BELTS_AT, 0.72),
    worldOpacity: 1 - mapRange(p, 0.845, 0.875),
    deck,
    arrive: deck,
    step: cabinStep(p),
  };
}
