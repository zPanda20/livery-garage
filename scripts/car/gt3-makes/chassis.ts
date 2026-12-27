import { wheel as plainWheel } from '../class1/chassis';
import { mix, type Detail, type Mat, type Mesh, type Node, type P, type Pt } from '../mesh';

/**
 * What every GT3 car after a real make shares: the size, the wheels, the black floor with its splitter, side boards and free
 * diffuser, and the wing's blade. The size is close to the average of the real cars: 4.66 m long without the wing, 2 m wide,
 * 2.72 m between the axles. The body is each car's own, on the GT1 cars' `Shell`. The garage's own invented GT3 (`../gt3.ts`)
 * is another car, with RallyX's livery box, and has nothing to do with this one.
 */
export const SIZE = { nose: 2.36, tail: -2.3, wing: -2.42, half: 1, height: 1.24 };
export const FRONT = { z: 1.36, x: 0.835, radius: 0.345, halfWidth: 0.15, arch: 0.37 };
export const REAR = { z: -1.36, x: 0.825, radius: 0.355, halfWidth: 0.16, arch: 0.382 };
/** The underside of the paint. The floor lies below it. */
export const FLOOR = 0.11;
/** What the body needs to know of it. A car can give its own `under`, the lower edge of its paint along the car. */
export const CHASSIS = { front: FRONT, rear: REAR, well: 0.645, under: [[2, FLOOR], [-1.74, FLOOR], [-1.9, 0.18]] as Pt[], steps: 11 };
const BLADE = 0.055;
/** The wing's blade: [z, y, half its thickness], from front to rear, before it is moved. Its rear edge is the highest: GT3 wings stand steep. */
const WING: [z: number, y: number, t: number][] = [[-1.92, 1.052, 0.006], [-2.02, 1.05, 0.022], [-2.2, 1.082, 0.024], [-2.4, 1.16, 0.007]];
const WING_HALF = 0.92;

export interface Aero {
  /** The splitter's front edge from the middle outwards: [x, z]. One point has to lie at z 2.36. */
  splitter: Pt[];
  /** The top edge of the black board that stands up along the sill, seen from the left: [z, y], from front to rear. */
  sill: Pt[];
  /** The dive planes on the front corners, each a flat outline that is made a little thick. */
  dives?: P[][];
  /** The diffuser: its rear edge from the middle outwards, usually an arch that comes down at the end, and where its fins stand (x). It hangs free under the bumper. */
  diffuser: { edge: P[]; fins: number[]; from?: number };
  /** How far the wing is moved, half its width, and its supports: how far out they stand, and convex pieces of [z, y]. They may reach over the blade, like a swan's neck. */
  wing: { lift?: number; forward?: number; half?: number; mat?: Mat; support: { x: number; shapes: Pt[][] } };
  /** The wing's end plates, seen from the left: [z, y]. None reaches behind z -2.42. `trim` gives their top and rear edges another colour. */
  plate: { shape: Pt[]; mat?: Mat; trim?: Mat };
  /** The colour of the thin edges of the splitter, the side boards and the diffuser. None: black. */
  edges?: Mat;
}

/** How high the diffuser's rear edge is at a place across the car. */
function heightOf(edge: P[], x: number): number {
  const i = Math.max(1, edge.findIndex((p) => p[0] >= x));
  const [p, q] = [edge[i - 1], edge[i]];
  return p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
}

/** The splitter, the floor, the side boards, the diffuser and the wing, as the left half. */
export function underside(m: Mesh, detail: Detail, { splitter, sill, dives = [], diffuser, wing, plate, edges = 'Trim' }: Aero): void {
  const near = detail === 'near';
  const upright = (mat: Mat, x: number, shape: Pt[], thick: number) => {
    const pts = shape.map(([z, y]): P => [x, y, z]);
    if (near) m.plate(mat, pts, [thick, 0, 0]);
    else for (const dir of [1, -1]) m.face(mat, pts, { dir: [dir, 0, 0] });
  };
  /** A flat black tray, with its outer edge in another colour. `rim` of its points, from the first on, are that edge. */
  const tray = (pts: Pt[], thick: number, rim: number) => {
    const at = pts.map(([x, z]): P => [x, BLADE, z]);
    const up = (p: P): P => [p[0], p[1] + thick, p[2]];
    m.face('Trim', at.map(up), { dir: [0, 1, 0] });
    if (near) m.face('Trim', at, { dir: [0, -1, 0] });
    for (let i = 1; i < rim; i++) m.face(edges, [at[i - 1], at[i], up(at[i]), up(at[i - 1])], { from: [0, BLADE, pts[pts.length - 1][1]] });
  };
  const last = splitter[splitter.length - 1];
  tray([...splitter, [last[0], 1.76], [0, 1.76]], 0.024, splitter.length);
  // Between the wheels a board stands out under the sill, and rises to it.
  tray([[0.9, 0.95], [0.995, 0.86], [0.995, -0.93], [0.5, -0.93], [0.5, 0.95]], 0.022, 3);
  for (let i = 1; i < sill.length; i++) {
    const [[z0, y0], [z1, y1]] = [sill[i - 1], sill[i]];
    // It leans in towards its top edge.
    const board: P[] = [[0.985, BLADE + 0.02, z0], [0.985, BLADE + 0.02, z1], [0.925, y1, z1], [0.925, y0, z0]];
    m.face('Trim', board, { dir: [1, 0.6, 0] });
    if (near) m.face('Trim', [board[3], board[2], [0.86, y1, z1], [0.86, y0, z0]], { dir: [0, 1, 0] });
  }
  m.face('Trim', [[0, FLOOR - 0.03, 2.1], [0.6, FLOOR - 0.03, 2.1], [0.6, FLOOR - 0.03, -1.6], [0, FLOOR - 0.03, -1.6]], { dir: [0, -1, 0] });
  if (near) for (const outline of dives) m.plate('Trim', outline, [0, 0.012, 0]);

  // Nor under the nose, through the gap above the splitter.
  m.face('Dark', [[0, 0.06, 1.78], [0.93, 0.06, 1.78], [0.93, 0.2, 1.78], [0, 0.2, 1.78]], { dir: [0, 0, 1] });
  // Behind the bumper it is dark: no light comes through above the diffuser.
  m.face('Dark', [[0, 0.08, -1.86], [0.84, 0.08, -1.86], [0.84, 0.5, -1.86], [0, 0.5, -1.86]], { dir: [0, 0, -1] });
  const from = diffuser.from ?? -1.66;
  const edge = near ? diffuser.edge : diffuser.edge.filter((_, i, all) => i % 2 === 0 || i === all.length - 1);
  const start = edge.map(([x, y]): P => [x, 0.07 + (y - 0.07) * 0.2, from]);
  const up = (p: P): P => [p[0] + (p[1] < 0.12 ? 0.014 : 0), p[1] + 0.022, p[2]];
  for (let i = 1; i < edge.length; i++) {
    const [a, b, c, d] = [start[i - 1], start[i], edge[i], edge[i - 1]];
    m.face('Dark', [a, b, c, d], { dir: [-0.3, -1, -0.4] });
    m.face('Trim', [a, b, c, d].map(up), { dir: [0.6, 1, 0.1] });
    m.face(edges, [d, c, up(c), up(d)], { dir: [0, 0, -1] });
  }
  if (near) for (const x of diffuser.fins) {
    const [y, z] = [heightOf(diffuser.edge, x), diffuser.edge[0][2]];
    m.plate('Trim', [[x, 0.06, from - 0.04], [x, 0.075, z + 0.09], [x, y, z + 0.025], [x, 0.09, from - 0.04]], [0.012, 0, 0]);
  }

  const { lift = 0, forward = 0, half = WING_HALF, mat = 'Paint2', support } = wing;
  const rows = near ? WING : ([[WING[0][0], WING[0][1], 0.012], [WING[3][0], WING[3][1], 0.012]] as typeof WING);
  const at = ([z, y, t]: number[]): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]].map(([a, b, c]): P => [a, b + lift, c + forward]);
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [at(rows[i - 1]), at(rows[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face(mat, [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(rows[0]), { dir: [0, 0, 1] });
  m.face(mat, at(rows[rows.length - 1]), { dir: [0, 0, -1] });
  // The flap: a second, steeper blade along the rear edge. From behind it is what you see of the wing.
  if (near) m.plate(mat, [[0, 1.105, -2.385], [half, 1.105, -2.385], [half, 1.185, -2.412], [0, 1.185, -2.412]].map(([x, y, z]): P => [x, y + lift, z + forward]), [0, 0, -0.008]);
  upright(plate.mat ?? mat, half, plate.shape, 0.018);
  if (near && plate.trim) {
    // Its rim, seen from outside and from behind.
    const c = plate.shape.reduce(([z, y], p): Pt => [z + p[0] / plate.shape.length, y + p[1] / plate.shape.length], [0, 0] as Pt);
    const inwards = ([z, y]: Pt): Pt => [z + (c[0] - z) * 0.1, y + (c[1] - y) * 0.1];
    for (let i = 1; i < plate.shape.length; i++) {
      const [p, q] = [plate.shape[i - 1], plate.shape[i]];
      // Only the edges along the top and the rear.
      if ((p[1] + q[1]) / 2 < c[1] - 0.01 && (p[0] + q[0]) / 2 > c[0] - 0.01) continue;
      m.face(plate.trim, [p, q, inwards(q), inwards(p)].map(([z, y]): P => [half + 0.02, y, z]), { dir: [1, 0, 0] });
      m.face(plate.trim, [[half - 0.002, p[1] + 0.001, p[0] - 0.001], [half + 0.02, p[1] + 0.001, p[0] - 0.001], [half + 0.02, q[1] + 0.001, q[0] - 0.001], [half - 0.002, q[1] + 0.001, q[0] - 0.001]], { from: [half, c[1], c[0]] });
    }
  }
  for (const shape of support.shapes) upright('Trim', support.x, shape, 0.022);
}

/** A wheel with five pairs of thin spokes, dark: the same on every car. */
function wheel(detail: Detail, axle: typeof FRONT, rims: 'silver' | 'dark'): Mesh {
  const m = plainWheel(detail, axle, 0);
  const w = axle.halfWidth;
  for (let s = 0; s < (detail === 'near' ? 5 : 0); s++)
    for (const t of [1, -1]) {
      const a = (2 * Math.PI * s) / 5;
      const p = (x: number, r: number, turn: number): P => [x, r * Math.cos(a + turn * t), r * Math.sin(a + turn * t)];
      // The two arms leave the hub side by side and stand evenly round the rim.
      const [i0, i1, o0, o1] = [p(0.08, 0.055, 0.02), p(0.08, 0.055, 0.62), p(w - 0.016, 0.232, 0.27), p(w - 0.016, 0.232, 0.36)];
      m.face('Rim', [i0, o0, o1, i1], { dir: [1, 0, 0] });
      const middle = mix(mix(i0, i1, 0.5), mix(o0, o1, 0.5), 0.5);
      const behind = (q: P): P => [q[0] - 0.03, q[1], q[2]];
      for (const [q, r] of [[i0, o0], [i1, o1]]) m.face('Rim', [q, r, behind(r), behind(q)], { from: middle });
    }
  if (rims === 'silver') for (const t of m.tris) if (t.mat === 'Rim') t.mat = 'Steel';
  return m;
}

/** The finished car: the whole body, and the four wheels in their shared places. The same on every car, silver or dark. */
export function assemble(body: Mesh, detail: Detail, rims: 'silver' | 'dark' = 'dark'): Node[] {
  const [front, rear] = [FRONT, REAR].map((axle) => wheel(detail, axle, rims));
  return [
    { name: 'Body', mesh: body },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
