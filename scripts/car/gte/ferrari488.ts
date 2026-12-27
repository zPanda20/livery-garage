import type { Detail, Mat, Node, P, Pt } from '../mesh';
import { pipe } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, roundLamp, underside } from './chassis';

/**
 * The Ferrari 488 GTE, after Luke's pictures of the later Evo of 2018 to 2022: a wide mouth over a lip that turns up, short lamps
 * with a hook of light, a huge intake in each haunch, a dark blade that climbs along the sill, a back that is open and black
 * below, one ring of light in each corner, and a wing that hangs from two swan's necks.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.8, 0.95], [1.34, 0.97], [0.95, 0.955], [0.7, 0.93], [-0.4, 0.955], [-0.95, 0.98], [-1.85, 0.93]],
    belt: [[1.8, 0.955], [1.34, 0.99], [0.95, 0.96], [0.65, 0.898], [0.0, 0.885], [-0.45, 0.935], [-0.9, 0.985], [-1.34, 0.995], [-1.85, 0.945]],
    beltY: [[1.8, 0.4], [0.9, 0.46], [0.0, 0.46], [-0.6, 0.58], [-1.34, 0.62], [-1.85, 0.62]],
    edge: [[1.8, 0.86], [1.34, 0.908], [0.95, 0.885], [0.6, 0.842], [0.0, 0.832], [-0.4, 0.875], [-0.9, 0.912], [-1.34, 0.905], [-1.85, 0.85]],
    edgeY: [[1.8, 0.565], [1.6, 0.665], [1.34, 0.745], [1.0, 0.75], [0.5, 0.735], [0.0, 0.745], [-0.5, 0.8], [-0.9, 0.832], [-1.34, 0.84], [-1.6, 0.83], [-1.85, 0.805]],
    crestX: [[1.8, 0.735], [1.34, 0.775], [0.9, 0.785], [0.4, 0.8], [-0.4, 0.81], [-0.9, 0.815], [-1.34, 0.775], [-1.85, 0.715]],
    crestY: [[1.8, 0.618], [1.6, 0.735], [1.34, 0.812], [1.0, 0.818], [0.5, 0.795], [0.0, 0.8], [-0.5, 0.855], [-0.9, 0.893], [-1.34, 0.905], [-1.6, 0.9], [-1.85, 0.89]],
    innerX: [[1.8, 0.46], [1.34, 0.55], [1.0, 0.68], [0.7, 0.738], [-0.4, 0.74], [-0.9, 0.67], [-1.4, 0.56], [-1.85, 0.47]],
    innerY: [[1.8, 0.542], [1.6, 0.62], [1.34, 0.695], [1.0, 0.775], [0.7, 0.8], [-0.4, 0.82], [-0.9, 0.845], [-1.4, 0.85], [-1.85, 0.862]],
    middle: [[1.8, 0.578], [1.6, 0.662], [1.34, 0.742], [1.12, 0.798], [0.7, 0.83], [-1.0, 0.83], [-1.5, 0.84], [-1.85, 0.86]],
  },
  at: [1.8, 0.94, 0.8, 0.65, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.82, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // The bonnet runs far down to a thin beak over the mouth. The lip below reaches further forward than the beak, and its corners hang lower than its middle.
  nose: [
    [[0, 0.155, 2.3], [0, 0.205, 2.33], [0, 0.34, 2.27], [0, 0.395, 2.275], [0, 0.488, 2.09]],
    [[0.22, 0.15, 2.29], [0.22, 0.2, 2.32], [0.22, 0.34, 2.255], [0.22, 0.396, 2.258], [0.21, 0.484, 2.07]],
    [[0.44, 0.125, 2.25], [0.44, 0.18, 2.278], [0.44, 0.345, 2.215], [0.44, 0.402, 2.2], [0.4, 0.48, 2.03]],
    [[0.63, 0.09, 2.175], [0.635, 0.17, 2.195], [0.63, 0.35, 2.145], [0.62, 0.418, 2.12], [0.555, 0.488, 1.985]],
    [[0.79, 0.085, 2.05], [0.8, 0.19, 2.065], [0.795, 0.37, 2.025], [0.77, 0.442, 1.995], [0.69, 0.52, 1.905]],
    [[0.9, 0.085, 1.92], [0.915, 0.21, 1.925], [0.91, 0.39, 1.905], [0.875, 0.475, 1.88], [0.795, 0.56, 1.845]],
  ],
  // The body ends high, in a bow over the open black back.
  tail: [
    [[0, 0.62, -2.15], [0, 0.66, -2.165], [0, 0.705, -2.15], [0, 0.75, -2.125], [0, 0.87, -2.175]],
    [[0.3, 0.625, -2.14], [0.3, 0.665, -2.155], [0.3, 0.71, -2.138], [0.3, 0.755, -2.115], [0.3, 0.873, -2.16]],
    [[0.56, 0.632, -2.1], [0.565, 0.67, -2.11], [0.565, 0.715, -2.092], [0.555, 0.765, -2.07], [0.52, 0.887, -2.1]],
    [[0.77, 0.59, -2.035], [0.778, 0.64, -2.04], [0.775, 0.7, -2.025], [0.755, 0.78, -2.01], [0.69, 0.908, -2.01]],
    [[0.895, 0.47, -1.94], [0.915, 0.56, -1.945], [0.91, 0.66, -1.94], [0.868, 0.75, -1.935], [0.79, 0.862, -1.935]],
  ],
  // The cabin of the 458, from the foot of the screen to the back.
  foot: [[0, 1.14], [0.27, 1.11], [0.5, 1.02], [0.66, 0.88], [0.738, 0.7]],
  roof: [
    [0.36, [0.688, 0.945], [0.54, 1.058], 1.092],
    [0.08, [0.702, 0.955], [0.56, 1.086], 1.128],
    [-0.22, [0.697, 0.96], [0.553, 1.084], 1.128],
    [-0.55, [0.655, 0.95], [0.505, 1.044], 1.088],
    [-0.9, [0.585, 0.93], [0.44, 0.972], 1.012],
    [-1.35, [0.49, 0.885], [0.385, 0.898], 0.922],
    [-1.78, [0.42, 0.865], [0.34, 0.868], 0.875],
  ],
  hidden: [0.58, -1.2],
};

export function ferrari488(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  b.glass({ ...side, shape: [[0.63, 0.838], [0.32, 1.02], [0.1, 1.048], [-0.25, 1.05], [-0.3, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.36, 0.86], [-0.31, 1.042], [-0.52, 1.02], [-0.8, 0.945]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.66], [0.42, -0.7], [0.385, -1.15], [0.34, -1.5], [0, -1.55]], zone: (p) => p[1] > 0.88 && p[0] < 0.5 });

  // The mouth: one low black opening as wide as the nose, with two painted struts.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.207], [0.15, 0.207], [0.15, 0.322], [0, 0.32]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0.18, 0.207], [0.555, 0.216], [0.625, 0.285], [0.635, 0.335], [0.18, 0.323]] });
  m.face('Dark', [[0, 0.06, 2.18], [0.6, 0.06, 2.1], [0.6, 0.18, 2.1], [0, 0.2, 2.18]], { dir: [0, 0, 1] });
  // A pack of small lights over each strut, and another low in each corner.
  const pack = (x: number, y: number, w: number, h: number) => {
    m.sticker({ ...front, mat: 'Dark', depth: 0.005, shape: [[x - w * 0.8, y - h], [x + w * 0.8, y - h], [x + w, y], [x + w * 0.8, y + h], [x - w * 0.8, y + h], [x - w, y]] });
    if (near) for (const [i, j] of [[-0.45, -0.42], [0.45, -0.42], [-0.45, 0.42], [0.45, 0.42]]) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x + i * w, y + j * h, h * 0.36, 6) });
    else m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: [[x - w * 0.6, y - h * 0.6], [x + w * 0.6, y - h * 0.6], [x + w * 0.6, y + h * 0.6], [x - w * 0.6, y + h * 0.6]] });
  };
  pack(0.4, 0.392, 0.06, 0.033);
  if (near) pack(0.71, 0.165, 0.055, 0.036);

  // The lamps, seen from above: they end in a point up the wing, and a hook of light follows their outer edge.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.4 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.53, 2.125], [0.5, 1.99], [0.72, 1.665], [0.775, 1.66], [0.755, 1.83], [0.69, 1.97], [0.63, 2.08]] });
  const light = (shape: Pt[], mat: 'Headlight' | 'Steel' | 'Rim' = 'Headlight', on: Mat = 'Dark') => m.sticker({ ...wing, on: [on], mat, depth: mat === 'Headlight' ? 0.007 : 0.003, shape });
  if (near) light([[0.545, 2.1], [0.52, 1.995], [0.722, 1.69], [0.745, 1.69], [0.725, 1.825], [0.67, 1.955], [0.62, 2.06]], 'Rim');
  if (near) light(disc(0.63, 1.92, 0.052, 10), 'Steel', 'Rim');
  light(disc(0.63, 1.92, 0.034, near ? 8 : 6), 'Headlight', near ? 'Steel' : 'Dark');
  light([[0.745, 1.69], [0.762, 1.69], [0.743, 1.828], [0.728, 1.825]]);
  light([[0.728, 1.825], [0.743, 1.828], [0.68, 1.965], [0.669, 1.957]]);
  if (near) light([[0.669, 1.957], [0.68, 1.965], [0.55, 2.105], [0.55, 2.085]]);

  // The bonnet: two mouths that let the air out towards the windscreen, a nostril ahead of each, and a small one at its foot.
  const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.42 && p[0] < 0.75;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.385, 1.7], [0.44, 1.69], [0.505, 1.52], [0.33, 1.545]], zone: bonnet });
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.355, 1.985], [0.405, 1.975], [0.395, 1.86], [0.35, 1.88]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: disc(0.44, 1.2, 0.04, 8, 0.6), zone: bonnet });
    for (const [p, q] of [[[0.2, 2.02], [0.44, 1.99]], [[0.44, 1.99], [0.6, 1.62]], [[0.6, 1.62], [0.68, 1.2]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: bonnet });
  }

  // The intake in the haunch: it opens behind the door and runs out in a point over the rear wheel, with a blade across it.
  b.cut({ ...side, mat: 'Dark', depth: 0.1, shape: [[-0.27, 0.775], [-0.28, 0.61], [-0.35, 0.55], [-0.47, 0.54], [-0.8, 0.8], [-0.68, 0.818], [-0.34, 0.8]], zone: flank });
  if (near) for (const y of [0, 0.07]) m.sticker({ ...side, on: ['Dark'], mat: 'Paint', depth: 0.06, shape: [[-0.27, 0.655 + y], [-0.27, 0.675 + y], [-0.72 - y, 0.705 + y], [-0.7 - y, 0.685 + y]], zone: flank });
  // The dark blade that climbs along the sill.
  m.sticker({ ...side, mat: 'Paint2', depth: near ? 0.004 : 0.005, shape: [[0.72, 0.1], [0.36, 0.215], [0.15, 0.268], [-0.14, 0.325], [-0.56, 0.385], [-0.94, 0.425], [-0.94, 0.1]], zone: flank });

  // The back: a ring of light in the end of a long dark hollow in each corner, a high body, and nothing but black below it.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.33, 0.855], [0.43, 0.792], [0.58, 0.758], [0.72, 0.752], [0.78, 0.79], [0.775, 0.855], [0.68, 0.888], [0.5, 0.872]] });
  roundLamp(m, detail, [0.708, 0.826, -2.055], 0.083, 'Dark', 0.68);
  m.face('Dark', [[0, 0.4, -1.86], [0.88, 0.4, -1.86], [0.88, 0.72, -1.86], [0, 0.72, -1.86]], { dir: [0, 0, -1] });
  if (near) {
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.752], [0.36, 0.76], 0.008) });
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.005, shape: disc(0, 0.68, 0.028, 8) });
    pipe(b, 0.27, 0.5, -2.07, 0.052);
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.86, 0.925, 0.035, 10), zone: (p) => p[1] > 0.86 && p[0] < 0.72 });
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.93, 0.18], [0.87, 0.18], [0.84, 0.52], [0.93, 0.64]], zone: flank });
    b.lines([[[0.66, 0.2], [0.56, 0.74]], [[-0.3, 0.28], [-0.33, 0.76]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.14, 0.69], [-0.26, 0.7], [-0.26, 0.72], [-0.14, 0.712]], zone: flank });
    // Black walls stand under the corners of the bumper.
    m.plate('Dark', [[0.62, 0.075, -1.98], [0.89, 0.075, -1.9], [0.89, 0.46, -1.93], [0.77, 0.58, -2.02], [0.62, 0.62, -2.06]], [0, 0, 0.015]);
    for (const x of [0.4, 0.62]) m.plate('Trim', [[x, 0.1, -1.9], [x, 0.12, -2.14], [x, 0.4, -2.08], [x, 0.5, -1.9]], [0.014, 0, 0]);
  }
  b.mirror([0.9, 0.865, 0.62], [0.76, 0.79, 0.62]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.33], [0.68, 2.23], [0.86, 2.09], [0.975, 1.9]],
    wing: { lift: 0.115, forward: 0.12, half: 0.86, support: { x: 0.33, shapes: [[[-1.94, 0.84], [-2.07, 0.84], [-1.98, 0.98], [-1.89, 0.98]], [[-1.89, 0.98], [-1.98, 0.98], [-1.945, 1.1], [-1.875, 1.1]], [[-1.875, 1.1], [-1.94, 1.165], [-2.16, 1.175], [-2.16, 1.12], [-1.945, 1.1]]] } },
    plate: [[-1.92, 1.06], [-1.94, 1.15], [-2.08, 1.175], [-2.29, 1.17], [-2.29, 1.06], [-2.18, 1.005], [-2.02, 1.01]],
    sill: [[0.96, 0.15], [0.2, 0.12], [-0.95, 0.17]],
    diffuser: { high: 0.16, wide: 0.78, end: -2.22, fins: [0.35] },
    wall: [[-1.72, 0.055], [-2.14, 0.08], [-2.2, 0.178], [-1.95, 0.178]],
  });
  return assemble(m.mirrored(), detail, 'dark');
}
