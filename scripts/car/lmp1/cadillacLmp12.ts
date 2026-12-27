import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { beak, redBlade, type Brow } from './cadillac';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Cadillac LMP-12: a car that never was. Cadillac's own prototypes stopped with the LMP-02 of 2002; this is the closed one it
 * could have built for 2012, with the face of the DPi-V.R of 2017. Tall round wings, a broad low bonnet with the crest on its
 * point over one slim grille as wide as the car's middle, two big lamps one above the other like the LMP-02's, and a blade of light beside them.
 */
const LIP = 1.93;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.15, 0.935], [2.0, 0.957], [1.8, 0.97], [1.0, 0.97], [0.66, 0.962], [0.6, 0.95], [0.54, 0.83], [0.15, 0.815], [-0.3, 0.845], [-0.75, 0.93], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.96]],
    crestX: [[2.15, 0.82], [1.45, 0.82], [0.9, 0.81], [0.54, 0.74], [0.1, 0.73], [-0.5, 0.77], [-1.1, 0.81], [-2.24, 0.83]],
    crestY: [[2.15, 0.2], [2.1, 0.37], [2.03, 0.51], [1.93, 0.635], [1.8, 0.725], [1.63, 0.78], [1.42, 0.8], [1.2, 0.78], [0.95, 0.72], [0.7, 0.655], [0.54, 0.615], [0.2, 0.58], [-0.15, 0.575], [-0.45, 0.62], [-0.75, 0.705], [-1.05, 0.775], [-1.35, 0.805], [-1.6, 0.8], [-1.85, 0.765], [-2.05, 0.72], [-2.24, 0.67]],
    wingX: [[2.15, 0.655], [1.8, 0.65], [1.1, 0.645], [0.5, 0.64], [-0.4, 0.63], [-1.1, 0.638], [-2.24, 0.65]],
    footX: [[2.15, 0.62], [1.8, 0.59], [1.45, 0.575], [0.9, 0.58], [0.5, 0.59], [-0.4, 0.58], [-1.1, 0.54], [-2.24, 0.53]],
    valley: [[2.15, 0.08], [LIP, 0.085], [LIP - 0.03, 0.285], [1.6, 0.35], [1.2, 0.43], [0.9, 0.495], [0.5, 0.53], [0.0, 0.53], [-0.5, 0.535], [-1.0, 0.54], [-1.5, 0.515], [-2.24, 0.44]],
    baseX: [[2.15, 0.45], [1.7, 0.43], [1.2, 0.43], [0.9, 0.445], [0.5, 0.48], [0.1, 0.485], [-0.4, 0.44], [-1.0, 0.33], [-1.7, 0.22], [-2.24, 0.16]],
    bodyX: [[2.15, 0.4], [1.7, 0.375], [1.2, 0.38], [0.9, 0.4], [0.5, 0.445], [0.1, 0.445], [-0.4, 0.385], [-1.0, 0.25], [-1.7, 0.13], [-2.24, 0.09]],
    bodyY: [[2.15, 0.082], [LIP, 0.087], [LIP - 0.03, 0.39], [1.6, 0.482], [1.2, 0.578], [0.95, 0.627], [0.6, 0.67], [0.3, 0.7], [-0.1, 0.7], [-0.6, 0.665], [-1.1, 0.615], [-1.6, 0.56], [-2.24, 0.47]],
    middle: [[2.15, 0.084], [LIP, 0.089], [LIP - 0.03, 0.418], [1.6, 0.513], [1.2, 0.612], [1.06, 0.642], [0.92, 0.725], [0.74, 0.85], [0.56, 0.95], [0.38, 1.005], [0.18, 1.02], [-0.05, 1.005], [-0.4, 0.93], [-0.8, 0.82], [-1.2, 0.705], [-1.6, 0.605], [-2.24, 0.49]],
  },
  at: [2.15, 2.1, 2.02, LIP, LIP - 0.03, 1.05, 0.94, 0.8, 0.66, 0.6, 0.54, 0.38, 0.2, 0.02, -0.18, -0.4, -0.6, -0.8, -0.98, -1.125, -1.92, -2.08, -2.24],
  keep: [2.15, 2.02, LIP, LIP - 0.03, 1.02, 0.86, 0.6, 0.54, 0.2, -0.3, -0.95, -1.93, -2.24],
  sweep: [[0, 0], [0.6, 0], [0.66, 0.02], [0.82, 0.01], [0.94, 0.09]],
  // The edges are sharper than on the other cars.
  round: 0.036,
  mat: (part, z) => ((part === 'valley' || part === 'body') && z > LIP - 0.03 ? (z > LIP ? 'Trim' : 'Dark') : part === 'side' && z < 0.6 && z > 0.54 ? 'Dark' : undefined),
};
const BROW: Brow = [[0, 0.222, 2.225], [0.13, 0.24, 2.2], [0.27, 0.256, 2.165], [0.385, 0.262, 2.135], [0.44, 0.262, 2.12], [0.53, 0.258, 2.1], [0.655, 0.248, 2.075]];

export function cadillacLmp12(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  beak(b, BROW, { from: LIP - 0.035, wall: LIP, thick: 0.034, inner: 0.57, far: [0, 3, 4, 6] });
  // The grille under it, in squares.
  if (near) {
    for (const [y, z] of [[0.115, 2.11], [0.165, 2.1]]) m.plate('Steel', [[0, y, z], [0.58, y, z - 0.08], [0.58, y, z - 0.11], [0, y, z - 0.03]], [0, 0.009, 0]);
    for (const x of [0.1, 0.22, 0.34, 0.46]) m.plate('Trim', [[x, 0.066, 2.09 - x * 0.13], [x, 0.066, 2.05 - x * 0.13], [x, 0.22, 2.03 - x * 0.13], [x, 0.22, 2.07 - x * 0.13]], [0.01, 0, 0]);
    m.plate('Trim', [[0.6, 0.06, 2.2], [0.6, 0.06, 1.95], [0.6, 0.23, 1.95], [0.6, 0.235, 2.07]], [0.014, 0, 0]);
    m.plate('Paint2', [[0.8, 0.16, 2.25], [0.955, 0.17, 2.19], [0.972, 0.195, 1.97], [0.87, 0.165, 2.04]], [0, 0.012, 0]);
  }

  // The windscreen, and a side window that runs to a point behind.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.48 && p[2] < 1.07 && p[2] > -0.6;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.02], [0.2, 0.995], [0.325, 0.89], [0.37, 0.74], [0.34, 0.58], [0.2, 0.49], [0, 0.47]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.63, 0.715], [0.48, 0.855], [0.32, 0.915], [0.1, 0.91], [-0.32, 0.725]], zone: (p) => cabin(p) && p[0] > 0.2 });

  // The lamps: two big ones, one above the other, in a tall dark cover, and the blade of light down its outer edge.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  b.cut({ ...front, mat: 'Dark', depth: 0.012, shape: [[0.745, 0.25], [0.87, 0.23], [0.925, 0.25], [0.94, 0.55], [0.905, 0.7], [0.78, 0.7], [0.7, 0.6], [0.695, 0.36]] });
  const blade: Pt[][] = [[[0.888, 0.25], [0.914, 0.252], [0.929, 0.54], [0.903, 0.54]], [[0.903, 0.54], [0.929, 0.54], [0.898, 0.692], [0.872, 0.692]]];
  for (const shape of blade) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.012, shape });
  for (const [x, y] of [[0.795, 0.575], [0.795, 0.41]]) {
    if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.005, shape: disc(x, y, 0.066, 8) });
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.01, shape: disc(x, y, 0.047, near ? 8 : 5) });
  }
  b.louvres([0.7, 0.91], [1.62, 1.32], 4);
  b.louvres([0.7, 0.91], [-1.4, -1.7], 4);

  // Behind the front wheel the panel ends on a line that leans forward, and the flank stands back behind it.
  const flank = (p: P) => p[0] > 0.78;
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.09, shape: [[0.54, 0.09], [0.54, 0.46], [0.42, 0.46], [0.12, 0.09]], zone: (p) => flank(p) && p[2] < 0.55 });
  if (near) for (const [mat, r, d] of [['Steel', 0.045, 0.004], ['Dark', 0.028, 0.007]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.42, 0.735, r, 9), zone: (p) => cabin(p) && p[0] > 0.15 });

  // The end of each rear wing: black, with a tall blade of red light at its edge.
  redBlade(m, detail, [[0.945, 0.17], [0.945, 0.63]], -2.27, 0.032);
  if (near) for (const y of [0.36, 0.43, 0.5]) m.plate('Trim', [[0.6, y, -2.17], [0.905, y, -2.17], [0.905, y, -2.24], [0.6, y, -2.24]], [0, 0.014, 0]);
  m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.88, 0.08], [-2.0, 0.26], [-2.24, 0.3], [-2.24, 0.08]], zone: (p) => p[0] > 0.9 });
  m.face('Taillight', [[0, 0.33, -2.2], [0.012, 0.33, -2.2], [0.012, 0.42, -2.2], [0, 0.42, -2.2]], { dir: [0, 0, -1] });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.3, 2.31], [0.7, 2.27], [0.93, 2.25], [0.965, 2.12]],
    plate: [[-1.95, 1.05], [-2.325, 1.075], [-2.325, 0.6], [-2.12, 0.6], [-1.95, 0.8]],
    wall: [[-1.95, 0.06], [-2.3, 0.07], [-2.3, 0.31], [-1.95, 0.31]],
  });

  const whole = m.mirrored();
  hump(whole, detail, [
    { z: 0.38, x: 0, foot: 0.12, shoulder: 0.1, base: 0.97, top: 1.088 },
    { z: 0.24, x: 0, foot: 0.12, shoulder: 0.096, base: 0.985, top: 1.094 },
    { z: 0.0, x: 0, foot: 0.1, shoulder: 0.062, base: 0.975, top: 1.094 },
    { z: -0.38, x: 0, foot: 0.05, shoulder: 0.02, base: 0.9, top: 1.094 },
  ], 'Paint2');
  fin(whole, detail, [[-0.22, 0.88, 1.094], [-0.8, 0.76, 1.094], [-1.5, 0.58, 1.09], [-1.9, 0.52, 1.085], [-1.95, 0.52, 1.04]]);
  if (near) {
    mirrors(whole, [0.77, 0.92, 1.08], [0.77, 0.74, 1.1]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(0.97, 0), on(0.97, 0.014), on(0.945, 0.014), on(0.945, 0), on(0.55, 0), on(0.55, 0.014), on(0.53, 0.014), on(0.53, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, -0.1], [0, 1.0995, -0.11]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'silver');
}
