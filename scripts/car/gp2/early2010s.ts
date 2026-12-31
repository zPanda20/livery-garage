import type { Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { diffuser, lines, mirrorOn, mouth, screen, slab, tail, thin } from '../r500/parts';
import { across, blade, loft, rod, upright } from '../single-seater/parts';
import { EARLY_2010S, type GP2Era } from './eras';
import { camera, cover, finish, intakes, sleeve } from './parts';

/**
 * The GP2 car of the early 2010s, an invented car after Luke's pictures of the Dallara GP2/11. Its mark is the
 * airbox in two steps, after Luke's picture: two intakes beside a pillar, and behind them the wider mouth of the engine cover, whose level top runs on to a point and closes behind like a shark's fin. The rest is
 * big and plain: a broad low nose, sidepods like slabs and a pillar ahead of each.
 * Lines are [z, value], front to rear, at the size of the real car; `finish` makes it smaller.
 */
const TUB = {
  top: [[2.49, 0.335], [2.44, 0.36], [2.3, 0.4], [2.1, 0.452], [1.73, 0.555], [1.4, 0.606], [1.1, 0.625], [0.75, 0.63], [0.45, 0.655], [0.1, 0.69], [-0.3, 0.698], [-0.46, 0.655]],
  bottom: [[2.49, 0.305], [2.42, 0.288], [2.1, 0.262], [1.6, 0.22], [1.1, 0.13], [0.6, 0.06], [-0.46, 0.06]],
  wide: [[2.49, 0.12], [2.42, 0.155], [2.1, 0.178], [1.42, 0.21], [0.8, 0.255], [0.3, 0.3], [-0.46, 0.31]],
} satisfies Record<string, Line>;
/** The deck between the sidepods, under the engine cover. */
const DECK = {
  top: [[-0.3, 0.65], [-0.7, 0.628], [-1.1, 0.56], [-1.5, 0.5], [-1.95, 0.45]],
  wide: [[-0.3, 0.31], [-0.7, 0.29], [-1.1, 0.23], [-1.5, 0.15], [-1.95, 0.085]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.05, 0.71], [-0.2, 0.76], [-0.95, 0.745], [-1.35, 0.52], [-1.75, 0.25]],
  top: [[0.05, 0.655], [-0.95, 0.575], [-1.75, 0.47]],
  /** Where the flank folds in to the floor. */
  fold: [[0.05, 0.31], [-0.2, 0.26], [-0.95, 0.16], [-1.75, 0.12]],
  foot: [[0.05, 0.5], [-0.2, 0.63], [-0.95, 0.69], [-1.35, 0.48], [-1.75, 0.22]],
} satisfies Record<string, Line>;
const [tub, deck, pod] = [lines(TUB), lines(DECK), lines(POD)];

export const SEAT = { x: 0, y: 0.735, z: 0.07 };

function tubRow(z: number): P[] {
  const [top, low, wide] = [tub.top(z), tub.bottom(z), tub.wide(z)];
  const h = top - low;
  return across(z, [[0, low], [wide * 0.72, low], [wide * 0.96, low + h * 0.24], [wide, low + h * 0.7], [wide * 0.8, top], [0, top + 0.012]]);
}
function deckRow(z: number): P[] {
  const [top, wide] = [deck.top(z), deck.wide(z)];
  return across(z, [[wide * 1.05, 0.34], [wide, top - 0.05], [wide * 0.72, top], [0, top + 0.01]]);
}
function podRow(z: number): P[] {
  const [out, top, fold, foot] = [pod.out(z), pod.top(z), pod.fold(z), pod.foot(z)];
  const up = 0.055 + Math.max(0, -1.3 - z) * 0.3;
  return across(z, [[Math.min(0.24, foot * 0.7), up], [foot, up], [out - 0.05, fold], [out, fold + 0.085], [out - 0.012, top - 0.075], [out - 0.075, top - 0.008], [Math.min(0.2, out * 0.6), top + 0.01]]);
}
function body(m: Mesh, near: boolean) {
  const rows = (near ? [2.49, 2.42, 2.1, 1.42, 0.8, 0.3, -0.46] : [2.49, 2.28, 1.75, 1.1, 0.55, 0, -0.46]).map((z) => thin(near, tubRow(z), [0, 2, 3, 4, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.6], [0.11, 0.57], [0.2, 0.42], [0.225, 0.2], [0.212, -0.1], [0.16, -0.2], [0, -0.2]] as Pt[], zone: (p: P) => p[1] > 0.55 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });
  if (near) screen(m, [[0, 0.655, 0.66], [0.12, 0.65, 0.61], [0.21, 0.662, 0.44], [0.236, 0.682, 0.26]], 0.05);
  const decks = (near ? [-0.3, -0.7, -1.1, -1.5, -1.95] : [-0.3, -1.1, -1.95]).map((z) => thin(near, deckRow(z), [0, 1, 3]));
  loft(m, 'Paint', decks);
  m.face('Trim', [[0, 0.34, -1.95], ...decks[decks.length - 1]], { dir: [0, 0, -1] });

  // The airbox: two intakes beside the pillar, and behind them the wider mouth of the engine cover.
  const rim: P[] = [[0.205, 0.725, -0.44], [0.205, 0.83, -0.45], [0.175, 0.93, -0.42], [0.115, 1.0, -0.37], [0.04, 1.035, -0.33]];
  intakes(m, near, rim, { foot: -0.25, top: -0.3, back: -0.52, high: 1.088, wide: 0.05 }, 'Paint');
  sleeve(m, near, 'Paint', rim, -0.69, 0.68, 0.222);
  cover(m, near, [[-0.68, -0.49, 0.67, 1.09, 0.265, 0.232, 0.06], [-0.92, -0.85, 0.6, 1.083, 0.265, 0.185, 0.055, -0.86], [-1.3, -1.22, 0.525, 1.063, 0.2, 0.085, 0.04, -1.08], [-1.78, -1.66, 0.45, 1.032, 0.09, 0.012, 0.012, -1.28]], { lip: 0.07, deep: 0.07 });
  camera(m, near, 1.112, -0.47, 0.115, 'Accent');

  // The sidepods: long and level on top, hollow below at the front.
  const pods = (near ? [0.05, -0.2, -0.95, -1.35, -1.75] : [0.05, -0.2, -0.95, -1.75]).map(podRow);
  pods[0] = pods[0].map((p): P => [p[0], p[1], 0.04 + (p[1] - 0.31) * 0.2 - Math.max(0, p[0] - 0.4) * 0.16]);
  // The mouth is the part above the undercut; the foot runs in under it.
  const kept = pods.map((r) => thin(near, r, [0, 1, 2, 4, 6]));
  loft(m, 'Paint', kept);
  const lip = kept[0];
  const inside: P = [0.27, 0.31, lip[2][2]];
  mouth(m, near, [inside, ...lip.slice(2)], 0.1, 0.12);
  m.face('Trim', [lip[0], lip[1], lip[2], inside], { dir: [0, 0, 1] });
  m.face('Dark', [[0, 0.19, -1.75], ...podRow(-1.75), [0, 0.45, -1.75]], { dir: [0, 0, -1] });
  tail(m, -1.7, -2.36, 0.42);
}

function floor(m: Mesh, near: boolean) {
  slab(m, near, [[0, 0.75], [0.3, 0.72], [0.66, 0.4], [0.76, 0.1], [0.76, -1.0], [0.5, -1.45], [0, -1.45]], 0.03, 0.022);
  diffuser(m, near, 0.48, -1.45, -2.32, 0.26, [0.17, 0.33, 0.48]);
  const detail = near ? 'near' : 'far';
  // The pillar ahead of each sidepod, plain and tall.
  upright(m, detail, 'Paint2', 0.7, [[0.52, 0.05], [0.47, 0.42], [0.44, 0.64], [0.36, 0.672], [0.2, 0.66], [0.22, 0.42], [0.31, 0.05]], 0.03);
}

/** A flat box of a flap in front, from its inner to its outer end. */
const flap = (z0: number, y0: number, z1: number, y1: number, near: number, far: number): [number, Pt, Pt, Pt][] =>
  [near, far].map((x, i) => [x, [z0 - i * 0.05, y0], [(z0 + z1) / 2 - i * 0.05, y0 + (y1 - y0) * 0.38], [z1 - i * 0.05, y1]]);

function wings(m: Mesh, near: boolean) {
  const detail = near ? 'near' : 'far';
  // In front: a low plane right across, and on each side two wide boxes of flaps between plain plates.
  blade(m, near, [[0, [2.4, 0.085], [2.22, 0.088], [2.02, 0.11]], [0.34, [2.4, 0.085], [2.22, 0.088], [2.02, 0.11]], [0.845, [2.33, 0.085], [2.15, 0.09], [1.95, 0.115]]], 0.022, 'Trim', 'Trim');
  blade(m, near, flap(2.35, 0.135, 2.06, 0.19, 0.37, 0.845), 0.016);
  blade(m, near, flap(2.12, 0.255, 1.82, 0.335, 0.37, 0.845), 0.016);
  upright(m, detail, 'Paint2', 0.362, [[2.37, 0.1], [2.34, 0.17], [2.17, 0.215], [2.14, 0.285], [1.8, 0.358], [1.84, 0.28], [2.04, 0.11]], 0.014);
  upright(m, detail, 'Paint2', 0.853, [[2.47, 0.045], [2.46, 0.15], [2.2, 0.235], [2.12, 0.3], [1.76, 0.365], [1.7, 0.33], [1.7, 0.045]], 0.016);
  upright(m, detail, 'Trim', 0.085, [[2.34, 0.1], [2.38, 0.3], [2.1, 0.29], [2.1, 0.105]], 0.016);

  // Behind: narrow and high, between large plates that run down to the diffuser in a sweep.
  blade(m, near, [[0, [-1.96, 0.862], [-2.13, 0.835], [-2.35, 0.868]], [0.425, [-1.96, 0.862], [-2.13, 0.835], [-2.35, 0.868]]], 0.024);
  blade(m, near, [[0, [-2.33, 0.892], [-2.46, 0.945], [-2.57, 1.025]], [0.425, [-2.33, 0.892], [-2.46, 0.945], [-2.57, 1.025]]], 0.014);
  blade(m, near, [[0, [-2.1, 0.372], [-2.24, 0.375], [-2.4, 0.415]], [0.425, [-2.1, 0.352], [-2.24, 0.355], [-2.4, 0.395]]], 0.018, 'Trim');
  upright(m, detail, 'Paint2', 0.434, [[-1.88, 1.035], [-1.86, 0.76], [-1.97, 0.68], [-2.12, 0.62], [-2.23, 0.42], [-2.29, 0.2], [-2.5, 0.2], [-2.57, 0.55], [-2.61, 1.05]], 0.018);
  upright(m, detail, 'Trim', 0.05, [[-2.08, 0.4], [-2.1, 0.85], [-2.24, 0.85], [-2.27, 0.39]], 0.014);
  if (near) rod(m, 'Trim', [0.05, 0.3, -2.1], [0.43, 0.3, -2.3], 0.03, 0.012);
}

export const early2010s = (detail: Detail, era: GP2Era = EARLY_2010S): Node[] => {
  const near = detail === 'near';
  const m = new Mesh();
  body(m, near);
  floor(m, near);
  wings(m, near);
  mirrorOn(m, near, [0.24, 0.6, 0.62], [0.47, 0.71, 0.58], [0.085, 0.036]);
  return finish(m, detail, era, SEAT);
};
