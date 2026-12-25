import type { Detail, Node, P, Pt } from '../mesh';
import { front, side, stroke } from './views';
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
  // Deep in section: a bumper that stands out like a shelf, the lights far in under a wide ducktail that hangs over them, and
  // corners that go in behind the arches, so that the arches stand free of the body.
  tail: [
    [[0, 0.36, -2.06], [0, 0.47, -2.216], [0, 0.63, -2.07], [0, 0.8, -1.985], [0, 0.94, -2.06]],
    [[0.34, 0.36, -2.055], [0.34, 0.47, -2.205], [0.34, 0.63, -2.055], [0.34, 0.8, -1.97], [0.34, 0.933, -2.045]],
    [[0.6, 0.36, -2.02], [0.6, 0.47, -2.155], [0.6, 0.628, -1.99], [0.6, 0.79, -1.91], [0.58, 0.908, -1.995]],
    [[0.8, 0.14, -1.98], [0.8, 0.465, -2.07], [0.8, 0.62, -1.9], [0.8, 0.775, -1.845], [0.75, 0.87, -1.955]],
    [[0.9, 0.13, -1.95], [0.9, 0.455, -1.98], [0.9, 0.61, -1.82], [0.9, 0.755, -1.8], [0.85, 0.838, -1.945]],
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
  // The corners of the tail go in behind the arches: close the gap over them, seen from the rear.
  m.tri('Paint', [0.9, 0.755, -1.8], [0.9644, 0.782, -1.93], [0.85, 0.838, -1.945], { dir: [0, 0, -1] });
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

  // The tail lights: long wedges that point inwards, deep in the hollow under the ducktail, with a bright line round a dark heart.
  const hollow = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -1.76 };
  b.cut({ ...hollow, mat: 'Dark', depth: 0.05, shape: [[0.3, 0.7], [0.4, 0.655], [0.8, 0.64], [0.89, 0.65], [0.89, 0.735], [0.74, 0.76], [0.45, 0.745]] });
  const wedge = (e: number): Pt[] => [[0.35 + e * 3.2, 0.701], [0.42 + e * 1.5, 0.672 + e], [0.8 - e, 0.654 + e], [0.872 - e * 1.2, 0.665 + e * 0.8], [0.872 - e * 1.2, 0.727 - e * 0.7], [0.74, 0.746 - e], [0.46 + e, 0.732 - e]];
  m.sticker({ ...hollow, on: ['Dark'], mat: 'Taillight', depth: near ? 0.035 : 0.008, shape: wedge(0) });
  if (near) {
    m.sticker({ ...hollow, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: wedge(0.019) });
    m.sticker({ ...hollow, on: ['Taillight'], mat: 'Taillight', depth: 0.008, shape: [[0.55, 0.696], [0.79, 0.687], [0.83, 0.695], [0.79, 0.706], [0.55, 0.712]] });
  }
  // A wide black opening under the bumper, and the corners cut away.
  b.cut({ ...hollow, mat: 'Trim', wall: 'Dark', depth: 0.09, shape: [[0, 0.36], [0.6, 0.36], [0.54, 0.442], [0, 0.442]] });
  b.cut({ ...hollow, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.79, 0.13], [0.79, 0.34], [0.55, 0.34]] });
  b.cut({ ...hollow, mat: 'Dark', depth: 0.05, shape: [[0.825, 0.34], [0.885, 0.34], [0.895, 0.52], [0.86, 0.5]] });

  // Two long triangular vents that point forward, as on the GT500 car.
  b.vent([[0.36, 1.5], [0.42, 1.52], [0.58, 0.78], [0.18, 0.88]], 2);

  if (near) {
    // Bars in the mouths, and the ledge below the badge.
    for (const y of [0.18, 0.27]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0, y], [0.7, y], [0.7, y + 0.013], [0, y + 0.013]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: stroke([0.13, 0.09], [0.11, 0.36], 0.013) });
    // The ducktail: a blade of its own that stands far out over the lights, black underneath.
    const blade: [root: P, tip: P][] = [
      [[0, 0.93, -2.0], [0, 0.985, -2.218]],
      [[0.34, 0.923, -1.985], [0.34, 0.978, -2.205]],
      [[0.6, 0.897, -1.94], [0.6, 0.95, -2.155]],
      [[0.78, 0.858, -1.9], [0.8, 0.905, -2.07]],
      [[0.87, 0.832, -1.86], [0.9, 0.868, -1.975]],
    ];
    const up = ([x, y, z]: P, by: number): P => [x, y + by, z];
    for (let i = 1; i < blade.length; i++) {
      const [[r0, t0], [r1, t1]] = [blade[i - 1], blade[i]];
      m.face('Paint', [up(r0, 0.012), up(r1, 0.012), up(t1, 0.012), up(t0, 0.012)], { dir: [0, 1, 0] });
      m.face('Trim', [r0, r1, up(t1, -0.012), up(t0, -0.012)], { dir: [0, -1, 0] });
      m.face('Paint', [up(t0, 0.012), up(t1, 0.012), up(t1, -0.012), up(t0, -0.012)], { dir: [0, 0, -1] });
    }
    const [root, tip] = blade[blade.length - 1];
    m.face('Paint', [root, up(root, 0.012), up(tip, 0.012), up(tip, -0.012)], { dir: [1, 0, 0] });
    // The boot lid's plate, sunk into the body between the lights and down to the bumper.
    m.inlay({ ...hollow, mat: 'Paint', wall: 'Trim', depth: 0.05, shape: [[0, 0.488], [0.46, 0.488], [0.42, 0.606], [0, 0.61]] });
    m.sticker({ ...hollow, on: ['Trim'], mat: 'Taillight', depth: 0.03, shape: [[0, 0.38], [0.05, 0.38], [0.05, 0.405], [0, 0.405]] });
    for (const x of [0.32, 0.43]) pipe(b, disc([x, 0.402], 0.038, 8), -2.16, 0.16);
    // A black fin at the end of each arch.
    m.plate('Trim', [[0.955, 0.1, -1.9], [0.955, 0.42, -1.9], [0.955, 0.4, -2.12], [0.955, 0.1, -2.15]], [0.014, 0, 0]);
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
