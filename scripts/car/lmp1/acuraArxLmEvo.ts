import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { hump, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Acura ARX-LM Evo: the same invented car a few years on, as an LMP1 of about 2017. The face is that of the ARX-06: a sharp beak
 * from wing to wing over one black gap, and a hook of light that runs along its edge and up the outside of each lamp. The rest is
 * late LMP1: a small cabin, a waist cut deep under the sidepods, high rear wings with an open mouth, and little behind them.
 */
const LIP = 1.93;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  round: 0.035,
  lines: {
    side: [[2.15, 0.945], [1.8, 0.97], [1.0, 0.97], [0.64, 0.965], [0.6, 0.955], [0.54, 0.76], [0.3, 0.725], [-0.05, 0.745], [-0.4, 0.82], [-0.75, 0.915], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.955]],
    crestX: [[2.15, 0.84], [1.45, 0.84], [0.64, 0.83], [0.54, 0.69], [0.0, 0.67], [-0.5, 0.75], [-1.1, 0.83], [-2.24, 0.87]],
    crestY: [[2.15, 0.425], [2.08, 0.53], [1.98, 0.64], [1.87, 0.73], [1.72, 0.785], [1.42, 0.805], [1.2, 0.795], [0.95, 0.765], [0.72, 0.725], [0.62, 0.69], [0.55, 0.575], [0.2, 0.585], [-0.2, 0.62], [-0.52, 0.655], [-0.58, 0.76], [-0.85, 0.81], [-1.2, 0.825], [-1.55, 0.82], [-1.85, 0.775], [-2.24, 0.665]],
    wingX: [[2.15, 0.63], [1.8, 0.64], [1.45, 0.645], [1.0, 0.645], [0.6, 0.62], [0.2, 0.575], [-0.2, 0.585], [-0.6, 0.63], [-1.1, 0.645], [-1.9, 0.68], [-2.24, 0.73]],
    footX: [[2.15, 0.605], [1.8, 0.575], [1.45, 0.555], [1.0, 0.55], [0.5, 0.53], [0.0, 0.52], [-0.6, 0.52], [-1.1, 0.49], [-1.7, 0.47], [-2.24, 0.52]],
    valley: [[2.15, 0.08], [LIP, 0.085], [LIP - 0.03, 0.405], [1.6, 0.42], [1.2, 0.455], [0.8, 0.5], [0.4, 0.535], [-0.1, 0.555], [-0.6, 0.545], [-1.0, 0.5], [-1.5, 0.415], [-1.9, 0.355], [-2.24, 0.33]],
    baseX: [[2.15, 0.46], [LIP, 0.45], [1.6, 0.385], [1.25, 0.37], [0.9, 0.42], [0.5, 0.465], [0.1, 0.46], [-0.4, 0.385], [-1.0, 0.255], [-1.6, 0.18], [-2.24, 0.12]],
    bodyX: [[2.15, 0.25], [LIP, 0.24], [1.6, 0.25], [1.25, 0.285], [0.9, 0.365], [0.5, 0.42], [0.1, 0.415], [-0.4, 0.325], [-1.0, 0.18], [-1.6, 0.09], [-2.24, 0.05]],
    bodyY: [[2.15, 0.082], [LIP, 0.087], [LIP - 0.03, 0.44], [1.6, 0.515], [1.25, 0.59], [0.95, 0.635], [0.5, 0.69], [0.0, 0.705], [-0.5, 0.68], [-1.1, 0.58], [-1.6, 0.475], [-2.24, 0.375]],
    middle: [[2.15, 0.084], [LIP, 0.089], [LIP - 0.03, 0.45], [1.6, 0.535], [1.3, 0.612], [1.2, 0.645], [1.02, 0.765], [0.84, 0.88], [0.66, 0.968], [0.48, 1.02], [0.28, 1.042], [0.03, 1.03], [-0.32, 0.96], [-0.72, 0.83], [-1.1, 0.69], [-1.6, 0.525], [-2.24, 0.395]],
  },
  at: [2.15, 2.1, 2.03, 1.95, LIP, LIP - 0.03, 1.06, 0.94, 0.8, 0.66, 0.6, 0.54, 0.4, 0.2, 0.0, -0.18, -0.36, -0.52, -0.58, -0.72, -0.86, -1.0, -1.125, -1.92, -2.08, -2.24],
  keep: [2.15, LIP, LIP - 0.03, 1.02, 0.62, 0.54, -0.52, -0.58, -1.92, -2.24],
  sweep: [[0, 0], [0.56, 0], [0.63, 0.01], [0.83, 0.04], [0.95, 0.15]],
  tailSweep: [[0, 0], [0.5, 0], [0.95, 0.06]],
  mat: (part, z) => ((part === 'valley' || part === 'body') && z > LIP - 0.03 ? (z > LIP ? 'Trim' : 'Dark') : (part === 'side' && z < 0.6 && z > 0.54) || (part === 'valley' && z < -1.8) ? 'Dark' : undefined),
};

/**
 * The beak: a sheet on each side of a crease in the middle, from the bonnet out to a hard edge. The edge has a slanted
 * face, and on it lies the line of light that starts beside the badge and grows towards the lamp. Under it is a black gap.
 */
function beak(b: Body, { edge, back, under, slant: [up, in_], light }: { edge: P[]; back: number; under: number; slant: Pt; light: number }) {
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

/** The edge of the beak, from the middle outwards. It comes to a point at the badge and runs straight to the lamps. */
const EDGE: P[] = [[0, 0.262, 2.285], [0.13, 0.279, 2.255], [0.38, 0.325, 2.19], [0.64, 0.38, 2.115]];

export function acuraArxLmEvo(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The beak: one flat sheet on each side of the crease, and a hard edge over the gap.
  beak(b, { edge: near ? EDGE : [EDGE[0], EDGE[1], EDGE[3]], back: LIP - 0.045, under: LIP, slant: [0.045, 0.05], light: 0.17 });
  // The keel in the middle of the gap, and a blade on either side.
  m.hexa('Trim', [[0, 0.07, 2.16], [0.05, 0.07, 2.13], [0.05, 0.07, LIP], [0, 0.07, LIP], [0, 0.26, 2.2], [0.09, 0.26, 2.15], [0.09, 0.26, LIP], [0, 0.26, LIP]]);
  if (near) for (const x of [0.3, 0.56]) m.plate('Trim', [[x, 0.066, 2.12], [x + 0.03, 0.31, 2.08], [x + 0.03, 0.31, 1.95], [x, 0.066, 1.95]], [0.013, 0, 0]);

  // The lamps: a dark panel with rows of small lights like cut stones, held by a hook of light. The hook starts on the edge of the beak.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.58 };
  b.cut({ ...front, mat: 'Dark', depth: 0.012, shape: [[0.635, 0.4], [0.895, 0.405], [0.945, 0.47], [0.942, 0.69], [0.905, 0.735], [0.8, 0.725], [0.645, 0.59]] });
  const hook: Pt[][] = [[[0.638, 0.405], [0.885, 0.412], [0.9, 0.46], [0.638, 0.445]], [[0.88, 0.415], [0.938, 0.482], [0.936, 0.685], [0.898, 0.725], [0.88, 0.5]]];
  for (const shape of hook) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.007, shape });
  const cells = near ? [0, 1, 2].flatMap((r) => [0, 1, 2].filter((c) => c + r > 0 && (r < 2 || c > 0)).map((c): Pt => [0.697 + c * 0.066 + r * 0.012, 0.502 + r * 0.075])) : [];
  for (const [x, y] of cells) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[x - 0.026, y], [x, y - 0.031], [x + 0.026, y], [x, y + 0.031]] });
  // One broad dive plane on each corner, with a tip that turns up, on a thin stay.
  const plane: P[] = [[0.7, 0.215, 2.27], [0.9, 0.225, 2.2], [0.972, 0.29, 1.93], [0.88, 0.27, 1.95]];
  if (near) {
    m.plate('Paint2', plane, [0, 0.013, 0]);
    m.plate('Paint2', [[0.9, 0.228, 2.2], [0.965, 0.29, 2.17], [0.973, 0.33, 1.97], [0.95, 0.27, 1.99]], [0, 0.012, 0]);
    m.plate('Trim', [[0.8, 0.06, 2.2], [0.8, 0.06, 2.19], [0.8, 0.225, 2.19], [0.8, 0.225, 2.2]], [0.008, 0, 0]);
  } else m.face('Paint2', plane, { dir: [0, 1, 0] });

  // The cabin: one dark visor. Screen and side windows meet in a thin pillar and run out in a point behind.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.48 && p[2] < 1.28 && p[2] > -0.8;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.19], [0.2, 1.15], [0.325, 0.99], [0.37, 0.8], [0.335, 0.64], [0.2, 0.55], [0, 0.53]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.72, 0.705], [0.61, 0.85], [0.42, 0.93], [0.08, 0.92], [0.02, 0.715]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Glass', depth: 0.009, shape: [[-0.01, 0.715], [0.05, 0.915], [-0.25, 0.845], [-0.62, 0.71]], zone: (p) => cabin(p) && p[0] > 0.12 });

  // The front wings are open on top, from the wheel to the end, with the mirror in it.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.035, shape: [[0.68, 1.5], [0.9, 1.56], [0.91, 1.16], [0.68, 1.02]], zone: (p) => p[1] > 0.6 && p[2] > 0.9 });
  if (near) m.sticker({ axis: 2, from: -1, mat: 'Glass', depth: 0.006, shape: [[0.67, 0.6], [0.9, 0.6], [0.89, 0.675], [0.69, 0.68]], zone: (p) => p[2] > 0.5 && p[2] < 0.64 });
  // The mouth in the front of each rear wing: a sharp slanted opening.
  b.cut({ axis: 2, mat: 'Dark', depth: near ? 0.12 : 0.004, shape: [[0.62, 0.66], [0.83, 0.655], [0.85, 0.71], [0.8, 0.765], [0.66, 0.765]], zone: (p) => p[2] < -0.48 && p[2] > -1.05 });
  if (near) for (const z of [-1.36, -1.48, -1.6]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.7, z], [0.92, z + 0.07], [0.92, z + 0.035], [0.7, z - 0.035]], zone: (p) => p[1] > 0.6 });

  // The waist: a long cut under the sidepod, from high behind the front wheel down to the floor, with a slanted blade across it.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.17, shape: [[0.54, 0.085], [0.54, 0.46], [0.38, 0.45], [-0.55, 0.24], [-0.98, 0.085]], zone: (p) => p[0] > 0.68 && p[2] < 0.56 && p[2] > -1.12 });
  if (near) {
    m.plate('Paint', [[0.955, 0.09, 0.6], [0.955, 0.33, 0.6], [0.955, 0.27, 0.42], [0.955, 0.09, -0.3]], [0.013, 0, 0]);
    m.plate('Trim', [[0.945, 0.07, -0.05], [0.945, 0.13, -0.05], [0.945, 0.13, -0.95], [0.945, 0.07, -0.95]], [0.012, 0, 0]);
  }

  // The back: a black shelf from corner to corner. A line of light falls down the end of each wing, turns the corner and runs in towards the badge.
  const z = -2.235;
  const end: P[] = [[0.6, 0.29, z], [0.935, 0.29, z], [0.945, 0.56, z], [0.88, 0.61, z], [0.76, 0.6, z], [0.62, 0.42, z]];
  if (near) m.plate('Trim', end, [0, 0, 0.03]);
  else m.face('Trim', end, { dir: [0, 0, -1] });
  m.hexa('Trim', [[0, 0.285, -2.19], [0.62, 0.285, -2.19], [0.62, 0.37, -2.19], [0, 0.35, -2.19], [0, 0.285, -2.26], [0.62, 0.285, -2.24], [0.62, 0.37, -2.24], [0, 0.35, -2.26]]);
  const line: Pt[][] = [[[0.918, 0.585], [0.937, 0.567], [0.9, 0.335], [0.878, 0.345]], [[0.9, 0.335], [0.872, 0.312], [0.79, 0.372], [0.8, 0.39]], [[0.8, 0.39], [0.8, 0.37], [0.36, 0.33], [0.3, 0.342]]];
  const depth = (x: number) => (x > 0.6 ? z - 0.005 : -2.268 + (x / 0.6) * 0.022);
  for (const [i, shape] of line.entries()) m.face('Taillight', shape.map(([x, y]): P => [x, y, i === 2 ? Math.min(depth(x), z - 0.012) : z - 0.005]), { dir: [0, 0, -1] });
  // The lamp goes round the corner as a wedge on the side.
  m.sticker({ axis: 0, mat: 'Taillight', depth: 0.004, shape: [[-1.98, 0.655], [-2.23, 0.6], [-2.23, 0.53]], zone: (p) => p[0] > 0.85 });
  if (near) m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.89, 0.08], [-1.94, 0.24], [-2.24, 0.33], [-2.24, 0.08]], zone: (p) => p[0] > 0.9 });

  underside(m, detail, {
    splitter: [[0, 2.29], [0.3, 2.29], [0.76, 2.325], [0.94, 2.27], [0.97, 2.08]],
    plate: [[-1.96, 1.075], [-2.31, 1.095], [-2.325, 0.8], [-2.2, 0.6], [-2.05, 0.62], [-1.98, 0.8]],
    plateMat: 'Paint',
    wall: [[-1.93, 0.06], [-2.31, 0.07], [-2.31, 0.28], [-1.93, 0.16]],
  });

  const whole = m.mirrored();
  // A low, wide scoop on the roof, black from its mouth into the fin.
  hump(whole, detail, [
    { z: 0.5, x: 0, foot: 0.15, shoulder: 0.13, base: 1.0, top: 1.085 },
    { z: 0.36, x: 0, foot: 0.15, shoulder: 0.12, base: 1.025, top: 1.096 },
    { z: 0.0, x: 0, foot: 0.11, shoulder: 0.07, base: 1.0, top: 1.098 },
    { z: -0.45, x: 0, foot: 0.05, shoulder: 0.018, base: 0.91, top: 1.098 },
  ], 'Paint2');
  fin(whole, detail, [[-0.3, 0.93, 1.098], [-0.9, 0.73, 1.098], [-1.5, 0.52, 1.096], [-1.84, 0.42, 1.094], [-1.955, 0.6, 1.09]], 'Paint');
  if (near) {
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.16, 0), on(1.16, 0.014), on(1.135, 0.014), on(1.135, 0), on(0.7, 0), on(0.7, 0.014), on(0.68, 0.014), on(0.68, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, 0.0], [0, 1.0995, -0.01]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
