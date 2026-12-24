import type { P, Pt } from '../mesh';

/** Points of [z, value], from front to rear, with straight lines between them. */
export type Line = Pt[];
export const along = (pts: Line) => (z: number) => {
  if (z >= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [[z0, a], [z1, b]] = [pts[i - 1], pts[i]];
    if (z >= z1) return a + ((b - a) * (z0 - z)) / (z0 - z1);
  }
  return pts[pts.length - 1][1];
};

export const UP = { dir: [0, 1, 0] as P };

/** Where to look for a shape: from the front, from the rear, from above, from the left. */
export const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.75 };
export const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -1.89 };
export const side = { axis: 0 as const };

/** A thin line from a to b, `w` wide: for shut lines and strips of light. */
export const stroke = (a: Pt, b: Pt, w: number): Pt[] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
};
