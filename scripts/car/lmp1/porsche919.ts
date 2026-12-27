import type { Detail, Mesh, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Porsche 919 Hybrid of 2014: a square box of a nose that floats above the splitter with one wide mouth, a big dark lamp cover
 * over the whole front of each wing with four round lamps in it, open tops over the front wheels, a round bubble of a cabin under
 * a flat scoop, and a painted fin that ends in a hook over the wing.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.13, 0.945], [2.0, 0.962], [1.8, 0.97], [1.0, 0.97], [0.62, 0.96], [0.55, 0.95], [0.49, 0.85], [0.1, 0.845], [-0.45, 0.875], [-0.85, 0.945], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.96]],
    crestX: [[2.13, 0.8], [1.45, 0.8], [0.9, 0.79], [0.5, 0.74], [-0.4, 0.76], [-1.1, 0.8], [-2.24, 0.82]],
    crestY: [[2.13, 0.15], [2.09, 0.33], [2.02, 0.49], [1.92, 0.63], [1.79, 0.73], [1.62, 0.79], [1.42, 0.805], [1.2, 0.775], [0.95, 0.695], [0.7, 0.625], [0.45, 0.595], [-0.3, 0.59], [-0.52, 0.605], [-0.72, 0.685], [-0.95, 0.75], [-1.25, 0.785], [-1.52, 0.785], [-1.8, 0.745], [-2.05, 0.675], [-2.24, 0.61]],
    wingX: [[2.13, 0.665], [1.8, 0.65], [1.1, 0.64], [0.5, 0.63], [-0.4, 0.62], [-1.1, 0.638], [-2.24, 0.68]],
    footX: [[2.13, 0.64], [1.8, 0.575], [1.45, 0.555], [0.9, 0.56], [0.5, 0.57], [-0.4, 0.57], [-1.1, 0.53], [-2.24, 0.45]],
    valley: [[2.13, 0.08], [1.91, 0.085], [1.87, 0.325], [1.72, 0.395], [1.5, 0.46], [1.2, 0.515], [0.9, 0.545], [0.5, 0.56], [-0.4, 0.555], [-0.9, 0.555], [-1.4, 0.5], [-1.9, 0.43], [-2.24, 0.405]],
    baseX: [[2.13, 0.345], [1.5, 0.35], [1.1, 0.372], [0.7, 0.44], [0.3, 0.475], [-0.1, 0.465], [-0.6, 0.38], [-1.1, 0.25], [-1.7, 0.14], [-2.24, 0.1]],
    bodyX: [[2.13, 0.31], [1.5, 0.31], [1.1, 0.335], [0.7, 0.41], [0.3, 0.44], [-0.1, 0.425], [-0.6, 0.32], [-1.1, 0.18], [-1.7, 0.08], [-2.24, 0.05]],
    bodyY: [[2.13, 0.082], [1.91, 0.087], [1.87, 0.425], [1.72, 0.485], [1.5, 0.55], [1.2, 0.605], [0.95, 0.635], [0.6, 0.68], [0.2, 0.7], [-0.2, 0.7], [-0.6, 0.68], [-1.1, 0.61], [-1.6, 0.5], [-2.24, 0.415]],
    middle: [[2.13, 0.084], [1.91, 0.089], [1.87, 0.475], [1.72, 0.54], [1.5, 0.602], [1.25, 0.645], [1.06, 0.668], [0.9, 0.765], [0.72, 0.89], [0.54, 0.975], [0.36, 1.02], [0.15, 1.035], [-0.1, 1.02], [-0.45, 0.955], [-0.8, 0.85], [-1.2, 0.7], [-1.6, 0.56], [-2.0, 0.455], [-2.24, 0.425]],
  },
  at: [2.13, 2.09, 2.02, 1.91, 1.87, 1.05, 0.95, 0.84, 0.72, 0.55, 0.49, 0.36, 0.2, 0.02, -0.18, -0.36, -0.52, -0.62, -0.72, -0.84, -0.96, -1.125, -1.92, -2.08, -2.24],
  keep: [2.13, 1.91, 1.87, 1.05, 0.9, 0.72, 0.52, 0.2, -0.2, -0.95, -1.93, -2.24],
  sweep: [[0, 0], [0.58, 0], [0.64, 0.02], [0.68, 0], [0.8, 0], [0.95, 0.08]],
  // The floor under the nose is black, and dark behind it: the nose itself stands above.
  mat: (part, z) => ((part === 'valley' || part === 'body') && z > 1.87 ? (z > 1.91 ? 'Trim' : 'Dark') : part === 'side' && z < 0.55 && z > 0.49 ? 'Dark' : undefined),
};

/** The back of both 919s: black corners with slats across them, a plate below, and a red strip up the edge of the wing's end plates. */
export function blackTail(m: Mesh, near: boolean, light = 0.325) {
  if (near) {
    for (const [y, x] of [[0.33, 0.6], [0.385, 0.6], [0.44, 0.62], [0.495, 0.68]]) m.plate('Trim', [[x, y, -2.17], [0.94, y, -2.17], [0.94, y, -2.235], [x, y, -2.235]], [0, 0.014, 0]);
    m.plate('Trim', [[0.6, 0.1, -2.28], [0.957, 0.1, -2.28], [0.957, 0.29, -2.28], [0.6, 0.29, -2.28]], [0, 0, -0.014]);
  }
  const strip: P[] = [[0.889, 0.68, -2.294], [0.889, 0.68, -2.322], [0.889, 1.03, -2.322], [0.889, 1.03, -2.294]];
  if (near) m.plate('Taillight', strip, [0.008, 0, 0]);
  else m.face('Taillight', strip, { dir: [1, 0, 0] });
  m.face('Taillight', [[0, light, -2.2], [0.05, light, -2.2], [0.04, light + 0.05, -2.2], [0, light + 0.05, -2.2]], { dir: [0, 0, -1] });
}

/** The nose ahead of the body, rolling down over the mouth: [z, underside, shoulder, middle, half the width]. The first row lies just over the body's edge. */
const NOSE: [number, number, number, number, number][] = [[1.864, 0.262, 0.4295, 0.4795, 0.317], [1.95, 0.26, 0.39, 0.44, 0.311], [2.03, 0.257, 0.345, 0.395, 0.306], [2.1, 0.25, 0.305, 0.35, 0.299], [2.15, 0.243, 0.283, 0.31, 0.288]];

function floatingNose(m: Mesh, near: boolean) {
  const rows = NOSE.map(([z, low, y, mid, x]): P[] => {
    const back = (at: number) => z - 0.05 * (at / 0.3) ** 2 * Math.max(0, (z - 1.87) / 0.28);
    return ([[x + 0.35 * (y - low), low], [x, y], ...(near ? [[x * 0.87, y + (mid - y) * 0.5] as Pt] : []), [x * 0.52, y + (mid - y) * 0.9], [0, mid]] as Pt[]).map(([a, b]): P => [a, b, back(a)]);
  });
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    for (let k = 1; k < a.length; k++) m.face('Paint', [a[k - 1], b[k - 1], b[k], a[k]], { dir: k === 1 ? [1, 0, 0] : [0, 1, 0.1] });
    m.face('Trim', [a[0], b[0], [0, b[0][1], NOSE[i][0]], [0, a[0][1], NOSE[i - 1][0]]], { dir: [0, -1, 0] });
  }
  // The mouth: black mesh in a black frame, as wide as the nose.
  const tip = rows[rows.length - 1];
  const end = NOSE[NOSE.length - 1];
  const low = end[1];
  const [z0, z1] = [tip[0][2], end[0]];
  m.face('Paint2', [tip[0], tip[1], tip[tip.length - 1], [0, low, z1]], { dir: [0, 0, 1] });
  const [x, y] = [tip[1][0] * 0.92, tip[1][1]];
  m.face('Dark', [[x, low + 0.012, z0 + 0.012], [x, y - 0.012, z0 + 0.012], [0, end[3] - 0.012, z1 + 0.004], [0, low + 0.012, z1 + 0.004]], { dir: [0, 0, 1] });
}

export function porsche919(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  floatingNose(m, near);
  // The bodywork beside the nose ends in a painted lip with a duct in it; fins hold it over the splitter.
  const lip = (z: number, y: number): P[] => [[0.31, 0.225, z], [0.6, 0.225, z], [0.6, y, z], [0.31, y, z]];
  if (near) {
    m.hexa('Paint', [...lip(1.925, 0.293), ...lip(1.864, 0.33)]);
    m.hexa('Paint', [...lip(1.968, 0.25), ...lip(1.925, 0.293)]);
  } else m.hexa('Paint', [...lip(1.96, 0.265), ...lip(1.864, 0.33)]);
  if (near) {
    m.sticker({ axis: 2, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: [[0.37, 0.258], [0.52, 0.258], [0.535, 0.275], [0.52, 0.293], [0.37, 0.293], [0.355, 0.275]], zone: (p) => p[2] > 1.91 && p[0] < 0.59 && p[0] > 0.305 && p[1] > 0.23 });
    for (const x of [0.36, 0.5]) m.plate('Paint', [[x, 0.07, 2.04], [x, 0.23, 1.955], [x, 0.23, 1.9], [x, 0.07, 1.98]], [0.014, 0, 0]);
    m.plate('Trim', [[0.2, 0.06, 2.17], [0.2, 0.06, 2.135], [0.2, 0.255, 2.055], [0.2, 0.25, 2.09]], [0.014, 0, 0]);
    // The little wing outside each lamp.
    m.plate('Paint2', [[0.85, 0.15, 2.22], [0.965, 0.155, 2.16], [0.972, 0.175, 1.95], [0.9, 0.155, 2.0]], [0, 0.012, 0]);
  }

  // The windscreen wraps round the front of the bubble, and a pillar parts it from the side window.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.47 && p[2] < 1.07 && p[2] > -0.5;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.02], [0.18, 1.0], [0.29, 0.9], [0.345, 0.74], [0.32, 0.6], [0.2, 0.52], [0, 0.49]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.62, 0.71], [0.5, 0.855], [0.36, 0.925], [0.06, 0.925], [-0.04, 0.72]], zone: (p) => cabin(p) && p[0] > 0.2 });

  // The lamps: a cover over the whole front of the wing, with two pairs of round lamps in its upper half.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.6 };
  b.cut({ ...front, mat: 'Dark', depth: 0.014, shape: [[0.715, 0.215], [0.88, 0.215], [0.935, 0.31], [0.945, 0.53], [0.905, 0.655], [0.74, 0.685], [0.67, 0.58], [0.66, 0.31]] });
  for (const [x, y] of [[0.748, 0.585], [0.865, 0.575], [0.735, 0.45], [0.855, 0.44]]) {
    if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.006, shape: disc(x, y, 0.053, 9) });
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.012, shape: disc(x, y, near ? 0.038 : 0.045, near ? 8 : 5) });
  }
  // The open top over each front wheel, and the mouth in the front of each rear wing.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.67, 1.64], [0.9, 1.64], [0.9, 1.33], [0.67, 1.33]], zone: (p) => p[1] > 0.6 });
  b.cut({ axis: 2, mat: 'Dark', depth: 0.12, shape: [[0.665, 0.625], [0.83, 0.625], [0.81, 0.7], [0.68, 0.71]], zone: (p) => p[2] < -0.4 && p[2] > -1.1 });
  b.louvres([0.42, 0.54], [-0.68, -1.0], 5);

  // The hollow behind the front wheel, and the door's edges.
  const flank = (p: P) => p[0] > 0.8;
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.08, shape: [[1.07, 0.1], [1.07, 0.4], [0.93, 0.26], [0.87, 0.1]], zone: flank });
  // The round exhaust behind the door.
  if (near) for (const [mat, r, d] of [['Steel', 0.046, 0.004], ['Dark', 0.03, 0.007]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.23, 0.79, r, 9), zone: cabin });

  blackTail(m, near);
  underside(m, detail, {
    splitter: [[0, 2.29], [0.62, 2.29], [0.74, 2.325], [0.94, 2.29], [0.965, 2.12]],
    plate: [[-2.02, 1.075], [-2.325, 1.085], [-2.325, 0.55], [-2.2, 0.55], [-2.02, 0.85]],
  });

  const whole = m.mirrored();
  // The flat scoop on the roof. The fin runs from it to the wing and holds it from above with a hook.
  hump(whole, detail, [
    { z: 0.42, x: 0, foot: 0.15, shoulder: 0.135, base: 0.995, top: 1.096 },
    { z: 0.28, x: 0, foot: 0.15, shoulder: 0.135, base: 1.01, top: 1.098 },
    { z: 0.05, x: 0, foot: 0.12, shoulder: 0.095, base: 1.01, top: 1.098 },
    { z: -0.35, x: 0, foot: 0.05, shoulder: 0.02, base: 0.95, top: 1.098 },
  ]);
  fin(whole, detail, [[-0.2, 0.93, 1.098], [-0.9, 0.75, 1.098], [-1.4, 0.58, 1.096], [-1.76, 0.48, 1.094]], 'Paint');
  fin(whole, detail, [[-1.76, 1.02, 1.094], [-1.9, 1.02, 1.092]], 'Paint');
  fin(whole, detail, [[-1.9, 0.945, 1.092], [-1.975, 0.94, 1.09]], 'Paint');
  if (near) {
    mirrors(whole, [0.79, 0.93, 0.98], [0.77, 0.68, 1.0]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.0, 0), on(1.0, 0.014), on(0.975, 0.014), on(0.975, 0), on(0.6, 0), on(0.6, 0.014), on(0.58, 0.014), on(0.58, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    tube(whole, 'Trim', [[0, 1.08, 0.0], [0, 1.0995, -0.01]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'silver');
}
