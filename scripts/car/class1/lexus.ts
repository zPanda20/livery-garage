import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined, pipe } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Lexus: "basically an LFA made to fit C1 regulations" (Luke), after the new LFA in the pictures. A long low bonnet between
 * high wings, a plain painted nose over one wide mouth, pointed lamps with a ladder of light down the corner, a dark cabin far
 * back whose roof runs down to a ducktail, and at the rear one thin line of light that folds round each corner. The three
 * pipes in the middle are the first LFA's.
 */
const SPEC: ShellSpec = {
  corner: 0.695,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.82], [1.04, 0.79], [0.7, 0.79], [-0.4, 0.8], [-0.95, 0.85], [-1.5, 0.84], [-1.93, 0.81]],
    crestY: [[1.93, 0.744], [1.76, 0.812], [1.62, 0.842], [1.3, 0.846], [1.04, 0.802], [0.2, 0.752], [-0.4, 0.778], [-0.95, 0.88], [-1.2, 0.908], [-1.5, 0.906], [-1.93, 0.874]],
    innerX: [[1.93, 0.46], [1.62, 0.52], [1.3, 0.57], [0.9, 0.64], [0.5, 0.74], [0.2, 0.77], [-0.6, 0.765], [-1.1, 0.68], [-1.6, 0.58], [-1.93, 0.52]],
    innerY: [[1.93, 0.688], [1.62, 0.728], [1.3, 0.75], [1.04, 0.76], [0.6, 0.762], [0.2, 0.762], [-0.58, 0.79], [-1.0, 0.828], [-1.6, 0.864], [-1.93, 0.89]],
    middleY: [[1.93, 0.692], [1.62, 0.738], [1.3, 0.768], [1.04, 0.784], [0.6, 0.79], [-1.0, 0.84], [-1.93, 0.908]],
  },
  door: { x: [[1.02, 0.88], [0.2, 0.862], [-0.58, 0.876]], y: [[1.02, 0.74], [0.2, 0.724], [-0.58, 0.758]], hem: 0.836 },
  // One plain panel leans back from the edge above the mouth to the bonnet, and the foot runs back under it.
  nose: [
    [[0, 0.075, 2.38], [0, 0.345, 2.482], [0, 0.44, 2.5], [0, 0.566, 2.44], [0, 0.624, 2.27]],
    [[0.3, 0.075, 2.36], [0.3, 0.345, 2.446], [0.3, 0.44, 2.462], [0.3, 0.566, 2.396], [0.29, 0.63, 2.23]],
    [[0.56, 0.075, 2.3], [0.56, 0.32, 2.35], [0.56, 0.44, 2.36], [0.55, 0.58, 2.276], [0.5, 0.65, 2.14]],
    [[0.82, 0.075, 2.2], [0.82, 0.25, 2.21], [0.82, 0.43, 2.182], [0.8, 0.612, 2.088], [0.75, 0.688, 1.99]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.94, 0.644, 1.985], [0.865, 0.71, 1.95]],
  ],
  // Upright and cut with straight edges: the line of light sits under the lip of the ducktail, and the bumper stands out below.
  tail: [
    [[0, 0.36, -2.05], [0, 0.5, -2.19], [0, 0.64, -2.13], [0, 0.812, -2.12], [0, 0.93, -2.215]],
    [[0.34, 0.36, -2.045], [0.34, 0.5, -2.18], [0.34, 0.64, -2.12], [0.34, 0.81, -2.11], [0.34, 0.925, -2.2]],
    [[0.62, 0.36, -2.03], [0.62, 0.5, -2.145], [0.62, 0.64, -2.09], [0.62, 0.804, -2.08], [0.6, 0.908, -2.15]],
    [[0.85, 0.14, -2.0], [0.85, 0.5, -2.065], [0.85, 0.64, -2.035], [0.845, 0.79, -2.015], [0.79, 0.878, -2.05]],
    [[0.95, 0.13, -1.97], [0.95, 0.5, -1.99], [0.95, 0.64, -1.98], [0.94, 0.775, -1.965], [0.875, 0.852, -1.965]],
  ],
  roof: [
    [-0.08, 0.575, 1.076, 1.11],
    [-0.4, 0.595, 1.112, 1.146],
    [-0.76, 0.57, 1.09, 1.134],
    [-1.12, 0.52, 1.03, 1.082],
    [-1.5, 0.46, 0.95, 0.996],
    [-1.88, 0.4, 0.884, 0.904],
  ],
  screen: { foot: [[0, 0.782, 0.76], [0.4, 0.774, 0.7], [0.72, 0.745, 0.49]], pillar: 0.31 },
  hidden: [0.48, -1.0],
};

export function lexus(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;
  const mid = (t: { p: P[] }) => [0, 1, 2].map((k) => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3) as P;

  // The dark cabin: roof and front pillars take the second colour. The flanks below stay in the car's own.
  for (const t of m.tris) {
    const c = mid(t);
    const roof = t.p.every((p) => p[1] > 0.86 && p[0] < 0.6) && c[2] > -1.9 && c[0] < 0.54;
    const pillar = c[2] > -0.08 && c[2] < 0.76 && t.p.every((p) => p[0] < 0.785) && t.p.some((p) => p[1] > 1.05);
    if (t.mat === 'Paint' && (roof || pillar)) t.mat = 'Paint2';
  }

  b.windscreen();
  // A long door window, and behind it a dark arrowhead that points up along the falling roof.
  b.glass({ ...side, shape: [[0.34, 0.782], [-0.09, 1.05], [-0.4, 1.088], [-0.62, 1.078], [-0.75, 0.815]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.8, 0.85], [-0.665, 1.072], [-0.86, 1.05], [-1.3, 0.94]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.86], [0.5, -0.9], [0.37, -1.72], [0, -1.76]], zone: (p) => p[1] > 0.905 && p[0] < 0.55 });

  // The mouth, wide at the foot, with a dark blade leaning in each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.085], [0.6, 0.085], [0.455, 0.318], [0.42, 0.338], [0, 0.345]] });
  const blade = (mat: 'Trim' | 'Steel', shape: Pt[], proud: number) => m.sticker({ ...front, on: ['Dark'], mat, depth: near ? proud : 0.006, shape });
  blade('Trim', [[0.34, 0.09], [0.575, 0.09], [0.45, 0.295], [0.42, 0.295]], 0.07);
  blade('Steel', [[0.41, 0.105], [0.455, 0.105], [0.452, 0.215], [0.436, 0.235]], 0.082);
  blade('Trim', [[0.1, 0.09], [0.25, 0.09], [0.17, 0.2]], 0.06);

  // The cheek under the lamp folds in towards the ladder of light: painted, so that a livery goes on over it.
  b.cut({ ...front, mat: 'Paint', wall: 'Paint', depth: near ? 0.035 : 0.004, shape: [[0.55, 0.425], [0.77, 0.292], [0.83, 0.292], [0.83, 0.492], [0.72, 0.478]] });

  // The lamps: an arrow that points at the badge, and at its broad end a black strip down the corner.
  const corner = 0.8;
  joined(b, { ...front, mat: 'Dark', depth: 0.028 }, [
    [[0.42, 0.462], [corner, 0.495], [corner, 0.606], [0.72, 0.588]],
    [[corner, 0.495], [0.845, 0.3], [0.905, 0.32], [0.945, 0.46], [0.94, 0.655], [corner, 0.606]],
  ], 0, [corner]);
  const light = (shapes: Pt[][], proud = 0.02) => inside(b, front, 'Headlight', shapes, proud);
  light([[[0.43, 0.464], [corner, 0.499], [corner, 0.52], [0.5, 0.488]], [[corner, 0.499], [0.842, 0.485], [0.842, 0.505], [corner, 0.52]]]);
  for (const y of near ? [0.45, 0.413, 0.376, 0.339] : [0.42, 0.35]) light([[[0.822 + (0.45 - y) * 0.2, y], [0.936 - (0.45 - y) * 0.25, y], [0.938 - (0.45 - y) * 0.25, y + 0.014], [0.82 + (0.45 - y) * 0.2, y + 0.014]]], 0.018);

  // The tail: one thin line of light from corner to corner. It folds down round a black arrowhead and turns in again at its foot.
  b.cut({ ...rear, mat: 'Dark', depth: 0.012, shape: [[0, 0.758], [0.6, 0.756], [0.6, 0.796], [0, 0.8]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.6, 0.72], [0.79, 0.566], [0.895, 0.566], [0.935, 0.7], [0.83, 0.786], [0.6, 0.796]] });
  const red = (shapes: Pt[][], proud = 0.022) => inside(b, rear, 'Taillight', shapes, proud);
  red([[[0, 0.774], [0.6, 0.77], [0.6, 0.791], [0, 0.795]]], 0.012);
  red([[[0.6, 0.77], [0.822, 0.758], [0.83, 0.78], [0.6, 0.791]], [[0.822, 0.758], [0.905, 0.69], [0.93, 0.7], [0.83, 0.78]], [[0.905, 0.69], [0.872, 0.574], [0.892, 0.574], [0.93, 0.7]], [[0.872, 0.574], [0.892, 0.574], [0.888, 0.594], [0.8, 0.596], [0.8, 0.583]]], 0.034);
  // Under the bumper the black opens like a hexagon round the pipes.
  b.cut({ ...rear, mat: 'Dark', depth: 0.06, shape: [[0, 0.36], [0.6, 0.36], [0.47, 0.452], [0, 0.468]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.84, 0.13], [0.84, 0.35], [0.55, 0.35]] });

  b.vent([[0.2, 1.46], [0.44, 1.54], [0.6, 0.86], [0.27, 0.92]], 2);

  // Behind the front wheel the door folds in: a tall black opening whose upper edge runs back over the door.
  const [edge, fold] = [0.95, 0.83];
  const before = new Set(m.tris);
  for (const shape of [[[edge, 0.692], [fold, 0.69], [fold, 0.585], [0.9, 0.4], [edge, 0.4]], [[fold, 0.69], [0.3, 0.668], [fold, 0.585]]] as Pt[][]) b.cut({ ...side, mat: 'Dark', depth: 0.05, shape, zone: low });
  m.tris = m.tris.filter((t) => before.has(t) || t.mat !== 'Trim' || !t.p.every((p) => Math.abs(p[2] - fold) < 1e-6));
  // Ahead of the rear wheel the paint climbs away from the black sill.
  b.cut({ ...side, mat: 'Trim', wall: 'Dark', depth: 0.02, shape: [[-0.2, 0.365], [-0.73, 0.365], [-0.73, 0.52], [-0.62, 0.49]], zone: low });

  if (near) {
    // The cheek's mesh, and slats in the mouth and behind the lights.
    for (const [row, y] of [0.325, 0.35, 0.375, 0.4, 0.425, 0.45].entries())
      for (let x = 0.795 - (row % 2) * 0.016; x > 0.775 - (y - 0.292) * 1.45 && x > 0.6; x -= 0.032) m.sticker({ ...front, on: ['Paint'], mat: 'Dark', depth: 0.002, shape: [[x - 0.009, y], [x, y - 0.006], [x + 0.009, y], [x, y + 0.006]] });
    for (const y of [0.235, 0.265, 0.295]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.035, shape: [[0, y], [0.4, y], [0.4, y + 0.01], [0, y + 0.01]] });
    for (const y of [0.625, 0.655, 0.685, 0.715]) m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.008, shape: [[0.87 - (y - 0.625) * 0.1, y], [0.735 - (y - 0.625) * 1.2, y], [0.735 - (y - 0.625) * 1.2, y + 0.009], [0.87, y + 0.009]] });
    // The lens in the arrow.
    inside(b, front, 'Steel', [[[0.64, 0.525], [0.78, 0.538], [0.78, 0.583], [0.7, 0.566]]], 0.01);
    // The ducktail: a thin lip over the edge of the deck.
    m.plate('Paint', [[0, 0.925, -2.06], [0.58, 0.905, -2.0], [0.62, 0.93, -2.2], [0.34, 0.952, -2.265], [0, 0.958, -2.28]], [0, -0.016, 0]);
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.02, shape: [[0.2, 0.42], [0.25, 0.42], [0.25, 0.432], [0.2, 0.432]] });
    for (const y of [0.29, 0.46]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke([0.61, 0.8], [0.6, 0.9], 0.008) });
    fittings(b, { door: { front: 0.52, rear: -0.6, low: 0.4, high: 0.712 }, mirror: 0.3 });
  }
  underside(m, detail, { z: -1.93, y: 0.89 });

  const nodes = assemble(m, detail);
  // Three pipes in a triangle. They go on after the halves are joined, because the lowest stands in the middle.
  if (near) for (const [x, y] of [[-0.062, 0.424], [0.062, 0.424], [0, 0.33]]) pipe({ m: nodes[0].mesh }, x, y, -2.235, 0.05);
  return nodes;
}
