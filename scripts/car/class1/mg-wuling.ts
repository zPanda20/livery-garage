import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * One body for two makes: the MG Cyberster as a coupe, in Class 1 dress. A long bonnet whose creases run together at a
 * nose that dives, the cabin far back, a short fast roof, swollen haunches and a cut-off tail with a kick.
 */
const SPEC: ShellSpec = {
  corner: 0.695,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.82], [1.04, 0.8], [0.7, 0.8], [-0.58, 0.8], [-0.95, 0.83], [-1.5, 0.84], [-1.93, 0.86]],
    crestY: [[1.93, 0.715], [1.76, 0.782], [1.62, 0.814], [1.3, 0.818], [1.04, 0.778], [0.2, 0.746], [-0.58, 0.786], [-0.95, 0.862], [-1.2, 0.884], [-1.5, 0.878], [-1.93, 0.846]],
    innerX: [[1.93, 0.4], [1.62, 0.47], [1.3, 0.55], [1.04, 0.61], [0.6, 0.7], [0.3, 0.77], [-0.7, 0.77], [-1.1, 0.7], [-1.6, 0.6], [-1.93, 0.56]],
    innerY: [[1.93, 0.702], [1.62, 0.746], [1.3, 0.768], [1.04, 0.77], [0.6, 0.766], [0.2, 0.764], [-0.58, 0.79], [-1.0, 0.822], [-1.93, 0.858]],
    middleY: [[1.93, 0.672], [1.62, 0.714], [1.3, 0.744], [1.04, 0.766], [0.6, 0.782], [-1.0, 0.826], [-1.93, 0.866]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.734], [0.2, 0.722], [-0.58, 0.752]], hem: 0.845 },
  nose: [
    [[0, 0.075, 2.44], [0, 0.22, 2.465], [0, 0.36, 2.485], [0, 0.5, 2.465], [0, 0.585, 2.35]],
    [[0.28, 0.075, 2.405], [0.28, 0.22, 2.43], [0.28, 0.36, 2.445], [0.28, 0.505, 2.415], [0.24, 0.604, 2.29]],
    [[0.54, 0.075, 2.335], [0.54, 0.22, 2.355], [0.54, 0.36, 2.36], [0.53, 0.525, 2.31], [0.48, 0.62, 2.18]],
    [[0.82, 0.075, 2.21], [0.82, 0.22, 2.22], [0.82, 0.4, 2.2], [0.8, 0.585, 2.115], [0.75, 0.668, 2.02]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.935, 0.635, 1.99], [0.86, 0.7, 1.95]],
  ],
  tail: [
    [[0, 0.36, -2.16], [0, 0.47, -2.18], [0, 0.6, -2.185], [0, 0.8, -2.172], [0, 0.905, -2.218]],
    [[0.34, 0.36, -2.155], [0.34, 0.47, -2.175], [0.34, 0.6, -2.18], [0.34, 0.8, -2.167], [0.34, 0.9, -2.212]],
    [[0.62, 0.36, -2.13], [0.62, 0.47, -2.15], [0.62, 0.6, -2.155], [0.62, 0.795, -2.142], [0.61, 0.888, -2.175]],
    [[0.86, 0.14, -2.08], [0.86, 0.47, -2.09], [0.86, 0.62, -2.09], [0.85, 0.785, -2.074], [0.8, 0.862, -2.07]],
    [[0.95, 0.13, -2.0], [0.95, 0.43, -2.005], [0.95, 0.64, -2.0], [0.935, 0.78, -1.98], [0.88, 0.832, -1.98]],
  ],
  roof: [
    [-0.12, 0.585, 1.086, 1.122],
    [-0.46, 0.6, 1.108, 1.144],
    [-0.84, 0.585, 1.088, 1.132],
    [-1.2, 0.54, 1.026, 1.078],
    [-1.56, 0.48, 0.95, 1.0],
    [-1.92, 0.42, 0.874, 0.912],
  ],
  screen: { foot: [[0, 0.776, 0.68], [0.4, 0.77, 0.62], [0.72, 0.745, 0.42]], pillar: 0.24 },
  hidden: [0.4, -1.0],
};

/** What makes the car an MG or a Wuling: only its lights. */
type Lights = (b: Shell) => void;

function body(detail: Detail, lights: Lights): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  b.windscreen();
  b.glass({ ...side, shape: [[0.27, 0.786], [-0.15, 1.06], [-0.42, 1.083], [-0.56, 1.078], [-0.6, 0.808]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.655, 0.812], [-0.615, 1.078], [-0.82, 1.062], [-1.42, 0.93], [-1.16, 0.855]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.86], [0.49, -0.9], [0.4, -1.8], [0, -1.83]], zone: (p) => p[1] > 0.87 && p[0] < 0.55 });

  // The face: a wide mouth low down with a painted blade that sweeps up from under it to the corner, and a slot for the brakes above the blade.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.076], [0.4, 0.076], [0.635, 0.24], [0.6, 0.3], [0.44, 0.362], [0, 0.372]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.68, 0.34], [0.9, 0.285], [0.925, 0.42], [0.72, 0.39]] });

  // Two long vents that follow the creases of the bonnet.
  b.vent([[0.13, 1.46], [0.44, 1.52], [0.6, 0.72], [0.22, 0.8]]);

  // The black below the tail.
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.55, 0.36], [0.48, 0.47], [0, 0.48]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });
  lights(b);

  if (near) {
    // Slats in the mouth.
    for (const y of [0.14, 0.21, 0.28]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0, y], [0.6, y], [0.6, y + 0.014], [0, y + 0.014]] });
    // The scoop in front of the rear wheel, and the crease that climbs to it.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.4], [-0.725, 0.37], [-0.725, 0.7], [-0.61, 0.62]], zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose.
    for (const y of [0.3, 0.45]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.46, rear: -0.52, low: 0.4, high: 0.712 }, mirror: 0.24 });
  }
  underside(m, detail, { z: -1.88, y: 0.87 });
  return assemble(m, detail);
}

const lamp = (b: Shell, view: typeof front | typeof rear, shape: Pt[], proud = 0.008) =>
  b.m.sticker({ ...view, on: ['Dark'], mat: view === front ? 'Headlight' : 'Taillight', depth: b.near ? proud : 0.008, shape });

/**
 * After the Cyberster and MG's own coupe of it, the Cyber GTS concept: teardrop lamps with a blade of light along the
 * top and two round ones below it. At the back a thin bar of light across the whole car that turns down at its ends
 * like a staple, and inside each end a thick arrow that points outwards.
 */
export const mg = (detail: Detail) =>
  body(detail, (b) => {
    b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.49, 0.475], [0.6, 0.45], [0.8, 0.47], [0.94, 0.56], [0.935, 0.692], [0.8, 0.645], [0.62, 0.555]] });
    lamp(b, front, [[0.54, 0.495], [0.63, 0.515], [0.8, 0.605], [0.925, 0.648], [0.922, 0.675], [0.8, 0.63], [0.62, 0.54]], 0.02);
    if (b.near)
      for (const [x, y, r] of [[0.755, 0.527, 0.04], [0.86, 0.572, 0.034]])
        lamp(b, front, [0, 1, 2, 3, 4, 5].map((k): Pt => [x + r * Math.cos((k * Math.PI) / 3), y + r * Math.sin((k * Math.PI) / 3)]), 0.02);

    b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.752], [0.36, 0.752], [0.36, 0.806], [0, 0.808]] });
    b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.36, 0.635], [0.66, 0.51], [0.93, 0.51], [0.938, 0.79], [0.6, 0.802], [0.36, 0.806]] });
    lamp(b, rear, [[0, 0.766], [0.6, 0.762], [0.6, 0.79], [0, 0.794]]);
    lamp(b, rear, [[0.6, 0.762], [0.928, 0.746], [0.93, 0.776], [0.6, 0.79]]);
    lamp(b, rear, stroke([0.917, 0.755], [0.905, 0.53], 0.028));
    // The arrow: a thick shaft and a broad head with a notch.
    lamp(b, rear, [[0.4, 0.655], [0.74, 0.625], [0.74, 0.675], [0.4, 0.688]]);
    lamp(b, rear, [[0.64, 0.738], [0.725, 0.734], [0.872, 0.642], [0.76, 0.647]]);
    lamp(b, rear, [[0.64, 0.545], [0.725, 0.542], [0.872, 0.642], [0.76, 0.647]]);
  });

/** Its RallyX car's lights: two square lamps stacked at each corner with a thin line of light between them, and three square blocks up each side of the tail. */
export const wuling = (detail: Detail) =>
  body(detail, (b) => {
    const frame = (view: typeof front | typeof rear, [x0, y0, x1, y1]: [number, number, number, number], w: number, lean = 0) => {
      const [h, k] = [(y: number) => (y - y0) * lean, w];
      if (!b.near) return lamp(b, view, [[x0, y0], [x1, y0], [x1 + h(y1), y1], [x0 + h(y1), y1]]);
      lamp(b, view, [[x0, y0], [x1, y0], [x1, y0 + k], [x0, y0 + k]]);
      lamp(b, view, [[x0 + h(y1 - k), y1 - k], [x1 + h(y1 - k), y1 - k], [x1 + h(y1), y1], [x0 + h(y1), y1]]);
      lamp(b, view, [[x0, y0], [x0 + k, y0], [x0 + k + h(y1), y1], [x0 + h(y1), y1]]);
      lamp(b, view, [[x1 - k, y0], [x1, y0], [x1 + h(y1), y1], [x1 - k + h(y1), y1]]);
    };
    b.cut({ ...front, mat: 'Dark', depth: 0.035, shape: [[0.62, 0.42], [0.92, 0.42], [0.92, 0.655], [0.62, 0.575]] });
    frame(front, [0.65, 0.435, 0.9, 0.51], 0.02);
    lamp(b, front, [[0.65, 0.53], [0.9, 0.53], [0.9, 0.63], [0.65, 0.565]]);
    b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: [[0.16, 0.44], [0.62, 0.465], [0.62, 0.505], [0.16, 0.48]] });
    lamp(b, front, [[0.17, 0.452], [0.62, 0.477], [0.62, 0.495], [0.17, 0.47]]);

    b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.62, 0.5], [0.9, 0.5], [0.9, 0.82], [0.62, 0.835]] });
    for (const y of [0.515, 0.615, 0.715]) frame(rear, [0.645, y, 0.88, y + 0.08], 0.02);
  });
