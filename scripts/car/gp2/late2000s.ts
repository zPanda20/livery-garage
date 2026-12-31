import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { diffuser, lines, mirrorOn, mouth, screen, slab, tail, thin } from '../r500/parts';
import { across, blade, loft, rod, sheet, upright } from '../single-seater/parts';
import { LATE_2000S, type GP2Era } from './eras';
import { airMouth, camera, finish, shorten } from './parts';

/**
 * The GP2 car of the late 2000s, an invented car after Luke's pictures of the cars of 2008 to 2010. The shortest single seater of the
 * garage, already on slicks. Its engine cover falls in one straight line like a wedge and is chopped off upright: the forerunner of the
 * anvil. A low nose over a front wing that swings down to it, a big triangle of a board behind the front wheel, and shoulders on the
 * sidepods that climb ahead of the rear wheels.
 * Lines are [z, value], front to rear, on the real wheelbase; `finish` shortens the car between the wheels.
 */
const TUB = {
  top: [[2.31, 0.3], [2.27, 0.335], [2.1, 0.4], [1.78, 0.502], [1.37, 0.578], [1.1, 0.608], [0.75, 0.612], [0.45, 0.632], [0.1, 0.665], [-0.52, 0.68]],
  bottom: [[2.31, 0.252], [2.24, 0.226], [1.9, 0.196], [1.4, 0.14], [0.9, 0.07], [-0.52, 0.06]],
  wide: [[2.31, 0.088], [2.26, 0.122], [2.05, 0.148], [1.7, 0.168], [1.27, 0.196], [0.9, 0.235], [0.5, 0.275], [0.1, 0.305], [-0.52, 0.315]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.22, 0.7], [0, 0.745], [-0.45, 0.765], [-0.85, 0.745], [-1.12, 0.62], [-1.4, 0.42], [-1.8, 0.2]],
  top: [[0.22, 0.62], [-0.1, 0.608], [-0.5, 0.57], [-0.95, 0.53], [-1.4, 0.485], [-1.8, 0.44]],
  fold: [[0.22, 0.35], [-0.2, 0.25], [-0.6, 0.15], [-0.95, 0.1], [-1.8, 0.09]],
  foot: [[0.22, 0.42], [-0.2, 0.56], [-0.6, 0.69], [-0.85, 0.71], [-1.12, 0.6], [-1.4, 0.4], [-1.8, 0.18]],
} satisfies Record<string, Line>;
/** The engine cover: the wedge on top of a deck that narrows to the gearbox. */
const COVER = {
  top: [[-0.4, 0.99], [-0.58, 1.002], [-0.7, 0.971], [-2.1, 0.572]],
  ridge: [[-0.4, 0.075], [-0.9, 0.05], [-2.1, 0.034]],
  waist: [[-0.4, 0.13], [-0.9, 0.105], [-2.1, 0.05]],
  deck: [[-0.4, 0.68], [-0.9, 0.6], [-1.5, 0.49], [-2.1, 0.41]],
  wide: [[-0.4, 0.315], [-0.9, 0.27], [-1.5, 0.15], [-2.1, 0.08]],
} satisfies Record<string, Line>;
const [tub, pod, cover] = [lines(TUB), lines(POD), lines(COVER)];
export const SEAT = { x: 0, y: 0.72, z: 0.02 };

function tubRow(z: number): P[] {
  const [top, low, wide] = [tub.top(z), tub.bottom(z), tub.wide(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * 0.6, low], [wide * 0.92, low + h * 0.22], [wide, low + h * 0.62], [wide * 0.86, top - h * 0.12], [wide * 0.5, top - h * 0.01], [0, top + 0.008]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return across(z, [[c.wide * 1.05, 0.33], [c.wide, c.deck - 0.05], [c.wide * 0.8, c.deck], [c.waist * 1.15, c.deck + 0.022], [c.ridge + (c.waist - c.ridge) * 0.45, c.deck + (c.top - c.deck) * 0.6], [c.ridge, c.top - 0.022], [c.ridge * 0.5, c.top], [0, c.top + 0.003]]);
}
function podRow(z: number): P[] {
  const [out, top, fold, foot] = [pod.out(z), pod.top(z), pod.fold(z), pod.foot(z)];
  const up = 0.055 + Math.max(0, -1.3 - z) * 0.3;
  return across(z, [[Math.min(0.24, foot * 0.7), up], [foot, up], [out - 0.05, fold], [out, fold + 0.1], [out - 0.02, top - 0.09], [out - 0.1, top], [Math.min(0.2, out * 0.6), top + 0.01]]);
}

function body(m: Mesh, near: boolean) {
  const detail = near ? 'near' : 'far';
  const rows = (near ? [2.31, 2.26, 2.08, 1.78, 1.4, 1.1, 0.8, 0.55, 0.3, 0, -0.52] : [2.31, 2.1, 1.7, 1.1, 0.55, 0, -0.52]).map((z) => thin(near, tubRow(z), [0, 2, 3, 5, 6]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.56], [0.11, 0.53], [0.2, 0.38], [0.222, 0.16], [0.205, -0.15], [0.15, -0.25], [0, -0.25]] as Pt[], zone: (p: P) => p[1] > 0.54 };
  if (near) m.inlay({ ...hole, depth: 0.33 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) screen(m, [[0, 0.63, 0.62], [0.12, 0.625, 0.57], [0.21, 0.628, 0.41], [0.232, 0.65, 0.23]], 0.055);

  // The wedge, with its chopped end.
  const covers = (near ? [-0.4, -0.58, -0.7, -1.05, -1.4, -1.75, -2.1] : [-0.4, -0.62, -1.3, -2.1]).map((z) => thin(near, coverRow(z), [0, 2, 3, 5, 7]));
  const upper = near ? 3 : 2;
  loft(m, 'Paint', covers.map((r) => r.slice(0, upper + 1)));
  loft(m, 'Paint2', covers.map((r) => r.slice(upper)));
  const end = covers[covers.length - 1];
  m.face('Paint2', [...end.slice(upper), [0, end[upper][1], end[upper][2]]], { dir: [0, 0, -1] });
  m.face('Trim', [[0, 0.33, -2.1], ...end.slice(0, upper + 1), [0, end[upper][1], end[upper][2]]], { dir: [0, 0, -1] });
  airMouth(m, near, 'Paint2', covers[0].slice(upper), 0.16);
  camera(m, near, 1.03, -0.5, 0.17, 'Accent');

  // The sidepods, hollow below.
  const pods = (near ? [0.22, 0.02, -0.25, -0.55, -0.85, -1.1, -1.4, -1.8] : [0.22, -0.2, -0.7, -1.1, -1.8]).map(podRow);
  pods[0] = pods[0].map((p): P => [p[0], p[1], 0.22 - (p[1] - 0.35) * 0.3 - Math.max(0, p[0] - 0.35) * 0.35]);
  const kept = pods.map((r) => thin(near, r, [0, 1, 2, 4, 6]));
  loft(m, 'Paint', kept);
  const lip = kept[0];
  const inside: P = [0.28, 0.35, 0.22];
  mouth(m, near, [inside, ...lip.slice(2)], 0.1, 0.2);
  m.face('Trim', [lip[0], lip[1], lip[2], inside], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.2, -1.8], ...podRow(-1.8), [0, 0.44, -1.8]], { dir: [0, 0, -1] });
  // The shoulder: a bent sheet that climbs off the pod and turns outwards ahead of the rear wheel.
  const climb: [z: number, inner: Pt, outer: Pt][] = [[-0.62, [0.6, 0.555], [0.755, 0.49]], [-0.88, [0.6, 0.575], [0.795, 0.545]], [-1.1, [0.58, 0.615], [0.84, 0.615]], [-1.3, [0.56, 0.68], [0.87, 0.7]]];
  sheet(m, near, 'Paint', (near ? climb : [climb[0], climb[2], climb[3]]).map(([z, a, b]): P[] => [[...a, z], [...b, z]]), [0, -0.016, 0]);
  sheet(m, near, 'Paint', (near ? climb : [climb[0], climb[2], climb[3]]).map(([z, , b]): P[] => [[...b, z], [b[0] - 0.02, Math.max(0.3, b[1] - 0.04 - (-0.62 - z) * 0.44), z + 0.02]]), [-0.014, 0, 0]);
  if (near) upright(m, detail, 'Paint2', 0.875, [[-1.02, 0.6], [-1.12, 0.7], [-1.34, 0.765], [-1.325, 0.62], [-1.12, 0.57]], 0.012);
  tail(m, -1.75, -2.44, 0.4);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.95], [0.3, 0.92], [0.7, 0.3], [0.78, 0], [0.78, -1.0], [0.5, -1.45], [0, -1.45]], 0.03, 0.022);
  diffuser(m, near, 0.5, -1.45, -2.34, 0.28, [0.17, 0.34, 0.5]);
  // The board behind the front wheel: one large triangle that leans out to the sidepod.
  const board: [front: P, top: P, rear: P] = [[0.4, 0.06, 0.9], [0.53, 0.5, 0.78], [0.73, 0.06, 0.2]];
  sheet(m, near, 'Paint2', [[board[0], board[1]], [[0.575, 0.06, 0.52], [0.655, 0.34, 0.46]], [board[2], [0.745, 0.14, 0.2]]], [-0.016, 0, 0]);
  if (near) rod(m, 'Trim', [0.24, 0.42, 0.76], [0.52, 0.44, 0.75], 0.02, 0.008);
}

/** The front wing's planes from the middle outwards: high at the ends, and down to the nose in a swing. */
const swing = (z: number, chord: number, rise: number, heights: Pt[]): [number, Pt, Pt, Pt][] => heights.map(([x, y]) => [x, [z - x * 0.16, y], [z - chord * 0.5 - x * 0.16, y + rise * 0.32], [z - chord - x * 0.16, y + rise]]);

function wings(m: Mesh, near: boolean) {
  const detail = near ? 'near' : 'far';
  blade(m, near, swing(2.2, 0.27, 0.035, [[0, 0.115], [0.2, 0.115], [0.36, 0.142], [0.55, 0.13], [0.845, 0.1]]), 0.02, 'Paint2');
  blade(m, near, swing(2.0, 0.25, 0.1, [[0.14, 0.175], [0.26, 0.182], [0.42, 0.21], [0.6, 0.195], [0.845, 0.16]]), 0.015, 'Paint2');
  upright(m, detail, 'Paint2', 0.853, [[2.13, 0.045], [2.12, 0.14], [1.9, 0.24], [1.62, 0.345], [1.56, 0.33], [1.56, 0.045]], 0.018);
  if (near) blade(m, near, [[0.86, [2.05, 0.05], [1.8, 0.05], [1.56, 0.05]], [0.915, [1.9, 0.056], [1.75, 0.056], [1.58, 0.056]]], 0.012, 'Paint2', 'Trim');
  upright(m, detail, 'Trim', 0.075, [[2.16, 0.115], [2.17, 0.235], [1.98, 0.21], [1.96, 0.125]], 0.016);

  // Behind: wide and low, a bowed plane under a flap between tall plates, on two struts.
  const bow = (z: number, y: number): Pt[] => [[z, y], [z - 0.13, y - 0.035], [z - 0.28, y - 0.012]];
  blade(m, near, ([[0, 0.8], [0.3, 0.812], [0.525, 0.842]] as Pt[]).map(([x, y]) => [x, ...bow(-2.1, y)]), 0.026);
  blade(m, near, [[0, [-2.34, 0.82], [-2.44, 0.86], [-2.52, 0.935]], [0.525, [-2.34, 0.85], [-2.44, 0.88], [-2.52, 0.94]]], 0.014);
  blade(m, near, [[0, [-2.2, 0.4], [-2.3, 0.4], [-2.44, 0.43]], [0.525, [-2.2, 0.4], [-2.3, 0.4], [-2.44, 0.43]]], 0.018, 'Trim');
  upright(m, detail, 'Paint2', 0.534, [[-2.06, 0.93], [-2.04, 0.7], [-2.14, 0.5], [-2.18, 0.2], [-2.5, 0.2], [-2.54, 0.96], [-2.4, 0.975]], 0.018);
  upright(m, detail, 'Trim', 0.055, [[-2.12, 0.38], [-2.18, 0.79], [-2.3, 0.79], [-2.32, 0.38]], 0.014);
  if (near) rod(m, 'Trim', [0.05, 0.3, -2.1], [0.53, 0.3, -2.3], 0.03, 0.012);
}

export const late2000s = (detail: Detail, era: GP2Era = LATE_2000S): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  wings(m, near);
  mirrorOn(m, near, [0.25, 0.58, 0.5], [0.5, 0.7, 0.42], [0.085, 0.036]);
  return finish(m, detail, era, { ...SEAT, z: +shorten(era)(SEAT.z).toFixed(3) });
};
