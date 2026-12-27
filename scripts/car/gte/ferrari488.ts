import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Ferrari 488 GTE, after Luke's pictures of the later Evo of 2018 to 2022: a wide mouth over a lip that turns up, short lamps
 * with a hook of light, a huge intake in each haunch, a dark blade that climbs along the sill, a back that is open and black
 * below, one ring of light in each corner, and a wing that hangs from two swan's necks.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.8, 0.94], [1.34, 0.965], [0.95, 0.95], [0.7, 0.93], [-0.4, 0.95], [-0.95, 0.975], [-1.85, 0.94]],
    belt: [[1.8, 0.955], [1.34, 0.99], [0.95, 0.965], [0.65, 0.9], [0.0, 0.89], [-0.5, 0.935], [-0.9, 0.98], [-1.34, 0.995], [-1.85, 0.965]],
    beltY: [[1.8, 0.42], [0.9, 0.48], [0.0, 0.46], [-0.6, 0.56], [-1.34, 0.62], [-1.85, 0.6]],
    edge: [[1.8, 0.89], [1.34, 0.918], [0.95, 0.89], [0.6, 0.85], [0.0, 0.84], [-0.5, 0.885], [-0.9, 0.915], [-1.34, 0.925], [-1.85, 0.895]],
    edgeY: [[1.8, 0.605], [1.6, 0.69], [1.34, 0.742], [1.0, 0.738], [0.5, 0.715], [0.0, 0.73], [-0.5, 0.79], [-0.9, 0.838], [-1.34, 0.85], [-1.6, 0.835], [-1.85, 0.8]],
    crestX: [[1.8, 0.775], [1.34, 0.79], [0.9, 0.785], [0.4, 0.795], [-0.4, 0.8], [-0.9, 0.81], [-1.34, 0.805], [-1.85, 0.775]],
    crestY: [[1.8, 0.66], [1.6, 0.755], [1.34, 0.808], [1.0, 0.8], [0.5, 0.772], [0.0, 0.775], [-0.5, 0.84], [-0.9, 0.9], [-1.34, 0.915], [-1.6, 0.9], [-1.85, 0.868]],
    innerX: [[1.8, 0.5], [1.34, 0.55], [0.9, 0.65], [0.5, 0.735], [-0.4, 0.745], [-0.9, 0.68], [-1.4, 0.58], [-1.85, 0.52]],
    innerY: [[1.8, 0.572], [1.6, 0.632], [1.34, 0.692], [0.9, 0.775], [0.5, 0.788], [-0.4, 0.8], [-0.9, 0.838], [-1.4, 0.852], [-1.85, 0.85]],
    middle: [[1.8, 0.605], [1.6, 0.662], [1.34, 0.728], [0.9, 0.828], [0.5, 0.84], [-1.0, 0.84], [-1.5, 0.855], [-1.85, 0.853]],
  },
  at: [1.8, 0.94, 0.8, 0.65, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.82, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // The bonnet runs down to a thin beak over the mouth. The corners of the bumper reach far forward.
  nose: [
    [[0, 0.1, 2.26], [0, 0.18, 2.3], [0, 0.35, 2.265], [0, 0.44, 2.27], [0, 0.505, 2.12]],
    [[0.22, 0.1, 2.254], [0.22, 0.18, 2.295], [0.22, 0.35, 2.258], [0.22, 0.44, 2.258], [0.21, 0.506, 2.105]],
    [[0.44, 0.1, 2.225], [0.44, 0.18, 2.266], [0.44, 0.355, 2.23], [0.44, 0.444, 2.215], [0.41, 0.512, 2.06]],
    [[0.63, 0.1, 2.165], [0.64, 0.18, 2.2], [0.64, 0.37, 2.165], [0.625, 0.455, 2.13], [0.58, 0.528, 1.995]],
    [[0.79, 0.1, 2.07], [0.8, 0.19, 2.095], [0.8, 0.39, 2.06], [0.78, 0.475, 2.02], [0.72, 0.56, 1.925]],
    [[0.895, 0.1, 1.94], [0.91, 0.2, 1.955], [0.905, 0.4, 1.93], [0.88, 0.5, 1.9], [0.825, 0.595, 1.855]],
  ],
  tail: [
    [[0, 0.4, -2.12], [0, 0.5, -2.17], [0, 0.6, -2.165], [0, 0.72, -2.13], [0, 0.862, -2.185]],
    [[0.32, 0.4, -2.115], [0.32, 0.5, -2.163], [0.32, 0.6, -2.158], [0.32, 0.72, -2.122], [0.32, 0.862, -2.175]],
    [[0.6, 0.39, -2.09], [0.61, 0.5, -2.14], [0.61, 0.6, -2.13], [0.6, 0.72, -2.1], [0.57, 0.864, -2.14]],
    [[0.79, 0.34, -2.045], [0.815, 0.48, -2.08], [0.815, 0.59, -2.075], [0.795, 0.72, -2.06], [0.735, 0.87, -2.085]],
    [[0.905, 0.2, -1.96], [0.935, 0.44, -1.98], [0.93, 0.58, -1.975], [0.895, 0.715, -1.97], [0.81, 0.845, -1.99]],
  ],
  foot: [[0, 1.1], [0.27, 1.07], [0.5, 0.95], [0.66, 0.78], [0.742, 0.56]],
  roof: [
    [0.2, [0.69, 0.95], [0.535, 1.09], 1.13],
    [-0.02, [0.695, 0.96], [0.545, 1.112], 1.15],
    [-0.3, [0.685, 0.965], [0.535, 1.105], 1.148],
    [-0.65, [0.625, 0.955], [0.475, 1.045], 1.1],
    [-1.0, [0.55, 0.935], [0.42, 0.98], 1.03],
    [-1.4, [0.48, 0.9], [0.38, 0.915], 0.948],
    [-1.8, [0.42, 0.86], [0.34, 0.865], 0.875],
  ],
  hidden: [0.45, -1.2],
};

export function ferrari488(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  b.glass({ ...side, shape: [[0.52, 0.83], [0.2, 1.035], [0.0, 1.072], [-0.27, 1.068], [-0.31, 0.835]], zone: cabin });
  b.glass({ ...side, shape: [[-0.36, 0.89], [-0.33, 1.062], [-0.52, 1.035], [-0.78, 0.965]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.72], [0.4, -0.76], [0.37, -1.2], [0.28, -1.66], [0, -1.7]], zone: (p) => p[1] > 0.86 && p[0] < 0.5 });

  // The mouth: one black opening as wide as the nose, with two dark struts that lean outwards.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.195], [0.56, 0.205], [0.73, 0.33], [0.72, 0.4], [0, 0.385]] });
  if (near) for (const [x, w] of [[0.19, 0.035], [0.4, 0.012]]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[x, 0.2], [x + w, 0.2], [x + w + 0.045, 0.4], [x + 0.045, 0.4]] });
  // A pack of small lights over each strut, and another low in each corner.
  const pack = (x: number, y: number, w: number, h: number) => {
    m.sticker({ ...front, mat: 'Dark', depth: 0.005, shape: [[x - w * 0.8, y - h], [x + w * 0.8, y - h], [x + w, y], [x + w * 0.8, y + h], [x - w * 0.8, y + h], [x - w, y]] });
    if (near) for (const [i, j] of [[-0.45, -0.42], [0.45, -0.42], [-0.45, 0.42], [0.45, 0.42]]) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x + i * w, y + j * h, h * 0.36, 6) });
    else m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: [[x - w * 0.6, y - h * 0.6], [x + w * 0.6, y - h * 0.6], [x + w * 0.6, y + h * 0.6], [x - w * 0.6, y + h * 0.6]] });
  };
  pack(0.38, 0.435, 0.065, 0.034);
  if (near) pack(0.79, 0.215, 0.055, 0.04);

  // The lamps, seen from above: they end in a point up the wing, and a hook of light follows their outer edge.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.45 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.61, 1.94], [0.72, 1.925], [0.825, 1.835], [0.855, 1.74], [0.8, 1.44], [0.775, 1.42], [0.65, 1.68]] });
  const light = (shape: Pt[], mat: 'Headlight' | 'Steel' = 'Headlight') => m.sticker({ ...wing, on: ['Dark'], mat, depth: near ? 0.008 : 0.006, shape });
  light(disc(0.7, 1.8, 0.045, near ? 10 : 6));
  light([[0.822, 1.75], [0.842, 1.735], [0.795, 1.46], [0.782, 1.46]]);
  if (near) {
    light([[0.72, 1.9], [0.81, 1.825], [0.795, 1.812], [0.715, 1.88]]);
    light([[0.81, 1.825], [0.842, 1.735], [0.822, 1.745], [0.795, 1.812]]);
    light([[0.7, 1.7], [0.77, 1.68], [0.782, 1.52], [0.77, 1.52]], 'Steel');
  }

  // The bonnet: two mouths that let the air out towards the windscreen, a nostril ahead of each, and slits over the wheels.
  const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.5 && p[0] < 0.75;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.33, 1.43], [0.5, 1.4], [0.61, 1.32], [0.62, 1.24], [0.38, 1.29]], zone: bonnet });
  if (near) {
    m.plate('Paint', [[0.4, b.height(0.4, 1.36) - 0.002, 1.345], [0.61, b.height(0.61, 1.3) - 0.006, 1.29], [0.62, b.height(0.62, 1.25) + 0.012, 1.245], [0.385, b.height(0.385, 1.29) + 0.012, 1.29]], [0, 0.007, 0]);
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.29, 1.76], [0.37, 1.74], [0.38, 1.67], [0.31, 1.68]], zone: bonnet });
    b.louvres([[0.76, 1.4], [0.755, 1.14]], [[0.865, 1.38], [0.86, 1.12]], 5, 0.4);
    for (const [p, q] of [[[0, 2.02], [0.4, 1.975]], [[0.4, 1.975], [0.6, 1.64]], [[0.6, 1.64], [0.67, 1.1]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The intake in the haunch: it opens behind the door and runs out in a point over the rear wheel, with a blade across it.
  b.cut({ ...side, mat: 'Dark', depth: 0.075, shape: [[-0.44, 0.76], [-0.36, 0.57], [-0.42, 0.54], [-0.58, 0.55], [-0.94, 0.775], [-0.88, 0.8], [-0.52, 0.79]], zone: flank });
  if (near) m.sticker({ ...side, on: ['Dark'], mat: 'Paint', depth: 0.05, shape: [[-0.4, 0.655], [-0.41, 0.68], [-0.78, 0.735], [-0.8, 0.71]], zone: flank });
  // The dark blade along the sill.
  for (const shape of [[[0.9, 0.1], [0.9, 0.17], [0.3, 0.2], [0.3, 0.1]], [[0.3, 0.1], [0.3, 0.2], [-0.94, 0.36], [-0.94, 0.1]]] as Pt[][]) m.sticker({ ...side, mat: 'Paint2', depth: near ? 0.004 : 0.005, shape, zone: flank });

  // The back: a ring of light in a dark hollow in each corner, a high body, and nothing but black below it.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.5, 0.795], [0.58, 0.68], [0.72, 0.64], [0.85, 0.66], [0.86, 0.77], [0.8, 0.83], [0.68, 0.825]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.03 : 0.006, shape: disc(0.765, 0.74, 0.08, near ? 14 : 6, 0.95) });
  if (near) {
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Dark', depth: 0.004, shape: disc(0.765, 0.74, 0.052, 12, 0.95) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.665], [0.5, 0.665], 0.008) });
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.005, shape: disc(0, 0.56, 0.035, 8) });
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.86, 0.925, 0.035, 10), zone: (p) => p[1] > 0.86 && p[0] < 0.72 });
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.93, 0.18], [0.87, 0.18], [0.84, 0.52], [0.93, 0.64]], zone: flank });
    b.lines([[[0.66, 0.2], [0.56, 0.74]], [[-0.3, 0.28], [-0.33, 0.76]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.14, 0.69], [-0.26, 0.7], [-0.26, 0.72], [-0.14, 0.712]], zone: flank });
    // Black walls close the corners under the bumper.
    m.plate('Trim', [[0.62, 0.075, -1.98], [0.9, 0.075, -1.9], [0.9, 0.22, -1.95], [0.79, 0.36, -2.03], [0.62, 0.4, -2.08]], [0, 0, 0.015]);
    for (const x of [0.12, 0.42]) m.plate('Trim', [[x, 0.1, -1.95], [x, 0.24, -2.22], [x, 0.42, -2.1], [x, 0.42, -1.95]], [0.014, 0, 0]);
    // Fins on the corners of the nose.
    for (const y of [0.29, 0.36]) m.plate('Trim', [[0.875, y - 0.04, 2.0], [0.94, y - 0.02, 1.93], [0.985, y + 0.03, 1.8], [0.93, y + 0.03, 1.8]], [0, 0.011, 0]);
  }
  b.mirror([0.9, 0.915, 0.6], [0.745, 0.8, 0.56]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.345], [0.72, 2.27], [0.9, 2.13], [0.985, 1.92]],
    wing: { lift: 0.1, support: { x: 0.36, shapes: [[[-1.99, 0.85], [-2.13, 0.85], [-2.06, 1.0], [-1.98, 1.0]], [[-1.98, 1.0], [-2.06, 1.0], [-2.045, 1.11], [-1.985, 1.11]], [[-1.985, 1.11], [-2.05, 1.165], [-2.28, 1.17], [-2.28, 1.115], [-2.045, 1.11]]] } },
    plate: [[-2.04, 1.05], [-2.06, 1.15], [-2.2, 1.17], [-2.42, 1.165], [-2.42, 1.04], [-2.3, 0.995], [-2.14, 1.0]],
    sill: [[0.96, 0.15], [0.2, 0.12], [-0.95, 0.17]],
    diffuser: { high: 0.25, wide: 0.8 },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
