import type { Detail, Node, P, Pt } from '../mesh';
import { inside, joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The BMW Z4 GT3 of 2010 to 2014, after Luke's pictures: two wide kidneys that lean forward over a deep trapeze of a mouth, long
 * lamps like eyes with two rings, a long bonnet with a black vent on each side, round wheel arches that stand far out, a short
 * round cabin far back, and a high tail over one wide black opening. The real car is shorter: only the part between the axles
 * is stretched to the class's size.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.985], [0.95, 0.965], [0.74, 0.9], [0.3, 0.89], [-0.6, 0.895], [-0.95, 0.975], [-1.36, 0.99], [-1.78, 0.97]],
    belt: [[1.76, 0.955], [1.36, 0.993], [0.95, 0.97], [0.74, 0.89], [0.3, 0.875], [-0.3, 0.872], [-0.68, 0.895], [-0.95, 0.98], [-1.36, 0.995], [-1.78, 0.975]],
    beltY: [[1.76, 0.42], [0.9, 0.52], [0.0, 0.55], [-0.8, 0.6], [-1.78, 0.52]],
    edge: [[1.76, 0.9], [1.36, 0.95], [0.95, 0.915], [0.7, 0.865], [0.0, 0.845], [-0.5, 0.85], [-0.75, 0.875], [-0.95, 0.93], [-1.36, 0.955], [-1.78, 0.925]],
    edgeY: [[1.76, 0.6], [1.6, 0.67], [1.36, 0.725], [1.0, 0.735], [0.6, 0.715], [0.0, 0.725], [-0.5, 0.74], [-0.9, 0.765], [-1.36, 0.775], [-1.78, 0.7]],
    crestX: [[1.76, 0.78], [1.36, 0.8], [0.9, 0.79], [0.3, 0.8], [-0.5, 0.795], [-0.9, 0.82], [-1.36, 0.83], [-1.78, 0.78]],
    crestY: [[1.76, 0.645], [1.6, 0.735], [1.36, 0.79], [1.0, 0.8], [0.6, 0.783], [0.2, 0.778], [-0.5, 0.79], [-0.9, 0.808], [-1.36, 0.822], [-1.6, 0.798], [-1.78, 0.755]],
    innerX: [[1.76, 0.5], [1.36, 0.56], [0.9, 0.64], [0.35, 0.735], [-0.5, 0.745], [-0.9, 0.72], [-1.4, 0.63], [-1.78, 0.52]],
    innerY: [[1.76, 0.662], [1.6, 0.718], [1.36, 0.765], [0.9, 0.803], [0.35, 0.805], [-0.5, 0.82], [-0.9, 0.842], [-1.4, 0.852], [-1.78, 0.82]],
    middle: [[1.76, 0.722], [1.6, 0.757], [1.36, 0.795], [0.9, 0.85], [0.6, 0.875], [-1.0, 0.875], [-1.5, 0.89], [-1.78, 0.865]],
  },
  at: [1.76, 0.95, 0.8, 0.5, 0.05, -0.35, -0.7, -0.88, -1.78],
  keep: [1.76, 0.75, 0.3, -0.1, -0.7, -1.78],
  // Pointed, and upright up to the kidneys, which sweep back on both sides of a ridge. The bonnet falls to a low tip: a high one
  // looks like an upturned snout.
  nose: [
    [[0, 0.11, 2.25], [0, 0.23, 2.272], [0, 0.4, 2.275], [0, 0.55, 2.24], [0, 0.6, 2.155]],
    [[0.24, 0.11, 2.185], [0.24, 0.23, 2.2], [0.24, 0.4, 2.2], [0.24, 0.542, 2.165], [0.23, 0.594, 2.08]],
    [[0.45, 0.11, 2.1], [0.46, 0.23, 2.11], [0.45, 0.4, 2.105], [0.44, 0.527, 2.07], [0.42, 0.585, 1.985]],
    [[0.67, 0.11, 2.0], [0.68, 0.23, 2.01], [0.67, 0.4, 2.0], [0.65, 0.522, 1.955], [0.6, 0.588, 1.865]],
    [[0.83, 0.11, 1.91], [0.84, 0.23, 1.915], [0.835, 0.41, 1.9], [0.81, 0.527, 1.863], [0.765, 0.595, 1.81]],
    [[0.915, 0.11, 1.83], [0.92, 0.22, 1.835], [0.915, 0.42, 1.82], [0.895, 0.525, 1.805], [0.85, 0.597, 1.79]],
  ],
  // The lid runs out in a lip that is highest in the middle, and the whole tail leans in below it.
  tail: [
    [[0, 0.24, -2.16], [0, 0.42, -2.265], [0, 0.58, -2.285], [0, 0.72, -2.255], [0, 0.822, -2.29]],
    [[0.33, 0.24, -2.15], [0.33, 0.42, -2.25], [0.33, 0.58, -2.265], [0.33, 0.71, -2.23], [0.33, 0.805, -2.25]],
    [[0.56, 0.23, -2.1], [0.56, 0.42, -2.185], [0.56, 0.58, -2.18], [0.55, 0.7, -2.12], [0.53, 0.762, -2.11]],
    [[0.76, 0.21, -2.0], [0.77, 0.42, -2.06], [0.765, 0.57, -2.04], [0.745, 0.68, -1.97], [0.71, 0.74, -1.93]],
    [[0.9, 0.17, -1.88], [0.91, 0.42, -1.92], [0.9, 0.57, -1.9], [0.875, 0.67, -1.865], [0.82, 0.73, -1.845]],
  ],
  foot: [[0, 0.72], [0.26, 0.705], [0.49, 0.64], [0.65, 0.53], [0.735, 0.36]],
  roof: [
    [-0.18, [0.695, 0.97], [0.575, 1.11], 1.175],
    [-0.34, [0.705, 0.98], [0.58, 1.14], 1.208],
    [-0.6, [0.7, 0.985], [0.575, 1.15], 1.217],
    [-0.9, [0.675, 0.975], [0.555, 1.115], 1.182],
    [-1.18, [0.635, 0.945], [0.53, 1.03], 1.09],
    [-1.45, [0.58, 0.9], [0.49, 0.93], 0.98],
    [-1.7, [0.52, 0.845], [0.45, 0.86], 0.885],
  ],
  hidden: [0.2, -1.2],
};

/** The wing's thin struts, from the lid to the blade: [z, y]. */
const STRUT: Pt[][] = [
  [[-1.84, 0.8], [-1.88, 0.79], [-2.07, 1.1], [-2.02, 1.11]],
  [[-2.1, 0.78], [-2.14, 0.77], [-2.3, 1.13], [-2.25, 1.13]],
  [[-1.87, 0.8], [-1.9, 0.79], [-2.25, 1.09], [-2.24, 1.13]],
];

export function bmwZ4(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.77;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // One bow of windows: the door's, and the small one behind it that ends in a point.
  b.glass({ ...side, shape: [[0.3, 0.828], [0.0, 1.0], [-0.2, 1.075], [-0.42, 1.105], [-0.66, 1.105], [-0.78, 1.085], [-0.86, 0.855], [-0.3, 0.832]], zone: cabin });
  b.glass({ ...side, shape: [[-0.89, 0.865], [-0.815, 1.075], [-0.98, 1.03], [-1.15, 0.965], [-1.24, 0.905], [-1.18, 0.882]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.44, -1.0], [0.47, -1.08], [0.43, -1.42], [0.37, -1.52], [0, -1.55]], zone: (p) => p[1] > 0.88 && p[0] < 0.57 });

  // The kidneys: wide, with round corners, in a bright frame, with upright bars that stand proud.
  const kidney: Pt[] = near ? [[0.037, 0.406], [0.03, 0.457], [0.034, 0.52], [0.085, 0.54], [0.3, 0.531], [0.375, 0.515], [0.4, 0.485], [0.392, 0.44], [0.348, 0.409], [0.095, 0.388]] : [[0.036, 0.42], [0.036, 0.526], [0.3, 0.53], [0.392, 0.48], [0.34, 0.424]];
  if (near) m.sticker({ ...front, mat: 'Steel', depth: 0.006, shape: kidney.map(([x, y]): Pt => [0.212 + (x - 0.212) * 1.07, 0.464 + (y - 0.464) * 1.12]) });
  m.sticker({ ...front, on: near ? ['Steel'] : ['Paint'], mat: 'Dark', depth: 0.003, shape: kidney });
  if (near) for (let k = 0; k < 6; k++) {
    const x = 0.085 + k * 0.05;
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.008, shape: [[x, 0.41 + k * 0.004], [x + 0.012, 0.41 + k * 0.004], [x + 0.012, 0.522], [x, 0.522]] });
  }

  // The mouth: a trapeze that widens to the ground, with a strut in each end, and a mesh box in each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.025, shape: [[0, 0.112], [0.52, 0.112], [0.405, 0.32], [0.355, 0.34], [0, 0.35]] });
  if (near) {
    inside(b, front, 'Trim', [[[0.4, 0.114], [0.425, 0.114], [0.325, 0.334], [0.3, 0.334]], [[0, 0.225], [0.36, 0.225], [0.355, 0.238], [0, 0.238]]], 0.008);
  }
  b.cut({ ...front, zone: (p) => p[2] > 1.7, mat: 'Dark', depth: 0.03, shape: [[0.53, 0.33], [0.565, 0.21], [0.83, 0.205], [0.852, 0.225], [0.845, 0.32], [0.82, 0.335]] });
  if (near) for (const y of [0.24, 0.272, 0.304]) m.sticker({ ...front, zone: (p) => p[2] > 1.6, on: ['Dark'], mat: 'Trim', depth: 0.01, shape: [[0.565, y], [0.84, y], [0.84, y + 0.01], [0.56, y + 0.01]] });

  // The lamps: long eyes that run back over the wings, with two bright rings under a brow.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.5 && p[1] > 0.4 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: near ? [[0.478, 0.478], [0.497, 0.52], [0.58, 0.562], [0.7, 0.59], [0.86, 0.622], [0.89, 0.604], [0.85, 0.53], [0.775, 0.482], [0.65, 0.463]] : [[0.478, 0.478], [0.58, 0.562], [0.86, 0.622], [0.89, 0.6], [0.775, 0.475]] });
  if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.002, shape: [[0.496, 0.488], [0.512, 0.515], [0.59, 0.551], [0.7, 0.577], [0.85, 0.607], [0.835, 0.54], [0.77, 0.495], [0.65, 0.476]] });
  for (const [x, y, r] of [[0.605, 0.515, 0.036], [0.725, 0.538, 0.038]]) {
    m.sticker({ ...lamp, on: ['Dark', 'Steel'], mat: 'Headlight', depth: 0.004, shape: disc(x, y, r, near ? 10 : 4) });
    if (near) m.sticker({ ...lamp, on: ['Headlight'], mat: 'Dark', depth: 0.003, shape: disc(x, y, r * 0.5, 8) });
  }

  // The bonnet: a black vent on each side that runs to a point in front, and the shut line across the nose.
  const bonnet = (p: P) => p[2] > 0.6 && p[1] > 0.5 && p[0] < 0.8;
  b.cut({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.36, 1.42], [0.4, 0.98], [0.62, 0.86], [0.61, 1.02]], zone: bonnet });
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.16, 1.7], [0.2, 1.71], [0.225, 1.64], [0.18, 1.62]], zone: bonnet });
    for (const [p, q] of [[[0, 1.98], [0.42, 1.93]], [[0.42, 1.93], [0.52, 1.6]], [[0.52, 1.6], [0.7, 0.72]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // Behind the front wheel the arch stands open: a black wedge, and over it the crease that starts BMW's side vent.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.99, 0.11], [0.99, 0.62], [0.89, 0.62], [0.835, 0.45], [0.815, 0.11]], zone: (p) => p[0] > 0.78 });
  // Ahead of the rear wheel: a black scoop low in the flank, whose lower lip runs forward as a blade.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.6, 0.15], [-0.78, 0.4], [-0.95, 0.42], [-0.95, 0.15]], zone: flank });
  if (near) {
    m.hexa('Paint', [[0.86, 0.255, -0.68], [0.945, 0.255, -0.68], [0.945, 0.275, -0.68], [0.86, 0.275, -0.68], [0.86, 0.29, -0.96], [0.985, 0.29, -0.96], [0.985, 0.31, -0.96], [0.86, 0.31, -0.96]]);
    b.lines([[[0.66, 0.2], [0.55, 0.78]], [[-0.6, 0.24], [-0.87, 0.55]], [[-0.87, 0.55], [-0.84, 0.82]], [[0.66, 0.2], [-0.6, 0.24]]]);
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[0.72, 0.63], [0.45, 0.61], [0.45, 0.622], [0.7, 0.655]], zone: flank });
    m.sticker({ ...side, mat: 'Trim', depth: 0.004, shape: [[-0.58, 0.67], [-0.61, 0.69], [-0.7, 0.692], [-0.73, 0.672], [-0.7, 0.652], [-0.61, 0.65]], zone: flank });
  }

  // The tail lamps: L-shaped, wide at the bottom, round the corners of the lid.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: near ? [[0.43, 0.567], [0.79, 0.542], [0.828, 0.57], [0.8, 0.67], [0.7, 0.71], [0.6, 0.7], [0.505, 0.64]] : [[0.43, 0.567], [0.82, 0.545], [0.8, 0.67], [0.7, 0.71], [0.505, 0.64]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: [[0.462, 0.59], [0.785, 0.572], [0.812, 0.585], [0.792, 0.663], [0.7, 0.702], [0.607, 0.692], [0.518, 0.637]] });
  if (near) {
    m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.457, 0.571], [0.785, 0.548], [0.8, 0.56], [0.785, 0.567], [0.462, 0.585]] });
    m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: [[0.535, 0.625], [0.78, 0.61], [0.78, 0.617], [0.54, 0.632]] });
    // The lid's lower edge, and the slot with the rain light.
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0, 0.58], [0.435, 0.568], 0.008) });
  }
  b.cut({ ...back, mat: 'Dark', depth: 0.02, shape: [[0, 0.478], [0.145, 0.478], [0.165, 0.495], [0.15, 0.52], [0, 0.522]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.005, shape: [[0, 0.486], [0.14, 0.486], [0.14, 0.508], [0, 0.51]] });
  // One black opening from corner to corner, high at its ends and low in the middle, with a round pipe on each side.
  joined(b, { ...back, mat: 'Dark', depth: near ? 0.07 : 0.05 }, [
    [[0, 0.1], [0.24, 0.1], [0.24, 0.345], [0, 0.335]],
    [[0.24, 0.1], [0.42, 0.1], [0.42, 0.405], [0.36, 0.4], [0.24, 0.345]],
    [[0.42, 0.1], [0.79, 0.1], [0.81, 0.35], [0.77, 0.39], [0.42, 0.405]],
  ], 0, [0.24, 0.42]);
  if (near) {
    m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.075, shape: disc(0.38, 0.325, 0.062, 10) });
    m.sticker({ ...back, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.38, 0.325, 0.05, 10) });
  }

  // The flat box of the diffuser, standing out under the opening.
  m.hexa('Trim', [[0, 0.16, -2.1], [0.46, 0.16, -2.1], [0.46, 0.16, -2.28], [0, 0.16, -2.3], [0, 0.245, -2.1], [0.46, 0.245, -2.1], [0.46, 0.245, -2.28], [0, 0.245, -2.3]]);

  b.mirror([0.905, 0.9, 0.02], [0.755, 0.82, 0.16]);
  b.wiper();
  // The second, smaller blade between the struts.
  if (near) m.plate('Paint', [[0, 1.0, -2.02], [0.43, 1.0, -2.02], [0.43, 1.05, -2.16], [0, 1.05, -2.16]], [0, 0.012, 0]);
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.31], [0.72, 2.19], [0.9, 2.01], [0.99, 1.8]],
    sill: [[0.94, 0.12], [-0.93, 0.12]],
    dives: [
      [[0.83, 0.35, 1.93], [0.9, 0.345, 1.85], [0.995, 0.42, 1.72], [0.92, 0.415, 1.74]],
      [[0.83, 0.195, 1.95], [0.91, 0.195, 1.86], [0.998, 0.29, 1.72], [0.92, 0.285, 1.74]],
    ],
    diffuser: { edge: [[0, 0.205, -2.3], [0.3, 0.205, -2.29], [0.52, 0.2, -2.25], [0.56, 0.15, -2.235], [0.57, 0.08, -2.23]], fins: [0.2, 0.42] },
    wing: { lift: 0.03, forward: 0.0, mat: 'Paint', half: 0.92, support: { x: 0.43, shapes: STRUT } },
    plate: { shape: [[-1.93, 1.09], [-1.93, 1.2], [-2.4, 1.235], [-2.42, 1.19], [-2.36, 1.06], [-2.24, 1.0], [-2.08, 1.02]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
