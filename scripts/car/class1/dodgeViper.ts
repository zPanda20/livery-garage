import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Dodge Viper ACR in Class 1 dress: an endless bonnet with a scoop and louvres, round wings, a wide mouth with the
 * crosshair, the big hollow behind the front wheel, and a short cabin with two bubbles in its roof, far back.
 */
const SPEC: ShellSpec = {
  corner: 0.705,
  lines: {
    crestX: [[1.93, 0.84], [1.62, 0.8], [1.04, 0.78], [0.7, 0.785], [-0.5, 0.795], [-0.95, 0.83], [-1.5, 0.83], [-1.93, 0.81]],
    crestY: [[1.93, 0.766], [1.76, 0.834], [1.62, 0.862], [1.3, 0.862], [1.04, 0.808], [0.2, 0.752], [-0.5, 0.784], [-0.95, 0.886], [-1.2, 0.918], [-1.5, 0.912], [-1.93, 0.86]],
    innerX: [[1.93, 0.4], [1.62, 0.46], [1.3, 0.52], [1.04, 0.58], [0.6, 0.67], [0.2, 0.76], [-0.75, 0.76], [-1.1, 0.69], [-1.6, 0.6], [-1.93, 0.56]],
    innerY: [[1.93, 0.7], [1.62, 0.758], [1.3, 0.782], [1.04, 0.784], [0.6, 0.772], [0.2, 0.764], [-0.58, 0.79], [-1.0, 0.83], [-1.6, 0.85], [-1.93, 0.87]],
    middleY: [[1.93, 0.722], [1.62, 0.79], [1.3, 0.818], [1.04, 0.822], [0.6, 0.806], [-1.0, 0.838], [-1.6, 0.858], [-1.93, 0.882]],
  },
  door: { x: [[1.02, 0.865], [-0.58, 0.885]], y: [[1.02, 0.742], [0.2, 0.722], [-0.58, 0.756]], hem: 0.84 },
  // A low round snout: it comes out at the lip under the mouth and leans far back above it.
  nose: [
    [[0, 0.075, 2.45], [0, 0.18, 2.49], [0, 0.38, 2.458], [0, 0.52, 2.395], [0, 0.622, 2.22]],
    [[0.3, 0.075, 2.42], [0.3, 0.18, 2.46], [0.3, 0.38, 2.425], [0.3, 0.515, 2.36], [0.28, 0.62, 2.18]],
    [[0.58, 0.075, 2.34], [0.58, 0.18, 2.372], [0.58, 0.38, 2.33], [0.56, 0.505, 2.26], [0.48, 0.63, 2.09]],
    [[0.82, 0.075, 2.21], [0.82, 0.2, 2.225], [0.82, 0.4, 2.18], [0.8, 0.565, 2.09], [0.735, 0.69, 1.985]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.93, 0.625, 1.985], [0.85, 0.72, 1.945]],
  ],
  // The bumper stands out, the lamps lie in a hollow above it, and the boot ends in a lip that is highest in the middle.
  tail: [
    [[0, 0.36, -2.1], [0, 0.53, -2.185], [0, 0.62, -2.135], [0, 0.79, -2.075], [0, 0.93, -2.215]],
    [[0.34, 0.36, -2.095], [0.34, 0.53, -2.178], [0.34, 0.62, -2.125], [0.34, 0.79, -2.065], [0.34, 0.92, -2.195]],
    [[0.62, 0.34, -2.07], [0.62, 0.53, -2.15], [0.62, 0.62, -2.09], [0.62, 0.785, -2.035], [0.59, 0.895, -2.14]],
    [[0.83, 0.14, -2.02], [0.83, 0.52, -2.085], [0.83, 0.62, -2.03], [0.82, 0.778, -1.988], [0.76, 0.872, -2.05]],
    [[0.945, 0.13, -1.97], [0.945, 0.49, -2.0], [0.945, 0.62, -1.975], [0.92, 0.765, -1.955], [0.85, 0.85, -1.97]],
  ],
  roof: [
    [-0.16, 0.56, 1.072, 1.108],
    [-0.46, 0.575, 1.096, 1.128],
    [-0.82, 0.555, 1.074, 1.118],
    [-1.16, 0.505, 1.006, 1.062],
    [-1.5, 0.445, 0.932, 0.984],
    [-1.84, 0.39, 0.866, 0.888],
  ],
  screen: { foot: [[0, 0.803, 0.64], [0.4, 0.79, 0.57], [0.71, 0.748, 0.36]], pillar: 0.18 },
  hidden: [0.35, -1.0],
};

const circle = (x: number, y: number, r: number, n: number): Pt[] => Array.from({ length: n }, (_, k): Pt => [x + r * Math.cos((2 * Math.PI * (k + 0.5)) / n), y + r * Math.sin((2 * Math.PI * (k + 0.5)) / n)]);

export function dodgeViper(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // One short window that curves down, with a black vent in the pillar behind it.
  b.windscreen();
  b.glass({ ...side, shape: [[0.21, 0.786], [-0.19, 1.046], [-0.46, 1.07], [-0.7, 1.056], [-0.88, 0.99], [-0.9, 0.836], [-0.78, 0.814]], zone: inCabin });
  b.cut({ ...side, mat: 'Dark', depth: 0.02, shape: [[-0.95, 0.86], [-0.93, 0.995], [-1.08, 0.955], [-1.2, 0.88]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.92], [0.47, -0.96], [0.37, -1.7], [0, -1.73]], zone: (p) => p[1] > 0.875 && p[0] < 0.55 });

  // The face: the wide mouth with the crosshair, a painted lip under it, a thin slot on the splitter, and a scoop at each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.198], [0.38, 0.205], [0.55, 0.245], [0.618, 0.315], [0.57, 0.392], [0.42, 0.425], [0, 0.432]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.08], [0.62, 0.08], [0.58, 0.125], [0, 0.135]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.7, 0.3], [0.88, 0.275], [0.93, 0.33], [0.925, 0.43], [0.8, 0.39]] });
  const cross = (shape: Pt[], proud: number) => m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: near ? proud : 0.006, shape });
  cross([[0, 0.21], [0.016, 0.21], [0.055, 0.422], [0, 0.422]], 0.075);
  cross([[0.03, 0.308], [0.59, 0.302], [0.59, 0.322], [0.034, 0.328]], 0.065);

  // Tall lamps swept back over the wings, with a line of light along the bottom and a round lens.
  b.cut({ ...front, mat: 'Dark', depth: 0.028, shape: [[0.55, 0.482], [0.72, 0.458], [0.88, 0.495], [0.94, 0.57], [0.928, 0.675], [0.82, 0.652], [0.64, 0.562]] });
  const light = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.02 : 0.006, shape });
  light(stroke([0.575, 0.489], [0.72, 0.473], 0.017));
  light(stroke([0.72, 0.473], [0.87, 0.51], 0.017));
  light(stroke([0.87, 0.51], [0.922, 0.576], 0.017));
  light(circle(0.8, 0.565, 0.04, near ? 10 : 6));

  // The tail: lamps that narrow towards a black panel in the middle, and a black foot that arches up.
  b.cut({ ...rear, mat: 'Dark', depth: 0.022, shape: [[0.36, 0.735], [0.46, 0.652], [0.9, 0.64], [0.94, 0.69], [0.92, 0.752], [0.5, 0.778]] });
  const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.014 : 0.006, shape });
  if (near) {
    red([[0.39, 0.732], [0.475, 0.664], [0.52, 0.663], [0.455, 0.737]]);
    red([[0.475, 0.664], [0.892, 0.652], [0.915, 0.674], [0.5, 0.688]]);
    red([[0.44, 0.738], [0.918, 0.72], [0.912, 0.742], [0.505, 0.766]]);
    red([[0.6, 0.7], [0.89, 0.688], [0.89, 0.704], [0.6, 0.715]]);
  } else red([[0.39, 0.732], [0.475, 0.664], [0.892, 0.652], [0.92, 0.69], [0.912, 0.742], [0.505, 0.766]]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.638], [0.24, 0.638], [0.305, 0.7], [0.27, 0.772], [0, 0.772]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.04, shape: [[0, 0.36], [0.56, 0.36], [0.44, 0.44], [0, 0.455]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.82, 0.13], [0.82, 0.34], [0.55, 0.34]] });

  // Three deep louvres on each side of the bonnet, which run back and out.
  for (const z of [1.62, 1.42, 1.22]) {
    const out = (1.62 - z) * 0.2;
    const shape: Pt[] = [[0.2 + out / 2, z - 0.03], [0.41 + out, z], [0.44 + out, z - 0.11], [0.21 + out / 2, z - 0.125]];
    const zone = (p: P) => p[1] > 0.6 && p[1] < 0.87;
    if (near) m.inlay({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.07, shape, zone });
    else m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape, zone });
  }

  if (near) {
    // The scoop in the middle of the bonnet.
    m.hexa('Paint', [[0, 0.74, 1.86], [0.15, 0.735, 1.82], [0.13, 0.808, 1.76], [0, 0.815, 1.79], [0, 0.78, 1.2], [0.1, 0.78, 1.2], [0.09, 0.812, 1.2], [0, 0.817, 1.2]]);
    m.face('Dark', [[0, 0.752, 1.861], [0.132, 0.747, 1.829], [0.12, 0.796, 1.783], [0, 0.803, 1.808]], { dir: [0, 0.3, 1] });
    // Slits over the front wheels.
    for (const z of [1.3, 1.24, 1.18, 1.12]) m.sticker({ axis: 1, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: [[0.68, z], [0.82, z - 0.02], [0.82, z - 0.045], [0.68, z - 0.025]], zone: (p) => p[1] > 0.76 });
    // The two bubbles of the roof.
    for (const [a, c] of [[0, 1], [1, 2]]) {
      const ring = ([z, h]: Pt): P[] => [[0.19, 1.085 + h * 0.4, z], [0.27, 1.1 + h, z], [0.4, 1.092 + h, z], [0.5, 1.07 + h * 0.4, z]];
      const rows = ([[-0.2, 0.012], [-0.5, 0.045], [-0.95, 0]] as Pt[]).map(ring);
      for (let k = 1; k < 4; k++) m.face('Paint', [rows[a][k - 1], rows[c][k - 1], rows[c][k], rows[a][k]], { dir: [0, 1, 0] });
    }
    // Slats in the mouth, and the rain light.
    for (const y of [0.25, 0.372]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0.06, y], [0.53, y], [0.53, y + 0.014], [0.06, y + 0.014]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.375], [0.035, 0.375], [0.035, 0.435], [0, 0.435]] });
    // The hollow behind the front wheel, and the pipe that comes out of the sill.
    m.inlay({ ...side, mat: 'Dark', depth: 0.06, shape: [[1.01, 0.365], [0.76, 0.365], [0.7, 0.47], [0.8, 0.71], [1.01, 0.715]], zone: low });
    m.sticker({ ...side, on: ['Trim'], mat: 'Steel', depth: 0.004, shape: circle(-0.56, 0.17, 0.05, 10), zone: (p) => p[0] > 0.93 && p[1] < 0.35 });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: circle(-0.56, 0.17, 0.037, 10), zone: (p) => p[0] > 0.93 && p[1] < 0.35 });
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.56]], zone: low });
    // The two big fins on each corner of the nose.
    for (const y of [0.31, 0.48]) m.plate('Trim', [[0.925, y - 0.03, 2.09], [0.965, y - 0.025, 2.05], [0.972, y + 0.045, 1.88], [0.95, y + 0.045, 1.88]], [0, 0.014, 0]);
    fittings(b, { door: { front: 0.6, rear: -0.56, low: 0.4, high: 0.712 }, mirror: 0.18 });
  }
  underside(m, detail, { z: -1.88, y: 0.86 });
  return assemble(m, detail);
}
