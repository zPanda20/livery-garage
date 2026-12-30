import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { blade, loft, rod, sheet, upright } from '../single-seater/parts';
import { EARLY_2010S, type Kit } from './eras';
import { across, arch, diffuser, finish, lines, mirrorOn, mouth, screen, slab, tail, thin, wing } from './parts';

/**
 * The R500 car of the early 2010s, an invented car after Luke's pictures of the American single seaters of 2012 to 2014. The bodywork
 * reaches out in front of the rear wheels and stands again behind them, over a floor nearly as wide as the car. A broad low nose, a
 * collar round the driver and an intake like an arch.
 * The road and the oval car differ only in wings, flicks and wheels. Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.47, 0.268], [2.44, 0.298], [2.35, 0.322], [2.13, 0.36], [1.73, 0.432], [1.4, 0.51], [1.15, 0.58], [0.9, 0.638], [0.68, 0.668], [0.4, 0.7], [0.1, 0.735], [-0.3, 0.745]],
  bottom: [[2.47, 0.215], [2.42, 0.19], [2.2, 0.165], [1.7, 0.12], [1, 0.07], [-0.3, 0.06]],
  wide: [[2.47, 0.1], [2.43, 0.134], [2.3, 0.155], [1.9, 0.18], [1.5, 0.208], [1.15, 0.235], [0.8, 0.265], [0.4, 0.292], [-0.3, 0.31]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.2, 0.78], [-0.6, 0.755], [-1, 0.69], [-1.4, 0.61], [-1.75, 0.55], [-2.08, 0.5]],
  ridge: [[-0.2, 0.13], [-0.9, 0.1], [-1.4, 0.06], [-2.08, 0.03]],
  shoulder: [[-0.2, 0.312], [-0.7, 0.295], [-1.1, 0.225], [-1.5, 0.15], [-2.08, 0.08]],
  shoulderY: [[-0.2, 0.67], [-0.7, 0.6], [-1.1, 0.52], [-1.5, 0.46], [-2.08, 0.415]],
  foot: [[-0.2, 0.42], [-1.2, 0.36], [-2.08, 0.36]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.7, 0.7], [0.3, 0.735], [-0.3, 0.75], [-0.75, 0.71], [-1, 0.57], [-1.25, 0.39], [-1.6, 0.25]],
  top: [[0.7, 0.4], [0.5, 0.462], [0.2, 0.492], [-0.4, 0.47], [-1, 0.44], [-1.6, 0.4]],
} satisfies Record<string, Line>;
/** What reaches out ahead of the rear wheel. */
const REACH = {
  out: [[-0.2, 0.751], [-0.5, 0.786], [-0.8, 0.84], [-1.05, 0.893], [-1.3, 0.94], [-1.465, 0.955]],
  top: [[-0.2, 0.474], [-0.45, 0.502], [-0.8, 0.582], [-1.05, 0.65], [-1.3, 0.72], [-1.465, 0.748]],
} satisfies Record<string, Line>;
const [tub, cover, pod, reach] = [lines(TUB), lines(COVER), lines(POD), lines(REACH)];
export const SEAT = { x: 0, y: 0.735, z: 0.03 };

function tubRow(z: number): P[] {
  const [top, low, wide] = [tub.top(z), tub.bottom(z), tub.wide(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * 0.66, low], [wide * 0.93, low + h * 0.16], [wide, low + h * 0.6], [wide * 0.9, top - h * 0.16], [wide * 0.56, top - h * 0.03], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.shoulder * 1.06, c.foot], [c.shoulder, c.shoulderY], [c.ridge + (c.shoulder - c.ridge) * 0.45, c.shoulderY + (c.top - c.shoulderY) * 0.72], [c.ridge, c.top - 0.01], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, top] = [pod.out(z), pod.top(z)];
  const foot = 0.06 + Math.max(0, -1.3 - z) * 0.45;
  return across(z, [[Math.min(0.2, out * 0.7), foot], [out - 0.05, foot], [out, foot + 0.1], [out, top - 0.1], [out - 0.03, top - 0.03], [out - 0.1, top], [Math.min(0.2, out * 0.6), top + 0.04]]);
}
function reachRow(z: number): P[] {
  const [out, top] = [reach.out(z), reach.top(z)];
  return across(z, [[out - 0.012, 0.06], [out, top - 0.2], [out - 0.035, top - 0.075], [out - 0.13, top], [0.6, top], [0.57, top - 0.03], [0.57, 0.06]]);
}

function body(m: Mesh, near: boolean) {
  const rows = (near ? [2.47, 2.44, 2.32, 2.05, 1.75, 1.45, 1.2, 0.95, 0.72, 0.5, 0.25, 0, -0.3] : [2.47, 2.35, 1.75, 1.2, 0.7, 0.1, -0.3]).map((z) => thin(near, tubRow(z), [0, 2, 3, 5, 6]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.58], [0.11, 0.55], [0.2, 0.4], [0.222, 0.18], [0.205, -0.14], [0.15, -0.23], [0, -0.23]] as Pt[], zone: (p: P) => p[1] > 0.55 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) screen(m, [[0, 0.676, 0.63], [0.12, 0.672, 0.58], [0.21, 0.67, 0.42], [0.232, 0.69, 0.25]], 0.05);

  const covers = (near ? [-0.24, -0.45, -0.7, -0.95, -1.2, -1.5, -1.78, -2.08] : [-0.24, -0.8, -1.4, -2.08]).map((z) => thin(near, coverRow(z), [0, 1, 3, 4]));
  loft(m, 'Paint', covers);
  m.face('Dark', [[0, 0.4, -0.24], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.36, -2.08], ...covers[covers.length - 1]], { dir: [0, 0, -1] });
  arch(m, near, near ? [[-0.27, 0.15, 0.735, 1.045], [-0.36, 0.15, 0.735, 1.055], [-0.55, 0.138, 0.72, 1.015], [-0.85, 0.115, 0.69, 0.925], [-1.15, 0.09, 0.62, 0.825], [-1.5, 0.055, 0.55, 0.705], [-1.7, 0.03, 0.5, 0.61]] : [[-0.27, 0.15, 0.735, 1.045], [-0.36, 0.15, 0.735, 1.055], [-0.9, 0.11, 0.68, 0.908], [-1.7, 0.03, 0.5, 0.61]]);

  // The sidepods, long and low, and what reaches out from them ahead of the rear wheels.
  const pods = (near ? [0.7, 0.45, 0.15, -0.2, -0.55, -0.85, -1.05, -1.25, -1.45, -1.6] : [0.7, 0.1, -0.6, -1.1, -1.6]).map(podRow);
  pods[0] = pods[0].map((p): P => [p[0], p[1], 0.5 + (p[1] - 0.06) * 0.42 + Math.max(0, 0.66 - p[0]) * (p[1] > 0.36 ? 0.35 : 0)]);
  const kept = pods.map((r) => thin(near, r, [0, 1, 3, 5, 6]));
  loft(m, 'Paint', kept);
  mouth(m, near, kept[0], 0.09, 0.4);
  m.face('Dark', [[0, 0.06, -1.6], ...podRow(-1.6), [0, 0.4, -1.6]], { dir: [0, 0, -1] });
  const arms = (near ? [-0.2, -0.5, -0.8, -1.05, -1.28, -1.465] : [-0.2, -0.8, -1.465]).map((z) => thin(near, reachRow(z), [0, 1, 3, 4, 6]));
  loft(m, 'Paint', arms);
  m.face('Paint', arms[0], { dir: [0, 0, 1] });
  m.face('Trim', arms[arms.length - 1], { dir: [0, 0, -1] });

  // The guard behind each rear wheel: from above the tyre down to the diffuser, with a fin on its inner end.
  const back: Pt[] = near ? [[-1.86, 0.735], [-2.08, 0.768], [-2.27, 0.755], [-2.4, 0.665], [-2.45, 0.5], [-2.43, 0.3], [-2.37, 0.15]] : [[-1.86, 0.735], [-2.27, 0.755], [-2.45, 0.5], [-2.37, 0.15]];
  sheet(m, near, 'Paint', back.map(([z, y]): P[] => [[0.61, y, z], [0.965, y - 0.012, z]]), [0, -0.012, 0.022]);
  const inward: Pt[] = near ? [[-1.86, 0.728], [-2.05, 0.715], [-2.2, 0.675], [-2.31, 0.59], [-2.35, 0.47], [-2.34, 0.31], [-2.3, 0.17]] : [[-1.86, 0.728], [-2.2, 0.675], [-2.35, 0.47], [-2.3, 0.17]];
  for (const x of near ? [0.605, 0.955] : [0.955]) sheet(m, near, 'Paint', back.map(([z, y], i): P[] => [[x, y, z], [x, inward[i][1], inward[i][0]]]), [0.012, 0, 0]);
  upright(m, near ? 'near' : 'far', 'Paint', 0.612, [[-1.96, 0.74], [-2.12, 0.86], [-2.42, 0.925], [-2.38, 0.76], [-2.28, 0.71]], 0.014);
  if (near) for (const y of [0.27, 0.5]) rod(m, 'Trim', [0.05, y === 0.5 ? 0.42 : 0.27, -2.16], [0.61, y, -2.38], 0.03, 0.016);
  tail(m, -1.58, -2.3, 0.41);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.55], [0.5, 0.55], [0.72, 0.42], [0.95, 0.3], [0.962, -1.465], [0.6, -1.465], [0, -1.465]], 0.035, 0.024);
  diffuser(m, near, 0.58, -1.465, -2.2, 0.27, [0.16, 0.37, 0.58]);
  // The ramp along the floor's edge.
  upright(m, near ? 'near' : 'far', 'Paint', 0.945, [[0.32, 0.055], [0.3, 0.09], [-0.28, 0.36], [-0.46, 0.38], [-0.5, 0.055]], 0.016);
  if (near) m.face('Trim', [[0.937, 0.36, -0.28], [0.937, 0.38, -0.46], [0.77, 0.3, -0.46], [0.76, 0.28, -0.28]], { dir: [0, 1, 0] });
}

/** The front wing's lower plane hangs from the nose and swings down to the outside. */
const gull = (z: number, chord: number, half: number, y = 0): [number, Pt, Pt, Pt][] => ([[0, 0.196], [0.14, 0.19], [0.24, 0.155], [0.34, 0.122], [half, 0.112]] as Pt[]).map(([x, h]) => [x, [z - x * 0.12, h + y], [z - chord * 0.42 - x * 0.12, h + y + 0.012], [z - chord - x * 0.12, h + y + 0.03]]);

function road(m: Mesh, near: boolean) {
  // In front: the lower plane, a box of two flaps on each side of the nose, end plates that curl out at the foot, and a fin ahead of the tyre.
  wing(m, near, {
    planes: [
      { spans: gull(2.4, 0.42, 0.75), thick: 0.024 },
      { spans: [[0.36, [1.97, 0.175], [1.87, 0.205], [1.79, 0.25]], [0.75, [1.9, 0.17], [1.8, 0.205], [1.72, 0.255]]], thick: 0.013, top: 'Paint' },
      { spans: [[0.36, [1.79, 0.275], [1.71, 0.31], [1.65, 0.36]], [0.75, [1.72, 0.28], [1.64, 0.32], [1.58, 0.375]]], thick: 0.012, top: 'Paint' },
    ],
    plates: [
      { x: 0.757, shape: [[2.31, 0.05], [2.3, 0.15], [2.12, 0.31], [1.95, 0.39], [1.56, 0.4], [1.54, 0.05]], thick: 0.014 },
      { x: 0.36, shape: [[2.12, 0.12], [2.04, 0.25], [1.9, 0.34], [1.64, 0.375], [1.7, 0.24], [1.8, 0.14]], thick: 0.012 },
    ],
  });
  sheet(m, near, 'Paint2', [[[0.76, 0.05, 2.28], [0.76, 0.05, 1.56]], [[0.89, 0.058, 2.02], [0.91, 0.058, 1.6]], ...(near ? [[[0.915, 0.1, 1.98], [0.935, 0.1, 1.6]] as P[]] : [])], [0, 0.01, 0]);
  // Behind: a deep plane and a tall steep flap between large plates, on two struts.
  wing(m, near, {
    planes: [
      { spans: [[0, [-2.0, 0.702], [-2.15, 0.678], [-2.35, 0.712]], [0.545, [-2.0, 0.702], [-2.15, 0.678], [-2.35, 0.712]]], thick: 0.026 },
      { spans: [[0, [-2.32, 0.745], [-2.43, 0.83], [-2.51, 0.962]], [0.545, [-2.32, 0.745], [-2.43, 0.83], [-2.51, 0.962]]], thick: 0.014 },
    ],
    plates: [
      { x: 0.553, shape: [[-1.97, 0.64], [-1.95, 0.9], [-2.05, 0.985], [-2.57, 0.995], [-2.57, 0.7], [-2.48, 0.58], [-2.06, 0.57]], thick: 0.016 },
      { x: 0.12, shape: [[-1.86, 0.43], [-2.06, 0.4], [-2.26, 0.69], [-2.12, 0.69]], thick: 0.018, mat: 'Trim' },
    ],
  });
  // Ahead of the rear wheels: a flick on top of the bodywork, with a fin at each end.
  blade(m, near, [[0.6, [-1.12, 0.72], [-1.26, 0.77], [-1.39, 0.83], [-1.48, 0.9]], [0.91, [-1.14, 0.705], [-1.28, 0.76], [-1.4, 0.825], [-1.49, 0.895]]], 0.013, 'Paint2', 'Paint2');
  for (const x of [0.6, 0.915]) upright(m, near ? 'near' : 'far', 'Paint2', x, [[-0.98, 0.6], [-1.14, 0.77], [-1.36, 0.915], [-1.51, 0.935], [-1.465, 0.66]], 0.014);
}

function oval(m: Mesh, near: boolean) {
  // One narrow blade that swings down from the nose, with a small fin at its end.
  wing(m, near, {
    planes: [{ spans: gull(2.36, 0.2, 0.75, 0.01), thick: 0.018 }],
    plates: [{ x: 0.757, shape: [[2.3, 0.06], [2.28, 0.14], [2.05, 0.255], [2.03, 0.06]], thick: 0.012 }],
  });
  // One thin plane behind, no higher than the guards.
  wing(m, near, {
    planes: [{ spans: [[0, [-2.24, 0.742], [-2.34, 0.744], [-2.48, 0.768]], [0.5, [-2.24, 0.742], [-2.34, 0.744], [-2.48, 0.768]]], thick: 0.02 }],
    plates: [
      { x: 0.506, shape: [[-2.2, 0.69], [-2.21, 0.79], [-2.5, 0.815], [-2.5, 0.69]], thick: 0.013 },
      { x: 0.1, shape: [[-1.92, 0.44], [-2.08, 0.4], [-2.42, 0.735], [-2.3, 0.735]], thick: 0.016, mat: 'Trim' },
    ],
  });
}

const early2010s = (kit: Kit) => (detail: Detail): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  (kit === 'road' ? road : oval)(m, near);
  mirrorOn(m, near, [0.29, 0.58, 0.52], [0.47, 0.725, 0.44], [0.105, 0.034]);
  return finish(m, detail, kit, EARLY_2010S, SEAT);
};
export const early2010sRoad = early2010s('road');
export const early2010sOval = early2010s('oval');
