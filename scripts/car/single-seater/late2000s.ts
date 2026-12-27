import { curve, type Line } from '../lmp900/body';
import { Mesh, normalOf, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { LATE_2000S } from './eras';
import { assemble, box, driver, rod, suspension, upright } from './parts';

/**
 * The late 2000s single seater: an invented car, its lines measured in Luke's pictures of 2006 to 2008. A low drooping nose under
 * a wing of curved layers, sidepods hollowed out below, a very tight tail, and winglets nearly everywhere.
 * Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.33, 0.285], [2.3, 0.325], [2.2, 0.375], [2, 0.46], [1.7, 0.565], [1.37, 0.62], [1.05, 0.642], [0.45, 0.655], [0.1, 0.68], [-0.1, 0.715], [-0.36, 0.755]],
  bottom: [[2.33, 0.2], [2.25, 0.185], [2.05, 0.2], [1.7, 0.235], [1.35, 0.215], [1, 0.16], [0.7, 0.09], [-0.36, 0.08]],
  /** Half the width at the edge between the flat side and the top, and at the bottom as a part of it. */
  wide: [[2.33, 0.082], [2.2, 0.1], [1.9, 0.116], [1.55, 0.14], [1.2, 0.18], [0.75, 0.232], [0.3, 0.272], [-0.36, 0.3]],
  foot: [[2.33, 0.95], [1.9, 0.8], [1.35, 0.7], [0.75, 0.8], [-0.36, 0.95]],
  /** How far the edge lies below the top. */
  drop: [[2.33, 0.03], [2, 0.045], [1.4, 0.05], [0.6, 0.06], [-0.36, 0.09]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.4, 1.005], [-0.5, 1.02], [-0.8, 1.005], [-1.1, 0.905], [-1.35, 0.775], [-1.6, 0.645], [-1.85, 0.535], [-2.04, 0.47]],
  /** Half the width of the ridge on top, and at the neck above the shoulders. */
  ridge: [[-0.4, 0.05], [-0.7, 0.034], [-1.2, 0.02], [-2.04, 0.018]],
  neck: [[-0.4, 0.108], [-0.7, 0.112], [-1.2, 0.09], [-1.7, 0.065], [-2.04, 0.05]],
  neckY: [[-0.4, 0.8], [-0.7, 0.765], [-1.1, 0.665], [-1.5, 0.525], [-2.04, 0.39]],
  shoulder: [[-0.4, 0.29], [-0.8, 0.27], [-1.15, 0.215], [-1.5, 0.15], [-2.04, 0.08]],
  shoulderY: [[-0.4, 0.665], [-0.8, 0.62], [-1.2, 0.52], [-1.6, 0.42], [-2.04, 0.34]],
} satisfies Record<string, Line>;
const POD = {
  /** Half the width: at the widest, and at the foot. Between the two the side is hollow. */
  out: [[0.16, 0.715], [-0.1, 0.735], [-0.4, 0.73], [-0.7, 0.67], [-0.95, 0.55], [-1.2, 0.4], [-1.5, 0.265], [-1.9, 0.15]],
  foot: [[0.16, 0.36], [-0.2, 0.42], [-0.6, 0.5], [-0.9, 0.48], [-1.15, 0.39], [-1.4, 0.29], [-1.9, 0.14]],
  top: [[0.16, 0.6], [-0.15, 0.615], [-0.5, 0.592], [-0.8, 0.53], [-1.1, 0.45], [-1.5, 0.385], [-1.9, 0.345]],
  bottom: [[0.16, 0.09], [-1.1, 0.09], [-1.4, 0.13], [-1.9, 0.2]],
} satisfies Record<string, Line>;

export const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];

/** The skin between rows of points that run from the bottom, round the outside, to the top; front to rear. */
export function loft(m: Mesh, mat: Mat, rows: P[][]) {
  const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let i = 1; i < rows.length; i++)
    for (let k = 1; k < rows[i].length; k++) {
      const [a, b, c, d] = [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]];
      const tris: [P, P, P][] = far(a, c) <= far(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      for (const t of tris) m.tri(mat, ...t, { dir: normalOf(t) });
    }
}
export const at = (z: number, pts: Pt[]): P[] => pts.map(([x, y]) => [x, y, z]);

/** A bent sheet: rows of points, and what to add to each for its other side. Far away it has no edges. */
export function sheet(m: Mesh, near: boolean, mat: Mat, rows: P[][], thick: P, back: Mat = mat) {
  const r = rows;
  const other = (p: P): P => [p[0] + thick[0], p[1] + thick[1], p[2] + thick[2]];
  const away: P = [-thick[0], -thick[1], -thick[2]];
  for (let i = 1; i < r.length; i++)
    for (let k = 1; k < r[i].length; k++) {
      const q = [r[i - 1][k - 1], r[i][k - 1], r[i][k], r[i - 1][k]];
      m.face(mat, q, { dir: away });
      m.face(back, near ? q.map(other) : q, { dir: thick });
    }
  if (!near) return;
  const last = r.length - 1;
  const rim = [...r[0], ...r.slice(1).map((x) => x[x.length - 1]), ...r[last].slice(0, -1).reverse(), ...r.slice(1, -1).map((x) => x[0]).reverse()];
  const c = rim.reduce((s, p): P => [s[0] + p[0] / rim.length, s[1] + p[1] / rim.length, s[2] + p[2] / rim.length], [0, 0, 0] as P);
  rim.forEach((p, i) => {
    const n = rim[(i + 1) % rim.length];
    // No edge down the middle of the car.
    if (p[0] === 0 && n[0] === 0) return;
    m.face(mat, [p, n, other(n), other(p)], { from: c });
  });
}
/** A wing's blade from the middle outwards: at each x its [z, y] from front to rear. */
export type Span = [x: number, ...chord: Pt[]];
export function blade(m: Mesh, near: boolean, spans: Span[], thick = 0.01, top: Mat = 'Paint2', under: Mat = 'Trim') {
  const pick = near ? spans : [spans[0], ...spans.slice(1, -1).filter((_, i) => i % 2), spans[spans.length - 1]];
  sheet(m, near, top, pick.map(([x, ...c]) => (near ? c : [c[0], c[c.length - 1]]).map(([z, y]): P => [x, y, z])), [0, -thick, 0], under);
}

function tubRow(z: number): P[] {
  const [top, low, wide, foot, drop] = [tub.top(z), tub.bottom(z), tub.wide(z), tub.foot(z), tub.drop(z)];
  const h = top - low;
  return at(z, [[0, low], [wide * foot * 0.8, low], [wide * foot, low + h * 0.14], [wide, top - drop], [wide * 0.82, top - drop * 0.25], [0, top]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return at(z, [[c.shoulder * 1.03, c.shoulderY - 0.16], [c.shoulder, c.shoulderY - 0.02], [c.shoulder * 0.86, c.shoulderY], [c.neck + (c.shoulder - c.neck) * 0.25, c.shoulderY + (c.neckY - c.shoulderY) * 0.45], [c.neck, c.neckY], [c.ridge + (c.neck - c.ridge) * 0.55, c.neckY + (c.top - c.neckY) * 0.62], [c.ridge, c.top - 0.02], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, foot, top, low] = [pod.out(z), pod.foot(z), pod.top(z), pod.bottom(z)];
  const inner = Math.min(0.24, foot * 0.7);
  const h = top - low;
  const waist = foot + (out - foot) * 0.12;
  return at(z, [[inner, low], [foot, low], [waist, low + h * 0.28], [out - (out - foot) * 0.3, low + h * 0.5], [out, low + h * 0.68], [out - 0.004, top - 0.06], [out - 0.035, top - 0.014], [out - 0.1, top], [inner, top + 0.03]]);
}

function body(m: Mesh, near: boolean) {
  const thin = (r: P[], keep: number[]) => (near ? r : keep.map((i) => r[i]));
  const rows = (near ? [2.33, 2.3, 2.2, 2.05, 1.88, 1.7, 1.52, 1.35, 1.15, 0.92, 0.7, 0.52, 0.36, 0.2, 0.05, -0.1, -0.25, -0.4] : [2.33, 2.2, 1.7, 1.2, 0.7, 0.5, 0.1, -0.4]).map((z) => thin(tubRow(z), [0, 2, 3, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  // The cockpit.
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.5], [0.12, 0.47], [0.17, 0.36], [0.19, 0.05], [0.185, -0.22], [0.13, -0.3], [0, -0.3]] as Pt[], zone: (p: P) => p[1] > 0.5 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });

  // The airbox and the engine cover: a hump that falls steeply to the tail.
  const covers = (near ? [-0.4, -0.5, -0.65, -0.82, -1, -1.18, -1.36, -1.56, -1.8, -2.04] : [-0.4, -0.8, -1.35, -2.04]).map((z) => thin(coverRow(z), [0, 2, 4, 6, 7]));
  loft(m, 'Paint', covers);
  m.face('Paint', [[0, covers[0][0][1], -0.4], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', at(-0.396, [[0, 0.835], [0.07, 0.838], [0.079, 0.862], [0.056, 0.945], [0.034, 0.985], [0, 0.99]]), { dir: [0, 0, 1] });

  // The sidepods, hollowed out below, wrapped tightly round the engine.
  const pods = (near ? [0.16, 0, -0.25, -0.5, -0.72, -0.92, -1.1, -1.28, -1.46, -1.66, -1.9] : [0.16, -0.5, -0.95, -1.3, -1.9]).map((z) => thin(podRow(z), [0, 1, 3, 5, 7, 8]));
  for (const p of pods[0]) p[2] += (0.6 - p[1]) * 0.12 - Math.max(0, p[0] - 0.4) * 0.18;
  loft(m, 'Paint', pods);
  // Their front is one big mouth inside a thin lip.
  const mouth: Pt[] = near ? [[0.325, 0.27], [0.43, 0.27], [0.585, 0.37], [0.668, 0.475], [0.674, 0.54], [0.645, 0.576], [0.325, 0.586]] : [[0.325, 0.27], [0.43, 0.27], [0.67, 0.475], [0.645, 0.575], [0.325, 0.585]];
  const front = pods[0];
  for (let i = 2; i < front.length; i++) m.face('Paint', [front[0], front[i - 1], front[i]], { dir: [0, 0, 1] });
  m[near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Dark', wall: 'Paint', depth: near ? 0.1 : 0.004, shape: mouth, zone: (p) => p[2] < 0.3 && p[2] > 0.02 });

  // The tail: gearbox, crash structure and rain light.
  m.hexa('Trim', [[0, 0.2, -1.86], [0.12, 0.2, -1.86], [0.1, 0.36, -1.86], [0, 0.38, -1.86], [0, 0.26, -2.3], [0.045, 0.26, -2.3], [0.045, 0.34, -2.3], [0, 0.34, -2.3]]);
  m.face('Taillight', [[0, 0.268, -2.303], [0.034, 0.268, -2.303], [0.034, 0.333, -2.303], [0, 0.333, -2.303]], { dir: [0, 0, -1] });
  m.face('Dark', podRow(-1.9), { dir: [0, 0, -1] });
  m.face('Dark', [[0, 0.3, -2.04], ...coverRow(-2.04)], { dir: [0, 0, -1] });
}

function underside(m: Mesh, near: boolean) {
  const flat = (pts: Pt[], y: number, thick: number) => {
    const p = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', p, [0, thick, 0]);
    else m.face('Trim', p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
  };
  flat([[0, 0.95], [0.17, 0.92], [0.26, 0.3], [0, 0.3]], 0.045, 0.022);
  flat([[0, 0.32], [0.3, 0.32], [0.68, 0.1], [0.73, 0], [0.73, -1.15], [0.56, -1.36], [0, -1.36]], 0.045, 0.022);
  // The diffuser: a tall middle and two lower sides.
  const [z0, z1] = [-1.36, -2.2];
  for (const [x0, x1, top] of [[0, 0.17, 0.27], [0.17, 0.52, 0.2]]) {
    m.face('Dark', [[x0, 0.05, z0], [x1, 0.05, z0], [x1, top, z1], [x0, top, z1]], { dir: [0, -1, -0.4] });
    m.face('Trim', [[x0, 0.067, z0], [x1, 0.067, z0], [x1, top + 0.014, z1], [x0, top + 0.014, z1]], { dir: [0, 1, 0.3] });
    m.face('Trim', [[x0, top, z1], [x1, top, z1], [x1, top + 0.014, z1], [x0, top + 0.014, z1]], { dir: [0, 0, -1] });
  }
  for (const [x, top] of near ? [[0.17, 0.284], [0.35, 0.21], [0.52, 0.24]] : [[0.52, 0.22]]) upright(m, near ? 'near' : 'far', 'Trim', x, [[z0, 0.05], [z1, 0.105], [z1, top], [z0, 0.08]], 0.012);
}

function wings(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  // In front: a main plane that dips under the nose, two flaps over it, and a bridge that arches over the nose.
  blade(m, near, [[0, [2.47, 0.105], [2.3, 0.108], [2.1, 0.145]], [0.15, [2.45, 0.112], [2.28, 0.115], [2.08, 0.155]], [0.32, [2.36, 0.172], [2.2, 0.178], [2.02, 0.222]], [0.48, [2.31, 0.207], [2.16, 0.21], [1.98, 0.252]], [0.705, [2.26, 0.205], [2.12, 0.21], [1.95, 0.25]]], 0.018, 'Paint2', 'Dark');
  blade(m, near, [[0.13, [2.11, 0.175], [1.98, 0.205], [1.9, 0.235]], [0.32, [2.05, 0.246], [1.92, 0.288], [1.82, 0.33]], [0.48, [2.01, 0.278], [1.88, 0.322], [1.78, 0.366]], [0.705, [1.98, 0.276], [1.86, 0.316], [1.77, 0.352]]], 0.01, 'Paint', 'Dark');
  blade(m, near, [[0.24, [1.9, 0.318], [1.72, 0.37]], [0.44, [1.82, 0.372], [1.64, 0.44]], [0.56, [1.81, 0.372], [1.7, 0.42]], [0.705, [1.8, 0.365], [1.72, 0.395]]], 0.008, 'Paint', 'Dark');
  blade(m, near, [[0, [2.23, 0.425], [2.08, 0.445]], [0.12, [2.23, 0.419], [2.08, 0.439]], [0.28, [2.23, 0.386], [2.07, 0.404]], [0.44, [2.23, 0.368], [2.05, 0.388]], [0.705, [2.21, 0.385], [2.03, 0.405]]], 0.01, 'Paint2', 'Paint2');
  // Its end plates, with a foot and a small fin outside.
  upright(m, detail, 'Paint2', 0.712, [[2.29, 0.15], [2.26, 0.34], [2.18, 0.405], [1.78, 0.42], [1.71, 0.4], [1.71, 0.13]], 0.014);
  sheet(m, near, 'Paint2', [[[0.72, 0.135, 2.24], [0.72, 0.135, 1.71]], [[0.79, 0.15, 2.1], [0.8, 0.15, 1.71]]], [0, 0.01, 0]);
  if (near) sheet(m, near, 'Paint2', [[[0.72, 0.3, 2.06], [0.72, 0.335, 1.8]], [[0.82, 0.32, 1.98], [0.82, 0.35, 1.8]]], [0, 0.008, 0]);
  // The nose holds the wing by two short pillars.
  upright(m, detail, 'Paint', 0.088, [[2.3, 0.21], [2.06, 0.215], [2.12, 0.12], [2.36, 0.11]], 0.014);

  // Behind: two planes that dip in the middle, tall end plates, and a lower wing.
  blade(m, near, [[0, [-1.84, 0.73], [-1.96, 0.705], [-2.17, 0.735]], [0.17, [-1.84, 0.737], [-1.96, 0.715], [-2.17, 0.742]], [0.33, [-1.84, 0.775], [-1.96, 0.751], [-2.17, 0.767]], [0.52, [-1.84, 0.785], [-1.96, 0.761], [-2.17, 0.775]]], 0.022, 'Paint2', 'Paint2');
  blade(m, near, [[0, [-2.16, 0.765], [-2.25, 0.813], [-2.34, 0.9]], [0.52, [-2.16, 0.797], [-2.25, 0.83], [-2.34, 0.9]]], 0.012, 'Paint2', 'Paint2');
  blade(m, near, [[0, [-1.98, 0.43], [-2.1, 0.43], [-2.26, 0.47]], [0.52, [-1.98, 0.43], [-2.1, 0.43], [-2.26, 0.47]]], 0.016, 'Paint2', 'Trim');
  upright(m, detail, 'Paint2', 0.528, [[-1.8, 0.685], [-1.8, 0.865], [-1.88, 0.91], [-2.4, 0.91], [-2.4, 0.4], [-2.12, 0.36], [-2, 0.44], [-1.95, 0.625]], 0.016);
  if (near) for (const k of [0, 1, 2]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.002, shape: [[-1.96, 0.845 - k * 0.028], [-2.22, 0.845 - k * 0.028], [-2.24, 0.831 - k * 0.028], [-1.98, 0.831 - k * 0.028]], zone: (p) => p[0] > 0.53 });
  // Two struts from the gearbox to the wing.
  upright(m, detail, 'Trim', 0.07, [[-1.95, 0.36], [-2.12, 0.36], [-2.1, 0.715], [-1.98, 0.715]], 0.014);
}

function winglets(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  // Fins on the nose that fan out like small horns.
  sheet(m, near, 'Paint2', [[[0.12, 0.53, 1.58], [0.18, 0.605, 1.06]], [[0.205, 0.575, 1.3], [0.31, 0.67, 1.02]]], [0, -0.01, 0]);
  // Horns on the airbox: an arm outwards and back, and a blade that stands up at its end.
  sheet(m, near, 'Paint2', [[[0.1, 0.815, -0.46], [0.1, 0.825, -0.62]], [[0.315, 0.895, -0.62], [0.315, 0.9, -0.74]]], [0, -0.012, 0]);
  upright(m, detail, 'Paint2', 0.32, [[-0.6, 0.875], [-0.66, 0.99], [-0.74, 1.035], [-0.78, 1.03], [-0.77, 0.885]], 0.012);

  // Behind the front wheels: a tall board, and a lower one outside it that runs on along the sidepod's foot.
  const board = (pts: [x: number, z: number, low: number, high: number][], thick: number) => sheet(m, near, 'Paint', pts.map(([x, z, b, t]): P[] => [[x, b, z], [x, t, z + 0.02]]), [thick, 0, 0]);
  board([[0.36, 0.98, 0.1, 0.4], [0.42, 0.74, 0.07, 0.42], [0.53, 0.5, 0.07, 0.4]], -0.012);
  board([[0.5, 0.86, 0.06, 0.22], [0.58, 0.58, 0.06, 0.27], [0.68, 0.32, 0.06, 0.25], [0.735, 0.1, 0.06, 0.15]], -0.012);
  // A vane that bows out from the floor to the sidepod's shoulder.
  sheet(m, near, 'Paint', [[[0.7, 0.07, 0.16], [0.715, 0.07, 0.04]], [[0.765, 0.27, 0.27], [0.775, 0.27, 0.17]], [[0.77, 0.46, 0.28], [0.775, 0.46, 0.18]], [[0.71, 0.6, 0.2], [0.72, 0.605, 0.08]]], [-0.012, -0.004, 0]);

  // Chimneys on the sidepods, with a winglet.
  const ring = (y: number, z: number, x: number, w: number, l: number): P[] => [[x - w, y, z + l * 0.3], [x, y, z + l], [x + w, y, z + l * 0.3], [x + w * 0.8, y, z - l], [x - w * 0.8, y, z - l]];
  const [foot, head] = [ring(0.48, -0.58, 0.61, 0.06, 0.2), ring(0.715, -0.78, 0.665, 0.042, 0.12)];
  for (const p of head) p[1] -= (p[2] + 0.78) * 0.3;
  foot.forEach((p, k) => m.face('Paint', [p, foot[(k + 1) % 5], head[(k + 1) % 5], head[k]], { from: [0.635, 0.6, -0.68] }));
  m.face('Dark', head, { dir: [0, 1, 0] });
  blade(m, near, [[0.685, [-0.62, 0.62], [-0.8, 0.665]], [0.79, [-0.68, 0.61], [-0.82, 0.665]]], 0.01, 'Paint2', 'Paint2');

  // The flaps ahead of the rear wheels: a scoop that sweeps up and out, two more layers above it, and a side plate.
  blade(m, near, [[0.27, [-1.02, 0.4], [-1.22, 0.41], [-1.42, 0.5]], [0.52, [-1.0, 0.33], [-1.2, 0.34], [-1.41, 0.5]], [0.75, [-1.0, 0.31], [-1.18, 0.32], [-1.4, 0.5]]], 0.012, 'Paint', 'Paint');
  blade(m, near, [[0.42, [-1.08, 0.52], [-1.34, 0.6]], [0.75, [-1.06, 0.5], [-1.34, 0.6]]], 0.01, 'Paint2', 'Paint2');
  if (near) blade(m, near, [[0.46, [-1.24, 0.61], [-1.42, 0.67]], [0.75, [-1.24, 0.61], [-1.42, 0.67]]], 0.01, 'Paint2', 'Paint2');
  upright(m, detail, 'Paint', 0.756, [[-0.99, 0.34], [-1.05, 0.46], [-1.18, 0.585], [-1.32, 0.67], [-1.44, 0.685], [-1.44, 0.46], [-1.34, 0.345], [-1.2, 0.285], [-1.06, 0.28]], 0.014);
}

function details(m: Mesh, near: boolean) {
  suspension(m, near ? 'near' : 'far', LATE_2000S);
  if (!near) {
    box(m, 'Dark', [0.06, 1.118, -0.52], [0.06, 0.012, 0.05]);
    m.face('Trim', [[0.012, 1, -0.46], [0.012, 1, -0.6], [0.012, 1.11, -0.57], [0.012, 1.11, -0.48]], { dir: [1, 0, 0] });
    return;
  }
  // Mirrors on thin stalks.
  rod(m, 'Trim', [0.24, 0.63, 0.42], [0.4, 0.71, 0.4], 0.016, 0.006);
  const end = (z: number, w: number, h: number): P[] => [[0.43 - w, 0.72 - h, z], [0.43 + w, 0.72 - h, z], [0.43 + w, 0.72 + h, z], [0.43 - w, 0.72 + h, z]];
  m.hexa('Paint2', [...end(0.45, 0.06, 0.016), ...end(0.37, 0.085, 0.032)]);
  m.face('Dark', end(0.367, 0.074, 0.024), { dir: [0, 0, -1] });
  // The camera on the airbox, like a T.
  m.hexa('Trim', [[0, 1, -0.46], [0.014, 1, -0.46], [0.014, 1, -0.6], [0, 1, -0.6], [0, 1.11, -0.48], [0.012, 1.11, -0.48], [0.012, 1.11, -0.57], [0, 1.11, -0.57]]);
  m.hexa('Dark', [[0, 1.105, -0.44], [0.13, 1.107, -0.45], [0.13, 1.128, -0.45], [0, 1.135, -0.44], [0, 1.108, -0.6], [0.13, 1.11, -0.59], [0.13, 1.12, -0.59], [0, 1.125, -0.6]]);
}

export function late2000s(detail: Detail): Node[] {
  const near = detail === 'near';
  const half = new Mesh();
  body(half, near);
  underside(half, near);
  wings(half, near);
  winglets(half, near);
  details(half, near);
  const m = half.mirrored();
  driver(m, detail, { x: 0, y: 0.71, z: -0.06 });
  return assemble(m, detail, LATE_2000S);
}
