import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { disc, pipe } from './details';
import { inside } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The Lotus Emira in Class 1 dress: a low beak between two round wings, a round cabin far forward, and a black louvred engine cover. */
const SPEC: ShellSpec = {
  corner: 0.655,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.83], [1.04, 0.79], [0.7, 0.8], [-0.4, 0.81], [-0.95, 0.85], [-1.5, 0.85], [-1.93, 0.83]],
    crestY: [[1.93, 0.71], [1.76, 0.805], [1.62, 0.844], [1.3, 0.852], [1.04, 0.8], [0.6, 0.748], [0.2, 0.736], [-0.4, 0.78], [-0.95, 0.892], [-1.2, 0.914], [-1.5, 0.906], [-1.93, 0.872]],
    innerX: [[1.93, 0.5], [1.62, 0.53], [1.3, 0.58], [1.04, 0.66], [0.84, 0.74], [0.4, 0.775], [-0.5, 0.765], [-1.0, 0.66], [-1.5, 0.53], [-1.93, 0.46]],
    innerY: [[1.93, 0.618], [1.62, 0.685], [1.3, 0.724], [1.04, 0.735], [0.8, 0.735], [0.2, 0.745], [-0.58, 0.79], [-1.0, 0.83], [-1.93, 0.868]],
    middleY: [[1.93, 0.645], [1.62, 0.706], [1.3, 0.748], [1.04, 0.762], [0.8, 0.768], [-1.0, 0.842], [-1.93, 0.88]],
  },
  door: { x: [[1.02, 0.872], [-0.58, 0.888]], y: [[1.02, 0.73], [0.2, 0.712], [-0.58, 0.754]], hem: 0.838 },
  nose: [
    [[0, 0.075, 2.42], [0, 0.2, 2.456], [0, 0.34, 2.488], [0, 0.445, 2.476], [0, 0.53, 2.32]],
    [[0.3, 0.075, 2.39], [0.3, 0.2, 2.42], [0.3, 0.34, 2.45], [0.3, 0.45, 2.432], [0.28, 0.532, 2.27]],
    [[0.58, 0.075, 2.31], [0.58, 0.2, 2.332], [0.58, 0.35, 2.345], [0.57, 0.465, 2.31], [0.54, 0.545, 2.17]],
    [[0.82, 0.075, 2.2], [0.82, 0.2, 2.212], [0.82, 0.38, 2.2], [0.81, 0.52, 2.13], [0.76, 0.592, 2.04]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.592, 2.0], [0.86, 0.655, 1.955]],
  ],
  // A thin lip over a hollow band, and a full round bumper that tucks in towards the black below.
  tail: [
    [[0, 0.36, -2.13], [0, 0.52, -2.19], [0, 0.66, -2.2], [0, 0.8, -2.13], [0, 0.896, -2.216]],
    [[0.34, 0.36, -2.125], [0.34, 0.52, -2.182], [0.34, 0.66, -2.188], [0.34, 0.8, -2.12], [0.34, 0.896, -2.202]],
    [[0.62, 0.36, -2.1], [0.62, 0.52, -2.15], [0.62, 0.66, -2.148], [0.62, 0.8, -2.08], [0.6, 0.89, -2.148]],
    [[0.85, 0.14, -2.04], [0.85, 0.5, -2.08], [0.85, 0.66, -2.068], [0.84, 0.79, -2.01], [0.78, 0.872, -2.055]],
    [[0.95, 0.13, -1.985], [0.95, 0.48, -1.995], [0.95, 0.65, -1.985], [0.935, 0.78, -1.955], [0.86, 0.862, -1.97]],
  ],
  roof: [
    [0.22, 0.56, 1.068, 1.1],
    [-0.12, 0.58, 1.108, 1.146],
    [-0.5, 0.565, 1.088, 1.134],
    [-0.95, 0.51, 1.015, 1.066],
    [-1.4, 0.44, 0.935, 0.985],
    [-1.84, 0.385, 0.885, 0.905],
  ],
  screen: { foot: [[0, 0.77, 1.08], [0.4, 0.762, 1.01], [0.72, 0.738, 0.78]], pillar: 0.6 },
  hidden: [0.76, -1.0],
};

/** A point on the roof or the engine cover, `up` above it. */
const cover = (x: number, z: number, up: number): P => {
  const i = Math.max(1, SPEC.roof.findIndex(([v]) => v <= z));
  const [a, b] = [SPEC.roof[i - 1], SPEC.roof[i]];
  const [, w, y, mid] = a.map((v, k) => v + ((b[k] - v) * (a[0] - z)) / (a[0] - b[0]));
  const bend = mid - (mid - y) * 0.2;
  return [x, (x < w * 0.62 ? mid + ((bend - mid) * x) / (w * 0.62) : bend + ((y - bend) * (x - w * 0.62)) / (w * 0.38)) + up, z];
};

export function lotus(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  b.windscreen();
  // One long drop of glass, split behind the door, and the black flank of the engine cover that runs on from it.
  b.glass({ ...side, shape: [[0.64, 0.768], [0.19, 1.044], [-0.12, 1.084], [-0.3, 1.074], [-0.4, 0.8]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.455, 0.812], [-0.355, 1.072], [-0.52, 1.064], [-0.95, 0.99], [-1.12, 0.945], [-0.86, 0.86]], zone: inCabin });
  if (near) b.cut({ ...side, mat: 'Trim', depth: 0.008, shape: [[-1.02, 0.906], [-1.15, 0.942], [-1.4, 0.914], [-1.72, 0.882], [-1.5, 0.872], [-1.25, 0.876]], zone: (p) => p[1] > 0.84 && p[0] < 0.62 });

  // The engine cover: a black panel from the roof down to the tail, with three wide louvres across it.
  const above = { axis: 1 as const, zone: (p: P) => p[1] > 0.87 && p[0] < 0.6 };
  b.cut({ ...above, mat: 'Trim', depth: 0.008, shape: [[0, -0.6], [0.53, -0.64], [0.48, -1.0], [0.37, -1.8], [0, -1.82]] });
  for (const z of near ? [-0.86, -1.12, -1.38] : [-0.9, -1.3]) {
    const w = 0.39 + (z + 0.88) * 0.13;
    m.sticker({ ...above, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0, z], [w, z - 0.03], [w - 0.02, z - 0.165], [0, z - 0.14]] });
    if (near) m.plate('Trim', [cover(0, z + 0.02, 0.004), cover(w, z - 0.01, 0.004), cover(w - 0.005, z - 0.07, 0.036), cover(0, z - 0.045, 0.04)], [0, -0.01, 0]);
  }

  // The face: a low wide mouth under the beak, and a round-cornered duct on each side of it.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.095], [0.4, 0.1], [0.49, 0.17], [0.52, 0.29], [0.49, 0.355], [0.4, 0.383], [0, 0.39]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.65, 0.276], [0.89, 0.276], [0.928, 0.32], [0.9, 0.405], [0.82, 0.446], [0.7, 0.438], [0.61, 0.325]] });

  // The lamps lie along the wings: slim, dark, with two bars of light one behind the other.
  const wing = { axis: 1 as const, zone: (p: P) => p[1] > 0.52 && p[1] < 0.87 && p[2] > 1.45 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.016, shape: [[0.6, 2.165], [0.82, 2.075], [0.885, 1.98], [0.885, 1.8], [0.855, 1.56], [0.8, 1.62], [0.66, 1.98]] });
  const lit = (shape: Pt[], mat: 'Headlight' | 'Steel' = 'Headlight') => m.sticker({ ...wing, on: ['Dark'], mat, depth: near ? 0.013 : 0.004, shape });
  lit([[0.63, 2.135], [0.81, 2.062], [0.83, 2.022], [0.65, 2.09]]);
  lit([[0.69, 2.0], [0.86, 1.935], [0.868, 1.892], [0.71, 1.95]]);
  if (near) lit([[0.765, 1.83], [0.865, 1.8], [0.852, 1.62], [0.82, 1.67]], 'Steel');

  // The vents start beside the lamps and open towards the corners of the windscreen.
  b.vent([[0.36, 1.8], [0.495, 1.76], [0.64, 1.02], [0.29, 1.14]], 3);

  // The tail: thin hooks of light under the lip, tied together by a black line; a vent in each corner; pipes in a black lower half.
  b.cut({ ...rear, mat: 'Dark', depth: 0.025, shape: [[0.4, 0.775], [0.52, 0.735], [0.94, 0.695], [0.932, 0.78], [0.84, 0.803], [0.4, 0.808]] });
  inside(b, rear, 'Taillight', [[[0.42, 0.787], [0.86, 0.777], [0.86, 0.796], [0.42, 0.803]], [[0.86, 0.777], [0.89, 0.71], [0.937, 0.706], [0.93, 0.775], [0.86, 0.796]], [[0.6, 0.738], [0.89, 0.71], [0.88, 0.732], [0.6, 0.756]]], 0.018);
  b.cut({ ...rear, mat: 'Dark', depth: near ? 0.012 : 0, shape: [[0, 0.785], [0.4, 0.783], [0.4, 0.806], [0, 0.807]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.825, 0.42], [0.895, 0.435], [0.93, 0.5], [0.93, 0.6], [0.89, 0.645], [0.84, 0.625], [0.815, 0.53]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.88, 0.36], [0.62, 0.49], [0.48, 0.525], [0, 0.53]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // The deep scoop behind the door: its mouth leans back, high on the hip.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.5, 0.718], [-0.73, 0.735], [-0.73, 0.63], [-0.5, 0.42], [-0.38, 0.42]], zone: low });

  if (near) {
    // Mesh in the mouth and slats in the ducts.
    for (const [row, y] of [0.14, 0.185, 0.23, 0.275, 0.32].entries())
      for (let x = row % 2 ? 0.035 : 0.075; x < 0.4; x += 0.08) inside(b, front, 'Trim', [[[x, y], [x + 0.025, y + 0.015], [x + 0.05, y], [x + 0.025, y - 0.015]]], 0.03);
    for (const y of [0.315, 0.352, 0.389]) inside(b, front, 'Trim', [stroke([0.68, y], [0.89, y], 0.01)], 0.03);
    for (const y of [0.47, 0.515, 0.56, 0.605]) inside(b, rear, 'Trim', [stroke([0.835, y], [0.915, y], 0.01)], 0.03);
    // Notches in the black flank of the engine cover.
    for (const z of [-1.2, -1.32, -1.44, -1.56]) m.sticker({ ...side, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[z, 0.88], [z - 0.03, 0.88], [z - 0.055, 0.905], [z - 0.025, 0.91]], zone: (p) => p[1] > 0.84 && p[0] < 0.62 });
    pipe(b, disc([0.43, 0.445], 0.068, 12), -2.21);
    // Slots between the pipes, and the rain light.
    for (const y of [0.4, 0.44]) m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0.06, y], [0.31, y], [0.31, y + 0.018], [0.06, y + 0.018]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.395], [0.03, 0.395], [0.03, 0.465], [0, 0.465]] });
    // The black blade along the sill climbs towards the rear wheel.
    m.sticker({ ...side, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[0.3, 0.352], [-0.57, 0.352], [-0.57, 0.43]], zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.9, 0.42], [0.83, 0.42], [0.79, 0.62], [0.87, 0.62]], zone: low });
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.7, rear: -0.28, low: 0.4, high: 0.7 }, mirror: 0.54 });
  }
  underside(m, detail, { z: -1.86, y: 0.86 });
  return assemble(m, detail);
}
