import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Hyundai in Class 1 dress, after Luke's sheet: the face of the Elantra N (a black mask with the lamps in it, and bright
 * arms in a V round the mouth), a coupe with the one long bow of the Ioniq 6 for a roof, and that car's tail: a bar of square
 * lights under two spoilers, and a black bumper with an upright lamp at each side.
 */
const SPEC: ShellSpec = {
  corner: 0.672,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.83], [1.04, 0.795], [0.7, 0.8], [-0.4, 0.805], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.84]],
    crestY: [[1.93, 0.706], [1.76, 0.786], [1.62, 0.814], [1.3, 0.814], [1.04, 0.778], [0.2, 0.752], [-0.4, 0.782], [-0.95, 0.836], [-1.2, 0.85], [-1.5, 0.843], [-1.93, 0.796]],
    innerX: [[1.93, 0.5], [1.62, 0.54], [1.3, 0.59], [0.9, 0.67], [0.6, 0.745], [0.3, 0.775], [-0.6, 0.77], [-1.1, 0.7], [-1.6, 0.59], [-1.93, 0.53]],
    innerY: [[1.93, 0.664], [1.62, 0.724], [1.3, 0.752], [1.04, 0.764], [0.6, 0.764], [0.2, 0.764], [-0.58, 0.782], [-1.0, 0.79], [-1.6, 0.796], [-1.93, 0.795]],
    middleY: [[1.93, 0.672], [1.62, 0.728], [1.3, 0.76], [1.04, 0.776], [0.6, 0.786], [-1.0, 0.8], [-1.6, 0.806], [-1.93, 0.804]],
  },
  door: { x: [[1.02, 0.872], [-0.58, 0.882]], y: [[1.02, 0.736], [0.2, 0.726], [-0.58, 0.754]], hem: 0.84 },
  // The bonnet bends down over the mask; the mask is upright and the chin tucks in.
  nose: [
    [[0, 0.075, 2.41], [0, 0.22, 2.452], [0, 0.405, 2.49], [0, 0.545, 2.46], [0, 0.622, 2.31]],
    [[0.3, 0.075, 2.38], [0.3, 0.22, 2.42], [0.3, 0.405, 2.456], [0.3, 0.546, 2.42], [0.29, 0.626, 2.27]],
    [[0.56, 0.075, 2.31], [0.56, 0.22, 2.344], [0.56, 0.405, 2.366], [0.55, 0.552, 2.324], [0.52, 0.636, 2.18]],
    [[0.82, 0.075, 2.2], [0.82, 0.22, 2.218], [0.82, 0.42, 2.2], [0.81, 0.592, 2.115], [0.77, 0.656, 2.015]],
    [[0.95, 0.075, 2.045], [0.95, 0.22, 2.052], [0.95, 0.42, 2.042], [0.94, 0.622, 1.99], [0.87, 0.69, 1.95]],
  ],
  // A lip that hangs over the bar of lights, a round painted bumper, and black from its foot down.
  tail: [
    [[0, 0.36, -2.13], [0, 0.488, -2.19], [0, 0.628, -2.196], [0, 0.738, -2.128], [0, 0.807, -2.206]],
    [[0.34, 0.36, -2.125], [0.34, 0.488, -2.182], [0.34, 0.628, -2.186], [0.34, 0.738, -2.12], [0.34, 0.807, -2.194]],
    [[0.62, 0.36, -2.1], [0.62, 0.488, -2.152], [0.62, 0.628, -2.15], [0.62, 0.737, -2.088], [0.6, 0.804, -2.148]],
    [[0.822, 0.14, -2.04], [0.822, 0.483, -2.084], [0.822, 0.628, -2.072], [0.818, 0.731, -2.02], [0.77, 0.791, -2.06]],
    [[0.925, 0.13, -1.985], [0.925, 0.474, -2.0], [0.925, 0.615, -1.988], [0.915, 0.723, -1.962], [0.85, 0.781, -1.972]],
  ],
  // The Ioniq 6's line: one even bow from the bonnet to the tail, highest over the driver.
  roof: [
    [0.08, 0.575, 1.066, 1.1],
    [-0.3, 0.6, 1.11, 1.146],
    [-0.7, 0.585, 1.092, 1.138],
    [-1.1, 0.535, 1.016, 1.07],
    [-1.5, 0.465, 0.908, 0.958],
    [-1.88, 0.4, 0.802, 0.832],
  ],
  screen: { foot: [[0, 0.78, 0.92], [0.4, 0.772, 0.86], [0.72, 0.747, 0.62]], pillar: 0.44 },
  hidden: [0.6, -1.0],
};

export function hyundai(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // One bow of windows from the mirror to a point over the rear wheel.
  b.windscreen();
  b.glass({ ...side, shape: [[0.46, 0.784], [0.05, 1.042], [-0.3, 1.084], [-0.42, 1.079], [-0.48, 0.804]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.53, 0.808], [-0.468, 1.077], [-0.72, 1.062], [-1.08, 0.988], [-1.36, 0.906], [-1.06, 0.838]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.5, -1.02], [0.42, -1.5], [0, -1.53]], zone: (p) => p[1] > 0.86 && p[0] < 0.56 });

  // The face: the black mask from lamp to lamp, whose ends come down to a point on each side of the mouth.
  const fold = 0.46;
  joined(b, { ...front, mat: 'Dark', depth: 0.03 }, [[[0, 0.43], [fold, 0.43], [fold, 0.548], [0, 0.546]], [[fold, 0.43], [0.675, 0.275], [0.84, 0.275], [0.94, 0.49], [0.94, 0.608], [fold, 0.548]]], 0, [fold]);
  // The mouth: a wide hexagon that opens towards the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.112], [0.58, 0.112], [0.6, 0.135], [0.385, 0.402], [0, 0.404]] });
  // The bright arms: a thin line over the mouth, a broad one down beside it, and a second one back up at the corner.
  const bright = (shape: Pt[]) => m.sticker({ ...front, on: ['Paint'], mat: 'Steel', depth: near ? 0.008 : 0.004, shape });
  bright([[0, 0.408], [0.386, 0.406], [fold - 0.002, 0.427], [0, 0.427]]);
  bright([[0.386, 0.406], [0.602, 0.138], [0.65, 0.15], [0.652, 0.288], [fold, 0.428]]);
  bright([[0.845, 0.268], [0.885, 0.268], [0.946, 0.4], [0.946, 0.49]]);
  // The lamps: a blade of light along the top edge of the mask.
  const light = (shapes: Pt[][], proud = 0.022) => inside(b, front, 'Headlight', shapes, proud);
  light([[[0.47, 0.527], [0.8, 0.56], [0.8, 0.587], [0.47, 0.546]], [[0.8, 0.56], [0.905, 0.572], [0.936, 0.604], [0.8, 0.587]]]);
  light([[[0.905, 0.572], [0.9, 0.5], [0.922, 0.5], [0.936, 0.602]]]);
  // The N's thin red line along the chin.
  m.sticker({ ...front, on: ['Paint'], mat: 'Accent', depth: 0.004, shape: [[0, 0.084], [0.95, 0.084], [0.95, 0.103], [0, 0.103]] });

  b.vent([[0.19, 1.5], [0.44, 1.58], [0.6, 0.98], [0.26, 1.06]], 2);

  // The tail: square lights in a black bar from corner to corner.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.659], [0.86, 0.663], [0.945, 0.699], [0.93, 0.716], [0.84, 0.731], [0, 0.734]] });
  const red = (shapes: Pt[][], proud = 0.014) => inside(b, rear, 'Taillight', shapes, proud);
  if (near) {
    for (const y of [0.67, 0.695]) for (let k = 0; k < 14; k++) if (k !== 9) red([[[0.008 + k * 0.061, y], [0.06 + k * 0.061, y], [0.06 + k * 0.061, y + 0.02], [0.008 + k * 0.061, y + 0.02]]]);
  } else red([[[0, 0.673], [0.86, 0.673], [0.86, 0.716], [0, 0.716]]]);

  // The black bumper, with a slot at each corner that leans out.
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.88, 0.36], [0.92, 0.4], [0.86, 0.488], [0, 0.488]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });
  // The upright lamps: a bright hoop round a column of square lights, standing out of the black.
  const post = (x0: number, x1: number, z: number) => m.hexa('Trim', [[x0, 0.21, z + 0.14], [x1, 0.21, z + 0.14], [x1, 0.478, z + 0.14], [x0, 0.478, z + 0.14], [x0, 0.235, z], [x1, 0.235, z + 0.006], [x1, 0.47, z + 0.006], [x0, 0.47, z]]);
  if (near) {
    post(0.532, 0.654, -2.217);
    for (const [x0, x1, y0, y1] of [[0.532, 0.545, 0.235, 0.47], [0.641, 0.654, 0.235, 0.47], [0.545, 0.641, 0.235, 0.247], [0.545, 0.641, 0.458, 0.47]]) m.plate('Steel', [[x0, y0, -2.216], [x1, y0, -2.212], [x1, y1, -2.212], [x0, y1, -2.216]], [0, 0, -0.018]);
    for (let k = 0; k < 6; k++) m.face('Taillight', [[0.56, 0.254 + k * 0.034, -2.225], [0.626, 0.254 + k * 0.034, -2.219], [0.626, 0.279 + k * 0.034, -2.219], [0.56, 0.279 + k * 0.034, -2.225]], { dir: [0, 0, -1] });
  } else m.face('Taillight', [[0.566, 0.25, -2.225], [0.625, 0.25, -2.225], [0.625, 0.46, -2.225], [0.566, 0.46, -2.225]], { dir: [0, 0, -1] });

  // The upper spoiler stands free at the foot of the rear window, black, with a line of red light in its edge.
  const wing: P[] = [[0, 0.936, -1.5], [0.32, 0.922, -1.5], [0.44, 0.884, -1.46], [0.47, 0.884, -1.72], [0.33, 0.928, -1.79], [0, 0.941, -1.81]];
  for (const part of near ? [[0, 1, 4, 5], [1, 2, 3, 4]] : [[0, 2, 3, 5]]) m.plate('Trim', part.map((i) => wing[i]), [0, 0.014, 0]);
  if (near) m.plate('Taillight', [[0, 0.944, -1.808], [0.3, 0.933, -1.79], [0.3, 0.941, -1.79], [0, 0.952, -1.808]], [0, 0, -0.006]);

  // The side: a blade of the body bends in ahead of the rear wheel, over a deep opening.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.36, 0.375], [-0.73, 0.375], [-0.73, 0.69], [-0.65, 0.66]], zone: low });

  if (near) {
    // Bars in the mouth, and the radiators behind them.
    for (const y of [0.18, 0.25, 0.32]) inside(b, front, 'Trim', [[[0, y], [0.57 - (y - 0.112) * 0.78, y], [0.56 - (y - 0.112) * 0.78, y + 0.013], [0, y + 0.013]]], 0.05);
    for (const x of [0.16, 0.33]) inside(b, front, 'Trim', [stroke([x, 0.114], [x - 0.02, 0.4], 0.012)], 0.045);
    // Lenses in the mask, and the edge of the panel between the lamps.
    for (const x of [0.6, 0.7, 0.8]) inside(b, front, 'Steel', [[[x, 0.503], [x + 0.07, 0.507], [x + 0.076, 0.548], [x + 0.01, 0.54]]], 0.012);
    inside(b, front, 'Trim', [[[0, 0.492], [0.5, 0.492], [0.5, 0.502], [0, 0.502]], [[0.6, 0.37], [0.875, 0.37], [0.885, 0.392], [0.57, 0.392]], [[0.66, 0.315], [0.85, 0.315], [0.86, 0.332], [0.64, 0.332]]], 0.018);
    // Dashes in the corner slot of the bumper.
    for (const k of [0, 1, 2]) m.sticker({ ...rear, on: ['Trim'], mat: 'Steel', depth: 0.004, shape: [[0.75 + k * 0.03, 0.457 - k * 0.026], [0.78 + k * 0.03, 0.431 - k * 0.026], [0.79 + k * 0.03, 0.439 - k * 0.026], [0.76 + k * 0.03, 0.465 - k * 0.026]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0, 0.382], [0.2, 0.382], [0.2, 0.47], [0, 0.47]] });
    m.sticker({ ...rear, on: ['Trim', 'Dark'], mat: 'Taillight', depth: 0.008, shape: [[0, 0.395], [0.03, 0.395], [0.03, 0.422], [0, 0.422]] });
    // The lights run on round the corner.
    m.sticker({ ...side, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: [[-1.925, 0.686], [-1.92, 0.71], [-1.74, 0.692]], zone: low });
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    // A crease along the doors, from the front wheel up to the haunch.
    m.sticker({ ...side, on: ['Paint'], mat: 'Dark', depth: 0.002, shape: stroke([0.98, 0.64], [-0.56, 0.69], 0.008), zone: low });
    fittings(b, { door: { front: 0.6, rear: -0.48, low: 0.4, high: 0.712 }, mirror: 0.44, outlet: [[0.92, 0.6], [0.84, 0.6], [0.76, 0.42], [0.92, 0.42]] });
  }
  underside(m, detail, { z: -1.88, y: 0.79 });
  return assemble(m, detail);
}
