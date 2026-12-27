import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { pipe } from '../class1/drawing';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, FLOOR, underside } from './chassis';

/**
 * The Porsche 911 RSR of 2017 and 2018, with its engine ahead of the rear axle, after Luke's pictures: big oval lamps that lean
 * back, a plain black bumper over one low mouth, two dark blades in the bonnet, an oval of mesh in the haunch, long thin tail
 * lamps, a black slot under the tail's lip, and a bumper that ends high over a very deep diffuser.
 */
const SPEC: GtSpec = {
  // The paint ends high behind the rear wheel.
  chassis: { ...CHASSIS, under: [[2, FLOOR], [-1.7, FLOOR], [-1.74, 0.2], [-1.9, 0.36]] },
  lines: {
    sill: [[1.82, 0.95], [1.34, 0.975], [0.96, 0.97], [0.7, 0.9], [-0.5, 0.905], [-0.86, 0.97], [-1.34, 0.985], [-1.82, 0.96]],
    belt: [[1.82, 0.965], [1.34, 0.99], [0.96, 0.975], [0.65, 0.882], [0.0, 0.868], [-0.42, 0.888], [-0.86, 0.982], [-1.34, 0.994], [-1.82, 0.97]],
    beltY: [[1.82, 0.42], [0.9, 0.5], [0.0, 0.54], [-0.8, 0.6], [-1.82, 0.58]],
    edge: [[1.82, 0.905], [1.34, 0.945], [0.96, 0.92], [0.65, 0.845], [0.0, 0.832], [-0.45, 0.85], [-0.86, 0.93], [-1.34, 0.95], [-1.82, 0.91]],
    edgeY: [[1.82, 0.66], [1.6, 0.722], [1.34, 0.754], [1, 0.746], [0.6, 0.7], [0.3, 0.685], [0, 0.69], [-0.5, 0.725], [-0.9, 0.8], [-1.34, 0.834], [-1.6, 0.816], [-1.82, 0.78]],
    crestX: [[1.82, 0.73], [1.34, 0.77], [0.9, 0.785], [0.4, 0.8], [-0.5, 0.8], [-1.0, 0.81], [-1.34, 0.8], [-1.82, 0.76]],
    crestY: [[1.82, 0.742], [1.6, 0.796], [1.34, 0.822], [1, 0.806], [0.6, 0.748], [0.3, 0.726], [0, 0.73], [-0.5, 0.762], [-0.9, 0.84], [-1.34, 0.884], [-1.6, 0.872], [-1.82, 0.834]],
    innerX: [[1.82, 0.46], [1.34, 0.54], [0.9, 0.665], [0.5, 0.755], [-0.4, 0.768], [-0.9, 0.7], [-1.4, 0.59], [-1.82, 0.5]],
    innerY: [[1.82, 0.626], [1.6, 0.68], [1.34, 0.722], [0.9, 0.76], [0.5, 0.74], [-0.4, 0.75], [-0.9, 0.84], [-1.4, 0.884], [-1.82, 0.862]],
    middle: [[1.82, 0.65], [1.6, 0.706], [1.34, 0.754], [0.9, 0.82], [0.5, 0.83], [-1, 0.84], [-1.5, 0.882], [-1.82, 0.866]],
  },
  at: [1.82, 0.94, 0.86, 0.7, 0.45, -0.05, -0.5, -0.7, -0.86, -1.74, -1.82],
  keep: [1.82, 0.7, 0.3, -0.15, -0.6, -1.82],
  // The fourth point of each column is the edge between the bumper and the bonnet, which runs up to the lamps.
  nose: [
    [[0, 0.1, 2.28], [0, 0.18, 2.325], [0, 0.36, 2.32], [0, 0.465, 2.255], [0, 0.55, 2.08]],
    [[0.2, 0.1, 2.275], [0.2, 0.18, 2.32], [0.2, 0.36, 2.312], [0.2, 0.468, 2.245], [0.19, 0.555, 2.07]],
    [[0.41, 0.1, 2.25], [0.41, 0.18, 2.292], [0.41, 0.365, 2.28], [0.41, 0.478, 2.21], [0.38, 0.57, 2.04]],
    [[0.61, 0.1, 2.185], [0.62, 0.18, 2.225], [0.62, 0.37, 2.21], [0.61, 0.512, 2.145], [0.55, 0.61, 2.005]],
    [[0.79, 0.1, 2.085], [0.8, 0.19, 2.115], [0.8, 0.375, 2.1], [0.78, 0.532, 2.055], [0.725, 0.688, 1.93]],
    [[0.905, 0.1, 1.95], [0.92, 0.2, 1.965], [0.92, 0.39, 1.955], [0.892, 0.54, 1.93], [0.82, 0.69, 1.86]],
  ],
  // The back is one smooth bow, hollow under the lip, and ends high above the ground.
  tail: [
    [[0, 0.385, -2.1], [0, 0.48, -2.18], [0, 0.6, -2.19], [0, 0.72, -2.14], [0, 0.835, -2.03]],
    [[0.32, 0.385, -2.09], [0.32, 0.48, -2.172], [0.32, 0.6, -2.18], [0.32, 0.72, -2.13], [0.31, 0.832, -2.02]],
    [[0.6, 0.375, -2.06], [0.61, 0.47, -2.135], [0.61, 0.6, -2.14], [0.6, 0.72, -2.09], [0.56, 0.822, -1.985]],
    [[0.8, 0.38, -2.0], [0.82, 0.45, -2.06], [0.82, 0.6, -2.06], [0.79, 0.715, -2.02], [0.73, 0.81, -1.94]],
    [[0.92, 0.37, -1.92], [0.945, 0.47, -1.945], [0.935, 0.6, -1.945], [0.89, 0.71, -1.92], [0.82, 0.802, -1.885]],
  ],
  foot: [[0, 0.99], [0.27, 0.97], [0.5, 0.89], [0.67, 0.76], [0.76, 0.58]],
  roof: [
    [0.27, [0.72, 0.935], [0.585, 1.095], 1.14],
    [0.05, [0.728, 0.955], [0.595, 1.132], 1.173],
    [-0.28, [0.715, 0.965], [0.585, 1.137], 1.179],
    [-0.65, [0.665, 0.965], [0.545, 1.103], 1.148],
    [-1.0, [0.595, 0.955], [0.485, 1.043], 1.09],
    [-1.35, [0.52, 0.935], [0.42, 0.973], 1.01],
    [-1.74, [0.43, 0.876], [0.35, 0.882], 0.902],
  ],
  hidden: [0.45, -1.2],
};

export function porsche911RSR(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.725 && p[0] < 0.79;
  const flank = (p: P) => p[0] > 0.8;

  // The bumper is a colour of its own: the first three rows of the nose, round to the wheel.
  const edge = SPEC.nose.map((c) => c[3]);
  const over = ([x, y]: P) => {
    const i = edge.findIndex((e) => e[0] >= x - 1e-6);
    if (i < 0) return y > 0.6;
    const [a, b] = [edge[Math.max(0, i - 1)], edge[i]];
    return y > a[1] + ((b[1] - a[1]) * (x - a[0])) / Math.max(1e-6, b[0] - a[0]) + 0.01;
  };
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every((p) => p[2] > 1.7 && !over(p))) t.mat = 'Paint2';

  b.windscreen();
  b.glass({ ...side, shape: [[0.54, 0.75], [0.24, 1.045], [0.04, 1.1], [-0.29, 1.103], [-0.39, 0.768], [0.0, 0.75]], zone: cabin });
  b.glass({ ...side, shape: [[-0.415, 0.772], [-0.315, 1.102], [-0.62, 1.064], [-0.92, 0.98], [-1.06, 0.915], [-0.73, 0.823]], zone: cabin });
  // No rear window: a black panel with slots that let the engine's heat out.
  b.cut({ axis: 1, mat: 'Trim', depth: 0.008, shape: [[0, -0.7], [0.41, -0.74], [0.43, -0.84], [0.35, -1.5], [0, -1.54]], zone: (p) => p[1] > 0.9 && p[0] < 0.5 });
  if (near) {
    for (const z of [-0.95, -1.08, -1.21, -1.34]) m.sticker({ axis: 1, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0.05, z], [0.33, z + 0.01], [0.32, z - 0.05], [0.05, z - 0.06]], zone: (p) => p[1] > 0.9 && p[0] < 0.5 });
    for (const z of [-0.56, -0.64, -0.72]) m.sticker({ ...side, on: ['Glass'], mat: 'Dark', depth: 0.004, shape: [[z, 0.94], [z - 0.045, 0.94], [z - 0.035, 1.02], [z + 0.01, 1.03]], zone: cabin });
  }

  // One low mouth under the plain bumper, with mesh, and an opening ahead of each wheel.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: [[0, 0.135], [0.52, 0.135], [0.6, 0.18], [0.57, 0.27], [0.5, 0.29], [0, 0.29]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.04, shape: [[0.7, 0.14], [0.88, 0.14], [0.9, 0.29], [0.86, 0.32], [0.74, 0.27]] });
  if (near) for (const y of [0.19, 0.24]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, y], [0.6, y], [0.6, y + 0.007], [0, y + 0.007]] });

  // Big oval lamps, with four points of light round the middle one.
  const [lx, ly, r] = [0.725, 0.582, 0.14];
  b.cut({ ...front, mat: 'Dark', depth: 0.008, shape: disc(lx, ly, r, near ? 16 : 8, 0.9) });
  m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.01 : 0.006, shape: disc(lx, ly, r - 0.013, near ? 16 : 8, 0.9) });
  if (near) {
    m.sticker({ ...front, on: ['Headlight'], mat: 'Steel', depth: 0.003, shape: disc(lx, ly, 0.052, 10, 0.9) });
    m.sticker({ ...front, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(lx, ly, 0.036, 8, 0.9) });
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.sticker({ ...front, on: ['Headlight'], mat: 'Steel', depth: 0.003, shape: disc(lx + i * 0.053, ly + j * 0.062, 0.015, 5) });
  }

  // The bonnet: a dark triangle at the badge, and two steps on either side that let the air out.
  const bonnet = (p: P) => p[2] > 0.95 && p[1] > 0.5 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.11, 1.74], [0.125, 1.74], [0.225, 1.52], [0.19, 1.5]], zone: bonnet });
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.265, 1.56], [0.28, 1.56], [0.385, 1.34], [0.35, 1.32]], zone: bonnet });
    m.inlay({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0, 1.97], [0.085, 1.85], [0, 1.83]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: disc(0.36, 2.09, 0.045, 8, 0.6), zone: (p) => p[1] > 0.45 });
    for (const [p, q] of [[[0, 1.99], [0.4, 1.95]], [[0.4, 1.95], [0.51, 1.6]], [[0.51, 1.6], [0.63, 1.06]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The haunch: an oval opening with mesh behind the door.
  b.cut({ ...side, mat: 'Dark', depth: 0.035, shape: [[-0.58, 0.7], [-0.6, 0.58], [-0.67, 0.495], [-0.75, 0.48], [-0.83, 0.56], [-0.87, 0.7], [-0.855, 0.79], [-0.78, 0.815], [-0.63, 0.785]], zone: flank });

  // The tail: long thin lamps, level with the ground (Luke), and a black slot between them under the lip.
  b.cut({ ...rear, mat: 'Dark', depth: 0.01, shape: [[0.395, 0.735], [0.47, 0.655], [0.935, 0.655], [0.94, 0.668], [0.868, 0.735]] });
  const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape });
  if (near) {
    red([[0.476, 0.665], [0.925, 0.665], [0.898, 0.692], [0.451, 0.692]]);
    red([[0.441, 0.702], [0.888, 0.702], [0.862, 0.726], [0.419, 0.726]]);
  } else red([[0.476, 0.665], [0.925, 0.665], [0.862, 0.726], [0.419, 0.726]]);
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.745], [0.38, 0.755], [0.46, 0.8], [0, 0.815]] });
  if (near) {
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.008, shape: disc(0.53, 0.785, 0.026, 8) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.455], [0.85, 0.44], 0.008) });
    for (const y of [0.56, 0.63, 0.7, 0.77]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.012, shape: [[-0.59, y], [-0.87, y], [-0.87, y + 0.01], [-0.59, y + 0.01]], zone: (p) => p[0] > 0.7 });
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.945, 0.18], [0.86, 0.18], [0.84, 0.5], [0.945, 0.58]], zone: flank });
    b.lines([[[0.6, 0.2], [0.54, 0.77]], [[-0.42, 0.2], [-0.45, 0.78]], [[0.6, 0.2], [-0.42, 0.2]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.2, 0.69], [-0.35, 0.695], [-0.35, 0.72], [-0.2, 0.715]], zone: flank });
    // A fin on each corner of the bumper.
    m.plate('Trim', [[0.86, 0.3, 2.06], [0.93, 0.31, 1.97], [0.985, 0.36, 1.8], [0.92, 0.36, 1.82]], [0, 0.011, 0]);
    m.plate('Trim', [[0.89, 0.2, 2.03], [0.95, 0.21, 1.95], [0.985, 0.25, 1.82], [0.92, 0.25, 1.84]], [0, 0.011, 0]);
    // Under the bumper: a pipe on each side, and tall black walls.
    pipe(b, 0.33, 0.325, -2.16, 0.045);
    for (const x of [0.12, 0.5]) m.plate('Trim', [[x, 0.1, -1.95], [x, 0.23, -2.24], [x, 0.36, -2.1], [x, 0.38, -1.95]], [0.014, 0, 0]);
  }
  // The lip over the slot.
  const lip: P[] = [[0, 0.878, -1.82], [0.56, 0.862, -1.79], [0.66, 0.895, -2.0], [0, 0.93, -2.09]];
  if (near) {
    m.plate('Paint', lip, [0, 0.014, 0]);
    m.face('Paint', [[0, 0.835, -2.022], [0.55, 0.822, -1.98], [0.66, 0.895, -1.998], [0, 0.93, -2.088]], { dir: [0, 0, -1] });
    m.tri('Paint', [0.55, 0.822, -1.98], [0.56, 0.862, -1.79], [0.66, 0.895, -1.998], { dir: [1, 0, 0] });
  } else m.face('Paint', lip, { dir: [0, 1, 0.3] });
  // The mirrors have the body's colour, and sit close to the door.
  const before = new Set(m.tris);
  b.mirror([0.885, 0.855, 0.47], [0.77, 0.75, 0.51]);
  for (const t of m.tris) if (!before.has(t) && t.mat === 'Paint2') t.mat = 'Paint';
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.48, 2.345], [0.74, 2.265], [0.91, 2.12], [0.988, 1.9]],
    wing: { lift: 0.135, support: { x: 0.42, shapes: [[[-1.8, 0.86], [-1.96, 0.85], [-2.03, 1.06], [-1.94, 1.06]], [[-1.94, 1.06], [-2.03, 1.06], [-2.05, 1.145], [-1.985, 1.155]], [[-1.985, 1.155], [-2.06, 1.185], [-2.24, 1.19], [-2.24, 1.14], [-2.05, 1.145]]] } },
    plate: [[-2.04, 1.06], [-2.05, 1.165], [-2.2, 1.195], [-2.42, 1.198], [-2.42, 1.05], [-2.2, 1.01]],
    sill: [[0.94, 0.13], [-0.93, 0.13]],
    wall: [[-1.72, 0.055], [-2.18, 0.06], [-2.24, 0.27], [-1.95, 0.32]],
    diffuser: { high: 0.23, wide: 0.78 },
  });
  const whole = m.mirrored();
  // The driver's round intake stands on the right of the bonnet only.
  if (near) whole.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: disc(-0.3, 1.2, 0.06, 10), zone: (p) => p[1] > 0.7 && p[2] > 1 });
  return assemble(whole, detail, 'dark');
}
