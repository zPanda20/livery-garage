import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The BMW M6 GT3 of the late 2010s, after Luke's pictures, measured on them: a big, long coupe with a blunt nose, two wide flat
 * kidneys over one mouth from corner to corner, two black openings in a long bonnet, slats over the front wheels with an open
 * gap behind them, a low cabin that runs out into a real boot with a lip, wide tail lamps like an L, and a wing on two V's.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.975], [0.95, 0.97], [0.6, 0.94], [0, 0.93], [-0.6, 0.94], [-0.95, 0.97], [-1.36, 0.985], [-1.78, 0.955]],
    belt: [[1.76, 0.955], [1.36, 0.985], [0.95, 0.975], [0.6, 0.945], [0, 0.935], [-0.6, 0.945], [-0.95, 0.975], [-1.36, 0.995], [-1.78, 0.97]],
    beltY: [[1.76, 0.42], [0.9, 0.46], [0.3, 0.38], [-0.5, 0.38], [-0.9, 0.5], [-1.78, 0.52]],
    edge: [[1.76, 0.9], [1.36, 0.94], [0.95, 0.925], [0.6, 0.89], [0, 0.865], [-0.5, 0.87], [-0.95, 0.925], [-1.36, 0.945], [-1.78, 0.9]],
    edgeY: [[1.76, 0.66], [1.36, 0.74], [1.0, 0.755], [0.5, 0.775], [0, 0.79], [-0.5, 0.805], [-0.9, 0.825], [-1.36, 0.83], [-1.78, 0.81]],
    crestX: [[1.76, 0.78], [1.36, 0.81], [0.9, 0.82], [0.2, 0.805], [-0.5, 0.8], [-0.9, 0.815], [-1.36, 0.81], [-1.78, 0.76]],
    crestY: [[1.76, 0.71], [1.36, 0.795], [1.0, 0.81], [0.5, 0.83], [0, 0.845], [-0.5, 0.86], [-0.9, 0.885], [-1.36, 0.9], [-1.78, 0.885]],
    innerX: [[1.76, 0.52], [1.36, 0.6], [0.9, 0.66], [0.4, 0.7], [-0.5, 0.71], [-0.9, 0.7], [-1.4, 0.65], [-1.78, 0.6]],
    innerY: [[1.76, 0.72], [1.36, 0.8], [0.9, 0.845], [0.4, 0.87], [-0.5, 0.885], [-0.9, 0.905], [-1.4, 0.935], [-1.78, 0.945]],
    middle: [[1.76, 0.74], [1.36, 0.815], [0.9, 0.865], [0.4, 0.885], [-1.0, 0.91], [-1.5, 0.95], [-1.78, 0.96]],
  },
  at: [1.76, 0.95, 0.8, 0.6, 0.2, -0.3, -0.65, -0.88, -1.78],
  keep: [1.76, 0.8, 0.6, -0.3, -0.65, -1.78],
  nose: [
    [[0, 0.11, 2.24], [0, 0.3, 2.285], [0, 0.45, 2.28], [0, 0.615, 2.34], [0, 0.665, 2.25]],
    [[0.25, 0.11, 2.235], [0.25, 0.3, 2.275], [0.25, 0.45, 2.265], [0.25, 0.613, 2.32], [0.25, 0.66, 2.225]],
    [[0.48, 0.11, 2.21], [0.48, 0.3, 2.245], [0.48, 0.45, 2.225], [0.47, 0.6, 2.255], [0.45, 0.655, 2.15]],
    [[0.68, 0.11, 2.15], [0.68, 0.3, 2.18], [0.68, 0.44, 2.175], [0.66, 0.6, 2.13], [0.62, 0.66, 2.03]],
    [[0.83, 0.11, 2.04], [0.84, 0.3, 2.06], [0.835, 0.44, 2.05], [0.81, 0.605, 2.0], [0.75, 0.67, 1.9]],
    [[0.92, 0.11, 1.9], [0.93, 0.3, 1.905], [0.93, 0.43, 1.9], [0.9, 0.61, 1.87], [0.84, 0.68, 1.82]],
  ],
  tail: [
    [[0, 0.2, -2.2], [0, 0.45, -2.285], [0, 0.7, -2.3], [0, 0.925, -2.295], [0, 0.985, -2.275]],
    [[0.3, 0.2, -2.19], [0.3, 0.45, -2.275], [0.3, 0.7, -2.29], [0.3, 0.92, -2.28], [0.3, 0.98, -2.26]],
    [[0.55, 0.2, -2.15], [0.555, 0.45, -2.23], [0.555, 0.7, -2.24], [0.545, 0.905, -2.225], [0.53, 0.965, -2.2]],
    [[0.77, 0.19, -2.06], [0.785, 0.44, -2.13], [0.78, 0.68, -2.13], [0.765, 0.87, -2.11], [0.73, 0.925, -2.08]],
    [[0.9, 0.18, -1.93], [0.925, 0.42, -1.98], [0.92, 0.64, -1.97], [0.9, 0.81, -1.95], [0.86, 0.865, -1.92]],
  ],
  foot: [[0, 1.05], [0.28, 1.02], [0.48, 0.93], [0.61, 0.81], [0.68, 0.68]],
  roof: [
    [0.22, [0.71, 0.92], [0.48, 1.165], 1.205],
    [-0.1, [0.72, 0.925], [0.5, 1.2], 1.24],
    [-0.5, [0.725, 0.93], [0.5, 1.2], 1.24],
    [-0.9, [0.715, 0.94], [0.48, 1.16], 1.195],
    [-1.25, [0.69, 0.95], [0.455, 1.085], 1.115],
    [-1.55, [0.65, 0.955], [0.43, 1.01], 1.03],
    [-1.78, [0.6, 0.95], [0.41, 0.96], 0.97],
  ],
  hidden: [0.6, -1.5],
};

/** The wing's supports, [z, y]: two arms that part from one foot on the boot like a V. */
const VEE: Pt[][] = [
  [[-2.05, 0.965], [-2.1, 0.965], [-1.99, 1.1], [-1.95, 1.1]],
  [[-2.07, 0.965], [-2.12, 0.965], [-2.33, 1.185], [-2.28, 1.17]],
];

export function bmwM6(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.84 && p[0] < 0.78;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and behind it the short one whose rear edge leans forward at its foot, as on every BMW.
  b.glass({ ...side, shape: [[0.6, 0.9], [0.25, 1.12], [-0.1, 1.17], [-0.45, 1.17], [-0.45, 0.915]], zone: cabin });
  b.glass({ ...side, shape: [[-0.49, 0.915], [-0.49, 1.17], [-0.8, 1.145], [-1.1, 1.065], [-1.22, 0.995], [-1.15, 0.94]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.0], [0.39, -1.03], [0.41, -1.3], [0.37, -1.7], [0, -1.74]], zone: (p) => p[1] > 0.97 && p[0] < 0.6 });

  // The kidneys: two wide, flat openings side by side, with upright bars. They lean forward: their top edge leads the nose.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.02, 0.475], [0.22, 0.462], [0.31, 0.475], [0.365, 0.52], [0.378, 0.58], [0.355, 0.606], [0.02, 0.612]] });
  if (near) for (const x of [0.06, 0.11, 0.16, 0.21, 0.26, 0.31]) inside(b, front, 'Trim', [[[x, 0.47], [x + 0.012, 0.47], [x + 0.012, 0.605], [x, 0.605]]], 0.04);
  // One mouth from corner to corner, and an opening in each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.12], [0.46, 0.12], [0.6, 0.3], [0.5, 0.41], [0, 0.415]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.66, 0.16], [0.9, 0.17], [0.915, 0.42], [0.74, 0.45], [0.64, 0.38]] });

  // The lamps: swept up towards the outside, with two big rings of light.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 && p[1] > 0.45 };
  m.sticker({ ...lamp, mat: 'Dark', depth: 0.004, shape: [[0.41, 0.52], [0.6, 0.487], [0.78, 0.51], [0.885, 0.585], [0.9, 0.685], [0.74, 0.695], [0.42, 0.635]] });
  for (const [x, y] of [[0.53, 0.575], [0.668, 0.6]]) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.003, shape: disc(x, y, 0.06, near ? 10 : 6) });
    if (near) m.sticker({ ...lamp, on: ['Headlight'], mat: 'Rim', depth: 0.003, shape: disc(x, y, 0.044, 10) });
  }

  // Two black openings in the bonnet.
  const bonnet = (p: P) => p[2] > 0.6 && p[1] > 0.5 && p[0] < 0.79;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.06, shape: [[0.2, 1.57], [0.4, 1.6], [0.56, 1.5], [0.65, 1.25], [0.64, 1.06], [0.46, 0.98], [0.17, 1.1]], zone: bonnet });

  // Behind the front wheel the arch stands open.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.99, 0.11], [0.99, 0.62], [0.86, 0.66], [0.8, 0.45], [0.8, 0.11]], zone: (p) => p[0] > 0.78 });

  // The tail lamps: wide, like an L that lies down.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: [[0.32, 0.765], [0.6, 0.738], [0.885, 0.74], [0.948, 0.785], [0.938, 0.875], [0.83, 0.907], [0.58, 0.897], [0.32, 0.845]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0.335, 0.774], [0.6, 0.748], [0.88, 0.75], [0.936, 0.79], [0.926, 0.869], [0.825, 0.897], [0.582, 0.887], [0.335, 0.836]] });
  if (near) m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: stroke([0.36, 0.797], [0.9, 0.8], 0.007) });
  if (near) m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: stroke([0.585, 0.752], [0.578, 0.885], 0.006) });
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.2], [0.62, 0.2], [0.66, 0.36], [0.55, 0.41], [0, 0.41]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.76, 0.25], [0.86, 0.25], [0.87, 0.5], [0.78, 0.5]] });
  if (near) {
    // Slats over the front wheel, the pipe behind it, and the doors.
    const slats = { axis: 1 as const, zone: (p: P) => p[1] > 0.6 };
    m.sticker({ ...slats, mat: 'Dark', depth: 0.003, shape: [[0.72, 1.62], [0.87, 1.5], [0.9, 1.12], [0.74, 1.2]] });
    for (const [z, x] of [[1.5, 0.81], [1.41, 0.835], [1.32, 0.86], [1.23, 0.875]]) m.sticker({ ...slats, on: ['Dark'], mat: 'Paint', depth: 0.004, shape: [[0.72, z + 0.03], [x, z - 0.05], [x, z - 0.068], [0.72, z + 0.012]] });
    m.sticker({ ...side, mat: 'Steel', depth: 0.008, shape: disc(0.55, 0.17, 0.045, 10, 1.35), zone: flank });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.55, 0.17, 0.034, 10, 1.35), zone: flank });
    // The lid's lip, its shut line and the rain light.
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0, 0.74], [0.3, 0.745], 0.008) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0.3, 0.745], [0.31, 0.785], 0.008) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.66], [0.13, 0.66], [0.13, 0.68], [0, 0.68]] });
    b.lines([[[0.76, 0.25], [0.7, 0.8]], [[0.76, 0.25], [-0.5, 0.25]], [[-0.5, 0.25], [-0.58, 0.83]]]);
  }

  b.mirror([0.9, 0.93, 0.48], [0.72, 0.88, 0.56]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.345], [0.75, 2.27], [0.93, 2.1], [0.99, 1.8]],
    sill: [[0.94, 0.17], [-0.93, 0.17]],
    dives: [
      [[0.74, 0.3, 2.1], [0.87, 0.33, 2.0], [0.997, 0.47, 1.78], [0.9, 0.37, 1.8]],
      [[0.8, 0.18, 2.06], [0.92, 0.19, 1.96], [0.997, 0.3, 1.78], [0.9, 0.22, 1.8]],
    ],
    diffuser: { edge: [[0, 0.17, -2.28], [0.35, 0.17, -2.27], [0.55, 0.165, -2.24], [0.68, 0.13, -2.2], [0.72, 0.075, -2.18]], fins: [0.14, 0.32, 0.5] },
    wing: { lift: 0.05, mat: 'Paint', half: 0.93, support: { x: 0.36, shapes: VEE } },
    plate: { shape: [[-1.96, 1.24], [-2.42, 1.24], [-2.41, 1.09], [-2.34, 1.06], [-1.97, 1.04]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
