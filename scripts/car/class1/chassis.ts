import { Mesh, mix, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';

/**
 * What every Class 1 car shares: the size, the wheels, the flat floor with its splitter and skirts,
 * the diffuser and the wing. The size is a GT500 car's: 4.725 m long without the wing and 5.01 m with it,
 * 1.95 m wide, 1.15 m high, 2.75 m between the axles. The body in between is each make's own.
 */
export const SIZE = { nose: 2.505, tail: -2.22, wing: -2.505, half: 0.975, height: 1.15 };
export const FRONT = { z: 1.5, x: 0.81, radius: 0.34, halfWidth: 0.15, arch: 0.364 };
export const REAR = { z: -1.25, x: 0.805, radius: 0.355, halfWidth: 0.155, arch: 0.378 };
/** The underside of the body, and of the splitter and skirts below it. */
export const FLOOR = 0.1;
const BLADE = 0.055;

/** Where the wing's two necks stand on the body: a point near the deck, a little inside it. */
export interface WingFoot {
  z: number;
  y: number;
}

export function chassis(m: Mesh, detail: Detail, foot: WingFoot): void {
  const near = detail === 'near';
  splitter(m, near);
  skirts(m, near);
  diffuser(m, near);
  wing(m, near, foot);
}

function splitter(m: Mesh, near: boolean) {
  const edge: P[] = [[0, BLADE, SIZE.nose], [0.42, BLADE, 2.485], [0.74, BLADE, 2.4], [0.92, BLADE, 2.23], [0.972, BLADE, 2.0], [0.972, BLADE, 1.86], [0, BLADE, 1.86]];
  if (!near) return m.face('Trim', edge, { dir: [0, 1, 0] });
  m.plate('Trim', edge, [0, 0.022, 0]);
  // A fence at each corner, and the vane that turns the air up over the wheel.
  m.plate('Trim', [[0.972, BLADE, 2.12], [0.972, BLADE, 1.865], [0.972, 0.235, 1.865], [0.972, 0.2, 1.98]], [-0.012, 0, 0]);
}

function skirts(m: Mesh, near: boolean) {
  const [front, rear] = [FRONT.z - FRONT.arch - 0.03, REAR.z + REAR.arch + 0.03];
  const plan: P[] = [[0.6, BLADE, front], [0.93, BLADE, front], [0.972, BLADE, front - 0.12], [0.972, BLADE, rear + 0.02], [0.6, BLADE, rear]];
  if (!near) m.face('Trim', plan, { dir: [0, 1, 0] });
  else {
    m.plate('Trim', plan, [0, 0.022, 0]);
    // The upright edge of the floor, and the kick in front of the rear wheel.
    m.plate('Trim', [[0.972, BLADE, 0.72], [0.972, BLADE, rear + 0.02], [0.972, 0.2, rear + 0.02], [0.972, 0.13, rear + 0.24], [0.972, 0.11, 0.66]], [-0.012, 0, 0]);
  }
  m.face('Trim', [[0, FLOOR - 0.02, 2.2], [0.62, FLOOR - 0.02, 2.2], [0.62, FLOOR - 0.02, -1.6], [0, FLOOR - 0.02, -1.6]], { dir: [0, -1, 0] });
}

function diffuser(m: Mesh, near: boolean) {
  const [y0, y1] = [0.08, 0.31];
  /** The rear edge, from the middle out: it follows the round of the bumper. */
  const edge: Pt[] = [[0, -2.2], [0.5, -2.19], [0.76, -2.13], [0.89, -2.02]];
  const end = (x: number) => {
    const i = Math.max(1, edge.findIndex(([v]) => v >= x));
    const [[xa, za], [xb, zb]] = [edge[i - 1], edge[i]];
    return za + ((zb - za) * (x - xa)) / (xb - xa);
  };
  const start: Pt[] = [[0, -1.62], [0.35, -1.62], [0.53, -1.62], [0.62, -1.62]];
  for (let i = 1; i < edge.length; i++) {
    const [[a, za], [b, zb]] = [edge[i - 1], edge[i]];
    m.face('Trim', [[start[i - 1][0], y0, -1.62], [start[i][0], y0, -1.62], [b, y1, zb], [a, y1, za]], { dir: [0, -1, -0.4] });
    m.face('Trim', [[a, y1 + 0.02, za], [b, y1 + 0.02, zb], [b, y1 + 0.02, -1.66], [a, y1 + 0.02, -1.66]], { dir: [0, 1, 0] });
    m.face('Trim', [[a, y1, za], [b, y1, zb], [b, y1 + 0.02, zb], [a, y1 + 0.02, za]], { dir: [0, 0, -1] });
  }
  if (!near) return;
  for (const x of [0.13, 0.36, 0.59]) m.plate('Trim', [[x, 0.07, -1.7], [x, 0.085, end(x) + 0.02], [x, y1, end(x) + 0.005], [x, 0.14, -1.72]], [0.012, 0, 0]);
  // The outer wall.
  m.plate('Trim', [[0.8, 0.07, -1.72], [0.875, 0.085, -2.02], [0.875, y1, -2.03], [0.82, y1, -1.72]], [0.014, 0, 0]);
}

function wing(m: Mesh, near: boolean, foot: WingFoot) {
  const half = 0.94;
  /** Rows of [z, y in the middle of the blade, half its thickness]. */
  const blade: Pt3[] = near ? [[-2.16, 1.035, 0.005], [-2.21, 1.052, 0.024], [-2.32, 1.055, 0.026], [-2.41, 1.075, 0.01]] : [[-2.16, 1.035, 0.012], [-2.49, 1.12, 0.012]];
  const beam = (rows: Pt3[]) => {
    const at = ([z, y, t]: Pt3): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]];
    // The top is Paint2: it takes the livery's top panel.
    for (let i = 1; i < rows.length; i++) {
      const [a, b] = [at(rows[i - 1]), at(rows[i])];
      const [low, high]: Mat[] = ['Trim', 'Paint2'];
      m.face(low, [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
      m.face(high, [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
    }
    m.face('Trim', at(rows[0]), { dir: [0, 0, 1] });
    m.face('Trim', at(rows[rows.length - 1]), { dir: [0, 0, -1] });
  };
  beam(blade);
  if (near) beam([[-2.415, 1.092, 0.006], [-2.455, 1.108, 0.011], [-2.498, 1.137, 0.005]]);
  const end: P[] = [[half, 0.87, -2.2], [half, 1.06, -2.12], [half, 1.145, -2.2], [half, 1.145, SIZE.wing], [half, 0.92, SIZE.wing], [half, 0.87, -2.42]];
  if (near) m.plate('Paint2', end, [0.016, 0, 0]);
  else for (const dir of [1, -1]) m.face('Paint2', end.map(([x, y, z]): P => [x + 0.008, y, z]), { dir: [dir, 0, 0] });
  // Swan necks: up from the deck, over the leading edge, and down onto the blade.
  const x = 0.3;
  const { z, y } = foot;
  const neck: Pt[][] = [
    [[z, y], [z - 0.17, y], [-2.1, 1.05], [-2.03, 1.05]],
    [[-2.03, 1.05], [-2.1, 1.05], [-2.16, 1.098], [-2.12, 1.14]],
    [[-2.12, 1.14], [-2.16, 1.098], [-2.24, 1.072], [-2.32, 1.08]],
  ];
  if (near) for (const s of neck) m.plate('Trim', s.map(([v, u]): P => [x, u, v]), [0.016, 0, 0]);
  else for (const dir of [1, -1]) m.face('Trim', [[x, y, z], [x, y, z - 0.17], [x, 1.05, -2.2], [x, 1.05, -2.1]], { dir: [dir, 0, 0] });
}
type Pt3 = [number, number, number];

/** A wheel with its outside towards +X: a deep dish, ten thin spokes and a centre lock. */
export function wheel(detail: Detail, { radius: R, halfWidth: w }: { radius: number; halfWidth: number }): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 20 : 8;
  const at = (x: number, r: number, k: number): P => [x, r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)];
  /** Rings from the inside of the tyre, over the tread, to the hub: [x, radius, material up to the next]. */
  const rings: [number, number, Mat][] = near
    ? [[-w, 0.2, 'Tyre'], [-w, R - 0.022, 'Tyre'], [-w + 0.018, R, 'Tyre'], [w - 0.018, R, 'Tyre'], [w, R - 0.022, 'Tyre'], [w - 0.006, 0.25, 'Rim'], [w - 0.014, 0.23, 'Dark'], [0.02, 0.215, 'Dark'], [0.02, 0, 'Dark']]
    : [[-w, R, 'Tyre'], [w, R, 'Tyre'], [w, 0.24, 'Rim'], [w, 0, 'Rim']];
  for (let i = 1; i < rings.length; i++) {
    const [[x0, r0, mat], [x1, r1]] = [rings[i - 1], rings[i]];
    for (let k = 0; k < n; k++) {
      const quad = [at(x0, r0, k), at(x1, r1, k), at(x1, r1, k + 1), at(x0, r0, k + 1)];
      const mid = mix(quad[0], quad[2], 0.5);
      m.face(mat, quad, near && i === 7 ? { dir: [0, -mid[1], -mid[2]] } : i >= rings.length - 1 ? { dir: [1, 0, 0] } : { from: [0, 0, 0] });
    }
  }
  if (!near) return m;
  for (let s = 0; s < 10; s++) {
    const a = (2 * Math.PI * s) / 10;
    const p = (x: number, r: number, turn: number): P => [x, r * Math.cos(a + turn), r * Math.sin(a + turn)];
    const [i0, i1, o0, o1] = [p(0.075, 0.055, -0.22), p(0.075, 0.055, 0.22), p(w - 0.016, 0.228, -0.05), p(w - 0.016, 0.228, 0.05)];
    m.face('Rim', [i0, o0, o1, i1], { dir: [1, 0, 0] });
    const middle = mix(mix(i0, i1, 0.5), mix(o0, o1, 0.5), 0.5);
    const behind = (q: P): P => [q[0] - 0.024, q[1], q[2]];
    for (const [q, r] of [[i0, o0], [i1, o1]]) m.face('Rim', [q, r, behind(r), behind(q)], { from: middle });
  }
  for (let k = 0; k < 8; k++) {
    const c = (x: number, r: number, j: number): P => [x, r * Math.cos((j * Math.PI) / 4), r * Math.sin((j * Math.PI) / 4)];
    m.face('Rim', [c(0.06, 0.066, k), c(0.06, 0.066, k + 1), c(0.095, 0.05, k + 1), c(0.095, 0.05, k)], { from: [0, 0, 0] });
    m.tri('Rim', [0.095, 0, 0], c(0.095, 0.05, k), c(0.095, 0.05, k + 1), { dir: [1, 0, 0] });
    m.tri('Accent', [0.105, 0, 0], c(0.099, 0.028, k), c(0.099, 0.028, k + 1), { dir: [1, 0, 0] });
  }
  return m;
}

/** The finished car: both halves of the body, and the four wheels in their shared places. */
export function assemble(half: Mesh, detail: Detail): Node[] {
  const [front, rear] = [wheel(detail, FRONT), wheel(detail, REAR)];
  return [
    { name: 'Body', mesh: half.mirrored() },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
