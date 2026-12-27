import { curve, type Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { EARLY_2010S } from './eras';
import { across, assemble, blade, box, driver, loft, rod, sheet, suspension, upright } from './parts';

/**
 * The early 2010s single seater: an invented car, its lines measured in Luke's pictures of 2010 to 2015. Long and narrow, with a
 * high nose on two pillars, plain sidepods without winglets, a front wing as wide as the car and a tall, narrow rear wing.
 * With `fin` its engine cover runs on as a shark fin to the rear wing; everything else is the same, so one livery fits both.
 * Lines are [z, value], front to rear.
 */
const TUB = {
  top: [[2.5, 0.44], [2.44, 0.475], [2.27, 0.525], [2, 0.58], [1.7, 0.622], [1.3, 0.642], [0.75, 0.66], [0.4, 0.685], [0.1, 0.735], [-0.2, 0.775]],
  /** How deep the hollow between the two ridges on the nose is. */
  dip: [[2.44, 0], [2.1, 0.028], [1.2, 0.032], [0.8, 0]],
  bottom: [[2.5, 0.395], [2.3, 0.39], [1.8, 0.365], [1.35, 0.325], [1.05, 0.25], [0.8, 0.13], [0.6, 0.08], [-0.2, 0.08]],
  /** Half the width at the edge between the flat side and the top, and at the bottom as a part of it. */
  wide: [[2.5, 0.105], [2.44, 0.13], [2.27, 0.15], [1.8, 0.165], [1.3, 0.182], [0.9, 0.215], [0.5, 0.26], [0.1, 0.285], [-0.2, 0.3]],
  foot: [[2.5, 0.92], [1.8, 0.8], [1.3, 0.72], [0.8, 0.7], [-0.2, 0.95]],
  /** How far the edge lies below the ridge. */
  drop: [[2.5, 0.02], [2.2, 0.035], [1.4, 0.045], [0.6, 0.055], [-0.2, 0.09]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.2, 1.005], [-0.35, 1.022], [-0.65, 1.02], [-0.88, 0.97], [-1.1, 0.875], [-1.35, 0.765], [-1.65, 0.635], [-1.95, 0.52], [-2.2, 0.445]],
  /** Half the width of the ridge on top, and at the neck above the shoulders. */
  ridge: [[-0.2, 0.052], [-0.5, 0.034], [-1, 0.02], [-2.2, 0.018]],
  neck: [[-0.2, 0.112], [-0.5, 0.112], [-1, 0.092], [-1.6, 0.07], [-2.2, 0.05]],
  neckY: [[-0.2, 0.825], [-0.55, 0.785], [-1, 0.68], [-1.5, 0.53], [-2.2, 0.375]],
  shoulder: [[-0.2, 0.3], [-0.6, 0.27], [-1, 0.22], [-1.5, 0.15], [-2.2, 0.08]],
  shoulderY: [[-0.2, 0.7], [-0.6, 0.635], [-1, 0.545], [-1.5, 0.43], [-2.2, 0.33]],
} satisfies Record<string, Line>;
const POD = {
  /** Half the width of the flat flank, and of the foot, which is cut in under its front. */
  out: [[0.36, 0.605], [0.15, 0.624], [-0.4, 0.624], [-0.7, 0.585], [-1, 0.49], [-1.3, 0.365], [-1.6, 0.25], [-2.05, 0.14]],
  foot: [[0.36, 0.4], [-0.38, 0.54], [-0.6, 0.54], [-1, 0.47], [-1.3, 0.35], [-1.6, 0.24], [-2.05, 0.13]],
  top: [[0.36, 0.64], [0, 0.632], [-0.35, 0.592], [-0.7, 0.522], [-1.1, 0.43], [-1.55, 0.35], [-2.05, 0.31]],
  bottom: [[0.36, 0.08], [-1.3, 0.08], [-1.6, 0.12], [-2.05, 0.2]],
} satisfies Record<string, Line>;
/** The upper edge of the shark fin. */
const FIN = curve([[-0.45, 1.02], [-0.9, 1.018], [-2.36, 0.985]]);

const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];

function tubRow(z: number): P[] {
  const [top, dip, low, wide, foot, drop] = [tub.top(z), tub.dip(z), tub.bottom(z), tub.wide(z), tub.foot(z), tub.drop(z)];
  return across(z, [[0, low], [wide * foot, low + (top - low) * 0.1], [wide, top - drop], [wide * 0.8, top], [wide * 0.45, top - dip], [0, top - dip]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  const row = across(z, [[c.shoulder * 1.03, c.shoulderY - 0.16], [c.shoulder, c.shoulderY - 0.02], [c.shoulder * 0.86, c.shoulderY], [c.neck + (c.shoulder - c.neck) * 0.2, c.shoulderY + (c.neckY - c.shoulderY) * 0.45], [c.neck, c.neckY], [c.ridge + (c.neck - c.ridge) * 0.62, c.neckY + (c.top - c.neckY) * 0.62], [c.ridge, c.top - 0.018], [0, c.top]]);
  // The airbox leans forward over the headrest.
  const lean = Math.max(0, 1 + (z + 0.2) / 0.3) * 0.32;
  for (const p of row) p[2] += Math.max(0, p[1] - 0.72) * lean;
  return row;
}
function podRow(z: number): P[] {
  const [out, foot, top, low] = [pod.out(z), pod.foot(z), pod.top(z), pod.bottom(z)];
  const inner = Math.min(0.24, foot * 0.7);
  const h = top - low;
  return across(z, [[inner, low], [foot, low], [foot + (out - foot) * 0.55, low + h * 0.2], [out, low + h * 0.42], [out - 0.004, top - 0.075], [out - 0.045, top - 0.016], [out - 0.13, top], [inner, top + 0.03]]);
}

function body(m: Mesh, near: boolean) {
  const thin = (r: P[], keep: number[]) => (near ? r : keep.map((i) => r[i]));
  const rows = (near ? [2.5, 2.44, 2.27, 2.08, 1.88, 1.68, 1.48, 1.28, 1.08, 0.92, 0.78, 0.62, 0.45, 0.3, 0.15, 0, -0.2] : [2.5, 2.27, 1.7, 1.1, 0.75, 0.3, -0.2]).map((z) => thin(tubRow(z), [0, 1, 2, 5]));
  loft(m, 'Paint', rows);
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
  // The cockpit.
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.68], [0.11, 0.65], [0.16, 0.54], [0.18, 0.23], [0.175, -0.03], [0.13, -0.11], [0, -0.11]] as Pt[], zone: (p: P) => p[1] > 0.5 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });

  // The airbox, and the engine cover that stays high for long and then falls to a narrow tail.
  const covers = (near ? [-0.2, -0.33, -0.5, -0.68, -0.86, -1.04, -1.24, -1.46, -1.7, -1.95, -2.2] : [-0.2, -0.65, -1.2, -2.2]).map((z) => thin(coverRow(z), [0, 2, 4, 6, 7]));
  loft(m, 'Paint', covers);
  // Its front, level by level, because it is upright below and leans above.
  const face = covers[0];
  for (let i = 1; i < face.length; i++) m.face('Paint', [[0, face[i - 1][1], face[i - 1][2]], face[i - 1], face[i], [0, face[i][1], face[i][2]]], { dir: [0, 0, 1] });
  const mouth: Pt[] = [[0, 0.842], [0.062, 0.845], [0.083, 0.87], [0.072, 0.94], [0.042, 0.987], [0, 0.992]];
  m.face('Dark', mouth.map(([x, y]): P => [x, y, -0.196 + (y - 0.72) * 0.32]), { dir: [0, 0, 1] });

  // The sidepods: a flat flank, cut in below at the front, wrapped tightly round the engine behind.
  const pods = (near ? [0.36, 0.15, -0.12, -0.38, -0.6, -0.82, -1.04, -1.26, -1.5, -1.78, -2.05] : [0.36, -0.4, -0.95, -1.4, -2.05]).map((z) => thin(podRow(z), [0, 1, 3, 4, 6, 7]));
  for (const p of pods[0]) p[2] += (p[1] - 0.6) * 0.16 - Math.max(0, p[0] - 0.4) * 0.12;
  loft(m, 'Paint', pods);
  const front = pods[0];
  for (let i = 2; i < front.length; i++) m.face('Paint', [front[0], front[i - 1], front[i]], { dir: [0, 0, 1] });
  // Their mouths are wide and low, high above the ground.
  const intake: Pt[] = near ? [[0.3, 0.37], [0.43, 0.355], [0.545, 0.41], [0.582, 0.46], [0.582, 0.56], [0.55, 0.606], [0.3, 0.618]] : [[0.3, 0.37], [0.43, 0.355], [0.582, 0.46], [0.56, 0.6], [0.3, 0.615]];
  m[near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Dark', wall: 'Paint', depth: near ? 0.1 : 0.004, shape: intake, zone: (p) => p[2] < 0.5 && p[2] > 0.22 });

  // The tail: gearbox, crash structure and rain light.
  m.hexa('Trim', [[0, 0.2, -2.0], [0.11, 0.2, -2.0], [0.09, 0.33, -2.0], [0, 0.35, -2.0], [0, 0.27, -2.48], [0.042, 0.27, -2.48], [0.042, 0.345, -2.48], [0, 0.345, -2.48]]);
  m.face('Taillight', [[0, 0.278, -2.483], [0.032, 0.278, -2.483], [0.032, 0.338, -2.483], [0, 0.338, -2.483]], { dir: [0, 0, -1] });
  m.face('Dark', podRow(-2.05), { dir: [0, 0, -1] });
  m.face('Dark', [[0, 0.17, -2.2], ...coverRow(-2.2)], { dir: [0, 0, -1] });
}

/** The shark fin: a thin plate that carries the top of the engine cover straight on to the rear wing. */
function sharkFin(m: Mesh, near: boolean) {
  const under: Pt[] = (near ? [-0.55, -0.88, -1.14, -1.38] : [-0.55, -1.38]).map((z): Pt => [z, cover.top(z) - 0.03]);
  // Then it leaves the falling cover: a deep cut-out below it (Luke), whose edge sweeps up over the wing's main plane to the flap.
  const cut: Pt[] = near ? [[-1.47, 0.735], [-1.62, 0.79], [-1.84, 0.834], [-2.3, 0.866]] : [[-1.62, 0.79], [-2.3, 0.866]];
  const low: Pt[] = [...under, ...cut];
  const high = low.map(([z]): Pt => [z, FIN(z)]);
  const [foot, head] = [0.016, 0.007];
  for (let i = 1; i < low.length; i++) {
    m.face('Paint', [[foot, low[i - 1][1], low[i - 1][0]], [foot, low[i][1], low[i][0]], [head, high[i][1], high[i][0]], [head, high[i - 1][1], high[i - 1][0]]], { dir: [1, 0, 0] });
    m.face('Paint', [[0, high[i - 1][1], high[i - 1][0]], [head, high[i - 1][1], high[i - 1][0]], [head, high[i][1], high[i][0]], [0, high[i][1], high[i][0]]], { dir: [0, 1, 0] });
    if (i >= under.length) m.face('Paint', [[0, low[i - 1][1], low[i - 1][0]], [foot, low[i - 1][1], low[i - 1][0]], [foot, low[i][1], low[i][0]], [0, low[i][1], low[i][0]]], { dir: [0, -1, -1] });
  }
  const [end, top] = [low[low.length - 1], high[high.length - 1]];
  m.face('Paint', [[0, end[1], end[0]], [foot, end[1], end[0]], [head, top[1], top[0]], [0, top[1], top[0]]], { dir: [0, 0, -1] });
}

function underside(m: Mesh, near: boolean) {
  const flat = (pts: Pt[], y: number, thick: number) => {
    const p = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', p, [0, thick, 0]);
    else m.face('Trim', p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
  };
  // The tray under the nose, and the floor.
  flat([[0, 0.98], [0.14, 0.95], [0.22, 0.4], [0, 0.4]], 0.045, 0.022);
  flat([[0, 0.42], [0.36, 0.42], [0.6, 0.3], [0.67, 0.2], [0.67, -1.3], [0.5, -1.52], [0, -1.52]], 0.045, 0.022);
  // The diffuser: one plain ramp.
  const [z0, z1, half, top] = [-1.55, -2.36, 0.49, 0.2];
  m.face('Dark', [[0, 0.05, z0], [half, 0.05, z0], [half, top, z1], [0, top, z1]], { dir: [0, -1, -0.4] });
  m.face('Trim', [[0, 0.067, z0], [half, 0.067, z0], [half, top + 0.014, z1], [0, top + 0.014, z1]], { dir: [0, 1, 0.3] });
  m.face('Trim', [[0, top, z1], [half, top, z1], [half, top + 0.014, z1], [0, top + 0.014, z1]], { dir: [0, 0, -1] });
  for (const x of near ? [0.16, 0.33, half] : [half]) upright(m, near ? 'near' : 'far', 'Trim', x, [[z0, 0.05], [z1, 0.09], [z1, top + 0.014], [z0, 0.08]], 0.012);
}

function wings(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  // In front: a plain middle, and from there out to the end plates a main plane with two flaps over it.
  blade(m, near, [[0, [2.53, 0.1], [2.36, 0.106], [2.16, 0.1]], [0.25, [2.53, 0.1], [2.36, 0.106], [2.16, 0.1]], [0.34, [2.52, 0.1], [2.34, 0.11], [2.1, 0.135]], [0.86, [2.4, 0.1], [2.22, 0.11], [2.02, 0.14]]], 0.018, 'Paint2', 'Dark');
  blade(m, near, [[0.27, [2.16, 0.14], [2.07, 0.17], [2.0, 0.19]], [0.36, [2.16, 0.155], [2.04, 0.2], [1.94, 0.235]], [0.6, [2.12, 0.158], [2.0, 0.205], [1.9, 0.245]], [0.86, [2.07, 0.158], [1.96, 0.205], [1.87, 0.245]]], 0.01, 'Paint', 'Dark');
  blade(m, near, [[0.33, [1.97, 0.235], [1.88, 0.262]], [0.45, [1.95, 0.258], [1.82, 0.318]], [0.86, [1.89, 0.258], [1.78, 0.318]]], 0.01, 'Paint2', 'Dark');
  // Its end plates, with a foot outside.
  upright(m, detail, 'Paint2', 0.868, [[2.42, 0.085], [2.41, 0.235], [2.34, 0.3], [2.1, 0.335], [1.78, 0.345], [1.74, 0.3], [1.74, 0.085]], 0.014);
  sheet(m, near, 'Paint2', [[[0.86, 0.075, 2.42], [0.86, 0.075, 1.74]], [[0.9, 0.085, 2.3], [0.9, 0.085, 1.74]]], [0, 0.01, 0]);
  // Two pillars carry the wing far below the nose.
  upright(m, detail, 'Paint', 0.118, [[2.4, 0.43], [2.14, 0.42], [2.18, 0.28], [2.24, 0.1], [2.46, 0.1], [2.44, 0.28]], 0.016);

  // Behind: a tall, narrow wing. The flap stands up steeply, and the end plates reach down to the diffuser.
  blade(m, near, [[0, [-1.96, 0.8], [-2.08, 0.775], [-2.3, 0.82]], [0.37, [-1.96, 0.8], [-2.08, 0.775], [-2.3, 0.82]]], 0.024, 'Paint2', 'Paint2');
  blade(m, near, [[0, [-2.27, 0.84], [-2.36, 0.895], [-2.43, 1.0]], [0.37, [-2.27, 0.84], [-2.36, 0.895], [-2.43, 1.0]]], 0.012, 'Paint', 'Paint');
  blade(m, near, [[0, [-2.16, 0.45], [-2.27, 0.45], [-2.42, 0.49]], [0.37, [-2.16, 0.45], [-2.27, 0.45], [-2.42, 0.49]]], 0.016, 'Paint2', 'Trim');
  upright(m, detail, 'Paint2', 0.378, [[-1.92, 0.78], [-1.92, 0.97], [-1.97, 1.005], [-2.5, 1.005], [-2.545, 0.94], [-2.545, 0.5], [-2.44, 0.3], [-2.36, 0.2], [-2.17, 0.17], [-2.13, 0.45], [-2.02, 0.68]], 0.016);
  if (near) for (const k of [0, 1, 2]) m.sticker({ axis: 0, mat: 'Dark', depth: 0.002, shape: [[-1.98, 0.955 - k * 0.028], [-2.2, 0.955 - k * 0.028], [-2.22, 0.941 - k * 0.028], [-2.0, 0.941 - k * 0.028]], zone: (p) => p[0] > 0.384 && p[1] > 0.7 });
  // Two struts from the gearbox to the wing.
  upright(m, detail, 'Trim', 0.06, [[-2.1, 0.3], [-2.26, 0.3], [-2.2, 0.765], [-2.1, 0.765]], 0.014);
}

/** Far fewer extra parts than the car before: one board and one vane on each side, and no winglets at all. */
function boards(m: Mesh, near: boolean) {
  sheet(m, near, 'Paint2', [[[0.27, 0.07, 0.92], [0.27, 0.2, 0.86]], [[0.33, 0.07, 0.7], [0.33, 0.27, 0.66]], [[0.44, 0.07, 0.5], [0.44, 0.25, 0.48]]], [-0.012, 0, 0]);
  sheet(m, near, 'Paint', [[[0.645, 0.07, 0.4], [0.65, 0.07, 0.25]], [[0.675, 0.3, 0.46], [0.682, 0.3, 0.32]], [[0.668, 0.56, 0.47], [0.675, 0.565, 0.33]], [[0.6, 0.65, 0.4], [0.605, 0.652, 0.27]]], [-0.012, -0.004, 0]);
}

function details(m: Mesh, near: boolean) {
  suspension(m, near ? 'near' : 'far', EARLY_2010S);
  if (!near) {
    box(m, 'Dark', [0.06, 1.113, -0.26], [0.06, 0.012, 0.05]);
    m.face('Trim', [[0.012, 1, -0.2], [0.012, 1, -0.34], [0.012, 1.105, -0.31], [0.012, 1.105, -0.22]], { dir: [1, 0, 0] });
    return;
  }
  // Mirrors on thin stalks beside the cockpit.
  rod(m, 'Trim', [0.24, 0.64, 0.6], [0.4, 0.735, 0.56], 0.016, 0.006);
  const end = (z: number, w: number, h: number): P[] => [[0.43 - w, 0.745 - h, z], [0.43 + w, 0.745 - h, z], [0.43 + w, 0.745 + h, z], [0.43 - w, 0.745 + h, z]];
  m.hexa('Paint2', [...end(0.61, 0.06, 0.016), ...end(0.53, 0.085, 0.03)]);
  m.face('Dark', end(0.527, 0.074, 0.022), { dir: [0, 0, -1] });
  // The camera on the airbox, like a T.
  m.hexa('Trim', [[0, 1, -0.2], [0.014, 1, -0.2], [0.014, 1, -0.34], [0, 1, -0.34], [0, 1.105, -0.22], [0.012, 1.105, -0.22], [0.012, 1.105, -0.31], [0, 1.105, -0.31]]);
  m.hexa('Dark', [[0, 1.1, -0.18], [0.13, 1.102, -0.19], [0.13, 1.123, -0.19], [0, 1.13, -0.18], [0, 1.103, -0.34], [0.13, 1.105, -0.33], [0.13, 1.115, -0.33], [0, 1.12, -0.34]]);
}

function car(detail: Detail, fin: boolean): Node[] {
  const near = detail === 'near';
  const half = new Mesh();
  body(half, near);
  if (fin) sharkFin(half, near);
  underside(half, near);
  wings(half, near);
  boards(half, near);
  details(half, near);
  const m = half.mirrored();
  driver(m, detail, { x: 0, y: 0.73, z: 0.12 });
  return assemble(m, detail, EARLY_2010S);
}
export const early2010s = (detail: Detail): Node[] => car(detail, false);
export const early2010sFin = (detail: Detail): Node[] => car(detail, true);
