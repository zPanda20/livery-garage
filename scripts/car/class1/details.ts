import type { Cut, P, Pt } from '../mesh';
import type { Shell } from './shell';

/** Cut one hole in several convex pieces, without walls where two pieces meet: on the lines where x (0) or y (1) is one of `at`. */
export function joined(b: Shell, cut: Omit<Cut, 'shape'>, shapes: Pt[][], across: 0 | 1, at: number[]): void {
  const before = new Set(b.m.tris);
  for (const shape of shapes) b.cut({ ...cut, shape });
  b.m.tris = b.m.tris.filter((t) => before.has(t) || t.mat !== (cut.wall ?? 'Trim') || !at.some((v) => t.p.every((p) => Math.abs(p[across] - v) < 1e-6)));
}

/** A round shape, `n` corners. */
export const disc = ([x, y]: Pt, r: number, n: number): Pt[] => Array.from({ length: n }, (_, k): Pt => [x + r * Math.cos((2 * Math.PI * (k + 0.5)) / n), y + r * Math.sin((2 * Math.PI * (k + 0.5)) / n)]);

/** One pipe, open to the rear, after a convex outline [x, y]. */
export function pipe({ m }: Shell, outline: Pt[], z: number, long = 0.1): void {
  const mid = [0, 1].map((k) => outline.reduce((s, p) => s + p[k], 0) / outline.length) as Pt;
  const ring = (k: number, size: number, dz: number): P => {
    const [x, y] = outline[k % outline.length];
    return [mid[0] + (x - mid[0]) * size, mid[1] + (y - mid[1]) * size, z + dz];
  };
  for (let k = 0; k < outline.length; k++) {
    m.face('Steel', [ring(k, 1, long), ring(k + 1, 1, long), ring(k + 1, 1, 0), ring(k, 1, 0)], { from: [...mid, z + long / 2] });
    m.face('Steel', [ring(k, 0.8, 0), ring(k, 1, 0), ring(k + 1, 1, 0), ring(k + 1, 0.8, 0)], { dir: [0, 0, -1] });
    m.tri('Dark', [...mid, z + 0.015], ring(k, 0.81, 0.015), ring(k + 1, 0.81, 0.015), { dir: [0, 0, -1] });
  }
}
