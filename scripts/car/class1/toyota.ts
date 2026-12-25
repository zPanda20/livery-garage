import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { disc, joined, pipe } from './details';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Toyota GR Supra in Class 1 dress, after the two red cars Luke circled and the GT500 car: a long beak of a nose with three
 * mouths under it, round wings, a short cabin far back with two bubbles in its roof, wide haunches and a ducktail.
 */
const SPEC: ShellSpec = {
  corner: 0.7,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.82], [1.04, 0.79], [0.7, 0.79], [-0.4, 0.8], [-0.95, 0.84], [-1.5, 0.82], [-1.93, 0.78]],
    crestY: [[1.93, 0.748], [1.76, 0.812], [1.62, 0.84], [1.3, 0.842], [1.04, 0.795], [0.2, 0.75], [-0.4, 0.776], [-0.95, 0.886], [-1.2, 0.916], [-1.5, 0.91], [-1.93, 0.862]],
    innerX: [[1.93, 0.4], [1.62, 0.47], [1.3, 0.55], [0.9, 0.64], [0.5, 0.74], [0.2, 0.77], [-0.6, 0.765], [-1.1, 0.66], [-1.6, 0.56], [-1.93, 0.5]],
    innerY: [[1.93, 0.694], [1.62, 0.74], [1.3, 0.76], [1.04, 0.764], [0.6, 0.762], [0.2, 0.762], [-0.58, 0.79], [-1.0, 0.83], [-1.6, 0.866], [-1.93, 0.89]],
    middleY: [[1.93, 0.708], [1.62, 0.756], [1.3, 0.784], [1.04, 0.794], [0.6, 0.79], [-1.0, 0.84], [-1.93, 0.905]],
  },
  door: { x: [[1.02, 0.875], [0.2, 0.862], [-0.58, 0.872]], y: [[1.02, 0.736], [0.2, 0.722], [-0.58, 0.756]], hem: 0.842 },
  // The beak: the middle reaches far ahead at half height, and the openings sit in the shade below it.
  nose: [
    [[0, 0.075, 2.4], [0, 0.34, 2.43], [0, 0.45, 2.502], [0, 0.54, 2.44], [0, 0.61, 2.29]],
    [[0.24, 0.075, 2.385], [0.24, 0.34, 2.41], [0.24, 0.445, 2.472], [0.24, 0.535, 2.405], [0.23, 0.606, 2.26]],
    [[0.56, 0.075, 2.31], [0.56, 0.33, 2.325], [0.56, 0.425, 2.35], [0.55, 0.555, 2.27], [0.5, 0.63, 2.15]],
    [[0.82, 0.075, 2.2], [0.82, 0.24, 2.21], [0.82, 0.42, 2.185], [0.8, 0.595, 2.09], [0.75, 0.68, 1.99]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.94, 0.64, 1.985], [0.865, 0.712, 1.95]],
  ],
  // The bumper bulges, the lights lie in a hollow above it, and the ducktail kicks up over them.
  tail: [
    [[0, 0.36, -2.12], [0, 0.52, -2.19], [0, 0.64, -2.13], [0, 0.8, -2.055], [0, 0.965, -2.215]],
    [[0.32, 0.36, -2.115], [0.32, 0.52, -2.18], [0.32, 0.64, -2.115], [0.32, 0.8, -2.04], [0.32, 0.955, -2.2]],
    [[0.58, 0.36, -2.09], [0.58, 0.52, -2.15], [0.58, 0.63, -2.08], [0.58, 0.79, -2.0], [0.56, 0.925, -2.15]],
    [[0.84, 0.14, -2.05], [0.84, 0.5, -2.1], [0.84, 0.62, -2.03], [0.82, 0.77, -1.96], [0.76, 0.874, -2.04]],
    [[0.95, 0.13, -1.98], [0.95, 0.47, -2.0], [0.95, 0.61, -1.975], [0.925, 0.76, -1.945], [0.85, 0.838, -1.96]],
  ],
  roof: [
    [-0.12, 0.575, 1.078, 1.112],
    [-0.42, 0.59, 1.112, 1.146],
    [-0.76, 0.57, 1.095, 1.144],
    [-1.1, 0.52, 1.035, 1.094],
    [-1.45, 0.455, 0.955, 1.004],
    [-1.8, 0.4, 0.872, 0.904],
  ],
  screen: { foot: [[0, 0.784, 0.7], [0.4, 0.774, 0.64], [0.72, 0.745, 0.43]], pillar: 0.25 },
  hidden: [0.42, -1.0],
};

export function toyota(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  // The double bubble: a valley down the middle of the roof and the rear window.
  const valley = (p: P): P => (p[0] < 1e-6 && p[1] > 0.95 && p[2] < -0.3 && p[2] > -1.6 ? [0, p[1] - 0.026, p[2]] : p);
  m.tris = m.tris.map(({ mat, p }) => ({ mat, p: p.map(valley) as [P, P, P] }));
  const inCabin = (p: P) => p[1] > 0.762 && p[0] < 0.785;

  b.windscreen();
  // A short window whose lower edge climbs, and a small one that sweeps up to a point over the haunch.
  b.glass({ ...side, shape: [[0.28, 0.782], [-0.14, 1.054], [-0.42, 1.086], [-0.68, 1.074], [-0.75, 0.815]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.81, 0.835], [-0.745, 1.066], [-0.9, 1.044], [-1.14, 0.985], [-1.2, 0.95], [-1.06, 0.868]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.88], [0.5, -0.92], [0.37, -1.7], [0, -1.73]], zone: (p) => p[1] > 0.905 && p[0] < 0.55 });

  // Three mouths under the beak: one in the middle, and one at each side that sweeps up towards the corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.085], [0.305, 0.085], [0.235, 0.362], [0, 0.372]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0.365, 0.085], [0.49, 0.085], [0.735, 0.35], [0.715, 0.378], [0.6, 0.366], [0.312, 0.318]] });
  // The slit in the corner of the bumper.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.855, 0.285], [0.91, 0.285], [0.93, 0.455], [0.9, 0.46]] });

  // Lamps that sweep back over the wing and run out in a long thin point towards the badge.
  joined(b, { ...front, mat: 'Dark', depth: 0.028 }, [[[0.3, 0.452], [0.56, 0.443], [0.56, 0.54], [0.5, 0.515]], [[0.56, 0.443], [0.8, 0.47], [0.94, 0.535], [0.94, 0.655], [0.86, 0.645], [0.56, 0.54]]], 0, [0.56]);
  const light = (shape: Pt[], proud = 0.02) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? proud : 0.006, shape });
  light([[0.4, 0.456], [0.56, 0.45], [0.79, 0.478], [0.79, 0.494], [0.56, 0.466]]);
  light([[0.79, 0.478], [0.925, 0.542], [0.905, 0.556], [0.79, 0.494]]);
  light([[0.905, 0.552], [0.928, 0.546], [0.932, 0.632], [0.91, 0.626]]);
  const lens = (x: number, y: number) => light([[x, y], [x + 0.05, y + 0.008], [x + 0.054, y + 0.052], [x + 0.008, y + 0.04]], 0.016);
  for (const [x, y] of near ? [[0.62, 0.494], [0.7, 0.51], [0.78, 0.528]] : [[0.7, 0.51]]) lens(x, y);
  if (near) for (const [x, y] of [[0.73, 0.572], [0.81, 0.59]]) light([[x, y], [x + 0.05, y + 0.008], [x + 0.052, y + 0.034], [x + 0.008, y + 0.024]], 0.016);

  // The tail lights: long wedges that point inwards, in a hollow each, with a bright line round a dark heart.
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0.33, 0.688], [0.42, 0.652], [0.82, 0.645], [0.937, 0.685], [0.93, 0.752], [0.74, 0.772], [0.45, 0.735]] });
  const wedge = (e: number): Pt[] => [[0.385 + e * 3.2, 0.69], [0.45 + e * 1.5, 0.667 + e], [0.815 - e, 0.66 + e], [0.92 - e * 1.4, 0.697 + e * 0.4], [0.915 - e * 1.4, 0.74 - e * 0.5], [0.74, 0.757 - e], [0.47 + e, 0.723 - e]];
  const red = (shape: Pt[], proud = 0.03) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? proud : 0.008, shape });
  red(wedge(0));
  if (near) {
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: wedge(0.019) });
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Taillight', depth: 0.008, shape: [[0.55, 0.704], [0.8, 0.704], [0.86, 0.712], [0.8, 0.722], [0.55, 0.716]] });
  }
  // A black panel across the bumper that opens downwards, and the corners cut away.
  b.cut({ ...rear, mat: 'Trim', wall: 'Dark', depth: 0.05, shape: [[0, 0.36], [0.56, 0.36], [0.47, 0.47], [0, 0.47]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.835, 0.13], [0.835, 0.34], [0.55, 0.34]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.835, 0.36], [0.91, 0.36], [0.935, 0.55], [0.9, 0.585]] });

  // Two long triangular vents that point forward, as on the GT500 car.
  b.vent([[0.36, 1.5], [0.42, 1.52], [0.58, 0.78], [0.18, 0.88]], 2);

  if (near) {
    // Bars in the mouths, and the ledge below the badge.
    for (const y of [0.18, 0.27]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0, y], [0.7, y], [0.7, y + 0.013], [0, y + 0.013]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: stroke([0.13, 0.09], [0.11, 0.36], 0.013) });
    // The ducktail's own blade.
    for (const [p, q] of [[[0, 0.965, -2.21], [0.32, 0.955, -2.195]], [[0.32, 0.955, -2.195], [0.56, 0.925, -2.145]], [[0.56, 0.925, -2.145], [0.76, 0.874, -2.035]]] as [P, P][])
      m.hexa('Paint2', [[p[0], p[1] - 0.012, p[2] + 0.12], [p[0], p[1] - 0.006, p[2] + 0.12], [p[0], p[1] + 0.03, p[2] - 0.008], [p[0], p[1] + 0.006, p[2] - 0.008], [q[0], q[1] - 0.012, q[2] + 0.12], [q[0], q[1] - 0.006, q[2] + 0.12], [q[0], q[1] + 0.03, q[2] - 0.008], [q[0], q[1] + 0.006, q[2] - 0.008]]);
    // The boot's edge, and the rain light.
    for (const [p, q] of [[[0.44, 0.65], [0.38, 0.555]], [[0.38, 0.555], [0, 0.555]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.385], [0.05, 0.385], [0.05, 0.412], [0, 0.412]] });
    for (const x of [0.3, 0.41]) pipe(b, disc([x, 0.415], 0.044, 8), -2.17);
    // The deep hollow that runs up the back of the door into the haunch, the Supra's own line.
    const low = (p: P) => p[1] < 0.8;
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.42, 0.37], [-0.725, 0.37], [-0.725, 0.72], [-0.655, 0.72], [-0.58, 0.56]], zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.9, 0.4], [0.8, 0.4], [0.72, 0.66], [0.85, 0.66]], zone: low });
    for (const y of [0.3, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.07], [0.967, y - 0.015, 2.02], [0.972, y + 0.05, 1.9], [0.955, y + 0.05, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.48, rear: -0.4, low: 0.4, high: 0.708 }, mirror: 0.24 });
  }
  underside(m, detail, { z: -1.84, y: 0.885 });
  return assemble(m, detail);
}
