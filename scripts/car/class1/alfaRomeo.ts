import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * An Alfa Romeo coupe in Class 1 dress, after Luke's sheet: a bonnet that runs to a point over the upright shield, slim lamps
 * beside it, a long cabin between full haunches, and the round lamps and ducktail of the 4C at the back.
 */
const SPEC: ShellSpec = {
  corner: 0.712,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.83], [1.04, 0.8], [0.7, 0.8], [-0.45, 0.805], [-0.95, 0.84], [-1.5, 0.84], [-1.93, 0.8]],
    crestY: [[1.93, 0.752], [1.76, 0.802], [1.62, 0.826], [1.3, 0.828], [1.04, 0.785], [0.2, 0.748], [-0.45, 0.778], [-0.95, 0.882], [-1.2, 0.912], [-1.5, 0.902], [-1.93, 0.832]],
    // The creases of the bonnet: together at the shield, wide apart at the windscreen.
    innerX: [[1.93, 0.36], [1.62, 0.45], [1.3, 0.54], [0.9, 0.66], [0.55, 0.75], [0.25, 0.775], [-0.6, 0.77], [-1.1, 0.7], [-1.6, 0.62], [-1.93, 0.56]],
    innerY: [[1.93, 0.728], [1.62, 0.756], [1.3, 0.768], [1.04, 0.768], [0.6, 0.762], [0.2, 0.762], [-0.58, 0.788], [-1.0, 0.826], [-1.6, 0.846], [-1.93, 0.858]],
    middleY: [[1.93, 0.752], [1.62, 0.786], [1.3, 0.8], [1.04, 0.802], [0.6, 0.792], [-1.0, 0.836], [-1.6, 0.854], [-1.93, 0.872]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.736], [0.2, 0.722], [-0.58, 0.754]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.44], [0, 0.22, 2.468], [0, 0.42, 2.494], [0, 0.6, 2.478], [0, 0.682, 2.365]],
    [[0.2, 0.075, 2.4], [0.2, 0.22, 2.42], [0.2, 0.42, 2.442], [0.2, 0.598, 2.42], [0.195, 0.684, 2.3]],
    [[0.52, 0.075, 2.31], [0.52, 0.22, 2.33], [0.52, 0.42, 2.322], [0.51, 0.565, 2.27], [0.46, 0.68, 2.13]],
    [[0.82, 0.075, 2.19], [0.82, 0.22, 2.2], [0.82, 0.42, 2.178], [0.8, 0.6, 2.095], [0.76, 0.69, 2.01]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.938, 0.645, 1.988], [0.87, 0.72, 1.95]],
  ],
  // Round in every direction: it bulges out at the bumper, goes in under the lip and comes far round at the corners.
  tail: [
    [[0, 0.36, -2.11], [0, 0.5, -2.185], [0, 0.63, -2.18], [0, 0.8, -2.09], [0, 0.93, -2.215]],
    [[0.34, 0.36, -2.1], [0.34, 0.5, -2.172], [0.34, 0.63, -2.165], [0.34, 0.8, -2.08], [0.34, 0.922, -2.195]],
    [[0.62, 0.3, -2.07], [0.62, 0.5, -2.13], [0.62, 0.63, -2.12], [0.61, 0.79, -2.058], [0.59, 0.89, -2.125]],
    [[0.81, 0.14, -2.02], [0.81, 0.48, -2.066], [0.81, 0.63, -2.05], [0.79, 0.775, -2.01], [0.75, 0.852, -2.035]],
    [[0.94, 0.13, -1.965], [0.94, 0.45, -1.99], [0.94, 0.63, -1.98], [0.91, 0.76, -1.962], [0.84, 0.822, -1.965]],
  ],
  roof: [
    [0.0, 0.58, 1.078, 1.114],
    [-0.38, 0.6, 1.108, 1.146],
    [-0.78, 0.585, 1.096, 1.14],
    [-1.16, 0.54, 1.034, 1.086],
    [-1.52, 0.475, 0.95, 0.994],
    [-1.88, 0.41, 0.868, 0.886],
  ],
  screen: { foot: [[0, 0.79, 0.82], [0.4, 0.778, 0.75], [0.72, 0.746, 0.54]], pillar: 0.36 },
  hidden: [0.52, -1.0],
};

const circle = (x: number, y: number, r: number, n: number): Pt[] => Array.from({ length: n }, (_, k): Pt => [x + r * Math.cos((2 * Math.PI * (k + 0.5)) / n), y + r * Math.sin((2 * Math.PI * (k + 0.5)) / n)]);

export function alfaRomeo(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // Side windows that end in a point which turns up behind the door.
  b.windscreen();
  b.glass({ ...side, shape: [[0.39, 0.782], [-0.04, 1.056], [-0.38, 1.082], [-0.54, 1.08], [-0.58, 0.808]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.635, 0.814], [-0.595, 1.078], [-0.78, 1.07], [-1.02, 1.02], [-1.14, 0.95], [-0.96, 0.846]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.02], [0.51, -1.05], [0.42, -1.74], [0, -1.76]], zone: (p) => p[1] > 0.875 && p[0] < 0.55 });

  // The face: the shield down to the splitter in its bright frame, an intake on each side of it, and slim lamps above those.
  b.cut({ ...front, mat: 'Steel', depth: 0, shape: [[0, 0.092], [0.032, 0.105], [0.2, 0.5], [0.202, 0.56], [0.165, 0.605], [0, 0.622]] });
  b.cut({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.07, shape: [[0, 0.15], [0.014, 0.155], [0.163, 0.502], [0.165, 0.547], [0.142, 0.577], [0, 0.59]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0.11, 0.09], [0.63, 0.09], [0.642, 0.17], [0.57, 0.35], [0.225, 0.305]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.69, 0.295], [0.9, 0.285], [0.93, 0.44], [0.86, 0.42]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.27, 0.476], [0.5, 0.443], [0.86, 0.488], [0.945, 0.57], [0.935, 0.652], [0.62, 0.572]] });
  /** Three hooks of light: along the bottom and up at the outside. */
  for (const [x, y] of [[0.47, 0.466], [0.625, 0.487], [0.78, 0.512]]) {
    const hook = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.02 : 0.006, shape });
    hook(stroke([x, y], [x + 0.1, y + 0.018], 0.022));
    hook(stroke([x + 0.1, y + 0.01], [x + 0.13, y + 0.078], 0.022));
  }

  // The tail: one round lamp on each side in a black ring, the plate's recess, and black below.
  const n = near ? 14 : 8;
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: circle(0.74, 0.69, 0.112, n) });
  const lamp = (mat: 'Taillight' | 'Dark', on: 'Taillight' | 'Dark', r: number, depth: number) => m.sticker({ ...rear, on: [on], mat, depth, shape: circle(0.74, 0.69, r, n) });
  lamp('Taillight', 'Dark', 0.094, near ? 0.028 : 0.006);
  if (near) {
    lamp('Dark', 'Taillight', 0.062, 0.003);
    lamp('Taillight', 'Dark', 0.046, 0.012);
  }
  b.cut({ ...rear, mat: 'Trim', depth: 0.04, shape: [[0, 0.36], [0.62, 0.36], [0.55, 0.435], [0, 0.455]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.83, 0.13], [0.83, 0.34], [0.55, 0.34]] });

  // Two deep vents inside the creases of the bonnet.
  b.vent([[0.14, 1.42], [0.39, 1.52], [0.58, 0.84], [0.19, 0.93]]);

  if (near) {
    m.inlay({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.51], [0.27, 0.51], [0.21, 0.635], [0, 0.635]] });
    // Bars across the shield, and slats in the intakes.
    for (const y of [0.24, 0.31, 0.38, 0.45]) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: [[0, y], [0.012 + (y - 0.15) * 0.42, y], [0.012 + (y - 0.138) * 0.42, y + 0.013], [0, y + 0.013]] });
    for (const y of [0.16, 0.225]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0.2, y], [0.59, y], [0.585, y + 0.014], [0.2, y + 0.014]] });
    // The lip across the boot, and the rain light in the black under it.
    const lip: P[] = [[0, 0.93, -2.2], [0.34, 0.922, -2.18], [0.59, 0.89, -2.11], [0.52, 0.892, -1.98], [0, 0.905, -2.02]];
    for (const part of [[0, 1, 4], [1, 2, 3, 4]]) m.plate('Paint2', part.map((i) => lip[i]), [0, 0.014, 0]);
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.375], [0.035, 0.375], [0.035, 0.43], [0, 0.43]] });
    // The tall outlet behind the front wheel with two blades in it, and the black that climbs to the rear wheel.
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.93, 0.38], [0.79, 0.38], [0.71, 0.66], [0.9, 0.7]], zone: low });
    for (const z of [0.86, 0.8]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.036, shape: stroke([z + 0.02, 0.38], [z - 0.05, 0.685], 0.014), zone: low });
    m.sticker({ ...side, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[0.15, 0.352], [-0.38, 0.352], [-0.38, 0.41]], zone: low });
    m.sticker({ ...side, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[-0.38, 0.352], [-0.575, 0.352], [-0.575, 0.54], [-0.38, 0.41]], zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.67], [-0.61, 0.58]], zone: low });
    // Two fins on each corner of the nose.
    for (const y of [0.3, 0.47]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.58, rear: -0.53, low: 0.4, high: 0.712 }, mirror: 0.36, exhaust: { x: 0.42, y: 0.405, z: -2.18 } });
  }
  underside(m, detail, { z: -1.86, y: 0.86 });
  return assemble(m, detail);
}
