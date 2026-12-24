import type { Detail, Node, P } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** A mid-engined wedge in Class 1 dress: one line from a low nose over the windscreen, the cabin far forward, a long engine cover. */
const SPEC: ShellSpec = {
  corner: 0.655,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.83], [1.04, 0.8], [0.7, 0.8], [-0.58, 0.82], [-0.95, 0.84], [-1.5, 0.84], [-1.93, 0.84]],
    crestY: [[1.93, 0.672], [1.76, 0.776], [1.62, 0.802], [1.3, 0.804], [1.04, 0.765], [0.2, 0.735], [-0.58, 0.785], [-0.95, 0.85], [-1.2, 0.872], [-1.5, 0.876], [-1.93, 0.87]],
    innerX: [[1.93, 0.5], [1.3, 0.62], [1.04, 0.69], [0.84, 0.755], [0.4, 0.775], [-0.4, 0.765], [-0.9, 0.67], [-1.5, 0.53], [-1.93, 0.45]],
    innerY: [[1.93, 0.606], [1.62, 0.67], [1.3, 0.71], [1.04, 0.728], [0.8, 0.728], [0.2, 0.74], [-0.58, 0.795], [-1.0, 0.838], [-1.93, 0.862]],
    middleY: [[1.93, 0.62], [1.62, 0.682], [1.3, 0.73], [1.04, 0.748], [0.8, 0.755], [-1.0, 0.845], [-1.93, 0.87]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.885]], y: [[1.02, 0.722], [0.2, 0.712], [-0.58, 0.752]], hem: 0.84 },
  nose: [
    [[0, 0.075, 2.43], [0, 0.2, 2.45], [0, 0.35, 2.492], [0, 0.46, 2.49], [0, 0.497, 2.4]],
    [[0.3, 0.075, 2.41], [0.3, 0.2, 2.43], [0.3, 0.35, 2.462], [0.3, 0.46, 2.452], [0.3, 0.5, 2.36]],
    [[0.62, 0.075, 2.34], [0.62, 0.2, 2.355], [0.62, 0.36, 2.36], [0.62, 0.465, 2.335], [0.6, 0.52, 2.24]],
    [[0.885, 0.075, 2.21], [0.885, 0.21, 2.215], [0.885, 0.4, 2.2], [0.875, 0.535, 2.145], [0.81, 0.575, 2.06]],
    [[0.955, 0.075, 2.07], [0.955, 0.22, 2.07], [0.955, 0.42, 2.055], [0.94, 0.59, 2.015], [0.865, 0.638, 1.965]],
  ],
  tail: [
    [[0, 0.36, -2.13], [0, 0.45, -2.15], [0, 0.63, -2.2], [0, 0.8, -2.15], [0, 0.878, -2.218]],
    [[0.34, 0.36, -2.13], [0.34, 0.45, -2.15], [0.34, 0.63, -2.195], [0.34, 0.8, -2.145], [0.34, 0.878, -2.212]],
    [[0.62, 0.36, -2.11], [0.62, 0.45, -2.13], [0.62, 0.63, -2.165], [0.62, 0.8, -2.12], [0.61, 0.878, -2.175]],
    [[0.86, 0.14, -2.06], [0.86, 0.44, -2.07], [0.865, 0.63, -2.085], [0.85, 0.79, -2.055], [0.79, 0.87, -2.08]],
    [[0.95, 0.13, -1.99], [0.95, 0.43, -1.995], [0.95, 0.64, -1.995], [0.935, 0.78, -1.98], [0.86, 0.862, -1.98]],
  ],
  roof: [
    [0.3, 0.56, 1.076, 1.106],
    [-0.04, 0.58, 1.11, 1.143],
    [-0.45, 0.555, 1.082, 1.128],
    [-0.95, 0.49, 1.01, 1.055],
    [-1.4, 0.41, 0.932, 0.965],
    [-1.84, 0.33, 0.876, 0.892],
  ],
  screen: { foot: [[0, 0.752, 1.17], [0.38, 0.746, 1.1], [0.72, 0.728, 0.86]], pillar: 0.68 },
  hidden: [0.84, -1.0],
};

export function lamborghini(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.735 && p[0] < 0.79;
  b.windscreen();
  b.glass({ ...side, shape: [[0.72, 0.764], [0.27, 1.05], [-0.06, 1.086], [-0.24, 1.08], [-0.34, 0.79]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.4, 0.8], [-0.3, 1.076], [-0.5, 1.066], [-0.88, 0.99], [-0.8, 0.86]], zone: inCabin });

  // The nose: a black mouth under the point, and a blade of paint between it and the slot under each light.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.645, 0.09], [0.62, 0.2], [0.4, 0.33], [0, 0.375]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.67, 0.275], [0.9, 0.285], [0.88, 0.37], [0.46, 0.385], [0.47, 0.36]] });
  // The light: a Y on its side. The long arm runs in towards the badge, the short ones up the wing and down the corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.014, shape: [[0.38, 0.425], [0.83, 0.4], [0.948, 0.59], [0.8, 0.548], [0.64, 0.487]] });
  const light = (shape: Parameters<typeof m.sticker>[0]['shape']) => m.sticker({ ...front, on: ['Dark', 'Paint'], mat: 'Headlight', depth: 0.008, shape });
  light([[0.4, 0.421], [0.82, 0.392], [0.832, 0.418], [0.4, 0.438]]);
  light([[0.812, 0.394], [0.842, 0.394], [0.945, 0.566], [0.93, 0.584]]);
  light([[0.81, 0.405], [0.842, 0.405], [0.915, 0.3], [0.89, 0.3]]);

  // The tail: a Y of light each side, high up, around two hexagonal pipes, and everything below in black.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.62], [0.36, 0.62], [0.46, 0.7], [0.38, 0.8], [0, 0.8]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.014, shape: [[0.46, 0.7], [0.92, 0.635], [0.935, 0.815], [0.46, 0.73]] });
  const lamp = (shape: Parameters<typeof m.sticker>[0]['shape']) => m.sticker({ ...rear, on: ['Dark', 'Paint'], mat: 'Taillight', depth: 0.008, shape });
  lamp([[0.4, 0.703], [0.7, 0.708], [0.7, 0.737], [0.4, 0.727]]);
  lamp([[0.69, 0.71], [0.92, 0.778], [0.92, 0.806], [0.68, 0.737]]);
  lamp([[0.68, 0.708], [0.91, 0.645], [0.91, 0.673], [0.7, 0.735]]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.86, 0.36], [0.66, 0.465], [0, 0.505]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.36], [0.55, 0.36]] });
  // Two sharp vents that open towards the corners of the windscreen.
  b.vent([[0.2, 1.8], [0.42, 1.7], [0.61, 1.08], [0.17, 1.26]]);
  // The big slash that feeds the engine, from the door up to the shoulder.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.22, 0.6], [-0.36, 0.7], [-0.73, 0.73], [-0.73, 0.4], [-0.56, 0.4]], zone: (p) => p[1] < 0.8 });

  if (near) {
    const hexagon = (r: number, z: number): P[] => [0, 1, 2, 3, 4, 5].map((k): P => [0.17 + r * 1.25 * Math.cos((k * Math.PI) / 3), 0.71 + r * Math.sin((k * Math.PI) / 3), z]);
    const [outer, inner, root] = [hexagon(0.075, -2.215), hexagon(0.058, -2.215), hexagon(0.075, -2.1)];
    for (let k = 0; k < 6; k++) {
      const n = (k + 1) % 6;
      m.face('Steel', [outer[k], outer[n], root[n], root[k]], { from: [0.17, 0.71, -2.15] });
      m.face('Steel', [outer[k], outer[n], inner[n], inner[k]], { dir: [0, 0, -1] });
    }
    m.face('Dark', hexagon(0.06, -2.195), { dir: [0, 0, -1] });

    // Slats down the engine cover.
    for (const z of [-0.72, -0.88, -1.04, -1.2, -1.36, -1.52]) m.inlay({ axis: 1, mat: 'Dark', depth: 0.02, shape: [[0, z], [0.42 + z * 0.08, z - 0.05], [0.41 + z * 0.08, z - 0.12], [0, z - 0.07]], zone: (p) => p[1] > 0.88 && p[0] < 0.55 });
    m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: stroke([0.12, 0.54], [-0.22, 0.602], 0.012), zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose.
    for (const y of [0.3, 0.45]) m.plate('Trim', [[0.94, y - 0.02, 2.1], [0.97, y - 0.015, 2.06], [0.974, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.76, rear: -0.18, low: 0.4, high: 0.7 }, mirror: 0.6 });
  }
  underside(m, detail, { z: -1.8, y: 0.85 });
  return assemble(m, detail);
}
