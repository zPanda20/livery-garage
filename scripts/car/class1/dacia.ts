import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * A Dacia coupe in Class 1 dress, after the red and black concept on Luke's sheet, a Dacia 1300 of today: a long bonnet with two
 * creases, a long cabin under one flat bow, and a tail that falls away. Grille and lights are those of today's Dacias above it.
 */
const SPEC: ShellSpec = {
  corner: 0.722,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.84], [1.04, 0.8], [0.7, 0.8], [-0.5, 0.8], [-0.95, 0.85], [-1.5, 0.85], [-1.93, 0.84]],
    crestY: [[1.93, 0.744], [1.76, 0.79], [1.62, 0.808], [1.3, 0.81], [1.04, 0.778], [0.2, 0.756], [-0.5, 0.782], [-0.95, 0.858], [-1.2, 0.876], [-1.5, 0.87], [-1.93, 0.83]],
    innerX: [[1.93, 0.42], [1.62, 0.46], [1.3, 0.5], [0.9, 0.6], [0.55, 0.73], [0.3, 0.77], [-0.7, 0.77], [-1.2, 0.7], [-1.6, 0.62], [-1.93, 0.58]],
    innerY: [[1.93, 0.722], [1.62, 0.77], [1.3, 0.79], [1.04, 0.79], [0.6, 0.774], [0.2, 0.764], [-0.58, 0.79], [-1.0, 0.826], [-1.6, 0.85], [-1.93, 0.846]],
    middleY: [[1.93, 0.712], [1.62, 0.746], [1.3, 0.766], [1.04, 0.776], [0.6, 0.79], [-1.0, 0.836], [-1.6, 0.86], [-1.93, 0.856]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.734], [0.2, 0.728], [-0.58, 0.752]], hem: 0.842 },
  // The edge of the bonnet hangs over the grille, which leans in below it.
  nose: [
    [[0, 0.075, 2.43], [0, 0.22, 2.46], [0, 0.4, 2.47], [0, 0.615, 2.44], [0, 0.67, 2.34]],
    [[0.3, 0.075, 2.395], [0.3, 0.22, 2.425], [0.3, 0.4, 2.43], [0.3, 0.612, 2.402], [0.29, 0.672, 2.3]],
    [[0.58, 0.075, 2.315], [0.58, 0.22, 2.34], [0.58, 0.4, 2.342], [0.57, 0.614, 2.3], [0.54, 0.676, 2.2]],
    [[0.82, 0.075, 2.205], [0.82, 0.22, 2.215], [0.82, 0.42, 2.2], [0.81, 0.634, 2.13], [0.77, 0.698, 2.035]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.674, 1.995], [0.87, 0.73, 1.955]],
  ],
  // The concept's falling tail: a lip, a lit band that leans in under it, a full panel, and a bumper that stands out.
  tail: [
    [[0, 0.36, -2.13], [0, 0.47, -2.2], [0, 0.6, -2.165], [0, 0.755, -2.11], [0, 0.852, -2.2]],
    [[0.34, 0.36, -2.125], [0.34, 0.47, -2.192], [0.34, 0.6, -2.158], [0.34, 0.755, -2.102], [0.34, 0.85, -2.19]],
    [[0.62, 0.36, -2.1], [0.62, 0.47, -2.16], [0.62, 0.6, -2.125], [0.62, 0.755, -2.07], [0.61, 0.842, -2.15]],
    [[0.85, 0.14, -2.05], [0.85, 0.47, -2.09], [0.85, 0.6, -2.06], [0.84, 0.75, -2.015], [0.79, 0.826, -2.06]],
    [[0.95, 0.13, -1.985], [0.95, 0.46, -2.0], [0.95, 0.62, -1.985], [0.935, 0.76, -1.965], [0.87, 0.81, -1.97]],
  ],
  roof: [
    [-0.04, 0.585, 1.078, 1.11],
    [-0.4, 0.605, 1.108, 1.142],
    [-0.8, 0.6, 1.104, 1.142],
    [-1.2, 0.57, 1.06, 1.1],
    [-1.52, 0.53, 0.968, 1.0],
    [-1.8, 0.49, 0.872, 0.882],
  ],
  screen: { foot: [[0, 0.782, 0.8], [0.4, 0.775, 0.73], [0.72, 0.746, 0.52]], pillar: 0.34 },
  hidden: [0.52, -1.0],
};

export function dacia(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // Long side windows in one bow, that end in a fork behind the rear one.
  b.windscreen();
  b.glass({ ...side, shape: [[0.37, 0.786], [-0.06, 1.05], [-0.4, 1.082], [-0.59, 1.084], [-0.61, 0.806]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.655, 0.812], [-0.635, 1.082], [-0.82, 1.078], [-1.16, 1.036], [-1.02, 0.85]], zone: inCabin });
  b.cut({ ...side, mat: 'Dark', depth: 0.015, shape: [[-1.09, 0.872], [-1.215, 1.024], [-1.36, 0.985]], zone: (p) => p[1] > 0.83 && p[0] < 0.785 });
  b.glass({ axis: 1, shape: [[0, -1.24], [0.53, -1.27], [0.46, -1.72], [0, -1.74]], zone: (p) => p[1] > 0.865 && p[0] < 0.6 });

  // The grille: one black band from lamp to lamp, and the lamps cut into the corners in the same line.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.405], [0.48, 0.405], [0.56, 0.47], [0.56, 0.602], [0, 0.602]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.026, shape: [[0.585, 0.478], [0.74, 0.46], [0.945, 0.56], [0.94, 0.66], [0.8, 0.624], [0.585, 0.602]] });
  // Dacia's light: a Y on its side, with the two short arms towards the badge.
  const light = (shapes: Pt[][], proud = 0.02) => inside(b, front, 'Headlight', shapes, proud);
  light(ribbon([[0.6, 0.578], [0.72, 0.556], [0.925, 0.632]], 0.024));
  light(ribbon([[0.6, 0.498], [0.72, 0.552]], 0.024));
  // The two pairs of white bars that run out of the badge.
  for (const y of [0.527, 0.567]) for (const [x0, x1] of [[0.175, 0.335], [0.36, 0.52]]) inside(b, front, 'Headlight', [[[x0, y - 0.0075], [x1, y - 0.0075], [x1, y + 0.0075], [x0, y + 0.0075]]], 0.035);

  // A wide mouth down to the splitter, and a duct in each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.085, shape: [[0, 0.09], [0.64, 0.09], [0.6, 0.25], [0.52, 0.325], [0, 0.335]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.045, shape: [[0.68, 0.3], [0.9, 0.29], [0.925, 0.42], [0.86, 0.425]] });

  // The tail: a black band right across, and in it the light of the newest Dacias, a bar with a leg under it.
  b.cut({ ...rear, mat: 'Dark', depth: 0.025, shape: [[0, 0.665], [0.95, 0.665], [0.93, 0.765], [0, 0.745]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.025, shape: [[0.585, 0.5], [0.72, 0.5], [0.75, 0.665], [0.6, 0.665]] });
  const red = (shapes: Pt[][]) => inside(b, rear, 'Taillight', shapes, 0.014);
  red([[[0.585, 0.69], [0.925, 0.697], [0.908, 0.74], [0.585, 0.728]], [[0.632, 0.52], [0.674, 0.52], [0.7, 0.672], [0.656, 0.672]]]);
  // Black below, with a step up in the middle.
  b.cut({ ...rear, mat: 'Trim', depth: 0.035, shape: [[0, 0.36], [0.56, 0.36], [0.5, 0.42], [0.42, 0.455], [0, 0.455]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.84, 0.13], [0.84, 0.34], [0.55, 0.34]] });

  // Two deep vents, along the creases of the bonnet.
  b.vent([[0.13, 1.5], [0.4, 1.56], [0.52, 0.94], [0.17, 0.96]]);
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.56, 0.37], [-0.725, 0.37], [-0.725, 0.66], [-0.65, 0.66]], zone: low });

  if (near) {
    // Short blocks in the lower half of the grille and in the mouth: today's Dacia mesh.
    const mesh = (y: number, end: number, shift: number, proud: number) => {
      for (let x = shift; x < end; x += 0.085) inside(b, front, 'Trim', [[[Math.max(0, x - 0.034), y - 0.009], [x + 0.034, y - 0.009], [x + 0.026, y + 0.009], [Math.max(0, x - 0.026), y + 0.009]]], proud);
    };
    mesh(0.43, 0.46, 0, 0.025);
    mesh(0.466, 0.5, 0.0425, 0.025);
    mesh(0.15, 0.56, 0, 0.045);
    mesh(0.2, 0.54, 0.0425, 0.045);
    mesh(0.25, 0.52, 0, 0.045);
    mesh(0.295, 0.48, 0.0425, 0.045);
    // The concept's bright line round the windows, which forks at the end.
    const bright = (a: Pt, c: Pt, w = 0.013) => m.sticker({ ...side, on: ['Paint', 'Dark'], mat: 'Steel', depth: 0.006, shape: stroke(a, c, w), zone: (p) => p[1] > 0.765 && p[0] < 0.785 });
    bright([-1.02, 0.842], [-1.18, 1.044], 0.02);
    bright([-1.02, 0.842], [-1.385, 0.982], 0.016);
    // The rain light in the black under the bumper.
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.375], [0.035, 0.375], [0.035, 0.44], [0, 0.44]] });
    for (const y of [0.29, 0.47]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.56, rear: -0.54, low: 0.4, high: 0.714 }, mirror: 0.34, outlet: [[0.9, 0.42], [0.8, 0.42], [0.74, 0.64], [0.84, 0.64]], exhaust: { x: 0.24, y: 0.41, z: -2.18 } });
  }
  underside(m, detail, { z: -1.86, y: 0.85 });
  return assemble(m, detail);
}
