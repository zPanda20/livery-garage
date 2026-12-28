import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Porsche 911 GT3 R (997) of 2010, after Luke's pictures: the sister of the GTE class's 911 GT3 RSR (`../gte/porsche997.ts`),
 * from which it was made. What sets it apart: three separate openings in the bumper with painted bars between them, a plain bonnet
 * with three small ducts, smooth flanks without a scoop, one upright gill behind the front wheel, arches that stand out right at the
 * wheels, and a tall wing on brackets over an upright engine lid.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.8, 0.12]] },
  lines: {
    sill: [[1.77, 0.945], [1.36, 0.98], [0.97, 0.975], [0.84, 0.905], [0.7, 0.9], [-0.8, 0.9], [-0.93, 0.975], [-1.36, 0.985], [-1.8, 0.96]],
    belt: [[1.77, 0.95], [1.36, 0.99], [0.97, 0.975], [0.84, 0.885], [0.6, 0.875], [0.0, 0.872], [-0.55, 0.885], [-0.8, 0.905], [-0.93, 0.98], [-1.36, 0.993], [-1.8, 0.965]],
    beltY: [[1.77, 0.42], [0.9, 0.52], [0.0, 0.56], [-0.8, 0.58], [-1.8, 0.55]],
    edge: [[1.77, 0.895], [1.36, 0.945], [0.97, 0.92], [0.84, 0.862], [0.6, 0.84], [0.0, 0.828], [-0.55, 0.842], [-0.8, 0.868], [-0.93, 0.92], [-1.36, 0.95], [-1.8, 0.91]],
    edgeY: [[1.77, 0.655], [1.6, 0.712], [1.36, 0.737], [1, 0.732], [0.6, 0.705], [0.3, 0.7], [0, 0.702], [-0.5, 0.72], [-0.9, 0.748], [-1.36, 0.768], [-1.6, 0.75], [-1.8, 0.7]],
    crestX: [[1.77, 0.735], [1.6, 0.75], [1.36, 0.75], [0.9, 0.77], [0.4, 0.79], [-0.5, 0.79], [-1.0, 0.79], [-1.36, 0.775], [-1.8, 0.73]],
    crestY: [[1.77, 0.735], [1.6, 0.778], [1.36, 0.793], [1, 0.79], [0.6, 0.76], [0.3, 0.746], [0, 0.742], [-0.5, 0.76], [-0.9, 0.803], [-1.36, 0.828], [-1.6, 0.81], [-1.8, 0.775]],
    innerX: [[1.77, 0.43], [1.36, 0.51], [0.9, 0.655], [0.5, 0.745], [-0.4, 0.755], [-0.9, 0.7], [-1.4, 0.59], [-1.8, 0.47]],
    innerY: [[1.77, 0.65], [1.6, 0.702], [1.36, 0.748], [0.9, 0.788], [0.5, 0.765], [-0.4, 0.765], [-0.9, 0.83], [-1.4, 0.86], [-1.8, 0.815]],
    middle: [[1.77, 0.685], [1.6, 0.735], [1.36, 0.785], [0.9, 0.848], [0.5, 0.86], [-1, 0.86], [-1.5, 0.875], [-1.8, 0.85]],
  },
  at: [1.77, 0.95, 0.83, 0.5, 0.0, -0.55, -0.8, -0.93, -1.8],
  keep: [1.77, 0.8, 0.3, -0.15, -0.8, -1.8],
  nose: [
    [[0, 0.11, 2.29], [0, 0.16, 2.29], [0, 0.31, 2.255], [0, 0.5, 2.2], [0, 0.585, 2.07]],
    [[0.24, 0.11, 2.275], [0.24, 0.16, 2.275], [0.24, 0.31, 2.24], [0.24, 0.5, 2.185], [0.22, 0.585, 2.055]],
    [[0.44, 0.11, 2.225], [0.44, 0.16, 2.225], [0.44, 0.31, 2.2], [0.43, 0.5, 2.14], [0.4, 0.59, 2.02]],
    [[0.6, 0.11, 2.14], [0.6, 0.16, 2.14], [0.6, 0.33, 2.12], [0.59, 0.51, 2.075], [0.55, 0.63, 1.97]],
    [[0.75, 0.11, 2.02], [0.755, 0.17, 2.015], [0.75, 0.36, 1.985], [0.74, 0.51, 1.965], [0.71, 0.7, 1.885]],
    [[0.875, 0.11, 1.9], [0.885, 0.2, 1.9], [0.88, 0.4, 1.885], [0.86, 0.52, 1.875], [0.805, 0.695, 1.82]],
  ],
  // The engine's lid stands upright between the lamps, and the corners fall away round them.
  tail: [
    [[0, 0.185, -2.25], [0, 0.42, -2.285], [0, 0.59, -2.28], [0, 0.7, -2.25], [0, 0.8, -2.245]],
    [[0.41, 0.185, -2.238], [0.41, 0.42, -2.273], [0.41, 0.59, -2.267], [0.41, 0.7, -2.237], [0.405, 0.795, -2.23]],
    [[0.52, 0.18, -2.2], [0.53, 0.42, -2.23], [0.53, 0.59, -2.205], [0.51, 0.7, -2.14], [0.48, 0.768, -2.05]],
    [[0.73, 0.155, -2.09], [0.75, 0.42, -2.12], [0.745, 0.59, -2.08], [0.72, 0.688, -2.0], [0.67, 0.758, -1.92]],
    [[0.865, 0.12, -1.93], [0.885, 0.42, -1.96], [0.88, 0.6, -1.94], [0.855, 0.692, -1.89], [0.8, 0.75, -1.85]],
  ],
  foot: [[0, 0.94], [0.26, 0.925], [0.49, 0.855], [0.65, 0.74], [0.745, 0.56]],
  roof: [
    [0.13, [0.7, 0.96], [0.57, 1.115], 1.17],
    [-0.04, [0.705, 0.975], [0.58, 1.142], 1.191],
    [-0.28, [0.695, 0.98], [0.57, 1.15], 1.197],
    [-0.66, [0.655, 0.975], [0.55, 1.12], 1.168],
    [-1.04, [0.59, 0.955], [0.515, 1.045], 1.095],
    [-1.4, [0.53, 0.92], [0.46, 0.965], 1.005],
    [-1.8, [0.44, 0.855], [0.39, 0.865], 0.885],
  ],
  hidden: [0.45, -1.2],
};

/** The wing's brackets, from the engine's lid to the blade: [z, y]. Two posts that meet at the foot, joined at the top. */
const BRACKET: Pt[][] = [
  [[-1.99, 0.85], [-2.13, 0.76], [-2.19, 0.76], [-2.08, 0.89]],
  [[-1.99, 0.85], [-2.045, 0.87], [-2.04, 1.07], [-1.98, 1.07]],
  [[-2.13, 0.79], [-2.19, 0.76], [-2.27, 1.1], [-2.21, 1.08]],
];

export function porsche997(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.74 && p[0] < 0.78;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The two windows of every 911: the door's, and the one behind it that runs out in a point.
  b.glass({ ...side, shape: [[0.5, 0.768], [0.17, 1.055], [-0.02, 1.108], [-0.3, 1.118], [-0.41, 0.782], [0.0, 0.766]], zone: cabin });
  b.glass({ ...side, shape: [[-0.45, 0.787], [-0.34, 1.116], [-0.66, 1.08], [-0.98, 0.995], [-1.17, 0.92], [-1.12, 0.89], [-0.76, 0.828]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.7], [0.42, -0.74], [0.46, -0.84], [0.41, -1.5], [0, -1.55]], zone: (p) => p[1] > 0.88 && p[0] < 0.56 });

  // Three separate openings, each in a painted frame: the middle one with a thin slot beside it, and a big one under a slit on each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0, 0.175], [0.215, 0.175], [0.255, 0.285], [0, 0.285]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.04, shape: [[0.268, 0.18], [0.3, 0.2], [0.345, 0.285], [0.305, 0.285]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.475, 0.18], [0.67, 0.18], [0.71, 0.215], [0.735, 0.34], [0.5, 0.34], [0.465, 0.3], [0.455, 0.2]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.04, shape: [[0.51, 0.365], [0.735, 0.365], [0.745, 0.42], [0.725, 0.44], [0.58, 0.44], [0.52, 0.41], [0.5, 0.38]] });

  // Round lamps that lie back on the wings.
  const [lx, ly] = [0.654, 0.606];
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: disc(lx, ly, 0.106, near ? 16 : 8, 0.95) });
  m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: near ? 0.01 : 0.006, shape: disc(lx, ly, 0.095, near ? 16 : 8, 0.95) });
  if (near) {
    m.sticker({ ...lamp, on: ['Headlight'], mat: 'Steel', depth: 0.003, shape: disc(lx, ly + 0.01, 0.05, 12, 0.95) });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(lx, ly + 0.01, 0.036, 10, 0.95) });
  }

  // A plain bonnet: only the driver's small intake in the middle, and a thin duct like a wedge on each side.
  const bonnet = (p: P) => p[2] > 0.95 && p[1] > 0.55 && p[0] < 0.72;
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0, 1.56], [0.04, 1.54], [0.058, 1.48], [0.05, 1.4], [0, 1.37]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.37, 1.38], [0.41, 1.21], [0.35, 1.23]], zone: bonnet });
    for (const [p, q] of [[[0, 2.075], [0.36, 2.025]], [[0.36, 2.025], [0.5, 1.7]], [[0.5, 1.7], [0.66, 0.98]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The gill behind the front wheel. The flank behind the door is smooth.
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.945, 0.53], [0.835, 0.53], [0.8, 0.23], [0.845, 0.23]], zone: (p) => p[0] > 0.78 });

  // The tail: lamps that end square at the lid and run out in a point round the corners.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: [[0.435, 0.6], [0.62, 0.585], [0.75, 0.595], [0.825, 0.655], [0.7, 0.703], [0.445, 0.724]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: [[0.442, 0.607], [0.62, 0.593], [0.745, 0.602], [0.812, 0.654], [0.697, 0.695], [0.452, 0.716]] });
  if (near) m.sticker({ ...back, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: [[0.5, 0.665], [0.66, 0.655], [0.71, 0.668], [0.66, 0.682], [0.5, 0.692]] });
  // The mesh slot under the lid, the pipes in their arch, a slot on each side of it, and two ducts along each corner.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.568], [0.36, 0.568], [0.365, 0.592], [0, 0.592]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.186], [0.165, 0.186], [0.125, 0.33], [0, 0.332]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.32, 0.186], [0.61, 0.183], [0.55, 0.23], [0.32, 0.23]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.72, 0.31], [0.745, 0.29], [0.775, 0.35], [0.795, 0.445], [0.755, 0.455], [0.73, 0.4]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.77, 0.23], [0.855, 0.2], [0.872, 0.295], [0.795, 0.312]] });
  if (near) {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.09, shape: disc(0.056, 0.255, 0.052, 12) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.056, 0.255, 0.041, 12) });
    // The door.
    b.lines([[[0.76, 0.2], [0.7, 0.72]], [[-0.44, 0.24], [-0.62, 0.52]], [[-0.62, 0.52], [-0.46, 0.77]], [[0.76, 0.2], [-0.44, 0.24]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.3, 0.66], [-0.45, 0.665], [-0.45, 0.692], [-0.3, 0.687]], zone: flank });
  }
  // The lid turns up in a lip, with the third brake light in its rear edge.
  const lip: P[] = [[0, 0.862, -1.8], [0.4, 0.85, -1.79], [0.42, 0.835, -2.29], [0, 0.845, -2.3]];
  if (near) {
    m.plate('Paint', lip, [0, 0.012, 0]);
    m.face('Paint', [[0, 0.79, -2.246], [0.405, 0.785, -2.232], [0.42, 0.836, -2.288], [0, 0.846, -2.298]], { dir: [0, -0.5, -1] });
    m.face('Paint', [[0.405, 0.785, -2.232], [0.42, 0.836, -2.288], [0.4, 0.851, -1.79], [0.47, 0.78, -1.86]], { dir: [1, 0, 0] });
    m.face('Taillight', [[0, 0.8, -2.262], [0.19, 0.798, -2.256], [0.19, 0.823, -2.28], [0, 0.825, -2.284]].map(([x, y, z]): P => [x, y, z - 0.004]), { dir: [0, -0.5, -1] });
  } else m.face('Paint', lip, { dir: [0, 1, 0.3] });
  b.mirror([0.865, 0.87, 0.42], [0.755, 0.765, 0.46]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.3], [0.68, 2.18], [0.86, 2.0], [0.985, 1.78]],
    sill: [[0.94, 0.1], [-0.93, 0.1]],
    // One long blade that climbs back along each corner.
    dives: [[[0.72, 0.21, 2.06], [0.79, 0.215, 2.03], [0.95, 0.38, 1.83], [0.9, 0.385, 1.8]]],
    diffuser: { edge: [[0, 0.165, -2.29], [0.35, 0.165, -2.28], [0.62, 0.155, -2.21], [0.66, 0.13, -2.18], [0.67, 0.075, -2.17]], fins: [0.18, 0.53] },
    wing: { lift: 0.005, forward: 0.02, mat: 'Paint', half: 0.885, support: { x: 0.44, shapes: BRACKET } },
    plate: { shape: [[-2.05, 1.05], [-2.05, 1.16], [-2.39, 1.225], [-2.39, 1.08]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
