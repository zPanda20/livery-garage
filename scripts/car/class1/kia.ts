import type { Cut, Detail, Mat, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The Kia Stinger in Class 1 dress: a long bonnet, a long cabin whose roof runs down to a short kicked tail, and full haunches. */
const SPEC: ShellSpec = {
  corner: 0.712,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.83], [1.04, 0.8], [0.7, 0.805], [-0.4, 0.81], [-0.95, 0.86], [-1.5, 0.87], [-1.93, 0.86]],
    crestY: [[1.93, 0.745], [1.76, 0.79], [1.62, 0.812], [1.3, 0.812], [1.04, 0.775], [0.2, 0.75], [-0.4, 0.775], [-0.95, 0.856], [-1.2, 0.876], [-1.5, 0.874], [-1.93, 0.846]],
    innerX: [[1.93, 0.55], [1.62, 0.59], [1.3, 0.62], [0.9, 0.67], [0.55, 0.75], [0.25, 0.775], [-0.6, 0.775], [-1.1, 0.72], [-1.6, 0.61], [-1.93, 0.54]],
    innerY: [[1.93, 0.71], [1.62, 0.744], [1.3, 0.756], [1.04, 0.76], [0.6, 0.76], [0.2, 0.762], [-0.58, 0.786], [-1.0, 0.812], [-1.93, 0.85]],
    middleY: [[1.93, 0.708], [1.62, 0.742], [1.3, 0.766], [1.04, 0.778], [0.6, 0.784], [-1.0, 0.822], [-1.93, 0.862]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.734], [0.2, 0.726], [-0.58, 0.75]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.425], [0, 0.22, 2.455], [0, 0.4, 2.488], [0, 0.585, 2.455], [0, 0.668, 2.345]],
    [[0.3, 0.075, 2.395], [0.3, 0.22, 2.425], [0.3, 0.4, 2.452], [0.3, 0.588, 2.414], [0.29, 0.67, 2.305]],
    [[0.56, 0.075, 2.32], [0.56, 0.22, 2.345], [0.56, 0.4, 2.362], [0.55, 0.595, 2.316], [0.52, 0.672, 2.205]],
    [[0.82, 0.075, 2.205], [0.82, 0.22, 2.215], [0.82, 0.42, 2.2], [0.8, 0.632, 2.115], [0.76, 0.694, 2.025]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.667, 1.995], [0.87, 0.725, 1.955]],
  ],
  // A bumper that stands out like a shelf, the panel with the lights set back above it, and a lip that hangs over them.
  tail: [
    [[0, 0.36, -2.175], [0, 0.5, -2.219], [0, 0.522, -2.112], [0, 0.8, -2.112], [0, 0.904, -2.192]],
    [[0.34, 0.36, -2.17], [0.34, 0.5, -2.214], [0.34, 0.522, -2.105], [0.34, 0.8, -2.105], [0.34, 0.9, -2.186]],
    [[0.62, 0.36, -2.15], [0.62, 0.5, -2.19], [0.62, 0.522, -2.082], [0.62, 0.797, -2.08], [0.61, 0.887, -2.152]],
    [[0.86, 0.14, -2.08], [0.86, 0.5, -2.118], [0.86, 0.522, -2.03], [0.85, 0.79, -2.016], [0.8, 0.862, -2.07]],
    [[0.95, 0.13, -1.995], [0.95, 0.49, -2.01], [0.95, 0.52, -1.985], [0.935, 0.785, -1.968], [0.88, 0.836, -1.982]],
  ],
  roof: [
    [0.0, 0.59, 1.076, 1.112],
    [-0.38, 0.605, 1.108, 1.146],
    [-0.8, 0.595, 1.1, 1.144],
    [-1.2, 0.555, 1.045, 1.094],
    [-1.58, 0.49, 0.955, 0.998],
    [-1.92, 0.43, 0.868, 0.884],
  ],
  screen: { foot: [[0, 0.778, 0.82], [0.4, 0.772, 0.76], [0.72, 0.747, 0.55]], pillar: 0.36 },
  hidden: [0.53, -1.0],
};

export function kia(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  /** One hole in convex pieces: the walls where two pieces meet, on the line `across` = `at`, come out again. */
  const joined = (cut: Omit<Cut, 'shape'>, shapes: Pt[][], across: 0 | 1, at: number[]) => {
    const before = new Set(m.tris);
    for (const shape of shapes) b.cut({ ...cut, shape });
    m.tris = m.tris.filter((t) => before.has(t) || t.mat !== (cut.wall ?? 'Trim') || !at.some((v) => t.p.every((p) => Math.abs(p[across] - v) < 1e-6)));
  };
  const lamp = (view: Pick<Cut, 'axis' | 'from' | 'zone'>, mat: Mat, shape: Pt[], proud = 0.012) => m.sticker({ ...view, on: ['Dark'], mat, depth: near ? proud : 0.006, shape });

  b.windscreen();
  // The Stinger's three side windows: the last one ends in a point that kicks up over the haunch.
  b.glass({ ...side, shape: [[0.4, 0.785], [-0.03, 1.052], [-0.36, 1.083], [-0.42, 1.082], [-0.46, 0.8]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.505, 0.802], [-0.465, 1.082], [-0.8, 1.074], ...(near ? ([[-0.98, 1.044], [-1.02, 0.83]] as Pt[]) : ([[-1.46, 0.925]] as Pt[]))], zone: inCabin });
  if (near) b.glass({ ...side, shape: [[-1.05, 0.84], [-1.012, 1.036], [-1.2, 1.0], [-1.46, 0.925]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.0], [0.51, -1.04], [0.4, -1.8], [0, -1.82]], zone: (p) => p[1] > 0.87 && p[0] < 0.55 });

  // The tiger nose: a wide slim grille, pinched in the middle from above and below, with a bright edge.
  const pinch = 0.13;
  const tiger = (e: number): Pt[][] => [
    [[0, 0.418 - e], [pinch, 0.418 - e], [pinch, 0.497 + e], [0, 0.497 + e]],
    [[pinch, 0.418 - e], [0.2, 0.386 - e], [0.44, 0.39 - e], [0.535 + e * 0.6, 0.436 - e * 0.5], [0.555 + e * 1.2, 0.478], [0.51 + e * 0.6, 0.52 + e], [0.2, 0.525 + e], [pinch, 0.497 + e]],
  ];
  joined({ ...front, mat: 'Steel', depth: 0 }, tiger(0.013), 0, [pinch]);
  joined({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.05 }, tiger(0), 0, [pinch]);

  // The light bar: right across the car, dipping in the middle with the grille, then up along the lamps and down at the corners.
  const bar: Pt[] = [[0, 0.56], ...(near ? [[pinch, 0.56] as Pt] : []), [0.2, 0.584], [0.57, 0.588], [0.925, 0.638]];
  const band = (w: number): Pt[][] => bar.slice(1).map(([x, y], i): Pt[] => [[bar[i][0], bar[i][1] - w], [x, y - w], [x, y + w], [bar[i][0], bar[i][1] + w]]);
  joined({ ...front, mat: 'Dark', depth: 0.015 }, band(0.021).slice(0, -1), 0, [pinch, 0.2, 0.57]);
  joined({ ...front, mat: 'Dark', depth: 0.025 }, [[[0.57, 0.555], [0.8, 0.505], [0.948, 0.505], [0.948, 0.664], [0.57, 0.609]], [[0.835, 0.32], [0.948, 0.32], [0.948, 0.505], [0.8, 0.505]]], 1, [0.505]);
  for (const shape of band(0.0115)) lamp(front, 'Headlight', shape, 0.018);
  lamp(front, 'Headlight', [[0.895, 0.335], [0.925, 0.335], [0.945, 0.64], [0.912, 0.636]], 0.018);

  // Below: a wide mouth of its own, and an upright duct at each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.09], [0.6, 0.09], [0.635, 0.15], [0.56, 0.3], [0, 0.31]] });
  if (near) b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.68, 0.29], [0.79, 0.29], [0.76, 0.455], [0.7, 0.465]] });

  // Behind: one thin line of light that opens into a wedge at each end and runs on round the corner.
  joined({ ...rear, mat: 'Dark', depth: 0.035 }, [[[0, 0.742], [0.42, 0.742], [0.42, 0.79], [0, 0.792]], [[0.42, 0.742], [0.58, 0.643], [0.945, 0.65], [0.94, 0.775], [0.42, 0.79]]], 0, [0.42]);
  lamp(rear, 'Taillight', [[0, 0.756], [0.42, 0.754], [0.935, 0.744], [0.932, 0.768], [0.42, 0.778], [0, 0.78]], 0.02);
  lamp(rear, 'Taillight', near ? [[0.5, 0.727], [0.595, 0.66], [0.79, 0.664], [0.79, 0.722]] : [[0.5, 0.727], [0.595, 0.66], [0.935, 0.667], [0.935, 0.718]]);
  if (near) lamp(rear, 'Taillight', [[0.805, 0.664], [0.935, 0.667], [0.935, 0.718], [0.805, 0.721]]);
  if (near) m.sticker({ ...side, mat: 'Taillight', depth: 0.005, shape: [[-1.995, 0.692], [-1.99, 0.738], [-1.66, 0.725], [-1.7, 0.7]], zone: (p) => p[1] < 0.8 });

  // The edge of the boot lid, from the lights down to the shelf.
  if (near) for (const [a, c] of [[[0.5, 0.683], [0.43, 0.57]], [[0.43, 0.57], [0.36, 0.545]], [[0.36, 0.545], [0, 0.545]]] as [Pt, Pt][]) m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke(a, c, 0.009) });

  // The black below the tail stands higher round the pipes.
  if (near) joined({ ...rear, mat: 'Trim', wall: 'Dark', depth: 0.03 }, [[[0, 0.36], [0.44, 0.36], [0.44, 0.42], [0, 0.42]], [[0.44, 0.36], [0.86, 0.36], [0.86, 0.48], [0.5, 0.485], [0.44, 0.42]]], 0, [0.44]);
  else b.cut({ ...rear, mat: 'Trim', shape: [[0.44, 0.36], [0.86, 0.36], [0.86, 0.48], [0.5, 0.485]] });
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  b.vent([[0.19, 1.5], [0.48, 1.6], [0.62, 0.84], [0.3, 0.9]], 3);

  if (near) {
    // The grille's mesh: rows of short bright dashes, every other row half a step along.
    const inside = ([x, y]: Pt) => y > 0.4 && y < 0.512 && (x > 0.19 || (y > 0.43 && y < 0.488)) && x + Math.abs(y - 0.475) * 0.7 < 0.525;
    for (const [row, y] of [0.408, 0.432, 0.456, 0.48, 0.504].entries())
      for (let x = row % 2 ? 0.045 : 0.02; x < 0.54; x += 0.05) if (inside([x, y])) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.02, shape: [[x - 0.013, y - 0.004], [x + 0.013, y - 0.004], [x + 0.013, y + 0.004], [x - 0.013, y + 0.004]] });
    // Three small lamps in a column beside the light at the corner.
    for (const y of [0.42, 0.48, 0.54]) lamp(front, 'Headlight', [[0.848, y], [0.88, y], [0.882, y + 0.036], [0.85, y + 0.036]], 0.02);
    // A bar in the mouth, and a blade that stands in each duct.
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0, 0.19], [0.6, 0.19], [0.6, 0.206], [0, 0.206]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.035, shape: stroke([0.738, 0.305], [0.73, 0.445], 0.012) });
    // The scoop in front of the rear wheel.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.68], [-0.605, 0.6]], zone: (p) => p[1] < 0.8 });
    // The slot behind the rear wheel, where the air comes out.
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[-1.72, 0.36], [-1.79, 0.36], [-1.87, 0.53], [-1.75, 0.53]], zone: (p) => p[1] < 0.8 });
    // Four pipes, in pairs.
    for (const x of [0.585, 0.7]) pipe(b, x, 0.425, x > 0.65 ? -2.19 : -2.212);
    // Two fins on each corner of the nose.
    for (const y of [0.29, 0.42]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.56, rear: -0.44, low: 0.4, high: 0.712 }, mirror: 0.36, outlet: [[0.9, 0.4], [0.82, 0.4], [0.76, 0.6], [0.83, 0.6]] });
  }
  underside(m, detail, { z: -1.88, y: 0.855 });
  return assemble(m, detail);
}

/** One round pipe, open to the rear. */
function pipe({ m }: Shell, x: number, y: number, z: number) {
  const ring = (r: number, k: number, dz: number): P => [x + r * 1.15 * Math.cos((k * Math.PI) / 4), y + r * Math.sin((k * Math.PI) / 4), z + dz];
  for (let k = 0; k < 8; k++) {
    m.face('Steel', [ring(0.043, k, 0.1), ring(0.043, k + 1, 0.1), ring(0.043, k + 1, 0), ring(0.043, k, 0)], { from: [x, y, z + 0.05] });
    m.face('Steel', [ring(0.033, k, 0), ring(0.043, k, 0), ring(0.043, k + 1, 0), ring(0.033, k + 1, 0)], { dir: [0, 0, -1] });
    m.tri('Dark', [x, y, z + 0.015], ring(0.034, k, 0.015), ring(0.034, k + 1, 0.015), { dir: [0, 0, -1] });
  }
}
