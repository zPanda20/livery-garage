import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The 911 in Class 1 dress: round lamps on wings that stand above the bonnet, one arc from the windscreen to the tail, and wide hips. */
const SPEC: ShellSpec = {
  corner: 0.735,
  lines: {
    crestX: [[1.93, 0.82], [1.62, 0.8], [1.04, 0.78], [0.7, 0.79], [-0.4, 0.81], [-0.95, 0.85], [-1.5, 0.85], [-1.93, 0.82]],
    crestY: [[1.93, 0.812], [1.76, 0.848], [1.62, 0.86], [1.3, 0.85], [1.04, 0.806], [0.6, 0.756], [0.2, 0.748], [-0.4, 0.776], [-0.95, 0.886], [-1.2, 0.908], [-1.5, 0.9], [-1.93, 0.846]],
    innerX: [[1.93, 0.46], [1.62, 0.48], [1.3, 0.52], [1.04, 0.6], [0.75, 0.72], [0.45, 0.77], [-0.5, 0.77], [-1.0, 0.68], [-1.5, 0.57], [-1.93, 0.5]],
    innerY: [[1.93, 0.644], [1.62, 0.7], [1.3, 0.732], [1.04, 0.745], [0.75, 0.75], [0.2, 0.756], [-0.58, 0.79], [-1.0, 0.828], [-1.6, 0.85], [-1.93, 0.856]],
    middleY: [[1.93, 0.662], [1.62, 0.716], [1.3, 0.75], [1.04, 0.766], [0.75, 0.772], [-1.0, 0.838], [-1.93, 0.872]],
  },
  door: { x: [[1.02, 0.872], [-0.58, 0.882]], y: [[1.02, 0.736], [0.2, 0.724], [-0.58, 0.754]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.43], [0, 0.2, 2.462], [0, 0.36, 2.484], [0, 0.49, 2.43], [0, 0.59, 2.25]],
    [[0.3, 0.075, 2.395], [0.3, 0.2, 2.426], [0.3, 0.36, 2.444], [0.3, 0.495, 2.386], [0.28, 0.596, 2.21]],
    [[0.56, 0.075, 2.318], [0.56, 0.2, 2.345], [0.56, 0.36, 2.348], [0.545, 0.51, 2.285], [0.5, 0.63, 2.12]],
    [[0.8, 0.075, 2.212], [0.8, 0.2, 2.225], [0.8, 0.38, 2.215], [0.785, 0.565, 2.145], [0.715, 0.765, 1.995]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.935, 0.66, 1.998], [0.845, 0.785, 1.95]],
  ],
  // A full round bumper, a sunken panel with the band of light, and the ducktail over it.
  tail: [
    [[0, 0.36, -2.15], [0, 0.52, -2.205], [0, 0.7, -2.19], [0, 0.81, -2.105], [0, 0.915, -2.212]],
    [[0.34, 0.36, -2.142], [0.34, 0.52, -2.196], [0.34, 0.7, -2.18], [0.34, 0.808, -2.095], [0.34, 0.908, -2.196]],
    [[0.62, 0.36, -2.11], [0.62, 0.52, -2.16], [0.62, 0.7, -2.14], [0.61, 0.803, -2.06], [0.58, 0.885, -2.13]],
    [[0.84, 0.14, -2.03], [0.84, 0.5, -2.075], [0.84, 0.695, -2.055], [0.825, 0.795, -2.0], [0.76, 0.852, -2.03]],
    [[0.945, 0.13, -1.975], [0.945, 0.48, -1.99], [0.945, 0.68, -1.985], [0.92, 0.788, -1.96], [0.845, 0.835, -1.965]],
  ],
  roof: [
    [0.14, 0.555, 1.074, 1.108],
    [-0.2, 0.578, 1.108, 1.146],
    [-0.6, 0.565, 1.09, 1.136],
    [-1.0, 0.52, 1.028, 1.086],
    [-1.4, 0.46, 0.95, 1.0],
    [-1.84, 0.4, 0.872, 0.898],
  ],
  screen: { foot: [[0, 0.772, 0.92], [0.4, 0.764, 0.86], [0.72, 0.744, 0.67]], pillar: 0.48 },
  hidden: [0.64, -1.0],
};

/** A round shape, drawn with `n` corners. */
const oval = ([x, y]: Pt, rx: number, ry: number, n: number): Pt[] => Array.from({ length: n }, (_, k): Pt => [x + rx * Math.cos((2 * Math.PI * k) / n), y + ry * Math.sin((2 * Math.PI * k) / n)]);

export function porsche(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.755 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;
  b.windscreen();
  // The 911's side windows: one long drop that ends in a point.
  b.glass({ ...side, shape: [[0.52, 0.778], [0.1, 1.048], [-0.2, 1.08], [-0.44, 1.074], [-0.5, 0.806]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.555, 0.816], [-0.5, 1.07], [-0.7, 1.052], [-1.0, 0.99], [-1.24, 0.915], [-0.98, 0.865]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.72], [0.5, -0.76], [0.44, -1.28], [0, -1.32]], zone: (p) => p[1] > 0.87 && p[0] < 0.56 });

  // The face: no grille, only a wide low mouth and a slanted duct at each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.62, 0.09], [0.645, 0.15], [0.56, 0.3], [0, 0.325]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.63, 0.285], [0.9, 0.285], [0.925, 0.395], [0.86, 0.385], [0.6, 0.335]] });
  // Round lamps with four points of light each.
  const LAMP: Pt = [0.735, 0.632];
  const n = near ? 14 : 8;
  if (near) b.cut({ ...front, mat: 'Trim', shape: oval(LAMP, 0.129, 0.125, n), depth: 0 });
  b.cut({ ...front, on: ['Paint', 'Trim'], mat: 'Dark', depth: 0.02, shape: oval(LAMP, 0.117, 0.113, n) });
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const [u, v] = [LAMP[0] + x * 0.045, LAMP[1] + y * 0.04];
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.014 : 0.006, shape: [[u - 0.034, v - 0.027], [u + 0.034, v - 0.027], [u + 0.034, v + 0.027], [u - 0.034, v + 0.027]] });
  }

  // Behind: one thin band of light right across, thicker at its ends, in a black slot under the ducktail.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.722], [0.6, 0.718], [0.942, 0.69], [0.92, 0.79], [0.6, 0.802], [0, 0.806]] });
  const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.012, shape });
  red([[0, 0.75], [0.56, 0.748], [0.56, 0.776], [0, 0.778]]);
  red([[0.56, 0.742], [0.93, 0.705], [0.922, 0.77], [0.56, 0.78]]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.5, 0.36], [0.42, 0.52], [0, 0.52]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.835, 0.13], [0.835, 0.34], [0.55, 0.34]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0.56, 0.36], [0.915, 0.36], [0.93, 0.5], [0.84, 0.46]] });

  // Two nostrils in the bonnet, between the wings.
  b.vent([[0.1, 1.62], [0.36, 1.7], [0.43, 1.12], [0.1, 1.2]], 1);

  // The scoop in front of the rear wheel: its front edge sweeps forward down to the sill.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.4, 0.4], [-0.73, 0.4], [-0.73, 0.735], [-0.66, 0.73], [-0.54, 0.56]], zone: low });

  if (near) {
    // Two posts and a bar in the mouth.
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0, 0.2], [0.615, 0.2], [0.608, 0.216], [0, 0.216]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.06, shape: [[0.32, 0.092], [0.34, 0.092], [0.33, 0.31], [0.31, 0.31]] });
    // Lights in the ducts: a thin line along the top.
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.04, shape: [[0.66, 0.332], [0.86, 0.364], [0.9, 0.372], [0.9, 0.386], [0.86, 0.379], [0.66, 0.345]] });
    // Slats in the engine cover, between the rear window and the ducktail.
    for (const z of [-1.44, -1.55, -1.66]) m.inlay({ axis: 1, mat: 'Dark', depth: 0.02, shape: [[0, z], [0.38 + (z + 1.44) * 0.15, z - 0.02], [0.38 + (z + 1.44) * 0.15, z - 0.075], [0, z - 0.06]], zone: (p) => p[1] > 0.87 && p[0] < 0.55 });
    m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: stroke([-0.58, 0.41], [-0.69, 0.725], 0.018), zone: low });
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.62, rear: -0.34, low: 0.4, high: 0.712 }, mirror: 0.46, outlet: [[0.9, 0.44], [0.83, 0.44], [0.8, 0.62], [0.87, 0.62]], exhaust: { x: 0.075, y: 0.43, z: -2.2 } });
  }
  underside(m, detail, { z: -1.85, y: 0.86 });
  return assemble(m, detail);
}
