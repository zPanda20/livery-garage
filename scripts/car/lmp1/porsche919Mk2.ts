import type { Detail, Node, P } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';
import { blackTail } from './porsche919';

/**
 * The Porsche 919 Hybrid of 2017: one lip from wing to wing over a black gap, wide square lamps full of light, front wings that
 * end in a mirror, a deep hollow behind the number, and sidepods that stop at the tall open mouth of each rear wing.
 */
const LIP = 1.99;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.14, 0.95], [1.8, 0.97], [1.0, 0.97], [0.45, 0.965], [0.4, 0.955], [0.35, 0.8], [0.12, 0.81], [-0.3, 0.865], [-0.7, 0.93], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.965]],
    crestX: [[2.14, 0.8], [1.45, 0.81], [0.76, 0.81], [0.4, 0.78], [0.3, 0.7], [-0.45, 0.76], [-1.1, 0.8], [-2.24, 0.82]],
    crestY: [[2.14, 0.35], [2.11, 0.47], [2.05, 0.585], [1.94, 0.685], [1.8, 0.75], [1.62, 0.79], [1.42, 0.805], [1.2, 0.795], [0.95, 0.765], [0.78, 0.735], [0.73, 0.56], [0.4, 0.525], [0.35, 0.53], [0.25, 0.62], [0.08, 0.665], [-0.4, 0.665], [-0.54, 0.665], [-0.6, 0.795], [-0.85, 0.822], [-1.35, 0.822], [-1.7, 0.785], [-2.0, 0.71], [-2.24, 0.605]],
    wingX: [[2.14, 0.645], [1.8, 0.65], [1.1, 0.645], [0.5, 0.63], [0.1, 0.6], [-0.5, 0.62], [-1.1, 0.638], [-2.24, 0.66]],
    footX: [[2.14, 0.61], [1.8, 0.565], [1.45, 0.555], [0.9, 0.57], [0.3, 0.57], [-0.4, 0.57], [-1.1, 0.53], [-2.24, 0.42]],
    valley: [[2.14, 0.08], [LIP, 0.085], [LIP - 0.03, 0.315], [1.7, 0.4], [1.4, 0.46], [1.1, 0.5], [0.7, 0.53], [0.3, 0.57], [-0.1, 0.6], [-0.5, 0.6], [-1.0, 0.585], [-1.5, 0.51], [-1.9, 0.42], [-2.24, 0.36]],
    baseX: [[2.14, 0.36], [1.6, 0.36], [1.2, 0.385], [0.8, 0.43], [0.4, 0.465], [0.0, 0.46], [-0.5, 0.39], [-1.1, 0.27], [-1.7, 0.19], [-2.24, 0.16]],
    bodyX: [[2.14, 0.33], [1.6, 0.325], [1.2, 0.345], [0.8, 0.395], [0.4, 0.43], [0.0, 0.42], [-0.5, 0.33], [-1.1, 0.19], [-1.7, 0.11], [-2.24, 0.09]],
    bodyY: [[2.14, 0.082], [LIP, 0.087], [LIP - 0.03, 0.33], [1.7, 0.43], [1.4, 0.51], [1.1, 0.585], [0.8, 0.645], [0.4, 0.69], [0.0, 0.7], [-0.5, 0.69], [-1.1, 0.63], [-1.6, 0.525], [-2.0, 0.43], [-2.24, 0.37]],
    middle: [[2.14, 0.084], [LIP, 0.089], [LIP - 0.03, 0.345], [1.7, 0.455], [1.4, 0.555], [1.18, 0.63], [1.02, 0.745], [0.85, 0.865], [0.68, 0.96], [0.5, 1.02], [0.3, 1.045], [0.05, 1.035], [-0.3, 0.975], [-0.7, 0.86], [-1.1, 0.72], [-1.5, 0.585], [-1.9, 0.465], [-2.24, 0.385]],
  },
  at: [2.14, 2.11, 2.05, LIP, LIP - 0.03, 1.05, 0.9, 0.78, 0.73, 0.55, 0.4, 0.35, 0.24, 0.1, -0.1, -0.3, -0.54, -0.6, -0.72, -0.86, -1.0, -1.125, -1.92, -2.08, -2.24],
  keep: [2.14, 2.05, LIP, LIP - 0.03, 0.78, 0.73, 0.4, 0.2, -0.54, -0.6, -1.93, -2.24],
  sweep: [[0, 0], [0.58, 0], [0.68, 0], [0.8, 0.02], [0.95, 0.1]],
  // Dark ends, as on the real car. The floor under the lip is black.
  mat: (part, z) => {
    const middle = part === 'valley' || part === 'body';
    if (middle && z > LIP - 0.03) return z > LIP ? 'Trim' : 'Dark';
    if (part === 'side' && z < 0.4 && z > 0.35) return 'Dark';
    return z > (middle ? 1.88 : 1.82) || (z < -1.9 && !middle) ? 'Paint2' : undefined;
  },
};

export function porsche919Mk2(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The lip across the whole nose, with a mesh in its middle, and the fins under it.
  const lip = (near ? [0, 0.17, 0.285, 0.33, 0.365, 0.62] : [0, 0.33, 0.365, 0.62]).map((x): [P, P, P] => {
    const back = LIP - 0.045;
    const y = b.height(Math.min(x, 0.5), back) + 0.004;
    return [[x, y, back], [x, y - 0.055, 2.09 - 0.03 * x], [x, 0.245, 2.09 - 0.03 * x]];
  });
  for (let i = 1; i < lip.length; i++) {
    const [[a0, a1, a2], [b0, b1, b2]] = [lip[i - 1], lip[i]];
    m.face('Paint2', [a0, a1, b1, b0], { dir: [0, 1, 0.3] });
    m.face('Paint2', [a1, a2, b2, b1], { dir: [0, 0, 1] });
    m.face('Trim', [a2, [a2[0], a2[1], LIP], [b2[0], b2[1], LIP], b2], { dir: [0, -1, 0] });
  }
  if (near) {
    m.face('Dark', [[0, 0.262, 2.093], [0.2, 0.262, 2.087], [0.2, 0.284, 2.087], [0, 0.288, 2.093]], { dir: [0, 0, 1] });
    for (const x of [0.13, 0.34, 0.52]) m.plate('Trim', [[x, 0.066, 2.18], [x, 0.25, 2.06], [x, 0.25, 1.97], [x, 0.066, 1.97]], [0.013, 0, 0]);
    // The little wings low outside each lamp.
    m.plate('Trim', [[0.84, 0.13, 2.27], [0.968, 0.14, 2.2], [0.973, 0.16, 1.93], [0.92, 0.135, 2.0]], [0, 0.012, 0]);
  }

  // The windscreen and the side window. The dark band round them runs to a point behind the fuel cap.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.48 && p[2] < 1.25 && p[2] > -0.75;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.17], [0.2, 1.14], [0.32, 0.98], [0.365, 0.8], [0.33, 0.66], [0.2, 0.59], [0, 0.57]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.68, 0.705], [0.58, 0.85], [0.42, 0.93], [0.1, 0.925], [0.02, 0.715]], zone: (p) => cabin(p) && p[0] > 0.2 });
  if (near) m.sticker({ axis: 0, on: ['Paint'], mat: 'Paint2', depth: 0.003, shape: [[-0.03, 0.72], [0.04, 0.925], [-0.24, 0.86], [-0.5, 0.745], [-0.42, 0.715]], zone: (p) => cabin(p) && p[0] > 0.15 });
  if (near) for (const [mat, r, d] of [['Steel', 0.045, 0.006], ['Dark', 0.026, 0.009]] as const) m.sticker({ axis: 0, on: ['Paint'], mat, depth: d, shape: disc(-0.17, 0.785, r, 9), zone: cabin });

  // The lamps: wide, square and clear, with columns of light in silver.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.55 };
  b.cut({ ...front, mat: 'Dark', depth: 0.014, shape: [[0.665, 0.35], [0.89, 0.37], [0.942, 0.43], [0.95, 0.6], [0.91, 0.7], [0.715, 0.728], [0.655, 0.66], [0.645, 0.385]] });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.673, 0.366], [0.885, 0.385], [0.93, 0.437], [0.938, 0.596], [0.902, 0.686], [0.721, 0.712], [0.669, 0.652], [0.659, 0.395]] });
  for (const [x0, x1, y0, y1] of near ? [[0.675, 0.735, 0.405, 0.505], [0.68, 0.745, 0.522, 0.64], [0.755, 0.825, 0.398, 0.505], [0.765, 0.835, 0.522, 0.68], [0.845, 0.905, 0.418, 0.515], [0.855, 0.914, 0.532, 0.655]] : [[0.69, 0.78, 0.41, 0.66], [0.81, 0.9, 0.42, 0.66]])
    m.sticker({ ...front, on: [near ? 'Steel' : 'Dark'], mat: 'Headlight', depth: 0.004, shape: [[x0, y0], [x1, y0 + 0.006], [x1 + 0.006, y1], [x0 + 0.006, y1 - 0.004]] });

  // The open top over each front wheel, and the mirror in the end of the wing.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.67, 1.58], [0.89, 1.58], [0.89, 1.12], [0.67, 1.12]], zone: (p) => p[1] > 0.6 });
  m.sticker({ axis: 2, from: -1, mat: 'Glass', depth: 0.006, shape: [[0.68, 0.6], [0.9, 0.6], [0.885, 0.69], [0.7, 0.705]], zone: (p) => p[2] > 0.72 && p[2] < 0.79 });
  // The mouth in the front of each rear wing, as high as the wing stands above the sidepod.
  b.cut({ axis: 2, mat: 'Dark', depth: near ? 0.16 : 0.004, shape: [[0.63, 0.668], [0.82, 0.675], [0.83, 0.75], [0.785, 0.8], [0.68, 0.8], [0.635, 0.75]], zone: (p) => p[2] < -0.5 && p[2] > -1.05 });
  // The ducts between the nose and the front wings, with slats across.
  if (near) b.cut({ axis: 1, mat: 'Dark', depth: 0.05, shape: [[0.44, 1.2], [0.55, 1.2], [0.55, 0.82], [0.46, 0.82]], zone: (p) => p[1] < 0.6 });
  if (near) for (const z of [1.1, 1.01, 0.92]) {
    const y = b.height(0.5, z) - 0.012;
    m.plate('Paint', [[0.45, y - 0.01, z], [0.552, y - 0.01, z], [0.552, y + 0.012, z - 0.04], [0.455, y + 0.012, z - 0.04]], [0, 0.007, 0]);
  }

  // The hollow between the number's panel and the sidepod, and the shadow the sidepod stands on.
  const flank = (p: P) => p[0] > 0.77 && p[2] < 0.36;
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.12, shape: [[0.35, 0.09], [0.35, 0.5], [0.25, 0.44], [0.08, 0.2], [0.04, 0.09]], zone: flank });
  if (near) m.sticker({ axis: 0, mat: 'Paint2', depth: 0.004, shape: [[0.03, 0.08], [0.07, 0.17], [-0.3, 0.13], [-1.08, 0.12], [-1.08, 0.08]], zone: (p) => p[0] > 0.77 && p[2] < 0.1 });
  if (near) for (const y of [0.2, 0.27, 0.34]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.004, shape: disc(0.47, y, 0.022, 7), zone: (p) => p[0] > 0.9 });

  blackTail(m, near, 0.29);
  if (near) m.plate('Trim', [[0.9, 0.1, -2.29], [0.973, 0.1, -2.29], [0.973, 0.1, -1.95], [0.94, 0.1, -1.93]], [0, 0.012, 0]);

  underside(m, detail, {
    splitter: [[0, 2.25], [0.5, 2.26], [0.78, 2.325], [0.94, 2.29], [0.97, 2.12]],
    plate: [[-2.0, 1.082], [-2.325, 1.09], [-2.325, 0.52], [-2.04, 0.6]],
  });

  const whole = m.mirrored();
  // The scoop on the roof has two mouths, one above the other. The fin behind it reaches over the wing.
  hump(whole, detail, [
    { z: 0.55, x: 0, foot: 0.12, shoulder: 0.09, base: 0.99, top: 1.092 },
    { z: 0.38, x: 0, foot: 0.13, shoulder: 0.095, base: 1.015, top: 1.098 },
    { z: 0.05, x: 0, foot: 0.13, shoulder: 0.08, base: 1.0, top: 1.098 },
    { z: -0.45, x: 0, foot: 0.05, shoulder: 0.02, base: 0.92, top: 1.098 },
  ]);
  fin(whole, detail, [[-0.3, 0.93, 1.098], [-0.9, 0.76, 1.098], [-1.4, 0.59, 1.096], [-1.88, 0.45, 1.094]], 'Paint');
  fin(whole, detail, [[-1.88, 1.0, 1.094], [-1.96, 0.945, 1.09], [-2.02, 0.955, 1.05]], 'Paint');
  if (near) {
    whole.plate('Paint', [[-0.085, 1.036, 0.556], [0.085, 1.036, 0.556], [0.08, 1.05, 0.556], [-0.08, 1.05, 0.556]], [0, 0, 0.006]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.15, 0), on(1.15, 0.014), on(1.125, 0.014), on(1.125, 0), on(0.72, 0), on(0.72, 0.014), on(0.7, 0.014), on(0.7, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, 0.12], [0, 1.0998, -0.1]], [0.05, 0.12]);
  }
  return assemble(whole, detail, 'dark');
}
