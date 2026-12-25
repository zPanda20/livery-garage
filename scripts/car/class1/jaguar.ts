import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Jaguar I-Pace as a low coupe, in Class 1 dress: a wide upright grille between slim lamps, a bonnet that is hollow
 * between two creases, a long roof that ends in a spoiler, muscles over the rear wheels and a tail cut off sharp and high.
 */
const SPEC: ShellSpec = {
  corner: 0.72,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.84], [1.04, 0.81], [0.7, 0.8], [-0.58, 0.8], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.87]],
    crestY: [[1.93, 0.742], [1.76, 0.796], [1.62, 0.826], [1.3, 0.83], [1.04, 0.786], [0.2, 0.748], [-0.58, 0.79], [-0.95, 0.878], [-1.2, 0.924], [-1.5, 0.932], [-1.93, 0.9]],
    innerX: [[1.93, 0.43], [1.62, 0.49], [1.3, 0.56], [1.04, 0.62], [0.7, 0.7], [0.4, 0.775], [-0.7, 0.775], [-1.1, 0.72], [-1.6, 0.66], [-1.93, 0.62]],
    innerY: [[1.93, 0.72], [1.62, 0.77], [1.3, 0.79], [1.04, 0.782], [0.7, 0.772], [0.2, 0.764], [-0.58, 0.794], [-1.0, 0.832], [-1.6, 0.85], [-1.93, 0.864]],
    middleY: [[1.93, 0.682], [1.62, 0.714], [1.3, 0.738], [1.04, 0.758], [0.7, 0.776], [-1.0, 0.834], [-1.6, 0.85], [-1.93, 0.866]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.736], [0.2, 0.722], [-0.58, 0.756]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.44], [0, 0.22, 2.468], [0, 0.42, 2.468], [0, 0.592, 2.41], [0, 0.64, 2.27]],
    [[0.28, 0.075, 2.415], [0.28, 0.22, 2.44], [0.28, 0.42, 2.438], [0.28, 0.59, 2.375], [0.26, 0.648, 2.23]],
    [[0.52, 0.075, 2.35], [0.52, 0.22, 2.37], [0.52, 0.42, 2.355], [0.51, 0.572, 2.29], [0.47, 0.648, 2.14]],
    [[0.82, 0.075, 2.21], [0.82, 0.22, 2.22], [0.82, 0.42, 2.19], [0.8, 0.61, 2.1], [0.77, 0.69, 2.01]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.94, 0.655, 1.985], [0.87, 0.722, 1.95]],
  ],
  // In section: tucked in at the foot, out to the edge of the bumper, a shelf back in to a sunken panel for the lights, and a lip
  // that hangs over it. From above: a rounded tail, and a bumper that is set back in the middle and stands out as a pod at each side.
  tail: [
    [[0, 0.36, -2.09], [0, 0.535, -2.15], [0, 0.63, -2.075], [0, 0.82, -2.02], [0, 0.936, -2.22]],
    [[0.3, 0.36, -2.085], [0.3, 0.535, -2.145], [0.3, 0.63, -2.065], [0.3, 0.82, -2.01], [0.3, 0.932, -2.205]],
    [[0.47, 0.36, -2.09], [0.47, 0.55, -2.218], [0.47, 0.635, -2.045], [0.46, 0.82, -1.99], [0.46, 0.925, -2.175]],
    [[0.62, 0.36, -2.08], [0.62, 0.55, -2.21], [0.62, 0.635, -2.015], [0.62, 0.815, -1.965], [0.61, 0.918, -2.135]],
    [[0.8, 0.25, -2.05], [0.8, 0.545, -2.165], [0.8, 0.635, -1.98], [0.78, 0.81, -1.945], [0.75, 0.905, -2.07]],
    [[0.885, 0.14, -2.02], [0.885, 0.53, -2.1], [0.885, 0.635, -1.96], [0.87, 0.802, -1.938], [0.83, 0.894, -2.015]],
    [[0.95, 0.13, -1.98], [0.95, 0.5, -2.02], [0.95, 0.635, -1.945], [0.938, 0.79, -1.936], [0.895, 0.88, -1.965]],
  ],
  roof: [
    [0.02, 0.59, 1.086, 1.122],
    [-0.36, 0.605, 1.108, 1.145],
    [-0.8, 0.595, 1.098, 1.142],
    [-1.18, 0.56, 1.062, 1.112],
    [-1.36, 0.535, 1.03, 1.078],
    [-1.84, 0.46, 0.872, 0.884],
  ],
  screen: { foot: [[0, 0.774, 0.82], [0.4, 0.77, 0.76], [0.72, 0.745, 0.56]], pillar: 0.38 },
  hidden: [0.54, -1.0],
};

export function jaguar(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  const lamp = (view: typeof front | typeof rear, shape: Pt[], proud = 0.008) =>
    m.sticker({ ...view, on: ['Dark'], mat: view === front ? 'Headlight' : 'Taillight', depth: near ? proud : 0.008, shape });

  // One long line of windows that kicks up to a point behind the door.
  b.windscreen();
  b.glass({ ...side, shape: [[0.41, 0.784], [-0.01, 1.06], [-0.36, 1.084], [-0.5, 1.082], [-0.54, 0.808]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.595, 0.812], [-0.555, 1.08], [-0.8, 1.072], [-1.12, 1.03], [-1.33, 0.955], [-1.12, 0.872]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.38], [0.5, -1.39], [0.45, -1.78], [0, -1.8]], zone: (p) => p[1] > 0.875 && p[0] < 0.54 });

  // The face: the wide grille in its bright frame, a painted blade below it, and the mouth on the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.085], [0.645, 0.085], [0.62, 0.16], [0.44, 0.196], [0, 0.196]] });
  b.cut({ ...front, mat: 'Steel', depth: 0, shape: [[0, 0.236], [0.26, 0.24], [0.36, 0.275], [0.425, 0.345], [0.48, 0.46], [0.484, 0.505], [0.455, 0.545], [0.36, 0.568], [0, 0.58]] });
  b.cut({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.07, shape: [[0, 0.252], [0.257, 0.255], [0.35, 0.288], [0.411, 0.353], [0.464, 0.464], [0.467, 0.501], [0.444, 0.531], [0.357, 0.552], [0, 0.563]] });
  // Slim lamps that point at the grille. In each a blade of light along the top that hooks down at the outside: Jaguar's J.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.52, 0.505], [0.64, 0.482], [0.9, 0.53], [0.945, 0.69], [0.8, 0.643], [0.57, 0.548]] });
  lamp(front, [[0.55, 0.514], [0.64, 0.54], [0.81, 0.608], [0.932, 0.648], [0.935, 0.676], [0.8, 0.632], [0.575, 0.542]], 0.02);
  lamp(front, stroke([0.918, 0.655], [0.89, 0.548], 0.028), 0.02);
  // The upright slot at the corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.79, 0.285], [0.845, 0.285], [0.91, 0.48], [0.715, 0.44]] });

  // The tail: slim lamps far apart, that run to a point, each with a line of light that steps up on its way in.
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.33, 0.748], [0.45, 0.665], [0.94, 0.645], [0.935, 0.79], [0.4, 0.79]] });
  lamp(rear, [[0.4, 0.762], [0.93, 0.758], [0.93, 0.778], [0.42, 0.78]], 0.03);
  lamp(rear, [[0.42, 0.714], [0.6, 0.71], [0.6, 0.736], [0.4, 0.738]], 0.03);
  lamp(rear, [[0.6, 0.71], [0.66, 0.672], [0.66, 0.698], [0.6, 0.736]], 0.03);
  lamp(rear, [[0.66, 0.672], [0.93, 0.662], [0.93, 0.69], [0.66, 0.698]], 0.03);
  // Below it a black wedge, narrow at the top.
  b.cut({ ...rear, mat: 'Trim', depth: 0.07, shape: [[0, 0.36], [0.54, 0.36], [0.4, 0.545], [0, 0.545]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // A slot in each corner of the bumper.
  b.cut({ ...rear, mat: 'Dark', depth: 0.06, shape: [[0.825, 0.385], [0.915, 0.385], [0.925, 0.6], [0.875, 0.6]] });

  // Two deep vents inside the creases of the bonnet.
  b.vent([[0.12, 1.5], [0.42, 1.56], [0.58, 0.84], [0.2, 0.92]]);

  if (near) {
    // The grille's mesh, and slats in the mouth.
    for (const [row, y] of [0.29, 0.335, 0.38, 0.425, 0.47, 0.515].entries())
      for (let x = row % 2 ? 0.02 : 0.05; x < 0.27 + Math.min(row, 4) * 0.035; x += 0.06) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[x, y], [x + 0.022, y + 0.014], [x + 0.044, y], [x + 0.022, y - 0.014]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0, 0.145], [0.62, 0.145], [0.62, 0.16], [0, 0.16]] });
    // Two lenses under the blade of light.
    for (const [x, y] of [[0.69, 0.507], [0.79, 0.526]]) lamp(front, [[x, y], [x + 0.06, y + 0.006], [x + 0.064, y + 0.046], [x + 0.005, y + 0.032]], 0.016);
    // The outline of the tailgate.
    for (const [p, q] of [[[0.6, 0.79], [0.6, 0.9]], [[0.6, 0.645], [0.6, 0.67]], [[0, 0.645], [0.6, 0.645]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    // Slats in the black wedge at the back, and the rain light.
    for (const y of [0.4, 0.44]) m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0.07, y], [0.44, y], [0.425, y + 0.018], [0.07, y + 0.018]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.395], [0.035, 0.395], [0.035, 0.465], [0, 0.465]] });
    // The spoiler at the end of the roof, with a fin down each side of the rear window.
    const lip: P[] = [[0, 1.112, -1.22], [0.345, 1.1, -1.22], [0.55, 1.062, -1.22], [0.525, 1.046, -1.5], [0.33, 1.086, -1.52], [0, 1.098, -1.53]];
    for (const part of [[0, 1, 4, 5], [1, 2, 3, 4]]) m.plate('Paint2', part.map((i) => lip[i]), [0, -0.014, 0]);
    m.plate('Trim', [[0.515, 1.02, -1.34], [0.51, 1.036, -1.48], [0.478, 0.93, -1.76], [0.478, 0.9, -1.76]], [0.014, 0, 0]);
    // The scoop in front of the rear wheel, and the black blade along the foot of the door that climbs to it.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.7], [-0.61, 0.6]], zone: (p) => p[1] < 0.8 });
    m.sticker({ ...side, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[0.62, 0.352], [-0.56, 0.352], [-0.56, 0.45]], zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose.
    for (const y of [0.3, 0.47]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.58, rear: -0.5, low: 0.4, high: 0.712 }, mirror: 0.38 });
  }
  underside(m, detail, { z: -1.86, y: 0.85 });
  return assemble(m, detail);
}
