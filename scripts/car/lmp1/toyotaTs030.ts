import { normalOf, type Detail, type Mesh, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Toyota TS030 of 2012 and 2013: a narrow nose that runs down between two tall wings with black shelves beside it, dark lamps like
 * a leaf with one large and two small lights, a gap behind the front wings with a curved vane in it, a round cabin, and a deep tray of
 * a tail between high rear wings. The fin starts as a long scoop on the roof.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.2, 0.915], [2.05, 0.94], [1.8, 0.965], [1.0, 0.965], [0.55, 0.955], [0.49, 0.945], [0.44, 0.67], [0.24, 0.7], [0.0, 0.82], [-0.25, 0.905], [-0.5, 0.945], [-0.9, 0.965], [-1.9, 0.97], [-2.28, 0.965]],
    crestX: [[2.2, 0.79], [1.8, 0.8], [1.45, 0.805], [1.0, 0.8], [0.49, 0.785], [0.44, 0.65], [0.2, 0.67], [0.0, 0.71], [-0.6, 0.79], [-1.1, 0.8], [-2.28, 0.82]],
    crestY: [[2.2, 0.21], [2.16, 0.37], [2.08, 0.51], [1.97, 0.625], [1.83, 0.71], [1.63, 0.77], [1.43, 0.79], [1.2, 0.775], [0.95, 0.72], [0.7, 0.645], [0.49, 0.58], [0.44, 0.565], [0.1, 0.575], [-0.3, 0.6], [-0.65, 0.655], [-0.95, 0.735], [-1.2, 0.79], [-1.5, 0.81], [-1.8, 0.795], [-2.05, 0.74], [-2.28, 0.655]],
    wingX: [[2.2, 0.635], [1.8, 0.62], [1.45, 0.622], [0.9, 0.62], [0.49, 0.62], [0.0, 0.62], [-0.6, 0.655], [-1.1, 0.638], [-1.9, 0.64], [-2.28, 0.68]],
    footX: [[2.2, 0.595], [1.8, 0.57], [1.45, 0.56], [0.9, 0.565], [0.49, 0.585], [0.0, 0.58], [-0.6, 0.57], [-1.1, 0.54], [-1.9, 0.545], [-2.28, 0.6]],
    valley: [[2.2, 0.175], [2.06, 0.26], [1.95, 0.3], [1.6, 0.38], [1.25, 0.44], [0.95, 0.485], [0.6, 0.53], [0.2, 0.55], [-0.4, 0.58], [-0.9, 0.59], [-1.3, 0.54], [-1.8, 0.43], [-2.28, 0.345]],
    baseX: [[2.2, 0.215], [1.8, 0.265], [1.4, 0.325], [1.1, 0.385], [0.8, 0.44], [0.4, 0.485], [0.0, 0.48], [-0.5, 0.42], [-1.0, 0.32], [-1.6, 0.21], [-2.28, 0.12]],
    bodyX: [[2.2, 0.19], [1.8, 0.232], [1.4, 0.287], [1.1, 0.35], [0.8, 0.412], [0.4, 0.455], [0.0, 0.445], [-0.5, 0.36], [-1.0, 0.23], [-1.6, 0.115], [-2.28, 0.05]],
    bodyY: [[2.2, 0.235], [1.95, 0.335], [1.6, 0.455], [1.25, 0.555], [1.0, 0.605], [0.7, 0.66], [0.3, 0.69], [-0.1, 0.69], [-0.6, 0.675], [-1.1, 0.625], [-1.6, 0.505], [-2.28, 0.355]],
    middle: [[2.2, 0.27], [1.95, 0.38], [1.6, 0.505], [1.25, 0.605], [1.05, 0.645], [0.96, 0.69], [0.8, 0.8], [0.62, 0.9], [0.44, 0.965], [0.22, 0.995], [-0.02, 0.99], [-0.35, 0.935], [-0.75, 0.84], [-1.15, 0.72], [-1.6, 0.56], [-2.28, 0.375]],
  },
  at: [2.2, 2.15, 2.06, 1.95, 1.84, 1.05, 0.96, 0.84, 0.7, 0.55, 0.49, 0.44, 0.3, 0.15, 0.0, -0.18, -0.36, -0.56, -0.78, -0.96, -1.125, -1.93, -2.08, -2.28],
  keep: [2.2, 2.04, 1.86, 1.0, 0.84, 0.49, 0.44, 0.15, -0.18, -0.6, -1.0, -1.95, -2.28],
  // The front of each wing falls back to the outside.
  sweep: [[0, 0.0], [0.17, 0.02], [0.19, 0.12], [0.58, 0.12], [0.63, 0.03], [0.76, 0.03], [0.92, 0.13]],
  mat: (part, z) => (part === 'valley' && z > 0.96 ? 'Trim' : part === 'side' && z < 0.49 && z > 0.44 ? 'Dark' : undefined),
};

/** The outline of a lamp from the front, [x, y]. */
const LAMP: Pt[] = [[0.7, 0.205], [0.79, 0.195], [0.865, 0.215], [0.91, 0.3], [0.932, 0.42], [0.932, 0.54], [0.91, 0.64], [0.875, 0.69], [0.83, 0.685], [0.76, 0.615], [0.69, 0.5], [0.65, 0.375], [0.655, 0.27]];
/** How far the glass over a lamp stands out, and which way: ahead, and a little out and up. */
const BULGE: P = [0.02, 0.03, 0.085];

/** A dome of glass over an outline seen from the front. `rings`: how far out each ring of it lies, from the edge (1) to the middle. */
function bubble(m: Mesh, outline: Pt[], rings: number[]) {
  const skin = m.tris.filter(({ p }) => p.every(([x, , z]) => x > 0.5 && z > 1.4) && normalOf(p)[2] > 0);
  /** How far forward the car reaches at a place in the front view. */
  const front = ([x, y]: Pt): number => {
    let z = -Infinity;
    for (const { p } of skin) {
      const [a, b, c] = p;
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (area < 1e-9) continue;
      const s = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area;
      const t = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area;
      if (s > -1e-6 && t > -1e-6 && s + t < 1 + 1e-6) z = Math.max(z, a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]));
    }
    return z;
  };
  const middle = outline.reduce<Pt>((s, [x, y]) => [s[0] + x / outline.length, s[1] + y / outline.length], [0, 0]);
  const ring = (r: number): P[] =>
    outline.map(([x, y]) => {
      const at: Pt = [middle[0] + (x - middle[0]) * r, middle[1] + (y - middle[1]) * r];
      const up = Math.sqrt(1 - Math.min(1, r / 0.97) ** 2);
      return [at[0] + BULGE[0] * up, at[1] + BULGE[1] * up, front(at) + BULGE[2] * up];
    });
  const all = [ring(0.97), ...rings.map(ring)];
  for (let i = 1; i < all.length; i++) outline.forEach((_, k) => {
    const n = (k + 1) % outline.length;
    m.face('Glass', [all[i - 1][k], all[i - 1][n], all[i][n], all[i][k]], { dir: [0, 0, 1] });
  });
  const top: P = [middle[0] + BULGE[0], middle[1] + BULGE[1], front(middle) + BULGE[2]];
  const last = all[all.length - 1];
  last.forEach((p, k) => m.tri('Glass', p, last[(k + 1) % last.length], top, { dir: [0, 0, 1] }));
}

export function toyotaTs030(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The windscreen, and the side window that tapers to the rear.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.49 && p[2] < 1.08 && p[2] > -0.6;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.02], [0.2, 0.995], [0.33, 0.9], [0.385, 0.74], [0.36, 0.53], [0.22, 0.45], [0, 0.43]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.74, 0.715], [0.53, 0.83], [0.3, 0.9], [0.08, 0.9], [-0.14, 0.725]], zone: cabin });

  // The lamps: a leaf that stands on its broad end and points up and out, under a glass cover that bulges like a bubble, with one
  // large light over two small ones.
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 && p[0] > 0.58 };
  b.cut({ ...nose, mat: 'Dark', depth: 0.006, shape: LAMP });
  bubble(m, near ? LAMP : LAMP.filter((_, i) => i % 2 === 0), near ? [0.92, 0.78, 0.55, 0.28] : [0.75]);
  const lights: [number, number, number][] = [[0.815, 0.49, 0.066], [0.745, 0.315, 0.043], [0.85, 0.315, 0.041]];
  for (const [x, y, r] of lights) {
    if (near) m.sticker({ ...nose, on: ['Glass'], mat: 'Steel', depth: 0.003, shape: disc(x, y, r * 1.2, 10) });
    m.sticker({ ...nose, on: ['Glass'], mat: 'Headlight', depth: 0.006, shape: disc(x, y, r, near ? 10 : 5) });
  }

  // The opening on top of each front wing, slats on the rear ones, and the exhausts in the tray.
  const above = { axis: 1 as const, zone: (p: P) => p[1] > 0.6 };
  if (near) {
    b.cut({ ...above, mat: 'Dark', depth: 0.03, shape: [[0.67, 1.5], [0.86, 1.46], [0.86, 1.27], [0.67, 1.31]] });
    for (const [mat, r, d] of [['Steel', 0.05, 0.004], ['Dark', 0.036, 0.007]] as const) m.sticker({ axis: 1, mat, depth: d, shape: disc(0.23, -1.38, r, 9), zone: (p) => p[0] < 0.45 });
  }
  b.louvres([0.68, 0.9], [-1.42, -1.75], 5);

  // The number panel behind the front wheel has a shut line; behind it stands the vane.
  if (near) {
    m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: [[0.95, 0.12], [0.94, 0.12], [0.86, 0.5], [0.87, 0.5]], zone: (p) => p[0] > 0.9 });
    const vane: [z: number, x: number, top: number][] = [[0.33, 0.9, 0.52], [0.22, 0.935, 0.36], [0.1, 0.95, 0.21], [0.02, 0.95, 0.1]];
    for (let i = 1; i < vane.length; i++) {
      const [[z0, x0, t0], [z1, x1, t1]] = [vane[i - 1], vane[i]];
      m.hexa('Paint', [[x0 - 0.012, 0.07, z0 - 0.1], [x0, 0.07, z0 - 0.1], [x0 - 0.03, t0, z0], [x0 - 0.042, t0, z0], [x1 - 0.012, 0.07, z1 - 0.1], [x1, 0.07, z1 - 0.1], [x1 - 0.03, t1, z1], [x1 - 0.042, t1, z1]]);
    }
  }

  // The black end of each rear wing, and the box with three round lights under it.
  m.hexa('Trim', [[0.56, 0.15, -2.2], [0.955, 0.15, -2.2], [0.965, 0.3, -2.2], [0.56, 0.3, -2.2], [0.56, 0.16, -2.32], [0.945, 0.16, -2.31], [0.955, 0.3, -2.31], [0.56, 0.3, -2.32]]);
  const rear = { axis: 2 as const, from: -1 as const, on: ['Trim' as const], zone: (p: P) => p[2] < -2.305 };
  for (const [x, mat] of [[0.66, 'Steel'], [0.76, 'Taillight'], [0.86, 'Steel']] as const) m.sticker({ ...rear, mat, depth: 0.004, shape: disc(x, 0.23, 0.036, near ? 9 : 5) });
  if (near) for (const y of [0.36, 0.42, 0.48, 0.54]) m.sticker({ ...rear, on: ['Dark'], zone: (p: P) => p[2] < -2.1, mat: 'Trim', depth: 0.012, shape: [[0.66, y], [0.93, y], [0.93, y + 0.02], [0.66, y + 0.02]] });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.5, 2.32], [0.8, 2.29], [0.94, 2.24], [0.97, 2.12]],
    plate: [[-1.99, 1.07], [-2.315, 1.075], [-2.325, 0.32], [-2.27, 0.32], [-1.94, 0.7]],
    plateMat: 'Paint',
    wall: [[-1.95, 0.06], [-2.3, 0.07], [-2.3, 0.31], [-1.95, 0.31]],
  });
  if (near) {
    // The blue shelf that runs round the foot of each lamp.
    m.plate('Paint', [[0.62, 0.16, 2.2], [0.8, 0.165, 2.24], [0.96, 0.19, 2.2], [0.972, 0.2, 1.98], [0.8, 0.17, 2.02]], [0, 0.014, 0]);
    // The gap under the nose.
    m.sticker({ axis: 2, mat: 'Dark', depth: 0.003, shape: [[0, 0.07], [0.2, 0.07], [0.2, 0.12], [0, 0.12]], zone: (p) => p[2] > 2.1 && p[0] < 0.2 });
  }
  // The box in the middle of the tail, under the deck.
  m.hexa('Trim', [[0, 0.18, -2.22], [0.1, 0.18, -2.22], [0.1, 0.29, -2.22], [0, 0.29, -2.22], [0, 0.18, -2.321], [0.085, 0.18, -2.321], [0.085, 0.29, -2.321], [0, 0.29, -2.321]]);

  const whole = m.mirrored();
  hump(whole, detail, [
    { z: 0.4, x: 0, foot: 0.105, shoulder: 0.095, base: 0.95, top: 1.088 },
    { z: 0.27, x: 0, foot: 0.108, shoulder: 0.092, base: 0.965, top: 1.095 },
    { z: 0.0, x: 0, foot: 0.105, shoulder: 0.07, base: 0.95, top: 1.095 },
    { z: -0.4, x: 0, foot: 0.09, shoulder: 0.035, base: 0.88, top: 1.09 },
    { z: -0.9, x: 0, foot: 0.05, shoulder: 0.012, base: 0.75, top: 1.085 },
  ]);
  fin(whole, detail, [[-0.7, 0.75, 1.087], [-1.3, 0.6, 1.085], [-1.84, 0.46, 1.08], [-1.945, 0.46, 1.045], [-1.95, 0.46, 0.98]], 'Paint');
  if (near) {
    mirrors(whole, [0.74, 0.885, 1.04], [0.74, 0.73, 1.06]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.0, 0), on(1.0, 0.014), on(0.975, 0.014), on(0.975, 0), on(0.56, 0), on(0.56, 0.014), on(0.54, 0.014), on(0.54, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, -0.2], [0, 1.099, -0.21]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
