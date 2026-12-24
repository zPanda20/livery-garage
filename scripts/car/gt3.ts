import { Mesh, mix, type Cut, type Mat, type Node, type P, type Pt } from './mesh';

/**
 * The studio's GT3 car: an original shape, no make. Built as its left half and mirrored.
 *
 * It has to sit inside RallyX's livery box (4.3 long, 1.95 wide, 1.65 high) with its wheels where
 * RallyX's cars have them. That is what makes a livery land in the same place on both.
 */
export const WHEEL = { radius: 0.34, x: 0.805, halfWidth: 0.14, front: 1.32, rear: -1.23 };

export type Detail = 'near' | 'far';

/** Straight lines between [z, value] points, given from front to rear. */
const along = (pts: Pt[]) => (z: number) => {
  if (z >= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [[z0, a], [z1, b]] = [pts[i - 1], pts[i]];
    if (z >= z1) return a + ((b - a) * (z0 - z)) / (z0 - z1);
  }
  return pts[pts.length - 1][1];
};

/** The lines that run the length of the body, bottom to top: widest line, shoulder, crest of the wings, edge of the bonnet and cabin, middle. */
const LINE = {
  creaseX: along([[1.72, 0.93], [1.32, 0.962], [0.95, 0.955], [0.74, 0.856], [-0.62, 0.856], [-0.84, 0.962], [-1.23, 0.97], [-1.6, 0.955], [-1.86, 0.925]]),
  creaseY: along([[1.72, 0.5], [0.74, 0.5], [-1.86, 0.6]]),
  shoulderX: along([[1.72, 0.885], [1.32, 0.932], [0.95, 0.92], [0.74, 0.846], [-0.62, 0.846], [-0.84, 0.935], [-1.23, 0.945], [-1.6, 0.93], [-1.86, 0.89]]),
  shoulderY: along([[1.72, 0.65], [1.32, 0.79], [0.95, 0.76], [0.74, 0.735], [-0.62, 0.745], [-0.84, 0.8], [-1.23, 0.868], [-1.6, 0.845], [-1.86, 0.815]]),
  crestX: along([[1.7, 0.79], [1.32, 0.825], [0.95, 0.812], [0.74, 0.79], [-0.62, 0.79], [-0.84, 0.835], [-1.23, 0.84], [-1.6, 0.82], [-1.86, 0.78]]),
  crestY: along([[1.7, 0.735], [1.32, 0.832], [0.95, 0.838], [0.6, 0.828], [-0.45, 0.845], [-0.84, 0.885], [-1.23, 0.922], [-1.6, 0.91], [-1.86, 0.905]]),
  innerX: along([[1.66, 0.58], [1.32, 0.56], [0.95, 0.6], [0.6, 0.66], [0, 0.69], [-0.6, 0.685], [-1, 0.64], [-1.3, 0.56], [-1.6, 0.48]]),
  innerY: along([[1.66, 0.7], [1.32, 0.765], [0.95, 0.812], [0.6, 0.832], [-0.6, 0.852], [-1, 0.88], [-1.6, 0.885]]),
  middleY: along([[1.66, 0.69], [1.32, 0.758], [0.95, 0.815], [0.6, 0.845], [-1, 0.882], [-1.6, 0.888]]),
};

/** One upright line of the body's skin: five points, bottom to top. */
type Column = [P, P, P, P, P];
/** The far car goes without the row that makes the lip round the wheels. */
const rowsOf = (detail: Detail) => (detail === 'near' ? [0, 1, 2, 3, 4] : [0, 2, 3, 4]);
const column = (z: number, low: P, lip: P): Column => [
  low,
  lip,
  [LINE.creaseX(z), Math.max(LINE.creaseY(z), lip[1] + 0.018), z],
  [LINE.shoulderX(z), LINE.shoulderY(z), z],
  [LINE.crestX(z), LINE.crestY(z), z],
];

const FLOOR = 0.13;
const UP = { dir: [0, 1, 0] as P };

function arch(cz: number, r: number, steps: number): Column[] {
  const start = Math.asin((FLOOR + 0.02 - WHEEL.radius) / r);
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = start + ((Math.PI - 2 * start) * k) / steps;
    const at = (radius: number, x: number): P => [x, WHEEL.radius + radius * Math.sin(a), cz + radius * Math.cos(a)];
    const lip = at(r + 0.032, 0.968 - 0.03 * (1 - Math.max(0, Math.sin(a))));
    return column(lip[2], at(r, lip[0] - 0.004), lip);
  });
}

/** Bumper columns from the middle of the car out to the corner. Rows as in `Column`. */
const NOSE: Column[] = [
  [[0, FLOOR, 2.05], [0, 0.2, 2.085], [0, 0.49, 2.075], [0, 0.6, 2.01], [0, 0.65, 1.88]],
  [[0.3, FLOOR, 2.045], [0.3, 0.2, 2.08], [0.3, 0.49, 2.07], [0.3, 0.6, 2.0], [0.3, 0.652, 1.87]],
  [[0.56, FLOOR, 1.995], [0.57, 0.2, 2.03], [0.57, 0.49, 2.015], [0.56, 0.608, 1.945], [0.55, 0.668, 1.815]],
  [[0.77, FLOOR, 1.88], [0.79, 0.2, 1.915], [0.79, 0.49, 1.9], [0.765, 0.628, 1.835], [0.725, 0.705, 1.74]],
  [[0.885, FLOOR, 1.74], [0.915, 0.2, 1.765], [0.915, 0.5, 1.755], [0.88, 0.645, 1.735], [0.79, 0.732, 1.705]],
];
const TAIL: Column[] = [
  [[0, 0.3, -1.98], [0, 0.36, -2.02], [0, 0.6, -2.035], [0, 0.82, -1.99], [0, 0.945, -2.045]],
  [[0.27, 0.3, -1.98], [0.27, 0.36, -2.015], [0.27, 0.6, -2.03], [0.27, 0.82, -1.985], [0.27, 0.945, -2.04]],
  [[0.54, 0.29, -1.95], [0.54, 0.36, -1.99], [0.54, 0.6, -2.005], [0.53, 0.82, -1.96], [0.52, 0.94, -2.01]],
  [[0.77, 0.27, -1.87], [0.78, 0.35, -1.91], [0.79, 0.6, -1.925], [0.77, 0.815, -1.89], [0.73, 0.918, -1.92]],
  [[0.905, 0.24, -1.72], [0.93, 0.33, -1.75], [0.935, 0.6, -1.76], [0.9, 0.82, -1.77], [0.785, 0.905, -1.79]],
];

function shell(m: Mesh, detail: Detail) {
  const steps = detail === 'near' ? 10 : 4;
  const rows = rowsOf(detail);
  const arches = [arch(WHEEL.front, 0.372, steps), arch(WHEEL.rear, 0.378, steps)];
  const doors = (detail === 'near' ? [0.74, 0.02, -0.62] : [0.74, -0.62]).map((z) => column(z, [0.862, FLOOR + 0.02, z], [0.866, 0.22, z]));
  const nose = detail === 'near' ? NOSE : NOSE.filter((_, i) => i !== 1);
  const tail = detail === 'near' ? TAIL : TAIL.filter((_, i) => i !== 1);
  const side = [...nose, ...arches[0], ...doors, ...arches[1], ...[...tail].reverse()];
  for (let i = 1; i < side.length; i++) {
    const [p, q] = [side[i - 1], side[i]];
    const from: P = [0, 0.45, ((p[3][2] + q[3][2]) / 2) * 0.85];
    for (let r = 1; r < rows.length; r++) m.face('Paint', [p[rows[r - 1]], q[rows[r - 1]], q[rows[r]], p[rows[r]]], { from });
  }

  // The bonnet, the ledge beside the cabin and the deck behind it.
  const top = [...arches[0], ...doors, ...arches[1]].map((c): P[] => {
    const z = c[4][2];
    const [x, y, mid] = [LINE.innerX(z), LINE.innerY(z), LINE.middleY(z)];
    const across: P[] = [[0, mid, z], [x / 2, (y + mid * 3) / 4, z], [x, y, z], c[4]];
    return detail === 'near' ? across : across.filter((_, k) => k !== 1);
  });
  for (let i = 1; i < top.length; i++)
    for (let k = 1; k < top[i].length; k++) {
      // Under the cabin nobody sees it.
      if (k < top[i].length - 1 && top[i - 1][0][2] < 0.5 && top[i][0][2] > -0.9) continue;
      m.face('Paint', [top[i - 1][k - 1], top[i][k - 1], top[i][k], top[i - 1][k]], UP);
    }
  for (const [end, row] of [[NOSE, top[0]], [TAIL, top[top.length - 1]]] as const) {
    const edge = end.map((c) => c[4]);
    if (detail === 'far') edge.splice(1, 1);
    for (let k = 1; k < row.length; k++) m.face('Paint', [edge[k - 1], row[k - 1], row[k], edge[k]], UP);
    m.tri('Paint', edge[row.length - 1], edge[row.length], row[row.length - 1], UP);
  }

  // Wheel wells and the floor.
  for (const [cz, cols] of [[WHEEL.front, arches[0]], [WHEEL.rear, arches[1]]] as const)
    for (let i = 1; i < cols.length; i++) {
      const [p, q] = [cols[i - 1][0], cols[i][0]];
      const deep = (v: P): P => [0.5, v[1], v[2]];
      const mid = mix(p, q, 0.5);
      m.face('Dark', [p, q, deep(q), deep(p)], { dir: [0, WHEEL.radius - mid[1], cz - mid[2]] });
      if (detail === 'near') m.tri('Dark', deep(p), deep(q), [0.5, WHEEL.radius, cz], { dir: [1, 0, 0] });
    }
  m.face('Trim', [[0, FLOOR, 2.05], [0.5, FLOOR, 2.0], [0.5, FLOOR, -1.75], [0, FLOOR, -1.75]], { dir: [0, -1, 0] });
  m.face('Trim', [[0.5, FLOOR, 0.98], [0.86, FLOOR, 0.98], [0.86, FLOOR, -0.88], [0.5, FLOOR, -0.88]], { dir: [0, -1, 0] });
}

/** The cabin, front to rear: [z, x and y of the roof's edge, y of the roof's middle]. It runs out into the deck as a fastback. */
const ROOF: [number, number, number, number][] = [
  [-0.04, 0.505, 1.14, 1.172],
  [-0.4, 0.52, 1.158, 1.195],
  [-0.82, 0.495, 1.115, 1.155],
  [-1.18, 0.445, 1.03, 1.066],
  [-1.5, 0.395, 0.945, 0.975],
  [-1.8, 0.36, 0.885, 0.905],
];

function cabin(m: Mesh, detail: Detail) {
  const base = (z: number): P => [LINE.innerX(z), LINE.innerY(z) - 0.015, z];
  const rows = ROOF.filter((_, i) => detail === 'near' || i % 2 === 0 || i === 5).map(([z, x, y, mid]): P[] => [[0, mid, z], [0.3, mid - 0.002, z], [x, y, z], base(z)]);
  for (let i = 1; i < rows.length; i++) {
    m.face('Paint', [rows[i - 1][3], rows[i][3], rows[i][2], rows[i - 1][2]], { dir: [1, 0.2, 0] });
    for (let k = 1; k < 3; k++) m.face('Paint', [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]], UP);
  }
  const foot: P[] = [[0, 0.822, 0.83], [0.36, 0.822, 0.79], [0.652, 0.815, 0.6]];
  const head = rows[0];
  for (let k = 1; k < 3; k++) m.face('Paint', [foot[k - 1], foot[k], head[k], head[k - 1]], { dir: [0, 1, 1] });
  m.tri('Paint', foot[2], base(0.28), head[2], { dir: [1, 0.2, 0] });
  m.tri('Paint', base(0.28), base(-0.04), head[2], { dir: [1, 0.2, 0] });

  // Laid on top, a shape doesn't cut up the paint, which keeps the far car small.
  const glass = (cut: Omit<Cut, 'mat'>) => (detail === 'near' ? m.inlay({ mat: 'Glass', depth: 0.014, ...cut }) : m.sticker({ mat: 'Glass', depth: 0.004, ...cut }));
  const inCabin = (p: P) => p[1] > 0.835 && p[0] < 0.7;
  glass({ axis: 2, shape: [[0, 0.852], [0.595, 0.857], [0.47, 1.088], [0.3, 1.108], [0, 1.11]], zone: (p) => p[2] < 0.72 && p[2] > -0.1 && inCabin(p) });
  glass({ axis: 0, shape: [[0.43, 0.868], [-0.045, 1.1], [-0.36, 1.12], [-0.5, 1.112], [-0.57, 0.882]], zone: inCabin });
  glass({ axis: 0, shape: [[-0.635, 0.888], [-0.565, 1.105], [-0.8, 1.078], [-1.06, 0.99], [-0.98, 0.905]], zone: inCabin });
  glass({ axis: 1, shape: [[0, -0.88], [0.41, -0.9], [0.35, -1.27], [0, -1.27]], zone: (p) => p[1] > 0.93 });
}

function details(m: Mesh) {
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 };
  const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -1.6 };
  const above = { axis: 1 as const };
  const side = { axis: 0 as const };

  // The face: a wide low mouth, with a tall duct at each corner that leans the other way.
  m.inlay({ ...front, mat: 'Dark', depth: 0.07, shape: [[0, 0.205], [0.5, 0.205], [0.43, 0.415], [0, 0.435]] });
  m.inlay({ ...front, mat: 'Dark', depth: 0.06, shape: [[0.59, 0.205], [0.83, 0.205], [0.8, 0.475], [0.72, 0.455]] });
  m.inlay({ ...front, mat: 'Dark', depth: 0.02, shape: [[0, 0.51], [0.26, 0.51], [0.21, 0.545], [0, 0.545]] });
  for (const y of [0.275, 0.345]) m.plate('Trim', [[0, y, 2.05], [0.48, y, 2.02], [0.48, y, 1.98], [0, y, 2.0]], [0, 0.014, 0]);

  // Lights: a dark wedge that climbs the wing, two bars of light in it.
  m.inlay({ ...front, mat: 'Dark', depth: 0.018, shape: [[0.55, 0.578], [0.83, 0.615], [0.858, 0.7], [0.72, 0.682], [0.58, 0.625]] });
  m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: [[0.585, 0.59], [0.825, 0.622], [0.83, 0.64], [0.59, 0.606]] });
  m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: [[0.7, 0.648], [0.835, 0.664], [0.842, 0.686], [0.73, 0.671]] });

  // Air out: two slanted mouths in the bonnet, three slots over each front wheel.
  m.inlay({ ...above, mat: 'Dark', depth: 0.035, shape: [[0.07, 1.36], [0.4, 1.27], [0.42, 1.12], [0.07, 1.23]], zone: (p) => p[2] > 0.9 });
  for (const z of [1.42, 1.33, 1.24]) m.inlay({ ...above, mat: 'Dark', depth: 0.02, shape: [[0.7, z], [0.875, z - 0.02], [0.875, z - 0.065], [0.7, z - 0.045]], zone: (p) => p[2] > 0.9 && p[1] > 0.7 });
  // Behind the front wheel, and the big scoop in front of the rear one.
  m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.9, 0.2], [0.77, 0.2], [0.8, 0.52], [0.875, 0.46]], zone: (p) => p[1] < 0.75 });
  m.inlay({ ...side, mat: 'Dark', depth: 0.07, shape: [[-0.655, 0.36], [-0.79, 0.4], [-0.815, 0.71], [-0.7, 0.735]], zone: (p) => p[1] < 0.85 });

  // The door: thin gaps and a handle.
  const door: Pt[] = [[0.6, 0.23], [0.63, 0.72], [-0.585, 0.735], [-0.6, 0.23]];
  const gap = (a: Pt, b: Pt, w: Pt) => m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [a, b, [b[0] + w[0], b[1] + w[1]], [a[0] + w[0], a[1] + w[1]]], zone: (p) => p[1] < 0.84 });
  gap(door[0], door[1], [0.01, 0]);
  gap(door[3], door[2], [-0.01, 0]);
  gap(door[0], door[3], [0, 0.01]);
  m.sticker({ ...side, mat: 'Trim', depth: 0.008, shape: [[-0.42, 0.69], [-0.54, 0.69], [-0.54, 0.715], [-0.42, 0.715]], zone: (p) => p[1] < 0.84 });

  // The tail: a black band with a thin light that hooks down at each end, and a mesh below.
  m.inlay({ ...rear, mat: 'Dark', depth: 0.025, shape: [[0, 0.665], [0.7, 0.665], [0.86, 0.7], [0.845, 0.805], [0, 0.805]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.01, shape: [[0.3, 0.765], [0.835, 0.765], [0.832, 0.788], [0.27, 0.788]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.01, shape: [[0.79, 0.695], [0.815, 0.7], [0.836, 0.766], [0.806, 0.766]] });
  m.inlay({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.385], [0.6, 0.385], [0.7, 0.53], [0, 0.53]] });
  m.inlay({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.79, 0.37], [0.86, 0.39], [0.875, 0.58], [0.82, 0.58]] });
  // Louvres behind the rear window, and over the rear wheels.
  for (const z of [-1.33, -1.41, -1.49, -1.57]) m.inlay({ ...above, mat: 'Dark', depth: 0.018, shape: [[0, z], [0.3, z], [0.29, z - 0.045], [0, z - 0.045]], zone: (p) => p[1] > 0.88 });
  m.inlay({ ...above, mat: 'Dark', depth: 0.02, shape: [[0.68, -1.3], [0.84, -1.28], [0.83, -1.44], [0.66, -1.46]], zone: (p) => p[1] > 0.86 && p[0] > 0.5 });

  // Things that stick out: mirrors, canards, a wiper, an aerial, tow loops, exhausts.
  m.hexa('Trim', [[0.72, 0.845, 0.36], [0.72, 0.862, 0.36], [0.72, 0.862, 0.31], [0.72, 0.845, 0.31], [0.86, 0.92, 0.36], [0.86, 0.937, 0.36], [0.86, 0.937, 0.31], [0.86, 0.92, 0.31]]);
  const pod = (x: number, h: number, z0: number, z1: number, y: number): P[] => [[x, y - h, z1], [x, y + h, z1], [x, y + h * 0.75, z0], [x, y - h * 0.75, z0]];
  m.hexa('Paint2', [...pod(0.81, 0.045, 0.43, 0.29, 0.96), ...pod(0.96, 0.036, 0.4, 0.29, 0.965)]);
  m.face('Dark', [[0.82, 0.925, 0.287], [0.95, 0.937, 0.287], [0.95, 0.993, 0.287], [0.82, 0.995, 0.287]], { dir: [0, 0, -1] });
  for (const [y, z0] of [[0.3, 1.84], [0.44, 1.8]] as const)
    m.hexa('Trim', [[0.86, y, z0], [0.86, y + 0.012, z0], [0.9, y + 0.05, z0 - 0.17], [0.9, y + 0.038, z0 - 0.17], [0.935, y, z0 - 0.04], [0.935, y + 0.012, z0 - 0.04], [0.965, y + 0.055, z0 - 0.17], [0.965, y + 0.043, z0 - 0.17]]);
  m.hexa('Trim', [[0, 0.852, 0.775], [0.016, 0.852, 0.775], [0.016, 0.866, 0.78], [0, 0.866, 0.78], [0, 1.02, 0.36], [0.012, 1.02, 0.36], [0.012, 1.034, 0.365], [0, 1.034, 0.365]]);
  m.hexa('Paint2', [[0, 1.17, -0.1], [0.12, 1.17, -0.1], [0.105, 1.235, -0.14], [0, 1.235, -0.14], [0, 1.17, -0.36], [0.08, 1.17, -0.36], [0.07, 1.2, -0.36], [0, 1.2, -0.36]]);
  m.face('Dark', [[0, 1.185, -0.106], [0.1, 1.185, -0.106], [0.09, 1.225, -0.131], [0, 1.225, -0.131]], { dir: [0, 0, 1] });
  m.plate('Accent', [[0.31, 0.445, 2.06], [0.36, 0.445, 2.055], [0.355, 0.475, 2.09], [0.315, 0.475, 2.095]], [0, 0.012, 0]);
  const ring = (r: number, k: number, z: number): P => [0.13 + r * Math.cos((k * Math.PI) / 4), 0.455 + r * Math.sin((k * Math.PI) / 4), z];
  for (let k = 0; k < 8; k++) {
    m.face('Steel', [ring(0.055, k, -1.98), ring(0.055, k + 1, -1.98), ring(0.055, k + 1, -2.075), ring(0.055, k, -2.075)], { from: [0.13, 0.455, -2.03] });
    m.face('Steel', [ring(0.042, k, -2.075), ring(0.055, k, -2.075), ring(0.055, k + 1, -2.075), ring(0.042, k + 1, -2.075)], { dir: [0, 0, -1] });
    m.tri('Dark', [0.13, 0.455, -2.06], ring(0.043, k, -2.06), ring(0.043, k + 1, -2.06), { dir: [0, 0, -1] });
  }
}

function aero(m: Mesh, detail: Detail) {
  const near = detail === 'near';
  // Splitter: a flat blade that reaches past the nose, with a small fence at each end.
  const splitter: P[] = [[0, 0.095, 2.145], [0.45, 0.095, 2.135], [0.72, 0.095, 2.04], [0.9, 0.095, 1.88], [0.955, 0.095, 1.74], [0, 0.095, 1.74]];
  if (near) m.plate('Trim', splitter, [0, 0.026, 0]);
  else m.face('Trim', splitter, UP);
  // Skirts, stepping out from the sill.
  if (!near) m.face('Trim', [[0.8, 0.13, 0.9], [0.9, 0.1, 0.88], [0.955, 0.1, -0.8], [0.8, 0.13, -0.82]], UP);
  else m.hexa('Trim', [[0.7, 0.09, 0.9], [0.9, 0.09, 0.88], [0.9, 0.115, 0.88], [0.7, 0.15, 0.9], [0.7, 0.09, -0.82], [0.955, 0.09, -0.8], [0.955, 0.115, -0.8], [0.7, 0.15, -0.82]]);
  // Diffuser.
  m.face('Trim', [[0, 0.13, -1.62], [0.62, 0.13, -1.62], [0.72, 0.3, -2.09], [0, 0.3, -2.09]], { dir: [0, -1, -0.4] });
  m.face('Trim', [[0, 0.325, -1.85], [0.8, 0.325, -1.8], [0.72, 0.325, -2.09], [0, 0.325, -2.09]], UP);
  m.face('Trim', [[0, 0.3, -2.09], [0.72, 0.3, -2.09], [0.72, 0.325, -2.09], [0, 0.325, -2.09]], { dir: [0, 0, -1] });
  m.face('Trim', [[0.62, 0.13, -1.62], [0.72, 0.3, -2.09], [0.72, 0.325, -2.09], [0.86, 0.325, -1.62]], { dir: [1, 0, 0] });
  if (near) {
    for (const x of [0.17, 0.39, 0.6]) m.plate('Trim', [[x, 0.115, -1.66], [x, 0.165, -2.09], [x, 0.31, -2.09], [x, 0.2, -1.7]], [0.013, 0, 0]);
    m.plate('Trim', [[0.955, 0.095, 1.84], [0.955, 0.095, 1.735], [0.955, 0.175, 1.735], [0.955, 0.165, 1.78]], [-0.012, 0, 0]);
  }

  // The wing hangs from two swan necks: they rise behind the rear window and hold it from above.
  const half = 0.9;
  const blade: [number, number, number][] = near
    ? [[-1.7, 1.2, 0.006], [-1.76, 1.222, 0.032], [-1.9, 1.226, 0.036], [-2.03, 1.246, 0.016]]
    : [[-1.7, 1.2, 0.02], [-2.13, 1.3, 0.02]];
  const wing = (steps: [number, number, number][], x: number) => {
    const at = ([z, y, t]: [number, number, number]): P[] => [[0, y - t, z], [x, y - t, z], [x, y, z], [0, y, z]];
    for (let i = 1; i < steps.length; i++) m.hexa('Trim', [...at(steps[i - 1]), ...at(steps[i])], 'Paint2');
  };
  wing(blade, half);
  if (near) wing([[-2.03, 1.268, 0.008], [-2.08, 1.29, 0.014], [-2.13, 1.325, 0.008]], half);
  const end: P[] = [[half, 1.09, -1.72], [half, 1.255, -1.67], [half, 1.345, -2.0], [half, 1.345, -2.145], [half, 1.09, -2.1]];
  if (near) m.plate('Paint2', end, [0.016, 0, 0]);
  else for (const dir of [1, -1]) m.face('Paint2', end.map(([x, y, z]): P => [x + 0.006, y, z]), { dir: [dir, 0, 0] });
  const neck: Pt[][] = [
    [[-1.5, 0.87], [-1.62, 0.87], [-1.63, 1.12], [-1.55, 1.12]],
    [[-1.55, 1.12], [-1.63, 1.12], [-1.72, 1.262], [-1.68, 1.31]],
    [[-1.68, 1.31], [-1.72, 1.262], [-1.8, 1.222], [-1.92, 1.226]],
  ];
  if (near) for (const s of neck) m.plate('Trim', s.map(([z, y]): P => [0.27, y, z]), [0.016, 0, 0]);
  else for (const dir of [1, -1]) m.face('Trim', [[0.27, 0.87, -1.5], [0.27, 0.87, -1.62], [0.27, 1.21, -1.8], [0.27, 1.21, -1.7]], { dir: [dir, 0, 0] });
}

/** A wheel with its outside towards +X. */
function wheel(detail: Detail): Mesh {
  const m = new Mesh();
  const { radius: R, halfWidth: w } = WHEEL;
  const n = detail === 'near' ? 18 : 8;
  const at = (x: number, r: number, k: number): P => [x, r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)];
  /** Rings from the inside of the tyre, over the tread, to the hub: [x, radius, material up to the next]. */
  const rings: [number, number, Mat][] =
    detail === 'near'
      ? [[-w, 0.2, 'Tyre'], [-w, R - 0.025, 'Tyre'], [-w + 0.02, R, 'Tyre'], [w - 0.02, R, 'Tyre'], [w, R - 0.025, 'Tyre'], [w - 0.004, 0.262, 'Rim'], [w - 0.012, 0.24, 'Dark'], [0.035, 0.225, 'Dark'], [0.035, 0, 'Dark']]
      : [[-w, R, 'Tyre'], [w, R, 'Tyre'], [w, 0.24, 'Rim'], [w, 0, 'Rim']];
  for (let i = 1; i < rings.length; i++) {
    const [[x0, r0, mat], [x1, r1]] = [rings[i - 1], rings[i]];
    const barrel = detail === 'near' && i === 7;
    for (let k = 0; k < n; k++) {
      const quad = [at(x0, r0, k), at(x1, r1, k), at(x1, r1, k + 1), at(x0, r0, k + 1)];
      const mid = mix(quad[0], quad[2], 0.5);
      m.face(mat, quad, barrel ? { dir: [0, -mid[1], -mid[2]] } : i >= rings.length - 1 ? { dir: [1, 0, 0] } : { from: [0, 0, 0] });
    }
  }
  if (detail === 'far') return m;
  // Five pairs of spokes, dished, and a centre lock.
  for (let s = 0; s < 5; s++)
    for (const off of [-0.2, 0.2]) {
      const a = (2 * Math.PI * s) / 5;
      const p = (x: number, r: number, turn: number): P => [x, r * Math.cos(a + turn), r * Math.sin(a + turn)];
      const [i0, i1, o0, o1] = [p(0.095, 0.05, off * 1.2 - 0.3), p(0.095, 0.05, off * 1.2 + 0.3), p(w - 0.014, 0.238, off - 0.075), p(w - 0.014, 0.238, off + 0.075)];
      const back = (q: P): P => [q[0] - 0.022, q[1], q[2]];
      m.face('Rim', [i0, o0, o1, i1], { dir: [1, 0, 0] });
      for (const [q, r] of [[i0, o0], [i1, o1]]) m.face('Rim', [q, r, back(r), back(q)], { from: mix(mix(i0, i1, 0.5), mix(o0, o1, 0.5), 0.5) });
    }
  for (let k = 0; k < 8; k++) {
    const c = (x: number, r: number, j: number): P => [x, r * Math.cos((j * Math.PI) / 4), r * Math.sin((j * Math.PI) / 4)];
    m.face('Rim', [c(0.09, 0.062, k), c(0.09, 0.062, k + 1), c(0.112, 0.05, k + 1), c(0.112, 0.05, k)], { from: [0, 0, 0] });
    m.tri('Rim', [0.112, 0, 0], c(0.112, 0.05, k), c(0.112, 0.05, k + 1), { dir: [1, 0, 0] });
    m.tri('Accent', [0.122, 0, 0], c(0.116, 0.028, k), c(0.116, 0.028, k + 1), { dir: [1, 0, 0] });
  }
  return m;
}

/** The mouth and the lights, drawn flat, are all the far car keeps of the details. */
function farDetails(m: Mesh) {
  const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.6 };
  m.sticker({ ...front, depth: 0.004, mat: 'Dark', shape: [[0, 0.205], [0.5, 0.205], [0.43, 0.42], [0, 0.42]] });
  m.sticker({ ...front, depth: 0.004, mat: 'Headlight', shape: [[0.58, 0.59], [0.83, 0.62], [0.84, 0.68], [0.6, 0.625]] });
  m.sticker({ axis: 2, from: -1, depth: 0.004, mat: 'Taillight', shape: [[0.3, 0.72], [0.83, 0.72], [0.83, 0.79], [0.3, 0.79]], zone: (p) => p[2] < -1.6 });
}

export function gt3(detail: Detail): Node[] {
  const body = new Mesh();
  shell(body, detail);
  cabin(body, detail);
  if (detail === 'near') details(body);
  else farDetails(body);
  aero(body, detail);
  const w = wheel(detail);
  const { x, radius, front, rear } = WHEEL;
  return [
    { name: 'Body', mesh: body.mirrored() },
    { name: 'Wheel_FL', mesh: w, at: [x, radius, front] },
    { name: 'Wheel_FR', mesh: w, at: [-x, radius, front], turned: true },
    { name: 'Wheel_RL', mesh: w, at: [x, radius, rear] },
    { name: 'Wheel_RR', mesh: w, at: [-x, radius, rear], turned: true },
  ];
}
