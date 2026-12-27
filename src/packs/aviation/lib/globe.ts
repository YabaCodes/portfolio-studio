/**
 * Sphere maths for the supply chain scene's globe. Pure functions only, so the
 * geometry is tested without a browser; the scene's script does the drawing.
 *
 * The globe is decorative: its dots do not form real continents and the
 * stations on it are not real places.
 */

/** A point on the unit sphere: x to the east, y to the north, z towards the viewer at 0°, 0°. */
export type Vec3 = [number, number, number];

const RAD = Math.PI / 180;

const clampUnit = (value: number) => (value < -1 ? -1 : value > 1 ? 1 : value);

export function latLon(latDeg: number, lonDeg: number): Vec3 {
  const lat = latDeg * RAD;
  const lon = lonDeg * RAD;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

/** The point a fraction `t` of the way along the great circle from `a` to `b`. */
export function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const angle = Math.acos(clampUnit(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const sine = Math.sin(angle);
  // The same point twice (or near enough): there is no arc to travel along.
  if (sine < 1e-6) return [a[0], a[1], a[2]];
  const ka = Math.sin((1 - t) * angle) / sine;
  const kb = Math.sin(t * angle) / sine;
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
}

/** `n` points spread evenly over the sphere on a golden-angle spiral. */
export function fibonacciSphere(n: number): Vec3[] {
  const points: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const radius = Math.sqrt(1 - y * y);
    const turn = i * 2.399963;
    points.push([radius * Math.sin(turn), y, radius * Math.cos(turn)]);
  }
  return points;
}

/**
 * Whether a dot is one of the brighter ones. A fixed wave pattern, so the
 * globe has some texture without drawing anything that reads as a real map.
 */
export function isBrightDot(v: Vec3): boolean {
  const lat = Math.asin(clampUnit(v[1])) / RAD;
  const lon = Math.atan2(v[0], v[2]) / RAD;
  const noise =
    Math.sin(lat * 0.11 + 1.3) * Math.cos(lon * 0.045 - 0.7) + 0.6 * Math.sin(lon * 0.09 + lat * 0.07);
  return noise > 0.2;
}

/** Where the globe is seen from and how big it is drawn. Angles are in radians. */
export interface View {
  lat0: number;
  lon0: number;
  cx: number;
  cy: number;
  r: number;
}

/** A view with `centre` facing the viewer, sized for a stage of the given size. */
export function viewFor(centre: Vec3, width: number, height: number, zoom: number): View {
  return {
    lat0: Math.asin(clampUnit(centre[1])),
    lon0: Math.atan2(centre[0], centre[2]),
    cx: width / 2,
    cy: height * 0.58,
    // Never zero, so a stage that has not been laid out yet cannot break the drawing.
    r: Math.max(1, Math.max(width, height) * 0.52 * zoom),
  };
}

/**
 * Orthographic projection to stage pixels. `z > 0` means the point faces the
 * viewer. `lift` scales the point away from the centre of the globe, which is
 * how route arcs are raised off the surface.
 */
export function project(v: Vec3, view: View, lift = 1): { x: number; y: number; z: number } {
  const cosLon = Math.cos(view.lon0);
  const sinLon = Math.sin(view.lon0);
  const cosLat = Math.cos(view.lat0);
  const sinLat = Math.sin(view.lat0);
  // Turn about the vertical axis by lon0, then tilt by lat0.
  const x = (v[0] * cosLon - v[2] * sinLon) * lift;
  const depth = (v[0] * sinLon + v[2] * cosLon) * lift;
  const y = v[1] * lift;
  return {
    x: view.cx + view.r * x,
    y: view.cy - view.r * (y * cosLat - depth * sinLat),
    z: y * sinLat + depth * cosLat,
  };
}

const HOME_FALLBACK = 'HOME BASE';
const HOME_LABEL_MAX = 24;

/** The globe's home label: the person's location in capitals, cut to fit a phone screen. */
export function homeLabel(location: string | undefined): string {
  const text = (location ?? '').trim().toUpperCase();
  if (!text) return HOME_FALLBACK;
  const characters = Array.from(text);
  if (characters.length <= HOME_LABEL_MAX) return text;
  return `${characters.slice(0, HOME_LABEL_MAX - 1).join('').trimEnd()}…`;
}

/** The part's route: supplier, two hubs, then home. `HOME` is replaced by `homeLabel()` when drawn. */
export const ROUTE: { v: Vec3; name: 'SUPPLIER' | 'HUB' | 'HOME' }[] = [
  { v: latLon(50, -72), name: 'SUPPLIER' },
  { v: latLon(45, -18), name: 'HUB' },
  { v: latLon(27, 20), name: 'HUB' },
  { v: latLon(9, 44), name: 'HOME' },
];

/** The wider network: other stations, each joined to one stop on the route. */
export const NETWORK: { v: Vec3; to: 0 | 1 | 2 | 3 }[] = (
  [
    [58, -110, 0],
    [30, -95, 0],
    [62, -40, 1],
    [38, -48, 1],
    [55, 12, 1],
    [40, 40, 2],
    [12, 8, 2],
    [-8, 30, 3],
    [24, 62, 3],
    [-2, 62, 3],
    [30, -8, 2],
  ] as const
).map(([lat, lon, to]) => ({ v: latLon(lat, lon), to }));

/**
 * Where the part is for a route progress of 0 to 3 (one unit per leg): the leg
 * it is on, how far along that leg, and its position on the sphere.
 */
export function routeAt(progress: number): { leg: 0 | 1 | 2; t: number; v: Vec3 } {
  const u = progress < 0 ? 0 : progress > 3 ? 3 : progress;
  const leg = Math.min(2, Math.floor(u)) as 0 | 1 | 2;
  const t = u - leg;
  return { leg, t, v: slerp(ROUTE[leg].v, ROUTE[leg + 1].v, t) };
}
