import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Porsche 911 GT3 RSR (997) in its last, widest form of 2012, after Luke's pictures: round upright lamps on high wings, a wide
 * mesh mouth under two black blocks, one slot across the bonnet, wings that stand far out of narrow doors, an upright opening in
 * the haunch, and a round back with a duck's tail and two pipes in the middle.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.82, 0.94], [1.34, 0.975], [0.96, 0.975], [0.74, 0.945], [-0.55, 0.945], [-0.9, 0.975], [-1.34, 0.985], [-1.82, 0.955]],
    belt: [[1.82, 0.955], [1.34, 0.988], [0.96, 0.978], [0.72, 0.878], [0.0, 0.862], [-0.5, 0.875], [-0.86, 0.98], [-1.34, 0.993], [-1.82, 0.965]],
    beltY: [[1.82, 0.42], [0.9, 0.52], [0.0, 0.56], [-0.8, 0.6], [-1.82, 0.57]],
    edge: [[1.82, 0.9], [1.34, 0.948], [0.96, 0.93], [0.7, 0.842], [0.0, 0.828], [-0.5, 0.84], [-0.86, 0.93], [-1.34, 0.95], [-1.82, 0.905]],
    edgeY: [[1.82, 0.69], [1.6, 0.748], [1.34, 0.774], [1, 0.766], [0.6, 0.715], [0.3, 0.7], [0, 0.702], [-0.5, 0.73], [-0.9, 0.805], [-1.34, 0.84], [-1.6, 0.822], [-1.82, 0.786]],
    crestX: [[1.82, 0.71], [1.34, 0.755], [0.9, 0.78], [0.4, 0.8], [-0.5, 0.8], [-1.0, 0.81], [-1.34, 0.8], [-1.82, 0.75]],
    crestY: [[1.82, 0.77], [1.6, 0.815], [1.34, 0.84], [1, 0.826], [0.6, 0.77], [0.3, 0.746], [0, 0.742], [-0.5, 0.766], [-0.9, 0.845], [-1.34, 0.892], [-1.6, 0.878], [-1.82, 0.838]],
    innerX: [[1.82, 0.43], [1.34, 0.51], [0.9, 0.655], [0.5, 0.755], [-0.4, 0.765], [-0.9, 0.7], [-1.4, 0.59], [-1.82, 0.5]],
    innerY: [[1.82, 0.665], [1.6, 0.722], [1.34, 0.763], [0.9, 0.795], [0.5, 0.765], [-0.4, 0.765], [-0.9, 0.85], [-1.4, 0.892], [-1.82, 0.853]],
    middle: [[1.82, 0.69], [1.6, 0.748], [1.34, 0.795], [0.9, 0.852], [0.5, 0.86], [-1, 0.86], [-1.5, 0.89], [-1.82, 0.858]],
  },
  at: [1.82, 0.94, 0.86, 0.74, 0.5, 0.0, -0.55, -0.72, -0.86, -1.74, -1.82],
  keep: [1.82, 0.7, 0.3, -0.15, -0.6, -1.82],
  nose: [
    [[0, 0.1, 2.27], [0, 0.17, 2.315], [0, 0.4, 2.315], [0, 0.515, 2.24], [0, 0.59, 2.1]],
    [[0.2, 0.1, 2.265], [0.2, 0.17, 2.308], [0.2, 0.4, 2.306], [0.2, 0.516, 2.23], [0.18, 0.592, 2.09]],
    [[0.41, 0.1, 2.24], [0.41, 0.17, 2.28], [0.41, 0.4, 2.275], [0.4, 0.52, 2.195], [0.36, 0.6, 2.055]],
    [[0.6, 0.1, 2.18], [0.61, 0.17, 2.215], [0.61, 0.4, 2.205], [0.6, 0.53, 2.14], [0.54, 0.655, 2.03]],
    [[0.77, 0.1, 2.085], [0.785, 0.18, 2.11], [0.785, 0.4, 2.095], [0.77, 0.52, 2.068], [0.715, 0.722, 1.965]],
    [[0.89, 0.1, 1.955], [0.905, 0.2, 1.97], [0.905, 0.41, 1.96], [0.875, 0.53, 1.945], [0.8, 0.715, 1.88]],
  ],
  // A round, full back with the lamps in its corners.
  tail: [
    [[0, 0.15, -2.225], [0, 0.42, -2.225], [0, 0.6, -2.19], [0, 0.71, -2.125], [0, 0.82, -2.03]],
    [[0.32, 0.15, -2.22], [0.32, 0.42, -2.218], [0.32, 0.6, -2.175], [0.32, 0.71, -2.115], [0.31, 0.818, -2.02]],
    [[0.6, 0.15, -2.19], [0.61, 0.42, -2.18], [0.61, 0.6, -2.135], [0.6, 0.712, -2.08], [0.56, 0.812, -1.985]],
    [[0.81, 0.15, -2.1], [0.83, 0.42, -2.095], [0.82, 0.6, -2.06], [0.79, 0.714, -2.015], [0.72, 0.81, -1.94]],
    [[0.915, 0.15, -1.94], [0.94, 0.42, -1.955], [0.93, 0.6, -1.945], [0.885, 0.715, -1.92], [0.81, 0.812, -1.885]],
  ],
  foot: [[0, 0.94], [0.26, 0.925], [0.49, 0.855], [0.66, 0.745], [0.758, 0.58]],
  roof: [
    [0.3, [0.72, 0.96], [0.59, 1.115], 1.16],
    [0.08, [0.725, 0.98], [0.6, 1.148], 1.188],
    [-0.24, [0.715, 0.985], [0.59, 1.155], 1.197],
    [-0.62, [0.665, 0.98], [0.55, 1.128], 1.173],
    [-1.0, [0.59, 0.965], [0.485, 1.06], 1.11],
    [-1.35, [0.51, 0.945], [0.415, 0.985], 1.025],
    [-1.74, [0.42, 0.88], [0.35, 0.885], 0.905],
  ],
  hidden: [0.45, -1.2],
};

export function porsche997(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.74 && p[0] < 0.785;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The two windows of every 911: the door's, and the one behind it that runs out in a point.
  b.glass({ ...side, shape: [[0.53, 0.768], [0.27, 1.065], [0.08, 1.118], [-0.26, 1.124], [-0.37, 0.782], [0.0, 0.766]], zone: cabin });
  b.glass({ ...side, shape: [[-0.41, 0.787], [-0.3, 1.122], [-0.6, 1.09], [-0.87, 1.012], [-1.04, 0.93], [-0.72, 0.838]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.72], [0.41, -0.76], [0.43, -0.85], [0.35, -1.45], [0, -1.49]], zone: (p) => p[1] > 0.92 && p[0] < 0.5 });

  // The mouth, wider at its top, with mesh and a strut on each side of the radiator.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.125], [0.46, 0.125], [0.57, 0.165], [0.65, 0.25], [0.665, 0.31], [0.63, 0.328], [0, 0.328]] });
  if (near) {
    for (let i = 0; i < 2; i++) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, 0.19 + i * 0.06], [0.62, 0.19 + i * 0.06], [0.62, 0.198 + i * 0.06], [0, 0.198 + i * 0.06]] });
    m.sticker({ ...front, on: ['Dark', 'Trim'], mat: 'Trim', depth: 0.03, shape: [[0.33, 0.135], [0.38, 0.135], [0.47, 0.325], [0.4, 0.325]] });
  }
  // The black blocks above it, each with a small round lamp.
  b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: [[0.44, 0.362], [0.7, 0.362], [0.775, 0.38], [0.775, 0.43], [0.74, 0.452], [0.47, 0.445]] });
  // An upright opening ahead of each wheel.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.79, 0.12], [0.915, 0.12], [0.93, 0.42], [0.905, 0.45], [0.84, 0.3]] });

  // Round lamps, upright like a frog's eyes.
  const [lx, ly] = [0.692, 0.608];
  b.cut({ ...front, mat: 'Dark', depth: 0.01, shape: disc(lx, ly, 0.133, near ? 16 : 8, 0.94) });
  m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.012 : 0.006, shape: disc(lx, ly, 0.119, near ? 16 : 8, 0.94) });
  if (near) {
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.012, shape: disc(0.7, 0.407, 0.028, 8) });
    m.sticker({ ...front, on: ['Headlight'], mat: 'Steel', depth: 0.003, shape: disc(lx, ly + 0.012, 0.056, 12, 0.94) });
    m.sticker({ ...front, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(lx, ly + 0.012, 0.04, 10, 0.94) });
  }

  // The bonnet: one slot across it for the radiator's air, and the driver's small intake behind it.
  const bonnet = (p: P) => p[2] > 0.95 && p[1] > 0.55 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.045, shape: [[0, 1.89], [0.3, 1.86], [0.4, 1.73], [0.4, 1.69], [0, 1.71]], zone: bonnet });
  if (near) {
    m.plate('Trim', [[0, b.height(0, 1.81) - 0.035, 1.83], [0.31, b.height(0.31, 1.81) - 0.035, 1.8], [0.34, b.height(0.34, 1.75) - 0.008, 1.75], [0, b.height(0, 1.77) - 0.008, 1.77]], [0, 0.008, 0]);
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0, 1.37], [0.05, 1.36], [0.075, 1.32], [0.05, 1.28], [0, 1.27]], zone: bonnet });
    for (const [p, q] of [[[0, 2.07], [0.44, 2.0]], [[0.44, 2.0], [0.53, 1.6]], [[0.53, 1.6], [0.66, 0.98]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The haunch: an upright opening behind the door, with a blade in it.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.62, 0.56], [-0.7, 0.47], [-0.77, 0.5], [-0.84, 0.66], [-0.85, 0.8], [-0.6, 0.775]], zone: flank });

  // The tail: slim lamps that come to a point towards the middle and run round the corners.
  b.cut({ ...rear, mat: 'Dark', depth: 0.01, shape: [[0.42, 0.69], [0.5, 0.635], [0.66, 0.6], [0.86, 0.6], [0.93, 0.625], [0.915, 0.7], [0.85, 0.755], [0.62, 0.755], [0.48, 0.725]] });
  const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape });
  red([[0.485, 0.655], [0.51, 0.642], [0.66, 0.611], [0.86, 0.611], [0.917, 0.63], [0.913, 0.655]]);
  red([[0.44, 0.69], [0.475, 0.668], [0.91, 0.668], [0.905, 0.695], [0.845, 0.743], [0.62, 0.743], [0.485, 0.716]]);
  // A slot on either side of the maker's name, the two pipes in the middle, and a duct along each corner of the bumper.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.14, 0.575], [0.4, 0.565], [0.4, 0.588], [0.14, 0.598]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.23], [0.2, 0.23], [0.16, 0.4], [0, 0.41]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.32, 0.25], [0.58, 0.24], [0.6, 0.285], [0.32, 0.29]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.66, 0.22], [0.88, 0.2], [0.92, 0.33], [0.7, 0.31]] });
  if (near) {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.09, shape: disc(0.066, 0.325, 0.054, 12) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.066, 0.325, 0.043, 12) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.505], [0.9, 0.49], 0.008) });
    // The blade in the haunch's opening, and the doors.
    m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[-0.7, 0.45], [-0.72, 0.45], [-0.72, 0.82], [-0.7, 0.82]], zone: (p) => p[0] > 0.7 });
    b.lines([[[0.6, 0.2], [0.56, 0.8]], [[-0.42, 0.2], [-0.45, 0.8]], [[0.6, 0.2], [-0.42, 0.2]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.2, 0.705], [-0.35, 0.71], [-0.35, 0.735], [-0.2, 0.73]], zone: flank });
    // Two blades on each corner of the nose.
    for (const y of [0.155, 0.262]) m.plate('Trim', [[0.665, y, 2.17], [0.685, y - 0.004, 2.215], [0.8, y + 0.025, 2.14], [0.87, y + 0.075, 2.05], [0.82, y + 0.065, 2.05]], [0, 0.016, 0]);
  }
  // The duck's tail: the engine's lid turns up in a lip.
  const lip: P[] = [[0, 0.875, -1.8], [0.53, 0.865, -1.78], [0.6, 0.915, -1.99], [0, 0.95, -2.06]];
  if (near) {
    m.plate('Paint', lip, [0, 0.014, 0]);
    m.face('Paint', [[0, 0.81, -2.03], [0.54, 0.805, -1.985], [0.6, 0.915, -1.988], [0, 0.95, -2.058]], { dir: [0, 0, -1] });
    m.tri('Paint', [0.54, 0.805, -1.985], [0.53, 0.865, -1.78], [0.6, 0.915, -1.988], { dir: [1, 0, 0] });
    b.louvres([[0, -1.6], [0, -1.8]], [[0.3, -1.58], [0.32, -1.78]], 3, 0.35, (p) => p[1] > 0.8);
  } else m.face('Paint', lip, { dir: [0, 1, 0.3] });
  // The mirrors have the body's colour, and sit close to the door.
  const before = new Set(m.tris);
  b.mirror([0.875, 0.87, 0.45], [0.765, 0.765, 0.49]);
  for (const t of m.tris) if (!before.has(t) && t.mat === 'Paint2') t.mat = 'Paint';
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.335], [0.7, 2.24], [0.88, 2.08], [0.985, 1.88]],
    wing: { lift: 0.13, support: { x: 0.44, shapes: [[[-1.8, 0.86], [-1.86, 0.85], [-2.2, 1.13], [-2.12, 1.125]], [[-1.98, 0.84], [-2.03, 0.82], [-2.28, 1.135], [-2.23, 1.13]]] } },
    plate: [[-2.04, 1.05], [-2.04, 1.15], [-2.42, 1.195], [-2.42, 1.05]],
    sill: [[0.94, 0.095], [-0.93, 0.095]],
    diffuser: { high: 0.105, wide: 0.66 },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
