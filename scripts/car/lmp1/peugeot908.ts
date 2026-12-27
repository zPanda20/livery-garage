import type { Detail, Mesh, Node, P, Pt } from '../mesh';
import { Body, type BodySpec } from '../lmp900/body';
import { disc, mirrors, tube } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Peugeot 908 HDi FAP of 2010: a slim beak of a nose that floats over a tray, with black flanks and a round duct on either side,
 * tall clear lamps that fill the front of each wing, a round cabin that runs out in a long tail, a snorkel ahead of each rear wheel,
 * and a rear wing on two stalks. It raced before the rules asked for a fin, so it is the one car of the class without.
 */
const SPEC: BodySpec = {
  chassis: CHASSIS,
  lines: {
    side: [[2.22, 0.87], [2.0, 0.915], [1.86, 0.945], [1.75, 0.965], [1.0, 0.97], [0.44, 0.965], [0.37, 0.945], [0.0, 0.915], [-0.4, 0.91], [-0.8, 0.945], [-1.1, 0.97], [-1.9, 0.97], [-2.24, 0.96]],
    crestX: [[2.22, 0.79], [1.8, 0.8], [1.45, 0.8], [0.9, 0.8], [0.44, 0.79], [0.37, 0.8], [-0.4, 0.78], [-1.1, 0.79], [-1.6, 0.8], [-2.24, 0.82]],
    crestY: [[2.22, 0.17], [2.17, 0.31], [2.08, 0.44], [1.97, 0.55], [1.83, 0.65], [1.66, 0.735], [1.45, 0.785], [1.2, 0.76], [0.95, 0.7], [0.7, 0.645], [0.44, 0.615], [0.37, 0.65], [0.0, 0.632], [-0.5, 0.6], [-0.9, 0.592], [-1.0, 0.625], [-1.15, 0.715], [-1.31, 0.775], [-1.5, 0.8], [-1.7, 0.78], [-1.9, 0.705], [-2.06, 0.64], [-2.15, 0.625], [-2.24, 0.64]],
    wingX: [[2.22, 0.645], [1.8, 0.635], [1.45, 0.64], [0.9, 0.64], [0.44, 0.63], [-0.4, 0.62], [-1.1, 0.638], [-1.9, 0.64], [-2.24, 0.66]],
    footX: [[2.22, 0.62], [1.8, 0.6], [1.45, 0.6], [0.9, 0.6], [0.44, 0.6], [-0.4, 0.57], [-1.1, 0.53], [-1.6, 0.5], [-2.24, 0.5]],
    valley: [[2.22, 0.1], [1.95, 0.11], [1.6, 0.16], [1.32, 0.27], [1.24, 0.49], [1.0, 0.5], [0.6, 0.5], [0.44, 0.5], [0.37, 0.65], [0.0, 0.635], [-0.5, 0.603], [-0.9, 0.58], [-1.3, 0.515], [-1.7, 0.445], [-2.24, 0.4]],
    baseX: [[2.22, 0.05], [1.9, 0.08], [1.6, 0.16], [1.3, 0.32], [1.1, 0.41], [0.8, 0.47], [0.4, 0.49], [-0.1, 0.475], [-0.6, 0.4], [-1.1, 0.29], [-1.7, 0.18], [-2.24, 0.12]],
    bodyX: [[2.22, 0.125], [2.08, 0.16], [1.9, 0.2], [1.6, 0.28], [1.3, 0.375], [1.1, 0.42], [0.8, 0.45], [0.4, 0.465], [-0.1, 0.445], [-0.6, 0.355], [-1.1, 0.23], [-1.7, 0.11], [-2.24, 0.06]],
    bodyY: [[2.22, 0.101], [2.1, 0.104], [2.08, 0.305], [1.9, 0.355], [1.6, 0.445], [1.3, 0.55], [1.1, 0.61], [0.8, 0.69], [0.3, 0.725], [-0.1, 0.71], [-0.6, 0.645], [-1.1, 0.59], [-1.7, 0.47], [-2.24, 0.405]],
    middle: [[2.22, 0.102], [2.1, 0.106], [2.08, 0.374], [1.9, 0.43], [1.6, 0.52], [1.37, 0.585], [1.28, 0.63], [1.1, 0.775], [0.92, 0.89], [0.72, 0.98], [0.5, 1.025], [0.3, 1.028], [0.08, 0.995], [-0.25, 0.925], [-0.6, 0.835], [-0.95, 0.735], [-1.3, 0.625], [-1.7, 0.5], [-2.24, 0.41]],
  },
  at: [2.22, 2.17, 2.1, 2.08, 1.97, 1.86, 1.05, 0.9, 0.75, 0.6, 0.44, 0.37, 0.2, 0.02, -0.2, -0.42, -0.65, -0.88, -1.0, -1.125, -1.93, -2.06, -2.15, -2.24],
  keep: [2.22, 2.1, 2.08, 0.9, 0.44, 0.37, -0.1, -0.88, -1.93, -2.24],
  // The lamps are swept back to the outside.
  sweep: [[0, 0], [0.62, 0.03], [0.68, 0], [0.8, 0.02], [0.88, 0.12]],
  mat: (part, z) => {
    if (part === 'body' && z > 2.08) return 'Trim';
    if (part === 'valley') return z > 2.05 ? undefined : z > 0.4 ? 'Trim' : undefined;
    if ((part === 'side' && z < -1.89) || (part === 'wing' && z < -1.95)) return 'Paint2';
    return undefined;
  },
};

/** The tip of the nose: it reaches out over the tray and is open below. */
function beak(b: Body) {
  const { m, near, line } = b;
  const rows = [[2.08, line.bodyX(2.08), line.bodyY(2.08), line.middle(2.08)], [2.17, 0.142, 0.283, 0.345], [2.235, 0.126, 0.262, 0.312], [2.262, 0.108, 0.25, 0.272]].filter((_, i) => near || i !== 1);
  const across = rows.map(([z, x, y, top]): P[] => [[x, y, z], ...(near ? [[x * 0.87, y + (top - y) * 0.5, z] as P] : []), [x * 0.52, y + (top - y) * 0.9, z], [0, top, z]]);
  for (let i = 1; i < across.length; i++) {
    const [p, q] = [across[i - 1], across[i]];
    for (let k = 1; k < p.length; k++) m.face('Paint', [p[k - 1], q[k - 1], q[k], p[k]], { from: [0, 0.2, p[0][2]] });
    m.face('Dark', [p[0], q[0], [0, q[0][1], q[0][2]], [0, p[0][1], p[0][2]]], { dir: [0, -1, 0] });
  }
  const tip = across[across.length - 1];
  m.face('Paint', [[0, tip[0][1], tip[0][2]], ...tip], { dir: [0, 0, 1] });
}

/** A snorkel on the shoulder: a stem out of the bodywork that bends forward into a wide round mouth. */
function snorkel(m: Mesh, near: boolean) {
  const n = near ? 10 : 5;
  const x = 0.735;
  const rows: [z: number, y: number, half: number, high: number][] = near
    ? [[-0.6, 0.735, 0.115, 0.072], [-0.71, 0.74, 0.112, 0.073], [-0.83, 0.715, 0.105, 0.08], [-0.94, 0.67, 0.095, 0.085], [-1.05, 0.61, 0.08, 0.07]]
    : [[-0.6, 0.735, 0.115, 0.072], [-0.83, 0.715, 0.105, 0.08], [-1.05, 0.61, 0.08, 0.07]];
  // The mouth leans forward at its top.
  const ring = ([z, y, half, high]: (typeof rows)[number], q = 1): P[] =>
    Array.from({ length: n }, (_, k): P => {
      const a = (2 * Math.PI * (k + 0.5)) / n;
      return [x + q * half * Math.cos(a), y + q * high * Math.sin(a), z + (z === -0.6 ? 0.03 * Math.sin(a) : 0)];
    });
  const rings = rows.map((r) => ring(r));
  for (let i = 1; i < rows.length; i++)
    for (let k = 0; k < n; k++) m.face('Trim', [rings[i - 1][k], rings[i - 1][(k + 1) % n], rings[i][(k + 1) % n], rings[i][k]], { from: [x, (rows[i][1] + rows[i - 1][1]) / 2, (rows[i][0] + rows[i - 1][0]) / 2] });
  const inner = ring(rows[0], 0.84);
  rings[0].forEach((p, k) => m.face('Trim', [p, rings[0][(k + 1) % n], inner[(k + 1) % n], inner[k]], { dir: [0, 0, 1] }));
  m.face('Dark', inner.map(([a, b, c]): P => [a, b, c - 0.012]), { dir: [0, 0, 1] });
  m.hexa('Trim', [[x - 0.085, 0.57, -0.68], [x + 0.085, 0.57, -0.68], [x + 0.085, 0.57, -1.0], [x - 0.085, 0.57, -1.0], [x - 0.075, 0.69, -0.73], [x + 0.075, 0.69, -0.73], [x + 0.075, 0.69, -0.95], [x - 0.075, 0.69, -0.95]]);
}

export function peugeot908(detail: Detail): Node[] {
  const b = new Body(SPEC, detail);
  const { m, near } = b;
  // The nose is only paint on top: its flanks lean in below it and are black.
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every(([x, y, z]) => z > 1.2 && x < 0.45 && y <= b.line.bodyY(z) + 0.002)) t.mat = 'Trim';

  // The edge over the black end of the tail belongs to it.
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every(([x, , z]) => z < -2.2 && x > 0.45)) t.mat = 'Paint2';
  beak(b);

  // The windscreen, and the side window behind a dark pillar, upright at its rear end.
  const cabin = (p: P) => p[1] > 0.52 && p[0] < 0.5 && p[2] < 1.4 && p[2] > -0.5;
  b.cut({ axis: 1, mat: 'Glass', depth: 0.008, shape: [[0, 1.275], [0.2, 1.24], [0.35, 1.12], [0.42, 0.94], [0.385, 0.77], [0.22, 0.69], [0, 0.67]], zone: cabin });
  b.cut({ axis: 0, mat: 'Glass', depth: 0.008, shape: [[0.86, 0.69], [0.74, 0.8], [0.58, 0.885], [0.12, 0.9], [0.08, 0.7]], zone: cabin });

  // The lamps: a clear cover as high as the wing, whose top climbs to the outside, with two square lights one above the other.
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.7 && p[0] > 0.6 };
  b.cut({ ...front, mat: 'Dark', depth: 0.008, shape: [[0.7, 0.18], [0.825, 0.175], [0.875, 0.24], [0.905, 0.56], [0.8, 0.565], [0.665, 0.49], [0.665, 0.25]] });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: [[0.708, 0.195], [0.818, 0.19], [0.862, 0.246], [0.89, 0.545], [0.803, 0.55], [0.68, 0.48], [0.68, 0.256]] });
  for (const shape of [[[0.705, 0.225], [0.835, 0.225], [0.855, 0.345], [0.7, 0.345]], [[0.7, 0.37], [0.858, 0.37], [0.872, 0.495], [0.76, 0.495], [0.7, 0.465]]] as Pt[][]) m.sticker({ ...front, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.004, shape });

  // The ducts beside the tip of the nose, bent like a horn.
  const horn: Pt[] = near ? [[2.15, 0.1], [2.165, 0.17], [2.15, 0.23], [2.105, 0.28], [2.03, 0.31], [1.8, 0.345], [1.8, 0.11]] : [[2.16, 0.1], [2.11, 0.28], [1.8, 0.345]];
  m.plate('Trim', horn.map(([z, y]): P => [0.155, y, z]), [0.1, 0, 0]);
  // The painted lip of the tray, over the splitter.
const lip = (x: number, back: number, front: number): P[] => [[x, 0.066, back], [x, 0.118, back], [x, 0.076, front], [x, 0.066, front]];
  m.hexa('Paint', [...lip(0, 2.18, 2.302), ...lip(0.62, 2.18, 2.302)]);
  m.hexa('Paint', [...lip(0.62, 2.18, 2.302), ...lip(0.945, 2.06, 2.275)]);

  // Slats over the front wheels, upright slots in the flank, and shut lines.
  b.louvres([0.66, 0.9], [1.5, 0.98], 9);
  if (near) {
    const flank = (p: P) => p[0] > 0.85;
    for (let i = 0; i < 9; i++) m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: [[0.17 - i * 0.052, 0.41], [0.145 - i * 0.052, 0.41], [0.145 - i * 0.052, 0.555], [0.17 - i * 0.052, 0.555]], zone: flank });
    m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: disc(-1.05, 0.2, 0.042, 9), zone: flank });
    // The round breather in the side of the engine cover.
    for (const [mat, r, d] of [['Steel', 0.05, 0.004], ['Dark', 0.033, 0.007]] as const) m.sticker({ axis: 0, mat, depth: d, shape: disc(-0.16, 0.775, r, 10), zone: cabin });
    // Two little wings bend round each front corner.
    for (const [y, z0] of [[0.17, 2.16], [0.3, 2.1]]) m.plate('Trim', [[0.86, y, z0], [0.93, y + 0.012, z0 - 0.02], [0.973, y + 0.06, 1.88], [0.93, y + 0.06, 1.88]], [0, 0.01, 0]);
  }
  snorkel(m, near);

  // The black end of each rear wing: hollow in the middle, with two upright lights low on it and a thin one in its top corner.
  m.hexa('Trim', [[0.55, 0.075, -2.2], [0.965, 0.075, -2.2], [0.965, 0.6, -2.2], [0.55, 0.585, -2.2], [0.55, 0.075, -2.312], [0.965, 0.075, -2.312], [0.96, 0.61, -2.3], [0.55, 0.59, -2.3]]);
  const rear = { axis: 2 as const, from: -1 as const, on: ['Trim' as const], zone: (p: P) => p[2] < -2.29 };
  if (near) m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: [[0.58, 0.27], [0.925, 0.27], [0.92, 0.57], [0.58, 0.555]] });
  for (const x of [0.76, 0.87]) m.sticker({ ...rear, mat: 'Taillight', depth: 0.004, shape: [[x - 0.028, 0.12], [x + 0.028, 0.12], [x + 0.028, 0.23], [x - 0.028, 0.23]] });
  if (near) m.sticker({ ...rear, mat: 'Taillight', depth: 0.004, shape: [[0.932, 0.46], [0.954, 0.46], [0.952, 0.57], [0.93, 0.57]] });
  m.hexa('Trim', [[0, 0.33, -2.2], [0.56, 0.33, -2.2], [0.56, 0.4, -2.2], [0, 0.43, -2.2], [0, 0.33, -2.318], [0.56, 0.33, -2.318], [0.56, 0.385, -2.318], [0, 0.41, -2.318]]);

  underside(m, detail, {
    splitter: [[0, 2.31], [0.5, 2.31], [0.62, 2.325], [0.95, 2.29], [0.972, 2.1]],
    plate: [[-1.955, 1.085], [-2.325, 1.09], [-2.325, 0.67], [-2.12, 0.67], [-1.955, 0.77]],
    plateMat: 'Paint',
    wall: [[-1.95, 0.06], [-2.3, 0.07], [-2.3, 0.31], [-1.95, 0.31]],
  });
  // The two stalks of the rear wing.
  if (near) m.plate('Trim', [[0.12, 0.42, -1.94], [0.12, 0.38, -2.23], [0.12, 0.945, -2.17], [0.12, 0.935, -2.01]], [0.022, 0, 0]);
  else for (const dir of [1, -1]) m.face('Trim', [[0.13, 0.42, -1.94], [0.13, 0.38, -2.23], [0.13, 0.945, -2.17], [0.13, 0.935, -2.01]], { dir: [dir, 0, 0] });

  const whole = m.mirrored();
  if (near) {
    mirrors(whole, [0.86, 0.895, 0.92], [0.85, 0.66, 0.9]);
    const on = (z: number, up: number): P => [0.02, b.height(0, z) + up, z];
    whole.hexa('Trim', [on(1.24, 0), on(1.24, 0.014), on(1.215, 0.014), on(1.215, 0), on(0.8, 0), on(0.8, 0.014), on(0.78, 0.014), on(0.78, 0)].map(([x, y, z], i): P => [x + (i % 4 < 2 ? 0 : 0.012), y, z]));
    for (const z of [0.52, 0.3]) tube(whole, 'Trim', [[0, 1.02, z], [0, 1.075, z - 0.01]], [0.012, 0.025]);
  }
  return assemble(whole, detail, 'silver');
}
