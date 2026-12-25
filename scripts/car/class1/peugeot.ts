import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** A three-box road coupe in Class 1 dress: a pointed nose that leans back, a long bonnet, the cabin set back, and a boot with a lip. */
const SPEC: ShellSpec = {
  corner: 0.725,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.84], [1.04, 0.81], [0.7, 0.8], [-0.58, 0.8], [-0.95, 0.85], [-1.5, 0.87], [-1.93, 0.87]],
    crestY: [[1.93, 0.745], [1.76, 0.786], [1.62, 0.806], [1.3, 0.808], [1.04, 0.772], [0.2, 0.752], [-0.58, 0.775], [-0.95, 0.832], [-1.2, 0.848], [-1.5, 0.845], [-1.93, 0.83]],
    innerX: [[1.93, 0.5], [1.3, 0.64], [0.9, 0.68], [0.55, 0.75], [0.3, 0.775], [-0.7, 0.775], [-1.1, 0.73], [-1.6, 0.66], [-1.93, 0.6]],
    innerY: [[1.93, 0.668], [1.62, 0.712], [1.3, 0.74], [1.04, 0.75], [0.6, 0.755], [0.2, 0.76], [-0.58, 0.782], [-1.0, 0.805], [-1.93, 0.822]],
    middleY: [[1.93, 0.71], [1.62, 0.745], [1.3, 0.762], [1.04, 0.773], [0.6, 0.78], [-1.0, 0.812], [-1.93, 0.83]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.875]], y: [[1.02, 0.732], [0.2, 0.726], [-0.58, 0.746]], hem: 0.845 },
  nose: [
    [[0, 0.075, 2.43], [0, 0.22, 2.462], [0, 0.4, 2.47], [0, 0.585, 2.4], [0, 0.645, 2.27]],
    [[0.3, 0.075, 2.39], [0.3, 0.22, 2.418], [0.3, 0.4, 2.42], [0.29, 0.578, 2.345], [0.28, 0.637, 2.215]],
    [[0.54, 0.075, 2.325], [0.54, 0.22, 2.35], [0.54, 0.4, 2.345], [0.52, 0.562, 2.265], [0.5, 0.618, 2.14]],
    [[0.82, 0.075, 2.21], [0.82, 0.22, 2.22], [0.82, 0.42, 2.2], [0.8, 0.625, 2.105], [0.77, 0.69, 2.02]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.665, 1.995], [0.87, 0.725, 1.955]],
  ],
  tail: [
    [[0, 0.36, -2.19], [0, 0.45, -2.19], [0, 0.62, -2.18], [0, 0.78, -2.15], [0, 0.872, -2.218]],
    [[0.34, 0.36, -2.185], [0.34, 0.45, -2.185], [0.34, 0.62, -2.175], [0.34, 0.78, -2.145], [0.34, 0.872, -2.212]],
    [[0.62, 0.36, -2.16], [0.62, 0.45, -2.16], [0.62, 0.62, -2.15], [0.62, 0.78, -2.12], [0.61, 0.868, -2.18]],
    [[0.86, 0.14, -2.09], [0.86, 0.44, -2.095], [0.86, 0.62, -2.085], [0.85, 0.785, -2.055], [0.8, 0.852, -2.08]],
    [[0.95, 0.13, -2.0], [0.95, 0.43, -2.005], [0.95, 0.64, -2.0], [0.935, 0.78, -1.98], [0.88, 0.826, -1.98]],
  ],
  roof: [
    [-0.02, 0.59, 1.084, 1.12],
    [-0.38, 0.605, 1.108, 1.144],
    [-0.8, 0.59, 1.09, 1.134],
    [-1.18, 0.55, 1.02, 1.072],
    [-1.46, 0.515, 0.925, 0.962],
    [-1.68, 0.49, 0.84, 0.856],
  ],
  screen: { foot: [[0, 0.774, 0.8], [0.4, 0.768, 0.74], [0.72, 0.745, 0.54]], pillar: 0.36 },
  hidden: [0.52, -1.0],
};

export function peugeot(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  b.windscreen();
  b.glass({ ...side, shape: [[0.39, 0.782], [-0.05, 1.058], [-0.38, 1.083], [-0.52, 1.08], [-0.54, 0.8]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.6, 0.802], [-0.58, 1.076], [-0.8, 1.066], [-1.14, 0.99], [-1.24, 0.86], [-1.1, 0.832]], zone: inCabin });

  b.glass({ axis: 1, shape: [[0, -1.2], [0.49, -1.22], [0.45, -1.62], [0, -1.62]], zone: (p) => p[1] > 0.84 && p[0] < 0.55 });

  // The face: a grille that widens downwards, with the lion in the middle, then a painted bar, then a deep mouth.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.09], [0.645, 0.09], [0.57, 0.222], [0, 0.235]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.288], [0.555, 0.275], [0.485, 0.525], [0, 0.55]] });
  /** Three slanted claws, from the outside top to the inside bottom. */
  const claws = (view: typeof front | typeof rear, mat: 'Headlight' | 'Taillight', x: number, step: number, [y0, y1]: Pt, lean: number, w: number, proud = 0.012) => {
    for (const k of [0, 1, 2]) {
      const at = x + k * step;
      m.sticker({ ...view, on: ['Dark', 'Paint'], mat, depth: near ? proud : 0.006, shape: [[at, y0 + k * 0.012], [at + w, y0 + k * 0.012], [at + w + lean, y1 + k * 0.018], [at + lean, y1 + k * 0.018]] });
    }
  };
  // Dark lamps let into the front corners, leaning the same way as the three claws of the 9X8 in them.
  b.cut({ ...front, mat: 'Dark', depth: 0.035, shape: [[0.615, 0.29], [0.85, 0.29], [0.965, 0.67], [0.73, 0.6]] });
  claws(front, 'Headlight', 0.64, 0.083, [0.315, 0.565], 0.1, 0.034, 0.03);

  // The same claws at the back, in red and taller, joined by a black band.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.64], [0.6, 0.64], [0.6, 0.765], [0, 0.765]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.016, shape: [[0.6, 0.49], [0.88, 0.49], [0.93, 0.79], [0.6, 0.77]] });
  claws(rear, 'Taillight', 0.625, 0.083, [0.505, 0.745], 0.055, 0.045);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.55, 0.36], [0.5, 0.53], [0, 0.53]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });
  // Two wide vents across the back of the bonnet.
  b.vent([[0.14, 1.34], [0.57, 1.46], [0.61, 0.8], [0.16, 0.87]], 3);

  if (near) {
    // The grille is rows of short bars that get longer towards the lamps.
    for (const [row, y] of [0.325, 0.385, 0.445, 0.5].entries())
      for (const x of [0.15, 0.27, 0.39]) {
        const w = 0.03 + x * 0.12 + row * 0.004;
        m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.03, shape: [[x, y], [x + w, y], [x + w - 0.006, y + 0.014], [x - 0.006, y + 0.014]] });
      }
    // The scoop in front of the rear wheel.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.62], [-0.61, 0.66]], zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose.
    for (const y of [0.28, 0.5]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.56, rear: -0.5, low: 0.4, high: 0.712 }, mirror: 0.36, exhaust: { x: 0.2, y: 0.44, z: -2.19 } });
  }
  underside(m, detail, { z: -1.8, y: 0.82 });
  return assemble(m, detail);
}
