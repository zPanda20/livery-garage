import { driver, assemble, box, loft, suspension } from '../single-seater/parts';
import type { Seat } from '../lmp900/chassis';
import { mix, Mesh, type Detail, type Mat, type Node, type P } from '../mesh';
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

/** The airbox's mouth: a painted lip round a dark hole. `ring` runs from the foot at the outside up to the middle. */
export function airMouth(m: Mesh, near: boolean, mat: Mat, ring: P[], deep: number): void {
  const foot: P = [0, ring[0][1], ring[0][2]];
  const c: P = [0, (ring[0][1] + ring[ring.length - 1][1]) / 2, ring[0][2]];
  const all = [foot, ...ring];
  const inner = all.map((p): P => { const q = mix(p, c, 0.24); return [q[0], q[1], p[2]]; });
  for (let i = 1; i < all.length; i++) m.face(mat, [all[i - 1], all[i], inner[i], inner[i - 1]], { dir: [0, 0, 1] });
  const back = inner.map(([x, y, z]): P => [x * 0.9, c[1] + (y - c[1]) * 0.9, z - deep]);
  if (near) for (let i = 1; i < all.length; i++) m.face('Dark', [inner[i - 1], inner[i], back[i], back[i - 1]], { from: [inner[i][0] * 2 + 0.01, inner[i][1] * 2 - c[1], inner[i][2]] });
  m.face('Dark', near ? back : inner, { dir: [0, 0, 1] });
}

/** The camera on the airbox: a bar on a small foot. */
export function camera(m: Mesh, near: boolean, y: number, z: number, half: number, mat: Mat): void {
  box(m, 'Trim', [0, y - 0.012, z], [0.014, 0.022, 0.035]);
  if (near) box(m, mat, [half / 2, y + 0.02, z], [half / 2, 0.014, 0.034]);
}

/** One end of the anvil: where its foot and its top are, how high they are, and half its width at the foot, at the waist and on top. */
type End = [foot: number, top: number, low: number, high: number, wide: number, waist: number, flat: number];
/**
 * The engine cover like an anvil, the mark of every GP2 car: a flat top in the second colour that runs far out over the gearbox and ends
 * in a blunt horn, on a body that is cut away in a deep bow below it. From the driver's head (`front`) to the horn.
 */
export function anvil(m: Mesh, near: boolean, front: End, horn: End): void {
  const row = (s: number): P[] => {
    const [foot, top, low, high, wide, waist, flat] = front.map((v, i) => v + (horn[i] - v) * s);
    const at = (t: number, x: number): P => [x, low + (high - low) * t, foot + (top - foot) * Math.min(1, t / 0.8) ** 2.3];
    return [at(0, wide), at(0.3, waist * 1.05), at(0.56, waist), at(0.8, flat * 1.02), at(0.95, flat), at(1, flat * 0.78), at(1, 0)];
  };
  const keep = [0, 2, 3, 5, 6];
  const rows = (near ? [0, 0.3, 0.65, 1] : [0, 1]).map((s) => (near ? row(s) : keep.map((i) => row(s)[i])));
  const edge = rows[0].length - (near ? 3 : 2);
  loft(m, 'Paint', rows.map((r) => r.slice(0, edge + 1)));
  loft(m, 'Paint2', rows.map((r) => r.slice(edge)));
  const end = rows[rows.length - 1];
  for (let i = 1; i < end.length - 1; i++) m.face(i < 4 && near ? 'Paint' : 'Paint2', [end[i - 1], end[i], [0, end[i][1], end[i][2]], [0, end[i - 1][1], end[i - 1][2]]], { dir: [0, -0.6, -1] });
  airMouth(m, near, 'Paint2', rows[0].slice(0, -1), 0.16);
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
