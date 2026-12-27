import { curve, type Line } from '../lmp900/body';
import { Mesh, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { EARLY_2020S } from './eras';
import { assemble, blade, box, driver, halo, loft, rod, sheet, suspension, upright, type Span } from './parts';

/**
 * The early 2020s single seater: an invented car, its lines measured in Luke's pictures of 2023. It makes its grip under the
 * floor, in two tunnels that open behind the front wheels and end in a tall diffuser. So its top is clean: a front wing in four
 * layers that bend up into the end plates, sidepods that slope down to the floor, and a rear wing with round corners.
 * Lines are [z, value], front to rear.
 */
/** The lines below were measured in a car 5.15 m long. This brings them to the real 5.5 m, and the width to 2 m. */
const [LONGER, WIDER] = [1.07, 1.02];
const SEAT = { x: 0, y: 0.735, z: -0.05 };
const TUB = {
  top: [[2.5, 0.2], [2.45, 0.25], [2.25, 0.352], [2, 0.455], [1.7, 0.548], [1.4, 0.605], [1, 0.645], [0.6, 0.665], [0, 0.668], [-0.32, 0.7]],
  bottom: [[2.5, 0.165], [2.3, 0.2], [2, 0.28], [1.7, 0.315], [1.4, 0.3], [1, 0.24], [0.6, 0.15], [0, 0.1], [-0.32, 0.1]],
  /** Half the width at the edge between the flat side and the top, and at the bottom as a part of it. */
  wide: [[2.5, 0.072], [2.46, 0.104], [2.3, 0.125], [2, 0.142], [1.6, 0.172], [1.2, 0.212], [0.8, 0.25], [0.4, 0.28], [-0.32, 0.3]],
  foot: [[2.47, 0.85], [1.9, 0.72], [1.2, 0.68], [0.6, 0.8], [-0.32, 0.95]],
  /** How far the edge lies below the top. */
  drop: [[2.47, 0.03], [2.2, 0.045], [1.4, 0.055], [0.7, 0.06], [-0.32, 0.06]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.3, 0.972], [-0.42, 0.988], [-0.68, 0.982], [-0.95, 0.93], [-1.25, 0.82], [-1.55, 0.69], [-1.8, 0.57], [-1.98, 0.5]],
  /** Half the width of the ridge on top, and at the neck above the shoulders. */
  ridge: [[-0.3, 0.06], [-0.6, 0.05], [-1, 0.03], [-1.98, 0.024]],
  neck: [[-0.3, 0.13], [-0.7, 0.14], [-1.2, 0.115], [-1.6, 0.09], [-1.98, 0.07]],
  neckY: [[-0.3, 0.79], [-0.7, 0.775], [-1.1, 0.7], [-1.5, 0.58], [-1.98, 0.44]],
  shoulder: [[-0.3, 0.345], [-0.7, 0.35], [-1.1, 0.3], [-1.5, 0.215], [-1.98, 0.1]],
  shoulderY: [[-0.3, 0.65], [-0.45, 0.648], [-0.7, 0.648], [-1.1, 0.575], [-1.5, 0.475], [-1.98, 0.39]],
} satisfies Record<string, Line>;
const POD = {
  /** Half the width: at the widest, and at the foot. Between the two the side is cut under. */
  out: [[0.6, 0.665], [0.4, 0.725], [0.1, 0.765], [-0.3, 0.77], [-0.7, 0.725], [-1.05, 0.62], [-1.4, 0.47], [-1.75, 0.31]],
  foot: [[0.6, 0.3], [0.3, 0.325], [-0.1, 0.42], [-0.5, 0.54], [-0.9, 0.56], [-1.2, 0.49], [-1.5, 0.385], [-1.75, 0.28]],
  /** The fold low on the side, that falls to the floor towards the rear, and the edge of the top above it. */
  fold: [[0.6, 0.47], [0.3, 0.45], [0, 0.415], [-0.4, 0.34], [-0.9, 0.225], [-1.3, 0.165], [-1.75, 0.15]],
  edge: [[0.6, 0.585], [0.3, 0.585], [0, 0.555], [-0.4, 0.475], [-0.9, 0.34], [-1.3, 0.235], [-1.75, 0.2]],
  top: [[0.6, 0.615], [0.3, 0.632], [0, 0.625], [-0.4, 0.575], [-0.8, 0.475], [-1.2, 0.36], [-1.75, 0.29]],
} satisfies Record<string, Line>;

const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];
const at = (z: number, pts: Pt[]): P[] => pts.map(([x, y]) => [x, y, z]);

function tubRow(z: number): P[] {
  const [top, low, wide, foot, drop] = [tub.top(z), tub.bottom(z), tub.wide(z), tub.foot(z), tub.drop(z)];
  return at(z, [[0, low], [wide * foot * 0.85, low], [wide * foot, low + (top - low) * 0.12], [wide, top - drop], [wide * 0.84, top - drop * 0.18], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return at(z, [[c.shoulder * 1.02, c.shoulderY - 0.2], [c.shoulder, c.shoulderY - 0.03], [c.shoulder * 0.9, c.shoulderY], [c.neck, c.neckY], [c.ridge + (c.neck - c.ridge) * 0.6, c.neckY + (c.top - c.neckY) * 0.6], [c.ridge, c.top - 0.022], [0, c.top]]);
}
const LOW = 0.085;
function podRow(z: number): P[] {
  const p = Object.fromEntries(Object.entries(pod).map(([k, f]) => [k, f(z)])) as Record<keyof typeof POD, number>;
  const inner = Math.min(0.25, p.foot * 0.8);
  return at(z, [[inner, LOW], [p.foot, LOW], [p.foot + (p.out - p.foot) * 0.14, LOW + (p.fold - LOW) * 0.55], [p.out - 0.012, p.fold], [p.out, p.fold + (p.edge - p.fold) * 0.45], [p.out - 0.035, p.edge], [p.out - (p.out - inner) * 0.34, p.top], [inner, p.top + 0.045]]);
}

function body(m: Mesh, near: boolean) {
  const thin = (r: P[], keep: number[]) => (near ? r : keep.map((i) => r[i]));
  const rows = (near ? [2.5, 2.45, 2.25, 2.05, 1.85, 1.62, 1.4, 1.15, 0.9, 0.65, 0.5, 0.35, 0.15, -0.1, -0.32] : [2.5, 2.25, 1.8, 1.3, 0.7, 0.2, -0.32]).map((z) => thin(tubRow(z), [0, 2, 3, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  // The cockpit.
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.5], [0.13, 0.47], [0.185, 0.34], [0.2, 0.05], [0.185, -0.2], [0.13, -0.27], [0, -0.27]] as Pt[], zone: (p: P) => p[1] > 0.55 };
  if (near) m.inlay({ ...hole, depth: 0.32 });
  else m.sticker({ ...hole, depth: 0.004 });

  // The airbox and the engine cover, with a small fin where it falls to the tail.
  const covers = (near ? [-0.3, -0.42, -0.62, -0.82, -1.02, -1.22, -1.45, -1.7, -1.98] : [-0.3, -0.68, -1.25, -1.98]).map((z) => thin(coverRow(z), [0, 2, 3, 5, 6]));
  loft(m, 'Paint', covers);
  m.face('Paint', [[0, covers[0][0][1], -0.3], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', at(-0.296, [[0, 0.795], [0.062, 0.8], [0.098, 0.84], [0.092, 0.9], [0.062, 0.95], [0, 0.958]]), { dir: [0, 0, 1] });
  upright(m, near ? 'near' : 'far', 'Paint', 0, [[-1.12, 0.86], [-1.4, 0.815], [-1.74, 0.79], [-1.72, 0.6], [-1.4, 0.74]], 0.012);

  // The sidepods: a wide, slim mouth high up, cut under deeply, and a top that runs down to the floor.
  const pods = (near ? [0.6, 0.45, 0.25, 0, -0.25, -0.5, -0.75, -1, -1.25, -1.5, -1.75] : [0.6, 0.1, -0.5, -1.1, -1.75]).map((z) => thin(podRow(z), [0, 1, 3, 5, 6, 7]));
  // Seen from above the mouth runs back towards the outside, and its lower lip lies further forward.
  for (const p of pods[0]) p[2] += (p[1] > 0.56 ? -0.07 : p[1] > 0.4 ? 0.04 : -0.1) - Math.max(0, p[0] - 0.4) * 0.35;
  loft(m, 'Paint', pods);
  const front = pods[0];
  for (let i = 2; i < front.length; i++) m.face('Paint', [front[0], front[i - 1], front[i]], { dir: [0, 0, 1] });
  const mouth: Pt[] = near ? [[0.3, 0.45], [0.58, 0.482], [0.64, 0.51], [0.632, 0.562], [0.6, 0.585], [0.45, 0.602], [0.3, 0.612]] : [[0.3, 0.45], [0.6, 0.485], [0.62, 0.58], [0.3, 0.61]];
  m[near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Dark', wall: 'Paint', depth: near ? 0.1 : 0.004, shape: mouth, zone: (p) => p[2] < 0.72 && p[2] > 0.3 && p[0] > 0.27 });
  // Slots in the shoulder that let the hot air out.
  if (near) for (let k = 0; k < 7; k++) {
    const z = -0.56 - k * 0.075;
    m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: [[z, 0.735 - k * 0.012], [z - 0.03, 0.735 - k * 0.012], [z - 0.075, 0.625 - k * 0.014], [z - 0.045, 0.625 - k * 0.014]], zone: (p) => p[0] > 0.1 && p[1] > 0.45 });
  }

  // The tail: the gearbox, the long crash structure with its lamp, and the exhaust above it.
  m.hexa('Trim', [[0, 0.2, -1.75], [0.2, 0.2, -1.75], [0.15, 0.4, -1.75], [0, 0.42, -1.75], [0, 0.29, -2.2], [0.075, 0.29, -2.2], [0.06, 0.385, -2.2], [0, 0.39, -2.2]]);
  m.hexa('Trim', [[0, 0.29, -2.2], [0.07, 0.29, -2.2], [0.06, 0.385, -2.2], [0, 0.385, -2.2], [0, 0.3, -2.567], [0.05, 0.3, -2.567], [0.05, 0.375, -2.567], [0, 0.375, -2.567]]);
  m.face('Taillight', [[0, 0.308, -2.57], [0.04, 0.308, -2.57], [0.04, 0.367, -2.57], [0, 0.367, -2.57]], { dir: [0, 0, -1] });
  m.face('Dark', podRow(-1.75), { dir: [0, 0, -1] });
  m.face('Dark', [[0, 0.19, -1.98], ...coverRow(-1.98)], { dir: [0, 0, -1] });
  const ring = (r: number, z: number, n = near ? 6 : 3): P[] => Array.from({ length: n + 1 }, (_, k): P => [r * Math.sin((Math.PI * k) / n), 0.452 + (z + 2) * -0.08 - r * Math.cos((Math.PI * k) / n), z]);
  const pipe = [ring(0.052, -1.95), ring(0.052, -2.13), ring(0.042, -2.13), ring(0.042, -2.07)];
  for (let k = 1; k < pipe[0].length; k++) {
    m.face('Steel', [pipe[0][k - 1], pipe[0][k], pipe[1][k], pipe[1][k - 1]], { from: [0, 0.45, -2.04] });
    m.face('Steel', [pipe[1][k - 1], pipe[1][k], pipe[2][k], pipe[2][k - 1]], { dir: [0, 0, -1] });
  }
  m.face('Dark', pipe[3], { dir: [0, 0, -1] });
}

/** The floor with its two tunnels: their mouths with fences behind the front wheels, the long edge, and the tall diffuser. */
function underside(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  const flat = (pts: Pt[], y: number, thick: number) => {
    const p = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', p, [0, thick, 0]);
    else m.face('Trim', p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
  };
  // The plank under the nose, and the floor.
  flat([[0, 1], [0.12, 0.97], [0.22, 0.3], [0, 0.3]], 0.04, 0.06);
  flat([[0, 0.3], [0.7, 0.3], [0.83, 0.05], [0.85, -0.5], [0.83, -1.2], [0.62, -1.5], [0, -1.5]], 0.05, 0.03);
  // The roof of the tunnel's mouth, high in front, down to the floor.
  sheet(m, near, 'Trim', [[[0.16, 0.3, 0.86], [0.16, 0.29, 0.6], [0.16, 0.2, 0.3], [0.16, 0.08, 0]], [[0.62, 0.31, 0.78], [0.62, 0.285, 0.55], [0.66, 0.19, 0.3], [0.7, 0.08, 0.02]]], [0, -0.012, 0], 'Dark');
  // The fences: a tall one outside, two between it and the tub.
  const fence = (mat: Mat, pts: [x: number, z: number, low: number, high: number][]) => sheet(m, near, mat, pts.map(([x, z, b, t]): P[] => [[x, b, z], [x + 0.015, t, z - 0.03]]), [-0.012, 0, 0]);
  fence('Paint2', near ? [[0.63, 0.94, 0.1, 0.345], [0.7, 0.72, 0.055, 0.35], [0.775, 0.46, 0.05, 0.285], [0.83, 0.2, 0.05, 0.19], [0.85, 0.02, 0.05, 0.12]] : [[0.63, 0.94, 0.1, 0.345], [0.77, 0.46, 0.05, 0.285], [0.85, 0.02, 0.05, 0.12]]);
  fence('Trim', [[0.31, 0.98, 0.11, 0.3], [0.35, 0.76, 0.06, 0.3], [0.4, 0.5, 0.05, 0.28]]);
  if (near) fence('Trim', [[0.46, 0.97, 0.11, 0.31], [0.51, 0.75, 0.06, 0.31], [0.58, 0.48, 0.05, 0.27]]);
  // The edge of the floor: a long strip that curls up, cut into short blades at its rear.
  blade(m, near, [[0.8, [-0.12, 0.1], [-1.28, 0.1]], [0.875, [-0.2, 0.13], [-1.2, 0.135]]], 0.008, 'Paint2', 'Trim');
  if (near) for (let k = 0; k < 6; k++) m.sticker({ axis: 1, mat: 'Dark', depth: 0.002, shape: [[0.8, -0.52 - k * 0.1], [0.88, -0.56 - k * 0.1], [0.88, -0.585 - k * 0.1], [0.8, -0.545 - k * 0.1]], zone: (p) => p[0] > 0.79 && p[1] < 0.2 && p[2] < -0.1 });

  // The diffuser: it climbs over the whole width between the rear wheels, with round upper corners.
  const arch = (z: number, h: number, w: number): P[] => at(z, [[0, 0.06 + h * 0.62], [0.13, 0.06 + h * 0.66], [0.2, 0.06 + h], [w - 0.12, 0.06 + h], [w - 0.03, 0.06 + h * 0.8], [w, 0.06 + h * 0.42], [w, 0.055]]);
  const arches = (near ? [[-1.42, 0.015, 0.6], [-1.7, 0.07, 0.55], [-1.98, 0.18, 0.535], [-2.27, 0.29, 0.53]] : [[-1.42, 0.015, 0.6], [-1.85, 0.12, 0.54], [-2.27, 0.29, 0.53]]).map(([z, h, w]) => arch(z, h, w));
  sheet(m, near, 'Dark', arches, [0.006, 0.016, 0], 'Trim');
  if (near) for (const x of [0.2, 0.36]) upright(m, detail, 'Trim', x, [[-1.6, 0.05], [-2.24, 0.07], [-2.26, 0.34], [-1.98, 0.235], [-1.7, 0.125]], 0.01);
}

function wings(m: Mesh, near: boolean) {
  // Behind: the main plane dips in the middle and bends down into the end plates.
  blade(m, near, [[0, [-1.93, 0.735], [-2.06, 0.71], [-2.3, 0.75]], [0.2, [-1.93, 0.745], [-2.06, 0.722], [-2.3, 0.76]], [0.36, [-1.92, 0.79], [-2.05, 0.768], [-2.3, 0.79]], [0.47, [-1.9, 0.805], [-2.04, 0.79], [-2.3, 0.805]], [0.54, [-1.89, 0.775], [-2.04, 0.77], [-2.3, 0.775]], [0.565, [-1.9, 0.71], [-2.05, 0.71], [-2.3, 0.71]]], 0.018, 'Paint2', 'Paint2');
  blade(m, near, [[0, [-2.28, 0.785], [-2.38, 0.845], [-2.47, 0.925]], [0.4, [-2.28, 0.815], [-2.38, 0.86], [-2.47, 0.925]], [0.485, [-2.285, 0.832], [-2.39, 0.862], [-2.49, 0.908]], [0.545, [-2.29, 0.808], [-2.4, 0.825], [-2.525, 0.85]], [0.568, [-2.31, 0.74], [-2.41, 0.75], [-2.545, 0.79]]], 0.012, 'Paint', 'Paint2');
  sheet(m, near, 'Paint2', [[[0.566, 0.715, -1.9], [0.566, 0.735, -2.28], [0.566, 0.79, -2.545]], [[0.568, 0.6, -1.99], [0.568, 0.6, -2.28], [0.568, 0.6, -2.52]], [[0.562, 0.46, -2.08], [0.562, 0.46, -2.28], [0.562, 0.46, -2.47]], [[0.525, 0.33, -2.1], [0.525, 0.33, -2.22], [0.525, 0.33, -2.36]]], [-0.014, 0, 0]);
  // Two low planes between the end plates, over the diffuser.
  blade(m, near, [[0.07, [-2.08, 0.41], [-2.16, 0.412], [-2.24, 0.45]], [0.3, [-2.08, 0.43], [-2.16, 0.432], [-2.24, 0.47]], [0.55, [-2.08, 0.41], [-2.16, 0.412], [-2.24, 0.45]]], 0.012, 'Paint2', 'Trim');
  if (near) blade(m, near, [[0.05, [-2.22, 0.475], [-2.34, 0.54]], [0.3, [-2.22, 0.495], [-2.34, 0.56]], [0.55, [-2.22, 0.475], [-2.34, 0.54]]], 0.01, 'Paint2', 'Trim');
  // The arm that holds the wing from above, like a swan's neck.
  const neck: [Pt, Pt][] = [[[-1.95, 0.5], [-2.03, 0.48]], [[-1.84, 0.68], [-1.91, 0.67]], [[-1.83, 0.8], [-1.895, 0.785]], [[-1.89, 0.865], [-1.935, 0.815]], [[-2.05, 0.875], [-2.06, 0.82]], [[-2.2, 0.83], [-2.2, 0.73]]];
  sheet(m, near, 'Trim', (near ? neck : neck.filter((_, i) => i !== 1 && i !== 4)).map((r) => r.map(([z, y]): P => [0.016, y, z])), [-0.016, 0, 0]);
  if (near) box(m, 'Trim', [0, 0.862, -2.24], [0.022, 0.022, 0.075]);
}

function details(m: Mesh, near: boolean) {
  // The camera on the airbox, like a T.
  m.hexa('Trim', [[0, 0.965, -0.36], [0.02, 0.965, -0.36], [0.02, 0.965, -0.5], [0, 0.965, -0.5], [0, 1.07, -0.4], [0.014, 1.07, -0.4], [0.014, 1.07, -0.5], [0, 1.07, -0.5]]);
  m.hexa('Accent', [[0, 1.062, -0.36], [0.13, 1.064, -0.39], [0.13, 1.082, -0.39], [0, 1.1, -0.36], [0, 1.062, -0.53], [0.13, 1.064, -0.51], [0.13, 1.08, -0.51], [0, 1.09, -0.53]]);
  if (!near) return;
  // The mirrors, each in a frame, on two thin stalks.
  rod(m, 'Trim', [0.25, 0.64, 0.5], [0.48, 0.7, 0.46], 0.022, 0.006);
  rod(m, 'Trim', [0.5, 0.6, 0.38], [0.52, 0.71, 0.43], 0.022, 0.006);
  const end = (at: number, w: number, h: number): P[] => [[0.535 - w, 0.725 - h, at], [0.535 + w, 0.725 - h, at], [0.535 + w, 0.725 + h, at], [0.535 - w, 0.725 + h, at]];
  m.hexa('Paint2', [...end(0.49, 0.07, 0.018), ...end(0.4, 0.1, 0.036)]);
  m.face('Dark', end(0.397, 0.088, 0.027), { dir: [0, 0, -1] });
}

/**
 * The front wing, in real metres: low and open, not a wall. Seen from above it is a clear V: every layer runs back from the
 * point ahead of the nose to the end plates. Four slim layers stand apart, each lying flat in front and curling up behind. They
 * dip on either side of the nose and get thinner towards the end plates.
 */
function frontWing(m: Mesh, near: boolean) {
  const layers: [Mat, Span[]][] = [
    ['Paint2', [[0, [2.85, 0.15], [2.73, 0.153], [2.6, 0.17]], [0.08, [2.822, 0.147], [2.71, 0.15], [2.585, 0.168]], [0.27, [2.705, 0.11], [2.62, 0.109], [2.525, 0.128]], [0.55, [2.55, 0.078], [2.48, 0.076], [2.395, 0.095]], [0.88, [2.385, 0.078], [2.33, 0.076], [2.265, 0.093]], [0.95, [2.35, 0.125], [2.3, 0.123], [2.24, 0.135]]]],
    ['Paint', [[0.08, [2.61, 0.215], [2.54, 0.214], [2.465, 0.242]], [0.27, [2.51, 0.172], [2.445, 0.17], [2.37, 0.202]], [0.55, [2.375, 0.135], [2.315, 0.133], [2.245, 0.165]], [0.945, [2.215, 0.132], [2.165, 0.131], [2.115, 0.155]]]],
    ['Paint', [[0.1, [2.46, 0.288], [2.395, 0.288], [2.32, 0.323]], [0.27, [2.37, 0.247], [2.305, 0.246], [2.235, 0.284]], [0.55, [2.24, 0.21], [2.18, 0.209], [2.115, 0.246]], [0.945, [2.1, 0.19], [2.055, 0.19], [2.01, 0.215]]]],
    ['Paint', [[0.12, [2.315, 0.368], [2.25, 0.37], [2.18, 0.41]], [0.27, [2.24, 0.33], [2.175, 0.331], [2.105, 0.373]], [0.55, [2.12, 0.29], [2.065, 0.291], [2.005, 0.33]], [0.945, [2.045, 0.245], [2.01, 0.246], [1.975, 0.27]]]],
  ];
  layers.forEach(([mat, spans], i) => {
    // The lowest layer bends too much for one piece: its front edge would turn inside out beside the tip.
    const pieces = i || !near ? [spans] : [spans.slice(0, 3), spans.slice(2)];
    for (const piece of pieces) blade(m, near, near ? piece : piece.map(([x, ...c]): Span => [x, c[0], c[2]]), i ? 0.012 : 0.018, mat, 'Dark');
  });
  // The end plates: slim, raked back in front, leaning out at the top, over a foot that curls in.
  const plate: P[][] = [[[0.955, 0.085, 2.35], [0.965, 0.19, 2.27], [0.978, 0.335, 2.135], [0.985, 0.43, 2.05]], [[0.955, 0.085, 2.01], [0.965, 0.19, 2], [0.978, 0.335, 1.975], [0.985, 0.455, 1.96]]];
  sheet(m, near, 'Paint2', near ? plate : plate.map((r) => [r[0], r[3]]), [-0.012, 0, 0]);
  if (!near) return;
  // A blade on the outside of each, and the small hoops over the slots.
  sheet(m, near, 'Trim', [[[0.965, 0.2, 2.22], [0.99, 0.19, 2.21]], [[0.965, 0.215, 2.09], [0.998, 0.21, 2.09]], [[0.968, 0.27, 1.985], [0.995, 0.27, 1.985]]], [0, -0.01, 0]);
  for (const [x, z, y] of [[0.36, 2.475, 0.125], [0.72, 2.315, 0.1], [0.42, 2.305, 0.19], [0.74, 2.17, 0.165], [0.42, 2.17, 0.27], [0.74, 2.055, 0.235]]) upright(m, 'near', 'Steel', x, [[z + 0.03, y - 0.01], [z + 0.015, y + 0.045], [z - 0.03, y + 0.055], [z - 0.03, y + 0.03]], 0.006);
}

/** What belongs to the wheels: the suspension, and the curved blades over the inside of the front tyres. Real size. */
function atWheels(m: Mesh, near: boolean) {
  suspension(m, near ? 'near' : 'far', EARLY_2020S);
  // The curved blades over the inside of the front tyres.
  const { front: { z, x, radius, halfWidth } } = EARLY_2020S;
  const turn = (deg: number, r: number, across: number): P => [across, radius + r * Math.cos((deg * Math.PI) / 180), z - r * Math.sin((deg * Math.PI) / 180)];
  const inner = x - halfWidth;
  sheet(m, near, 'Paint', (near ? [[-24, 0.03], [-8, 0.075], [10, 0.09], [30, 0.085], [50, 0.07], [68, 0.04]] : [[-24, 0.03], [10, 0.09], [68, 0.04]]).map(([a, h]): P[] => [turn(a, radius - 0.03, inner - 0.02), turn(a, radius + 0.02, inner - 0.016), turn(a, radius + h, inner + 0.03)]), [-0.01, 0, 0]);
}

export function early2020s(detail: Detail): Node[] {
  const near = detail === 'near';
  const measured = new Mesh();
  body(measured, near);
  underside(measured, near);
  wings(measured, near);
  details(measured, near);
  const half = new Mesh();
  half.add(measured, ([x, y, z]) => [x * WIDER, y * LONGER, z * LONGER]);
  frontWing(half, near);
  atWheels(half, near);
  halo(half, detail, SEAT);
  const m = half.mirrored();
  driver(m, detail, SEAT);
  return assemble(m, detail, EARLY_2020S);
}
