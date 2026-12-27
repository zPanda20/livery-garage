import type { Detail, Mesh, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Peugeot 908 Evo: a car that never was. Peugeot left just before the season of 2012; this is the 908 it could have raced
 * around 2016. It keeps the 908's beak of a nose between two black openings, its tall lamps, and the big fin and the two necks
 * over the wing of the 2011 car. The rest is a late LMP1: the beak floats high over the splitter on two fangs, the cabin is
 * narrow with a deep channel on either side, and the flanks are hollow. Peugeot's three claws are in the lamps, the sidepods and
 * the tail, as on the later 9X8.
 */
const LIP = 1.86;
/** Where the body steps down to the splitter, under the beak. */
const STEP = LIP - 0.03;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.2, 0.93], [2.0, 0.96], [1.8, 0.97], [1.0, 0.97], [0.66, 0.962], [0.61, 0.95], [0.56, 0.75], [0.3, 0.76], [-0.1, 0.835], [-0.5, 0.91], [-0.9, 0.96], [-1.12, 0.97], [-1.9, 0.97], [-2.26, 0.955]],
    crestX: [[2.2, 0.79], [1.8, 0.805], [1.45, 0.81], [0.9, 0.8], [0.6, 0.76], [0.52, 0.69], [0.1, 0.7], [-0.5, 0.76], [-1.1, 0.81], [-2.26, 0.83]],
    crestY: [[2.2, 0.33], [2.17, 0.47], [2.1, 0.6], [2.0, 0.695], [1.86, 0.765], [1.68, 0.81], [1.48, 0.825], [1.25, 0.815], [1.0, 0.775], [0.8, 0.73], [0.62, 0.685], [0.4, 0.655], [0.0, 0.64], [-0.4, 0.655], [-0.75, 0.715], [-1.05, 0.785], [-1.35, 0.825], [-1.6, 0.82], [-1.85, 0.775], [-2.05, 0.715], [-2.26, 0.63]],
    wingX: [[2.2, 0.64], [1.8, 0.64], [1.45, 0.642], [1.0, 0.64], [0.6, 0.62], [0.2, 0.6], [-0.5, 0.63], [-1.1, 0.64], [-1.9, 0.645], [-2.26, 0.67]],
    footX: [[2.2, 0.6], [1.8, 0.575], [1.45, 0.565], [1.0, 0.56], [0.6, 0.53], [0.2, 0.52], [-0.5, 0.52], [-1.1, 0.5], [-1.9, 0.5], [-2.26, 0.54]],
    valley: [[2.2, 0.08], [LIP, 0.085], [STEP, 0.15], [1.6, 0.22], [1.35, 0.31], [1.1, 0.385], [0.8, 0.43], [0.4, 0.45], [0.0, 0.46], [-0.5, 0.475], [-1.0, 0.465], [-1.45, 0.43], [-1.58, 0.415], [-1.66, 0.33], [-2.26, 0.3]],
    baseX: [[2.2, 0.33], [STEP, 0.3], [1.5, 0.32], [1.2, 0.35], [0.9, 0.375], [0.5, 0.42], [0.1, 0.41], [-0.5, 0.33], [-1.0, 0.24], [-1.6, 0.16], [-2.26, 0.11]],
    bodyX: [[2.2, 0.31], [STEP, 0.29], [1.5, 0.315], [1.2, 0.345], [0.9, 0.365], [0.5, 0.4], [0.1, 0.39], [-0.5, 0.29], [-1.0, 0.18], [-1.6, 0.095], [-2.26, 0.05]],
    bodyY: [[2.2, 0.082], [LIP, 0.087], [STEP, 0.45], [1.6, 0.51], [1.35, 0.565], [1.1, 0.62], [0.8, 0.675], [0.4, 0.7], [0.0, 0.7], [-0.5, 0.675], [-1.0, 0.61], [-1.6, 0.51], [-2.26, 0.405]],
    middle: [[2.2, 0.084], [LIP, 0.089], [STEP, 0.52], [1.6, 0.578], [1.35, 0.625], [1.12, 0.665], [0.98, 0.75], [0.8, 0.865], [0.62, 0.96], [0.45, 1.015], [0.25, 1.035], [0.0, 1.02], [-0.35, 0.95], [-0.75, 0.83], [-1.15, 0.69], [-1.6, 0.56], [-2.26, 0.425]],
  },
  at: [2.2, 2.18, 2.12, 2.03, 1.94, LIP, STEP, 1.0, 0.9, 0.78, 0.66, 0.61, 0.56, 0.42, 0.25, 0.08, -0.1, -0.3, -0.5, -0.7, -0.88, -1.03, -1.125, -1.92, -2.08, -2.26],
  keep: [2.2, 2.05, LIP, STEP, 1.0, 0.61, 0.56, 0.2, -0.3, -0.85, -1.92, -2.26],
  sweep: [[0, 0], [0.6, 0], [0.66, 0], [0.8, 0.02], [0.95, 0.12]],
  tailSweep: [[0, 0], [0.5, 0], [0.95, 0.04]],
  // The openings on either side of the beak are black down to the splitter.
  mat: (part, z) => {
    const middle = part === 'valley' || part === 'body';
    if (middle && z > STEP) return z > LIP ? 'Trim' : 'Dark';
    if (part === 'valley' && (z > 1.02 || z < -1.58)) return 'Dark';
    return part === 'side' && z < 0.61 && z > 0.56 ? 'Dark' : undefined;
  },
};

/** The beak ahead of the body: [z, underside, shoulder, ridge, half the width]. */
const BEAK: [z: number, low: number, y: number, mid: number, x: number][] = [[STEP - 0.012, 0.33, 0.456, 0.5255, 0.2935], [1.92, 0.33, 0.428, 0.499, 0.273], [2.04, 0.315, 0.385, 0.462, 0.232], [2.14, 0.29, 0.345, 0.413, 0.175], [2.21, 0.268, 0.303, 0.352, 0.1]];

function beak(m: Mesh, near: boolean) {
  const line = near ? BEAK : [BEAK[0], BEAK[2], BEAK[4]];
  const rows = line.map(([z, low, y, mid, x]): P[] => [[x * 0.86, low, z], [x, y, z], ...(near ? [[x * 0.87, y + (mid - y) * 0.5, z] as P] : []), [x * 0.52, y + (mid - y) * 0.9, z + (z > LIP ? 0.012 : 0)], [0, mid, z + (z > LIP ? 0.02 : 0)]]);
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    for (let k = 1; k < a.length; k++) m.face(k === 1 ? 'Trim' : 'Paint', [a[k - 1], b[k - 1], b[k], a[k]], { dir: k === 1 ? [1, 0, 0] : [0, 1, 0.1] });
    m.face('Trim', [a[0], b[0], [0, b[0][1], b[0][2]], [0, a[0][1], a[0][2]]], { dir: [0, -1, 0] });
  }
  const t = rows[rows.length - 1];
  m.face('Trim', [...t, [0, t[0][1], t[0][2] + 0.01]], { dir: [0, 0, 1] });
}

/** Three slanted claws side by side, in a view. Each is a thin blade that ends in a point at its foot. */
const claws = (x0: number, step: number, width: number, lean: number, [low, top]: Pt[]): Pt[][] => [0, 1, 2].map((i) => {
  const [y0, y1] = [low[0] + low[1] * i, top[0] + top[1] * i];
  const x = x0 + step * i;
  return [[x, y0], [x + lean + width * 0.1, y1], [x + lean + width, y1 + 0.012], [x + width * 0.75, y0 + 0.05]];
});

export function peugeot908Evo(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The walls under the beak are black as well.
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every(([x, y, z]) => z > 1.02 && x > 0.2 && x < 0.42 && y < b.line.bodyY(z) + 0.002)) t.mat = 'Trim';
  beak(m, near);

  // The windscreen reaches far round, as on the first 908, and the side window ends in a point.
  const cabin = (p: P) => p[1] > 0.6 && p[0] < 0.46 && p[2] < 1.2 && p[2] > -0.8;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.11], [0.19, 1.08], [0.3, 0.94], [0.345, 0.76], [0.31, 0.6], [0.19, 0.515], [0, 0.495]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.62, 0.715], [0.52, 0.84], [0.37, 0.915], [0.05, 0.9], [0.0, 0.715]], zone: (p) => cabin(p) && p[0] > 0.17 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.009, shape: [[-0.03, 0.715], [0.02, 0.9], [-0.24, 0.862], [-0.6, 0.72]], zone: (p) => cabin(p) && p[0] > 0.12 });
  if (near) for (const [mat, r, d] of [['Steel', 0.042, 0.009], ['Dark', 0.026, 0.012]] as const) m.sticker({ axis: 0, on: ['Paint', 'Dark'], mat, depth: d + 0.005, shape: disc(-0.17, 0.79, r, 9), zone: cabin });

  // The lamps: tall covers that lean outwards, with three claws of light.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.65 && p[0] > 0.6 };
  b.cut({ ...front, mat: 'Dark', depth: 0.014, shape: [[0.665, 0.2], [0.76, 0.2], [0.9, 0.33], [0.94, 0.5], [0.925, 0.64], [0.86, 0.725], [0.755, 0.735], [0.665, 0.56]] });
  for (const shape of claws(0.678, 0.066, near ? 0.034 : 0.042, 0.075, [[0.245, 0.03], [0.6, 0.02]])) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape });

  // The open top over each wheel.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.68, 1.6], [0.9, 1.56], [0.9, 1.24], [0.68, 1.28]], zone: (p) => p[1] > 0.65 && p[2] > 1 });
  b.louvres([0.7, 0.9], [-1.38, -1.7], 4);

  // A claw in the haunch feeds the engine.
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.05, shape: [[0.7, -0.5], [0.89, -0.97], [0.7, -0.93]], zone: (p) => p[0] > 0.62 && p[2] < -0.4 && p[2] > -1.1 });

  // The flank: the panel behind the front wheel ends in an edge, and the sidepod is hollow under it.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.14, shape: [[0.56, 0.07], [0.56, 0.37], [0.36, 0.35], [-0.45, 0.2], [-0.95, 0.07]], zone: (p) => p[0] > 0.7 && p[2] < 0.57 && p[2] > -1.1 });
  // Three claws in the sidepod, where the 908 had its slats.
  for (const i of [0, 1, 2]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.012, shape: [[-0.3 - i * 0.12, 0.36], [-0.36 - i * 0.12, 0.56], [-0.41 - i * 0.12, 0.56], [-0.33 - i * 0.12, 0.36]], zone: (p) => p[0] > 0.7 });

  // The back: black corners with three red claws in each.
  const z = -2.225;
  m.face('Trim', [[0.6, 0.3, z], [0.948, 0.3, z], [0.948, 0.53, z], [0.7, 0.585, z], [0.6, 0.45, z]], { dir: [0, 0, -1] });
  for (const shape of claws(0.675, 0.075, 0.032, 0.035, [[0.32, 0], [0.53, -0.012]])) m.face('Taillight', shape.map(([x, y]): P => [x, y, z - 0.005]), { dir: [0, 0, -1] });

  if (near) {
    // The beak stands on two fangs.
    m.plate('Paint2', [[0.12, 0.065, 2.2], [0.125, 0.3, 2.13], [0.125, 0.33, 1.98], [0.12, 0.065, 2.1]], [0.02, 0, 0]);
    // In each opening a painted blade runs from the beak to the wing, over two upright vanes.
    m.plate('Paint2', [[0.13, 0.2, 2.15], [0.63, 0.155, 2.12], [0.63, 0.165, 2.0], [0.13, 0.215, 2.03]], [0, 0.013, 0]);
    for (const x of [0.36, 0.49]) m.plate('Trim', [[x, 0.08, 2.03], [x, 0.17, 2.0], [x + 0.03, 0.37, 1.5], [x + 0.03, 0.2, 1.5]], [0.012, 0, 0]);
    // The necks over the wing.
    const neck: Pt[] = [[-1.62, 0.4], [-1.74, 0.4], [-1.8, 0.78], [-1.87, 0.99], [-1.96, 1.035], [-2.06, 0.955], [-2.14, 0.965], [-2.04, 1.085], [-1.9, 1.095], [-1.78, 1.02], [-1.7, 0.8]];
    for (const part of [[0, 1, 2, 10], [10, 2, 3, 9], [9, 3, 4, 8], [8, 4, 5, 7], [7, 5, 6]]) m.plate('Trim', part.map((k): P => [0.15, neck[k][1], neck[k][0]]), [0.014, 0, 0]);
    m.plate('Trim', [[0.78, 0.15, 2.27], [0.96, 0.17, 2.17], [0.972, 0.19, 1.93], [0.9, 0.16, 1.99]], [0, 0.012, 0]);
    m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.885, 0.07], [-1.99, 0.36], [-2.28, 0.5], [-2.28, 0.07]], zone: (p) => p[0] > 0.9 });
  }

  underside(m, detail, {
    splitter: [[0, 2.27], [0.35, 2.27], [0.72, 2.325], [0.94, 2.27], [0.97, 2.1]],
    plate: [[-1.96, 1.06], [-2.325, 1.095], [-2.325, 0.72], [-2.24, 0.55], [-2.05, 0.6], [-1.96, 0.8]],
    wall: [[-1.93, 0.06], [-2.31, 0.07], [-2.31, 0.28], [-1.93, 0.14]],
  });

  const whole = m.mirrored();
  hump(whole, detail, [
    { z: 0.42, x: 0, foot: 0.11, shoulder: 0.095, base: 0.99, top: 1.085 },
    { z: 0.28, x: 0, foot: 0.115, shoulder: 0.095, base: 1.01, top: 1.098 },
    { z: 0.0, x: 0, foot: 0.095, shoulder: 0.06, base: 0.99, top: 1.098 },
    { z: -0.4, x: 0, foot: 0.05, shoulder: 0.018, base: 0.9, top: 1.098 },
  ]);
  // The big fin stops ahead of the wing, as on the car of 2011, and two necks hold the wing from above.
  fin(whole, detail, [[-0.3, 0.9, 1.098], [-0.9, 0.74, 1.098], [-1.5, 0.53, 1.098], [-1.8, 0.46, 1.096], [-1.86, 0.44, 0.98]], 'Paint');
  if (near) {
    mirrors(whole, [0.75, 0.93, 1.05], [0.75, 0.76, 1.07]);
    tube(whole, 'Trim', [[0, 1.08, 0.0], [0, 1.0995, -0.01]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
