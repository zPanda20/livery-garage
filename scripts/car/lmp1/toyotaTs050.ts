import { normalOf, type Detail, type Mat, type Mesh, type Node, type P, type Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Toyota TS050 as it raced in 2018 and 2019: square front wings with tall glass covers full of small lamps, a drooping nose
 * between two black arches, a narrow round cabin, flanks that are hollowed out below, and swept plates on the wing.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.22, 0.93], [2.1, 0.955], [1.85, 0.968], [1.0, 0.968], [0.56, 0.955], [0.5, 0.94], [0.45, 0.8], [0.2, 0.83], [-0.1, 0.89], [-0.4, 0.94], [-0.9, 0.967], [-1.9, 0.972], [-2.3, 0.97]],
    crestX: [[2.22, 0.8], [1.8, 0.82], [1.45, 0.82], [1.0, 0.81], [0.5, 0.78], [0.45, 0.75], [0.0, 0.76], [-0.6, 0.79], [-1.1, 0.81], [-2.3, 0.83]],
    crestY: [[2.22, 0.24], [2.2, 0.4], [2.15, 0.53], [2.07, 0.635], [1.95, 0.705], [1.77, 0.755], [1.5, 0.775], [1.2, 0.77], [0.9, 0.73], [0.65, 0.68], [0.45, 0.645], [0.1, 0.62], [-0.3, 0.63], [-0.65, 0.675], [-0.95, 0.735], [-1.25, 0.78], [-1.52, 0.79], [-1.85, 0.77], [-2.1, 0.725], [-2.3, 0.67]],
    wingX: [[2.22, 0.63], [1.8, 0.622], [1.45, 0.622], [0.9, 0.63], [0.5, 0.65], [0.0, 0.66], [-0.6, 0.66], [-1.1, 0.634], [-1.9, 0.636], [-2.3, 0.68]],
    footX: [[2.22, 0.6], [1.8, 0.575], [1.45, 0.565], [0.9, 0.575], [0.5, 0.6], [0.0, 0.6], [-0.6, 0.58], [-1.1, 0.55], [-1.9, 0.55], [-2.3, 0.585]],
    valley: [[2.22, 0.1], [2.13, 0.105], [1.98, 0.12], [1.94, 0.352], [1.6, 0.425], [1.25, 0.475], [0.9, 0.51], [0.5, 0.53], [0.0, 0.545], [-0.5, 0.555], [-1.0, 0.54], [-1.5, 0.475], [-2.3, 0.41]],
    baseX: [[2.22, 0.19], [2.06, 0.24], [2.0, 0.265], [1.8, 0.33], [1.4, 0.39], [1.1, 0.415], [0.8, 0.43], [0.4, 0.46], [0.0, 0.46], [-0.5, 0.41], [-1.0, 0.31], [-1.6, 0.19], [-2.3, 0.1]],
    bodyX: [[2.22, 0.105], [2.13, 0.16], [2.0, 0.2], [1.8, 0.222], [1.4, 0.26], [1.1, 0.315], [0.8, 0.385], [0.4, 0.43], [0.0, 0.425], [-0.5, 0.35], [-1.0, 0.23], [-1.6, 0.11], [-2.3, 0.045]],
    bodyY: [[2.22, 0.225], [2.05, 0.325], [1.85, 0.4], [1.6, 0.455], [1.25, 0.545], [1.0, 0.61], [0.7, 0.66], [0.3, 0.685], [-0.1, 0.685], [-0.6, 0.66], [-1.1, 0.59], [-1.6, 0.5], [-2.3, 0.42]],
    middle: [[2.22, 0.25], [2.05, 0.355], [1.85, 0.43], [1.6, 0.49], [1.25, 0.585], [1.06, 0.64], [0.97, 0.69], [0.8, 0.81], [0.62, 0.91], [0.44, 0.97], [0.22, 0.99], [-0.02, 0.98], [-0.35, 0.92], [-0.75, 0.81], [-1.15, 0.69], [-1.6, 0.55], [-2.3, 0.435]],
  },
  at: [2.22, 2.195, 2.13, 2.06, 1.98, 1.94, 1.86, 1.06, 0.97, 0.84, 0.7, 0.56, 0.5, 0.45, 0.3, 0.12, -0.05, -0.22, -0.4, -0.6, -0.8, -0.97, -1.125, -1.93, -2.1, -2.3],
  keep: [2.22, 1.98, 1.94, 1.0, 0.84, 0.5, 0.45, -0.35, -1.0, -1.95, -2.3],
  sweep: [[0, 0.0], [0.13, 0.02], [0.17, 0.12], [0.58, 0.1], [0.63, 0.02], [0.78, 0.0], [0.93, 0.09]],
  mat: (part, z) => (part === 'body' && z > 2.21 ? 'Trim' : part === 'valley' && z > 1.94 ? (z < 1.98 ? 'Dark' : 'Trim') : part === 'side' && z < 0.5 && z > 0.45 ? 'Dark' : undefined),
};

/** The outline of a lamp from the front, [x, y]. */
const LAMP: Pt[] = [[0.7, 0.235], [0.79, 0.228], [0.865, 0.245], [0.912, 0.3], [0.93, 0.4], [0.932, 0.52], [0.92, 0.63], [0.88, 0.7], [0.79, 0.725], [0.705, 0.7], [0.655, 0.62], [0.642, 0.5], [0.643, 0.37], [0.66, 0.28]];
/** How far the glass over a lamp stands out, and which way: ahead, and a little out and up. */
const BULGE: P = [0.02, 0.025, 0.1];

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

/** The black lip between the nose and each wing: a thin edge that rolls over at the end of the paint, above a wide tunnel. */
function arch(m: Mesh, near: boolean) {
  /** [x, how high its top is]: it climbs from the nose to the wing. */
  const columns: Pt[] = near ? [[0.17, 0.33], [0.25, 0.343], [0.34, 0.352], [0.44, 0.357], [0.54, 0.359], [0.64, 0.36]] : [[0.17, 0.335], [0.64, 0.36]];
  // Round the lip, from the paint over the front to the roof of the tunnel: [z, how far down].
  const roll: Pt[] = near ? [[1.89, -0.004], [1.95, 0], [1.995, 0.012], [2.015, 0.034], [2.0, 0.056], [1.9, 0.062]] : [[1.89, -0.004], [2.01, 0.015], [1.98, 0.058]];
  const ribs = columns.map(([x, top]) => roll.map(([z, down]): P => [x, top - down, z]));
  for (let i = 1; i < ribs.length; i++)
    for (let k = 1; k < roll.length; k++) {
      const middle: P = [(columns[i - 1][0] + columns[i][0]) / 2, (columns[i - 1][1] + columns[i][1]) / 2 - 0.03, 1.94];
      m.face(k === 5 ? 'Dark' : 'Trim', [ribs[i - 1][k - 1], ribs[i][k - 1], ribs[i][k], ribs[i - 1][k]], { from: middle });
    }
}

export function toyotaTs050(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The nose is a tongue of paint: what carries it, down to the floor, is black.
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every(([x, , z]) => x < 0.3 && z > 1.9) && t.p.some(([, y]) => y < 0.14)) t.mat = 'Trim';
  // The windscreen, and the long side window under one bow.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.47 && p[2] < 1.08 && p[2] > -0.6;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.02], [0.2, 0.99], [0.32, 0.9], [0.365, 0.74], [0.34, 0.53], [0.21, 0.44], [0, 0.42]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.72, 0.71], [0.52, 0.82], [0.3, 0.89], [0.05, 0.885], [-0.15, 0.82], [-0.3, 0.715]], zone: cabin });

  // The lamps: a tall cover of glass that bulges out of the wing like a bubble.
  const nose = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[0] > 0.6 };
  b.cut({ ...nose, mat: 'Dark', depth: 0.006, shape: LAMP });
  bubble(m, near ? LAMP : LAMP.filter((_, i) => i % 2 === 0), near ? [0.92, 0.78, 0.55, 0.28] : [0.75]);
  const glass = (mat: Mat, [x0, x1]: Pt, [y0, y1]: Pt, depth: number) => m.sticker({ ...nose, on: ['Glass'], mat, depth, shape: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] });
  // Two bars, each of four square lights in a bright frame, and under them three dark upright panels.
  for (const [y0, y1] of [[0.592, 0.658], [0.468, 0.534]] as const) {
    if (!near) {
      glass('Headlight', [0.7, 0.895], [y0, y1], 0.006);
      continue;
    }
    glass('Steel', [0.692, 0.9], [y0 - 0.009, y1 + 0.009], 0.003);
    for (let i = 0; i < 4; i++) glass('Headlight', [0.7 + i * 0.05, 0.742 + i * 0.05], [y0, y1], 0.006);
  }
  if (near) {
    for (let i = 0; i < 3; i++) glass('Dark', [0.7 + i * 0.068, 0.756 + i * 0.068], [0.3, 0.418], 0.003);
    glass('Steel', [0.72, 0.872], [0.272, 0.281], 0.003);
  }

  arch(m, near);

  // The round tip of the tongue.
  m.sticker({ axis: 2, mat: 'Paint', on: ['Trim'], depth: 0.004, shape: near ? [[0, 0.165], [0.055, 0.172], [0.095, 0.2], [0.11, 0.24], [0, 0.27]] : [[0, 0.165], [0.08, 0.18], [0.11, 0.24], [0, 0.27]], zone: (p) => p[2] > 2.18 && p[0] < 0.2 });

  // The openings over the wheels and the exhausts in the tray.
  if (near) {
    b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.68, 1.42], [0.88, 1.42], [0.88, 1.2], [0.68, 1.2]], zone: (p) => p[1] > 0.6 });
    for (const [mat, r, d] of [['Steel', 0.075, 0.004], ['Dark', 0.058, 0.007]] as const) m.sticker({ axis: 1, mat, depth: d, shape: disc(0.24, -1.6, r, 9, 1.4), zone: (p) => p[0] < 0.5 });
  }
  b.louvres([0.7, 0.9], [-1.4, -1.75], 5);

  // The flank is hollow below, from the gap behind the front wing to well under the door.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.1, shape: [[0.45, 0.1], [0.45, 0.4], [0.2, 0.36], [-0.7, 0.1]], zone: (p) => p[0] > 0.76 });
  // The black end of each rear wing.
  if (near) m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-2.06, 0.08], [-2.16, 0.36], [-2.3, 0.4], [-2.3, 0.08]], zone: (p) => p[0] > 0.9 });

  underside(m, detail, {
    splitter: [[0, 2.27], [0.35, 2.29], [0.75, 2.325], [0.95, 2.29], [0.972, 2.14]],
    plate: [[-1.97, 1.0], [-2.2, 1.06], [-2.315, 1.098], [-2.325, 0.4], [-2.27, 0.4], [-1.98, 0.7]],
    plateMat: 'Paint',
    wall: [[-1.95, 0.06], [-2.3, 0.07], [-2.3, 0.31], [-1.95, 0.31]],
  });
  // A strip of red light runs down the end of each plate, over a broad black blade.
  m.hexa('Taillight', [[0.867, 0.5, -2.3], [0.893, 0.5, -2.3], [0.893, 0.86, -2.29], [0.867, 0.86, -2.29], [0.867, 0.5, -2.324], [0.893, 0.5, -2.324], [0.893, 0.86, -2.322], [0.867, 0.86, -2.322]]);
  m.hexa('Trim', [[0.5, 0.17, -2.22], [0.96, 0.17, -2.22], [0.965, 0.3, -2.22], [0.44, 0.3, -2.22], [0.54, 0.17, -2.32], [0.96, 0.17, -2.31], [0.965, 0.3, -2.31], [0.5, 0.3, -2.32]]);
  if (near) {
    // The little wing outside each lamp.
    m.plate('Paint2', [[0.8, 0.2, 2.27], [0.955, 0.215, 2.25], [0.972, 0.235, 2.0], [0.85, 0.2, 2.06]], [0, 0.014, 0]);
  }
  // The box in the middle of the tail, under the deck.
  m.hexa('Trim', [[0, 0.18, -2.22], [0.1, 0.18, -2.22], [0.1, 0.33, -2.22], [0, 0.33, -2.22], [0, 0.18, -2.321], [0.085, 0.18, -2.321], [0.085, 0.33, -2.321], [0, 0.33, -2.321]]);

  const whole = m.mirrored();
  hump(whole, detail, [
    { z: 0.44, x: 0, foot: 0.11, shoulder: 0.098, base: 0.95, top: 1.075 },
    { z: 0.3, x: 0, foot: 0.11, shoulder: 0.092, base: 0.96, top: 1.085 },
    { z: 0.0, x: 0, foot: 0.1, shoulder: 0.065, base: 0.95, top: 1.088 },
    { z: -0.4, x: 0, foot: 0.075, shoulder: 0.03, base: 0.86, top: 1.09 },
    { z: -0.8, x: 0, foot: 0.04, shoulder: 0.012, base: 0.75, top: 1.09 },
  ]);
  fin(whole, detail, [[-0.65, 0.74, 1.09], [-1.3, 0.58, 1.092], [-1.8, 0.46, 1.09], [-1.9, 0.46, 1.07], [-1.95, 0.46, 1.0]], 'Paint');
  if (near) {
    mirrors(whole, [0.74, 0.89, 0.98], [0.74, 0.72, 1.0]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.0, 0), on(1.0, 0.014), on(0.975, 0.014), on(0.975, 0), on(0.56, 0), on(0.56, 0.014), on(0.54, 0.014), on(0.54, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, -0.2], [0, 1.099, -0.21]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
