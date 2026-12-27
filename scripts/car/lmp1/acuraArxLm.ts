import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Acura ARX-LM: a car that never was. The face is that of the ARX-05 of 2018 (a beak that comes to a point at the badge, lamps
 * like a wedge with a line of light from their foot towards the badge, two dive planes on each corner), on the rounder, fuller body
 * of an LMP1 car of about 2013: tall wings, a deep tray of a tail, full flanks.
 */
const NOSE = 2.17;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[NOSE, 0.935], [2.0, 0.955], [1.8, 0.97], [1.0, 0.97], [0.5, 0.96], [0.42, 0.955], [0.37, 0.8], [0.1, 0.82], [-0.2, 0.88], [-0.6, 0.945], [-1.1, 0.97], [-1.9, 0.97], [-2.26, 0.96]],
    crestX: [[NOSE, 0.8], [1.45, 0.81], [0.9, 0.8], [0.42, 0.77], [0.37, 0.7], [0.0, 0.73], [-0.6, 0.79], [-1.1, 0.8], [-2.26, 0.82]],
    crestY: [[NOSE, 0.375], [2.1, 0.45], [2.0, 0.555], [1.88, 0.655], [1.74, 0.73], [1.58, 0.775], [1.42, 0.79], [1.2, 0.775], [0.9, 0.715], [0.6, 0.65], [0.42, 0.62], [0.36, 0.585], [0.0, 0.59], [-0.3, 0.61], [-0.6, 0.66], [-0.9, 0.745], [-1.15, 0.795], [-1.45, 0.815], [-1.75, 0.8], [-2.02, 0.745], [-2.26, 0.665]],
    wingX: [[NOSE, 0.62], [1.8, 0.628], [1.45, 0.64], [0.9, 0.635], [0.4, 0.61], [-0.1, 0.61], [-0.7, 0.645], [-1.1, 0.64], [-2.26, 0.67]],
    footX: [[NOSE, 0.56], [1.8, 0.555], [1.45, 0.55], [0.9, 0.56], [0.4, 0.565], [-0.1, 0.565], [-0.7, 0.55], [-1.1, 0.52], [-1.8, 0.51], [-2.26, 0.57]],
    valley: [[NOSE, 0.362], [2.0, 0.378], [1.7, 0.39], [1.3, 0.415], [0.95, 0.46], [0.6, 0.515], [0.2, 0.55], [-0.4, 0.57], [-0.9, 0.57], [-1.4, 0.51], [-1.85, 0.425], [-2.26, 0.36]],
    baseX: [[NOSE, 0.4], [1.8, 0.35], [1.4, 0.35], [1.1, 0.385], [0.8, 0.44], [0.4, 0.48], [0.0, 0.475], [-0.5, 0.41], [-1.0, 0.31], [-1.6, 0.21], [-2.26, 0.14]],
    bodyX: [[NOSE, 0.28], [1.8, 0.27], [1.4, 0.285], [1.1, 0.335], [0.8, 0.4], [0.4, 0.44], [0.0, 0.43], [-0.5, 0.35], [-1.0, 0.22], [-1.6, 0.12], [-2.26, 0.06]],
    bodyY: [[NOSE, 0.35], [2.0, 0.39], [1.7, 0.45], [1.35, 0.53], [1.05, 0.6], [0.75, 0.655], [0.35, 0.695], [-0.1, 0.695], [-0.6, 0.67], [-1.1, 0.61], [-1.6, 0.5], [-2.26, 0.38]],
    middle: [[NOSE, 0.338], [2.0, 0.405], [1.7, 0.49], [1.35, 0.58], [1.12, 0.63], [1.02, 0.68], [0.85, 0.8], [0.67, 0.905], [0.48, 0.97], [0.27, 1.0], [0.02, 0.993], [-0.32, 0.93], [-0.75, 0.825], [-1.15, 0.7], [-1.6, 0.55], [-2.26, 0.4]],
  },
  at: [NOSE, 2.12, 2.04, 1.95, 1.85, 1.02, 0.9, 0.76, 0.6, 0.42, 0.37, 0.24, 0.08, -0.1, -0.3, -0.5, -0.7, -0.86, -1.0, -1.125, -1.93, -2.09, -2.26],
  keep: [NOSE, 2.0, 1.0, 0.8, 0.42, 0.37, -0.1, -0.7, -1.95, -2.26],
  sweep: [[0, 0], [0.3, 0.035], [0.6, 0.085], [0.8, 0.13], [0.95, 0.24]],
  tailSweep: [[0, 0], [0.55, 0], [0.95, 0.05]],
  // Behind the panel with the number, the side is open.
  mat: (part, z) => (part === 'side' && z < 0.42 && z > 0.37 ? 'Dark' : undefined),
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

/** The edge of the beak, from the middle outwards. It is lowest at the badge. */
const EDGE: P[] = [[0, 0.265, 2.275], [0.12, 0.281, 2.25], [0.3, 0.316, 2.2], [0.48, 0.352, 2.145], [0.65, 0.385, 2.085]];

export function acuraArxLm(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The beak hangs over a black mouth from corner to corner. In its middle stands a mask with five corners, between two painted struts.
  beak(b, { edge: near ? EDGE : [EDGE[0], EDGE[2], EDGE[4]], back: 2.0, under: 2.0, slant: [0.05, 0.035], light: 0.24 });
  const face = { axis: 2 as const, zone: (p: P) => p[2] > 1.85 };
  b.cut({ ...face, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.6, 0.09], [0.665, 0.17], [0.65, 0.35], [0, 0.35]] });
  if (near) {
    m.plate('Trim', [[0, 0.1, 2.13], [0.16, 0.1, 2.115], [0.26, 0.2, 2.1], [0.235, 0.27, 2.1], [0, 0.26, 2.13]], [0, 0, -0.02]);
    for (const y of [0.145, 0.185, 0.225]) m.plate('Dark', [[0, y, 2.134], [0.195, y, 2.114], [0.195, y + 0.016, 2.114], [0, y + 0.016, 2.134]], [0, 0, -0.002]);
    m.hexa('Paint', [[0.2, 0.08, 2.17], [0.235, 0.08, 2.16], [0.235, 0.08, 2.03], [0.2, 0.08, 2.03], [0.3, 0.205, 2.16], [0.335, 0.205, 2.15], [0.335, 0.205, 2.02], [0.3, 0.205, 2.02]]);
    m.hexa('Paint', [[0.3, 0.205, 2.16], [0.335, 0.205, 2.15], [0.335, 0.205, 2.02], [0.3, 0.205, 2.02], [0.27, 0.32, 2.17], [0.305, 0.325, 2.16], [0.305, 0.325, 2.02], [0.27, 0.32, 2.02]]);
    m.plate('Trim', [[0.35, 0.2, 2.1], [0.64, 0.2, 2.04], [0.64, 0.2, 1.99], [0.35, 0.2, 2.05]], [0, 0.012, 0]);
  }

  // The lamps: a clear wedge that climbs outwards, and a line of light along its foot that goes on towards the badge.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.58 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.012, shape: [[0.645, 0.41], [0.9, 0.435], [0.94, 0.5], [0.935, 0.665], [0.885, 0.705], [0.82, 0.675]] });
  if (near) for (const shape of [[[0.72, 0.462], [0.785, 0.468], [0.8, 0.56], [0.775, 0.56]], [[0.8, 0.47], [0.862, 0.478], [0.872, 0.615], [0.82, 0.605]], [[0.876, 0.485], [0.922, 0.51], [0.92, 0.65], [0.888, 0.67]]] as Pt[][]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape });
  else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: [[0.72, 0.465], [0.91, 0.5], [0.91, 0.65], [0.86, 0.655]] });
  m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.007, shape: [[0.66, 0.42], [0.9, 0.442], [0.928, 0.485], [0.67, 0.438]] });
  // Two dive planes on each corner.
  for (const [y, z] of [[0.165, 0], [0.29, -0.045]]) {
    const plane: P[] = [[0.74, y - 0.01, 2.27 + z], [0.93, y, 2.23 + z], [0.973, y + 0.09, 1.9 + z], [0.86, y + 0.05, 1.96 + z]];
    if (near) m.plate('Paint2', plane, [0, 0.013, 0]);
    else m.face('Paint2', plane, { dir: [0, 1, 0] });
  }
  if (near) m.plate('Trim', [[0.86, 0.06, 2.19], [0.86, 0.06, 2.175], [0.86, 0.29, 2.13], [0.86, 0.29, 2.145]], [0.008, 0, 0]);

  // The windscreen, with black pillars, and a side window that runs to a point.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.49 && p[2] < 1.15 && p[2] > -0.62;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.075], [0.2, 1.05], [0.33, 0.93], [0.375, 0.76], [0.34, 0.58], [0.2, 0.5], [0, 0.48]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.7, 0.715], [0.56, 0.835], [0.36, 0.905], [0.1, 0.9], [-0.03, 0.725]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.009, shape: [[-0.055, 0.725], [0.07, 0.895], [-0.17, 0.85], [-0.45, 0.735]], zone: (p) => cabin(p) && p[0] > 0.15 });

  // Open tops over the front wheels, slats over the rear ones.
  const above = (p: P) => p[1] > 0.6;
  if (near) b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.67, 1.52], [0.87, 1.48], [0.88, 1.2], [0.67, 1.26]], zone: above });
  b.louvres([0.69, 0.91], [-1.4, -1.74], 5);

  // The flank: the open side behind the number, and a pointed leaf of an inlet ahead of the rear wheel.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.12, shape: [[0.37, 0.09], [0.37, 0.54], [0.2, 0.5], [0.02, 0.3], [-0.05, 0.09]], zone: (p) => p[0] > 0.76 && p[2] < 0.38 });
  b.cut({ axis: 0, mat: 'Dark', wall: 'Trim', depth: 0.045, shape: [[-0.42, 0.33], [-0.62, 0.43], [-0.98, 0.45], [-1.02, 0.39], [-0.8, 0.32]], zone: (p) => p[0] > 0.8 && p[2] < -0.3 });
  if (near) {
    m.plate('Paint', [[0.945, 0.07, 0.3], [0.945, 0.3, 0.24], [0.945, 0.24, 0.1], [0.945, 0.07, -0.12]], [0.012, 0, 0]);
    m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: [[-0.28, 0.1], [-0.288, 0.1], [-0.288, 0.56], [-0.28, 0.56]], zone: (p) => p[0] > 0.8 });
  }

  // The back: each wing ends in a black corner with two leaning strips of light, like the two legs of the badge.
  const z = -2.245;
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
    mirrors(whole, [0.74, 0.9, 1.05], [0.74, 0.74, 1.07]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.05, 0), on(1.05, 0.014), on(1.025, 0.014), on(1.025, 0), on(0.6, 0), on(0.6, 0.014), on(0.58, 0.014), on(0.58, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, -0.05], [0, 1.0995, -0.06]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'silver');
}
