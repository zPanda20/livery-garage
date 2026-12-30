import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { blade, loft, sheet, upright } from '../single-seater/parts';
import { LATE_2010S, type Kit } from './eras';
import { across, arch, diffuser, finish, lines, mirrorOn, mouth, screen, slab, slabBox, tail, thin, wing } from './parts';

/**
 * The R500 car of the late 2010s, an invented car after Luke's pictures of the American single seaters of 2015 to 2017. "A bit more boxy
 * and flat" than the one before (Luke): an engine cover with a flat back that ends in one hard fold, large flat panels from the sidepod's
 * foot plate to the rear wheels, and square blocks behind them.
 * The road and the oval car differ only in wings, flicks and wheels. Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.47, 0.24], [2.44, 0.28], [2.32, 0.315], [1.95, 0.388], [1.5, 0.492], [1.2, 0.572], [0.86, 0.655], [0.6, 0.69], [0.35, 0.705], [0, 0.738], [-0.38, 0.785]],
  bottom: [[2.47, 0.195], [2.42, 0.172], [2.2, 0.155], [1.7, 0.125], [1, 0.07], [-0.38, 0.06]],
  wide: [[2.47, 0.06], [2.44, 0.092], [2.35, 0.12], [2.05, 0.152], [1.5, 0.2], [1.15, 0.232], [0.8, 0.265], [0.4, 0.295], [-0.38, 0.32]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.5, 1.045], [-1.15, 0.998], [-1.6, 0.8], [-2.06, 0.592]],
  ridge: [[-0.5, 0.085], [-1.15, 0.082], [-2.06, 0.03]],
  shoulder: [[-0.34, 0.33], [-0.7, 0.325], [-1.15, 0.262], [-1.6, 0.16], [-2.06, 0.07]],
  shoulderY: [[-0.34, 0.7], [-0.7, 0.665], [-1.15, 0.62], [-1.6, 0.56], [-2.06, 0.49]],
  foot: [[-0.34, 0.42], [-1.2, 0.37], [-2.06, 0.36]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.42, 0.7], [0.1, 0.735], [-0.3, 0.75], [-0.75, 0.71], [-1, 0.57], [-1.25, 0.39], [-1.6, 0.24]],
  top: [[0.42, 0.47], [0.1, 0.5], [-0.4, 0.51], [-1, 0.47], [-1.6, 0.42]],
} satisfies Record<string, Line>;
/** The flat panel ahead of the rear wheel. */
const REACH = {
  out: [[-0.02, 0.74], [-0.25, 0.86], [-0.42, 0.93], [-0.7, 0.95], [-1.49, 0.957]],
  top: [[-0.02, 0.47], [-0.42, 0.487], [-0.94, 0.572], [-1.49, 0.682]],
} satisfies Record<string, Line>;
const [tub, cover, pod, reach] = [lines(TUB), lines(COVER), lines(POD), lines(REACH)];
export const SEAT = { x: 0, y: 0.755, z: -0.14 };

function tubRow(z: number): P[] {
  const [top, low, wide] = [tub.top(z), tub.bottom(z), tub.wide(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * 0.8, low], [wide, low + h * 0.2], [wide * 0.98, top - h * 0.3], [wide * 0.76, top - h * 0.03], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.shoulder * 1.04, c.foot], [c.shoulder, c.shoulderY], [c.ridge, c.top - 0.008], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, top] = [pod.out(z), pod.top(z)];
  const foot = 0.06 + Math.max(0, -1.3 - z) * 0.45;
  return across(z, [[Math.min(0.2, out * 0.7), foot], [out - 0.08, foot], [out, foot + 0.17], [out, top - 0.06], [out - 0.05, top], [Math.min(0.24, out * 0.6), top + 0.07]]);
}
function reachRow(z: number): P[] {
  const [out, top] = [reach.out(z), reach.top(z)];
  return across(z, [[out, 0.07], [out, top - 0.03], [out - 0.03, top], [0.6, top + 0.012], [0.57, top - 0.03], [0.57, 0.07]]);
}

function body(m: Mesh, near: boolean) {
  const rows = (near ? [2.47, 2.44, 2.35, 2.1, 1.8, 1.5, 1.2, 0.9, 0.6, 0.3, 0, -0.38] : [2.47, 2.35, 1.5, 0.9, 0.3, -0.38]).map((z) => thin(near, tubRow(z), [0, 2, 3, 4, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.47], [0.12, 0.44], [0.205, 0.28], [0.222, 0.05], [0.205, -0.27], [0.15, -0.36], [0, -0.36]] as Pt[], zone: (p: P) => p[1] > 0.58 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) screen(m, [[0, 0.7, 0.52], [0.13, 0.698, 0.47], [0.215, 0.69, 0.3], [0.235, 0.71, 0.14]], 0.045);

  // The engine cover: one flat plane on each side up to a flat back, which falls away behind a hard fold.
  const covers = [-0.5, -1.15, ...(near ? [-1.6] : []), -2.06].map(coverRow);
  loft(m, 'Paint', covers);
  m.face('Paint', covers[0], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.36, -2.06], ...covers[covers.length - 1]], { dir: [0, 0, -1] });
  const collar = [-0.34, -0.52].map((z) => across(z, [[cover.shoulder(z) * 1.04, 0.42], [cover.shoulder(z), cover.shoulderY(z)], [0.2, 0.795], [0, 0.8]]));
  loft(m, 'Paint', collar);
  m.face('Dark', [[0, 0.42, -0.34], ...collar[0]], { dir: [0, 0, 1] });
  arch(m, near, [[-0.39, 0.128, 0.77, 1.05], [-0.5, 0.13, 0.77, 1.06], [-0.72, 0.105, 0.77, 1.035]]);

  const pods = (near ? [0.42, 0.2, -0.1, -0.5, -0.85, -1.05, -1.25, -1.6] : [0.42, -0.1, -0.7, -1.1, -1.6]).map(podRow);
  // The mouth leans back at the foot and runs forward beside the driver's legs.
  pods[0] = pods[0].map((p): P => [p[0], p[1], 0.14 + (p[1] - 0.06) * 0.62 + Math.max(0, 0.6 - p[0]) * (p[1] > 0.36 ? 0.5 : 0)]);
  const kept = pods.map((r) => thin(near, r, [0, 1, 2, 3, 5]));
  loft(m, 'Paint', kept);
  mouth(m, near, kept[0], 0.09, 0.35);
  m.face('Dark', [[0, 0.06, -1.6], ...podRow(-1.6), [0, 0.42, -1.6]], { dir: [0, 0, -1] });
  const arms = (near ? [-0.02, -0.25, -0.42, -0.94, -1.49] : [-0.02, -0.42, -1.49]).map((z) => thin(near, reachRow(z), [0, 1, 3, 5]));
  loft(m, 'Paint', arms);
  m.face('Paint', arms[0], { dir: [0, 0, 1] });
  m.face('Trim', arms[arms.length - 1], { dir: [0, 0, -1] });
  // The round intake in the shoulder.
  const ring = Array.from({ length: near ? 10 : 6 }, (_, i): Pt => { const a = (2 * Math.PI * i) / (near ? 10 : 6); return [-0.62 + Math.cos(a) * 0.085, 0.76 + Math.sin(a) * 0.075]; });
  m.sticker({ axis: 0, mat: 'Dark', shape: ring, depth: 0.004, zone: (p) => p[0] > 0.1 && p[1] > 0.6 && p[2] < -0.5 });

  // The square block behind each rear wheel.
  slabBox(m, 'Paint', 0.6, 0.957, near ? [[0.13, -2.21, -2.57], [0.3, -2.245, -2.57], [0.45, -2.23, -2.57], [0.58, -2.16, -2.57], [0.67, -2.07, -2.565], [0.72, -1.96, -2.5], [0.735, -1.93, -2.3]] : [[0.13, -2.22, -2.57], [0.45, -2.23, -2.57], [0.72, -1.95, -2.5]]);
  m.inlay({ axis: 2, from: -1, mat: 'Dark', wall: 'Trim', shape: [[0.64, 0.16], [0.917, 0.16], [0.917, 0.52], [0.64, 0.52]], depth: near ? 0.14 : 0, zone: (p) => p[2] < -2.55 });
  tail(m, -1.58, -2.3, 0.41);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.4], [0.62, 0.4], [0.955, 0.41], [0.962, -1.49], [0.6, -1.49], [0, -1.49]], 0.035, 0.024);
  diffuser(m, near, 0.58, -1.49, -2.2, 0.27, [0.16, 0.37, 0.58]);
  // The flat plate that climbs from the floor's front corner and runs into the panel.
  upright(m, near ? 'near' : 'far', 'Paint', 0.955, [[0.41, 0.05], [0.41, 0.17], [-0.18, 0.385], [-0.5, 0.385], [-0.5, 0.05]], 0.018);
}

/** The front wing's lower plane: it hangs from the nose and falls gently to the outside. */
const plane = (z: number, chord: number, half: number, y = 0): [number, Pt, Pt, Pt][] => ([[0, 0.2], [0.1, 0.2], [0.3, 0.155], [half, 0.115]] as Pt[]).map(([x, h]) => [x, [z - x * 0.1, h + y], [z - chord * 0.42 - x * 0.1, h + y + 0.012], [z - chord - x * 0.1, h + y + 0.035]]);

function road(m: Mesh, near: boolean) {
  const d = near ? 'near' : 'far';
  // In front: the lower plane, and on each side a box like a wedge: three steps, each higher and further back, between two flat plates.
  wing(m, near, {
    planes: [
      { spans: plane(2.4, 0.34, 0.8), thick: 0.024 },
      { spans: [[0.38, [2.1, 0.165], [2.0, 0.19], [1.9, 0.24]], [0.8, [2.06, 0.155], [1.96, 0.185], [1.86, 0.24]]], thick: 0.013, top: 'Paint' },
      { spans: [[0.38, [1.92, 0.265], [1.83, 0.295], [1.75, 0.345]], [0.8, [1.88, 0.265], [1.79, 0.3], [1.71, 0.35]]], thick: 0.012, top: 'Paint' },
      { spans: [[0.38, [1.77, 0.365], [1.69, 0.395], [1.63, 0.44]], [0.8, [1.73, 0.37], [1.65, 0.4], [1.59, 0.445]]], thick: 0.012, top: 'Paint' },
    ],
    plates: [
      { x: 0.807, shape: [[2.34, 0.05], [2.33, 0.125], [1.62, 0.46], [1.56, 0.46], [1.53, 0.05]], thick: 0.014 },
      { x: 0.38, shape: [[2.16, 0.15], [1.66, 0.45], [1.6, 0.45], [1.66, 0.33], [1.86, 0.18]], thick: 0.012 },
    ],
  });
  sheet(m, near, 'Paint2', [[[0.81, 0.05, 2.25], [0.81, 0.05, 1.54]], [[0.93, 0.055, 2.05], [0.945, 0.055, 1.6]], ...(near ? [[[0.945, 0.12, 2.0], [0.96, 0.12, 1.6]] as P[]] : [])], [0, 0.01, 0]);
  // Two upright slats that lean on the outside of the plate.
  if (near) for (const z of [1.86, 1.7]) upright(m, d, 'Paint2', 0.845, [[z, 0.06], [z, 0.24], [z - 0.05, 0.31], [z - 0.13, 0.31], [z - 0.09, 0.06]], 0.012);

  // Behind: three steps between tall plates with slats in them, on two struts.
  wing(m, near, {
    planes: [
      { spans: [[0, [-2.03, 0.72], [-2.17, 0.7], [-2.34, 0.735]], [0.625, [-2.03, 0.72], [-2.17, 0.7], [-2.34, 0.735]]], thick: 0.026 },
      { spans: [[0, [-2.3, 0.765], [-2.39, 0.81], [-2.46, 0.885]], [0.625, [-2.3, 0.765], [-2.39, 0.81], [-2.46, 0.885]]], thick: 0.014 },
      { spans: [[0, [-2.44, 0.905], [-2.51, 0.95], [-2.56, 1.02]], [0.625, [-2.44, 0.905], [-2.51, 0.95], [-2.56, 1.02]]], thick: 0.013 },
    ],
    plates: [
      { x: 0.633, shape: [[-1.99, 0.7], [-1.97, 1.0], [-2.0, 1.03], [-2.62, 1.055], [-2.62, 0.74], [-2.5, 0.66], [-2.06, 0.66]], thick: 0.016 },
      { x: 0.1, shape: [[-1.86, 0.46], [-2.06, 0.42], [-2.28, 0.71], [-2.12, 0.71]], thick: 0.018, mat: 'Trim' },
    ],
  });
  if (near) for (let i = 0; i < 5; i++) { const y = 0.83 + i * 0.036; m.face('Dark', [[0.6425, y, -2.12], [0.6425, y + 0.014, -2.12], [0.6425, y + 0.014, -2.36 - i * 0.03], [0.6425, y, -2.35 - i * 0.03]], { dir: [1, 0, 0] }); }
  // On each block a low step, and ahead of the rear wheel two square flicks, one behind the other.
  blade(m, near, [[0.64, [-2.3, 0.79], [-2.42, 0.81], [-2.56, 0.87]], [0.94, [-2.3, 0.78], [-2.42, 0.8], [-2.56, 0.86]]], 0.013, 'Paint2', 'Paint2');
  upright(m, d, 'Paint2', 0.947, [[-2.24, 0.7], [-2.27, 0.81], [-2.56, 0.89], [-2.59, 0.65]], 0.014);
  for (const [z, y] of [[-1.0, 0.6], [-1.22, 0.69]]) blade(m, near, [[0.61, [z, y + 0.05], [z - 0.13, y + 0.075], [z - 0.23, y + 0.14]], [0.93, [z, y + 0.04], [z - 0.13, y + 0.07], [z - 0.23, y + 0.135]]], 0.013, 'Paint2', 'Paint2');
  for (const x of [0.605, 0.937]) upright(m, d, 'Paint2', x, [[-0.92, 0.56], [-0.96, 0.67], [-1.42, 0.86], [-1.49, 0.86], [-1.49, 0.66]], 0.014);
}

function oval(m: Mesh, near: boolean) {
  const d = near ? 'near' : 'far';
  wing(m, near, {
    planes: [{ spans: plane(2.36, 0.26, 0.8), thick: 0.018 }],
    plates: [{ x: 0.807, shape: [[2.3, 0.055], [2.29, 0.13], [1.98, 0.17], [1.7, 0.29], [1.67, 0.29], [1.67, 0.055]], thick: 0.013 }],
  });
  // One thin plane between the blocks, on two black fins in the middle, and a small flat plane on each block.
  wing(m, near, {
    planes: [{ spans: [[0, [-2.1, 0.742], [-2.22, 0.744], [-2.39, 0.765]], [0.59, [-2.1, 0.742], [-2.22, 0.744], [-2.39, 0.765]]], thick: 0.02 }],
    plates: [
      { x: 0.6, shape: [[-1.97, 0.66], [-2.0, 0.76], [-2.2, 0.86], [-2.42, 0.875], [-2.5, 0.66]], thick: 0.014, mat: 'Paint' },
      { x: 0.07, shape: [[-1.97, 0.44], [-2.05, 0.7], [-2.14, 0.84], [-2.3, 0.86], [-2.42, 0.78], [-2.36, 0.7], [-2.16, 0.42]], thick: 0.013, mat: 'Trim' },
    ],
  });
  blade(m, near, [[0.605, [-2.27, 0.862], [-2.38, 0.86], [-2.55, 0.875]], [0.95, [-2.27, 0.862], [-2.38, 0.86], [-2.55, 0.875]]], 0.012, 'Paint2', 'Trim');
  upright(m, d, 'Trim', 0.945, [[-2.27, 0.89], [-2.55, 0.9], [-2.57, 0.84], [-2.47, 0.82], [-2.47, 0.7], [-2.43, 0.7], [-2.43, 0.82], [-2.29, 0.84]], 0.012);
}

const late2010s = (kit: Kit) => (detail: Detail): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  (kit === 'road' ? road : oval)(m, near);
  mirrorOn(m, near, [0.29, 0.6, 0.42], [0.47, 0.745, 0.34], [0.105, 0.036]);
  return finish(m, detail, kit, LATE_2010S, SEAT);
};
export const late2010sRoad = late2010s('road');
export const late2010sOval = late2010s('oval');
