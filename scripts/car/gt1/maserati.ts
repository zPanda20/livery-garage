import type { Detail, Node, P } from '../mesh';
import { front, rear, side } from '../class1/views';
import { disc, tube } from '../lmp900/parts';
import { assemble, underside } from './chassis';
import { Shell, type GtSpec } from './shell';

/**
 * The Maserati MC12 GT1 of 2004 to 2010: a long low nose between two high wings with teardrop lamps, rows of slits over the
 * wheels, a small round cabin with a snorkel, and a very long flat tail that spreads out at its end.
 */
const SPEC: GtSpec = {
  lines: {
    sill: [[1.85, 0.93], [1.0, 0.97], [0.0, 0.96], [-0.9, 0.97], [-1.85, 0.95]],
    belt: [[1.85, 0.96], [1.36, 0.985], [0.95, 0.965], [0.5, 0.93], [0.1, 0.935], [-0.5, 0.965], [-0.9, 0.985], [-1.29, 0.995], [-1.85, 0.985]],
    beltY: [[1.85, 0.38], [0.9, 0.48], [0.0, 0.5], [-0.8, 0.56], [-1.85, 0.56]],
    edge: [[1.85, 0.905], [1.36, 0.935], [0.95, 0.91], [0.5, 0.885], [0.0, 0.89], [-0.5, 0.92], [-1.29, 0.95], [-1.85, 0.95]],
    edgeY: [[1.85, 0.59], [1.6, 0.695], [1.36, 0.745], [1.05, 0.72], [0.7, 0.66], [0.2, 0.645], [-0.4, 0.69], [-0.9, 0.765], [-1.25, 0.79], [-1.6, 0.795], [-1.85, 0.8]],
    crestX: [[1.85, 0.79], [1.36, 0.8], [0.9, 0.8], [0.3, 0.83], [-0.5, 0.84], [-1.29, 0.85], [-1.85, 0.86]],
    crestY: [[1.85, 0.645], [1.6, 0.752], [1.36, 0.802], [1.05, 0.775], [0.7, 0.702], [0.2, 0.678], [-0.4, 0.722], [-0.9, 0.808], [-1.25, 0.838], [-1.6, 0.84], [-1.85, 0.842]],
    innerX: [[1.85, 0.49], [1.36, 0.53], [0.9, 0.62], [0.5, 0.71], [0.0, 0.72], [-0.6, 0.66], [-1.2, 0.52], [-1.85, 0.46]],
    innerY: [[1.85, 0.53], [1.6, 0.595], [1.36, 0.642], [0.9, 0.69], [0.5, 0.69], [0.0, 0.69], [-0.6, 0.73], [-1.2, 0.77], [-1.85, 0.79]],
    middle: [[1.85, 0.555], [1.6, 0.62], [1.36, 0.675], [0.9, 0.75], [0.5, 0.77], [-0.6, 0.77], [-1.2, 0.785], [-1.85, 0.795]],
  },
  at: [1.85, 0.94, 0.86, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.82, -1.75, -1.85],
  keep: [1.85, 0.7, 0.3, -0.15, -0.6, -1.85],
  // A flat pointed snout with the grille low in it.
  nose: [
    [[0, 0.1, 2.3], [0, 0.17, 2.335], [0, 0.34, 2.325], [0, 0.41, 2.25], [0, 0.465, 2.12]],
    [[0.22, 0.1, 2.29], [0.22, 0.17, 2.325], [0.22, 0.34, 2.313], [0.22, 0.408, 2.238], [0.2, 0.463, 2.11]],
    [[0.44, 0.1, 2.255], [0.44, 0.17, 2.288], [0.44, 0.335, 2.272], [0.43, 0.405, 2.2], [0.4, 0.462, 2.08]],
    [[0.63, 0.1, 2.19], [0.635, 0.18, 2.215], [0.63, 0.335, 2.195], [0.62, 0.42, 2.13], [0.58, 0.48, 2.035]],
    [[0.78, 0.1, 2.09], [0.79, 0.19, 2.11], [0.785, 0.34, 2.09], [0.765, 0.44, 2.035], [0.72, 0.52, 1.965]],
    [[0.88, 0.1, 1.97], [0.895, 0.21, 1.98], [0.89, 0.36, 1.97], [0.86, 0.47, 1.94], [0.81, 0.572, 1.895]],
  ],
  // The tail spreads and turns up into a thin edge. Under it the back is hollow and black.
  tail: [
    [[0, 0.32, -2.2], [0, 0.5, -2.24], [0, 0.6, -2.25], [0, 0.7, -2.27], [0, 0.81, -2.33]],
    [[0.32, 0.32, -2.2], [0.32, 0.5, -2.24], [0.32, 0.6, -2.25], [0.32, 0.7, -2.27], [0.32, 0.812, -2.33]],
    [[0.62, 0.32, -2.2], [0.62, 0.5, -2.235], [0.62, 0.6, -2.245], [0.62, 0.7, -2.265], [0.62, 0.825, -2.33]],
    [[0.86, 0.2, -2.21], [0.87, 0.42, -2.225], [0.87, 0.58, -2.235], [0.87, 0.71, -2.255], [0.86, 0.85, -2.325]],
    [[0.95, 0.14, -2.17], [0.965, 0.4, -2.185], [0.97, 0.57, -2.195], [0.97, 0.71, -2.215], [0.96, 0.85, -2.28]],
  ],
  foot: [[0, 0.98], [0.26, 0.94], [0.49, 0.82], [0.64, 0.64], [0.715, 0.4]],
  roof: [
    [0.1, [0.655, 0.9], [0.5, 1.04], 1.082],
    [-0.1, [0.655, 0.915], [0.505, 1.065], 1.108],
    [-0.35, [0.63, 0.92], [0.49, 1.065], 1.112],
    [-0.65, [0.565, 0.905], [0.44, 1.03], 1.082],
    [-1.0, [0.48, 0.875], [0.37, 0.965], 1.012],
    [-1.4, [0.4, 0.84], [0.3, 0.885], 0.918],
    [-1.8, [0.36, 0.8], [0.26, 0.812], 0.825],
  ],
  hidden: [0.45, -1.2],
};

export function maserati(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.69 && p[0] < 0.73;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // One window that ends in a point, and a dark triangle in the pillar behind it.
  b.glass({ ...side, shape: [[0.32, 0.735], [0.08, 0.985], [-0.12, 1.02], [-0.33, 1.005], [-0.52, 0.8], [-0.2, 0.745]], zone: cabin });

  // The grille: low, wide and round at its ends, with the trident on a bar in the middle.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0, 0.15], [0.47, 0.15], [0.56, 0.18], [0.585, 0.24], [0.55, 0.3], [0.45, 0.335], [0, 0.345]] });
  if (near) {
    for (const y of [0.185, 0.22, 0.255, 0.29]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0.09, y], [0.52, y], [0.52, y + 0.009], [0.09, y + 0.009]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0, 0.155], [0.085, 0.155], [0.095, 0.338], [0, 0.342]] });
  }
  // Teardrop lamps that climb the wings: drawn from above, as the wing leans back there.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.6 && p[1] > 0.35 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.016, shape: [[0.68, 2.06], [0.79, 1.985], [0.865, 1.88], [0.86, 1.77], [0.79, 1.73], [0.69, 1.8], [0.63, 1.92], [0.62, 2.03]] });
  for (const [x, z, r] of [[0.715, 1.94, 0.052], [0.79, 1.83, 0.045]]) {
    if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.006, shape: disc(x, z, r, 10) });
    m.sticker({ ...wing, on: ['Dark', ...(near ? [] : (['Paint'] as const))], mat: 'Headlight', depth: near ? 0.011 : 0.008, shape: disc(x, z, r * 0.75, near ? 10 : 6) });
  }

  // The slits of the MC12: long slanted ones beside the bonnet, short ones over every wheel, and down the engine cover.
  b.louvres([[0.44, 1.62], [0.56, 1.02]], [[0.66, 1.5], [0.7, 0.92]], 6, 0.42);
  b.louvres([[0.75, 1.56], [0.75, 1.14]], [[0.89, 1.54], [0.89, 1.12]], 8);
  b.louvres([[0.76, -1.08], [0.78, -1.5]], [[0.91, -1.08], [0.92, -1.5]], 7);
  b.louvres([[0.1, -0.78], [0.07, -1.72]], [[0.33, -0.86], [0.24, -1.74]], 9, 0.2, (p) => p[1] > 0.8 && p[0] < 0.42);

  // The tail: a wide black grille from lamp to lamp, and two round lights in each corner.
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0, 0.43], [0.72, 0.43], [0.76, 0.5], [0.76, 0.68], [0.72, 0.75], [0, 0.755]] });
  if (near) for (const y of [0.49, 0.55, 0.61, 0.67]) m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.015, shape: [[0.1, y], [0.74, y], [0.74, y + 0.012], [0.1, y + 0.012]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.012, shape: [[0.79, 0.52], [0.93, 0.52], [0.93, 0.74], [0.79, 0.74]] });
  for (const y of [0.68, 0.575]) m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.01 : 0.006, shape: disc(0.86, y, 0.045, near ? 10 : 6) });

  // The black opening in the flank ahead of the rear wheel, and the gap behind the front one.
  b.cut({ ...side, mat: 'Dark', depth: 0.07, shape: [[0.95, 0.17], [0.88, 0.17], [0.8, 0.42], [0.84, 0.58], [0.95, 0.6]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.07, shape: [[-0.52, 0.2], [-0.76, 0.2], [-0.8, 0.44], [-0.76, 0.62], [-0.58, 0.6], [-0.5, 0.5]], zone: flank });
  if (near) {
    for (const z of [-0.58, -0.66, -0.74]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[z, 0.21], [z - 0.02, 0.21], [z - 0.02, 0.6], [z, 0.6]], zone: flank });
    b.lines([[[0.66, 0.2], [0.6, 0.62]], [[-0.44, 0.2], [-0.42, 0.66]], [[0.66, 0.2], [-0.44, 0.2]]]);
    // The snorkel on the roof: a round trumpet that grows out of the engine cover.
    const ring = (z: number, x: number, y0: number, y1: number): P[] => [[0, y0, z], [x, y0, z], [x * 0.95, (y0 + y1) / 2 + 0.01, z], [x * 0.6, y1, z], [0, y1 + 0.004, z]];
    const rows = [ring(-0.06, 0.13, 1.095, 1.162), ring(-0.35, 0.13, 1.09, 1.166), ring(-0.75, 0.105, 1.04, 1.11), ring(-1.2, 0.06, 0.95, 0.985)];
    for (let i = 1; i < rows.length; i++) for (let k = 2; k < 5; k++) m.face('Paint', [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]], { from: [0, 1.0, -0.4] });
    m.face('Dark', rows[0], { dir: [0, 0, 1] });
    m.face('Paint', rows[3], { dir: [0, 0, -1] });
    // Two small fins on each corner of the nose.
    for (const y of [0.2, 0.3]) m.plate('Trim', [[0.865, y - 0.03, 2.02], [0.95, y - 0.01, 1.95], [0.985, y + 0.035, 1.8], [0.95, y + 0.035, 1.8]], [0, 0.012, 0]);
    // The two pipes at the back.
    for (const x of [0.2]) {
      m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: disc(x, 0.47, 0.045, 10) });
      m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(x, 0.47, 0.035, 10) });
    }
  }
  b.mirror([0.86, 0.86, 0.46], [0.72, 0.7, 0.42]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.35], [0.42, 2.31], [0.68, 2.22], [0.86, 2.07], [0.965, 1.9]],
    wing: { lift: 0.03, support: { x: 0.5, shape: [[-1.98, 0.8], [-2.26, 0.81], [-2.44, 1.06], [-2.24, 1.045]], mat: 'Paint2' } },
    plate: [[-2.17, 0.94], [-2.17, 1.06], [-2.55, 1.1], [-2.55, 0.94]],
    diffuser: { end: -2.35, high: 0.34, wide: 0.84 },
  });
  const whole = m.mirrored();
  if (near) tube(whole, 'Trim', [[0, 1.0, -0.98], [0, 1.17, -1.02]], [0.008, 0.008]);
  return assemble(whole, detail, 'dark');
}
