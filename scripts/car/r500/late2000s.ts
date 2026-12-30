import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { blade, loft, sheet, upright } from '../single-seater/parts';
import { LATE_2000S, type Kit } from './eras';
import { across, diffuser, finish, lines, mirrorOn, mouth, scoop, screen, slab, tail, thin, wing } from './parts';

/**
 * The R500 car of the late 2000s, an invented car after Luke's pictures of the American single seaters of 2003 to 2011. A sharp nose like
 * a wedge that rises to a high cockpit, a tall air scoop with a round mouth behind the driver, and high slab-sided pods that end
 * upright at the front and are cut away below. Everything is folded where the car before was round.
 * The road and the oval car differ only in wings, flicks and wheels. Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.42, 0.215], [2.39, 0.25], [2.28, 0.29], [2, 0.35], [1.6, 0.43], [1.2, 0.515], [1, 0.578], [0.82, 0.655], [0.62, 0.69], [0.3, 0.7], [-0.3, 0.72]],
  bottom: [[2.42, 0.17], [2.34, 0.145], [1.9, 0.125], [1.4, 0.1], [0.9, 0.07], [-0.3, 0.06]],
  wide: [[2.42, 0.04], [2.36, 0.075], [2.2, 0.1], [1.8, 0.138], [1.4, 0.176], [1, 0.226], [0.6, 0.276], [0.3, 0.3], [-0.3, 0.31]],
  /** The flat top's half width: it ends in a hard fold. */
  flat: [[2.42, 0.026], [2.2, 0.06], [1.6, 0.085], [1, 0.11], [0.7, 0.15], [0.3, 0.2], [-0.3, 0.21]],
  /** How far the widest line lies below the top. */
  drop: [[2.42, 0.022], [2.2, 0.06], [1.4, 0.1], [0.8, 0.12], [0.3, 0.1], [-0.3, 0.09]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.14, 0.775], [-0.5, 0.79], [-0.9, 0.755], [-1.3, 0.675], [-1.7, 0.59], [-2.1, 0.51]],
  ridge: [[-0.14, 0.13], [-0.9, 0.105], [-1.4, 0.07], [-2.1, 0.035]],
  shoulder: [[-0.14, 0.31], [-0.8, 0.29], [-1.2, 0.21], [-1.6, 0.14], [-2.1, 0.08]],
  shoulderY: [[-0.14, 0.655], [-0.8, 0.6], [-1.2, 0.53], [-1.6, 0.47], [-2.1, 0.42]],
  foot: [[-0.14, 0.44], [-1.2, 0.38], [-1.6, 0.36], [-2.1, 0.36]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.62, 0.742], [0.2, 0.752], [-0.5, 0.75], [-0.82, 0.71], [-1, 0.59], [-1.2, 0.42], [-1.45, 0.29], [-1.65, 0.23]],
  top: [[0.62, 0.602], [0.3, 0.622], [0, 0.612], [-0.4, 0.58], [-0.8, 0.52], [-1.1, 0.46], [-1.65, 0.4]],
  foot: [[0.62, 0.66], [0, 0.71], [-0.5, 0.715], [-0.82, 0.675], [-1, 0.555], [-1.2, 0.39], [-1.65, 0.2]],
} satisfies Record<string, Line>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];
export const SEAT = { x: 0, y: 0.7, z: 0.04 };

function tubRow(z: number): P[] {
  const [top, low, wide, flat, drop] = [tub.top(z), tub.bottom(z), tub.wide(z), tub.flat(z), tub.drop(z)];
  const y = top - drop;
  return across(z, [[0, low], [wide * 0.6, low], [wide * 0.86, low + (y - low) * 0.12], [wide, y], [flat, top - drop * 0.06], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.shoulder * 1.05, c.foot], [c.shoulder, c.shoulderY], [c.ridge + (c.shoulder - c.ridge) * 0.4, c.shoulderY + (c.top - c.shoulderY) * 0.66], [c.ridge, c.top - 0.006], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, top, foot] = [pod.out(z), pod.top(z), pod.foot(z)];
  return across(z, [[Math.min(0.2, foot * 0.8), 0.06], [foot, 0.06], [(foot + out) / 2 + 0.01, 0.15], [out, 0.3], [out, top - 0.035], [out - 0.03, top], [out * 0.62, top - 0.012], [Math.min(0.2, out * 0.6), top + 0.02]]);
}
/** Where the pod's skin begins: upright at the sides, cut away below, and running forward beside the cockpit. */
const begins = ([x, y]: P): number => {
  const inside = Math.max(0, 0.71 - x);
  return y > 0.29 ? 0.53 + (y - 0.29) * 0.28 + inside * (y > 0.5 ? 0.5 : 0) : 0.12 + (y - 0.06) * 1.75;
};

function body(m: Mesh, near: boolean) {
  const rows = (near ? [2.42, 2.39, 2.28, 2.05, 1.8, 1.55, 1.3, 1.1, 0.95, 0.8, 0.62, 0.4, 0.15, -0.08, -0.3] : [2.42, 2.28, 1.7, 1.1, 0.8, 0.4, -0.3]).map((z) => thin(near, tubRow(z), [0, 2, 3, 4, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.6], [0.11, 0.57], [0.19, 0.42], [0.205, 0.2], [0.19, -0.12], [0.14, -0.21], [0, -0.21]] as Pt[], zone: (p: P) => p[1] > 0.6 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) screen(m, [[0, 0.69, 0.64], [0.12, 0.686, 0.6], [0.2, 0.68, 0.44], [0.215, 0.68, 0.28]], 0.045);

  const covers = (near ? [-0.2, -0.45, -0.7, -0.92, -1.12, -1.35, -1.6, -1.85, -2.1] : [-0.2, -0.8, -1.35, -2.1]).map((z) => thin(near, coverRow(z), [0, 1, 3, 4]));
  loft(m, 'Paint', covers);
  m.face('Dark', [[0, 0.4, -0.2], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.36, -2.1], ...covers[covers.length - 1]], { dir: [0, 0, -1] });
  // The headrest on either side of the driver, and the scoop.
  if (near) m.hexa('Paint', [[0.13, 0.66, -0.22], [0.27, 0.66, -0.22], [0.26, 0.66, 0.08], [0.2, 0.66, 0.08], [0.12, 0.79, -0.22], [0.2, 0.765, -0.22], [0.235, 0.715, 0.08], [0.205, 0.715, 0.08]]);
  scoop(m, near, near ? [[-0.36, 0.094, 0.76, 0.987], [-0.5, 0.1, 0.76, 0.99], [-0.68, 0.1, 0.74, 0.966], [-0.9, 0.092, 0.72, 0.915], [-1.12, 0.08, 0.68, 0.845], [-1.34, 0.066, 0.63, 0.762], [-1.6, 0.045, 0.56, 0.66]] : [[-0.36, 0.094, 0.76, 0.987], [-0.7, 0.1, 0.74, 0.963], [-1.6, 0.05, 0.56, 0.66]], -0.3);
  if (near) m.hexa('Trim', [[0.17, 0.6, -0.98], [0.23, 0.58, -0.98], [0.23, 0.57, -1.08], [0.17, 0.59, -1.08], [0.175, 0.675, -0.985], [0.225, 0.675, -0.985], [0.225, 0.675, -1.07], [0.175, 0.675, -1.07]]);

  const pods = (near ? [0.62, 0.42, 0.2, -0.05, -0.35, -0.65, -0.84, -0.98, -1.12, -1.28, -1.45, -1.65] : [0.62, 0.2, -0.4, -0.84, -1.15, -1.65]).map((z, i) => podRow(z).map((p): P => [p[0], p[1], i ? Math.min(z, begins(p) - 0.03 * i) : begins(p)]));
  const kept = pods.map((r) => thin(near, r, [0, 1, 3, 4, 5, 7]));
  loft(m, 'Paint', kept);
  mouth(m, near, kept[0], 0.08, 0.4);
  m.face('Dark', [[0, 0.06, -1.65], ...podRow(-1.65), [0, 0.42, -1.65]], { dir: [0, 0, -1] });
  tail(m, -1.62, -2.3, 0.42);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.3], [0.45, 0.3], [0.72, 0.1], [0.77, -0.05], [0.77, -1.2], [0.68, -1.4], [0, -1.4]], 0.035, 0.022);
  diffuser(m, near, 0.57, -1.4, -2.14, 0.26, [0.16, 0.36, 0.57]);
}

function road(m: Mesh, near: boolean) {
  // In front: one straight deep plane right across, two flaps over it on each side with a gap between, and end plates like wedges.
  wing(m, near, {
    planes: [
      { spans: [[0, [2.34, 0.118], [2.16, 0.128], [1.94, 0.152]], [0.72, [2.2, 0.118], [2.03, 0.128], [1.82, 0.152]]], thick: 0.024 },
      { spans: [[0.27, [1.875, 0.172], [1.78, 0.205], [1.7, 0.255]], [0.72, [1.8, 0.172], [1.7, 0.21], [1.62, 0.265]]], thick: 0.013, top: 'Paint' },
      { spans: [[0.4, [1.7, 0.275], [1.62, 0.32], [1.57, 0.38]], [0.72, [1.655, 0.28], [1.57, 0.335], [1.52, 0.4]]], thick: 0.011, top: 'Paint' },
    ],
    plates: [
      { x: 0.727, shape: [[2.23, 0.045], [2.22, 0.15], [1.7, 0.42], [1.45, 0.42], [1.45, 0.045]], thick: 0.014 },
      { x: 0.4, shape: [[1.86, 0.17], [1.72, 0.39], [1.53, 0.41], [1.6, 0.2]], thick: 0.011, mat: 'Trim' },
    ],
  });
  sheet(m, near, 'Paint2', [[[0.73, 0.045, 2.1], [0.73, 0.045, 1.45]], [[0.83, 0.05, 1.85], [0.84, 0.05, 1.47]]], [0, 0.01, 0]);
  // Behind: a tall steep plane over a deep one, between large plates, on two struts.
  wing(m, near, {
    planes: [
      { spans: [[0, [-1.99, 0.712], [-2.13, 0.69], [-2.32, 0.725]], [0.55, [-1.99, 0.712], [-2.13, 0.69], [-2.32, 0.725]]], thick: 0.026 },
      { spans: [[0, [-2.29, 0.755], [-2.41, 0.83], [-2.5, 0.955]], [0.55, [-2.29, 0.755], [-2.41, 0.83], [-2.5, 0.955]]], thick: 0.014 },
    ],
    plates: [
      { x: 0.557, shape: [[-1.93, 0.67], [-1.95, 0.965], [-2.56, 0.985], [-2.56, 0.55], [-2.04, 0.56]], thick: 0.016 },
      { x: 0.115, shape: [[-1.9, 0.43], [-2.08, 0.41], [-2.24, 0.7], [-2.1, 0.7]], thick: 0.018, mat: 'Trim' },
    ],
  });
  // Ahead of the rear wheels: a ramp from the pod up to a flick, and a tall panel like a triangle that stands outside it.
  blade(m, near, [[0.3, [-1.06, 0.47], [-1.24, 0.5], [-1.38, 0.58], [-1.48, 0.69]], [0.74, [-1.0, 0.44], [-1.2, 0.49], [-1.36, 0.575], [-1.48, 0.69]]], 0.013, 'Paint', 'Paint');
  upright(m, near ? 'near' : 'far', 'Paint', 0.747, [[-0.96, 0.4], [-1.02, 0.5], [-1.34, 0.7], [-1.5, 0.73], [-1.5, 0.06], [-1.42, 0.06], [-1.32, 0.36]], 0.015);
}

function oval(m: Mesh, near: boolean) {
  wing(m, near, {
    planes: [{ spans: [[0.05, [2.06, 0.166], [1.95, 0.18], [1.79, 0.186]], [0.69, [2.02, 0.166], [1.91, 0.18], [1.75, 0.186]]], thick: 0.018 }],
    plates: [{ x: 0.697, shape: [[2.07, 0.1], [2.06, 0.2], [1.7, 0.27], [1.7, 0.1]], thick: 0.013 }],
  });
  wing(m, near, {
    planes: [{ spans: [[0, [-2.21, 0.68], [-2.33, 0.682], [-2.5, 0.712]], [0.55, [-2.21, 0.68], [-2.33, 0.682], [-2.5, 0.712]]], thick: 0.022 }],
    plates: [
      { x: 0.557, shape: [[-2.15, 0.6], [-2.17, 0.77], [-2.56, 0.79], [-2.56, 0.56], [-2.22, 0.56]], thick: 0.014 },
      { x: 0.1, shape: [[-1.92, 0.44], [-2.1, 0.41], [-2.4, 0.67], [-2.26, 0.67]], thick: 0.016, mat: 'Trim' },
    ],
  });
}

const late2000s = (kit: Kit) => (detail: Detail): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  (kit === 'road' ? road : oval)(m, near);
  mirrorOn(m, near, [0.5, 0.61, 0.5], [0.54, 0.735, 0.4], [0.09, 0.038]);
  return finish(m, detail, kit, LATE_2000S, SEAT);
};
export const late2000sRoad = late2000s('road');
export const late2000sOval = late2000s('oval');
