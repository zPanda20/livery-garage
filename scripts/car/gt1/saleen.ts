import type { Detail, Node, P } from '../mesh';
import { front, rear, side } from '../class1/views';
import { disc } from '../lmp900/parts';
import { assemble, underside } from './chassis';
import { Shell, type GtSpec } from './shell';

/**
 * The Saleen S7-R of 2000 to 2010: long and low, a mouth like a grin with two slanted holes beside it, big almond lamps, gills in
 * the flank behind the door, a scoop on the roof and an endless flat tail.
 */
const SPEC: GtSpec = {
  lines: {
    sill: [[1.85, 0.93], [1.0, 0.955], [0.0, 0.95], [-0.9, 0.965], [-1.85, 0.94]],
    belt: [[1.85, 0.955], [1.36, 0.98], [0.95, 0.96], [0.5, 0.93], [0.0, 0.93], [-0.5, 0.955], [-0.9, 0.98], [-1.29, 0.99], [-1.85, 0.97]],
    beltY: [[1.85, 0.4], [0.9, 0.46], [0.0, 0.46], [-0.8, 0.54], [-1.85, 0.56]],
    edge: [[1.85, 0.89], [1.36, 0.915], [0.95, 0.9], [0.5, 0.87], [0.0, 0.865], [-0.5, 0.895], [-0.9, 0.925], [-1.29, 0.935], [-1.85, 0.905]],
    edgeY: [[1.85, 0.6], [1.6, 0.685], [1.36, 0.73], [1.0, 0.72], [0.5, 0.67], [0.0, 0.67], [-0.5, 0.715], [-0.9, 0.785], [-1.25, 0.815], [-1.6, 0.82], [-1.85, 0.81]],
    crestX: [[1.85, 0.77], [1.36, 0.78], [0.9, 0.79], [0.3, 0.81], [-0.5, 0.82], [-1.29, 0.83], [-1.85, 0.81]],
    crestY: [[1.85, 0.66], [1.6, 0.75], [1.36, 0.797], [1.0, 0.78], [0.5, 0.71], [0.0, 0.705], [-0.5, 0.76], [-0.9, 0.84], [-1.25, 0.872], [-1.6, 0.875], [-1.85, 0.868]],
    innerX: [[1.85, 0.48], [1.36, 0.53], [0.9, 0.65], [0.5, 0.73], [-0.2, 0.73], [-0.7, 0.66], [-1.2, 0.55], [-1.85, 0.5]],
    innerY: [[1.85, 0.6], [1.6, 0.665], [1.36, 0.705], [0.9, 0.725], [0.5, 0.715], [-0.2, 0.725], [-0.7, 0.765], [-1.2, 0.8], [-1.85, 0.815]],
    middle: [[1.85, 0.62], [1.6, 0.685], [1.36, 0.73], [1.0, 0.77], [0.5, 0.78], [-0.7, 0.78], [-1.2, 0.805], [-1.85, 0.825]],
  },
  at: [1.85, 0.94, 0.86, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.8, -1.75, -1.85],
  keep: [1.85, 0.7, 0.3, -0.15, -0.6, -1.85],
  nose: [
    [[0, 0.1, 2.27], [0, 0.17, 2.31], [0, 0.34, 2.325], [0, 0.43, 2.27], [0, 0.51, 2.1]],
    [[0.2, 0.1, 2.264], [0.2, 0.17, 2.303], [0.2, 0.34, 2.316], [0.2, 0.43, 2.26], [0.18, 0.51, 2.09]],
    [[0.41, 0.1, 2.235], [0.41, 0.17, 2.272], [0.41, 0.345, 2.28], [0.4, 0.432, 2.22], [0.37, 0.512, 2.055]],
    [[0.61, 0.1, 2.17], [0.62, 0.18, 2.202], [0.62, 0.35, 2.2], [0.6, 0.44, 2.14], [0.55, 0.52, 2.0]],
    [[0.77, 0.1, 2.075], [0.785, 0.19, 2.1], [0.785, 0.36, 2.09], [0.755, 0.455, 2.04], [0.7, 0.54, 1.95]],
    [[0.875, 0.1, 1.965], [0.89, 0.21, 1.98], [0.89, 0.375, 1.97], [0.86, 0.49, 1.94], [0.795, 0.59, 1.89]],
  ],
  tail: [
    [[0, 0.3, -2.2], [0, 0.43, -2.25], [0, 0.58, -2.27], [0, 0.72, -2.27], [0, 0.835, -2.31]],
    [[0.32, 0.3, -2.195], [0.32, 0.43, -2.243], [0.32, 0.58, -2.263], [0.32, 0.72, -2.262], [0.31, 0.838, -2.302]],
    [[0.62, 0.28, -2.165], [0.63, 0.43, -2.21], [0.63, 0.58, -2.23], [0.62, 0.725, -2.225], [0.59, 0.85, -2.26]],
    [[0.82, 0.17, -2.1], [0.84, 0.42, -2.135], [0.845, 0.58, -2.15], [0.825, 0.73, -2.145], [0.77, 0.858, -2.17]],
    [[0.91, 0.1, -1.99], [0.935, 0.41, -2.015], [0.94, 0.58, -2.02], [0.91, 0.73, -2.015], [0.84, 0.85, -2.03]],
  ],
  foot: [[0, 1.06], [0.26, 1.03], [0.5, 0.91], [0.655, 0.72], [0.735, 0.44]],
  roof: [
    [0.14, [0.675, 0.895], [0.51, 1.035], 1.075],
    [-0.04, [0.68, 0.905], [0.52, 1.06], 1.1],
    [-0.3, [0.67, 0.91], [0.515, 1.065], 1.108],
    [-0.6, [0.62, 0.895], [0.48, 1.035], 1.08],
    [-0.98, [0.54, 0.865], [0.42, 0.965], 1.005],
    [-1.4, [0.46, 0.83], [0.35, 0.885], 0.912],
    [-1.8, [0.4, 0.815], [0.29, 0.828], 0.842],
  ],
  hidden: [0.5, -1.2],
};

export function saleen(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.725 && p[0] < 0.745;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  b.glass({ ...side, shape: [[0.38, 0.755], [0.12, 0.975], [-0.02, 1.01], [-0.32, 1.012], [-0.42, 0.775], [0.0, 0.75]], zone: cabin });
  // The long dark triangle that runs back beside the engine.
  b.glass({ ...side, shape: [[-0.48, 0.785], [-0.38, 1.008], [-0.6, 0.98], [-1.2, 0.85], [-0.9, 0.82]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.72], [0.3, -0.76], [0.24, -1.44], [0, -1.48]], zone: (p) => p[1] > 0.84 && p[0] < 0.45 });

  // The grin: a wide mouth whose ends climb, and beside it two slanted holes parted by a bar of paint.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.155], [0.38, 0.155], [0.46, 0.19], [0.52, 0.31], [0.44, 0.325], [0, 0.31]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.57, 0.215], [0.63, 0.2], [0.7, 0.33], [0.605, 0.335]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.68, 0.2], [0.76, 0.21], [0.82, 0.29], [0.82, 0.34], [0.745, 0.335]] });
  if (near) {
    for (const y of [0.2, 0.25]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, y], [0.48, y], [0.48, y + 0.01], [0, y + 0.01]] });
    // Two slits in the side of the bumper, ahead of the wheel.
    for (const z of [1.97, 1.87]) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[z, 0.16], [z - 0.03, 0.16], [z - 0.06, 0.32], [z - 0.035, 0.32]], zone: (p) => p[0] > 0.8 });
  }
  // Big almond lamps, seen from above.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.45 && p[1] > 0.42 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.53, 2.04], [0.68, 1.99], [0.8, 1.88], [0.84, 1.74], [0.81, 1.62], [0.71, 1.64], [0.59, 1.8]] });
  for (const [x, z, r] of [[0.665, 1.89, 0.055], [0.755, 1.755, 0.05]]) {
    if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, z, r, 8) });
    m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: disc(x, z, r * 0.8, near ? 8 : 6) });
  }

  // The bonnet: two long outlets that follow its creases, a small duct, and slits over the wheels.
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.28, 1.5], [0.44, 1.42], [0.5, 1.24], [0.32, 1.32]], zone: (p) => p[1] > 0.6 && p[0] < 0.6 });
  if (near) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0, 1.3], [0.1, 1.29], [0.09, 1.21], [0, 1.2]], zone: (p) => p[1] > 0.6 && p[0] < 0.6 });
  b.louvres([[0.7, 1.46], [0.71, 1.12]], [[0.87, 1.44], [0.87, 1.1]], 4);

  // Gills: four tall slanted slits behind the door, two behind the front wheel, and a hole in the sill.
  const slits = near ? [-0.5, -0.59, -0.68, -0.77] : [-0.6];
  for (const z of slits) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[z, 0.34], [z - (near ? 0.045 : 0.2), 0.34], [z - (near ? 0.085 : 0.24), 0.66], [z - 0.035, 0.66]], zone: flank });
  if (near) for (const z of [0.91, 0.8]) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[z, 0.26], [z - 0.04, 0.26], [z - 0.07, 0.56], [z - 0.025, 0.56]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.6, 0.15], [-0.8, 0.15], [-0.8, 0.27], [-0.64, 0.27]], zone: flank });

  // The tail: a wide black grille, two round lamps on each side of it, and a long opening under the lamps.
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0, 0.5], [0.4, 0.5], [0.46, 0.56], [0.44, 0.7], [0, 0.71]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.52, 0.5], [0.82, 0.49], [0.86, 0.54], [0.82, 0.585], [0.54, 0.59]] });
  for (const [x, r] of [[0.8, 0.056], [0.64, 0.056]]) {
    b.cut({ ...rear, mat: 'Dark', depth: 0.01, shape: disc(x, 0.685, r + 0.009, near ? 10 : 8) });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: disc(x, 0.685, r, near ? 10 : 6) });
  }
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.31], [0.4, 0.31], [0.44, 0.39], [0, 0.4]] });
  if (near) {
    for (const y of [0.555, 0.61, 0.665]) m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.015, shape: [[0, y], [0.44, y], [0.44, y + 0.012], [0, y + 0.012]] });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.06, shape: disc(0.26, 0.355, 0.04, 10) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.26, 0.355, 0.031, 10) });
    // The scoop on the roof grows out of the windscreen's edge and runs back along the spine.
    const ring = (z: number, x: number, y0: number, y1: number): P[] => [[0, y0, z], [x, y0, z], [x * 0.9, y1 - 0.006, z], [0, y1, z]];
    const rows = [ring(0.06, 0.19, 1.07, 1.128), ring(-0.3, 0.2, 1.08, 1.15), ring(-0.72, 0.17, 1.03, 1.075)];
    for (let i = 1; i < rows.length; i++) for (let k = 2; k < 4; k++) m.face('Paint', [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]], { from: [0, 1.0, -0.3] });
    m.face('Dark', rows[0], { dir: [0, 0, 1] });
    m.face('Paint', rows[2], { dir: [0, 0, -1] });
    b.lines([[[0.62, 0.2], [0.56, 0.67]], [[-0.4, 0.2], [-0.42, 0.7]], [[0.62, 0.2], [-0.4, 0.2]]]);
    m.plate('Trim', [[0.86, 0.12, 2.02], [0.95, 0.14, 1.95], [0.985, 0.19, 1.78], [0.93, 0.19, 1.8]], [0, 0.012, 0]);
  }
  b.mirror([0.86, 0.87, 0.52], [0.735, 0.71, 0.47]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.35], [0.45, 2.335], [0.7, 2.24], [0.87, 2.08], [0.965, 1.9]],
    wing: { lift: 0.03, support: { x: 0.44, shape: [[-1.98, 0.82], [-2.2, 0.83], [-2.42, 1.06], [-2.23, 1.045]] } },
    plate: [[-2.17, 0.98], [-2.17, 1.06], [-2.55, 1.11], [-2.55, 0.98]],
    diffuser: { end: -2.35, high: 0.23, wide: 0.78 },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
