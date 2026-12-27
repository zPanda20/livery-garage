import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, tube } from '../lmp900/parts';
import { beak, redBlade, type Brow } from './cadillac';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Cadillac LMP-12 Evo: the same invented car five years on, about 2017, and closer to the DPi-V.R. A low bonnet like an
 * arrow, whose lip runs from wing to wing over a thin black gap, blunt wings with a thin blade of light that folds in at the top, a
 * small cabin, flanks cut away under a sharp shoulder that hooks forward, and red blades of the same shape at the back.
 */
const LIP = 1.8;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.2, 0.94], [2.05, 0.963], [1.8, 0.97], [1.0, 0.97], [0.68, 0.965], [0.62, 0.955], [0.56, 0.75], [0.2, 0.735], [-0.16, 0.76], [-0.2, 0.86], [-0.5, 0.92], [-0.9, 0.965], [-1.1, 0.97], [-1.9, 0.97], [-2.27, 0.965]],
    crestX: [[2.2, 0.84], [1.45, 0.84], [0.68, 0.83], [0.56, 0.68], [0.2, 0.66], [-0.16, 0.68], [-0.2, 0.75], [-0.6, 0.79], [-1.1, 0.83], [-2.27, 0.86]],
    crestY: [[2.2, 0.47], [2.15, 0.57], [2.06, 0.645], [1.94, 0.7], [1.78, 0.75], [1.6, 0.783], [1.42, 0.79], [1.15, 0.775], [0.9, 0.745], [0.68, 0.71], [0.62, 0.695], [0.56, 0.56], [0.2, 0.545], [-0.16, 0.55], [-0.2, 0.635], [-0.45, 0.7], [-0.8, 0.77], [-1.15, 0.81], [-1.5, 0.815], [-1.8, 0.785], [-2.05, 0.74], [-2.27, 0.69]],
    wingX: [[2.2, 0.62], [1.8, 0.63], [1.45, 0.645], [0.7, 0.645], [0.56, 0.58], [0.2, 0.56], [-0.16, 0.58], [-0.22, 0.6], [-0.9, 0.638], [-1.9, 0.645], [-2.27, 0.67]],
    footX: [[2.2, 0.59], [1.8, 0.57], [1.45, 0.56], [0.7, 0.56], [0.2, 0.51], [-0.2, 0.52], [-0.9, 0.53], [-1.6, 0.49], [-2.27, 0.5]],
    valley: [[2.2, 0.08], [LIP, 0.085], [LIP - 0.03, 0.325], [1.5, 0.41], [1.2, 0.47], [0.8, 0.515], [0.3, 0.51], [-0.2, 0.5], [-0.8, 0.49], [-1.3, 0.455], [-1.8, 0.4], [-2.27, 0.35]],
    baseX: [[2.2, 0.3], [1.7, 0.31], [1.3, 0.345], [1.0, 0.39], [0.6, 0.44], [0.2, 0.445], [-0.3, 0.395], [-0.8, 0.29], [-1.4, 0.18], [-2.27, 0.12]],
    bodyX: [[2.2, 0.24], [1.7, 0.25], [1.3, 0.285], [1.0, 0.335], [0.6, 0.39], [0.2, 0.395], [-0.3, 0.335], [-0.8, 0.215], [-1.4, 0.095], [-2.27, 0.05]],
    bodyY: [[2.2, 0.082], [LIP, 0.087], [LIP - 0.03, 0.42], [1.5, 0.505], [1.2, 0.575], [1.0, 0.62], [0.7, 0.675], [0.3, 0.705], [-0.2, 0.7], [-0.7, 0.66], [-1.2, 0.575], [-1.7, 0.475], [-2.27, 0.38]],
    middle: [[2.2, 0.084], [LIP, 0.089], [LIP - 0.03, 0.455], [1.5, 0.547], [1.25, 0.617], [1.12, 0.65], [0.97, 0.75], [0.8, 0.87], [0.63, 0.965], [0.46, 1.02], [0.28, 1.04], [0.05, 1.03], [-0.3, 0.96], [-0.7, 0.83], [-1.1, 0.69], [-1.6, 0.54], [-2.27, 0.4]],
  },
  at: [2.2, 2.16, 2.08, 1.96, LIP + 0.03, 1.02, 0.9, 0.78, 0.68, 0.62, 0.56, 0.4, 0.22, 0.03, -0.16, -0.2, -0.34, -0.5, -0.68, -0.86, -1.0, -1.125, -1.92, -2.08, -2.27],
  keep: [2.2, 2.08, LIP + 0.03, 1.02, 0.62, 0.56, -0.16, -0.2, -0.95, -1.93, -2.27],
  sweep: [[0, 0], [0.58, 0], [0.64, 0.015], [0.84, 0.02], [0.95, 0.1]],
  tailSweep: [[0, 0.06], [0.5, 0.06], [0.66, 0], [0.97, 0]],
  round: 0.03,
  mat: (part, z) => ((part === 'valley' || part === 'body') && z > LIP - 0.03 ? (z > LIP ? 'Trim' : 'Dark') : part === 'side' && z < 0.62 && z > 0.56 ? 'Dark' : undefined),
};
const BROW: Brow = [[0, 0.168, 2.27], [0.11, 0.194, 2.225], [0.252, 0.236, 2.13], [0.307, 0.246, 2.095], [0.42, 0.25, 2.06], [0.52, 0.248, 2.055], [0.625, 0.244, 2.065]];

export function cadillacLmp12Evo(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  beak(b, BROW, { from: LIP - 0.035, wall: LIP, thick: 0.03, inner: 0.55, crown: 0.62, far: [0, 2, 3, 6] });
  if (near) {
    // Upright fins stand in the low black gap under the lip.
    for (const x of [0.16, 0.34, 0.5]) m.plate('Trim', [[x, 0.066, 2.17], [x, 0.066, 1.95], [x, 0.225, 1.95], [x, x < 0.2 ? 0.18 : 0.215, x < 0.2 ? 2.14 : 2.03]], [0.013, 0, 0]);
    // The little wings low on each corner.
    m.plate('Trim', [[0.82, 0.13, 2.28], [0.965, 0.145, 2.2], [0.973, 0.175, 1.92], [0.9, 0.14, 2.0]], [0, 0.012, 0]);
  }

  // The windscreen, and a side window with a dark band that runs to a point over the shoulder.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.46 && p[2] < 1.16 && p[2] > -0.75;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.105], [0.17, 1.075], [0.285, 0.95], [0.325, 0.79], [0.3, 0.64], [0.19, 0.56], [0, 0.54]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.67, 0.73], [0.53, 0.865], [0.37, 0.925], [0.12, 0.92], [0.04, 0.735]], zone: (p) => cabin(p) && p[0] > 0.17 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: [[0.01, 0.735], [0.09, 0.92], [-0.12, 0.89], [-0.6, 0.745]], zone: (p) => cabin(p) && p[0] > 0.12 });
  if (near) for (const [mat, r, d] of [['Steel', 0.04, 0.009], ['Dark', 0.024, 0.012]] as const) m.sticker({ axis: 0, on: ['Paint', 'Dark'], mat, depth: d, shape: disc(-0.12, 0.8, r, 9), zone: cabin });

  // The lamps: a dark cover with rows of small square lights, and the blade: down the whole outer edge, and folded in at the top.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  b.cut({ ...front, mat: 'Dark', depth: 0.012, shape: [[0.68, 0.4], [0.885, 0.36], [0.885, 0.61], [0.83, 0.645], [0.7, 0.61], [0.65, 0.54]] });
  const blade: Pt[][] = [[[0.892, 0.13], [0.905, 0.13], [0.94, 0.4], [0.912, 0.4]], [[0.912, 0.4], [0.94, 0.4], [0.93, 0.655], [0.9, 0.64]]];
  for (const shape of blade) m.sticker({ ...front, mat: 'Headlight', depth: 0.008, shape });
  m.sticker({ axis: 1, mat: 'Headlight', depth: 0.008, shape: [[0.93, 1.99], [0.895, 1.94], [0.75, 1.985], [0.75, 2.015], [0.898, 2.0]], zone: (p) => p[2] > 1.85 && p[1] > 0.55 });
  const lights: [number, number][] = near ? [[0.7, 0.545], [0.76, 0.56], [0.82, 0.575], [0.71, 0.465], [0.77, 0.46], [0.83, 0.455]] : [[0.72, 0.52], [0.81, 0.53]];
  const s = near ? 0.021 : 0.03;
  for (const [x, y] of lights) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: [[x - s, y - s], [x + s, y - s * 0.8], [x + s, y + s * 1.2], [x - s, y + s]] });
  // The open top over each front wheel.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.68, 1.56], [0.9, 1.54], [0.9, 1.22], [0.68, 1.26]], zone: (p) => p[1] > 0.6 && p[2] > 1 });
  b.louvres([0.7, 0.92], [-1.4, -1.72], 5);

  // The mouth under the hook of the shoulder.
  b.cut({ axis: 2, mat: 'Dark', depth: near ? 0.12 : 0.004, shape: [[0.61, 0.555], [0.76, 0.545], [0.8, 0.57], [0.74, 0.615], [0.63, 0.615]], zone: (p) => p[2] < -0.1 && p[2] > -0.3 });
  // The flank below is cut away, from the panel behind the front wheel on.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.16, shape: [[0.56, 0.085], [0.56, 0.44], [0.45, 0.42], [-0.2, 0.2], [-0.45, 0.085]], zone: (p) => p[0] > 0.68 && p[2] < 0.58 && p[2] > -0.9 });
  // A blade leans forward beside it, on the line of the panel.
  if (near) m.plate('Paint2', [[0.945, 0.07, 0.3], [0.945, 0.07, 0.12], [0.945, 0.4, 0.44], [0.945, 0.4, 0.53]], [0.013, 0, 0]);

  // The back: black slats in open corners, and a red blade up the outer edge that folds in at the top.
  redBlade(m, detail, [[0.957, 0.2], [0.957, 0.655], [0.72, 0.665]], -2.3, 0.026, true);
  if (near) {
    for (const y of [0.34, 0.4, 0.46, 0.52, 0.58]) m.plate('Trim', [[0.62 + (y - 0.34) * 0.4, y, -2.2], [0.93, y, -2.2], [0.93, y, -2.275], [0.62 + (y - 0.34) * 0.4, y, -2.275]], [0, 0.013, 0]);
    m.plate('Trim', [[0.6, 0.1, -2.29], [0.957, 0.1, -2.29], [0.957, 0.31, -2.29], [0.6, 0.31, -2.29]], [0, 0, -0.014]);
  }
  m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.885, 0.08], [-2.02, 0.2], [-2.27, 0.24], [-2.27, 0.08]], zone: (p) => p[0] > 0.9 });

  underside(m, detail, {
    splitter: [[0, 2.325], [0.45, 2.315], [0.8, 2.3], [0.95, 2.26], [0.972, 2.1]],
    plate: [[-1.98, 1.09], [-2.325, 1.09], [-2.325, 0.72], [-2.2, 0.68], [-1.98, 0.86]],
    wall: [[-1.93, 0.06], [-2.31, 0.07], [-2.31, 0.28], [-1.93, 0.14]],
  });

  const whole = m.mirrored();
  // The scoop is a flat letterbox over the windscreen. The fin has a line of red light down its end, over the tail.
  const box = (z: number, w: number, y0: number, y1: number): P[] => [[-w, y0, z], [w, y0, z], [w * 0.8, y1, z], [-w * 0.8, y1, z]];
  whole.hexa('Paint2', [...box(0.5, 0.125, 1.01, 1.085), ...box(0.05, 0.1, 1.01, 1.095)]);
  whole.hexa('Paint2', [...box(0.05, 0.1, 1.01, 1.095), ...box(-0.5, 0.014, 0.88, 1.095)]);
  whole.face('Dark', box(0.503, 0.108, 1.03, 1.073), { dir: [0, 0, 1] });
  fin(whole, detail, [[-0.45, 0.9, 1.095], [-1.0, 0.7, 1.097], [-1.6, 0.52, 1.097], [-1.86, 0.44, 1.095], [-1.945, 0.6, 1.09]]);
  whole.hexa('Taillight', [[-0.013, 0.46, -2.05], [0.013, 0.46, -2.05], [0.013, 0.44, -2.12], [-0.013, 0.44, -2.12], [-0.013, 0.74, -1.93], [0.013, 0.74, -1.93], [0.013, 0.74, -1.955], [-0.013, 0.74, -1.955]]);
  if (near) {
    // The mirrors stand on the back of the front wings.
    for (const d of [1, -1]) {
      const pod = (z: number, w: number, foot: number, top: number): P[] => [[d * (0.76 - w), foot, z], [d * (0.76 + w), foot, z], [d * (0.76 + w), top, z], [d * (0.76 - w), top, z]];
      whole.hexa('Paint2', [...pod(0.95, 0.04, 0.74, 0.81), ...pod(0.76, 0.085, 0.74, 0.855)]);
      whole.face('Dark', pod(0.757, 0.074, 0.755, 0.842), { dir: [0, 0, -1] });
    }
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.07, 0), on(1.07, 0.014), on(1.045, 0.014), on(1.045, 0), on(0.66, 0), on(0.66, 0.014), on(0.64, 0.014), on(0.64, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, 0.0], [0, 1.0998, -0.03]], [0.04, 0.1]);
  }
  return assemble(whole, detail, 'dark');
}
