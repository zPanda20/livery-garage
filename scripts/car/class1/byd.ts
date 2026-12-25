import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** BYD's Yangwang U9 in Class 1 dress: a creased bonnet that dips to a point, hooks of light round the front corners, a short cabin with open buttresses. */
const SPEC: ShellSpec = {
  corner: 0.725,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.83], [1.04, 0.79], [0.7, 0.8], [-0.4, 0.82], [-0.95, 0.86], [-1.5, 0.86], [-1.93, 0.85]],
    crestY: [[1.93, 0.78], [1.76, 0.838], [1.62, 0.858], [1.3, 0.852], [1.04, 0.798], [0.6, 0.75], [0.2, 0.742], [-0.4, 0.788], [-0.95, 0.898], [-1.2, 0.926], [-1.5, 0.926], [-1.93, 0.902]],
    innerX: [[1.93, 0.4], [1.62, 0.47], [1.3, 0.55], [1.04, 0.655], [0.84, 0.745], [0.4, 0.775], [-0.4, 0.765], [-0.9, 0.65], [-1.5, 0.53], [-1.93, 0.46]],
    innerY: [[1.93, 0.65], [1.62, 0.712], [1.3, 0.742], [1.04, 0.742], [0.8, 0.738], [0.2, 0.747], [-0.58, 0.795], [-1.0, 0.84], [-1.93, 0.885]],
    middleY: [[1.93, 0.606], [1.62, 0.67], [1.3, 0.714], [1.04, 0.74], [0.8, 0.757], [-1.0, 0.85], [-1.93, 0.895]],
  },
  door: { x: [[1.02, 0.876], [-0.58, 0.892]], y: [[1.02, 0.736], [0.2, 0.72], [-0.58, 0.76]], hem: 0.838 },
  nose: [
    [[0, 0.075, 2.4], [0, 0.17, 2.43], [0, 0.32, 2.494], [0, 0.42, 2.486], [0, 0.5, 2.35]],
    [[0.3, 0.075, 2.385], [0.3, 0.17, 2.41], [0.3, 0.32, 2.455], [0.3, 0.435, 2.432], [0.27, 0.53, 2.28]],
    [[0.58, 0.075, 2.31], [0.58, 0.19, 2.33], [0.58, 0.345, 2.352], [0.575, 0.49, 2.3], [0.52, 0.585, 2.15]],
    [[0.83, 0.075, 2.2], [0.83, 0.2, 2.21], [0.83, 0.4, 2.188], [0.82, 0.6, 2.11], [0.76, 0.7, 2.0]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.43, 2.04], [0.94, 0.66, 1.99], [0.86, 0.758, 1.95]],
  ],
  // The band of light is the furthest point back; below it the tail is hollow, then the bumper comes out again.
  tail: [
    [[0, 0.36, -2.13], [0, 0.49, -2.2], [0, 0.67, -2.15], [0, 0.815, -2.2], [0, 0.908, -2.165]],
    [[0.34, 0.36, -2.125], [0.34, 0.49, -2.192], [0.34, 0.67, -2.142], [0.34, 0.815, -2.19], [0.34, 0.908, -2.155]],
    [[0.62, 0.36, -2.1], [0.62, 0.49, -2.158], [0.62, 0.67, -2.11], [0.62, 0.815, -2.15], [0.6, 0.905, -2.115]],
    [[0.86, 0.14, -2.04], [0.86, 0.48, -2.085], [0.86, 0.67, -2.045], [0.85, 0.812, -2.07], [0.79, 0.9, -2.04]],
    [[0.95, 0.13, -1.985], [0.95, 0.46, -1.998], [0.95, 0.66, -1.978], [0.935, 0.8, -1.985], [0.87, 0.888, -1.97]],
  ],
  roof: [
    [0.3, 0.55, 1.072, 1.104],
    [-0.05, 0.575, 1.11, 1.146],
    [-0.42, 0.56, 1.088, 1.132],
    [-0.9, 0.505, 1.018, 1.06],
    [-1.4, 0.43, 0.948, 0.976],
    [-1.84, 0.37, 0.902, 0.915],
  ],
  screen: { foot: [[0, 0.759, 1.16], [0.38, 0.752, 1.09], [0.72, 0.736, 0.85]], pillar: 0.68 },
  hidden: [0.82, -1.0],
};

export function byd(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.79;
  const low = (p: P) => p[1] < 0.8;

  b.windscreen();
  b.glass({ ...side, shape: [[0.71, 0.77], [0.27, 1.048], [-0.06, 1.086], [-0.2, 1.08], [-0.3, 0.796]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.355, 0.804], [-0.255, 1.075], [-0.4, 1.066], [-0.62, 0.94], [-0.56, 0.83]], zone: inCabin });
  // Behind the windows the pillar stands free of the body: a dark opening under the buttress.
  b.cut({ ...side, mat: 'Dark', depth: 0.07, shape: [[-0.62, 0.845], [-0.67, 0.945], [-0.56, 1.03], [-0.9, 0.982], [-1.24, 0.918], [-0.95, 0.866]], zone: inCabin });

  // The engine cover between the buttresses, with a rib down each side of its middle.
  const above = { axis: 1 as const, zone: (p: P) => p[1] > 0.89 && p[0] < 0.58 };
  b.cut({ ...above, mat: 'Trim', depth: 0.02, shape: [[0, -0.62], [0.42, -0.68], [0.36, -1.2], [0.29, -1.8], [0, -1.82]] });

  // The face: no grille, only a wide mouth low down, whose upper edge lifts towards the middle.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.64, 0.09], [0.625, 0.175], [0.47, 0.262], [0.3, 0.292], [0, 0.298]] });
  // The lamp: a dark point that runs in along the bonnet, and round it a thick hook of light: over the top, down the corner and back in.
  b.cut({ ...front, mat: 'Dark', depth: 0.022, shape: [[0.39, 0.493], [0.6, 0.468], [0.85, 0.49], [0.9, 0.65], [0.8, 0.632]] });
  const on = ['Paint', 'Dark'] as ('Paint' | 'Dark')[];
  const light = (shape: Pt[]) => m.sticker({ ...front, on, mat: 'Headlight', depth: 0.008, shape });
  light([[0.38, 0.497], [0.41, 0.485], [0.868, 0.636], [0.935, 0.69], [0.85, 0.665]]);
  light([[0.935, 0.69], [0.868, 0.636], [0.83, 0.465], [0.91, 0.405]]);
  light([[0.91, 0.405], [0.83, 0.465], [0.53, 0.382], [0.48, 0.338]]);

  // The tail: one band of light from corner to corner, a hollow panel under it, and a deep black diffuser.
  b.cut({ ...rear, mat: 'Dark', depth: 0.025, shape: [[0, 0.7], [0.84, 0.712], [0.94, 0.76], [0.93, 0.795], [0.86, 0.842], [0, 0.848]] });
  const red = (shape: Pt[]) => inside(b, rear, 'Taillight', [shape], 0.016);
  red([[0.2, 0.808], [0.86, 0.804], [0.86, 0.828], [0.2, 0.832]]);
  red([[0.86, 0.804], [0.9, 0.774], [0.932, 0.768], [0.926, 0.794], [0.86, 0.828]]);
  red([[0.2, 0.716], [0.83, 0.725], [0.82, 0.745], [0.2, 0.735]]);
  red([[0.83, 0.725], [0.932, 0.768], [0.9, 0.774], [0.82, 0.745]]);
  // Upright strokes between the two lines.
  if (near) for (let x = 0.24; x < 0.83; x += 0.072) red([[x, 0.734], [x + 0.022, 0.734], [x + 0.034, 0.808], [x + 0.012, 0.808]]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.5], [0.27, 0.5], [0.36, 0.56], [0.52, 0.685], [0, 0.685]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.9, 0.36], [0.915, 0.41], [0.86, 0.465], [0, 0.45]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // Two vents outside the creases of the bonnet.
  b.vent([[0.2, 1.62], [0.45, 1.66], [0.62, 1.04], [0.25, 1.14]], 2);

  // A black panel leans back across the door's foot to a tall opening before the rear wheel.
  b.cut({ ...side, mat: 'Trim', depth: 0, shape: [[0.14, 0.352], [-0.73, 0.352], [-0.73, 0.52], [-0.56, 0.71], [-0.46, 0.71]], zone: low });
  b.cut({ ...side, on: ['Trim', 'Paint'], mat: 'Dark', depth: 0.06, shape: [[-0.32, 0.41], [-0.72, 0.41], [-0.72, 0.51], [-0.57, 0.68], [-0.49, 0.68]], zone: (p) => low(p) && p[1] > 0.36 });

  if (near) {
    for (const z of [-0.76, -0.94, -1.12, -1.3, -1.48]) m.sticker({ ...above, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0, z - 0.02], [0.38 + (z + 0.76) * 0.11, z], [0.37 + (z + 0.76) * 0.11, z - 0.08], [0, z - 0.1]] });
    m.plate('Trim', [[0.13, 1.112, -0.62], [0.13, 1.125, -0.74], [0.13, 1.015, -1.4], [0.13, 0.94, -1.7], [0.13, 0.9, -1.7], [0.13, 0.95, -1.4]], [0.016, 0, 0]);
    // Cells of light in the lower arm, and lenses in the dark of the lamp.
    for (const x of [0.6, 0.69, 0.78]) inside(b, front, 'Steel', [[[x, 0.5 + (x - 0.6) * 0.1], [x + 0.06, 0.505 + (x - 0.6) * 0.1], [x + 0.062, 0.535 + (x - 0.6) * 0.3], [x + 0.004, 0.52 + (x - 0.6) * 0.3]]], 0.012);
    // Struts and a bar in the mouth.
    inside(b, front, 'Trim', [[[0, 0.175], [0.61, 0.175], [0.6, 0.19], [0, 0.19]], stroke([0.3, 0.092], [0.27, 0.285], 0.016)], 0.05);
    // The diffuser's upright fins climb outside the bumper.
    for (const x of [0.2, 0.43, 0.66]) m.plate('Trim', [[x, 0.1, -2.08], [x, 0.13, -2.21], [x, 0.4, -2.235 + x * 0.09], [x, 0.455, -2.2 + x * 0.09], [x, 0.455, -2.05]], [0.014, 0, 0]);
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.385], [0.04, 0.385], [0.04, 0.43], [0, 0.43]] });
    // One sharp line along the whole side, and the edge of the black panel.
    m.sticker({ ...side, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0.98, 0.7], [-0.44, 0.722], 0.01), zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.92, 0.4], [0.84, 0.4], [0.76, 0.64], [0.86, 0.64]], zone: low });
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.72, rear: -0.2, low: 0.4, high: 0.7 }, mirror: 0.6 });
  }
  underside(m, detail, { z: -1.88, y: 0.895 });
  return assemble(m, detail);
}
