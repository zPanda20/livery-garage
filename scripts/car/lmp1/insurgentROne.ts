import type { Detail, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Insurgent R-One: the real Rebellion R-One of 2014 under the name of Luke's own team, which builds it and sells it to others.
 * A broad flat bonnet that ends in one bowed lip over a wide black mouth, tall upright lamps, front wings that are open on top,
 * a sidepod like a barrel that starts behind a black hollow, and a painted fin that ends in a black hook over the wing.
 */
const LIP = 1.98;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  round: 0.06,
  lines: {
    side: [[2.19, 0.94], [2.0, 0.96], [1.8, 0.97], [1.0, 0.97], [0.64, 0.965], [0.59, 0.955], [0.54, 0.73], [0.42, 0.8], [0.3, 0.87], [0.14, 0.925], [0.0, 0.945], [-0.3, 0.95], [-0.8, 0.965], [-1.1, 0.97], [-1.9, 0.97], [-2.25, 0.965]],
    crestX: [[2.19, 0.79], [1.45, 0.81], [0.9, 0.8], [0.6, 0.78], [0.54, 0.6], [0.2, 0.66], [-0.3, 0.76], [-1.1, 0.8], [-2.25, 0.84]],
    crestY: [[2.19, 0.33], [2.15, 0.46], [2.08, 0.58], [1.98, 0.675], [1.85, 0.74], [1.66, 0.785], [1.45, 0.8], [1.2, 0.79], [1.03, 0.755], [0.97, 0.6], [0.8, 0.565], [0.54, 0.545], [0.2, 0.53], [-0.2, 0.53], [-0.55, 0.555], [-0.8, 0.625], [-1.0, 0.71], [-1.2, 0.77], [-1.5, 0.795], [-1.8, 0.765], [-2.05, 0.71], [-2.25, 0.665]],
    wingX: [[2.19, 0.645], [1.8, 0.645], [1.1, 0.64], [0.6, 0.6], [0.54, 0.56], [0.2, 0.58], [-0.4, 0.62], [-1.1, 0.638], [-2.25, 0.68]],
    footX: [[2.19, 0.61], [1.8, 0.575], [1.45, 0.555], [0.9, 0.555], [0.5, 0.545], [-0.4, 0.56], [-1.1, 0.53], [-2.25, 0.46]],
    valley: [[2.19, 0.08], [LIP, 0.085], [LIP - 0.03, 0.285], [1.7, 0.375], [1.4, 0.455], [1.1, 0.525], [0.8, 0.54], [0.3, 0.535], [-0.3, 0.535], [-0.9, 0.53], [-1.4, 0.48], [-1.9, 0.41], [-2.25, 0.37]],
    baseX: [[2.19, 0.22], [1.6, 0.32], [1.2, 0.41], [0.8, 0.46], [0.4, 0.49], [0.0, 0.48], [-0.5, 0.41], [-1.1, 0.29], [-1.7, 0.2], [-2.25, 0.15]],
    bodyX: [[2.19, 0.17], [1.6, 0.255], [1.2, 0.32], [0.9, 0.385], [0.6, 0.43], [0.3, 0.445], [0.0, 0.43], [-0.5, 0.33], [-1.1, 0.19], [-1.7, 0.1], [-2.25, 0.07]],
    bodyY: [[2.19, 0.082], [LIP, 0.087], [LIP - 0.03, 0.34], [1.7, 0.462], [1.4, 0.565], [1.1, 0.635], [0.8, 0.675], [0.4, 0.7], [0.0, 0.7], [-0.5, 0.68], [-1.1, 0.605], [-1.6, 0.51], [-2.25, 0.39]],
    middle: [[2.19, 0.084], [LIP, 0.089], [LIP - 0.03, 0.36], [1.7, 0.488], [1.4, 0.59], [1.16, 0.652], [1.03, 0.735], [0.88, 0.85], [0.71, 0.95], [0.53, 1.01], [0.33, 1.035], [0.05, 1.03], [-0.3, 0.975], [-0.7, 0.87], [-1.1, 0.735], [-1.5, 0.6], [-1.9, 0.475], [-2.25, 0.405]],
  },
  at: [2.19, 2.15, 2.08, LIP, LIP - 0.03, 1.03, 0.97, 0.85, 0.71, 0.59, 0.54, 0.4, 0.28, 0.14, 0.0, -0.18, -0.36, -0.55, -0.72, -0.86, -1.0, -1.125, -1.92, -2.08, -2.25],
  keep: [2.19, LIP, LIP - 0.03, 1.03, 0.97, 0.59, 0.54, 0.28, -0.2, -0.85, -1.93, -2.25],
  sweep: [[0, 0], [0.58, 0], [0.68, 0], [0.8, 0.015], [0.95, 0.08]],
  // The floor under the lip is black, and so are the end of each front wing and the hollow ahead of the sidepod.
  mat: (part, z) => {
    if ((part === 'valley' || part === 'body') && z > LIP - 0.03) return z > LIP ? 'Trim' : 'Dark';
    if (part === 'side' && z < 0.59 && z > 0.54) return 'Dark';
    return part === 'wing' && z < 1.03 && z > 0.97 ? 'Dark' : undefined;
  },
};

export function insurgentROne(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The lip from wing to wing: it reaches furthest forward in the middle and climbs a little to the lamps.
  const lip = (near ? [0, 0.16, 0.205, 0.37, 0.5, 0.63] : [0, 0.17, 0.25, 0.63]).map((x): [P, P, P] => {
    const back = LIP - 0.045;
    const out = x / 0.63;
    const y = b.height(Math.min(x, 0.52), back) + (near ? 0.004 : 0.012);
    const front = 2.165 - 0.12 * out * out;
    return [[x, y, back], [x, 0.262 + 0.022 * out, front], [x, 0.23 + 0.024 * out, front + 0.004]];
  });
  for (let i = 1; i < lip.length; i++) {
    const [[a0, a1, a2], [b0, b1, b2]] = [lip[i - 1], lip[i]];
    m.face('Paint', [a0, a1, b1, b0], { dir: [0, 1, 0.3] });
    m.face('Paint', [a1, a2, b2, b1], { dir: [0, 0, 1] });
    m.face('Trim', [a2, [a2[0], a2[1], LIP], [b2[0], b2[1], LIP], b2], { dir: [0, -1, 0] });
  }
  if (near) {
    for (const x of [0.12, 0.32]) m.plate('Trim', [[x, 0.066, 2.2], [x, 0.238, 2.09], [x, 0.238, 1.97], [x, 0.066, 1.97]], [0.013, 0, 0]);
    // Dive planes outside each lamp: one along its foot that bends round the corner, one low down.
    m.plate('Trim', [[0.7, 0.285, 2.235], [0.88, 0.285, 2.2], [0.963, 0.325, 1.92], [0.9, 0.31, 1.95]], [0, 0.012, 0]);
    m.plate('Trim', [[0.88, 0.11, 2.27], [0.968, 0.115, 2.2], [0.966, 0.15, 1.92], [0.93, 0.13, 1.95]], [0, 0.012, 0]);
  }
  // The splitter bows up in the middle.
  if (near) m.hexa('Trim', [[0, 0.06, 2.0], [0.44, 0.06, 2.0], [0.32, 0.105, 2.0], [0, 0.115, 2.0], [0, 0.06, 2.285], [0.44, 0.06, 2.285], [0.32, 0.09, 2.285], [0, 0.1, 2.285]]);

  // The windscreen, and the side window: upright at its rear end, in a dark frame.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.49 && p[2] < 1.25 && p[2] > -0.6;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.155], [0.19, 1.125], [0.32, 0.98], [0.385, 0.8], [0.345, 0.66], [0.2, 0.575], [0, 0.55]], zone: cabin });
  if (near) m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: [[0.73, 0.71], [0.6, 0.86], [0.46, 0.955], [-0.03, 0.955], [-0.075, 0.71]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Glass', depth: 0.006, shape: [[0.69, 0.73], [0.57, 0.855], [0.44, 0.935], [0.01, 0.935], [-0.045, 0.73]], zone: (p) => cabin(p) && p[0] > 0.2 });
  if (near) for (const [mat, r, d] of [['Steel', 0.046, 0.004], ['Dark', 0.03, 0.007]] as const) m.sticker({ axis: 0, on: ['Paint'], mat, depth: d, shape: disc(-0.25, 0.78, r, 10), zone: cabin });

  // The lamps: a tall window in a painted frame, with one big square light and a row of three small ones over it.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[0] > 0.6 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.012, shape: [[0.69, 0.335], [0.875, 0.335], [0.915, 0.375], [0.935, 0.6], [0.9, 0.705], [0.715, 0.715], [0.67, 0.665], [0.662, 0.365]] });
  if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.698, 0.352], [0.868, 0.352], [0.9, 0.384], [0.918, 0.598], [0.888, 0.688], [0.722, 0.698], [0.685, 0.655], [0.678, 0.375]] });
  m.sticker({ ...lamp, on: [near ? 'Steel' : 'Dark'], mat: 'Headlight', depth: 0.005, shape: [[0.712, 0.385], [0.86, 0.385], [0.885, 0.42], [0.888, 0.54], [0.86, 0.575], [0.72, 0.575], [0.698, 0.54], [0.695, 0.41]] });
  if (near) for (const x of [0.745, 0.797, 0.849]) m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.005, shape: [[x - 0.018, 0.615], [x + 0.018, 0.615], [x + 0.02, 0.655], [x - 0.016, 0.657]] });

  // The open top over each front wheel, the mouth of each rear wing, and slats beside the cabin.
  b.cut({ axis: 1, mat: 'Dark', depth: near ? 0.03 : 0.004, shape: [[0.67, 1.62], [0.9, 1.62], [0.9, 1.22], [0.67, 1.22]], zone: (p) => p[1] > 0.6 });
  b.cut({ axis: 2, mat: 'Dark', depth: near ? 0.1 : 0.004, shape: [[0.635, 0.585], [0.74, 0.585], [0.775, 0.65], [0.75, 0.72], [0.66, 0.725]], zone: (p) => p[2] < -0.5 && p[2] > -1.15 });
  if (near) for (let i = 0; i < 6; i++) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.5, 0.26 - i * 0.07], [0.62, 0.22 - i * 0.07], [0.62, 0.185 - i * 0.07], [0.5, 0.225 - i * 0.07]], zone: (p) => p[1] < 0.62 && p[1] > 0.45 });

  // The black hollow behind the number, and the sill the sidepod stands on.
  const flank = (p: P) => p[0] > 0.65 && p[2] < 0.56;
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.08, shape: [[0.54, 0.08], [0.54, 0.46], [0.46, 0.43], [0.41, 0.28], [0.42, 0.08]], zone: flank });
  m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[0.44, 0.078], [0.42, 0.19], [-0.3, 0.14], [-1.1, 0.078]], zone: flank });
  if (near) {
    const side = (p: P) => p[0] > 0.9;
    for (const y of [0.2, 0.275, 0.35, 0.425]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.004, shape: disc(0.655, y, 0.022, 7), zone: side });
    for (const [mat, r, d] of [['Steel', 0.056, 0.002], ['Dark', 0.042, 0.004]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.95, 0.235, r, 10), zone: side });
  }

  // The back: black corners with slats, over low plates with a small red light in each.
  const z = -2.235;
  m.face('Trim', [[0.58, 0.29, z], [0.945, 0.29, z], [0.945, 0.61, z], [0.69, 0.61, z], [0.58, 0.42, z]], { dir: [0, 0, -1] });
  if (near) for (const [y, x] of [[0.37, 0.6], [0.44, 0.62], [0.51, 0.65], [0.58, 0.69]]) m.plate('Dark', [[x, y, z], [0.94, y, z], [0.94, y, z - 0.06], [x, y, z - 0.06]], [0, 0.014, 0]);
  m.hexa('Trim', [[0.7, 0.065, -2.12], [0.972, 0.065, -2.12], [0.972, 0.24, -2.12], [0.7, 0.24, -2.12], [0.7, 0.065, -2.32], [0.972, 0.065, -2.32], [0.972, 0.3, -2.32], [0.7, 0.3, -2.32]]);
  m.face('Taillight', [[0.9, 0.18, -2.324], [0.96, 0.18, -2.324], [0.96, 0.28, -2.324], [0.9, 0.28, -2.324]], { dir: [0, 0, -1] });
  const strip: P[] = [[0.889, 0.68, -2.294], [0.889, 0.68, -2.322], [0.889, 1.02, -2.322], [0.889, 1.02, -2.294]];
  if (near) m.plate('Taillight', strip, [0.007, 0, 0]);
  else m.face('Taillight', strip, { dir: [1, 0, 0] });
  // The block that carries the badge at the back.
  if (near) m.hexa('Trim', [[0, 0.33, -2.2], [0.2, 0.33, -2.2], [0.2, 0.37, -2.2], [0, 0.395, -2.2], [0, 0.265, -2.31], [0.12, 0.265, -2.31], [0.12, 0.36, -2.31], [0, 0.375, -2.31]]);

  // From far away the tail is one black opening.
  if (!near) m.face('Dark', [[0, 0.09, -2.23], [0.72, 0.09, -2.23], [0.72, 0.36, -2.23], [0, 0.36, -2.23]], { dir: [0, 0, -1] });

  underside(m, detail, {
    splitter: [[0, 2.29], [0.45, 2.27], [0.72, 2.31], [0.88, 2.325], [0.965, 2.27], [0.972, 2.08]],
    plate: [[-2.02, 1.085], [-2.325, 1.09], [-2.325, 0.6], [-2.08, 0.62], [-2.02, 0.8]] satisfies Pt[],
    plateMat: 'Paint',
  });

  const whole = m.mirrored();
  // The wide flat scoop on the roof. The fin runs level from it and takes hold of the wing with a black hook.
  hump(whole, detail, [
    { z: 0.52, x: 0, foot: 0.14, shoulder: 0.125, base: 1.005, top: 1.09 },
    { z: 0.36, x: 0, foot: 0.135, shoulder: 0.115, base: 1.02, top: 1.098 },
    { z: 0.0, x: 0, foot: 0.11, shoulder: 0.08, base: 1.0, top: 1.098 },
    { z: -0.45, x: 0, foot: 0.05, shoulder: 0.02, base: 0.92, top: 1.098 },
  ]);
  fin(whole, detail, [[-0.3, 0.93, 1.098], [-0.9, 0.77, 1.098], [-1.52, 0.56, 1.098]], 'Paint');
  fin(whole, detail, [[-1.52, 0.56, 1.098], [-1.84, 0.46, 1.098]], 'Trim');
  fin(whole, detail, [[-1.84, 1.01, 1.098], [-1.98, 1.01, 1.092], [-2.07, 0.95, 1.055], [-2.1, 0.95, 1.0]], 'Trim');
  if (near) {
    mirrors(whole, [0.79, 0.925, 0.97], [0.79, 0.71, 1.02]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.13, 0), on(1.13, 0.014), on(1.105, 0.014), on(1.105, 0), on(0.7, 0), on(0.7, 0.014), on(0.68, 0.014), on(0.68, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, 0.05], [0, 1.0995, 0.04]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
