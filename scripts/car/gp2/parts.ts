import { driver, assemble, box, loft, suspension } from '../single-seater/parts';
import type { Seat } from '../lmp900/chassis';
import { mix, Mesh, type Detail, type Mat, type Node, type P } from '../mesh';
import type { GP2Era } from './eras';

/** What the GP2 cars share. Many small parts come from the R500 cars (../r500/parts.ts) and the single seaters. */

/** Everything between these two places lies between the wheels, and gets shorter. */
const [AHEAD, BEHIND] = [0.86, -1.42];
/** From a place on the car as it was drawn, on the long wheelbase of the real cars, to its place on the finished one. */
export function shorten({ drawn, front, rear }: GP2Era): (z: number) => number {
  const less = drawn - (front.z - rear.z);
  return (z) => z + less * Math.min(1, Math.max(0, (AHEAD - z) / (AHEAD - BEHIND)));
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

/** The finished car, out of its left half as it was drawn. */
export function finish(half: Mesh, detail: Detail, era: GP2Era, { x, y, z }: Seat): Node[] {
  const at = shorten(era);
  const m = new Mesh();
  m.add(half, ([a, b, c]) => [a, b, at(c)]);
  suspension(m, detail, era);
  const whole = m.mirrored();
  driver(whole, detail, { x, y, z });
  return assemble(whole, detail, era);
}
export { loft };
