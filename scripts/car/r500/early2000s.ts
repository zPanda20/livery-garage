import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { blade, loft, sheet, upright } from '../single-seater/parts';
import { EARLY_2000S, type Kit } from './eras';
import { across, diffuser, finish, hoop, lines, mirrorOn, mouth, screen, slab, tail, thin, wing } from './parts';

/**
 * The R500 car of the early 2000s, an invented car after Luke's pictures of the American single seaters of 1998 to 2002. A long pointed
 * nose close to the ground, an open roll hoop, broad flat sidepods whose tops run forward beside the driver's legs, and a low engine
 * cover. The road and the oval car are the same but for their wings, the flicks ahead of the rear wheels, and the wheels.
 * Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.34, 0.2], [2.31, 0.232], [2.22, 0.272], [2.05, 0.34], [1.8, 0.428], [1.5, 0.516], [1.2, 0.578], [0.9, 0.62], [0.6, 0.643], [0.4, 0.652], [0.1, 0.668], [-0.34, 0.7]],
  bottom: [[2.34, 0.17], [2.28, 0.145], [2.1, 0.125], [1.6, 0.1], [1, 0.07], [-0.34, 0.06]],
  wide: [[2.34, 0.045], [2.29, 0.077], [2.15, 0.112], [1.9, 0.142], [1.55, 0.168], [1.2, 0.192], [0.8, 0.228], [0.4, 0.274], [-0.34, 0.3]],
  /** How far the widest line lies below the top, as a part of the height. */
  drop: [[2.34, 0.5], [1.9, 0.42], [1.2, 0.3], [0.6, 0.2], [-0.34, 0.16]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.34, 0.77], [-0.5, 0.765], [-0.75, 0.72], [-1, 0.668], [-1.4, 0.6], [-1.75, 0.545], [-2.08, 0.5]],
  ridge: [[-0.34, 0.1], [-0.7, 0.08], [-1.2, 0.06], [-2.08, 0.03]],
  shoulder: [[-0.34, 0.3], [-0.8, 0.27], [-1.2, 0.205], [-1.6, 0.14], [-2.08, 0.075]],
  shoulderY: [[-0.34, 0.645], [-0.8, 0.585], [-1.2, 0.52], [-1.6, 0.465], [-2.08, 0.415]],
  foot: [[-0.34, 0.44], [-1.2, 0.38], [-1.6, 0.36], [-2.08, 0.36]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.52, 0.735], [0.2, 0.752], [-0.4, 0.75], [-0.75, 0.71], [-1, 0.625], [-1.2, 0.51], [-1.42, 0.36], [-1.62, 0.24]],
  top: [[0.52, 0.492], [0, 0.498], [-0.5, 0.48], [-0.9, 0.45], [-1.2, 0.42], [-1.62, 0.385]],
  /** The foot of the flank, tucked in a little. */
  foot: [[0.52, 0.69], [0, 0.715], [-0.5, 0.71], [-1, 0.585], [-1.2, 0.475], [-1.62, 0.21]],
} satisfies Record<string, Line>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];
export const SEAT = { x: 0, y: 0.672, z: 0.02 };

function tubRow(z: number): P[] {
  const [top, low, wide, drop] = [tub.top(z), tub.bottom(z), tub.wide(z), tub.drop(z)];
  const h = top - low;
  const y = top - h * drop;
  return across(z, [[0, low], [wide * 0.62, low], [wide * 0.92, low + h * 0.17], [wide, y - h * 0.04], [wide * 0.9, y + (top - y) * 0.5], [wide * 0.55, top - (top - y) * 0.12], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.shoulder * 1.08, c.foot], [c.shoulder, c.shoulderY - 0.02], [c.shoulder * 0.9, c.shoulderY + 0.012], [c.ridge + (c.shoulder * 0.9 - c.ridge) * 0.42, c.shoulderY + (c.top - c.shoulderY) * 0.62], [c.ridge, c.top - 0.012], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, top, foot] = [pod.out(z), pod.top(z), pod.foot(z)];
  return across(z, [[Math.min(0.2, foot * 0.8), 0.055], [foot, 0.055], [(foot + out) / 2 + 0.008, 0.16], [out, 0.34], [out - 0.006, top - 0.05], [out - 0.035, top - 0.008], [out - 0.08, top], [Math.min(0.2, out * 0.6), top + 0.035]]);
}

function body(m: Mesh, near: boolean) {
  const rows = (near ? [2.34, 2.31, 2.22, 2.05, 1.85, 1.62, 1.4, 1.2, 1, 0.8, 0.6, 0.4, 0.15, -0.1, -0.34] : [2.34, 2.2, 1.7, 1.2, 0.6, 0.1, -0.34]).map((z) => thin(near, tubRow(z), [0, 2, 3, 5, 6]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.62], [0.1, 0.59], [0.19, 0.44], [0.215, 0.2], [0.195, -0.14], [0.14, -0.22], [0, -0.22]] as Pt[], zone: (p: P) => p[1] > 0.55 };
  if (near) m.inlay({ ...hole, depth: 0.32 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) screen(m, [[0, 0.642, 0.66], [0.11, 0.632, 0.62], [0.2, 0.62, 0.46], [0.23, 0.625, 0.3]], 0.05);

  // The low engine cover behind the driver, and the hoop that stands on its front.
  const covers = (near ? [-0.26, -0.4, -0.58, -0.78, -1, -1.25, -1.5, -1.78, -2.08] : [-0.26, -0.7, -1.3, -2.08]).map((z) => thin(near, coverRow(z), [0, 2, 4, 5]));
  loft(m, 'Paint', covers);
  m.face('Paint', [[0, 0.4, -0.26], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.36, -2.08], ...covers[covers.length - 1]], { dir: [0, 0, -1] });
  hoop(m, near, [[0.185, 0.655, -0.14, -0.6], [0.158, 0.745, -0.16, -0.53], [0.13, 0.82, -0.18, -0.45], [0.088, 0.884, -0.2, -0.39], [0.042, 0.914, -0.215, -0.365], [0, 0.921, -0.22, -0.36]], 0.034);
  // The filler and the engine's breather on the cover.
  if (near) m.hexa('Trim', [[0.1, 0.62, -0.9], [0.17, 0.6, -0.9], [0.17, 0.59, -0.99], [0.1, 0.61, -0.99], [0.105, 0.7, -0.905], [0.165, 0.7, -0.905], [0.165, 0.7, -0.98], [0.105, 0.7, -0.98]]);

  // The sidepods: their top runs forward to a point beside the legs, over the mouth.
  const pods = (near ? [0.52, 0.3, 0, -0.3, -0.55, -0.78, -0.98, -1.15, -1.32, -1.48, -1.62] : [0.52, 0, -0.6, -1.1, -1.62]).map(podRow);
  const reach = (p: P): P => [p[0], p[1], 0.36 + (p[1] - 0.055) * 0.55 + Math.max(0, 0.72 - p[0]) * (p[1] > 0.4 ? 0.62 : 0.1)];
  pods[0] = pods[0].map(reach);
  const kept = pods.map((r) => thin(near, r, [0, 1, 3, 5, 6, 7]));
  loft(m, 'Paint', kept);
  mouth(m, near, kept[0], 0.09, 0.42);
  m.face('Dark', [[0, 0.055, -1.62], ...podRow(-1.62), [0, 0.42, -1.62]], { dir: [0, 0, -1] });
  tail(m, -1.6, -2.28, 0.4);
  // The exhaust and the engine's side, seen between the pod and the wheel.
  if (near) m.hexa('Steel', [[0.2, 0.41, -1.36], [0.25, 0.41, -1.36], [0.25, 0.455, -1.36], [0.2, 0.455, -1.36], [0.19, 0.42, -1.6], [0.235, 0.42, -1.6], [0.235, 0.465, -1.6], [0.19, 0.465, -1.6]]);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.52], [0.3, 0.52], [0.66, 0.36], [0.76, 0.2], [0.78, -1.2], [0.7, -1.36], [0, -1.36]], 0.035, 0.018);
  diffuser(m, near, 0.56, -1.36, -2.12, 0.25, [0.16, 0.36, 0.56]);
}

function road(m: Mesh, near: boolean) {
  // In front: a full plane that hangs down to the outside, two flaps on each side over it, and tall end plates.
  wing(m, near, {
    planes: [
      { spans: [[0, [2.33, 0.155], [2.2, 0.16], [2.02, 0.17]], [0.16, [2.32, 0.15], [2.18, 0.158], [2, 0.17]], [0.32, [2.29, 0.115], [2.14, 0.122], [1.96, 0.137]], [0.52, [2.25, 0.09], [2.1, 0.098], [1.92, 0.115]], [0.74, [2.21, 0.082], [2.06, 0.09], [1.88, 0.108]]], thick: 0.02 },
      { spans: [[0.3, [1.985, 0.15], [1.86, 0.18], [1.77, 0.222]], [0.74, [1.925, 0.128], [1.8, 0.17], [1.71, 0.225]]], thick: 0.012, top: 'Paint' },
      { spans: [[0.36, [1.79, 0.25], [1.7, 0.295], [1.65, 0.345]], [0.74, [1.74, 0.25], [1.64, 0.305], [1.59, 0.365]]], thick: 0.01, top: 'Paint' },
    ],
    plates: [
      { x: 0.747, shape: [[2.24, 0.045], [2.23, 0.12], [2.08, 0.2], [1.92, 0.34], [1.84, 0.455], [1.6, 0.48], [1.56, 0.42], [1.56, 0.045]], thick: 0.014 },
      { x: 0.3, shape: [[2.02, 0.125], [1.94, 0.235], [1.72, 0.265], [1.74, 0.15]], thick: 0.01 },
    ],
  });
  sheet(m, near, 'Paint2', [[[0.75, 0.045, 2.16], [0.75, 0.045, 1.56]], [[0.86, 0.05, 1.9], [0.87, 0.05, 1.58]]], [0, 0.01, 0]);
  // Behind: a deep plane and a steep flap over it, between large plates, on two struts.
  wing(m, near, {
    planes: [
      { spans: [[0, [-1.98, 0.712], [-2.1, 0.69], [-2.27, 0.722]], [0.55, [-1.98, 0.712], [-2.1, 0.69], [-2.27, 0.722]]], thick: 0.024 },
      { spans: [[0, [-2.25, 0.752], [-2.36, 0.815], [-2.45, 0.92]], [0.55, [-2.25, 0.752], [-2.36, 0.815], [-2.45, 0.92]]], thick: 0.014 },
    ],
    plates: [
      { x: 0.557, shape: [[-1.95, 0.7], [-1.93, 0.88], [-1.97, 0.945], [-2.5, 0.945], [-2.5, 0.63], [-2.45, 0.6], [-2.02, 0.6]], thick: 0.016 },
      { x: 0.13, shape: [[-1.86, 0.42], [-2.06, 0.4], [-2.2, 0.7], [-2.06, 0.7]], thick: 0.016, mat: 'Trim' },
    ],
  });
  // The flicks ahead of the rear wheels: the pod's top runs up into a scoop with a fence at its end and a fin inside.
  blade(m, near, [[0.4, [-0.86, 0.462], [-1.08, 0.485], [-1.27, 0.56], [-1.4, 0.665]], [0.79, [-0.86, 0.44], [-1.08, 0.47], [-1.27, 0.552], [-1.4, 0.665]]], 0.012, 'Paint', 'Paint');
  upright(m, near ? 'near' : 'far', 'Paint', 0.796, [[-0.8, 0.4], [-0.86, 0.5], [-1.1, 0.63], [-1.3, 0.7], [-1.43, 0.7], [-1.43, 0.44], [-1.3, 0.38]], 0.014);
  if (near) upright(m, 'near', 'Paint', 0.6, [[-0.98, 0.47], [-1.14, 0.585], [-1.36, 0.665], [-1.38, 0.64], [-1.26, 0.55]], 0.01);
}

function oval(m: Mesh, near: boolean) {
  // One short blade on each side of the nose, nearly flat, with a small plate at its end.
  wing(m, near, {
    planes: [{ spans: [[0.06, [1.98, 0.168], [1.88, 0.18], [1.74, 0.186]], [0.66, [1.94, 0.168], [1.84, 0.18], [1.7, 0.186]]], thick: 0.018 }],
    plates: [{ x: 0.667, shape: [[2, 0.11], [1.98, 0.2], [1.92, 0.225], [1.66, 0.235], [1.66, 0.11]], thick: 0.012 }],
  });
  // One small low plane behind.
  wing(m, near, {
    planes: [{ spans: [[0, [-2.17, 0.67], [-2.28, 0.672], [-2.44, 0.7]], [0.55, [-2.17, 0.67], [-2.28, 0.672], [-2.44, 0.7]]], thick: 0.022 }],
    plates: [
      { x: 0.557, shape: [[-2.13, 0.6], [-2.12, 0.735], [-2.16, 0.765], [-2.5, 0.765], [-2.5, 0.57], [-2.2, 0.57]], thick: 0.014 },
      { x: 0.1, shape: [[-1.9, 0.43], [-2.08, 0.4], [-2.36, 0.66], [-2.22, 0.66]], thick: 0.016, mat: 'Trim' },
    ],
  });
}

const early2000s = (kit: Kit) => (detail: Detail): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  (kit === 'road' ? road : oval)(m, near);
  mirrorOn(m, near, [0.43, 0.5, 0.5], [0.47, 0.6, 0.46]);
  return finish(m, detail, kit, EARLY_2000S, SEAT);
};
export const early2000sRoad = early2000s('road');
export const early2000sOval = early2000s('oval');
