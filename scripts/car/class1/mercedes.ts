import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The AMG GT in Class 1 dress, after the Black Series: a very long bonnet between round wings, an upright nose that is all
 * grille, the cabin far back and a roof that runs down in one curve to a low, round tail.
 */
const SPEC: ShellSpec = {
  corner: 0.7,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.82], [1.04, 0.79], [0.7, 0.79], [-0.58, 0.8], [-0.95, 0.83], [-1.5, 0.82], [-1.93, 0.79]],
    crestY: [[1.93, 0.752], [1.76, 0.812], [1.62, 0.836], [1.3, 0.836], [1.04, 0.79], [0.2, 0.75], [-0.58, 0.786], [-0.95, 0.872], [-1.2, 0.896], [-1.5, 0.884], [-1.93, 0.812]],
    innerX: [[1.93, 0.46], [1.62, 0.5], [1.3, 0.56], [1.04, 0.62], [0.6, 0.7], [0.3, 0.765], [-0.7, 0.765], [-1.1, 0.68], [-1.6, 0.58], [-1.93, 0.54]],
    innerY: [[1.93, 0.71], [1.62, 0.752], [1.3, 0.772], [1.04, 0.774], [0.6, 0.768], [0.2, 0.762], [-0.58, 0.79], [-1.0, 0.828], [-1.6, 0.836], [-1.93, 0.818]],
    middleY: [[1.93, 0.742], [1.62, 0.778], [1.3, 0.794], [1.04, 0.798], [0.6, 0.792], [-1.0, 0.836], [-1.93, 0.828]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.736], [0.2, 0.72], [-0.58, 0.752]], hem: 0.845 },
  nose: [
    [[0, 0.075, 2.43], [0, 0.2, 2.46], [0, 0.4, 2.484], [0, 0.585, 2.465], [0, 0.668, 2.33]],
    [[0.3, 0.075, 2.39], [0.3, 0.2, 2.418], [0.3, 0.4, 2.44], [0.29, 0.58, 2.415], [0.27, 0.662, 2.285]],
    [[0.58, 0.075, 2.3], [0.58, 0.2, 2.322], [0.58, 0.4, 2.32], [0.55, 0.555, 2.275], [0.5, 0.645, 2.17]],
    [[0.82, 0.075, 2.19], [0.82, 0.2, 2.2], [0.82, 0.4, 2.18], [0.8, 0.575, 2.1], [0.755, 0.68, 2.005]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.935, 0.63, 1.99], [0.865, 0.715, 1.95]],
  ],
  tail: [
    [[0, 0.36, -2.165], [0, 0.48, -2.19], [0, 0.62, -2.205], [0, 0.745, -2.165], [0, 0.842, -2.21]],
    [[0.34, 0.36, -2.155], [0.34, 0.48, -2.18], [0.34, 0.62, -2.192], [0.34, 0.742, -2.15], [0.34, 0.838, -2.19]],
    [[0.62, 0.36, -2.1], [0.62, 0.48, -2.125], [0.62, 0.62, -2.13], [0.61, 0.738, -2.088], [0.58, 0.826, -2.11]],
    [[0.84, 0.14, -2.02], [0.84, 0.46, -2.045], [0.84, 0.62, -2.045], [0.82, 0.736, -2.015], [0.76, 0.81, -2.02]],
    [[0.945, 0.13, -1.97], [0.945, 0.43, -1.985], [0.945, 0.62, -1.985], [0.915, 0.75, -1.965], [0.84, 0.802, -1.965]],
  ],
  roof: [
    [-0.1, 0.565, 1.078, 1.12],
    [-0.42, 0.58, 1.102, 1.146],
    [-0.78, 0.56, 1.082, 1.132],
    [-1.14, 0.51, 1.018, 1.078],
    [-1.48, 0.45, 0.94, 0.992],
    [-1.84, 0.39, 0.846, 0.872],
  ],
  screen: { foot: [[0, 0.79, 0.7], [0.4, 0.78, 0.63], [0.72, 0.745, 0.43]], pillar: 0.25 },
  hidden: [0.42, -1.0],
};

/** Half of the grille's outline: a wide oval, widest below its middle. */
const GRILLE: Pt[] = [[0, 0.185], [0.42, 0.185], [0.54, 0.215], [0.612, 0.285], [0.6, 0.365], [0.53, 0.468], [0.43, 0.538], [0.28, 0.572], [0, 0.578]];
/** How high the grille's edge stands `x` from the middle, on its upper or its lower side. */
const edge = (x: number, side: Pt[]) => {
  const i = Math.max(1, side.findIndex(([u]) => u >= x));
  const [[x0, y0], [x1, y1]] = [side[i - 1], side[i]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
};
const [UNDER, OVER] = [GRILLE.slice(0, 4), GRILLE.slice(3).reverse()];

export function mercedes(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  b.windscreen();
  b.glass({ ...side, shape: [[0.28, 0.784], [-0.13, 1.052], [-0.42, 1.076], [-0.68, 1.063], [-0.74, 0.812]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.8, 0.822], [-0.74, 1.058], [-0.92, 1.03], [-1.24, 0.94], [-1.2, 0.885], [-1.04, 0.85]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.84], [0.47, -0.88], [0.37, -1.72], [0, -1.75]], zone: (p) => p[1] > 0.86 && p[0] < 0.55 });

  // The face: the oval grille with its upright bars, a painted lip under it, and the black mouth down to the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: GRILLE });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0, 0.076], [0.62, 0.076], [0.6, 0.12], [0.5, 0.142], [0, 0.142]] });
  const w = near ? 0.011 : 0.02;
  for (let x = near ? 0.038 : 0.09; x < 0.57; x += near ? 0.075 : 0.18)
    m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: near ? 0.055 : 0.006, shape: [[x - w, edge(x, UNDER) + 0.012], [x + w, edge(x, UNDER) + 0.012], [x + w, edge(x, OVER) - 0.012], [x - w, edge(x, OVER) - 0.012]] });
  // An opening beside the grille that climbs to the corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.67, 0.285], [0.9, 0.285], [0.925, 0.45], [0.86, 0.43], [0.7, 0.345]] });

  // Lamps that sweep up over the wings, with a bright brow and two lights under it.
  b.cut({ ...front, mat: 'Dark', depth: 0.025, shape: [[0.6, 0.462], [0.72, 0.455], [0.88, 0.52], [0.945, 0.6], [0.93, 0.69], [0.8, 0.645], [0.66, 0.55]] });
  const light = (shape: Pt[], proud = 0.016) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? proud : 0.006, shape });
  const brow: Pt[][] = [[[0.622, 0.482], [0.65, 0.482], [0.69, 0.54], [0.672, 0.557]], [[0.69, 0.54], [0.8, 0.612], [0.8, 0.636], [0.672, 0.557]], [[0.8, 0.612], [0.922, 0.654], [0.92, 0.678], [0.8, 0.636]]];
  for (const part of brow) light(part);
  if (near) {
    light([[0.73, 0.492], [0.785, 0.508], [0.795, 0.553], [0.74, 0.527]]);
    light([[0.83, 0.528], [0.88, 0.552], [0.887, 0.597], [0.84, 0.574]]);
  }

  // The tail: slim lamps that run to a point towards the middle, a slit in each corner, and a wide split pipe on each side.
  b.cut({ ...rear, mat: 'Dark', depth: 0.018, shape: [[0.29, 0.69], [0.5, 0.63], [0.8, 0.602], [0.938, 0.612], [0.925, 0.735], [0.6, 0.737], [0.35, 0.727]] });
  const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.008, shape });
  red([[0.325, 0.694], [0.52, 0.691], [0.922, 0.691], [0.917, 0.723], [0.6, 0.726], [0.36, 0.718]]);
  red([[0.5, 0.644], [0.8, 0.616], [0.928, 0.625], [0.923, 0.672], [0.46, 0.672]]);
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.85, 0.36], [0.915, 0.4], [0.935, 0.57], [0.88, 0.54]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.57, 0.36], [0.54, 0.47], [0.24, 0.5], [0, 0.5]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.835, 0.13], [0.835, 0.34], [0.55, 0.34]] });

  // Wide vents at the back of the bonnet, on both sides of its raised middle.
  b.vent([[0.19, 1.52], [0.5, 1.62], [0.62, 0.76], [0.23, 0.86]], 3);

  if (near) {
    const pipe = (from: number, to: number, e: number): Pt[] => [[from + 0.02 + e, 0.372 + e], [to - e, 0.372 + e], [to - 0.02 - e, 0.462 - e], [from + e, 0.462 - e]];
    m.sticker({ ...rear, on: ['Trim'], mat: 'Steel', depth: 0.035, shape: pipe(0.3, 0.54, 0) });
    for (const [from, to] of [[0.302, 0.424], [0.418, 0.538]]) m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: pipe(from, to, 0.012) });
    // The gill behind the front wheel, with three blades across it.
    const low = (p: P) => p[1] < 0.8;
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.9, 0.4], [0.84, 0.4], [0.72, 0.685], [0.86, 0.685]], zone: low });
    for (const y of [0.5, 0.57, 0.64]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.028, shape: stroke([0.9, y], [0.72, y + 0.015], 0.014), zone: low });
    // Two fins on each corner of the nose.
    for (const y of [0.3, 0.46]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.5, rear: -0.55, low: 0.4, high: 0.712 }, mirror: 0.26 });
  }
  underside(m, detail, { z: -1.88, y: 0.84 });
  return assemble(m, detail);
}
