import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** A small mid-engined coupe in Class 1 dress: a pointed nose, round wings that stand over a low bonnet, a bubble of a cabin and a tail that falls away. */
const SPEC: ShellSpec = {
  corner: 0.71,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.83], [1.04, 0.8], [0.7, 0.8], [-0.58, 0.81], [-0.95, 0.84], [-1.5, 0.84], [-1.93, 0.83]],
    crestY: [[1.93, 0.745], [1.76, 0.81], [1.62, 0.838], [1.3, 0.835], [1.04, 0.778], [0.2, 0.74], [-0.58, 0.785], [-0.95, 0.868], [-1.2, 0.89], [-1.5, 0.88], [-1.93, 0.822]],
    innerX: [[1.93, 0.52], [1.3, 0.62], [1.04, 0.67], [0.7, 0.755], [0.3, 0.775], [-0.5, 0.77], [-0.95, 0.69], [-1.5, 0.6], [-1.93, 0.55]],
    innerY: [[1.93, 0.648], [1.62, 0.7], [1.3, 0.726], [1.04, 0.738], [0.7, 0.742], [0.2, 0.745], [-0.58, 0.78], [-1.0, 0.81], [-1.93, 0.79]],
    middleY: [[1.93, 0.69], [1.62, 0.735], [1.3, 0.762], [1.04, 0.772], [0.7, 0.775], [-1.0, 0.81], [-1.93, 0.8]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.87]], y: [[1.02, 0.735], [0.2, 0.715], [-0.58, 0.745]], hem: 0.845 },
  nose: [
    [[0, 0.075, 2.43], [0, 0.22, 2.462], [0, 0.41, 2.49], [0, 0.54, 2.445], [0, 0.612, 2.27]],
    [[0.24, 0.075, 2.4], [0.24, 0.22, 2.43], [0.24, 0.41, 2.44], [0.24, 0.535, 2.39], [0.24, 0.605, 2.22]],
    [[0.54, 0.075, 2.31], [0.54, 0.22, 2.335], [0.54, 0.41, 2.325], [0.53, 0.54, 2.265], [0.5, 0.602, 2.12]],
    [[0.82, 0.075, 2.19], [0.82, 0.22, 2.2], [0.82, 0.42, 2.175], [0.805, 0.595, 2.09], [0.765, 0.67, 2.0]],
    [[0.95, 0.075, 2.04], [0.95, 0.22, 2.04], [0.95, 0.42, 2.03], [0.94, 0.665, 1.985], [0.87, 0.728, 1.95]],
  ],
  tail: [
    [[0, 0.36, -2.17], [0, 0.45, -2.185], [0, 0.6, -2.215], [0, 0.74, -2.145], [0, 0.835, -2.215]],
    [[0.34, 0.36, -2.165], [0.34, 0.45, -2.18], [0.34, 0.6, -2.205], [0.34, 0.74, -2.137], [0.34, 0.835, -2.2]],
    [[0.62, 0.36, -2.13], [0.62, 0.45, -2.145], [0.62, 0.6, -2.16], [0.62, 0.74, -2.095], [0.6, 0.832, -2.165]],
    [[0.86, 0.14, -2.05], [0.86, 0.44, -2.06], [0.86, 0.6, -2.065], [0.845, 0.745, -2.035], [0.78, 0.825, -2.05]],
    [[0.95, 0.13, -1.98], [0.95, 0.43, -1.985], [0.95, 0.62, -1.985], [0.93, 0.76, -1.97], [0.85, 0.818, -1.97]],
  ],
  roof: [
    [0.12, 0.555, 1.078, 1.118],
    [-0.22, 0.57, 1.104, 1.146],
    [-0.6, 0.54, 1.076, 1.13],
    [-1.0, 0.475, 0.99, 1.056],
    [-1.4, 0.41, 0.893, 0.945],
    [-1.76, 0.35, 0.808, 0.836],
  ],
  screen: { foot: [[0, 0.775, 1.0], [0.4, 0.766, 0.93], [0.72, 0.742, 0.68]], pillar: 0.5 },
  hidden: [0.66, -1.0],
};

const disc = (x: number, y: number, r: number, n = 8): Pt[] => Array.from({ length: n }, (_, k) => [x + r * Math.cos(((k + 0.5) * 2 * Math.PI) / n), y + r * Math.sin(((k + 0.5) * 2 * Math.PI) / n)]);

/** The one body of Renault and Alpine. `lights` is all that differs, apart from the badge. */
function body(detail: Detail, lights: (b: Shell) => void): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.785;
  b.windscreen();
  b.glass({ ...side, shape: [[0.54, 0.768], [0.1, 1.05], [-0.22, 1.08], [-0.42, 1.066], [-0.46, 0.79]], zone: inCabin });
  // Behind the door, a black blade from the roof down to the engine's air intake.
  b.cut({ ...side, mat: 'Dark', depth: 0.035, shape: [[-0.52, 0.76], [-0.48, 1.063], [-0.66, 1.045], [-1.02, 0.93], [-0.84, 0.8]], zone: inCabin });
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.36, 0.5], [-0.52, 0.775], [-0.73, 0.79], [-0.72, 0.42], [-0.6, 0.4]], zone: (p) => p[1] < 0.8 });
  if (near) b.cut({ axis: 1, mat: 'Dark', depth: 0, shape: [[0.74, -0.52], [0.99, -0.52], [0.99, -0.73], [0.74, -0.84]], zone: (p) => p[1] > 0.7 && p[1] < 0.86 });
  // The back window runs down the whole tail.
  b.glass({ axis: 1, shape: [[0, -0.7], [0.4, -0.76], [0.31, -1.62], [0, -1.66]], zone: (p) => p[1] > 0.8 && p[0] < 0.52 });

  // The mouth widens towards the splitter. Its upper edge comes down to a point under the badge.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.09], [0.645, 0.09], [0.49, 0.36], [0.22, 0.385], [0, 0.345]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.66, 0.29], [0.86, 0.29], [0.875, 0.385], [0.6, 0.385]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.55, 0.36], [0.46, 0.5], [0, 0.5]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });
  b.vent([[0.15, 1.6], [0.45, 1.5], [0.6, 0.98], [0.2, 1.1]], 3);
  lights(b);

  if (near) {
    for (const y of [0.27, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    // Two pipes together in the middle.
    fittings(b, { door: { front: 0.66, rear: -0.32, low: 0.4, high: 0.7 }, mirror: 0.5, exhaust: { x: 0.056, y: 0.43, z: -2.2 } });
  }
  underside(m, detail, { z: -1.8, y: 0.8 });
  return assemble(m, detail);
}

/** Slim lamps with four small lights in a row, and a big C of light round each front corner. At the back, a thin bar that runs out into the same C. */
export const renault = (detail: Detail) =>
  body(detail, (b) => {
    const { m } = b;
    b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: [[0.4, 0.462], [0.9, 0.5], [0.945, 0.635], [0.78, 0.605], [0.42, 0.52]] });
    // The diamond stands on a black shield that joins the mouth, so that it shows on any paint.
    m.sticker({ ...front, on: ['Paint'], mat: 'Dark', depth: 0.006, shape: [[0, 0.345], [0.1, 0.368], [0.115, 0.5], [0, 0.552]] });
    const light = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark', 'Paint'], mat: 'Headlight', depth: 0.008, shape });
    for (const k of [0, 1, 2, 3]) {
      const [x, y] = [0.47 + k * 0.095, 0.482 + k * 0.011];
      light([[x, y], [x + 0.065, y + 0.006], [x + 0.072, y + 0.04 + k * 0.004], [x + 0.008, y + 0.03 + k * 0.004]]);
    }
    light([[0.908, 0.28], [0.932, 0.28], [0.932, 0.61], [0.908, 0.6]]);
    light([[0.7, 0.268], [0.935, 0.268], [0.935, 0.292], [0.7, 0.292]]);

    b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.61], [0.58, 0.61], [0.58, 0.735], [0, 0.735]] });
    b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.58, 0.55], [0.93, 0.55], [0.915, 0.735], [0.58, 0.735]] });
    const lamp = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark', 'Paint'], mat: 'Taillight', depth: 0.008, shape });
    lamp([[0.13, 0.69], [0.9, 0.695], [0.9, 0.72], [0.13, 0.712]]);
    lamp([[0.872, 0.565], [0.905, 0.565], [0.9, 0.7], [0.867, 0.7]]);
    lamp([[0.62, 0.565], [0.88, 0.565], [0.88, 0.592], [0.64, 0.592]]);
  });

/** Four round lamps, the outer two crossed with tape as on the old rally A110. At the back, a long X of light, as on today's A110, on each side. */
export const alpine = (detail: Detail) =>
  body(detail, (b) => {
    const { m } = b;
    b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.62, 0.41], [0.9, 0.42], [0.95, 0.64], [0.78, 0.606], [0.6, 0.555]] });
    b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: disc(0.485, 0.482, 0.07) });
    const light = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.012, shape });
    light(disc(0.775, 0.508, 0.082, 10));
    light(disc(0.485, 0.482, 0.052));
    for (const s of [1, -1]) m.sticker({ ...front, on: ['Headlight'], mat: 'Dark', depth: 0.004, shape: stroke([0.71, 0.508 - s * 0.065], [0.84, 0.508 + s * 0.065], 0.016) });

    b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.36, 0.655], [0.52, 0.58], [0.925, 0.55], [0.91, 0.74], [0.5, 0.72]] });
    for (const s of [1, -1]) {
      const lamp = (from: Pt, to: Pt) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.008, shape: stroke(from, to, 0.026) });
      lamp([0.45, 0.65 - s * 0.027], [0.78, 0.648 + s * 0.004]);
      lamp([0.77, 0.648 + s * 0.002], [0.9, 0.646 + s * 0.068]);
    }
  });
