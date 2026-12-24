import type { Detail, Node, P } from '../mesh';
import { front, rear, side, stroke } from './body';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** A Mazda road coupe in Class 1 dress: a wide cabin that takes up half the car, a flat bonnet, a fast roofline. */
const SPEC: ShellSpec = {
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.8], [1.04, 0.79], [0.7, 0.8], [-0.58, 0.8], [-0.95, 0.86], [-1.5, 0.87], [-1.93, 0.86]],
    crestY: [[1.93, 0.72], [1.76, 0.78], [1.62, 0.805], [1.3, 0.806], [1.04, 0.768], [0.2, 0.742], [-0.58, 0.768], [-0.95, 0.832], [-1.2, 0.846], [-1.5, 0.842], [-1.93, 0.808]],
    innerX: [[1.93, 0.5], [1.04, 0.62], [0.7, 0.745], [0.4, 0.775], [-0.6, 0.775], [-1.0, 0.73], [-1.5, 0.62], [-1.93, 0.56]],
    innerY: [[1.93, 0.678], [1.62, 0.706], [1.3, 0.727], [1.04, 0.738], [0.7, 0.742], [0.2, 0.745], [-0.58, 0.778], [-1.0, 0.806], [-1.93, 0.826]],
    middleY: [[1.93, 0.698], [1.62, 0.728], [1.3, 0.75], [1.04, 0.764], [0.7, 0.77], [-1.0, 0.815], [-1.93, 0.836]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.875]], y: [[1.02, 0.728], [0.2, 0.718], [-0.58, 0.742]], hem: 0.845 },
  nose: [
    [[0, 0.075, 2.42], [0, 0.22, 2.43], [0, 0.42, 2.45], [0, 0.585, 2.45], [0, 0.61, 2.39]],
    [[0.36, 0.075, 2.4], [0.36, 0.22, 2.41], [0.36, 0.42, 2.425], [0.36, 0.585, 2.42], [0.36, 0.612, 2.36]],
    [[0.645, 0.075, 2.33], [0.645, 0.22, 2.34], [0.645, 0.42, 2.34], [0.645, 0.59, 2.32], [0.62, 0.622, 2.24]],
    [[0.885, 0.075, 2.22], [0.885, 0.22, 2.225], [0.885, 0.42, 2.21], [0.88, 0.61, 2.17], [0.83, 0.645, 2.1]],
    [[0.955, 0.075, 2.07], [0.955, 0.22, 2.07], [0.955, 0.42, 2.06], [0.945, 0.635, 2.03], [0.88, 0.69, 1.97]],
  ],
  tail: [
    [[0, 0.36, -2.17], [0, 0.45, -2.18], [0, 0.66, -2.2], [0, 0.775, -2.17], [0, 0.85, -2.218]],
    [[0.34, 0.36, -2.165], [0.34, 0.45, -2.175], [0.34, 0.66, -2.195], [0.34, 0.775, -2.165], [0.34, 0.85, -2.212]],
    [[0.62, 0.36, -2.14], [0.62, 0.45, -2.15], [0.62, 0.66, -2.17], [0.62, 0.775, -2.14], [0.61, 0.848, -2.18]],
    [[0.86, 0.14, -2.08], [0.86, 0.44, -2.09], [0.86, 0.65, -2.1], [0.85, 0.775, -2.07], [0.8, 0.838, -2.09]],
    [[0.95, 0.13, -2.0], [0.95, 0.43, -2.005], [0.95, 0.64, -2.005], [0.935, 0.775, -1.985], [0.88, 0.815, -1.985]],
  ],
  roof: [
    [0.14, 0.592, 1.088, 1.122],
    [-0.25, 0.605, 1.106, 1.143],
    [-0.62, 0.59, 1.09, 1.136],
    [-1.02, 0.55, 1.03, 1.082],
    [-1.4, 0.49, 0.945, 0.988],
    [-1.78, 0.45, 0.86, 0.882],
  ],
  screen: { foot: [[0, 0.765, 0.93], [0.4, 0.758, 0.87], [0.725, 0.735, 0.68]], pillar: 0.5 },
  hidden: [0.66, -1.0],
};

export function mazda(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.755 && p[0] < 0.785;
  // The windscreen, with a strip across its top for the series.
  const screen = (p: P) => p[2] < 1 && p[2] > 0.06 && inCabin(p);
  b.cut({ axis: 2, mat: 'Strip', depth: 0, shape: [[0, 1.045], [0.61, 1.025], [0.57, 1.08], [0, 1.114]], zone: screen });
  b.glass({ axis: 2, shape: [[0, 0.782], [0.715, 0.768], [0.609, 1.025], [0, 1.045]], zone: screen });
  b.glass({ ...side, shape: [[0.54, 0.768], [0.11, 1.06], [-0.25, 1.08], [-0.4, 1.08], [-0.42, 0.792]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.47, 0.794], [-0.45, 1.078], [-0.65, 1.064], [-1.08, 0.975], [-1.02, 0.84]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.8], [0.47, -0.84], [0.4, -1.64], [0, -1.64]], zone: (p) => p[1] > 0.87 && p[0] < 0.55 });

  // The face. A Mazda's shield of a grille, down to the splitter; its bright edge runs out under long, sharp lamps.
  b.cut({ ...front, mat: 'Steel', depth: 0, shape: [[0, 0.2], [0.43, 0.2], [0.5, 0.33], [0.58, 0.535], [0.53, 0.552], [0, 0.56]] });
  b.cut({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.09, shape: [[0, 0.19], [0.41, 0.19], [0.475, 0.335], [0.538, 0.522], [0, 0.538]] });
  b.cut({ ...front, mat: 'Dark', on: ['Paint', 'Steel'], depth: 0.09, shape: [[0, 0.09], [0.645, 0.09], [0.635, 0.205], [0.53, 0.245], [0, 0.245]] });
  b.cut({ ...front, mat: 'Steel', depth: 0, shape: [[0.53, 0.5525], [0.581, 0.535], [0.94, 0.572], [0.94, 0.584]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: [[0.55, 0.555], [0.945, 0.586], [0.935, 0.71], [0.66, 0.628]] });
  m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: [[0.61, 0.567], [0.93, 0.595], [0.925, 0.645], [0.67, 0.6]] });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: [[0.76, 0.632], [0.922, 0.66], [0.918, 0.684], [0.78, 0.645]] });
  // The ducts beside it. The corner below stays smooth, for a logo.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.6, 0.33], [0.87, 0.36], [0.87, 0.44], [0.645, 0.45]] });

  // The tail: one line of light that swells into a long swept wedge at each end.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.7], [0.36, 0.7], [0.36, 0.765], [0, 0.765]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.36, 0.7], [0.935, 0.665], [0.935, 0.785], [0.36, 0.765]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.722], [0.36, 0.722], [0.36, 0.745], [0, 0.745]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0.36, 0.722], [0.925, 0.682], [0.925, 0.73], [0.36, 0.745]] });
  if (near) m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0.58, 0.752], [0.925, 0.746], [0.925, 0.768], [0.58, 0.758]] });
  // Below it the black starts, with the red edge.
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.84, 0.36], [0.6, 0.5], [0, 0.515]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.36], [0.55, 0.36]] });

  if (near) {
    m.sticker({ ...rear, on: ['Paint'], mat: 'Taillight', depth: 0.006, shape: stroke([0, 0.524], [0.606, 0.509], 0.016) });
    m.sticker({ ...rear, on: ['Paint'], mat: 'Taillight', depth: 0.006, shape: stroke([0.606, 0.509], [0.856, 0.363], 0.016) });
    // Two big outlets in the bonnet, against the windscreen.
    const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.6;
    m.inlay({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.3, 1.42], [0.5, 1.36], [0.56, 1.0], [0.4, 1.05]], zone: bonnet });
    // The scoop in front of the rear wheel.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.74], [-0.61, 0.72]], zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose.
    for (const y of [0.3, 0.47]) m.plate('Trim', [[0.94, y - 0.02, 2.1], [0.985 - 0.015, y - 0.015, 2.06], [0.974, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.68, rear: -0.5, low: 0.4, high: 0.71 }, mirror: 0.5 });
  }
  underside(m, detail, { z: -1.78, y: 0.82 });
  return assemble(m, detail);
}
