import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { disc, pipe } from './details';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Lancia Stratos in Class 1 dress, after Luke's sheet: a flat wedge of a nose, a short cabin far forward behind a wide
 * windscreen, and full haunches. The front with its four round lamps and the tail with its wall of a spoiler are those of the
 * brown car he circled, a 037 of today.
 */
const SPEC: ShellSpec = {
  corner: 0.69,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.84], [1.04, 0.8], [0.7, 0.8], [-0.4, 0.81], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.86]],
    crestY: [[1.93, 0.708], [1.76, 0.79], [1.62, 0.822], [1.3, 0.824], [1.04, 0.772], [0.2, 0.744], [-0.4, 0.79], [-0.95, 0.885], [-1.2, 0.908], [-1.5, 0.905], [-1.93, 0.9]],
    innerX: [[1.93, 0.56], [1.62, 0.56], [1.3, 0.58], [1.04, 0.68], [0.84, 0.755], [0.4, 0.775], [-0.3, 0.765], [-0.9, 0.68], [-1.5, 0.62], [-1.93, 0.62]],
    innerY: [[1.93, 0.654], [1.62, 0.698], [1.3, 0.732], [1.04, 0.745], [0.8, 0.742], [0.2, 0.75], [-0.4, 0.8], [-1.0, 0.852], [-1.6, 0.868], [-1.93, 0.898]],
    middleY: [[1.93, 0.664], [1.62, 0.708], [1.3, 0.744], [1.04, 0.76], [0.8, 0.766], [-1.0, 0.86], [-1.6, 0.87], [-1.93, 0.9]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.885]], y: [[1.02, 0.728], [0.2, 0.716], [-0.58, 0.764]], hem: 0.842 },
  // Nearly straight across, with an edge like a visor over the lamps, and a chin that comes forward under them.
  nose: [
    [[0, 0.075, 2.44], [0, 0.3, 2.475], [0, 0.415, 2.468], [0, 0.578, 2.43], [0, 0.606, 2.39]],
    [[0.32, 0.075, 2.42], [0.32, 0.3, 2.452], [0.32, 0.415, 2.446], [0.32, 0.578, 2.408], [0.32, 0.606, 2.366]],
    [[0.64, 0.075, 2.33], [0.64, 0.3, 2.372], [0.64, 0.415, 2.366], [0.64, 0.58, 2.33], [0.62, 0.61, 2.28]],
    [[0.86, 0.075, 2.2], [0.86, 0.3, 2.232], [0.86, 0.415, 2.226], [0.855, 0.594, 2.19], [0.81, 0.626, 2.14]],
    [[0.952, 0.075, 2.05], [0.952, 0.24, 2.062], [0.952, 0.42, 2.052], [0.945, 0.632, 2.02], [0.875, 0.668, 1.98]],
  ],
  // An upright panel for the lamps, set in between a square bumper and the spoiler, which rises like a wall over the full width.
  tail: [
    [[0, 0.36, -2.14], [0, 0.5, -2.19], [0, 0.535, -2.12], [0, 0.745, -2.1], [0, 0.985, -2.215]],
    [[0.34, 0.36, -2.135], [0.34, 0.5, -2.185], [0.34, 0.535, -2.115], [0.34, 0.745, -2.095], [0.34, 0.985, -2.21]],
    [[0.62, 0.36, -2.12], [0.62, 0.5, -2.165], [0.62, 0.535, -2.1], [0.62, 0.745, -2.08], [0.62, 0.982, -2.19]],
    [[0.87, 0.14, -2.07], [0.87, 0.5, -2.115], [0.87, 0.54, -2.055], [0.87, 0.745, -2.035], [0.83, 0.968, -2.13]],
    [[0.955, 0.13, -1.99], [0.955, 0.5, -2.01], [0.955, 0.63, -1.99], [0.945, 0.785, -1.975], [0.885, 0.93, -2.03]],
  ],
  roof: [
    [0.26, 0.6, 1.082, 1.108],
    [-0.02, 0.6, 1.118, 1.145],
    [-0.4, 0.56, 1.094, 1.136],
    [-0.85, 0.51, 1.022, 1.072],
    [-1.3, 0.46, 0.944, 0.982],
    [-1.72, 0.42, 0.882, 0.894],
  ],
  // The screen reaches far round to the sides, like a helmet's visor.
  screen: { foot: [[0, 0.764, 1.16], [0.4, 0.758, 1.06], [0.72, 0.742, 0.76]], pillar: 0.6 },
  hidden: [0.78, -0.7],
};

export function lancia(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.79;
  const low = (p: P) => p[1] < 0.8;

  b.windscreen();
  // One window with a lower edge that climbs to the rear, and the black slats behind it.
  b.glass({ ...side, shape: [[0.63, 0.772], [0.23, 1.052], [-0.02, 1.088], [-0.22, 1.078], [-0.42, 0.862], [-0.1, 0.806]], zone: inCabin });
  // Black pillars join it to the windscreen: the visor.
  m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [[0.765, 0.742], [0.262, 1.08], [0.236, 1.054], [0.64, 0.768]], zone: (p) => inCabin(p) && p[2] > 0.2 });
  b.cut({ ...side, mat: 'Dark', depth: 0.02, shape: [[-0.49, 0.876], [-0.295, 1.068], [-0.5, 1.042], [-0.98, 0.93]], zone: inCabin });

  // The face: a slim black band from corner to corner, with two round lamps at each end of it.
  const [y0, y1] = [0.43, 0.572];
  b.cut({ ...front, mat: 'Dark', depth: 0.045, shape: [[0, y0], [0.86, y0], [0.905, 0.46], [0.905, 0.545], [0.85, y1], [0, y1]] });
  const lamp = (x: number, z: number) => {
    const n = near ? 14 : 8;
    const [r, y] = [0.063, 0.502];
    const ring = (k: number, size: number, dz: number): P => [x + r * size * Math.cos((2 * Math.PI * k) / n), y + r * size * Math.sin((2 * Math.PI * k) / n), z + dz - r * size * Math.sin((2 * Math.PI * k) / n) * 0.2];
    for (let k = 0; k < n; k++) {
      if (near) m.face('Steel', [ring(k, 1, -0.06), ring(k + 1, 1, -0.06), ring(k + 1, 1, 0), ring(k, 1, 0)], { from: [x, y, z - 0.03] });
      m.face('Steel', [ring(k, 0.86, 0.004), ring(k, 1, 0), ring(k + 1, 1, 0), ring(k + 1, 0.86, 0.004)], { dir: [0, 0, 1] });
      m.tri('Headlight', [x, y, z + 0.02], ring(k, 0.86, 0.004), ring(k + 1, 0.86, 0.004), { dir: [0, 0, 1] });
    }
  };
  lamp(0.585, 2.322);
  lamp(0.755, 2.248);

  // Under it a painted bar, then the mouth in the chin and a flat slot at each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.09], [0.6, 0.09], [0.52, 0.345], [0, 0.345]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.6, 0.295], [0.88, 0.295], [0.88, 0.375], [0.575, 0.375]] });

  // The tail: a black panel with one round lamp at each end, under the spoiler.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.555], [0.88, 0.555], [0.88, 0.735], [0, 0.735]] });
  const n = near ? 16 : 8;
  const red = (mat: 'Taillight' | 'Dark' | 'Steel', on: 'Taillight' | 'Dark' | 'Steel', r: number, depth: number) => m.sticker({ ...rear, on: [on], mat, depth, shape: disc([0.735, 0.645], r, n) });
  red('Taillight', 'Dark', 0.083, near ? 0.03 : 0.006);
  if (near) {
    red('Dark', 'Taillight', 0.056, 0.003);
    red('Taillight', 'Dark', 0.042, 0.01);
  }
  // The black insert in the bumper, that the pipes come out of.
  b.cut({ ...rear, mat: 'Trim', depth: 0.05, shape: [[0, 0.36], [0.6, 0.36], [0.56, 0.465], [0, 0.465]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // The wide louvred panel of the Stratos's bonnet, as two deep vents beside a spine.
  b.vent([[0.05, 1.62], [0.4, 1.56], [0.52, 1.1], [0.05, 1.2]], 0);

  // The scoop in the haunch, leaning forward.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.42, 0.4], [-0.73, 0.4], [-0.73, 0.735], [-0.62, 0.73]], zone: low });

  if (near) {
    // Louvres across the vents, and across the engine cover on both sides of its spine.
    for (const z of [1.53, 1.45, 1.37, 1.29, 1.21]) {
      const out = 0.4 + ((1.56 - z) / 0.46) * 0.12;
      const y = 0.742 - (z - 1.2) * 0.1;
      m.plate('Trim', [[0.05, y, z], [out, y - 0.01, z - 0.02], [out, y - 0.03, z + 0.03], [0.05, y - 0.02, z + 0.05]], [0, 0.008, 0]);
    }
    const cover = (p: P) => p[1] > 0.87 && p[0] < 0.52;
    for (let k = 0; k < 6; k++) {
      const z = -0.72 - k * 0.13;
      m.inlay({ axis: 1, mat: 'Dark', depth: 0.02, shape: [[0.09, z], [0.4 - k * 0.012, z - 0.03], [0.4 - k * 0.012, z - 0.095], [0.09, z - 0.065]], zone: cover });
    }
    // Slats in the pillar.
    for (const t of [0.25, 0.5, 0.75]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.018, shape: stroke([-0.49 - t * 0.49, 0.874 + t * 0.054], [-0.3 - t * 0.35, 1.066 - t * 0.055], 0.02), zone: inCabin });
    // The grille: a bright frame, thin bars, and the upright one in the middle that the badge stands on.
    const bright = (shape: Pt[], proud = 0.034) => m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: proud, shape });
    for (const y of [0.462, 0.488, 0.514, 0.54]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.022, shape: [[0, y - 0.005], [0.475, y - 0.005], [0.475, y + 0.005], [0, y + 0.005]] });
    bright([[0, 0.44], [0.48, 0.44], [0.48, 0.448], [0, 0.448]]);
    bright([[0, 0.556], [0.48, 0.556], [0.48, 0.564], [0, 0.564]]);
    bright([[0.472, 0.448], [0.48, 0.448], [0.48, 0.556], [0.472, 0.556]]);
    bright([[0, 0.448], [0.011, 0.448], [0.011, 0.556], [0, 0.556]], 0.036);
    // Uprights in the mouth.
    for (const x of [0.11, 0.25, 0.39]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[x, 0.1], [x + 0.016, 0.1], [x + 0.016, 0.34], [x, 0.34]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0.61, 0.33], [0.87, 0.33], [0.87, 0.341], [0.61, 0.341]] });
    // Two pipes on each side, and the rain light.
    for (const x of [0.4, 0.5]) pipe(b, disc([x, 0.413], 0.043, 10), -2.2);
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.375], [0.035, 0.375], [0.035, 0.45], [0, 0.45]] });
    m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: stroke([-0.53, 0.41], [-0.68, 0.73], 0.02), zone: low });
    for (const y of [0.3, 0.47]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.72, rear: -0.24, low: 0.4, high: 0.702 }, mirror: 0.62, outlet: [[0.9, 0.42], [0.8, 0.42], [0.76, 0.64], [0.86, 0.64]] });
  }
  underside(m, detail, { z: -1.78, y: 0.87 });
  return assemble(m, detail);
}
