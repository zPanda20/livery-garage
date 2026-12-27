import { curve, type Line } from '../lmp900/body';
import { driver } from '../lmp900/chassis';
import { Mesh, normalOf, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { FRONT, REAR, wheels } from './late90sWheels';

/**
 * The late 1990s single seater: an invented car, its lines measured from Luke's pictures of 1996 to 1999. Still round, with flat
 * planes creeping in: the sides of the tub, the sidepods and the boards behind the front wheels. Lines are [z, value], front to rear.
 */
const TUB: Record<'top' | 'bottom' | 'wide' | 'edge' | 'foot', Line> = {
  top: [[2.47, 0.44], [2.42, 0.474], [2.3, 0.517], [2, 0.583], [1.6, 0.637], [1.2, 0.665], [0.78, 0.69], [0.68, 0.688], [0.5, 0.625], [0.32, 0.605], [0.12, 0.655], [-0.04, 0.715], [-0.24, 0.735]],
  bottom: [[2.47, 0.368], [2.42, 0.35], [2.3, 0.342], [1.95, 0.31], [1.6, 0.285], [1.2, 0.25], [0.85, 0.17], [0.55, 0.09], [-0.24, 0.08]],
  /** Half the width at the edge between the flat side and the round top. */
  wide: [[2.47, 0.074], [2.42, 0.098], [2.3, 0.115], [2, 0.133], [1.6, 0.152], [1.2, 0.17], [0.78, 0.225], [0.3, 0.285], [-0.08, 0.316], [-0.24, 0.3]],
  /** How high that edge lies between bottom and top. */
  edge: [[2.47, 0.55], [2.3, 0.64], [1.9, 0.74], [1.6, 0.77], [0.9, 0.78], [0.5, 0.86], [-0.1, 0.93], [-0.24, 0.95]],
  /** Half the width at the bottom, as a part of `wide`. */
  foot: [[2.47, 0.8], [2, 0.86], [1.2, 0.84], [0.5, 0.9], [-0.24, 0.95]],
};
const COVER: Record<'top' | 'spine' | 'neck' | 'neckY' | 'shoulder' | 'shoulderY', Line> = {
  top: [[-0.17, 1.005], [-0.28, 1.022], [-0.42, 1.01], [-0.7, 0.91], [-1, 0.785], [-1.3, 0.662], [-1.6, 0.55], [-1.86, 0.485]],
  /** Half the width near the top, and at the neck above the shoulders. */
  spine: [[-0.17, 0.062], [-0.42, 0.06], [-1, 0.045], [-1.86, 0.035]],
  neck: [[-0.17, 0.118], [-0.42, 0.13], [-0.8, 0.125], [-1.3, 0.095], [-1.86, 0.07]],
  neckY: [[-0.17, 0.79], [-0.42, 0.765], [-0.8, 0.705], [-1.3, 0.575], [-1.86, 0.43]],
  /** The shelf that runs back from the sides of the cockpit. */
  shoulder: [[-0.17, 0.315], [-0.5, 0.31], [-0.9, 0.262], [-1.3, 0.185], [-1.86, 0.1]],
  shoulderY: [[-0.17, 0.722], [-0.24, 0.72], [-0.5, 0.685], [-0.9, 0.612], [-1.3, 0.515], [-1.86, 0.395]],
};
const POD: Record<'out' | 'top' | 'bottom', Line> = {
  out: [[0.02, 0.655], [-0.5, 0.67], [-0.8, 0.645], [-1.05, 0.555], [-1.3, 0.4], [-1.55, 0.275], [-1.86, 0.17]],
  top: [[0.02, 0.555], [-0.5, 0.56], [-0.85, 0.54], [-1.2, 0.485], [-1.55, 0.415], [-1.86, 0.375]],
  bottom: [[0.02, 0.1], [-0.8, 0.1], [-1.15, 0.125], [-1.5, 0.19], [-1.86, 0.25]],
};
/** Where the boards behind the front wheels stand: [x, z] from above, and their height there: [bottom, top]. */
const BOARD: [Pt, Pt][] = [[[0.31, 0.92], [0.1, 0.4]], [[0.375, 0.66], [0.075, 0.415]], [[0.49, 0.36], [0.07, 0.36]], [[0.655, 0.03], [0.07, 0.17]]];

const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];

/** Rows of points across the car, front to rear, each from the outside or bottom to the middle of the top. */
function skin(m: Mesh, mat: Mat, rows: P[][]) {
  const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let i = 1; i < rows.length; i++)
    for (let k = 1; k < rows[i].length; k++) {
      const [a, b, c, d] = [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]];
      const tris: [P, P, P][] = far(a, c) <= far(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      for (const t of tris) m.tri(mat, ...t, { dir: normalOf(t) });
    }
}
const at = (z: number, pts: Pt[]): P[] => pts.map(([x, y]) => [x, y, z]);

function tubRow(z: number): P[] {
  const [top, low, wide, t, foot] = [tub.top(z), tub.bottom(z), tub.wide(z), tub.edge(z), tub.foot(z)];
  const h = top - low;
  const edge = low + h * t;
  const rise = top - edge;
  return at(z, [[0, low], [wide * foot * 0.86, low], [wide * foot, low + h * 0.1], [wide, edge], [wide * 0.9, edge + rise * 0.55], [wide * 0.6, edge + rise * 0.93], [0, top]]);
}

function coverRow(z: number): P[] {
  const [top, spine, neck, ny, sh, sy] = [cover.top(z), cover.spine(z), cover.neck(z), cover.neckY(z), cover.shoulder(z), cover.shoulderY(z)];
  return at(z, [[sh * 1.04, sy - 0.16], [sh, sy - 0.022], [sh * 0.88, sy], [neck + (sh - neck) * 0.3, sy + (ny - sy) * 0.4], [neck, ny], [spine + (neck - spine) * 0.35, ny + (top - ny) * 0.55], [spine, top - 0.028], [spine * 0.55, top - 0.006], [0, top]]);
}

function podRow(z: number): P[] {
  const [out, top, low] = [pod.out(z), pod.top(z), pod.bottom(z)];
  const inner = Math.min(0.16, out * 0.6);
  return at(z, [[inner, low], [out - 0.05, low], [out - 0.012, low + 0.035], [out, top - 0.075], [out - 0.022, top - 0.022], [out - 0.07, top], [inner, top + 0.03]]);
}

/** An upright plate, seen from the left. Far away it is only its two faces. */
function upright(m: Mesh, near: boolean, mat: Mat, x: number, shape: Pt[], thick: number) {
  const pts = shape.map(([z, y]): P => [x, y, z]);
  if (near) m.plate(mat, pts, [thick, 0, 0]);
  else for (const dir of [1, -1]) m.face(mat, pts, { dir: [dir, 0, 0] });
}
/** A blade across the car, from x0 to x1: [z, y, half its thickness] from front to rear, at either end. */
function blade(m: Mesh, near: boolean, mat: Mat, [x0, x1]: Pt, inner: number[][], outer = inner, under: Mat = 'Trim') {
  const pick = (r: number[][]) => (near ? r : [r[0], r[r.length - 1]]);
  const [a, b] = [pick(inner), pick(outer)];
  const p = (x: number, [z, y, t]: number[], s: number): P => [x, y + t * s, z];
  for (let i = 1; i < a.length; i++) for (const s of [1, -1]) m.face(s > 0 ? mat : under, [p(x0, a[i - 1], s), p(x0, a[i], s), p(x1, b[i], s), p(x1, b[i - 1], s)], { dir: [0, s, 0] });
  for (const [i, dir] of [[0, 1], [a.length - 1, -1]]) m.face(mat, [p(x0, a[i], 1), p(x1, b[i], 1), p(x1, b[i], -1), p(x0, a[i], -1)], { dir: [0, 0, dir] });
}
/** A flat rod: an arm of the suspension. */
function rod(m: Mesh, near: boolean, a: P, b: P, w = 0.022, h = 0.007) {
  if (near) m.hexa('Trim', [a, b].flatMap(([x, y, z]): P[] => [[x, y - h, z - w], [x, y - h, z + w], [x, y + h, z + w], [x, y + h, z - w]]));
  else m.face('Trim', [[a[0], a[1], a[2] - w], [a[0], a[1], a[2] + w], [b[0], b[1], b[2] + w], [b[0], b[1], b[2] - w]], { dir: [0, 1, 0] });
}

function body(m: Mesh, detail: Detail) {
  const near = detail === 'near';
  const stations = near ? [2.47, 2.455, 2.42, 2.36, 2.24, 2.08, 1.88, 1.66, 1.42, 1.18, 0.98, 0.8, 0.68, 0.58, 0.46, 0.32, 0.18, 0.04, -0.1, -0.24] : [2.47, 2.4, 2, 1.4, 0.8, 0.6, 0.3, -0.24];
  const thin = (r: P[], keep: number[]) => (near ? r : keep.map((i) => r[i]));
  const rows = stations.map((z) => thin(tubRow(z), [0, 2, 3, 5, 6]));
  skin(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  // The cockpit, with high sides round the helmet.
  const hole: Pt[] = [[0, 0.66], [0.13, 0.65], [0.185, 0.55], [0.19, 0.12], [0.165, -0.1], [0.12, -0.16], [0, -0.16]];
  const cut = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: hole, zone: (p: P) => p[1] > 0.45 };
  if (near) m.inlay({ ...cut, depth: 0.36 });
  else m.sticker({ ...cut, depth: 0.004 });

  // The airbox and the engine cover.
  const back = near ? [-0.17, -0.22, -0.32, -0.44, -0.58, -0.74, -0.92, -1.1, -1.28, -1.46, -1.66, -1.86] : [-0.17, -0.42, -1, -1.4, -1.86];
  const covers = back.map((z) => thin(coverRow(z), [0, 2, 4, 6, 8]));
  skin(m, 'Paint', covers);
  m.face('Paint', [[0, covers[0][0][1], -0.17], ...covers[0]], { dir: [0, 0, 1] });
  // Its mouth stands above the helmet; below it the head rest.
  m.face('Dark', [[0, 0.835], [0.078, 0.838], [0.07, 0.9], [0.05, 0.965], [0.025, 0.988], [0, 0.99]].map(([x, y]): P => [x, y, -0.166]), { dir: [0, 0, 1] });

  // The sidepods: upright flat sides, and a waist ahead of the rear wheels.
  const along = near ? [0.02, -0.25, -0.5, -0.7, -0.86, -1, -1.14, -1.28, -1.42, -1.6, -1.86] : [0.02, -0.6, -1, -1.4, -1.86];
  const pods = along.map((z) => thin(podRow(z), [0, 1, 3, 5, 6]));
  // Their front leans: the outside starts further back.
  for (const p of pods[0]) p[2] -= Math.max(0, p[0] - 0.3) * 0.22 + Math.max(0, 0.45 - p[1]) * 0.12;
  skin(m, 'Paint', pods);
  m.face('Paint', pods[0], { dir: [0, 0, 1] });
  m[near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Dark', wall: 'Paint', depth: near ? 0.12 : 0.004, shape: [[0.33, 0.16], [0.6, 0.16], [0.63, 0.2], [0.63, 0.47], [0.6, 0.515], [0.33, 0.53]], zone: (p) => p[2] < 0.1 && p[2] > -0.15 && p[0] > 0.1 });

  // The tail: gearbox, crash structure and rain light.
  m.hexa('Trim', [[0, 0.16, -1.8], [0.13, 0.16, -1.8], [0.12, 0.4, -1.8], [0, 0.44, -1.8], [0, 0.23, -2.1], [0.05, 0.23, -2.1], [0.05, 0.33, -2.1], [0, 0.33, -2.1]]);
  m.face('Taillight', [[0, 0.245, -2.103], [0.036, 0.245, -2.103], [0.036, 0.318, -2.103], [0, 0.318, -2.103]], { dir: [0, 0, -1] });
  m.face('Dark', podRow(-1.86), { dir: [0, 0, -1] });
}

function underside(m: Mesh, near: boolean) {
  const flat = (pts: Pt[], y: number, thick: number) => {
    const p = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', p, [0, thick, 0]);
    else m.face('Trim', p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
  };
  // A tongue under the driver's legs, then the floor as wide as the sidepods, narrow between the rear wheels.
  flat([[0, 0.98], [0.2, 0.9], [0.27, 0.35], [0, 0.35]], 0.045, 0.02);
  flat([[0, 0.4], [0.27, 0.4], [0.69, 0.02], [0.7, -0.08], [0.7, -1.18], [0.5, -1.34], [0.5, -1.4], [0, -1.4]], 0.05, 0.022);
  // The diffuser.
  const [z0, z1, out, top] = [-1.4, -2.02, 0.49, 0.25];
  m.face('Dark', [[0, 0.055, z0], [out, 0.055, z0], [out, top, z1], [0, top, z1]], { dir: [0, -1, -0.4] });
  m.face('Trim', [[0, 0.075, z0], [out, 0.075, z0], [out, top + 0.012, z1], [0, top + 0.012, z1]], { dir: [0, 1, 0.3] });
  m.face('Trim', [[0, top, z1], [out, top, z1], [out, top + 0.012, z1], [0, top + 0.012, z1]], { dir: [0, 0, -1] });
  for (const x of near ? [0.13, 0.3, out] : [out]) upright(m, near, 'Trim', x, [[z0, 0.05], [z1, 0.075], [z1, top + 0.03], [z0, 0.08]], 0.01);
}

function wings(m: Mesh, near: boolean) {
  // The front wing hangs under the nose on two pillars.
  const tip = 0.675;
  blade(m, near, 'Paint2', [0, tip], [[2.25, 0.125, 0.006], [2.19, 0.128, 0.018], [2.08, 0.122, 0.015], [1.97, 0.13, 0.004]], [[2.21, 0.095, 0.006], [2.15, 0.1, 0.018], [2.04, 0.1, 0.015], [1.93, 0.112, 0.004]]);
  // The flap leaves out the middle, where the air goes under the car.
  blade(m, near, 'Paint2', [0.15, tip], [[1.985, 0.145, 0.004], [1.9, 0.163, 0.009], [1.8, 0.19, 0.003]], [[1.955, 0.135, 0.004], [1.84, 0.185, 0.01], [1.72, 0.25, 0.003]]);
  upright(m, near, 'Paint2', tip, [[2.235, 0.06], [2.235, 0.2], [2.19, 0.265], [1.7, 0.285], [1.65, 0.265], [1.65, 0.06]], 0.014);
  if (near) m.plate('Paint2', [[tip, 0.06, 2.17], [tip + 0.06, 0.06, 2.08], [tip + 0.06, 0.06, 1.65], [tip, 0.06, 1.65]], [0, 0.01, 0]);
  upright(m, near, 'Paint', 0.078, [[2.34, 0.4], [2.02, 0.36], [1.99, 0.13], [2.18, 0.13]], 0.016);

  // The rear wing: low, with plates that reach down to the diffuser.
  const half = 0.49;
  blade(m, near, 'Paint2', [0, half], [[-1.68, 0.765, 0.006], [-1.75, 0.755, 0.02], [-1.88, 0.77, 0.017], [-1.99, 0.81, 0.004]]);
  blade(m, near, 'Paint2', [0, half], [[-1.985, 0.835, 0.005], [-2.07, 0.875, 0.012], [-2.17, 0.95, 0.004]], undefined, 'Paint2');
  blade(m, near, 'Paint2', [0, half], [[-1.9, 0.415, 0.006], [-1.98, 0.42, 0.014], [-2.13, 0.465, 0.004]]);
  upright(m, near, 'Paint2', half, [[-1.67, 0.71], [-1.67, 0.89], [-1.75, 0.965], [-2.2, 0.965], [-2.2, 0.71]], 0.016);
  upright(m, near, 'Paint2', half, [[-1.84, 0.71], [-2.2, 0.71], [-2.2, 0.36], [-1.98, 0.36]], 0.016);
}

function details(m: Mesh, near: boolean) {
  // The boards that steer the air past the sidepods: flat plates, bent twice.
  for (let i = 1; i < BOARD.length; i++) {
    const [[[x0, z0], [b0, t0]], [[x1, z1], [b1, t1]]] = [BOARD[i - 1], BOARD[i]];
    const quad: P[] = [[x0, b0, z0], [x1, b1, z1], [x1, t1, z1], [x0, t0, z0]];
    if (near) m.plate('Paint', quad, [-0.012, 0, -0.004]);
    else for (const d of [1, -1]) m.face('Paint', quad, { dir: [d, 0, 0] });
  }
  // The small wings ahead of the rear wheels.
  m.hexa('Paint', [[0.42, 0.46, -1.08], [0.64, 0.45, -1.08], [0.64, 0.464, -1.08], [0.42, 0.474, -1.08], [0.3, 0.57, -1.35], [0.64, 0.57, -1.35], [0.64, 0.58, -1.35], [0.3, 0.58, -1.35]]);
  upright(m, near, 'Paint', 0.64, [[-1.03, 0.41], [-1.05, 0.49], [-1.3, 0.64], [-1.36, 0.64], [-1.36, 0.5], [-1.2, 0.41]], 0.012);

  // Suspension: two wishbones and a push rod in front, the same behind.
  const f: P = [0.6, 0.45, FRONT.z];
  const g: P = [0.6, 0.2, FRONT.z];
  rod(m, near, [0.12, 0.54, FRONT.z + 0.13], f);
  rod(m, near, [0.16, 0.55, FRONT.z - 0.3], f);
  rod(m, near, [0.1, 0.3, FRONT.z + 0.13], g);
  rod(m, near, [0.14, 0.25, FRONT.z - 0.32], g);
  const r: P = [0.56, 0.44, REAR.z];
  const s: P = [0.56, 0.2, REAR.z];
  rod(m, near, [0.15, 0.4, REAR.z + 0.3], r);
  rod(m, near, [0.08, 0.38, REAR.z - 0.08], r);
  rod(m, near, [0.2, 0.23, REAR.z + 0.32], s);
  rod(m, near, [0.09, 0.22, REAR.z - 0.08], s);
  // The drive shaft.
  rod(m, near, [0.1, 0.32, REAR.z], [0.56, 0.33, REAR.z], 0.024, 0.02);
  if (!near) return;
  rod(m, near, [0.14, 0.57, FRONT.z - 0.02], [0.57, 0.23, FRONT.z], 0.012, 0.012);
  rod(m, near, [0.12, 0.45, FRONT.z + 0.17], [0.6, 0.37, FRONT.z + 0.13], 0.012, 0.007);
  rod(m, near, [0.14, 0.45, REAR.z + 0.1], [0.55, 0.22, REAR.z + 0.02], 0.012, 0.012);
  // Air for the front brakes.
  m.hexa('Trim', [[0.52, 0.2, 1.46], [0.58, 0.2, 1.44], [0.58, 0.4, 1.44], [0.52, 0.4, 1.46], [0.55, 0.22, 1.25], [0.62, 0.22, 1.25], [0.62, 0.42, 1.25], [0.55, 0.42, 1.25]]);
  m.face('Dark', [[0.527, 0.215, 1.4605], [0.573, 0.215, 1.4485], [0.573, 0.385, 1.4485], [0.527, 0.385, 1.4605]], { dir: [0, 0, 1] });

  // Mirrors.
  rod(m, near, [0.24, 0.62, 0.42], [0.345, 0.69, 0.42], 0.016, 0.006);
  const pod = (z: number, w: number, h: number): P[] => [[0.375 - w, 0.7 - h, z], [0.375 + w, 0.7 - h, z], [0.375 + w, 0.7 + h, z], [0.375 - w, 0.7 + h, z]];
  m.hexa('Paint2', [...pod(0.475, 0.04, 0.018), ...pod(0.39, 0.068, 0.032)]);
  m.face('Dark', pod(0.387, 0.06, 0.025), { dir: [0, 0, -1] });
  // The camera on the airbox, like a T.
  m.hexa('Trim', [[0, 1, -0.24], [0.014, 1, -0.24], [0.014, 1, -0.36], [0, 1, -0.36], [0, 1.07, -0.26], [0.012, 1.07, -0.26], [0.012, 1.07, -0.35], [0, 1.07, -0.35]]);
  m.hexa('Dark', [[0, 1.062, -0.2], [0.1, 1.066, -0.22], [0.1, 1.084, -0.22], [0, 1.09, -0.2], [0, 1.066, -0.38], [0.1, 1.07, -0.36], [0.1, 1.078, -0.36], [0, 1.084, -0.38]]);
}

export function late90s(detail: Detail): Node[] {
  const near = detail === 'near';
  const half = new Mesh();
  body(half, detail);
  underside(half, near);
  wings(half, near);
  details(half, near);
  const m = half.mirrored();
  driver(m, detail, { x: 0, y: 0.7, z: 0.07 });
  return [{ name: 'Body', mesh: m }, ...wheels(detail)];
}
