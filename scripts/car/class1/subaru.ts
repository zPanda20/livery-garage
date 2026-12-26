import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined, pipe } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Subaru: a WRX STI to C1 regulations, after Luke's two STI concepts. The face, the scoop on the bonnet and the tail are the
 * hatchback's: a six-sided grille in a red line, lamps with a hook of light, slots in the corners of the bumper, and black pods
 * behind. The low long cabin, with windows that run to a point under a spoiler on the roof, is the other car's.
 */
const SPEC: ShellSpec = {
  corner: 0.7,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.84], [1.04, 0.8], [0.7, 0.8], [-0.4, 0.8], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.85]],
    crestY: [[1.93, 0.728], [1.76, 0.794], [1.62, 0.82], [1.3, 0.822], [1.04, 0.79], [0.2, 0.752], [-0.4, 0.782], [-0.95, 0.866], [-1.2, 0.888], [-1.5, 0.89], [-1.93, 0.872]],
    innerX: [[1.93, 0.52], [1.62, 0.56], [1.3, 0.6], [1.04, 0.64], [0.7, 0.73], [0.4, 0.775], [-0.7, 0.775], [-1.2, 0.73], [-1.6, 0.67], [-1.93, 0.62]],
    innerY: [[1.93, 0.69], [1.62, 0.736], [1.3, 0.76], [1.04, 0.768], [0.7, 0.766], [0.2, 0.764], [-0.58, 0.792], [-1.0, 0.822], [-1.6, 0.856], [-1.93, 0.87]],
    middleY: [[1.93, 0.692], [1.62, 0.738], [1.3, 0.764], [1.04, 0.776], [0.7, 0.782], [-1.0, 0.83], [-1.6, 0.86], [-1.93, 0.884]],
  },
  door: { x: [[1.02, 0.88], [-0.58, 0.886]], y: [[1.02, 0.74], [0.2, 0.728], [-0.58, 0.758]], hem: 0.842 },
  // The grille leans back under the bonnet's edge, and the bumper stands out below it.
  nose: [
    [[0, 0.075, 2.4], [0, 0.265, 2.47], [0, 0.37, 2.486], [0, 0.59, 2.428], [0, 0.642, 2.27]],
    [[0.32, 0.075, 2.375], [0.32, 0.265, 2.436], [0.32, 0.37, 2.448], [0.32, 0.59, 2.386], [0.31, 0.647, 2.23]],
    [[0.58, 0.075, 2.3], [0.58, 0.265, 2.344], [0.58, 0.4, 2.346], [0.57, 0.594, 2.27], [0.52, 0.662, 2.13]],
    [[0.82, 0.075, 2.2], [0.82, 0.255, 2.21], [0.82, 0.42, 2.188], [0.805, 0.614, 2.095], [0.76, 0.692, 1.99]],
    [[0.95, 0.075, 2.045], [0.95, 0.22, 2.05], [0.95, 0.42, 2.036], [0.942, 0.65, 1.985], [0.87, 0.714, 1.95]],
  ],
  // A hatchback's: upright between the lights, then the bumper stands out like a shelf.
  tail: [
    [[0, 0.36, -2.07], [0, 0.5, -2.2], [0, 0.625, -2.17], [0, 0.8, -2.08], [0, 0.9, -2.01]],
    [[0.34, 0.36, -2.065], [0.34, 0.5, -2.192], [0.34, 0.625, -2.16], [0.34, 0.8, -2.07], [0.34, 0.896, -2.0]],
    [[0.62, 0.36, -2.05], [0.62, 0.5, -2.155], [0.62, 0.62, -2.122], [0.62, 0.795, -2.045], [0.61, 0.886, -1.985]],
    [[0.85, 0.14, -2.02], [0.85, 0.5, -2.08], [0.85, 0.615, -2.05], [0.845, 0.785, -2.0], [0.8, 0.872, -1.965]],
    [[0.95, 0.13, -1.98], [0.95, 0.5, -2.0], [0.95, 0.615, -1.985], [0.94, 0.775, -1.96], [0.885, 0.848, -1.95]],
  ],
  // The roof falls gently from the middle of the door to the spoiler, and then the hatch drops.
  roof: [
    [0.08, 0.59, 1.074, 1.106],
    [-0.28, 0.612, 1.112, 1.146],
    [-0.7, 0.605, 1.1, 1.138],
    [-1.1, 0.58, 1.066, 1.106],
    [-1.46, 0.545, 1.022, 1.058],
    [-1.9, 0.5, 0.884, 0.9],
  ],
  screen: { foot: [[0, 0.778, 0.9], [0.4, 0.772, 0.84], [0.73, 0.748, 0.62]], pillar: 0.44 },
  hidden: [0.6, -1.0],
};

export function subaru(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // The roof is dark, down to the spoiler.
  for (const t of m.tris) if (t.mat === 'Paint' && t.p.every((p) => p[1] > 1.02 && p[0] < 0.62 && p[2] > -1.5)) t.mat = 'Paint2';

  // Two doors' windows, and a third that runs to a point.
  b.windscreen();
  b.glass({ ...side, shape: [[0.47, 0.784], [0.05, 1.046], [-0.28, 1.086], [-0.4, 1.084], [-0.44, 0.803]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.48, 0.805], [-0.44, 1.082], [-0.7, 1.074], [-1.0, 1.048], [-1.0, 0.85]], zone: inCabin });
  b.glass({ ...side, shape: [[-1.035, 0.862], [-1.035, 1.044], [-1.42, 0.998]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.5], [0.52, -1.52], [0.47, -1.84], [0, -1.86]], zone: (p) => p[1] > 0.885 && p[0] < 0.58 });

  // The grille: six sides, a red line along the lower ones, and a black bar across the top that carries the badge.
  const point = 0.5;
  joined(b, { ...front, mat: 'Dark', depth: 0.05 }, [[[0, point], [0.465, point], [0.36, 0.58], [0, 0.584]], [[0, 0.362], [0.285, 0.362], [0.33, 0.374], [0.465, point], [0, point]]], 1, [point]);
  const line = (shape: Pt[]) => m.sticker({ ...front, on: ['Paint'], mat: 'Accent', depth: near ? 0.012 : 0.006, shape });
  line([[0, 0.348], [0.29, 0.348], [0.285, 0.363], [0, 0.363]]);
  line([[0.29, 0.348], [0.337, 0.361], [0.33, 0.375], [0.285, 0.363]]);
  line([[0.337, 0.361], [0.484, 0.499], [0.464, 0.501], [0.33, 0.375]]);
  m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: near ? 0.045 : 0.006, shape: [[0, 0.518], [0.43, 0.518], [0.36, 0.576], [0, 0.579]] });

  // The lower mouth, and the slots in the corners.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.085], [0.6, 0.085], [0.43, 0.225], [0.36, 0.25], [0, 0.256]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.055, shape: [[0.62, 0.285], [0.88, 0.285], [0.885, 0.36], [0.86, 0.395], [0.57, 0.375]] });

  // The lamps start at the point of the grille and widen to a hook of light at the corner.
  joined(b, { ...front, mat: 'Dark', depth: 0.028 }, [[[0.49, 0.515], [0.56, 0.476], [0.74, 0.476], [0.74, 0.588]], [[0.74, 0.476], [0.9, 0.5], [0.945, 0.56], [0.942, 0.656], [0.88, 0.645], [0.74, 0.588]]], 0, [0.74]);
  const light = (shapes: Pt[][], proud = 0.022) => inside(b, front, 'Headlight', shapes, proud);
  light([[[0.72, 0.574], [0.875, 0.622], [0.88, 0.642], [0.72, 0.58]], [[0.86, 0.617], [0.94, 0.634], [0.94, 0.654], [0.88, 0.642]], [[0.9, 0.52], [0.938, 0.556], [0.94, 0.636], [0.905, 0.63]], [[0.77, 0.488], [0.895, 0.506], [0.9, 0.53], [0.76, 0.51]], [[0.895, 0.506], [0.938, 0.556], [0.9, 0.53]]]);
  if (near) light([[[0.55, 0.518], [0.62, 0.496], [0.68, 0.5], [0.66, 0.532]]], 0.014);

  // The bonnet: the scoop in the middle, a vent on each side of it.
  b.vent([[0.31, 1.5], [0.51, 1.58], [0.62, 1.0], [0.34, 1.06]], 2);
  const [z0, z1] = [1.46, 1.0];
  const scoop: P[] = [[0, 0.735, z0], [0.26, 0.73, z0 - 0.03], [0.222, 0.836, z0 - 0.09], [0, 0.852, z0 - 0.07], [0, 0.765, z1], [0.21, 0.765, z1], [0.185, 0.792, z1], [0, 0.802, z1]];
  if (near) m.hexa('Paint2', scoop);
  else for (const [part, dir] of [[[2, 3, 7, 6], [0, 1, 0]], [[1, 2, 6, 5], [1, 0.3, 0]]] as [number[], P][]) m.face('Paint2', part.map((i) => scoop[i]), { dir });
  m.face('Dark', [[0, 0.757, z0 - 0.007], [0.234, 0.755, z0 - 0.04], [0.21, 0.822, z0 - 0.076], [0, 0.838, z0 - 0.057]], { dir: [0, 0.3, 1] });

  // The tail: lights that point at the badge, with a hook of red round a clear middle.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.4, 0.792], [0.56, 0.688], [0.9, 0.668], [0.945, 0.7], [0.94, 0.785], [0.6, 0.812]] });
  const red = (shapes: Pt[][], proud = 0.03) => inside(b, rear, 'Taillight', shapes, proud);
  red([[[0.45, 0.78], [0.6, 0.782], [0.6, 0.803]], [[0.6, 0.782], [0.935, 0.758], [0.935, 0.778], [0.6, 0.803]], [[0.86, 0.7], [0.935, 0.704], [0.935, 0.76], [0.86, 0.764]], [[0.565, 0.698], [0.9, 0.678], [0.936, 0.704], [0.6, 0.722]], [[0.565, 0.698], [0.6, 0.722], [0.57, 0.748], [0.52, 0.748]]]);
  if (near) inside(b, rear, 'Steel', [[[0.7, 0.726], [0.84, 0.72], [0.84, 0.76], [0.68, 0.768]]], 0.016);
  // The place for the number plate.
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.528], [0.24, 0.528], [0.27, 0.632], [0, 0.636]] });
  // The black foot, and the pods on the corners with a red slit.
  b.cut({ ...rear, mat: 'Dark', depth: 0.06, shape: [[0, 0.36], [0.52, 0.36], [0.44, 0.456], [0, 0.462]] });
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.84, 0.13], [0.84, 0.36], [0.55, 0.36]] });
  const pod: Pt[] = [[0.6, 0.365], [0.95, 0.365], [0.95, 0.55], [0.88, 0.572], [0.72, 0.452]];
  if (near) {
    // Each stands out of the bumper like a box, flat behind.
    const at = (z: number) => pod.map(([x, y]): P => [x, y, z + Math.max(0, x - 0.72) * 0.5]);
    const [outer, root] = [at(-2.18), at(-2.0)];
    for (let k = 0; k < 5; k++) m.face('Trim', [outer[k], outer[(k + 1) % 5], root[(k + 1) % 5], root[k]], { from: [0.82, 0.45, -2.08] });
    m.face('Trim', outer, { dir: [0, 0, -1] });
  } else m.sticker({ ...rear, on: ['Paint'], mat: 'Trim', depth: 0.006, shape: pod });
  const pocket = (p: P) => p[2] < -1.95 && p[1] > 0.36;
  if (near) m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0.71, 0.395], [0.905, 0.395], [0.905, 0.53], [0.865, 0.53], [0.735, 0.44]], zone: pocket });
  m.sticker({ ...rear, on: ['Dark', 'Trim'], mat: 'Taillight', depth: 0.007, shape: [[0.875, 0.4], [0.9, 0.4], [0.9, 0.525], [0.875, 0.525]], zone: (p) => pocket(p) && p[0] > 0.68 });

  // Black panels in the side: behind the front wheel, leaning like the other concept's, and the slot before the rear one.
  b.cut({ ...side, mat: 'Trim', wall: 'Dark', depth: 0.02, shape: [[0.95, 0.365], [0.64, 0.365], [0.83, 0.62], [0.95, 0.66]], zone: low });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.62, 0.4], [-0.73, 0.4], [-0.73, 0.71], [-0.66, 0.7]], zone: low });

  // The spoiler carries the line of the roof on over the hatch, on two arms.
  const lip: P[] = [[0, 1.064, -1.4], [0.42, 1.045, -1.4], [0.56, 1.02, -1.42], [0.56, 1.062, -1.76], [0.42, 1.09, -1.8], [0, 1.098, -1.815]];
  for (const part of [[0, 1, 4, 5], [1, 2, 3, 4]]) {
    if (near) m.plate('Paint2', part.map((i) => lip[i]), [0, -0.016, 0]);
    else for (const dir of [1, -1]) m.face('Paint2', part.map((i) => lip[i]), { dir: [0, dir, 0] });
  }
  if (near) m.face('Accent', [[0, 1.096, -1.817], [0.42, 1.088, -1.802], [0.42, 1.076, -1.802], [0, 1.084, -1.817]], { dir: [0, 0, -1] });
  if (near) m.plate('Paint2', [[0.5, 1.0, -1.42], [0.5, 1.065, -1.77], [0.5, 0.9, -1.8], [0.5, 0.95, -1.6]], [0.02, 0, 0]);

  if (near) {
    // The mesh, in slanted squares, and the slats below.
    for (const [row, y] of [0.386, 0.409, 0.432, 0.455, 0.478].entries())
      for (let x = row % 2 ? 0 : 0.03; x < 0.305 + (y - 0.362) * 0.95; x += 0.06) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[x - 0.024, y], [x, y - 0.012], [x + 0.024, y], [x, y + 0.012]] });
    for (const y of [0.15, 0.195]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0, y], [0.42, y], [0.42, y + 0.013], [0, y + 0.013]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0.63, 0.327], [0.87, 0.327], [0.87, 0.345], [0.62, 0.345]] });
    for (const x of [0.07, 0.15]) m.sticker({ axis: 2, on: ['Dark'], mat: 'Trim', depth: 0.004, shape: [[x, 0.757], [x + 0.01, 0.757], [x + 0.01, 0.832], [x, 0.832]], zone: (p) => p[1] > 0.75 && p[2] > 1.3 && p[2] < 1.5 });
    for (const x of [0.2, 0.32]) pipe(b, x, 0.405, -2.215, 0.045);
    // The outline of the hatch and the bonnet's creases.
    for (const [p, q] of [[[0.3, 0.66], [0.5, 0.7]], [[0, 0.655], [0.3, 0.66]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: stroke([-0.46, 0.4], [-0.46, 0.72], 0.009), zone: low });
    m.plate('Trim', [[0.935, 0.43, 2.06], [0.965, 0.435, 2.02], [0.972, 0.485, 1.9], [0.955, 0.485, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.6, rear: -0.46, low: 0.4, high: 0.714 }, mirror: 0.44 });
  }
  underside(m, detail, { z: -1.93, y: 0.88 });
  return assemble(m, detail);
}
