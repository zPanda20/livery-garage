import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { disc, joined, pipe } from './details';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * A new Nissan GT-R in Class 1 dress: the front of the blue car Luke circled with a bit of the white car's grille, the GT-R's
 * square shoulders and bent roof line, and the four round lights of the new Skyline.
 */
const SPEC: ShellSpec = {
  corner: 0.73,
  lines: {
    crestX: [[1.93, 0.88], [1.62, 0.86], [1.04, 0.84], [0.7, 0.82], [-0.4, 0.82], [-0.95, 0.88], [-1.5, 0.89], [-1.93, 0.88]],
    crestY: [[1.93, 0.762], [1.76, 0.808], [1.62, 0.832], [1.3, 0.83], [1.04, 0.79], [0.2, 0.756], [-0.4, 0.78], [-0.95, 0.866], [-1.2, 0.892], [-1.5, 0.898], [-1.93, 0.888]],
    innerX: [[1.93, 0.46], [1.62, 0.52], [1.3, 0.58], [0.9, 0.66], [0.55, 0.75], [0.25, 0.775], [-0.6, 0.775], [-1.1, 0.74], [-1.6, 0.68], [-1.93, 0.64]],
    innerY: [[1.93, 0.722], [1.62, 0.758], [1.3, 0.772], [1.04, 0.772], [0.6, 0.764], [0.2, 0.764], [-0.58, 0.79], [-1.0, 0.826], [-1.93, 0.888]],
    middleY: [[1.93, 0.742], [1.62, 0.772], [1.3, 0.786], [1.04, 0.79], [0.6, 0.786], [-1.0, 0.836], [-1.93, 0.896]],
  },
  door: { x: [[1.02, 0.88], [-0.58, 0.885]], y: [[1.02, 0.738], [0.2, 0.73], [-0.58, 0.756]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.415], [0, 0.28, 2.455], [0, 0.46, 2.488], [0, 0.6, 2.462], [0, 0.676, 2.335]],
    [[0.32, 0.075, 2.39], [0.32, 0.28, 2.428], [0.32, 0.46, 2.456], [0.32, 0.6, 2.424], [0.31, 0.674, 2.3]],
    [[0.58, 0.075, 2.325], [0.58, 0.28, 2.355], [0.58, 0.45, 2.36], [0.57, 0.6, 2.312], [0.54, 0.676, 2.2]],
    [[0.82, 0.075, 2.21], [0.82, 0.25, 2.22], [0.82, 0.44, 2.2], [0.81, 0.63, 2.125], [0.78, 0.706, 2.03]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.44, 2.04], [0.945, 0.672, 1.995], [0.885, 0.74, 1.955]],
  ],
  // Square and upright: a flat panel for the round lights, set back under the edge of the boot and above a deep bumper.
  tail: [
    [[0, 0.36, -2.13], [0, 0.52, -2.21], [0, 0.6, -2.12], [0, 0.82, -2.095], [0, 0.925, -2.21]],
    [[0.34, 0.36, -2.125], [0.34, 0.52, -2.206], [0.34, 0.6, -2.112], [0.34, 0.82, -2.088], [0.34, 0.922, -2.2]],
    [[0.64, 0.36, -2.105], [0.64, 0.52, -2.18], [0.64, 0.6, -2.085], [0.64, 0.818, -2.06], [0.63, 0.914, -2.165]],
    [[0.87, 0.14, -2.06], [0.87, 0.51, -2.11], [0.87, 0.6, -2.035], [0.865, 0.812, -2.01], [0.82, 0.898, -2.09]],
    [[0.95, 0.13, -1.99], [0.95, 0.49, -2.01], [0.95, 0.6, -1.985], [0.94, 0.8, -1.965], [0.895, 0.876, -1.985]],
  ],
  // Flat and level to the end of the door, then straight down to the boot: the GT-R's bent rear pillar.
  roof: [
    [0.0, 0.6, 1.08, 1.114],
    [-0.4, 0.62, 1.114, 1.146],
    [-0.86, 0.61, 1.108, 1.144],
    [-1.16, 0.58, 1.064, 1.104],
    [-1.5, 0.535, 0.975, 1.008],
    [-1.8, 0.5, 0.892, 0.912],
  ],
  screen: { foot: [[0, 0.78, 0.8], [0.4, 0.774, 0.74], [0.72, 0.749, 0.54]], pillar: 0.36 },
  hidden: [0.52, -1.0],
};

export function nissan(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;

  b.windscreen();
  b.glass({ ...side, shape: [[0.39, 0.784], [-0.03, 1.054], [-0.4, 1.088], [-0.56, 1.087], [-0.6, 0.805]], zone: inCabin });
  // The last window: level along the top, then bent sharply down and forward.
  b.glass({ ...side, shape: [[-0.655, 0.81], [-0.615, 1.086], [-0.86, 1.083], [-1.06, 1.052], [-1.2, 0.94], [-1.06, 0.84]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.0], [0.55, -1.04], [0.47, -1.7], [0, -1.72]], zone: (p) => p[1] > 0.9 && p[0] < 0.57 });

  // The face: one big black mouth, wide at the top too, as on the GT-R. In it Nissan's thick bright V round the badge, a bar, and the radiator.
  const [wide, waist] = [0.585, 0.345];
  b.cut({ ...front, mat: 'Dark', depth: 0.075, shape: [[0, 0.09], [0.6, 0.09], [wide, waist], [0.5, 0.548], [0.45, 0.575], [0, 0.592]] });
  const on = { ...front, on: ['Dark'] as ('Dark' | 'Trim' | 'Paint')[] };
  // The V: from the upper corners down to a flat foot under the badge.
  const v: Pt[] = [[0.36, 0.588], [0.185, 0.44], [0, 0.43]];
  for (const [p, q] of [[v[0], v[1]], [v[1], v[2]]]) m.sticker({ ...on, mat: 'Steel', depth: near ? 0.07 : 0.006, shape: [p, q, [q[0] + (q[0] ? 0.02 : 0), q[1] - 0.04], [p[0] + (p[1] > 0.5 ? 0.07 : 0.02), p[1] - (p[1] > 0.5 ? 0.012 : 0.04)]] });
  // Two slanted blades in the body's second colour at each end of the radiator, from the white car.
  for (const x of near ? [0.43, 0.5] : [0.47]) m.sticker({ ...on, mat: 'Paint2', depth: near ? 0.068 : 0.006, shape: [[x + 0.02, 0.1], [x + 0.055, 0.1], [x + 0.03, waist - 0.01], [x - 0.005, waist - 0.01]] });

  // The lamps lie on top, shaped like a tick: a sharp blade far up the bonnet, and a thin spike that runs in along the front
  // edge of the nose towards the grille.
  const above = { axis: 1 as const, zone: (p: P) => p[1] > 0.58 && p[2] > 1.45 };
  joined(b, { ...above, mat: 'Dark', depth: 0.014 }, [[[0.43, 2.363], [0.74, 2.167], [0.74, 2.085]], [[0.74, 2.167], [0.8, 2.121], [0.9, 2.026], [0.918, 1.955], [0.874, 1.5], [0.74, 2.085]]], 0, [0.74]);
  const lit = (shape: Pt[], proud = 0.014) => m.sticker({ ...above, on: ['Dark'], mat: 'Headlight', depth: near ? proud : 0.004, shape });
  // The spike and the front edge are one line of light, which goes on round the corner.
  lit([[0.45, 2.35], [0.74, 2.16], [0.74, 2.118]], 0.018);
  lit([[0.74, 2.16], [0.8, 2.114], [0.788, 2.074], [0.74, 2.118]], 0.018);
  lit([[0.8, 2.114], [0.893, 2.024], [0.872, 1.994], [0.788, 2.074]], 0.018);
  // Behind it long shards of light, each cut off at a slant, down to the point of the blade.
  if (near) {
    lit([[0.758, 2.065], [0.775, 2.056], [0.884, 1.58], [0.8735, 1.535]]);
    lit([[0.8, 2.03], [0.868, 1.967], [0.888, 1.925], [0.826, 1.93]]);
    lit([[0.833, 1.9], [0.89, 1.893], [0.888, 1.81], [0.853, 1.812]]);
    lit([[0.86, 1.782], [0.887, 1.78], [0.885, 1.69], [0.88, 1.69]]);
  } else lit([[0.79, 2.03], [0.878, 1.95], [0.884, 1.75], [0.874, 1.58]]);
  // Under the corner a small dark lamp with a line of light along its foot, and right below that a tall black duct.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.67, 0.585], [0.79, 0.525], [0.9, 0.525], [0.945, 0.56], [0.945, 0.64], [0.8, 0.62]] });
  m.sticker({ ...on, mat: 'Headlight', depth: near ? 0.024 : 0.006, shape: [[0.69, 0.583], [0.793, 0.533], [0.895, 0.533], [0.888, 0.547], [0.797, 0.547]] });
  if (near) m.sticker({ ...on, mat: 'Headlight', depth: 0.022, shape: [[0.82, 0.57], [0.862, 0.57], [0.866, 0.602], [0.824, 0.6]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.785, 0.28], [0.9, 0.28], [0.915, 0.512], [0.79, 0.512]] });

  // The tail: two round lights on each side in a black panel that narrows towards the badge.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.27, 0.765], [0.4, 0.625], [0.945, 0.63], [0.938, 0.793], [0.27, 0.803]] });
  const n = near ? 14 : 8;
  const ring = (at: Pt, r: number) => {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.02 : 0.008, shape: disc(at, r, n) });
    if (!near) return;
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: disc(at, r * 0.64, n) });
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Taillight', depth: 0.008, shape: disc(at, r * 0.3, 8) });
  };
  ring([0.525, 0.712], 0.07);
  ring([0.75, 0.712], 0.078);
  // The black below rises round the pipes.
  joined(b, { ...rear, mat: 'Trim', wall: 'Dark', depth: 0.03 }, [[[0, 0.36], [0.42, 0.36], [0.42, 0.41], [0, 0.41]], [[0.42, 0.36], [0.87, 0.36], [0.79, 0.475], [0.47, 0.475], [0.42, 0.41]]], 0, [0.42]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.86, 0.13], [0.86, 0.34], [0.55, 0.34]] });

  b.vent([[0.17, 1.5], [0.47, 1.58], [0.61, 0.9], [0.25, 0.98]], 3);

  if (near) {
    // Upright slats in the radiator.
    for (let x = 0.045; x < 0.42; x += 0.055) m.sticker({ ...on, mat: 'Trim', depth: 0.03, shape: [[x, 0.1], [x + 0.012, 0.1], [x + 0.012, waist], [x, waist]] });
    m.sticker({ ...on, on: ['Dark', 'Trim'], mat: 'Trim', depth: 0.035, shape: [[0, waist - 0.008], [wide - 0.02, waist - 0.008], [wide - 0.03, waist + 0.02], [0, waist + 0.02]] });
    // Two small nostrils near the front of the bonnet.
    m.inlay({ axis: 1, mat: 'Dark', depth: 0.03, shape: [[0.3, 2.0], [0.42, 2.0], [0.4, 1.94], [0.32, 1.94]], zone: (p) => p[1] > 0.6 && p[1] < 0.8 });
    // The edge of the boot lid.
    for (const [p, q] of [[[0.64, 0.8], [0.64, 0.91]], [[0.55, 0.628], [0.5, 0.56]], [[0.5, 0.56], [0, 0.56]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
    pipe(b, disc([0.63, 0.415], 0.054, 10).map(([x, y]): Pt => [0.63 + (x - 0.63) * 1.35, y]), -2.2);
    // The GT-R's blade behind the front wheel, and the scoop before the rear one.
    const low = (p: P) => p[1] < 0.8;
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.92, 0.4], [0.8, 0.4], [0.8, 0.69], [0.88, 0.69]], zone: low });
    m.sticker({ ...side, on: ['Dark'], mat: 'Paint2', depth: 0.026, shape: [[0.86, 0.42], [0.825, 0.42], [0.825, 0.68], [0.85, 0.68]], zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.68], [-0.605, 0.62]], zone: low });
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.56, rear: -0.56, low: 0.4, high: 0.716 }, mirror: 0.36 });
  }
  underside(m, detail, { z: -1.88, y: 0.885 });
  return assemble(m, detail);
}
