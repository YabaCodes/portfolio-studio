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

/**
 * How far the cabin is drawn, in scene units: past both ends of the seats,
 * above the ceiling line and below the floor line, so no screen shows where
 * it stops.
 */
export const CABIN_BOUNDS = { left: -3000, right: 4400, top: -3000, bottom: 770 };

/** A row's window: where its opening starts relative to the row, and its size and corner radius. */
const WINDOW = { dx: -3, top: 250, w: 46, h: 80, r: 18 };

/** Outline of row `i`'s window. The wall is cut with it, and the window frame is drawn along it. */
export function windowPath(i: number): string {
  const left = rowX(i) + WINDOW.dx;
  const right = left + WINDOW.w;
  const top = WINDOW.top;
  const bottom = top + WINDOW.h;
  const r = WINDOW.r;
  return (
    `M${left + r} ${top}H${right - r}Q${right} ${top} ${right} ${top + r}V${bottom - r}` +
    `Q${right} ${bottom} ${right - r} ${bottom}H${left + r}Q${left} ${bottom} ${left} ${bottom - r}V${top + r}` +
    `Q${left} ${top} ${left + r} ${top}Z`
  );
}

/** The last row's window, which the view pushes through: its centre and size in scene units. */
export const EXIT_WINDOW = {
  x: rowX(ROW_COUNT - 1) + WINDOW.dx + WINDOW.w / 2,
  y: WINDOW.top + WINDOW.h / 2,
  w: WINDOW.w,
  h: WINDOW.h,
};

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

/** The artwork's left edge sits this share of its own width left of the stage's centre. */
const SCENE_ANCHOR = 0.446;
/** How far the cabin slides, in scene units, as the view walks from the back row to the door. */
const WALK = 1325;
/** The boarding wave starts behind the back row and runs past the front one. */
const WAVE_FROM = -560;
const WAVE_SPAN = 3000;
/** The zoom ends with the window this much larger than the stage. */
const ZOOM_MARGIN = 1.4;
/** Nose-up tilt once airborne, in degrees. */
const TILT = -2.5;

/**
 * The glass of a window: its opening less the half of the frame's stroke that
 * lies over it. Half sizes and corner radius, in scene units.
 */
const FRAME_OVERLAP = 2.5;
const GLASS = {
  halfW: WINDOW.w / 2 - FRAME_OVERLAP,
  halfH: WINDOW.h / 2 - FRAME_OVERLAP,
  r: WINDOW.r - FRAME_OVERLAP,
};

/**
 * The smallest scale about a window's centre at which the point `x, y` (scene
 * units from that centre) is seen through the glass and not the wall.
 */
function scaleToSee(x: number, y: number): number {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  if (ax === 0 && ay === 0) return 0;
  // How far the glass reaches in this direction, as a share of the way to the
  // point: first as a plain box, then, where that lands in a rounded corner,
  // along the corner's arc.
  let reach = Math.min(ax > 0 ? GLASS.halfW / ax : Infinity, ay > 0 ? GLASS.halfH / ay : Infinity);
  const cx = GLASS.halfW - GLASS.r;
  const cy = GLASS.halfH - GLASS.r;
  const px = reach * ax - cx;
  const py = reach * ay - cy;
  if (px > 0 && py > 0 && px * px + py * py > GLASS.r * GLASS.r) {
    const a = ax * ax + ay * ay;
    const b = cx * ax + cy * ay;
    const c = cx * cx + cy * cy - GLASS.r * GLASS.r;
    reach = (b + Math.sqrt(Math.max(0, b * b - a * c))) / a;
  }
  return 1 / reach;
}

/**
 * The scale at which the exit window's glass covers the whole stage. The
 * window is rarely at the centre of the stage and its corners are round, so
 * this can be more than the window simply being as large as the stage.
 */
function scaleToFillStage(stageWidth: number, stageHeight: number, originX: number, originY: number, unit: number): number {
  // The cabin is tilted about the window by then, so the stage is turned the other way to match.
  const angle = (-TILT * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let scale = 0;
  for (const [cornerX, cornerY] of [
    [0, 0],
    [stageWidth, 0],
    [0, stageHeight],
    [stageWidth, stageHeight],
  ]) {
    const dx = (cornerX - originX) / unit;
    const dy = (cornerY - originY) / unit;
    scale = Math.max(scale, scaleToSee(dx * cos - dy * sin, dx * sin + dy * cos));
  }
  return scale;
}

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

  // The window's centre on the stage, in pixels: now, and once the walk is over.
  const windowLeft = stageWidth / 2 - SCENE_ANCHOR * width;
  const originY = stageHeight - width / 2 + EXIT_WINDOW.y * unit;
  const originX = windowLeft + (EXIT_WINDOW.x + cabinX) * unit;
  const originAtDoor = windowLeft + (EXIT_WINDOW.x - WALK) * unit;

  // The push starts slowly, so the window is recognisable before it fills the
  // view. It ends with nothing but sky on the stage.
  const push = mapRange(p, 0.72, 0.86);
  const fullScale =
    unit > 0
      ? Math.max(
          ZOOM_MARGIN * Math.max(stageWidth / (EXIT_WINDOW.w * unit), stageHeight / (EXIT_WINDOW.h * unit)),
          1.03 * scaleToFillStage(stageWidth, stageHeight, originAtDoor, originY, unit),
        )
      : 1;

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
    zoom: { scale: 1 + (fullScale - 1) * push * push * push, originX, originY },
    tilt: 0 + TILT * ease(BELTS_AT, 0.72),
    worldOpacity: 1 - mapRange(p, 0.845, 0.875),
    deck,
    arrive: deck,
    step: cabinStep(p),
  };
}
