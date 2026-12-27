import { curve, type Line } from '../lmp900/body';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';
import { EARLY_90S as ERA } from './eras';
import { assemble, box, driver, plane, rod, skin, suspension, upright, type Section } from './parts';

/**
 * A single seater of about 1991. It is nobody's car: a style drawn from Luke's pictures of the Ferrari F1-90, the McLaren of
 * 1990, the Williams FW14B and the Ferrari of 1993. Lines are [z, value] from front to rear.
 */
const NOSE: Record<'top' | 'foot' | 'half', Line> = {
  top: [[2.21, 0.13], [2.17, 0.166], [2.08, 0.2], [1.9, 0.265], [1.5, 0.42], [1.05, 0.575], [0.8, 0.632], [0.62, 0.652], [0.3, 0.655], [-0.06, 0.66], [-0.3, 0.6]],
  foot: [[2.21, 0.098], [2.17, 0.08], [2.08, 0.07], [1.9, 0.075], [1.5, 0.12], [1.05, 0.115], [0.7, 0.07], [-0.3, 0.07]],
  half: [[2.21, 0.022], [2.17, 0.056], [2.08, 0.084], [1.9, 0.105], [1.5, 0.137], [1.05, 0.186], [0.7, 0.243], [0.4, 0.278], [0, 0.29], [-0.3, 0.29]],
};
/** Round the nose from its foot to its top: [how far out, how high], as shares. */
const ROUND: Pt[] = [[0, 0], [0.8, 0], [0.96, 0.18], [1, 0.52], [0.9, 0.78], [0.6, 0.945], [0, 1]];
const NOSE_AT = [2.21, 2.17, 2.08, 1.9, 1.7, 1.5, 1.27, 1.05, 0.88, 0.74, 0.62, 0.52, 0.38, 0.2, 0.05, -0.08, -0.3];
const NOSE_FAR = [2.21, 2.08, 1.5, 1.05, 0.62, 0.2, -0.08, -0.3];
/** The opening for the driver: half its width along the car. */
const OPEN: Line = [[0.62, 0.075], [0.52, 0.155], [0.38, 0.192], [0.2, 0.205], [0.05, 0.205], [-0.08, 0.19]];
const SEAT = { x: 0, y: 0.712, z: 0.07 };

/** The engine cover, from the airbox to the tail: five points from its foot to its spine, as lines along the car. */
const COVER_AT = [-0.09, -0.2, -0.36, -0.55, -0.75, -1, -1.25, -1.5, -1.75, -1.95];
const COVER_FAR = [-0.09, -0.36, -0.75, -1.25, -1.95];
const COVER: [x: Line, y: Line][] = [
  [[[-0.09, 0.262], [-0.4, 0.29], [-0.75, 0.27], [-1.25, 0.2], [-1.6, 0.14], [-1.95, 0.085]], [[-0.09, 0.6], [-0.4, 0.49], [-0.75, 0.43], [-1.25, 0.36], [-1.6, 0.31], [-1.95, 0.27]]],
  [[[-0.09, 0.165], [-0.4, 0.21], [-0.75, 0.2], [-1.25, 0.145], [-1.6, 0.1], [-1.95, 0.07]], [[-0.09, 0.69], [-0.4, 0.645], [-0.75, 0.59], [-1.25, 0.49], [-1.6, 0.415], [-1.95, 0.345]]],
  [[[-0.09, 0.104], [-0.4, 0.122], [-0.75, 0.108], [-1.25, 0.08], [-1.6, 0.065], [-1.95, 0.05]], [[-0.09, 0.79], [-0.4, 0.775], [-0.75, 0.728], [-1.25, 0.58], [-1.6, 0.475], [-1.95, 0.378]]],
  [[[-0.09, 0.101], [-0.4, 0.088], [-0.75, 0.056], [-1.25, 0.04], [-1.6, 0.035], [-1.95, 0.03]], [[-0.09, 0.905], [-0.4, 0.89], [-0.75, 0.808], [-1.25, 0.63], [-1.6, 0.508], [-1.95, 0.395]]],
  [[[-0.09, 0.064], [-0.4, 0.047], [-0.75, 0.024], [-1.95, 0.014]], [[-0.09, 0.967], [-0.22, 0.978], [-0.4, 0.945], [-0.75, 0.838], [-1.25, 0.652], [-1.6, 0.522], [-1.95, 0.402]]],
  [[[-0.09, 0], [-1.95, 0]], [[-0.09, 0.988], [-0.22, 0.996], [-0.4, 0.96], [-0.75, 0.844], [-1.25, 0.655], [-1.6, 0.524], [-1.95, 0.403]]],
];

/**
 * The sidepod: a walk round it from the mouth to the tail. Where its edge is, the foot and the edge's height there, and
 * the place beside the body that its top runs in to.
 */
type Stop = [x: number, z: number, foot: number, edge: number, innerX: number, innerZ: number, innerY: number];
const POD: Stop[] = [
  [0.45, 0.6, 0.1, 0.535, 0.24, 0.74, 0.575],
  [0.545, 0.565, 0.085, 0.53, 0.25, 0.62, 0.575],
  [0.62, 0.48, 0.075, 0.522, 0.25, 0.47, 0.57],
  [0.668, 0.33, 0.07, 0.514, 0.25, 0.32, 0.565],
  [0.694, 0.08, 0.07, 0.505, 0.25, 0.08, 0.56],
  [0.698, -0.26, 0.07, 0.49, 0.25, -0.26, 0.545],
  [0.672, -0.58, 0.07, 0.468, 0.24, -0.55, 0.52],
  [0.596, -0.86, 0.08, 0.44, 0.2, -0.8, 0.487],
  [0.468, -1.12, 0.095, 0.405, 0.16, -1.04, 0.445],
  [0.325, -1.4, 0.115, 0.365, 0.12, -1.33, 0.4],
  [0.205, -1.7, 0.14, 0.32, 0.08, -1.65, 0.345],
];

const FRONT_WING: { root: Section; tip: Section }[] = [
  { root: [0.05, 0.088, 2.075, 0.24, 0.03, 0.05], tip: [0.695, 0.088, 2.055, 0.24, 0.03, 0.05] },
  { root: [0.09, 0.115, 1.855, 0.15, 0.014, 0.3], tip: [0.695, 0.115, 1.85, 0.22, 0.016, 0.42] },
];
const FRONT_PLATE: Pt[] = [[2.085, 0.03], [2.075, 0.105], [1.95, 0.145], [1.78, 0.2], [1.6, 0.262], [1.44, 0.285], [1.4, 0.262], [1.415, 0.03]];
const REAR_WING: { at: Section; near?: true }[] = [
  { at: [0.49, 0.895, -1.77, 0.29, 0.04, 0.16] },
  { at: [0.49, 0.945, -2.02, 0.16, 0.022, 0.24] },
  { at: [0.49, 0.565, -1.86, 0.2, 0.026, 0.14] },
  { at: [0.49, 0.598, -2.035, 0.11, 0.016, 0.42], near: true },
];
const REAR_PLATE: Pt[] = [[-1.745, 0.86], [-1.75, 0.955], [-1.79, 0.985], [-2.195, 1], [-2.2, 0.62], [-2.15, 0.43], [-1.83, 0.42], [-1.77, 0.52]];

function nose(m: Mesh, near: boolean): void {
  const [top, foot, half, open] = [NOSE.top, NOSE.foot, NOSE.half, OPEN].map((l) => curve(l));
  const inside = (z: number) => z <= OPEN[0][0] && z >= OPEN[OPEN.length - 1][0];
  const shape = near ? ROUND : [ROUND[0], ROUND[1], ROUND[3], ROUND[4], ROUND[5], ROUND[6]];
  const last = shape.length - 1;
  const at = near ? NOSE_AT : NOSE_FAR;
  const rows = at.map((z) =>
    shape.map(([out, up], k): P => {
      // Round the opening the top stops at its rim.
      if (inside(z) && k === last) return [open(z), top(z) + 0.004, z];
      if (inside(z) && k === last - 1) return [Math.max(open(z) + 0.022, 0.6 * half(z)), foot(z) + 0.965 * (top(z) - foot(z)), z];
      return [out * half(z), foot(z) + up * (top(z) - foot(z)), z];
    }));
  skin(m, rows, ([x, y, z]) => [x, y - (foot(z) + top(z)) / 2, z > 2.1 ? 0.12 : 0], (_, k) => (k === 0 ? 'Trim' : 'Paint'));
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  // Ahead of the opening the row in the middle steps out to the rim: close the gap in front of it.
  const lip = at.filter(inside);
  const rim = lip.map((z): P => [open(z), top(z) + 0.004, z]);
  const before = at[at.indexOf(lip[0]) - 1];
  m.tri('Paint', [0, top(before), before], rim[0], [0, top(lip[0]) + 0.004, lip[0]], { dir: [0, 1, 0] });
  const deep = rim.map(([x, , z]): P => [x, 0.38, z]);
  skin(m, [rim, deep], ([x]) => [-x, 0, 0], () => 'Dark');
  m.face('Dark', [rim[0], deep[0], [0, 0.38, lip[0]], [0, top(lip[0]) + 0.004, lip[0]]], { dir: [0, 0, -1] });
  skin(m, [deep, deep.map(([, y, z]): P => [0, y, z])], () => [0, 1, 0], () => 'Dark');
  if (!near) return;
  // The screen: low and dark, round the front of the opening.
  const foots: P[] = [[0, 0.652, 0.665], [0.1, 0.65, 0.625], [0.175, 0.645, 0.51], [0.212, 0.65, 0.33]];
  const heads: P[] = [[0, 0.718, 0.585], [0.088, 0.714, 0.55], [0.158, 0.7, 0.44], [0.2, 0.665, 0.3]];
  skin(m, [foots, heads], ([x, , z]) => [x, 0.3, z - 0.2], () => 'Glass');
  skin(m, [foots, heads].map((r) => r.map(([x, y, z]): P => [Math.max(0, x - 0.004), y, z - 0.004])), ([x, , z]) => [-x, 0, 0.2 - z], () => 'Dark');
}

function cover(m: Mesh, near: boolean): void {
  const lines = COVER.map(([x, y]) => [curve(x), curve(y)]);
  const keep = near ? [0, 1, 2, 3, 4, 5] : [0, 2, 3, 5];
  const rows = (near ? COVER_AT : COVER_FAR).map((z) => keep.map((k): P => [lines[k][0](z), lines[k][1](z), z]));
  skin(m, rows, ([x, , z]) => [x + 0.02, 0.35, z > -0.2 ? 0 : -0.05], () => 'Paint');
  const end = rows[rows.length - 1];
  m.face('Trim', [...end, [0, end[0][1], end[0][2]]], { dir: [0, 0, -1] });
  // The mouth of the airbox: a thick painted lip round a deep dark hole, over the headrest.
  const mouth = rows[0].slice(near ? 2 : 1);
  const [z, sill] = [rows[0][0][2], mouth[0][1]];
  const c = 0.885;
  if (near) {
    box(m, 'Dark', [0.05, 0.69, z + 0.015], [0.05, 0.07, 0.02]);
    const hole = mouth.map(([x, y]): P => [x * 0.82, c + (y - c) * 0.84, z - 0.004]);
    const back = hole.map(([x, y]): P => [x * 0.8, c - 0.02 + (y - c) * 0.8, z - 0.2]);
    skin(m, [mouth, hole], () => [0, 0, 1], () => 'Paint');
    skin(m, [hole, back], ([x, y]) => [-x, c - y, 0], () => 'Dark');
    m.face('Paint', [[0, sill, z], mouth[0], hole[0], [0, hole[0][1], z - 0.004]], { dir: [0, 0, 1] });
    m.face('Dark', [[0, hole[0][1], z - 0.004], hole[0], back[0], [0, back[0][1], z - 0.2]], { dir: [0, 1, 0] });
    m.face('Dark', [[0, back[0][1], z - 0.2], ...back], { dir: [0, 0, 1] });
  } else m.face('Dark', [[0, sill, z], ...mouth], { dir: [0, 0, 1] });
  const low = rows[0].slice(0, near ? 3 : 2);
  m.face('Paint', [[0, low[0][1], z], ...low, [0, sill, z]], { dir: [0, 0, 1] });
}

function pod(m: Mesh, near: boolean): void {
  const stops = near ? POD : [0, 2, 4, 6, 8, 10].map((i) => POD[i]);
  /** From the foot, up the side, round the edge and over the top. */
  const rows = stops.map(([x, z, foot, edge, ix, iz, iy]): P[] => {
    const inward = Math.hypot(ix - x, iz - z);
    const step = (by: number, y: number): P => [x + ((ix - x) * by) / inward, y, z + ((iz - z) * by) / inward];
    const side: P[] = near ? [step(0.03, foot), step(0.004, foot + 0.09), step(0, foot + (edge - foot) * 0.6), step(0.008, edge - 0.035), step(0.035, edge)] : [step(0.02, foot), step(0, edge - 0.03), step(0.035, edge)];
    return [...side, ...(near ? [step(inward * 0.55, edge + (iy - edge) * 0.62)] : []), [ix, iy, iz]];
  });
  const sides = near ? 4 : 2;
  const out = (i: number): P => {
    const [a, b] = [stops[i], stops[i + 1]];
    return [a[1] - b[1], 0.05, b[0] - a[0]];
  };
  for (let i = 1; i < rows.length; i++) skin(m, [rows[i - 1], rows[i]], ([, y]) => (y > 0 ? out(i - 1) : [0, 1, 0]), (_, k) => (k < sides ? 'Paint' : undefined));
  skin(m, rows, () => [0, 1, 0], (_, k) => (k >= sides ? 'Paint' : undefined));
  // The mouth: a dark hole between the body and the painted front of the pod, under a painted lip.
  const first = rows[0];
  const lipEnd = first.slice(sides);
  const under = lipEnd.map(([x, y, z]): P => [x, y - 0.045, z - 0.01]);
  skin(m, [lipEnd, under], () => [0, 0, 1], () => 'Paint');
  const wall = first.slice(0, sides + 1).map(([x, y, z], k): P => [x - 0.03, k === sides ? y - 0.045 : y, z - 0.02]);
  skin(m, [first.slice(0, sides + 1), wall], () => [-0.4, 0, 1], () => 'Paint');
  const back = 0.34;
  skin(m, [wall, wall.map(([x, y]): P => [x - 0.03, y, back])], () => [-1, 0, 0], () => 'Dark');
  skin(m, [under, under.map(([x, y]): P => [x, y - 0.02, back])], () => [0, -1, 0], () => 'Dark');
  m.face('Dark', [[0.2, 0.07, back], [0.42, 0.07, back], [0.42, 0.52, back], [0.2, 0.52, back]], { dir: [0, 0, 1] });
  const last = rows[rows.length - 1];
  m.face('Trim', [...last, [last[last.length - 1][0], last[0][1], last[0][2]]], { dir: [0, 0, -1] });
  if (!near) return;
  // Two long slots let the heat out ahead of the rear wheel.
  for (const y of [0.225, 0.325]) m.inlay({ axis: 0, shape: [[-0.3, y], [-0.32, y + 0.058], [-0.58, y + 0.058], [-0.6, y]], mat: 'Dark', depth: 0.035, wall: 'Dark', on: ['Paint'] });
}

function floor(m: Mesh, near: boolean): void {
  // The flat floor: its edge shows under the pods.
  const edge: Pt[] = [[0.17, 1.02], [0.22, 0.72], [0.5, 0.62], [0.63, 0.53], [0.7, 0.33], [0.72, 0.05], [0.72, -0.4], [0.7, -0.72], [0.585, -1.02], [0.56, -1.3]];
  const [y0, y1] = [0.04, 0.072];
  for (let i = 1; i < edge.length; i++) {
    const [[x0, z0], [x1, z1]] = [edge[i - 1], edge[i]];
    m.face('Trim', [[0, y1, z0], [x0, y1, z0], [x1, y1, z1], [0, y1, z1]], { dir: [0, 1, 0] });
    if (near) m.face('Trim', [[x0, y0, z0], [x0, y1, z0], [x1, y1, z1], [x1, y0, z1]], { dir: [z0 - z1, 0, x1 - x0] });
    if (near) m.face('Dark', [[0, y0, z0], [x0, y0, z0], [x1, y0, z1], [0, y0, z1]], { dir: [0, -1, 0] });
  }
  m.face('Trim', [[0, y0, 1.02], [0.17, y0, 1.02], [0.17, y1, 1.02], [0, y1, 1.02]], { dir: [0, 0, 1] });
  // The diffuser climbs between the rear wheels.
  const [out, z0, z1] = [0.5, -1.3, -2.02];
  m.face('Trim', [[0, y1, z0], [0.56, y1, z0], [out, 0.27, z1], [0, 0.27, z1]], { dir: [0, 1, 0] });
  m.face('Dark', [[0, y0, z0], [0.56, y0, z0], [out, 0.25, z1], [0, 0.25, z1]], { dir: [0, -1, -0.3] });
  if (near) {
    m.face('Trim', [[0, 0.25, z1], [out, 0.25, z1], [out, 0.27, z1], [0, 0.27, z1]], { dir: [0, 0, -1] });
    for (const x of [0.17, 0.335, out]) upright(m, 'near', 'Trim', x, [[z0 - 0.05, 0.045], [z0 - 0.05, 0.075], [z1, 0.262], [z1, 0.07]], 0.012);
  }
  // The gearbox with the rain light, and the exhausts over the diffuser.
  const ring = (z: number, x: number, low: number, high: number): P[] => [[0, low, z], [x, low, z], [x, high - 0.03, z], [x * 0.6, high, z], [0, high, z]];
  const rows = near ? [ring(-1.25, 0.15, 0.09, 0.4), ring(-1.85, 0.1, 0.17, 0.38), ring(-2.1, 0.07, 0.22, 0.36)] : [ring(-1.25, 0.15, 0.09, 0.4), ring(-2.1, 0.07, 0.22, 0.36)];
  skin(m, rows, ([x, y]) => [x, y - 0.27, 0], () => 'Trim');
  m.face('Trim', rows[rows.length - 1], { dir: [0, 0, -1] });
  m.face('Taillight', [[0, 0.25, -2.102], [0.042, 0.25, -2.102], [0.042, 0.335, -2.102], [0, 0.335, -2.102]], { dir: [0, 0, -1] });
  if (!near) return;
  const pipe = (z: number, x: number, y: number, r = 0.036) => Array.from({ length: 9 }, (_, k): P => [x + r * Math.cos((k * Math.PI) / 4), y + r * Math.sin((k * Math.PI) / 4), z]);
  const pipes = [pipe(-1.5, 0.2, 0.215), pipe(-1.93, 0.21, 0.305)];
  skin(m, pipes, ([x, y, z]) => [x - 0.205, y - (0.215 + ((-1.5 - z) / 0.43) * 0.09), 0], () => 'Steel');
  m.face('Dark', pipes[1], { dir: [0, 0, -1] });
}

function wings(m: Mesh, detail: Detail): void {
  const near = detail === 'near';
  for (const { root, tip } of FRONT_WING) plane(m, detail, 'Paint2', 'Trim', root, tip);
  upright(m, detail, 'Paint2', 0.703, FRONT_PLATE);
  if (near) {
    // The foot of the plate turns out.
    m.plate('Trim', [[0.7, 0.03, 2.07], [0.735, 0.03, 1.95], [0.745, 0.03, 1.56], [0.7, 0.03, 1.42]], [0, 0.012, 0]);
  }
  for (const { at, near: only } of REAR_WING) if (near || !only) plane(m, detail, 'Paint2', 'Trim', [0, ...(at.slice(1) as [number, number, number, number, number])], at);
  upright(m, detail, 'Paint2', 0.5, REAR_PLATE);
  // The posts that carry it from the gearbox.
  upright(m, detail, 'Trim', 0.06, [[-1.86, 0.34], [-1.9, 0.88], [-2.02, 0.9], [-2.05, 0.34]], 0.014);
}

function trimmings(m: Mesh): void {
  // The mirrors on their stalks, and the shelf they stand on.
  rod(m, 'Paint2', [0.25, 0.61, 0.5], [0.37, 0.695, 0.47], 0.012, 0.008);
  const shell = (z: number, by: number): P[] => [[0.32 + by, 0.665 + by, z], [0.465 - by, 0.67 + by, z], [0.465 - by, 0.732 - by, z], [0.32 + by, 0.727 - by, z]];
  m.hexa('Paint2', [...shell(0.45, 0), ...shell(0.515, 0.012)]);
  m.face('Steel', shell(0.449, 0.007), { dir: [0, 0, -1] });
}

export function early90s(detail: Detail): Node[] {
  const near = detail === 'near';
  const m = new Mesh();
  nose(m, near);
  cover(m, near);
  pod(m, near);
  floor(m, near);
  wings(m, detail);
  suspension(m, detail, ERA);
  if (near) trimmings(m);
  const body = m.mirrored();
  driver(body, detail, SEAT);
  // The aerial ahead of the screen.
  if (near) box(body, 'Trim', [0, 0.69, 0.83], [0.004, 0.07, 0.005]);
  return assemble(body, detail, ERA);
}
