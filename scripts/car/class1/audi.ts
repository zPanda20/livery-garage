import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The R8 in Class 1 dress: the big six-sided grille low in a wide nose, the cabin far forward, dark blades behind the doors, and the tail of the RS3. */
const SPEC: ShellSpec = {
  corner: 0.65,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.83], [1.04, 0.8], [0.7, 0.8], [-0.58, 0.82], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.86]],
    crestY: [[1.93, 0.676], [1.76, 0.782], [1.62, 0.822], [1.3, 0.832], [1.04, 0.786], [0.2, 0.742], [-0.58, 0.79], [-0.95, 0.872], [-1.2, 0.892], [-1.5, 0.888], [-1.93, 0.86]],
    innerX: [[1.93, 0.5], [1.62, 0.52], [1.3, 0.57], [1.04, 0.65], [0.8, 0.745], [0.4, 0.775], [-0.45, 0.768], [-0.95, 0.68], [-1.5, 0.56], [-1.93, 0.5]],
    innerY: [[1.93, 0.592], [1.62, 0.676], [1.3, 0.724], [1.04, 0.744], [0.75, 0.742], [0.2, 0.75], [-0.58, 0.798], [-1.0, 0.836], [-1.93, 0.862]],
    middleY: [[1.93, 0.602], [1.62, 0.688], [1.3, 0.742], [1.04, 0.766], [0.75, 0.768], [-1.0, 0.844], [-1.93, 0.872]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.885]], y: [[1.02, 0.73], [0.2, 0.718], [-0.58, 0.754]], hem: 0.84 },
  nose: [
    [[0, 0.075, 2.44], [0, 0.182, 2.468], [0, 0.337, 2.482], [0, 0.468, 2.442], [0, 0.532, 2.28]],
    [[0.3, 0.075, 2.412], [0.3, 0.182, 2.438], [0.3, 0.337, 2.45], [0.3, 0.468, 2.406], [0.28, 0.535, 2.24]],
    [[0.52, 0.075, 2.345], [0.52, 0.182, 2.368], [0.52, 0.337, 2.374], [0.515, 0.471, 2.318], [0.49, 0.545, 2.16]],
    [[0.83, 0.075, 2.2], [0.83, 0.191, 2.212], [0.83, 0.363, 2.2], [0.82, 0.496, 2.135], [0.77, 0.599, 2.0]],
    [[0.95, 0.075, 2.05], [0.95, 0.2, 2.05], [0.95, 0.372, 2.04], [0.94, 0.552, 2.0], [0.87, 0.623, 1.955]],
  ],
  // After the RS3: a thin lip, a hollow panel with the lights, and a bumper that stands out.
  tail: [
    [[0, 0.36, -2.155], [0, 0.5, -2.212], [0, 0.655, -2.14], [0, 0.805, -2.105], [0, 0.898, -2.21]],
    [[0.34, 0.36, -2.15], [0.34, 0.5, -2.206], [0.34, 0.655, -2.134], [0.34, 0.805, -2.098], [0.34, 0.895, -2.2]],
    [[0.62, 0.36, -2.13], [0.62, 0.5, -2.18], [0.62, 0.655, -2.11], [0.62, 0.803, -2.072], [0.61, 0.885, -2.16]],
    [[0.86, 0.14, -2.07], [0.86, 0.49, -2.11], [0.86, 0.65, -2.055], [0.85, 0.797, -2.02], [0.8, 0.87, -2.07]],
    [[0.95, 0.13, -1.99], [0.95, 0.48, -2.005], [0.95, 0.645, -1.99], [0.935, 0.785, -1.968], [0.88, 0.845, -1.98]],
  ],
  roof: [
    [0.2, 0.56, 1.068, 1.1],
    [-0.14, 0.58, 1.096, 1.13], // Lower than its sisters', because the scoop stands on it.
    [-0.52, 0.565, 1.08, 1.122],
    [-0.94, 0.51, 1.02, 1.068],
    [-1.36, 0.445, 0.94, 0.978],
    [-1.78, 0.38, 0.874, 0.892],
  ],
  screen: { foot: [[0, 0.766, 1.06], [0.4, 0.758, 1.0], [0.72, 0.736, 0.78]], pillar: 0.58 },
  hidden: [0.75, -1.0],
};

/** Half of the single frame, bottom to top: widest near its top, a short slant to a flat upper edge, and sides that run in towards the splitter. */
const GRILLE: Pt[] = [[0, 0.107], [0.4, 0.107], [0.505, 0.402], [0.435, 0.454], [0, 0.459]];
/** The duct under each lamp: it leans outwards with the lamp. */
const DUCT: Pt[] = [[0.655, 0.268], [0.8, 0.268], [0.93, 0.422], [0.735, 0.4]];
/** Whether a point is at least `margin` inside a convex shape that goes round anticlockwise. The middle of the car is not an edge. */
const inside = (shape: Pt[], margin: number) => ([x, y]: Pt) =>
  shape.every(([x0, y0], i) => {
    const [x1, y1] = shape[(i + 1) % shape.length];
    return (x0 === 0 && x1 === 0) || ((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) / Math.hypot(x1 - x0, y1 - y0) >= margin;
  });

export function audi(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.79;
  const low = (p: P) => p[1] < 0.8;
  b.windscreen();
  b.glass({ ...side, shape: [[0.62, 0.772], [0.17, 1.05], [-0.14, 1.076], [-0.36, 1.078], [-0.46, 0.806]], zone: inCabin });
  // The blade goes on up the pillar behind the window.
  b.cut({ ...side, mat: 'Trim', shape: [[-0.49, 0.812], [-0.39, 1.072], [-0.52, 1.062], [-0.68, 0.832]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.66], [0.48, -0.7], [0.36, -1.6], [0, -1.63]], zone: (p) => p[1] > 0.87 && p[0] < 0.56 });

  /** Honeycomb: rows of zigzag lines, joined by short uprights, wherever one end is `within`. The edge of the opening cuts them off. */
  const honeycomb = (view: typeof front | typeof rear, mat: 'Steel' | 'Rim', [x0, x1]: Pt, [y0, y1]: Pt, within: (p: Pt) => boolean, depth: number, h: number) => {
    const [w, t] = [h * 1.72, 0.0065];
    const line = (p: Pt, q: Pt) => (within(p) || within(q)) && m.sticker({ ...view, on: ['Dark'], mat, depth, shape: stroke(p, q, t) });
    for (let row = 0, y = y0; y < y1; row++, y += h * 3)
      for (let k = 0, x = x0; x < x1; k++, x += w) {
        const up = (k + row) % 2;
        line([x, y + (up ? h : 0)], [x + w, y + (up ? 0 : h)]);
        if (up) line([x, y + h], [x, y + h * 3]);
      }
  };

  // The single frame, with a thin bright edge all round.
  b.cut({ ...front, mat: 'Steel', shape: [[0, 0.097], [0.408, 0.097], [0.518, 0.404], [0.44, 0.464], [0, 0.469]] });
  b.cut({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.045, shape: GRILLE });
  // The R8's slot between the grille and the edge of the bonnet, in three parts.
  b.cut({ ...front, mat: 'Dark', depth: 0.015, shape: [[0, 0.477], [0.135, 0.477], [0.13, 0.49], [0, 0.49]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.015, shape: [[0.15, 0.477], [0.415, 0.477], [0.375, 0.49], [0.145, 0.49]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: DUCT });

  // The lamps: a sharp point beside the grille, a flat lower edge, and a top that climbs to a high square end over the wheel.
  b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: [[0.535, 0.483], [0.615, 0.438], [0.935, 0.464], [0.945, 0.582], [0.9, 0.58]] });
  const light = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.013 : 0.006, shape });
  // One bright line round it, thick below, and at the outside two strokes that lean the same way.
  light([[0.547, 0.482], [0.618, 0.442], [0.622, 0.459], [0.573, 0.486]]);
  light([[0.618, 0.442], [0.93, 0.467], [0.931, 0.484], [0.622, 0.459]]);
  if (near) light([[0.547, 0.482], [0.573, 0.486], [0.81, 0.547], [0.81, 0.555]]);
  light([[0.772, 0.466], [0.8, 0.469], [0.838, 0.561], [0.81, 0.554]]);
  light([[0.885, 0.477], [0.93, 0.48], [0.94, 0.578], [0.905, 0.576]]);
  light([[0.81, 0.539], [0.935, 0.558], [0.94, 0.578], [0.9, 0.576], [0.81, 0.554]]);

  // The tail: wedge-shaped lights with three teeth, then a band of honeycomb across the bumper.
  b.cut({ ...rear, mat: 'Dark', depth: 0.018, shape: [[0.36, 0.735], [0.58, 0.668], [0.946, 0.662], [0.936, 0.785], [0.58, 0.796]] });
  const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.008, shape });
  red([[0.39, 0.737], [0.58, 0.748], [0.938, 0.742], [0.934, 0.777], [0.58, 0.786]]);
  for (const x of [0.6, 0.715, 0.83]) red([[x - 0.035, 0.682], [x + 0.055, 0.679], [x + 0.095, 0.732], [x + 0.005, 0.735]]);
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.45], [0.85, 0.45], [0.932, 0.49], [0.932, 0.54], [0, 0.54]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.86, 0.36], [0.8, 0.43], [0, 0.43]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // The bonnet: one wide opening across the middle, and a small hooked one beside it on each side.
  b.vent([[0, 1.5], [0.36, 1.46], [0.4, 1.1], [0, 1.14]], 2);
  if (near) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.43, 1.74], [0.53, 1.58], [0.55, 1.44], [0.45, 1.56]], zone: (p) => p[1] > 0.6 });

  // The blade behind the door, and the opening it feeds.
  b.cut({ ...side, mat: 'Trim', shape: [[-0.3, 0.74], [-0.42, 0.4], [-0.73, 0.4], [-0.73, 0.765], [-0.5, 0.75]], zone: low });
  b.cut({ ...side, on: ['Trim'], mat: 'Dark', depth: 0.06, shape: [[-0.56, 0.71], [-0.62, 0.43], [-0.725, 0.43], [-0.725, 0.73]], zone: (p) => low(p) && p[1] > 0.4 });

  if (near) {
    honeycomb(front, 'Steel', [0, 0.6], [0.105, 0.46], inside(GRILLE, 0.014), 0.03, 0.0272);
    honeycomb(front, 'Steel', [0.64, 0.94], [0.254, 0.43], inside(DUCT, 0.008), 0.03, 0.021);
    // Slats over the front wheels.
    for (const z of [1.62, 1.52, 1.42]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.74, z], [0.88, z + 0.02], [0.88, z - 0.035], [0.74, z - 0.055]], zone: (p) => p[1] > 0.77 });
    honeycomb(rear, 'Rim', [0, 0.9], [0.456, 0.53], ([x, y]) => y < 0.538 && x < 0.72, 0.02, 0.02);
    // One wide oval pipe in each corner of the diffuser.
    const pipe = (r: number, z: number): P[] => Array.from({ length: 8 }, (_, k): P => [0.6 + r * 1.75 * Math.cos(((k + 0.5) * Math.PI) / 4), 0.402 + r * Math.sin(((k + 0.5) * Math.PI) / 4), z]);
    const [outer, inner, root] = [pipe(0.052, -2.215), pipe(0.041, -2.215), pipe(0.052, -2.09)];
    for (let k = 0; k < 8; k++) {
      const q = (k + 1) % 8;
      m.face('Steel', [outer[k], outer[q], root[q], root[k]], { from: [0.6, 0.402, -2.15] });
      m.face('Steel', [outer[k], outer[q], inner[q], inner[k]], { dir: [0, 0, -1] });
    }
    m.face('Dark', pipe(0.042, -2.2), { dir: [0, 0, -1] });
    // Vents beside the engine's window.
    for (const z of [-1.04, -1.2]) m.inlay({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.6, z], [0.74, z - 0.03], [0.74, z - 0.09], [0.58, z - 0.06]], zone: (p) => p[1] > 0.8 && p[0] > 0.52 });
    for (const y of [0.29, 0.41]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.7, rear: -0.26, low: 0.4, high: 0.705 }, mirror: 0.54, outlet: [[0.9, 0.42], [0.82, 0.42], [0.8, 0.62], [0.87, 0.62]], scoop: true });
  }
  underside(m, detail, { z: -1.8, y: 0.85 });
  return assemble(m, detail);
}
