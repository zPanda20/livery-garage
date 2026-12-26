import type { Detail, Node, P } from '../mesh';
import { front, rear, side } from '../class1/views';
import { disc } from '../lmp900/parts';
import { assemble, underside } from './chassis';
import { Shell, type GtSpec } from './shell';

/**
 * The Koenigsegg CCGT of 2007, the only one of its kind: a smooth white pebble with a windscreen like a visor, leaf-shaped lamps,
 * a thin slot low in the nose, a long scoop that folds out of the door, and three small round lamps on each side of the tail.
 */
const SPEC: GtSpec = {
  lines: {
    sill: [[1.85, 0.93], [1.0, 0.94], [0.5, 0.9], [-0.3, 0.92], [-0.9, 0.96], [-1.85, 0.92]],
    belt: [[1.85, 0.955], [1.36, 0.98], [0.95, 0.955], [0.5, 0.915], [0.0, 0.915], [-0.5, 0.95], [-0.9, 0.98], [-1.29, 0.99], [-1.85, 0.95]],
    beltY: [[1.85, 0.42], [0.9, 0.5], [0.0, 0.5], [-0.8, 0.58], [-1.85, 0.56]],
    edge: [[1.85, 0.89], [1.36, 0.915], [0.95, 0.89], [0.5, 0.855], [0.0, 0.85], [-0.5, 0.89], [-0.9, 0.925], [-1.29, 0.925], [-1.85, 0.87]],
    edgeY: [[1.85, 0.56], [1.6, 0.675], [1.36, 0.745], [1.0, 0.747], [0.5, 0.715], [0.0, 0.715], [-0.5, 0.76], [-0.9, 0.82], [-1.25, 0.84], [-1.6, 0.825], [-1.85, 0.79]],
    crestX: [[1.85, 0.77], [1.36, 0.78], [0.9, 0.78], [0.3, 0.79], [-0.5, 0.8], [-1.29, 0.8], [-1.85, 0.76]],
    crestY: [[1.85, 0.615], [1.6, 0.742], [1.36, 0.812], [1.0, 0.807], [0.5, 0.76], [0.0, 0.755], [-0.5, 0.81], [-0.9, 0.88], [-1.25, 0.908], [-1.6, 0.893], [-1.85, 0.855]],
    innerX: [[1.85, 0.46], [1.36, 0.51], [0.9, 0.64], [0.5, 0.735], [-0.2, 0.74], [-0.7, 0.68], [-1.2, 0.56], [-1.85, 0.48]],
    innerY: [[1.85, 0.553], [1.6, 0.617], [1.36, 0.672], [0.9, 0.752], [0.5, 0.765], [-0.2, 0.78], [-0.7, 0.835], [-1.2, 0.865], [-1.85, 0.85]],
    middle: [[1.85, 0.577], [1.6, 0.647], [1.36, 0.71], [1.0, 0.79], [0.5, 0.83], [-0.7, 0.84], [-1.2, 0.87], [-1.85, 0.86]],
  },
  at: [1.85, 0.94, 0.86, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.6, -0.8, -1.75, -1.85],
  keep: [1.85, 0.7, 0.3, -0.15, -0.6, -1.85],
  // One round face without an edge.
  nose: [
    [[0, 0.1, 2.25], [0, 0.22, 2.285], [0, 0.345, 2.31], [0, 0.43, 2.28], [0, 0.49, 2.16]],
    [[0.2, 0.1, 2.244], [0.2, 0.22, 2.278], [0.2, 0.345, 2.302], [0.2, 0.43, 2.272], [0.2, 0.49, 2.15]],
    [[0.42, 0.1, 2.215], [0.42, 0.22, 2.247], [0.42, 0.345, 2.268], [0.41, 0.43, 2.236], [0.4, 0.49, 2.115]],
    [[0.62, 0.1, 2.15], [0.62, 0.22, 2.18], [0.62, 0.345, 2.195], [0.6, 0.432, 2.16], [0.58, 0.495, 2.045]],
    [[0.785, 0.1, 2.06], [0.785, 0.22, 2.084], [0.785, 0.35, 2.09], [0.7525, 0.438, 2.052], [0.72, 0.515, 1.965]],
    [[0.89, 0.1, 1.96], [0.89, 0.22, 1.98], [0.89, 0.37, 1.972], [0.85, 0.465, 1.942], [0.81, 0.548, 1.9]],
  ],
  tail: [
    [[0, 0.3, -2.16], [0, 0.42, -2.25], [0, 0.56, -2.25], [0, 0.7, -2.2], [0, 0.845, -2.2]],
    [[0.32, 0.3, -2.155], [0.32, 0.42, -2.243], [0.32, 0.56, -2.243], [0.32, 0.7, -2.192], [0.31, 0.845, -2.19]],
    [[0.61, 0.28, -2.12], [0.62, 0.42, -2.2], [0.62, 0.56, -2.2], [0.61, 0.7, -2.155], [0.56, 0.845, -2.14]],
    [[0.79, 0.18, -2.05], [0.815, 0.41, -2.11], [0.815, 0.56, -2.105], [0.79, 0.7, -2.07], [0.72, 0.84, -2.05]],
    [[0.885, 0.1, -1.97], [0.91, 0.4, -2.0], [0.91, 0.56, -1.995], [0.875, 0.7, -1.98], [0.79, 0.825, -1.965]],
  ],
  foot: [[0, 1.12], [0.27, 1.08], [0.51, 0.95], [0.665, 0.74], [0.735, 0.42]],
  roof: [
    [0.14, [0.68, 0.935], [0.52, 1.085], 1.13],
    [-0.04, [0.68, 0.945], [0.525, 1.105], 1.152],
    [-0.3, [0.66, 0.945], [0.51, 1.105], 1.155],
    [-0.62, [0.605, 0.935], [0.47, 1.07], 1.12],
    [-1.0, [0.525, 0.915], [0.41, 1.0], 1.04],
    [-1.4, [0.455, 0.888], [0.35, 0.93], 0.955],
    [-1.8, [0.4, 0.86], [0.3, 0.87], 0.885],
  ],
  hidden: [0.55, -1.2],
  even: true,
};

export function koenigsegg(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.77 && p[0] < 0.75;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // The door's window and a thin one behind it, both leaning forward like a visor.
  b.glass({ ...side, shape: [[0.36, 0.8], [0.12, 1.02], [-0.02, 1.055], [-0.28, 1.055], [-0.42, 0.82], [0.0, 0.8]], zone: cabin });
  b.glass({ ...side, shape: [[-0.48, 0.835], [-0.34, 1.05], [-0.5, 1.03], [-0.76, 0.93], [-0.72, 0.87]], zone: cabin });

  // The slot along the bottom, the small round-ended intakes above its ends, and no grille at all.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0, 0.09], [0.45, 0.09], [0.455, 0.262], [0, 0.275]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.04, shape: [[0.57, 0.305], [0.76, 0.3], [0.79, 0.325], [0.78, 0.365], [0.59, 0.375], [0.55, 0.34]] });
  if (near) {
    // The seam between bonnet and bumper goes round the whole nose, and one on each side of the slot goes down from it.
    m.sticker({ ...front, mat: 'Dark', depth: 0.003, shape: [[0, 0.427], [0.6, 0.428], [0.6, 0.436], [0, 0.435]] });
    m.sticker({ ...front, mat: 'Dark', depth: 0.003, shape: [[0.6, 0.428], [0.9, 0.448], [0.9, 0.456], [0.6, 0.436]] });
    m.sticker({ ...front, mat: 'Dark', depth: 0.003, shape: [[0.46, 0.25], [0.467, 0.25], [0.467, 0.43], [0.46, 0.43]] });
  }
  // Leaf-shaped lamps, seen from above, with three round lights in a row.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.4 && p[1] > 0.45 };
  m.sticker({ ...wing, mat: 'Dark', depth: 0.004, shape: [[0.455, 2.115], [0.65, 2.05], [0.775, 1.94], [0.845, 1.79], [0.882, 1.45], [0.71, 1.58], [0.585, 1.735], [0.505, 1.91]] });
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Trim', depth: 0.002, shape: [[0.505, 2.055], [0.64, 2.015], [0.755, 1.915], [0.822, 1.78], [0.853, 1.54], [0.72, 1.63], [0.575, 1.83]] });
  for (const [x, z, r] of [[0.62, 1.9, 0.052], [0.715, 1.785, 0.056], [0.792, 1.67, 0.04]]) {
    if (near) m.sticker({ ...wing, on: ['Trim', 'Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, z, r * 1.2, 8, 0.8) });
    m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x, z, r * 0.78, 6, 0.8) });
  }
  b.louvres([[0.66, 1.42], [0.68, 1.06]], [[0.85, 1.42], [0.86, 1.06]], 3, 0.35);

  // The corner cut out of the wing behind the front wheel, with mesh above and a hole below.
  b.cut({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.92, 0.44], [0.78, 0.5], [0.7, 0.66], [0.92, 0.7]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.95, 0.17], [0.7, 0.17], [0.86, 0.32], [0.95, 0.33]], zone: flank });
  // The scoop: it begins as a crease at the front of the door and opens ahead of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.08, shape: [[-0.32, 0.4], [-0.6, 0.26], [-0.8, 0.3], [-0.86, 0.46], [-0.8, 0.62], [-0.6, 0.62]], zone: flank });
  if (near) b.lines([[[0.56, 0.28], [-0.32, 0.4]], [[0.3, 0.6], [-0.6, 0.62]], [[0.62, 0.2], [0.56, 0.7]], [[0.62, 0.2], [-0.5, 0.2]]]);

  // The tail: three round lamps on each side, a band of mesh with the two pipes in it, and a slot in each corner.
  for (const [x, r] of [[0.8, 0.044], [0.685, 0.05], [0.565, 0.05]]) {
    b.cut({ ...rear, mat: 'Dark', depth: 0.01, shape: disc(x, 0.755, r + 0.008, near ? 8 : 7) });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: disc(x, 0.755, r, near ? 8 : 6) });
  }
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0, 0.53], [0.8, 0.52], [0.86, 0.56], [0.84, 0.64], [0.6, 0.655], [0, 0.655]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.62, 0.42], [0.83, 0.41], [0.84, 0.45], [0.62, 0.46]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.31], [0.34, 0.31], [0.28, 0.4], [0, 0.41]] });
  if (near) {
    for (const y of [0.59]) m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.015, shape: [[0, y], [0.82, y], [0.82, y + 0.008], [0, y + 0.008]] });
    tubeEnd(b, 0.36, 0.59);
    // The dark glass strip that runs from the roof over the engine, and the small flat scoops beside it.
    m.sticker({ axis: 1, mat: 'Glass', depth: 0.004, shape: [[0, -0.42], [0.18, -0.46], [0.14, -1.45], [0, -1.5]], zone: (p) => p[1] > 0.88 && p[0] < 0.4 });
    b.louvres([[0.24, -1.05], [0.22, -1.6]], [[0.36, -1.08], [0.31, -1.62]], 3, 0.3, (p) => p[1] > 0.8 && p[0] < 0.45);
    m.plate('Trim', [[0.86, 0.18, 2.02], [0.95, 0.2, 1.95], [0.985, 0.25, 1.78], [0.93, 0.25, 1.8]], [0, 0.012, 0]);
  }
  b.mirror([0.88, 0.9, 0.5], [0.74, 0.77, 0.47]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.35], [0.42, 2.33], [0.68, 2.24], [0.86, 2.08], [0.965, 1.9]],
    wing: { lift: 0.03, support: { x: 0.22, shape: [[-1.9, 0.83], [-2.12, 0.83], [-2.42, 1.06], [-2.23, 1.045]], mat: 'Steel' } },
    plate: [[-2.17, 0.94], [-2.17, 1.06], [-2.55, 1.11], [-2.55, 0.94]],
    blade: 'Trim',
    diffuser: { end: -2.32, high: 0.21, wide: 0.7 },
  });
  return assemble(m.mirrored(), detail, 'silver');
}

/** A pipe that sticks out of the tail: a short wide tube with a dark end. */
function tubeEnd({ m }: Shell, x: number, y: number) {
  const ring = (r: number, z: number) => Array.from({ length: 8 }, (_, i): P => [x + r * Math.cos((i / 8) * 2 * Math.PI), y + r * Math.sin((i / 8) * 2 * Math.PI), z]);
  const [a, b] = [ring(0.055, -2.12), ring(0.062, -2.3)];
  for (let i = 0; i < 8; i++) m.face('Steel', [a[i], b[i], b[(i + 1) % 8], a[(i + 1) % 8]], { from: [x, y, -2.2] });
  m.face('Dark', b, { dir: [0, 0, -1] });
}
