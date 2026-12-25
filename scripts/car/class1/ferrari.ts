import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** One wide oval pipe in the middle of the tail. */
function bigPipe({ m }: Shell) {
  const outline: Pt[] = [[0, 0.365], [0.1, 0.365], [0.145, 0.395], [0.145, 0.45], [0.1, 0.48], [0, 0.48]];
  const ring = ([x, y]: Pt, size: number, z: number): P => [x * size, 0.4225 + (y - 0.4225) * size, z];
  for (let k = 1; k < outline.length; k++) {
    const [p, q] = [outline[k - 1], outline[k]];
    m.face('Steel', [ring(p, 1, -2.1), ring(q, 1, -2.1), ring(q, 1, -2.21), ring(p, 1, -2.21)], { from: [0, 0.4225, -2.15] });
    m.face('Steel', [ring(p, 0.8, -2.21), ring(p, 1, -2.21), ring(q, 1, -2.21), ring(q, 0.8, -2.21)], { dir: [0, 0, -1] });
  }
  m.face('Dark', outline.map((p) => ring(p, 0.81, -2.19)), { dir: [0, 0, -1] });
}

/** The F80's one big opening in the bonnet: a dark slot right across behind the visor, and a painted floor that climbs out of it to the windscreen. */
function hoodVent(b: Shell) {
  const { m, near } = b;
  const [z0, z1, z2] = [1.92, 1.6, 1.16];
  const [w0, w2] = [0.51, 0.45];
  const width = (z: number) => w0 + ((w2 - w0) * (z0 - z)) / (z0 - z2);
  const zone = (p: P) => p[2] > 1.0 && p[1] > 0.55 && p[1] < 0.8;
  if (!near) return m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0, z0], [w0, z0], [width(z1), z1], [0, z1]], zone });
  const before = new Set(m.tris);
  // The slot itself, dark all round, then the part with the floor in it, between walls of paint.
  m.inlay({ axis: 1, mat: 'Dark', wall: 'Paint', depth: 0.14, shape: [[0, z1], [width(z1), z1], [w2, z2], [0, z2]], zone });
  m.inlay({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.14, shape: [[0, z0], [w0, z0], [width(z1), z1], [0, z1]], zone });
  // No walls across the hole where the two parts meet.
  m.tris = m.tris.filter((t) => before.has(t) || (t.mat !== 'Paint' && t.mat !== 'Dark') || !t.p.every((p) => Math.abs(p[2] - z1) < 1e-6));
  const low = 0.6;
  const row = (z: number): P[] => {
    const t = (z1 - z) / (z1 - z2);
    return [0, 0.5, 1].map((k): P => [k * width(z), low + (b.bonnet(k * width(z2), z2) - low) * t, z]);
  };
  const [front, back] = [row(z1), row(z2)];
  for (let k = 1; k < 3; k++) {
    m.face('Paint', [front[k - 1], front[k], back[k], back[k - 1]], { dir: [0, 1, 0] });
    m.face('Dark', [front[k - 1], front[k], [front[k][0], low - 0.1, z1], [front[k - 1][0], low - 0.1, z1]], { dir: [0, 0, 1] });
  }
}

/** The F80 in Class 1 dress: a black visor across the whole nose, a small dark cabin far forward between high wings, a spine down the engine cover. */
const SPEC: ShellSpec = {
  corner: 0.72,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.83], [1.3, 0.82], [1.04, 0.8], [0.6, 0.8], [-0.4, 0.81], [-0.95, 0.84], [-1.5, 0.85], [-1.93, 0.85]],
    crestY: [[1.93, 0.765], [1.76, 0.836], [1.62, 0.862], [1.3, 0.862], [1.04, 0.806], [0.6, 0.752], [0.1, 0.742], [-0.4, 0.79], [-0.74, 0.872], [-0.95, 0.91], [-1.2, 0.922], [-1.5, 0.912], [-1.93, 0.884]],
    innerX: [[1.93, 0.52], [1.62, 0.55], [1.3, 0.6], [1.04, 0.67], [0.82, 0.74], [0.4, 0.765], [-0.3, 0.745], [-0.74, 0.64], [-1.2, 0.54], [-1.93, 0.46]],
    innerY: [[1.93, 0.61], [1.62, 0.68], [1.3, 0.728], [1.04, 0.742], [0.8, 0.742], [0.2, 0.75], [-0.4, 0.782], [-0.74, 0.8], [-1.2, 0.822], [-1.6, 0.846], [-1.93, 0.874]],
    middleY: [[1.93, 0.625], [1.62, 0.7], [1.3, 0.752], [1.04, 0.768], [0.8, 0.772], [-1.0, 0.83], [-1.6, 0.856], [-1.93, 0.884]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.89]], y: [[1.02, 0.728], [0.2, 0.716], [-0.58, 0.756]], hem: 0.842 },
  // An upright bumper that comes to a point from above, and the visor that leans back over it.
  nose: [
    [[0, 0.075, 2.42], [0, 0.17, 2.455], [0, 0.33, 2.485], [0, 0.468, 2.494], [0, 0.578, 2.21]],
    [[0.3, 0.075, 2.395], [0.3, 0.17, 2.425], [0.3, 0.33, 2.455], [0.3, 0.468, 2.458], [0.3, 0.582, 2.17]],
    [[0.6, 0.075, 2.32], [0.6, 0.17, 2.345], [0.6, 0.33, 2.365], [0.6, 0.474, 2.36], [0.57, 0.602, 2.08]],
    [[0.86, 0.075, 2.18], [0.86, 0.19, 2.2], [0.86, 0.36, 2.21], [0.86, 0.492, 2.195], [0.8, 0.664, 2.0]],
    [[0.955, 0.075, 2.06], [0.955, 0.22, 2.065], [0.955, 0.42, 2.06], [0.95, 0.53, 2.045], [0.87, 0.7, 1.96]],
  ],
  // The upper edge flies out over the lamps, right across the car.
  tail: [
    [[0, 0.36, -2.12], [0, 0.52, -2.18], [0, 0.67, -2.165], [0, 0.812, -2.045], [0, 0.905, -2.218]],
    [[0.34, 0.36, -2.115], [0.34, 0.52, -2.175], [0.34, 0.67, -2.158], [0.34, 0.812, -2.035], [0.34, 0.905, -2.212]],
    [[0.62, 0.36, -2.1], [0.62, 0.52, -2.155], [0.62, 0.67, -2.135], [0.62, 0.81, -2.02], [0.62, 0.9, -2.185]],
    [[0.86, 0.14, -2.05], [0.86, 0.5, -2.095], [0.86, 0.67, -2.075], [0.85, 0.802, -1.985], [0.82, 0.888, -2.11]],
    [[0.95, 0.13, -1.99], [0.95, 0.48, -2.0], [0.95, 0.67, -1.995], [0.94, 0.785, -1.955], [0.88, 0.872, -2.0]],
  ],
  roof: [
    [0.28, 0.545, 1.07, 1.1],
    [-0.02, 0.56, 1.112, 1.147],
    [-0.38, 0.53, 1.09, 1.134],
    [-0.8, 0.44, 1.02, 1.07],
    [-1.3, 0.35, 0.93, 0.99],
    [-1.84, 0.27, 0.876, 0.905],
  ],
  screen: { foot: [[0, 0.773, 1.12], [0.38, 0.766, 1.05], [0.71, 0.744, 0.82]], pillar: 0.64 },
  hidden: [0.8, -0.9],
};

export function ferrari(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.775;
  const low = (p: P) => p[1] < 0.8;
  // The cabin is a dark bubble: roof and pillars take the second colour, up to the engine cover.
  const bubble = (p: P) => inCabin(p) && p[2] > -0.5 && p[2] < 0.98 && p[1] > 0.77;
  for (const t of m.tris) if (t.mat === 'Paint' && bubble([0, 1, 2].map((k) => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3) as P)) t.mat = 'Paint2';
  b.windscreen();
  b.glass({ ...side, shape: [[0.68, 0.778], [0.25, 1.046], [-0.04, 1.088], [-0.2, 1.082], [-0.34, 0.8]], zone: inCabin });

  // The visor: black across the whole nose, with a lamp at each end and a thin line of light under it.
  joined(b, { ...front, mat: 'Dark', depth: 0.022 }, [
    [[0, 0.484], [0.56, 0.484], [0.545, 0.582], [0, 0.568]],
    [[0.56, 0.484], [0.905, 0.518], [0.915, 0.63], [0.8, 0.648], [0.545, 0.582]],
  ], 0, [99]);
  inside(b, front, 'Headlight', [[[0.54, 0.488], [0.9, 0.522], [0.9, 0.542], [0.55, 0.505]]], 0.02);

  // The mouth in the middle, two slots over it, and a tall mesh on each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.47, 0.09], [0.4, 0.27], [0, 0.27]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.27, 0.31], [0.44, 0.31], [0.46, 0.352], [0.24, 0.352]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.55, 0.12], [0.85, 0.12], [0.88, 0.345], [0.62, 0.3], [0.525, 0.18]] });

  // Behind: lamps in black boxes at the ends, under the edge.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.42, 0.7], [0.94, 0.69], [0.93, 0.782], [0.47, 0.8]] });
  const red = (shapes: Pt[][]) => inside(b, rear, 'Taillight', shapes, 0.018);
  red([[[0.5, 0.752], [0.69, 0.75], [0.69, 0.774], [0.505, 0.776]], [[0.705, 0.75], [0.93, 0.745], [0.93, 0.768], [0.705, 0.774]], [[0.47, 0.71], [0.93, 0.702], [0.93, 0.714], [0.475, 0.722]]]);
  // The lower half is black, with one big pipe in the middle.
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.9, 0.36], [0.925, 0.5], [0, 0.5]] });
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  hoodVent(b);
  // The hollow in the sill.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.42, 0.37], [0.12, 0.5], [-0.1, 0.5], [-0.66, 0.37]], zone: low });

  if (near) {
    // The engine cover: three slots on each side of the spine, one for each cylinder.
    for (const z of [-0.78, -0.98, -1.18]) m.inlay({ axis: 1, mat: 'Dark', depth: 0.025, shape: [[0.12, z], [0.29 + (z + 0.8) * 0.1, z - 0.02], [0.29 + (z + 0.8) * 0.1, z - 0.09], [0.12, z - 0.07]], zone: (p) => p[1] > 0.9 && p[0] < 0.5 });
    bigPipe(b);
    // The brake light in the middle of the edge.
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.004, shape: [[0, 0.868], [0.16, 0.868], [0.16, 0.884], [0, 0.884]] });
    // The lens of each lamp, with its two steel cups behind.
    inside(b, front, 'Glass', [[[0.57, 0.514], [0.885, 0.55], [0.895, 0.622], [0.8, 0.632], [0.6, 0.58]]], 0.012);
    for (const x of [0.68, 0.79]) m.sticker({ ...front, on: ['Glass'], mat: 'Steel', depth: 0.006, zone: (p) => p[2] > 1.9 && p[1] < 0.66, shape: [[x, 0.552 + (x - 0.64) * 0.12], [x + 0.085, 0.56 + (x - 0.64) * 0.12], [x + 0.08, 0.59 + (x - 0.64) * 0.14], [x + 0.01, 0.582 + (x - 0.64) * 0.14]] });
    // The upright slot at the front of the arch, and the intake on the shoulder behind the window.
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[1.985, 0.33], [1.925, 0.33], [1.915, 0.56], [1.96, 0.56]], zone: (p) => p[2] > 1.8 && p[0] > 0.93 });
    m.inlay({ axis: 1, mat: 'Dark', depth: 0.035, shape: [[0.79, -0.42], [0.72, -0.72], [0.83, -0.72], [0.825, -0.56]], zone: (p) => p[1] > 0.74 && p[1] < 0.93 });
    for (const [k, y] of [0.16, 0.2, 0.24, 0.28].entries()) inside(b, front, 'Trim', [stroke([0.55 + k * 0.012, y], [0.855, y + 0.006 * k], 0.01)], 0.025);
    // A post on each side of the mouth, and a blade slot at the front of the arch.
    inside(b, front, 'Paint', [[[0.2, 0.092], [0.225, 0.092], [0.215, 0.268], [0.19, 0.268]]], 0.06);
    fittings(b, { door: { front: 0.76, rear: -0.18, low: 0.4, high: 0.7 }, mirror: 0.55 });
  }
  underside(m, detail, { z: -1.8, y: 0.87 });
  return assemble(m, detail);
}
