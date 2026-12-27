import type { Cut, Mat, P, Pt } from '../mesh';
import type { Shell } from './shell';

/** Ways to draw faces and tails that several makes use. Shapes are the left half, as in `Cut`. */

type View = Pick<Cut, 'axis' | 'from' | 'zone'>;

/** A line through several points, `w` wide, as one shape per stretch. The ends of a stretch are upright, so that they meet. */
export const ribbon = (pts: Pt[], w: number): Pt[][] => pts.slice(1).map(([x, y], i): Pt[] => [[pts[i][0], pts[i][1] - w / 2], [x, y - w / 2], [x, y + w / 2], [pts[i][0], pts[i][1] + w / 2]]);

/** One hole made of convex shapes that share an edge: the walls between them, where `across` is one of `at`, come out again. */
export function joined(b: Pick<Shell, 'm' | 'cut'>, cut: Omit<Cut, 'shape'>, shapes: Pt[][], across: 0 | 1, at: number[]) {
  const { m } = b;
  const before = new Set(m.tris);
  for (const shape of shapes) b.cut({ ...cut, shape });
  m.tris = m.tris.filter((t) => before.has(t) || t.mat !== (cut.wall ?? 'Trim') || !at.some((v) => t.p.every((p) => Math.abs(p[across] - v) < 1e-6)));
}

/** Lay shapes on the bottom of a hole, `proud` of it on the full car. */
export function inside(b: Pick<Shell, 'm' | 'near'>, view: View, mat: Mat, shapes: Pt[][], proud = 0.015, on: Mat[] = ['Dark']) {
  for (const shape of shapes) b.m.sticker({ ...view, on, mat, depth: b.near ? proud : 0.006, shape });
}

/** One round pipe, open to the rear. */
export function pipe({ m }: Pick<Shell, 'm'>, x: number, y: number, z: number, r = 0.043) {
  const ring = (radius: number, k: number, dz: number): P => [x + radius * Math.cos((k * Math.PI) / 5), y + radius * Math.sin((k * Math.PI) / 5), z + dz];
  for (let k = 0; k < 10; k++) {
    m.face('Steel', [ring(r, k, 0.12), ring(r, k + 1, 0.12), ring(r, k + 1, 0), ring(r, k, 0)], { from: [x, y, z + 0.06] });
    m.face('Steel', [ring(r * 0.78, k, 0), ring(r, k, 0), ring(r, k + 1, 0), ring(r * 0.78, k + 1, 0)], { dir: [0, 0, -1] });
    m.tri('Dark', [x, y, z + 0.015], ring(r * 0.8, k, 0.015), ring(r * 0.8, k + 1, 0.015), { dir: [0, 0, -1] });
  }
}
