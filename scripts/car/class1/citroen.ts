import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side } from './views';
import { assemble } from './chassis';
import { inside, joined, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The GT by Citroën in Class 1 dress: tall front wings beside a hollow bonnet, a drop-shaped cabin far forward, wide haunches and an upright tail. */
const SPEC: ShellSpec = {
  corner: 0.725,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.83], [1.04, 0.8], [0.7, 0.8], [-0.4, 0.81], [-0.95, 0.85], [-1.5, 0.85], [-1.93, 0.85]],
    crestY: [[1.93, 0.762], [1.76, 0.818], [1.62, 0.846], [1.3, 0.846], [1.04, 0.79], [0.2, 0.738], [-0.4, 0.778], [-0.95, 0.89], [-1.2, 0.926], [-1.5, 0.93], [-1.93, 0.9]],
    innerX: [[1.93, 0.46], [1.62, 0.52], [1.3, 0.58], [1.04, 0.66], [0.75, 0.75], [0.4, 0.775], [-0.5, 0.77], [-1.0, 0.68], [-1.5, 0.56], [-1.93, 0.5]],
    innerY: [[1.93, 0.676], [1.62, 0.728], [1.3, 0.75], [1.04, 0.748], [0.75, 0.745], [0.2, 0.752], [-0.58, 0.79], [-1.0, 0.826], [-1.93, 0.872]],
    middleY: [[1.93, 0.664], [1.62, 0.7], [1.3, 0.728], [1.04, 0.75], [0.75, 0.765], [-1.0, 0.834], [-1.93, 0.88]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.885]], y: [[1.02, 0.73], [0.2, 0.712], [-0.58, 0.75]], hem: 0.84 },
  nose: [
    [[0, 0.075, 2.42], [0, 0.22, 2.45], [0, 0.42, 2.49], [0, 0.55, 2.462], [0, 0.614, 2.33]],
    [[0.28, 0.075, 2.39], [0.28, 0.22, 2.42], [0.28, 0.42, 2.442], [0.28, 0.55, 2.41], [0.27, 0.616, 2.27]],
    [[0.54, 0.075, 2.315], [0.54, 0.22, 2.335], [0.54, 0.42, 2.335], [0.53, 0.562, 2.285], [0.5, 0.63, 2.16]],
    [[0.82, 0.075, 2.205], [0.82, 0.22, 2.21], [0.82, 0.42, 2.185], [0.8, 0.618, 2.095], [0.76, 0.7, 1.995]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.94, 0.668, 1.982], [0.87, 0.735, 1.948]],
  ],
  // The GT's tail: a thin deck that flies over the lights, a bulging panel in the middle, and at each side a pod that stands out and curls in.
  tail: [
    [[0, 0.36, -2.07], [0, 0.5, -2.15], [0, 0.69, -2.165], [0, 0.848, -2.075], [0, 0.9, -2.22]],
    [[0.34, 0.36, -2.065], [0.34, 0.51, -2.14], [0.34, 0.69, -2.15], [0.34, 0.85, -2.065], [0.34, 0.904, -2.218]],
    [[0.56, 0.36, -2.09], [0.56, 0.5, -2.15], [0.56, 0.68, -2.09], [0.56, 0.85, -2.03], [0.56, 0.908, -2.2]],
    [[0.7, 0.3, -2.11], [0.7, 0.5, -2.195], [0.7, 0.68, -2.075], [0.69, 0.848, -2.0], [0.7, 0.91, -2.165]],
    [[0.87, 0.14, -2.06], [0.87, 0.52, -2.135], [0.87, 0.68, -2.03], [0.86, 0.84, -1.965], [0.83, 0.9, -2.05]],
    [[0.95, 0.13, -1.99], [0.95, 0.52, -2.02], [0.95, 0.67, -1.97], [0.938, 0.8, -1.945], [0.88, 0.885, -1.965]],
  ],
  roof: [
    [0.16, 0.56, 1.06, 1.093],
    [-0.2, 0.585, 1.098, 1.131],
    [-0.7, 0.565, 1.084, 1.126],
    [-1.06, 0.5, 1.02, 1.068],
    [-1.42, 0.42, 0.95, 0.99],
    [-1.86, 0.34, 0.884, 0.9],
  ],
  screen: { foot: [[0, 0.758, 1.04], [0.4, 0.752, 0.97], [0.72, 0.731, 0.74]], pillar: 0.55 },
  hidden: [0.72, -1.0],
};

export function citroen(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.785;

  b.windscreen();
  // One drop of glass: the door, and a small pane that ends in a point.
  b.glass({ ...side, shape: [[0.6, 0.768], [0.13, 1.042], [-0.2, 1.074], [-0.4, 1.07], [-0.47, 0.8]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.525, 0.81], [-0.455, 1.066], [-0.66, 1.06], [-0.92, 1.01], [-1.12, 0.92], [-0.88, 0.856]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.92], [0.45, -0.98], [0.34, -1.6], [0, -1.64]], zone: (p) => p[1] > 0.89 && p[0] < 0.52 });

  // The front Citroën has on every car, as RallyX's Visa does: two bright lines from lamp to lamp that fold up into the chevrons.
  const [fold, end] = [0.14, 0.47];
  joined(b, { ...front, mat: 'Dark', depth: 0.03 }, [[[0, 0.418], [fold, 0.418], [fold, 0.535], [0, 0.535]], [[fold, 0.418], [0.44, 0.447], [end, 0.54], [fold, 0.535]]], 0, [fold]);
  for (const y of [0, -0.058]) {
    inside(b, front, 'Steel', ribbon([[fold, 0.515 + y], [end - 0.018, 0.523 + y]], 0.016), 0.034);
    inside(b, front, 'Steel', [[[0, 0.549 + y], [fold, 0.478 + y], [fold, 0.524 + y], [0, 0.603 + y]]], 0.036, ['Dark', 'Paint']);
  }

  // The lamp: a blade of light that goes on from the chrome, turns at the corner of the car and comes back underneath.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.454, 0.492], [0.68, 0.474], [0.866, 0.434], [0.947, 0.6], [0.935, 0.645], [0.471, 0.54]] });
  inside(b, front, 'Headlight', [...ribbon([[0.472, 0.522], [0.93, 0.616]], 0.026), [[0.9, 0.61], [0.936, 0.617], [0.944, 0.596], [0.872, 0.442], [0.846, 0.447]]], 0.024);

  // The mouth stands wide on the splitter. A slanting slot follows the lamp down.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.085], [0.6, 0.085], [0.64, 0.18], [0.54, 0.345], [0, 0.36]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.67, 0.285], [0.85, 0.28], [0.8, 0.36], [0.62, 0.385]] });

  // The tail of the GT, tidied up: a blade of red light each side that runs out round the corner, dark air between the panel in
  // the middle and the pods, and an arm of paint that comes out of each pod and crosses it.
  const [lamp, high, low]: Pt[][] = [
    [[0.32, 0.758], [0.4, 0.704], [0.72, 0.692], [0.945, 0.735], [0.935, 0.795], [0.38, 0.814]],
    [[0.35, 0.552], [0.665, 0.5], [0.745, 0.67], [0.415, 0.682]],
    [[0.2, 0.36], [0.665, 0.36], [0.65, 0.445], [0.29, 0.503]],
  ];
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: lamp });
  inside(b, rear, 'Taillight', [[[0.35, 0.756], [0.41, 0.716], [0.7, 0.706], [0.7, 0.744]], [[0.7, 0.706], [0.93, 0.745], [0.93, 0.762], [0.7, 0.744]], [[0.36, 0.768], [0.93, 0.773], [0.922, 0.785], [0.39, 0.802]]], 0.022);
  for (const shape of [high, low]) b.cut({ ...rear, mat: 'Dark', wall: 'Dark', depth: 0.09, shape });
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // Between the deck and the haunch the air goes under the skin.
  b.cut({ axis: 1, mat: 'Dark', depth: 0.05, shape: [[0.6, -1.22], [0.7, -1.3], [0.77, -1.84], [0.64, -1.86]], zone: (p) => p[1] > 0.82 && p[2] > -1.95 });

  // Two long vents that lean back like the arms of the badge. The livery's chevrons lie ahead of them and behind them.
  b.vent([[0.075, 1.734], [0.56, 1.37], [0.56, 1.19], [0.075, 1.554]]);
  // The big opening behind the door that feeds the engine.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.34, 0.4], [-0.73, 0.4], [-0.73, 0.735], [-0.6, 0.7]], zone: (p) => p[1] < 0.8 });

  if (near) {
    // Small chevrons in the mouth, as in the Visa's.
    for (const [row, y] of [0.125, 0.175, 0.225, 0.275].entries())
      for (let x = 0.045; x < 0.52 + (row < 2 ? 0.05 : 0.0) - row * 0.02; x += 0.09)
        for (const s of [-1, 1]) inside(b, front, 'Trim', [[[x, y + 0.028], [x + s * 0.043, y], [x + s * 0.043, y + 0.013], [x, y + 0.043]]], 0.045);
    // Lenses behind the blade of light, cut like diamonds.
    for (const [x, y, s] of [[0.69, 0.513, 0.026], [0.768, 0.517, 0.034], [0.85, 0.527, 0.036]]) {
      inside(b, front, 'Steel', [[[x - s, y], [x, y - s], [x + s, y], [x, y + s]]], 0.01);
      inside(b, front, 'Headlight', [[[x - s * 0.55, y], [x, y - s * 0.55], [x + s * 0.55, y], [x, y + s * 0.55]]], 0.016);
    }
    // The mesh in the dark air: slanting bars, a little inside.
    for (let k = 0; k < 4; k++) {
      const [x, y] = [0.4 + k * 0.075, 0.556 - k * 0.0125];
      inside(b, rear, 'Trim', [[[x, y], [x + 0.012, y], [x + 0.058, 0.66], [x + 0.046, 0.66]]], 0.03);
      inside(b, rear, 'Trim', [[[x - 0.1, 0.37], [x - 0.088, 0.37], [x - 0.065, 0.455], [x - 0.077, 0.455]]], 0.03);
    }
    // The black plate for the name, and the two struts of the diffuser under it.
    m.sticker({ ...rear, mat: 'Trim', depth: 0.006, shape: [[0, 0.43], [0.15, 0.435], [0.165, 0.49], [0, 0.487]] });
    m.plate('Steel', [[0.12, 0.43, -2.11], [0.136, 0.43, -2.11], [0.136, 0.36, -2.17], [0.12, 0.36, -2.17]], [0, 0.012, -0.008]);
    // A sharp edge along the end of the deck, and the shadow line that lifts it off the tail.
    m.sticker({ ...rear, mat: 'Dark', depth: 0.002, shape: [[0, 0.836], [0.69, 0.836], [0.72, 0.848], [0, 0.85]] });
    m.plate('Trim', [[0, 0.899, -2.215], [0.56, 0.907, -2.195], [0.56, 0.907, -2.208], [0, 0.899, -2.222]], [0, 0.006, 0]);
    // Slats over the engine, behind the glass.
    for (const z of [-1.68, -1.76]) m.inlay({ axis: 1, mat: 'Dark', depth: 0.012, shape: [[0, z], [0.29, z + 0.02], [0.28, z - 0.02], [0, z - 0.04]], zone: (p) => p[1] > 0.87 && p[0] < 0.45 });
    // The slot behind the rear wheel, and two fins on each corner of the nose.
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[-1.74, 0.36], [-1.86, 0.36], [-1.87, 0.55], [-1.8, 0.55]], zone: (p) => p[1] < 0.8 });
    for (const y of [0.29, 0.45]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    const outlet: Pt[] = [[0.92, 0.4], [0.86, 0.4], [0.74, 0.56], [0.84, 0.66]];
    fittings(b, { door: { front: 0.7, rear: -0.28, low: 0.4, high: 0.7 }, mirror: 0.52, outlet, scoop: true });
  }
  underside(m, detail, { z: -1.86, y: 0.87 });
  return assemble(m, detail);
}
