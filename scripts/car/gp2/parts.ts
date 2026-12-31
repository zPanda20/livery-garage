import { driver, assemble, box, loft, suspension } from '../single-seater/parts';
import type { Seat } from '../lmp900/chassis';
import { Mesh, type Detail, type Mat, type Node, type P } from '../mesh';
import type { GP2Era } from './eras';

/** What the GP2 cars share. Many small parts come from the R500 cars (../r500/parts.ts) and the single seaters. */

/** Where the wheels are while a car is drawn, and what lies between them and keeps its distance to neither. */
const [FRONT, REAR, AHEAD, BEHIND] = [1.27, -1.85, 0.86, -1.42];
/** From a place on the car as it was drawn, at the size of the real ones, to its place on the finished, smaller one. */
export function shrink({ scale: { wide, high, long }, front, rear }: GP2Era): (p: P) => P {
  const [a, b] = [front.z + (AHEAD - FRONT) * long, rear.z + (BEHIND - REAR) * long];
  const along = (z: number) => (z > AHEAD ? front.z + (z - FRONT) * long : z < BEHIND ? rear.z + (z - REAR) * long : a + ((b - a) * (z - AHEAD)) / (BEHIND - AHEAD));
  return ([x, y, z]) => [x * wide, y * high, along(z)];
}

/** The camera on the airbox: a bar on a small foot. */
export function camera(m: Mesh, near: boolean, y: number, z: number, half: number, mat: Mat): void {
  box(m, 'Trim', [0, y - 0.012, z], [0.014, 0.022, 0.035]);
  if (near) box(m, mat, [half / 2, y + 0.02, z], [half / 2, 0.014, 0.034]);
}

/**
 * A place along the engine cover: where its foot and its top are, how high they are, and half its width at the foot, the belly and on top.
 * With `cut` the line between foot and top is hollow and reaches forward to there, halfway up: the swallow's tail of the GP2/11.
 */
export type Station = [foot: number, top: number, low: number, high: number, wide: number, belly: number, flat: number, cut?: number];
const HALFWAY = 0.52;
/** Half of the cover's outline at a station, from its foot at the outside up to the middle. */
export function outline([foot, top, low, high, wide, belly, flat, cut]: Station): P[] {
  const along = (t: number): number => (cut === undefined ? foot + (top - foot) * t ** 1.5 : t < HALFWAY ? foot + (cut - foot) * (t / HALFWAY) ** 0.75 : cut + (top - cut) * ((t - HALFWAY) / (1 - HALFWAY)) ** 1.7);
  const at = (t: number, x: number): P => [x, low + (high - low) * t, along(t)];
  return [at(0, wide), at(0.26, belly * 1.08), at(HALFWAY, belly), at(0.76, belly * 0.78 + flat * 0.22), at(0.93, belly * 0.35 + flat * 0.65), at(1, flat), at(1, 0)];
}
const inward = (p: P, c: P, t: number, deep = 0): P => [p[0] + (c[0] - p[0]) * t, p[1] + (c[1] - p[1]) * t, p[2] - deep];

/**
 * The airbox: a slim pillar in the middle carries the roll hoop, with an air intake on either side of it. The intakes' rim starts at the
 * pillar and sweeps back and down round them. `rim` runs from its foot at the outside up to the pillar.
 */
export function intakes(m: Mesh, near: boolean, rim: P[], pillar: { foot: number; top: number; back: number; high: number; wide: number }, mat: Mat): void {
  const { foot, top, back, high, wide } = pillar;
  const low = rim[0][1];
  m.hexa('Paint', [[0, low - 0.08, foot + 0.03], [wide * 1.15, low - 0.08, foot + 0.01], [wide * 1.9, low - 0.08, back], [0, low - 0.08, back], [0, high, top], [wide * 0.75, high, top - 0.015], [wide * 1.1, high, back], [0, high, back]]);
  const c: P = [wide * 1.2, low + (high - low) * 0.42, (foot + rim[0][2]) / 2];
  const line: P[] = [[wide * 1.2, low, foot - 0.09], ...rim];
  const inner = line.map((p, i) => inward(p, c, i ? 0.17 : 0.1));
  const inside = inner.map((p) => inward(p, c, 0.12, 0.13));
  for (let i = 1; i < line.length; i++) {
    m.face(mat, [line[i - 1], line[i], inner[i], inner[i - 1]], { dir: [0.35, 0, 1] });
    if (near) m.face('Dark', [inner[i - 1], inner[i], inside[i], inside[i - 1]], { from: [inner[i][0] * 2 - c[0], inner[i][1] * 2 - c[1], inner[i][2]] });
  }
  m.face('Dark', near ? inside : inner, { dir: [0.3, 0, 1] });
}

/**
 * The skin that runs on from the intakes' rim into the engine cover's mouth. Its foot spreads out over the deck and meets the cover's own at
 * `wide`, and only its top gets smaller (`small`), so that the mouth is a gap above it and the rim never stands alone like a roll hoop.
 */
export function sleeve(m: Mesh, near: boolean, mat: Mat, rim: P[], back: number, small: number, wide: number): void {
  const last = rim.length - 1;
  const rows = (near ? [0, 0.5, 1] : [0, 1]).map((s) => {
    const row = rim.map(([x, y, z], i): P => {
      const t = i / last;
      const to = i ? x * (1 - (1 - small) * Math.sqrt(t)) : wide;
      return [x + (to - x) * s, rim[0][1] + (y - rim[0][1]) * (1 - (1 - small) * 0.5 * s * s), z + (back - z) * s];
    });
    const [x, y, z] = row[0];
    return [[x + 0.07 - 0.055 * s, y - 0.1, z + 0.02] as P, ...row];
  });
  loft(m, mat, rows);
  // Ahead of it the bodywork closes in to the pillar, under the intake.
  const [foot, edge] = rows[0];
  m.face(mat, [[0.03, edge[1], edge[2] + 0.09], edge, foot, [0.03, foot[1], edge[2] + 0.16]], { dir: [0.2, 0.5, 1] });
}

/**
 * The engine cover, the mark of every GP2 car: it leaves the airbox at its full width and closes in over the engine. Its flat top is in the
 * second colour. Where its last station has a `cut`, the top runs on to a point and the back closes in a thin edge, like a shark's fin, while the foot runs out on the deck.
 * With `mouth` its front is a second, larger intake.
 */
export function cover(m: Mesh, near: boolean, stations: Station[], mouth?: { lip: number; deep: number }): void {
  const rows = (near ? stations : stations.filter((_, i) => i !== 1)).map(outline).map((r) => (near ? r : [0, 2, 4, 5, 6].map((i) => r[i])));
  const edge = rows[0].length - 2;
  loft(m, 'Paint', rows.map((r) => r.slice(0, edge + 1)));
  loft(m, 'Paint2', rows.map((r) => r.slice(edge)));
  const end = rows[rows.length - 1];
  const closed = stations[stations.length - 1][7] !== undefined;
  for (let i = 1; i < edge + 1; i++) {
    const up = end[i][2] > end[i - 1][2];
    m.face(closed ? 'Paint' : 'Dark', [end[i - 1], end[i], [0, end[i][1], end[i][2]], [0, end[i - 1][1], end[i - 1][2]]], { dir: [0, up ? 0.6 : -0.6, -1] });
  }
  if (!mouth) return;
  const front = rows[0];
  const c: P = [0, front[0][1], front[0][2]];
  const inner = front.map((p) => inward(p, c, mouth.lip));
  const inside = inner.map((p) => inward(p, c, 0.04, mouth.deep));
  for (let i = 1; i < front.length; i++) {
    m.face('Paint', [front[i - 1], front[i], inner[i], inner[i - 1]], { dir: [0, 0, 1] });
    if (near) m.face('Dark', [inner[i - 1], inner[i], inside[i], inside[i - 1]], { dir: [-inner[i][0], -0.1, 0] });
  }
  m.face('Dark', [[0, c[1], c[2] - (near ? mouth.deep : 0)], ...(near ? inside : inner)], { dir: [0, 0, 1] });
}

/** A cross section of the twin airbox and the cover behind it: foot, waist, the horn's lower corner, its upper corners (outside and top), its inner top, the foot of its inner wall, and the saddle in the middle. */
export type Horns = [foot: P, waist: P, under: P, out: P, top: P, inner: P, wall: P, saddle: P];

/**
 * The twin airbox, after the McLaren M23: two intakes that stand apart like horns, slim beside the driver's head and wide above it, with a
 * low saddle between them. Behind, both ducts sink and close in over the engine, down to the deck.
 * What makes it modern: folded edges, horns that sweep back, a thin rim in the second colour, and a painted fin that hides the roll hoop.
 * `fin` runs back from there over the engine and closes in a thin edge: cross sections, front to rear, from its foot in the cover up to its middle on top.
 */
export function horns(m: Mesh, near: boolean, stations: Horns[], fin: P[][]): void {
  const rows = (near ? stations : stations.filter((_, i) => i !== 1)).map((r) => (near ? r : [0, 1, 2, 3, 5, 6, 7].map((i) => r[i])));
  const edge = near ? 4 : 3;
  loft(m, 'Paint', rows.map((r) => r.slice(0, edge + 1)));
  loft(m, 'Paint2', rows.map((r) => r.slice(edge)));
  const end = rows[rows.length - 1];
  for (let i = 1; i < end.length; i++) m.face('Paint', [end[i - 1], end[i], [0, end[i][1], end[i][2]], [0, end[i - 1][1], end[i - 1][2]]], { dir: [0, 0.3, -1] });

  // The mouth: its rim, and a hole in the shape of a boot upside down.
  const front = rows[0];
  const wall = front[front.length - 2];
  const heel: P = [wall[0] + 0.035, front[0][1], wall[2]];
  const ring = [heel, ...front.slice(0, -1)];
  const lip = 0.02;
  const inner = ring.map((p, i): P => {
    const [a, b] = [ring[(i + ring.length - 1) % ring.length], ring[(i + 1) % ring.length]];
    const side = (q: P, r: P) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; };
    const [u, v] = [side(a, p), side(p, b)];
    const k = lip / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k, p[2] - 0.004];
  });
  const deep = 0.14;
  const inside = inner.map(([x, y, z]): P => (near ? [x * 0.9 + 0.012, y - Math.max(0, y - 0.8) * 0.3, z - deep] : [x, y, z]));
  ring.forEach((p, i) => {
    const n = (i + 1) % ring.length;
    m.face('Paint2', [p, ring[n], inner[n], inner[i]], { dir: [0, 0, 1] });
    if (near) m.face('Dark', [inner[i], inner[n], inside[n], inside[i]], { dir: [ring[n][1] - p[1] > 0 ? -1 : ring[n][1] - p[1] < 0 ? 1 : 0, ring[n][0] - p[0], 0] });
  });
  const last = inside.length - 1;
  m.face('Dark', [inside[0], inside[1], inside[2], inside[last]], { dir: [0, 0, 1] });
  m.face('Dark', [inside[last], ...inside.slice(2, last)], { dir: [0, 0, 1] });
  // Between the mouths, and the fin that stands in the saddle.
  const low = front[front.length - 1];
  m.face('Paint', [[0, heel[1], heel[2] + 0.03], heel, wall, low], { dir: [0, 0, 1] });
  const fins = near ? fin : fin.filter((_, n) => n !== 1);
  const ridge = fin[0].length - 2;
  loft(m, 'Paint', fins.map((r) => r.slice(0, ridge + 1)));
  loft(m, 'Paint2', fins.map((r) => r.slice(ridge)));
  for (const [r, to] of [[fins[0], 1], [fins[fins.length - 1], -1]] as const)
    for (let i = 1; i < r.length; i++) m.face('Paint', [r[i - 1], r[i], [0, r[i][1], r[i][2]], [0, r[i - 1][1], r[i - 1][2]]], { dir: [0, 0, to] });
}

/** The finished car, out of its left half as it was drawn. */
export function finish(half: Mesh, detail: Detail, era: GP2Era, { x, y, z }: Seat): Node[] {
  const place = shrink(era);
  const m = new Mesh();
  m.add(half, place);
  suspension(m, detail, era);
  const whole = m.mirrored();
  const at = place([x, y, z]).map((v) => +v.toFixed(3));
  driver(whole, detail, { x: at[0], y: at[1], z: at[2] });
  return assemble(whole, detail, era);
}
export { loft };
