import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Acura ARX-LM: a car that never was. The face is that of the ARX-05 of 2018 (a blunt nose with the badge on it and a dark mask
 * under it, lamps like a wedge with a line of light that runs in towards the badge, two dive planes on each corner), on the fuller body
 * of an LMP1 car of about 2013: long flat front wings, one black gap under the nose, full flanks, square haunches.
 */
const LIP = 1.95;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  round: 0.04,
  lines: {
    side: [[2.15, 0.94], [1.8, 0.965], [1.0, 0.97], [0.7, 0.955], [0.64, 0.945], [0.58, 0.8], [0.3, 0.845], [-0.1, 0.91], [-0.5, 0.95], [-1.1, 0.97], [-1.9, 0.97], [-2.25, 0.955]],
    crestX: [[2.15, 0.83], [1.45, 0.83], [0.64, 0.82], [0.58, 0.72], [0.0, 0.77], [-0.6, 0.83], [-1.1, 0.84], [-2.25, 0.86]],
    crestY: [[2.15, 0.415], [2.05, 0.51], [1.93, 0.6], [1.78, 0.69], [1.62, 0.75], [1.45, 0.78], [1.25, 0.777], [1.0, 0.745], [0.8, 0.705], [0.64, 0.665], [0.57, 0.6], [0.2, 0.605], [-0.3, 0.625], [-0.52, 0.665], [-0.75, 0.755], [-0.98, 0.8], [-1.3, 0.815], [-1.6, 0.81], [-1.9, 0.77], [-2.25, 0.675]],
    wingX: [[2.15, 0.63], [1.8, 0.635], [1.45, 0.64], [1.0, 0.64], [0.6, 0.61], [0.1, 0.59], [-0.4, 0.62], [-0.8, 0.645], [-1.1, 0.645], [-1.9, 0.68], [-2.25, 0.71]],
    footX: [[2.15, 0.6], [1.8, 0.57], [1.45, 0.55], [1.0, 0.55], [0.5, 0.55], [0.0, 0.555], [-0.6, 0.55], [-1.1, 0.52], [-1.7, 0.5], [-2.25, 0.55]],
    valley: [[2.15, 0.08], [LIP, 0.085], [LIP - 0.03, 0.42], [1.6, 0.44], [1.25, 0.465], [0.9, 0.5], [0.5, 0.54], [0.0, 0.565], [-0.6, 0.57], [-1.0, 0.54], [-1.5, 0.46], [-1.9, 0.395], [-2.25, 0.355]],
    baseX: [[2.15, 0.46], [LIP, 0.45], [1.6, 0.4], [1.25, 0.39], [0.9, 0.43], [0.5, 0.475], [0.1, 0.475], [-0.4, 0.42], [-1.0, 0.3], [-1.6, 0.21], [-2.25, 0.14]],
    bodyX: [[2.15, 0.28], [LIP, 0.28], [1.6, 0.28], [1.25, 0.31], [0.9, 0.375], [0.5, 0.435], [0.1, 0.43], [-0.4, 0.36], [-1.0, 0.22], [-1.6, 0.12], [-2.25, 0.06]],
    bodyY: [[2.15, 0.082], [LIP, 0.087], [LIP - 0.03, 0.45], [1.6, 0.515], [1.25, 0.58], [0.95, 0.63], [0.5, 0.69], [0.0, 0.7], [-0.5, 0.68], [-1.1, 0.6], [-1.6, 0.5], [-2.25, 0.38]],
    middle: [[2.15, 0.084], [LIP, 0.089], [LIP - 0.03, 0.458], [1.6, 0.535], [1.25, 0.605], [1.13, 0.64], [1.02, 0.695], [0.85, 0.81], [0.67, 0.91], [0.48, 0.975], [0.27, 1.0], [0.02, 0.993], [-0.32, 0.935], [-0.75, 0.825], [-1.15, 0.7], [-1.6, 0.55], [-2.25, 0.4]],
  },
  at: [2.15, 2.09, 2.02, LIP, LIP - 0.03, 1.02, 0.9, 0.78, 0.64, 0.58, 0.42, 0.24, 0.06, -0.12, -0.3, -0.45, -0.6, -0.75, -0.9, -1.03, -1.125, -1.93, -2.09, -2.25],
  keep: [2.15, LIP, LIP - 0.03, 1.02, 0.8, 0.64, 0.58, -0.3, -0.75, -1.93, -2.25],
  sweep: [[0, 0], [0.56, 0], [0.63, 0.01], [0.83, 0.05], [0.95, 0.18]],
  tailSweep: [[0, 0], [0.55, 0], [0.95, 0.05]],
  // Under the nose it is black, and so is the end of the front wing.
  mat: (part, z) => ((part === 'valley' || part === 'body') && z > LIP - 0.03 ? (z > LIP ? 'Trim' : 'Dark') : part === 'side' && z < 0.64 && z > 0.58 ? 'Dark' : undefined),
};

/**
 * The beak both cars have: a sheet on each side of a crease in the middle, from the bonnet out to a hard edge. The edge has a slanted
 * face, and on it lies the line of light that starts beside the badge and grows towards the lamp. Under it is a black gap.
 */
export function beak(b: Body, { edge, back, under, slant: [up, in_], light }: { edge: P[]; back: number; under: number; slant: Pt; light: number }) {
  const { m, near } = b;
  const top = ([x, y, z]: P): P => [x, y + up, z - in_];
  const rows = edge.map((e): P[] => [[e[0], b.height(Math.min(e[0], 0.57), back) + 0.004, back], top(e), e, [e[0], e[1] - 0.012, under]]);
  for (let i = 1; i < rows.length; i++) {
    const [p, q] = [rows[i - 1], rows[i]];
    m.face('Paint', [p[0], p[1], q[1], q[0]], { dir: [0, 1, 0.3] });
    m.face('Paint', [p[1], p[2], q[2], q[1]], { dir: [0, 0, 1] });
    m.face('Dark', [p[2], p[3], q[3], q[2]], { dir: [0, -1, 0] });
  }
  /** On the slanted face: how far out, how far up it, how far in front of it. */
  const on = (x: number, t: number, d: number): P => {
    const i = Math.max(1, edge.findIndex(([ex]) => ex >= x));
    const [e0, e1] = [edge[i - 1], edge[i]];
    const k = (x - e0[0]) / (e1[0] - e0[0]);
    const [y, z] = [e0[1] + (e1[1] - e0[1]) * k, e0[2] + (e1[2] - e0[2]) * k];
    return [x, y + up * t + d * 0.6, z - in_ * t + d];
  };
  const xs = [light, ...edge.map(([x]) => x).filter((x) => x > light + 0.01)];
  const last = xs[xs.length - 1];
  const wide = (x: number) => 0.3 + (0.7 * (x - light)) / (last - light);
  for (let i = 1; i < xs.length; i++) {
    const [a, c] = [xs[i - 1], xs[i]];
    if (near) m.face('Dark', [on(a, 0.5 - 0.48 * wide(a), 0.002), on(a, 0.5 + 0.48 * wide(a), 0.002), on(c, 0.5 + 0.48 * wide(c), 0.002), on(c, 0.5 - 0.48 * wide(c), 0.002)], { dir: [0, 0, 1] });
    m.face('Headlight', [on(a, 0.5 - 0.28 * wide(a), 0.005), on(a, 0.5 + 0.28 * wide(a), 0.005), on(c, 0.5 + 0.28 * wide(c), 0.005), on(c, 0.5 - 0.28 * wide(c), 0.005)], { dir: [0, 0, 1] });
  }
}

/** The edge of the beak, from the middle outwards: blunt round the badge, then straight to the lamps. */
const EDGE: P[] = [[0, 0.285, 2.27], [0.17, 0.292, 2.25], [0.4, 0.335, 2.185], [0.64, 0.388, 2.105]];

export function acuraArxLm(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The nose hangs over one black gap from wing to wing. Under the badge stands a dark mask that narrows to the floor, with a blade on either side.
  beak(b, { edge: near ? EDGE : [EDGE[0], EDGE[1], EDGE[3]], back: LIP - 0.045, under: LIP, slant: [0.07, 0.035], light: 0.24 });
  m.hexa('Trim', [[0, 0.07, 2.13], [0.09, 0.07, 2.11], [0.09, 0.07, LIP], [0, 0.07, LIP], [0, 0.283, 2.24], [0.2, 0.293, 2.2], [0.2, 0.293, LIP], [0, 0.283, LIP]]);
  if (near) {
    m.plate('Dark', [[0, 0.115, 2.156], [0.085, 0.115, 2.138], [0.155, 0.255, 2.19], [0, 0.255, 2.228]], [0, 0, 0.004]);
    for (const x of [0.36, 0.56]) m.plate('Trim', [[x, 0.066, 2.12], [x + 0.03, 0.32, 2.08], [x + 0.03, 0.32, LIP], [x, 0.066, LIP]], [0.013, 0, 0]);
  }

  // The lamps: a dark wedge, tall outside and sharp towards the badge. A line of light runs along its foot and up the outer corner.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.5 && p[0] > 0.58 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.012, shape: [[0.638, 0.402], [0.89, 0.425], [0.943, 0.49], [0.938, 0.655], [0.9, 0.7], [0.83, 0.672], [0.64, 0.45]] });
  for (const shape of [[[0.64, 0.407], [0.885, 0.43], [0.898, 0.468], [0.64, 0.438]], [[0.885, 0.43], [0.938, 0.495], [0.933, 0.65], [0.905, 0.685], [0.89, 0.5]]] as Pt[][]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.007, shape });
  if (near) for (const [x, y, h] of [[0.752, 0.485, 0.055], [0.822, 0.5, 0.1]]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.005, shape: [[x - 0.024, y - 0.004], [x + 0.026, y + 0.004], [x + 0.032, y + h + 0.03], [x - 0.018, y + h - 0.014]] });
  // Two dive planes on each corner, close to the bodywork, with tips that turn up.
  for (const [y, z] of [[0.15, 0], [0.275, -0.03]]) {
    const plane: P[] = [[0.7, y, 2.235 + z], [0.9, y + 0.008, 2.17 + z], [0.973, y + 0.085, 1.9 + z], [0.87, y + 0.06, 1.95 + z]];
    if (near) {
      m.plate('Paint2', plane, [0, 0.013, 0]);
      m.plate('Paint2', [[0.9, y + 0.01, 2.17 + z], [0.96, y + 0.055, 2.13 + z], [0.973, y + 0.12, 1.92 + z], [0.955, y + 0.07, 1.95 + z]], [0, 0.012, 0]);
    } else m.face('Paint2', plane, { dir: [0, 1, 0] });
  }

  // The windscreen, with black pillars, and a side window that runs to a point.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.49 && p[2] < 1.15 && p[2] > -0.62;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.075], [0.2, 1.05], [0.33, 0.93], [0.375, 0.76], [0.34, 0.58], [0.2, 0.5], [0, 0.48]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.7, 0.715], [0.56, 0.835], [0.36, 0.905], [0.1, 0.9], [-0.03, 0.725]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.009, shape: [[-0.055, 0.725], [0.07, 0.895], [-0.17, 0.85], [-0.45, 0.735]], zone: (p) => cabin(p) && p[0] > 0.15 });

  // Open tops over the front wheels, slats over the rear ones.
  const above = (p: P) => p[1] > 0.6;
  if (near) b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.67, 1.52], [0.87, 1.48], [0.88, 1.2], [0.67, 1.26]], zone: above });
  b.louvres([0.69, 0.91], [-1.4, -1.74], 5);

  // The flank: the front wing ends in a slanted black opening, and a long leaf of an inlet lies ahead of the rear wheel.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.1, shape: [[0.58, 0.085], [0.58, 0.5], [0.44, 0.47], [0.2, 0.085]], zone: (p) => p[0] > 0.72 && p[2] < 0.6 });
  b.cut({ axis: 0, mat: 'Dark', wall: 'Trim', depth: 0.06, shape: [[-0.3, 0.27], [-0.5, 0.42], [-0.98, 0.5], [-1.04, 0.44], [-0.98, 0.33], [-0.7, 0.25]], zone: (p) => p[0] > 0.8 && p[2] < -0.2 });

  // The back: each wing ends in a black corner with two leaning strips of light, like the two legs of the badge.
  const z = -2.235;
  if (near) m.plate('Trim', [[0.61, 0.28, z], [0.925, 0.28, z], [0.935, 0.52, z], [0.845, 0.58, z], [0.71, 0.57, z], [0.62, 0.44, z]], [0, 0, 0.03]);
  else m.face('Trim', [[0.61, 0.28, z], [0.925, 0.28, z], [0.935, 0.52, z], [0.845, 0.58, z], [0.71, 0.57, z], [0.62, 0.44, z]], { dir: [0, 0, -1] });
  for (const s of [1, -1]) m.face('Taillight', [[0.09, 0.32], [0.053, 0.32], [0.012, 0.54], [0.032, 0.54]].map(([x, y]): P => [0.785 + s * x, y, z - 0.004]), { dir: [0, 0, -1] });
  // The deck ends over the gearbox.
  m.hexa('Trim', [[0, 0.2, -2.2], [0.13, 0.2, -2.2], [0.13, 0.33, -2.2], [0, 0.33, -2.2], [0, 0.2, -2.31], [0.11, 0.2, -2.31], [0.11, 0.32, -2.31], [0, 0.32, -2.31]]);
  if (near) for (const [r, mat, d] of [[0.042, 'Steel', 0.004], [0.028, 'Dark', 0.007]] as const) m.sticker({ axis: 1, mat, depth: d, shape: disc(0.25, -1.45, r, 9), zone: (p) => p[0] < 0.48 && p[1] < 0.7 });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.3, 2.315], [0.75, 2.26], [0.93, 2.19], [0.97, 2.05]],
    plate: [[-1.97, 1.06], [-2.31, 1.075], [-2.325, 0.62], [-2.2, 0.56], [-1.99, 0.7]],
    plateMat: 'Paint',
    wall: [[-1.94, 0.06], [-2.3, 0.07], [-2.3, 0.3], [-1.94, 0.3]],
  });

  const whole = m.mirrored();
  // A scoop on the roof, and a tall fin.
  hump(whole, detail, [
    { z: 0.42, x: 0, foot: 0.115, shoulder: 0.1, base: 0.955, top: 1.088 },
    { z: 0.28, x: 0, foot: 0.115, shoulder: 0.095, base: 0.97, top: 1.094 },
    { z: 0.0, x: 0, foot: 0.1, shoulder: 0.065, base: 0.955, top: 1.094 },
    { z: -0.4, x: 0, foot: 0.05, shoulder: 0.018, base: 0.88, top: 1.09 },
  ]);
  fin(whole, detail, [[-0.25, 0.9, 1.092], [-0.9, 0.72, 1.09], [-1.5, 0.54, 1.088], [-1.86, 0.45, 1.085], [-1.945, 0.45, 1.05]], 'Paint');
  if (near) {
    mirrors(whole, [0.68, 0.805, 0.9], [0.7, 0.69, 0.92]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.05, 0), on(1.05, 0.014), on(1.025, 0.014), on(1.025, 0), on(0.6, 0), on(0.6, 0.014), on(0.58, 0.014), on(0.58, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, -0.05], [0, 1.0995, -0.06]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'silver');
}
