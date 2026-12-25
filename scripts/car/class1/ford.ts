import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The Mustang in Class 1 dress: a long bonnet that hangs over a big black face, a fastback cabin and full haunches. */
const SPEC: ShellSpec = {
  corner: 0.72,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.83], [1.04, 0.79], [0.7, 0.79], [-0.5, 0.8], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.86]],
    crestY: [[1.93, 0.76], [1.76, 0.806], [1.62, 0.824], [1.3, 0.822], [1.04, 0.786], [0.2, 0.754], [-0.45, 0.776], [-0.95, 0.884], [-1.2, 0.904], [-1.5, 0.896], [-1.93, 0.862]],
    innerX: [[1.93, 0.52], [1.62, 0.54], [1.3, 0.58], [1.04, 0.62], [0.6, 0.71], [0.3, 0.77], [-0.6, 0.77], [-1.1, 0.69], [-1.6, 0.59], [-1.93, 0.54]],
    innerY: [[1.93, 0.706], [1.62, 0.748], [1.3, 0.762], [1.04, 0.766], [0.6, 0.766], [0.2, 0.764], [-0.58, 0.79], [-1.0, 0.824], [-1.93, 0.866]],
    middleY: [[1.93, 0.722], [1.62, 0.772], [1.3, 0.794], [1.04, 0.8], [0.6, 0.794], [-1.0, 0.834], [-1.93, 0.876]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.738], [0.2, 0.728], [-0.58, 0.754]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.42], [0, 0.22, 2.436], [0, 0.38, 2.452], [0, 0.592, 2.492], [0, 0.664, 2.385]],
    [[0.3, 0.075, 2.388], [0.3, 0.22, 2.404], [0.3, 0.38, 2.42], [0.3, 0.59, 2.458], [0.29, 0.662, 2.35]],
    [[0.58, 0.075, 2.305], [0.58, 0.22, 2.325], [0.58, 0.38, 2.33], [0.57, 0.585, 2.345], [0.54, 0.662, 2.235]],
    [[0.82, 0.075, 2.2], [0.82, 0.22, 2.21], [0.82, 0.42, 2.195], [0.81, 0.62, 2.13], [0.77, 0.7, 2.025]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.672, 1.995], [0.87, 0.735, 1.955]],
  ],
  // The bumper is a shelf, the panel with the lights leans in above it, and the boot ends in a flick that hangs over them.
  tail: [
    [[0, 0.36, -2.16], [0, 0.56, -2.212], [0, 0.622, -2.11], [0, 0.806, -2.092], [0, 0.908, -2.206]],
    [[0.34, 0.36, -2.155], [0.34, 0.56, -2.206], [0.34, 0.622, -2.104], [0.34, 0.806, -2.086], [0.34, 0.904, -2.198]],
    [[0.62, 0.36, -2.135], [0.62, 0.56, -2.182], [0.62, 0.624, -2.08], [0.62, 0.804, -2.06], [0.61, 0.892, -2.16]],
    [[0.86, 0.14, -2.07], [0.86, 0.55, -2.11], [0.86, 0.624, -2.03], [0.85, 0.8, -2.01], [0.8, 0.876, -2.07]],
    [[0.95, 0.13, -1.99], [0.95, 0.5, -2.005], [0.95, 0.62, -1.985], [0.935, 0.79, -1.968], [0.88, 0.846, -1.982]],
  ],
  roof: [
    [-0.08, 0.575, 1.078, 1.116],
    [-0.44, 0.59, 1.106, 1.146],
    [-0.82, 0.572, 1.088, 1.134],
    [-1.18, 0.53, 1.03, 1.08],
    [-1.54, 0.475, 0.95, 0.99],
    [-1.88, 0.42, 0.878, 0.894],
  ],
  screen: { foot: [[0, 0.786, 0.72], [0.4, 0.778, 0.66], [0.72, 0.748, 0.47]], pillar: 0.28 },
  hidden: [0.45, -1.0],
};

export function ford(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;
  b.windscreen();
  // A long door window, then the Mustang's small quarter window that points up into the pillar.
  b.glass({ ...side, shape: [[0.31, 0.786], [-0.11, 1.052], [-0.44, 1.08], [-0.66, 1.07], [-0.72, 0.812]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.78, 0.824], [-0.72, 1.062], [-0.9, 1.044], [-1.2, 0.965], [-1.05, 0.87]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.88], [0.49, -0.92], [0.4, -1.76], [0, -1.79]], zone: (p) => p[1] > 0.87 && p[0] < 0.56 });

  // The face: a big black grille under the edge of the bonnet, a bar, and a mouth that widens to the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.075, shape: [[0, 0.355], [0.6, 0.355], [0.585, 0.46], [0.515, 0.56], [0, 0.575]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.64, 0.09], [0.6, 0.355], [0, 0.355]] });
  m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: near ? 0.095 : 0.006, shape: [[0, 0.31], [0.606, 0.31], [0.6, 0.356], [0, 0.356]] });
  // The lamps: narrow, falling towards the grille, with three slanted bars and a bright lamp outside them.
  b.cut({ ...front, mat: 'Dark', depth: 0.025, shape: [[0.622, 0.5], [0.8, 0.505], [0.938, 0.575], [0.945, 0.655], [0.8, 0.63], [0.612, 0.575]] });
  const light = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.016 : 0.006, shape });
  for (const k of [0, 1, 2]) light([[0.64 + k * 0.05, 0.512 + k * 0.004], [0.66 + k * 0.05, 0.512 + k * 0.004], [0.688 + k * 0.05, 0.586 + k * 0.012], [0.668 + k * 0.05, 0.582 + k * 0.012]]);
  light([[0.815, 0.535], [0.875, 0.563], [0.88, 0.622], [0.83, 0.612]]);
  // A duct in each corner with a fog lamp in it.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.68, 0.285], [0.88, 0.285], [0.925, 0.43], [0.7, 0.4]] });
  light([[0.74, 0.325], [0.835, 0.325], [0.855, 0.385], [0.75, 0.378]]);

  // Three upright bars of light on each side, each with a kink in it, let into a dark panel.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.475, 0.64], [0.945, 0.645], [0.935, 0.79], [0.53, 0.798]] });
  for (const k of [0, 1, 2]) {
    const x = 0.5 + k * 0.148;
    const w = 0.112;
    const red = (shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.01, shape });
    red([[x, 0.652], [x + w, 0.652], [x + w + 0.03, 0.708], [x + 0.03, 0.708]]);
    red([[x + 0.03, 0.708], [x + w + 0.03, 0.708], [x + w + 0.018, 0.784], [x + 0.018, 0.784]]);
  }
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.86, 0.36], [0.9, 0.435], [0, 0.435]] });
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0.815, 0.432], [0.9, 0.432], [0.94, 0.55], [0.86, 0.53]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // The one big opening in the middle of the bonnet.
  b.vent([[0, 1.66], [0.3, 1.58], [0.46, 0.98], [0, 1.06]], 3);

  // The tall scoop in the front of the haunch.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.53, 0.4], [-0.73, 0.4], [-0.73, 0.74], [-0.57, 0.73], [-0.47, 0.62], [-0.47, 0.54]], zone: low });

  if (near) {
    // The mesh of the grille.
    for (const [row, y] of [0.395, 0.43, 0.465, 0.5, 0.535].entries())
      for (let x = row % 2 ? 0 : 0.03; x < 0.56 - Math.max(0, y - 0.45) * 0.6; x += 0.06) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[x - 0.024, y - 0.012], [x + 0.024, y - 0.012], [x + 0.024, y + 0.012], [x - 0.024, y + 0.012]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0, 0.19], [0.62, 0.19], [0.618, 0.206], [0, 0.206]] });
    // Four square pipes, in pairs.
    for (const x of [0.5, 0.63]) {
      m.sticker({ ...rear, on: ['Trim'], mat: 'Steel', depth: 0.04, shape: [[x, 0.366], [x + 0.105, 0.366], [x + 0.115, 0.426], [x + 0.01, 0.426]] });
      m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: [[x + 0.014, 0.376], [x + 0.093, 0.376], [x + 0.101, 0.416], [x + 0.022, 0.416]] });
    }
    // The blade that stands in the scoop.
    m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: stroke([-0.62, 0.41], [-0.64, 0.73], 0.022), zone: low });
    for (const y of [0.29, 0.47]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.5, rear: -0.42, low: 0.4, high: 0.712 }, mirror: 0.28, outlet: [[0.9, 0.42], [0.8, 0.42], [0.74, 0.64], [0.84, 0.64]] });
  }
  underside(m, detail, { z: -1.88, y: 0.862 });
  return assemble(m, detail);
}
