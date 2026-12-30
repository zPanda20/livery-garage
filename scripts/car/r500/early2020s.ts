import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { box, loft, sheet, upright } from '../single-seater/parts';
import { EARLY_2020S, type Kit } from './eras';
import { across, aeroscreen, arch, diffuser, finish, lines, mirrorOn, mouth, slab, tail, thin, wing } from './parts';

/**
 * The R500 car of the early 2020s, an invented car after Luke's pictures of the American single seaters of 2020 to 2024: a tall clear
 * screen round the cockpit with an open top, a slender nose, smooth sidepods that are cut away below, a tall panel ahead of each rear
 * wheel, and nothing behind it.
 * The road and the oval car differ only in wings and wheels. Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.4, 0.25], [2.37, 0.295], [2.28, 0.342], [2.0, 0.408], [1.64, 0.466], [1.38, 0.533], [0.94, 0.655], [0.8, 0.688], [0.4, 0.7], [-0.36, 0.72]],
  bottom: [[2.4, 0.22], [2.36, 0.2], [2, 0.185], [1.5, 0.15], [1, 0.08], [-0.36, 0.06]],
  wide: [[2.4, 0.07], [2.37, 0.092], [2.2, 0.118], [1.9, 0.15], [1.5, 0.197], [1.15, 0.236], [0.8, 0.268], [0.4, 0.292], [-0.36, 0.31]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.34, 0.915], [-0.6, 0.92], [-0.9, 0.9], [-1.1, 0.85], [-1.46, 0.716], [-1.78, 0.58], [-2, 0.5]],
  ridge: [[-0.34, 0.1], [-0.7, 0.07], [-1.1, 0.035], [-2, 0.02]],
  edge: [[-0.34, 0.262], [-0.65, 0.225], [-1.1, 0.13], [-1.46, 0.085], [-2, 0.05]],
  edgeY: [[-0.34, 0.9], [-0.65, 0.825], [-1.1, 0.71], [-1.46, 0.62], [-2, 0.46]],
  shoulder: [[-0.34, 0.3], [-0.65, 0.3], [-1.1, 0.24], [-1.46, 0.16], [-2, 0.08]],
  shoulderY: [[-0.34, 0.67], [-0.65, 0.64], [-1.1, 0.575], [-1.46, 0.51], [-2, 0.4]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.46, 0.665], [0.25, 0.715], [0, 0.735], [-0.35, 0.73], [-0.7, 0.65], [-1.05, 0.48], [-1.35, 0.32], [-1.65, 0.2]],
  top: [[0.46, 0.565], [0, 0.56], [-0.5, 0.535], [-0.9, 0.5], [-1.3, 0.45], [-1.65, 0.4]],
} satisfies Record<string, Line>;
/** The shoulder that leaves the sidepod and grows into the panel ahead of the rear wheel: how far in and out it goes, its top and its underside. */
const REACH = {
  in: [[-0.45, 0.5], [-1, 0.42], [-1.2, 0.58], [-1.49, 0.6]],
  out: [[-0.45, 0.7], [-0.7, 0.77], [-0.9, 0.87], [-1.05, 0.935], [-1.2, 0.955], [-1.49, 0.958]],
  top: [[-0.45, 0.535], [-0.7, 0.545], [-0.95, 0.585], [-1.2, 0.64], [-1.49, 0.715]],
  low: [[-0.45, 0.46], [-0.8, 0.45], [-0.98, 0.42], [-1.08, 0.32], [-1.15, 0.14], [-1.22, 0.07], [-1.49, 0.065]],
} satisfies Record<string, Line>;
const [tub, cover, pod, reach] = [lines(TUB), lines(COVER), lines(POD), lines(REACH)];
export const SEAT = { x: 0, y: 0.755, z: -0.1 };

function tubRow(z: number): P[] {
  const [top, low, wide] = [tub.top(z), tub.bottom(z), tub.wide(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * 0.8, low], [wide, low + h * 0.25], [wide, top - h * 0.3], [wide * 0.72, top - h * 0.03], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.shoulder * 1.04, 0.4], [c.shoulder, c.shoulderY], [c.edge, c.edgeY], [c.ridge, c.top - 0.008], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, top] = [pod.out(z), pod.top(z)];
  const foot = 0.055 + Math.max(0, -0.3 - z) * 0.11 + Math.max(0, -1.2 - z) * 0.35;
  return across(z, [[Math.min(0.2, out * 0.7), foot], [out * 0.72, foot], [out * 0.9, foot + 0.1], [out, foot + 0.25], [out * 0.985, top - 0.05], [out * 0.88, top + 0.005], [Math.min(0.285, out * 0.6), top + 0.085]]);
}
function reachRow(z: number): P[] {
  const [a, b, top, low] = [reach.in(z), reach.out(z), reach.top(z), reach.low(z)];
  return across(z, [[a, low], [b - 0.012, low], [b, low + 0.03], [b, top - 0.045], [b - 0.035, top], [a + 0.02, top + 0.015], [a, low]]);
}

function body(m: Mesh, near: boolean) {
  const rows = (near ? [2.4, 2.37, 2.28, 2, 1.64, 1.38, 1.15, 0.94, 0.8, 0.5, 0.2, -0.1, -0.36] : [2.4, 2.28, 1.5, 0.86, 0.4, -0.36]).map((z) => thin(near, tubRow(z), [0, 2, 3, 4, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.62], [0.12, 0.6], [0.2, 0.46], [0.228, 0.2], [0.226, -0.2], [0.19, -0.35], [0, -0.35]] as Pt[], zone: (p: P) => p[1] > 0.58 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) {
    // Two slots at the foot of the screen, and the two eyes of the nose.
    m.sticker({ axis: 1, mat: 'Dark', shape: [[0.03, 0.965], [0.14, 0.94], [0.14, 0.905], [0.03, 0.93]], depth: 0.003, zone: (p) => p[1] > 0.5 });
    m.sticker({ axis: 2, mat: 'Dark', shape: [[0.028, 0.227], [0.05, 0.227], [0.05, 0.242], [0.028, 0.242]], depth: 0.003, zone: (p) => p[2] > 2.3 });
  }
  aeroscreen(
    m,
    near,
    [[0, 0.692, 0.8], [0.1, 0.685, 0.78], [0.19, 0.665, 0.69], [0.252, 0.635, 0.53], [0.282, 0.628, 0.25], [0.29, 0.66, -0.04], [0.285, 0.73, -0.2]],
    [[0, 0.878, 0.45], [0.09, 0.876, 0.44], [0.168, 0.87, 0.385], [0.228, 0.862, 0.27], [0.258, 0.862, 0.08], [0.266, 0.866, -0.12], [0.266, 0.868, -0.2]],
    [[0, 0.91, 0.4], [0.085, 0.909, 0.392], [0.16, 0.905, 0.345], [0.22, 0.901, 0.24], [0.252, 0.902, 0.07], [0.262, 0.905, -0.12], [0.262, 0.905, -0.34]],
    [[0, 0.93, 0.25], [0.07, 0.93, 0.243], [0.125, 0.929, 0.205], [0.165, 0.927, 0.14], [0.185, 0.926, 0.03], [0.185, 0.924, -0.13], [0.15, 0.917, -0.34]],
  );
  // The pillar behind the glass, down to the shoulder.
  m.face('Paint', [[0.285, 0.73, -0.2], [0.266, 0.868, -0.2], [0.262, 0.905, -0.34], [0.3, 0.67, -0.34]], { dir: [1, 0, 0] });
  m.face('Paint', [[0.29, 0.66, -0.04], [0.285, 0.73, -0.2], [0.3, 0.67, -0.34], [0.31, 0.6, -0.34], [0.31, 0.6, -0.04]], { dir: [1, 0, 0] });
  if (near) m.sticker({ axis: 1, mat: 'Dark', shape: [[0, 0.36], [0.11, 0.35], [0.1, 0.33], [0, 0.34]], depth: 0.003, zone: (p) => p[1] > 0.88 });

  const covers = (near ? [-0.34, -0.65, -0.9, -1.1, -1.46, -2] : [-0.34, -0.9, -1.46, -2]).map(coverRow);
  loft(m, 'Paint', covers);
  m.face('Dark', [[0, 0.4, -0.34], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.36, -2], ...covers[covers.length - 1]], { dir: [0, 0, -1] });
  arch(m, near, [[-0.41, 0.098, 0.86, 1.045], [-0.5, 0.1, 0.86, 1.072], [-0.62, 0.09, 0.86, 1.066], [-0.78, 0.055, 0.86, 0.975], [-0.96, 0.02, 0.86, 0.89]]);
  // The camera on top of it.
  if (near) box(m, 'Trim', [0, 1.092, -0.53], [0.03, 0.028, 0.04]);

  const pods = (near ? [0.46, 0.25, 0, -0.4, -0.75, -1.05, -1.35, -1.65] : [0.46, 0, -0.5, -1.05, -1.65]).map(podRow);
  // The mouth: its upper lip hangs over, and the foot stands back.
  pods[0] = pods[0].map((p): P => [p[0], p[1], 0.2 + Math.min(0.26, (p[1] - 0.055) * 0.55) + Math.max(0, 0.6 - p[0]) * 0.12]);
  const kept = pods.map((r) => thin(near, r, [0, 1, 3, 5, 6]));
  loft(m, 'Paint', kept);
  mouth(m, near, kept[0], 0.1, 0.35);
  m.face('Dark', [[0, 0.06, -1.65], ...podRow(-1.65), [0, 0.42, -1.65]], { dir: [0, 0, -1] });
  const arms = (near ? [-0.45, -0.7, -0.9, -1.02, -1.09, -1.15, -1.22, -1.49] : [-0.45, -0.9, -1.09, -1.2, -1.49]).map((z) => thin(near, reachRow(z), [0, 1, 3, 5, 6]));
  loft(m, 'Paint', arms);
  m.face('Trim', arms[arms.length - 1], { dir: [0, 0, -1] });
  // The round intake in the shoulder.
  const n = near ? 10 : 6;
  const ring = (r: number) => Array.from({ length: n }, (_, i): Pt => { const a = (2 * Math.PI * i) / n; return [-0.56 + Math.cos(a) * r, 0.725 + Math.sin(a) * r * 0.95]; });
  m.sticker({ axis: 0, mat: 'Dark', shape: ring(0.07), depth: 0.004, zone: (p) => p[0] > 0.1 && p[1] > 0.6 && p[2] < -0.3 });
  tail(m, -1.6, -2.46, 0.38);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.42], [0.42, 0.42], [0.62, 0.34], [0.8, 0.16], [0.93, -0.02], [0.96, -0.2], [0.962, -1.49], [0.6, -1.49], [0, -1.49]], 0.035, 0.024);
  diffuser(m, near, 0.58, -1.49, -2.2, 0.27, [0.16, 0.37, 0.58]);
  // The dark underbody between the floor and the sidepod's raised foot.
  m.hexa('Dark', [[0, 0.055, -0.2], [0.45, 0.055, -0.2], [0.17, 0.055, -1.6], [0, 0.055, -1.6], [0, 0.2, -0.2], [0.45, 0.2, -0.2], [0.17, 0.25, -1.6], [0, 0.25, -1.6]]);
  // The floor's edge is a low black ramp.
  upright(m, near ? 'near' : 'far', 'Trim', 0.955, [[-0.05, 0.05], [-0.4, 0.105], [-1.2, 0.105], [-1.2, 0.05]], 0.014);
}

/** A front end plate: it rises to the rear and leans in at the top. Rows from front to rear, each from its foot to its top edge. */
const frontPlate = (m: Mesh, near: boolean, rows: P[][]) => sheet(m, near, 'Paint2', near ? rows : [rows[0], rows[rows.length - 1]], [-0.012, 0.002, 0]);

function road(m: Mesh, near: boolean) {
  // In front: a wide plane that dips from the nose like a gull's wing, two flaps that climb behind it, and a large twisted plate at the end.
  wing(m, near, {
    planes: [
      { spans: [[0, [2.33, 0.215], [2.13, 0.225], [1.92, 0.25]], [0.1, [2.33, 0.205], [2.13, 0.215], [1.92, 0.24]], [0.27, [2.31, 0.115], [2.1, 0.13], [1.88, 0.165]], [0.46, [2.28, 0.075], [2.06, 0.09], [1.86, 0.13]], [0.79, [2.2, 0.075], [2.02, 0.09], [1.83, 0.14]]], thick: 0.022 },
      { spans: [[0.36, [1.94, 0.155], [1.85, 0.185], [1.78, 0.23]], [0.8, [1.9, 0.155], [1.8, 0.19], [1.72, 0.245]]], thick: 0.013, top: 'Paint' },
      { spans: [[0.42, [1.8, 0.25], [1.71, 0.285], [1.62, 0.34]], [0.8, [1.76, 0.26], [1.66, 0.3], [1.57, 0.37]]], thick: 0.012, top: 'Paint' },
    ],
    plates: [{ x: 0.385, shape: [[2.1, 0.1], [1.86, 0.24], [1.66, 0.38], [1.62, 0.36], [1.7, 0.24], [1.9, 0.13]], thick: 0.012 }],
  });
  frontPlate(m, near, [
    [[0.815, 0.045, 2.27], [0.8, 0.085, 2.245], [0.79, 0.11, 2.22]],
    [[0.89, 0.052, 1.95], [0.85, 0.16, 1.92], [0.795, 0.27, 1.88]],
    [[0.955, 0.065, 1.55], [0.9, 0.25, 1.545], [0.81, 0.43, 1.57]],
  ]);
  // Behind: a deep plane and a steep flap between two plates that hang low, on two struts.
  wing(m, near, {
    planes: [
      { spans: [[0, [-2.12, 0.71], [-2.28, 0.68], [-2.45, 0.715]], [0.76, [-2.12, 0.71], [-2.28, 0.68], [-2.45, 0.715]]], thick: 0.028 },
      { spans: [[0, [-2.42, 0.745], [-2.51, 0.805], [-2.58, 0.9]], [0.76, [-2.42, 0.745], [-2.51, 0.805], [-2.58, 0.9]]], thick: 0.015 },
    ],
    plates: [
      { x: 0.768, shape: [[-2.08, 0.63], [-2.07, 0.74], [-2.3, 0.83], [-2.55, 0.935], [-2.61, 0.935], [-2.61, 0.6], [-2.52, 0.44], [-2.42, 0.44]], thick: 0.016 },
      { x: 0.13, shape: [[-1.84, 0.42], [-2.02, 0.38], [-2.32, 0.67], [-2.16, 0.68]], thick: 0.018, mat: 'Trim' },
    ],
  });
  // The slats at the ends of the wing.
  if (near) for (let i = 0; i < 4; i++) { const [z, y] = [-2.45 - i * 0.031, 0.77 + i * 0.034]; m.face('Dark', [[0.6, y, z], [0.755, y, z], [0.755, y + 0.02, z - 0.012], [0.6, y + 0.02, z - 0.012]].map(([a, b, c]): P => [a, b + 0.012, c + 0.012]), { dir: [0, 0.4, 1] }); }
  for (let i = 0; i < (near ? 4 : 0); i++) { const y = 0.74 + i * 0.04; m.face('Dark', [[0.7775, y, -2.3 - i * 0.05], [0.7775, y + 0.016, -2.31 - i * 0.05], [0.7775, y + 0.016, -2.55], [0.7775, y, -2.55]], { dir: [1, 0, 0] }); }
}

function oval(m: Mesh, near: boolean) {
  wing(m, near, {
    planes: [{ spans: [[0, [2.24, 0.2], [2.12, 0.21], [2.0, 0.225]], [0.1, [2.24, 0.195], [2.12, 0.205], [2.0, 0.22]], [0.25, [2.2, 0.095], [2.09, 0.105], [1.96, 0.12]], [0.76, [2.12, 0.085], [2.0, 0.095], [1.87, 0.115]]], thick: 0.018 }],
    plates: [],
  });
  frontPlate(m, near, [
    [[0.79, 0.05, 2.17], [0.78, 0.085, 2.15], [0.77, 0.115, 2.13]],
    [[0.86, 0.055, 1.94], [0.82, 0.135, 1.92], [0.785, 0.21, 1.9]],
    [[0.93, 0.065, 1.69], [0.875, 0.2, 1.69], [0.81, 0.325, 1.7]],
  ]);
  // One thin low plane behind on two fins, with ends that droop.
  wing(m, near, {
    planes: [{ spans: [[0, [-2.3, 0.762], [-2.42, 0.766], [-2.58, 0.745]], [0.66, [-2.3, 0.762], [-2.42, 0.766], [-2.58, 0.745]], [0.725, [-2.36, 0.735], [-2.46, 0.73], [-2.6, 0.705]]], thick: 0.02 }],
    plates: [{ x: 0.13, shape: [[-1.84, 0.42], [-2.04, 0.38], [-2.46, 0.745], [-2.34, 0.75]], thick: 0.016, mat: 'Trim' }],
  });
  sheet(m, near, 'Paint2', [[[0.725, 0.73, -2.36], [0.725, 0.7, -2.6]], [[0.755, 0.64, -2.46], [0.76, 0.57, -2.61]]], [-0.012, 0, 0]);
}

const early2020s = (kit: Kit) => (detail: Detail): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  (kit === 'road' ? road : oval)(m, near);
  mirrorOn(m, near, [0.42, 0.6, 0.38], [0.53, 0.735, 0.36], [0.1, 0.034]);
  return finish(m, detail, kit, EARLY_2020S, SEAT);
};
export const early2020sRoad = early2020s('road');
export const early2020sOval = early2020s('oval');
