import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The Honda Prelude in Class 1 dress, after the Prelude GT of GT500: a pointed nose, a roof in one long curve down to a small ducktail. */
const SPEC: ShellSpec = {
  corner: 0.71,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.84], [1.04, 0.8], [0.7, 0.805], [-0.4, 0.81], [-0.95, 0.86], [-1.5, 0.86], [-1.93, 0.84]],
    crestY: [[1.93, 0.745], [1.76, 0.792], [1.62, 0.815], [1.3, 0.814], [1.04, 0.775], [0.2, 0.748], [-0.4, 0.778], [-0.95, 0.862], [-1.2, 0.888], [-1.5, 0.892], [-1.93, 0.872]],
    innerX: [[1.93, 0.56], [1.62, 0.6], [1.3, 0.63], [0.9, 0.68], [0.6, 0.75], [0.3, 0.775], [-0.6, 0.775], [-1.1, 0.7], [-1.6, 0.58], [-1.93, 0.5]],
    innerY: [[1.93, 0.69], [1.62, 0.736], [1.3, 0.756], [1.04, 0.758], [0.6, 0.758], [0.2, 0.762], [-0.58, 0.788], [-1.0, 0.822], [-1.93, 0.872]],
    middleY: [[1.93, 0.688], [1.62, 0.732], [1.3, 0.758], [1.04, 0.772], [0.6, 0.782], [-1.0, 0.83], [-1.93, 0.884]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.73], [0.2, 0.724], [-0.58, 0.752]], hem: 0.842 },
  // The bonnet ends in a sharp edge that hangs over the slit of the grille; the bumper under it stands almost upright.
  nose: [
    [[0, 0.075, 2.43], [0, 0.34, 2.462], [0, 0.45, 2.462], [0, 0.55, 2.49], [0, 0.612, 2.35]],
    [[0.3, 0.075, 2.4], [0.3, 0.34, 2.432], [0.3, 0.455, 2.428], [0.3, 0.556, 2.445], [0.29, 0.622, 2.3]],
    [[0.56, 0.075, 2.325], [0.56, 0.34, 2.352], [0.56, 0.47, 2.34], [0.55, 0.578, 2.33], [0.52, 0.643, 2.2]],
    [[0.82, 0.075, 2.205], [0.82, 0.34, 2.212], [0.82, 0.48, 2.185], [0.8, 0.62, 2.115], [0.76, 0.684, 2.02]],
    [[0.95, 0.075, 2.05], [0.95, 0.34, 2.05], [0.95, 0.48, 2.035], [0.94, 0.66, 1.99], [0.87, 0.722, 1.95]],
  ],
  // A round bumper, the strip of light set back above it, and the ducktail over that.
  tail: [
    [[0, 0.36, -2.13], [0, 0.56, -2.205], [0, 0.7, -2.172], [0, 0.82, -2.125], [0, 0.918, -2.22]],
    [[0.34, 0.36, -2.125], [0.34, 0.56, -2.198], [0.34, 0.7, -2.162], [0.34, 0.82, -2.115], [0.34, 0.916, -2.208]],
    [[0.62, 0.36, -2.1], [0.62, 0.56, -2.168], [0.62, 0.7, -2.128], [0.62, 0.815, -2.082], [0.61, 0.904, -2.16]],
    [[0.86, 0.14, -2.05], [0.86, 0.55, -2.09], [0.86, 0.695, -2.048], [0.85, 0.8, -2.015], [0.79, 0.88, -2.06]],
    [[0.95, 0.13, -1.99], [0.95, 0.54, -2.0], [0.95, 0.69, -1.978], [0.935, 0.785, -1.958], [0.87, 0.862, -1.975]],
  ],
  roof: [
    [0.04, 0.59, 1.07, 1.104],
    [-0.34, 0.61, 1.112, 1.147],
    [-0.74, 0.6, 1.104, 1.146],
    [-1.14, 0.555, 1.05, 1.1],
    [-1.54, 0.485, 0.962, 1.01],
    [-1.92, 0.41, 0.884, 0.9],
  ],
  screen: { foot: [[0, 0.776, 0.86], [0.4, 0.77, 0.8], [0.72, 0.745, 0.58]], pillar: 0.4 },
  hidden: [0.56, -1.0],
};

export function honda(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;

  b.windscreen();
  // The door's window, and the long quarter window that narrows to a point low over the haunch.
  b.glass({ ...side, shape: [[0.44, 0.784], [0.01, 1.045], [-0.34, 1.086], [-0.52, 1.084], [-0.6, 0.808]], zone: inCabin });
  b.glass({ ...side, shape: near ? [[-0.655, 0.814], [-0.575, 1.082], [-0.76, 1.076], [-1.08, 1.03], [-1.42, 0.93], [-1.1, 0.86]] : [[-0.655, 0.814], [-0.575, 1.082], [-0.76, 1.076], [-1.42, 0.93]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.52, -1.02], [0.38, -1.8], [0, -1.83]], zone: (p) => p[1] > 0.89 && p[0] < 0.56 });

  // The slit of the grille, deepest in the middle, that runs up into the lamps.
  joined(b, { ...front, mat: 'Dark', depth: 0.06 }, [[[0, 0.458], [0.3, 0.466], [0.3, 0.532], [0, 0.522]], [[0.3, 0.466], [0.6, 0.522], [0.56, 0.556], [0.3, 0.532]]], 0, [0.3]);
  // The lamp: a wedge that points at the badge, with a blade of light along its whole top edge.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.4, 0.556], [0.66, 0.512], [0.93, 0.528], [0.945, 0.668], [0.8, 0.638]] });
  inside(b, front, 'Headlight', [[[0.41, 0.557], [0.6, 0.57], [0.8, 0.608], [0.8, 0.634], [0.58, 0.592]], [[0.8, 0.608], [0.938, 0.638], [0.942, 0.664], [0.8, 0.634]]], 0.022);

  // The race car's mouth: nearly as wide as the car, straight across the top, split up by upright plates.
  b.cut({ ...front, mat: 'Dark', depth: 0.12, shape: [[0, 0.085], [0.8, 0.085], [0.845, 0.19], [0.79, 0.318], [0, 0.325]] });

  // Behind: one slim strip of light across the whole car, pointed where it goes round the corner.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.718], [0.8, 0.712], [0.945, 0.76], [0.8, 0.804], [0, 0.808]] });
  inside(b, rear, 'Taillight', [[[0, 0.752], [0.5, 0.75], [0.5, 0.774], [0, 0.775]], [[0.5, 0.734], [0.8, 0.729], [0.925, 0.761], [0.8, 0.786], [0.5, 0.788]]], 0.02);
  // The black bumper with raised corners, and a thin red reflector in each.
  joined(b, { ...rear, mat: 'Trim', wall: 'Dark', depth: 0.025 }, [[[0, 0.36], [0.4, 0.36], [0.4, 0.44], [0, 0.44]], [[0.4, 0.36], [0.86, 0.36], [0.915, 0.5], [0.47, 0.51], [0.4, 0.44]]], 0, [0.4]);
  inside(b, rear, 'Taillight', [[[0.56, 0.468], [0.8, 0.462], [0.8, 0.482], [0.56, 0.488]]], 0.01, ['Trim']);
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // Sharp vents that open towards the corners of the windscreen.
  b.vent([[0.24, 1.44], [0.42, 1.48], [0.64, 0.9], [0.3, 0.98]]);

  if (near) {
    // The bar across the slit, and lenses in the lamps.
    inside(b, front, 'Paint2', ribbon([[0, 0.487], [0.3, 0.497], [0.54, 0.533]], 0.009), 0.045);
    inside(b, front, 'Steel', [[[0.68, 0.535], [0.765, 0.541], [0.765, 0.595], [0.68, 0.577]], [[0.785, 0.542], [0.87, 0.549], [0.87, 0.618], [0.785, 0.6]]], 0.01);
    inside(b, front, 'Headlight', [[[0.7, 0.546], [0.75, 0.55], [0.75, 0.583], [0.7, 0.572]], [[0.803, 0.554], [0.853, 0.559], [0.853, 0.606], [0.803, 0.595]]], 0.016);
    // The plates in the mouth, and a rod to the splitter.
    for (const [x, z] of [[0.24, 2.4], [0.54, 2.31]]) m.plate('Trim', [[x, 0.075, z], [x, 0.325, z + 0.025], [x, 0.325, z - 0.1], [x, 0.075, z - 0.1]], [0.012, 0, 0]);
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0, 0.2], [0.82, 0.2], [0.82, 0.212], [0, 0.212]] });
    m.plate('Steel', [[0.64, 0.07, 2.42], [0.648, 0.07, 2.42], [0.468, 0.3, 2.335], [0.46, 0.3, 2.335]], [0, 0, -0.008]);
    // The edge of the bonnet, and the outline of the boot lid.
    for (const [p, q] of [[[0.56, 0.72], [0.53, 0.61]], [[0.53, 0.61], [0.46, 0.585]], [[0.46, 0.585], [0, 0.585]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0, 0.385], [0.22, 0.385], [0.22, 0.42], [0, 0.42]] });
    // The scoop in front of the rear wheel, and the slot behind it.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.6, 0.37], [-0.725, 0.37], [-0.725, 0.64], [-0.63, 0.56]], zone: (p) => p[1] < 0.8 });
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[-1.74, 0.34], [-1.87, 0.34], [-1.87, 0.56], [-1.8, 0.56]], zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose, one long and one short.
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.6, rear: -0.52, low: 0.4, high: 0.71 }, mirror: 0.4, outlet: [[0.9, 0.4], [0.84, 0.4], [0.76, 0.66], [0.84, 0.66]] });
  }
  underside(m, detail, { z: -1.9, y: 0.87 });
  return assemble(m, detail);
}
