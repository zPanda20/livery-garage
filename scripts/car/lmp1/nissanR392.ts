import type { Detail, Mat, Mesh, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, hump, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, fin, underside } from './chassis';

/**
 * The Nissan R392: a car that never was. After the GT-R LM with its engine in front, this is the ordinary prototype Nissan could
 * have built for 2017, with the engine behind the driver. It keeps the first car's face, lower and sharper: a wide mouth with a V
 * in the middle, and slanted lamps whose light runs down to the corners of the mouth. It keeps the tunnels along the sides too,
 * as an open channel under the sidepods, and the red rings at the back.
 */
const LIP = 1.9;
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.17, 0.945], [1.8, 0.97], [1.0, 0.97], [0.72, 0.965], [0.68, 0.955], [0.63, 0.77], [0.35, 0.735], [0.0, 0.755], [-0.4, 0.83], [-0.75, 0.915], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.95]],
    crestX: [[2.17, 0.83], [1.45, 0.82], [0.76, 0.81], [0.63, 0.7], [0.3, 0.66], [0.0, 0.67], [-0.45, 0.735], [-1.1, 0.81], [-2.24, 0.85]],
    crestY: [[2.17, 0.43], [2.12, 0.54], [2.03, 0.635], [1.9, 0.71], [1.75, 0.765], [1.58, 0.795], [1.42, 0.8], [1.2, 0.785], [0.95, 0.74], [0.74, 0.685], [0.68, 0.655], [0.62, 0.59], [0.3, 0.6], [-0.1, 0.635], [-0.5, 0.7], [-0.85, 0.77], [-1.2, 0.815], [-1.5, 0.82], [-1.8, 0.775], [-2.05, 0.7], [-2.24, 0.625]],
    wingX: [[2.17, 0.6], [1.9, 0.615], [1.5, 0.642], [1.0, 0.645], [0.63, 0.6], [0.3, 0.57], [-0.1, 0.57], [-0.6, 0.61], [-1.1, 0.64], [-1.9, 0.67], [-2.24, 0.72]],
    footX: [[2.17, 0.585], [1.9, 0.575], [1.45, 0.56], [0.9, 0.56], [0.3, 0.52], [-0.4, 0.51], [-1.1, 0.5], [-1.7, 0.49], [-2.24, 0.52]],
    valley: [[2.17, 0.08], [LIP, 0.085], [LIP - 0.03, 0.395], [1.6, 0.45], [1.2, 0.5], [0.8, 0.53], [0.4, 0.54], [0.0, 0.54], [-0.5, 0.52], [-1.0, 0.475], [-1.5, 0.42], [-1.66, 0.4], [-1.73, 0.33], [-2.24, 0.315]],
    baseX: [[2.17, 0.42], [1.7, 0.41], [1.2, 0.41], [0.8, 0.44], [0.4, 0.47], [0.0, 0.455], [-0.5, 0.37], [-1.1, 0.25], [-1.7, 0.2], [-2.24, 0.14]],
    bodyX: [[2.17, 0.3], [1.7, 0.29], [1.2, 0.32], [0.8, 0.39], [0.4, 0.425], [0.0, 0.41], [-0.5, 0.31], [-1.1, 0.175], [-1.7, 0.1], [-2.24, 0.06]],
    bodyY: [[2.17, 0.082], [LIP, 0.087], [LIP - 0.03, 0.437], [1.6, 0.5], [1.3, 0.555], [1.05, 0.605], [0.8, 0.65], [0.4, 0.695], [0.0, 0.705], [-0.5, 0.68], [-1.1, 0.595], [-1.6, 0.505], [-2.24, 0.405]],
    middle: [[2.17, 0.084], [LIP, 0.089], [LIP - 0.03, 0.452], [1.6, 0.525], [1.3, 0.59], [1.14, 0.632], [0.98, 0.745], [0.82, 0.86], [0.65, 0.955], [0.48, 1.015], [0.3, 1.04], [0.05, 1.03], [-0.3, 0.965], [-0.7, 0.84], [-1.1, 0.7], [-1.6, 0.555], [-2.24, 0.425]],
  },
  at: [2.17, 2.13, 2.06, 1.98, LIP, LIP - 0.03, 1.02, 0.9, 0.74, 0.68, 0.63, 0.48, 0.3, 0.1, -0.1, -0.3, -0.5, -0.7, -0.85, -1.0, -1.125, -1.92, -2.08, -2.24],
  keep: [2.17, LIP, LIP - 0.03, 1.02, 0.68, 0.63, 0.2, -0.3, -0.85, -1.92, -2.24],
  sweep: [[0, 0], [0.56, 0], [0.62, 0.01], [0.83, 0.05], [0.95, 0.16]],
  tailSweep: [[0, 0], [0.5, 0], [0.95, 0.05]],
  // The floor of the mouth is black, and so are the openings beside the engine at the back. Behind the front wheel the panel with the number ends in an edge.
  mat: (part, z) => ((part === 'valley' || part === 'body') && z > LIP - 0.03 ? (z > LIP ? 'Trim' : 'Dark') : (part === 'side' && z < 0.68 && z > 0.63) || (part === 'valley' && z < -1.66) ? 'Dark' : undefined),
};

/** The edge of the bonnet over the mouth, from the middle outwards: x, how high, how far forward. It dips to the V in the middle. */
const BROW: P[] = [[0, 0.352, 2.215], [0.15, 0.357, 2.21], [0.255, 0.372, 2.195], [0.42, 0.36, 2.16], [0.6, 0.325, 2.13]];

/** The bonnet from the body to the edge over the mouth, and what is in the mouth: the V, and bars on either side of it. */
function face(b: Body) {
  const { m, near } = b;
  const back = LIP - 0.045;
  const rows = (near ? BROW : [BROW[0], BROW[2], BROW[4]]).map(([x, y, z]): P[] => {
    const y0 = b.height(Math.min(x, 0.56), back) + 0.004;
    return [[x, y0, back], [x, y + (y0 - y) * 0.52 + 0.012, back + (z - back) * 0.6], [x, y, z], [x, y - 0.036, z - 0.014], [x, y - 0.05, LIP]];
  });
  for (let i = 1; i < rows.length; i++) {
    const [p, q] = [rows[i - 1], rows[i]];
    m.face('Paint', [p[0], p[1], q[1], q[0]], { dir: [0, 1, 0.3] });
    m.face('Paint', [p[1], p[2], q[2], q[1]], { dir: [0, 1, 0.3] });
    m.face('Paint', [p[2], p[3], q[3], q[2]], { dir: [0, 0, 1] });
    m.face('Dark', [p[3], p[4], q[4], q[3]], { dir: [0, -1, 0] });
  }
  // The V: a dark shield for the badge between two thin bright blades that go on out along the edge of the bonnet.
  const [z0, z1] = [2.212, 2.196];
  m.face('Dark', [[0, 0.112, z0 - 0.014], [0.075, 0.112, z0 - 0.014], [0.205, 0.335, z1 - 0.012], [0, 0.335, z1 - 0.004]], { dir: [0, 0, 1] });
  if (!near) return m.face('Steel', [[0.075, 0.112, z0], [0.105, 0.112, z0], [0.245, 0.338, z1], [0.205, 0.338, z1]], { dir: [0, 0, 1] });
  m.plate('Steel', [[0.072, 0.108, z0], [0.1, 0.108, z0], [0.24, 0.34, z1], [0.203, 0.34, z1]], [0, 0, -0.05]);
  m.plate('Steel', [[0, 0.108, z0], [0.09, 0.108, z0], [0.1, 0.13, z0], [0, 0.13, z0]], [0, 0, -0.05]);
  for (let i = 3; i < BROW.length; i++) {
    const [p, q] = [i === 3 ? ([0.236, 0.37, 2.198] as P) : BROW[i - 1], BROW[i]].map(([x, y, z]): P => [x, y - 0.036, z - 0.004]);
    m.plate('Steel', [p, q, [q[0], q[1] - 0.013, q[2]], [p[0], p[1] - 0.013, p[2]]], [0, 0, -0.03]);
  }
  for (const y of [0.14, 0.195, 0.25, 0.3]) {
    const x = 0.1 + (y - 0.108) * 0.6 + 0.012;
    m.plate('Trim', [[x, y, 2.15], [0.59, y, 2.09], [0.59, y, 2.05], [x, y, 2.1]], [0, 0.012, 0]);
  }
}

/** A thin red ring that faces backwards. */
function ring(m: Mesh, [x, y, z]: P, r: number, w: number, n: number, mat: Mat = 'Taillight') {
  const at = (k: number, q: number): P => [x + q * Math.cos((2 * Math.PI * k) / n), y + q * Math.sin((2 * Math.PI * k) / n), z];
  for (let k = 0; k < n; k++) m.face(mat, [at(k, r - w), at(k, r), at(k + 1, r), at(k + 1, r - w)], { dir: [0, 0, -1] });
}

export function nissanR392(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  face(b);

  // The windscreen, and a side window whose dark band runs back and kinks up at its end, like the GT-R's.
  const cabin = (p: P) => p[1] > 0.61 && p[0] < 0.48 && p[2] < 1.25 && p[2] > -0.75;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.13], [0.2, 1.1], [0.32, 0.95], [0.355, 0.78], [0.32, 0.63], [0.2, 0.555], [0, 0.535]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.64, 0.715], [0.54, 0.85], [0.38, 0.925], [0.06, 0.915], [0.0, 0.72]], zone: (p) => cabin(p) && p[0] > 0.2 });
  m.sticker({ axis: 0, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: [[-0.03, 0.72], [0.03, 0.915], [-0.22, 0.885], [-0.52, 0.8], [-0.3, 0.725]], zone: (p) => cabin(p) && p[0] > 0.15 });
  if (near) for (const [mat, r, d] of [['Steel', 0.04, 0.009], ['Dark', 0.024, 0.012]] as const) m.sticker({ axis: 0, on: ['Paint', 'Dark'], mat, depth: d, shape: disc(-0.17, 0.805, r, 9), zone: cabin });

  // The lamps: a blade that leans in and down, and one line of light along its foot that goes on to the corner of the mouth.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[0] > 0.55 };
  b.cut({ ...front, mat: 'Dark', depth: 0.012, shape: [[0.603, 0.33], [0.66, 0.335], [0.935, 0.52], [0.93, 0.635], [0.885, 0.705], [0.8, 0.665], [0.605, 0.425]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.012, shape: [[0.603, 0.14], [0.622, 0.14], [0.645, 0.34], [0.603, 0.34]] });
  const light: Pt[][] = [[[0.627, 0.345], [0.655, 0.345], [0.923, 0.527], [0.92, 0.556]], [[0.607, 0.17], [0.615, 0.17], [0.655, 0.345], [0.627, 0.36]]];
  if (near) light.push([[0.67, 0.415], [0.725, 0.45], [0.745, 0.53], [0.69, 0.49]], [[0.745, 0.463], [0.8, 0.497], [0.82, 0.595], [0.765, 0.555]], [[0.82, 0.51], [0.88, 0.548], [0.885, 0.655], [0.84, 0.62]]);
  else light.push([[0.68, 0.425], [0.88, 0.55], [0.885, 0.65], [0.7, 0.51]]);
  for (const shape of light) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape });

  // A small wing low on each corner.
  if (near) m.plate('Trim', [[0.72, 0.15, 2.23], [0.965, 0.175, 2.12], [0.973, 0.2, 1.87], [0.9, 0.17, 1.95]], [0, 0.012, 0]);

  // The open tops over the wheels.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.68, 1.6], [0.89, 1.56], [0.89, 1.26], [0.68, 1.3]], zone: (p) => p[1] > 0.6 && p[2] > 1 });
  b.louvres([0.7, 0.9], [-1.4, -1.68], 4);

  // The channel under the sidepod: high behind the front wheel, running out ahead of the rear one. The first car's tunnel, made small.
  b.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.2, shape: [[0.63, 0.085], [0.63, 0.4], [0.45, 0.39], [-0.35, 0.25], [-0.95, 0.085]], zone: (p) => p[0] > 0.68 && p[2] < 0.65 && p[2] > -1.1 });
  if (near) {
    // A blade stands on the floor beside the channel.
    m.plate('Paint2', [[0.945, 0.07, 0.58], [0.945, 0.24, 0.5], [0.945, 0.2, 0.36], [0.945, 0.07, -0.25]], [0.013, 0, 0]);
    m.plate('Trim', [[0.7, 0.17, 0.42], [0.95, 0.17, 0.42], [0.95, 0.17, 0.34], [0.7, 0.17, 0.34]], [0, 0.012, 0]);
  }

  // The back: a black panel at the end of each wing with two rings of light, one large and one small, over an open corner.
  const z = -2.205;
  if (near) m.plate('Trim', [[0.6, 0.3, z], [0.915, 0.3, z], [0.93, 0.5, z], [0.7, 0.53, z], [0.62, 0.42, z]], [0, 0, 0.03]);
  for (const [x, y, r] of [[0.852, 0.405, 0.062], [0.717, 0.385, 0.046]] as const) ring(m, [x, y, z - 0.004], r, near ? 0.014 : 0.018, near ? 14 : 5);
  // The gearbox under the engine cover, with the rain light on it.
  m.face('Dark', [[0, 0.24, -2.15], [0.2, 0.24, -2.15], [0.2, 0.34, -2.15], [0, 0.34, -2.15]], { dir: [0, 0, -1] });
  m.face('Taillight', [[0, 0.295, -2.2], [0.03, 0.295, -2.2], [0.025, 0.36, -2.2], [0, 0.36, -2.2]], { dir: [0, 0, -1] });
  if (near) m.sticker({ axis: 0, mat: 'Trim', depth: 0.004, shape: [[-1.885, 0.08], [-2.05, 0.34], [-2.24, 0.42], [-2.24, 0.08]], zone: (p) => p[0] > 0.9 });

  underside(m, detail, {
    splitter: [[0, 2.27], [0.3, 2.27], [0.7, 2.325], [0.93, 2.27], [0.97, 2.1]],
    plate: [[-1.97, 1.05], [-2.31, 1.09], [-2.325, 1.05], [-2.255, 0.62], [-2.12, 0.58], [-2.0, 0.76]],
    wall: [[-1.93, 0.06], [-2.31, 0.07], [-2.31, 0.28], [-1.93, 0.14]],
  });

  const whole = m.mirrored();
  // A flat scoop on the roof, and a tall fin.
  hump(whole, detail, [
    { z: 0.46, x: 0, foot: 0.13, shoulder: 0.115, base: 1.0, top: 1.092 },
    { z: 0.32, x: 0, foot: 0.13, shoulder: 0.11, base: 1.02, top: 1.098 },
    { z: 0.0, x: 0, foot: 0.1, shoulder: 0.06, base: 1.0, top: 1.098 },
    { z: -0.4, x: 0, foot: 0.05, shoulder: 0.018, base: 0.92, top: 1.098 },
  ], 'Paint2');
  fin(whole, detail, [[-0.25, 0.93, 1.098], [-0.9, 0.73, 1.098], [-1.5, 0.52, 1.096], [-1.82, 0.44, 1.094], [-1.945, 0.62, 1.09]]);
  if (near) {
    mirrors(whole, [0.76, 0.9, 1.1], [0.76, 0.74, 1.12]);
    const on = (at: number, up: number): P => [0.02, b.height(0, at) + up, at];
    whole.hexa('Trim', [on(1.1, 0), on(1.1, 0.014), on(1.075, 0.014), on(1.075, 0), on(0.68, 0), on(0.68, 0.014), on(0.66, 0.014), on(0.66, 0)].map(([x, y, at], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, at]));
    tube(whole, 'Trim', [[0, 1.08, 0.0], [0, 1.0995, -0.01]], [0.03, 0.05]);
  }
  return assemble(whole, detail, 'dark');
}
