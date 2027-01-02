import { HYPERCAR_LAYOUT } from '../../../src/hypercarBox';
import { wheelPaintOn } from '../../../src/stockWheel';
import { Mesh, mix, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';

/**
 * What every Hypercar shares: the size, the wheels, the black floor with its splitter and diffuser, and the wing. The size is
 * measured in Sean Bull's side views: 4.9 m long, 1.99 m wide, 3.14 m between the axles, 1.14 m high. The bodywork, the fin and the
 * wing's end plates are each car's own.
 */
export const SIZE = { nose: 2.45, tail: -2.45, half: 0.995, height: 1.14 };
export const FRONT = { z: 1.5, x: 0.81, radius: 0.355, halfWidth: 0.16, arch: 0.372 };
export const REAR = { z: -1.64, x: 0.81, radius: 0.355, halfWidth: 0.16, arch: 0.372 };
/** What the body needs to know of it. */
export const CHASSIS = { front: FRONT, rear: REAR, well: 0.645 };
/** The underside of the body. The floor and the splitter lie below it. */
export const FLOOR = 0.075;
/** The rim's outside edge, where the paint of the livery's wheel picture ends. */
export const RIM = 0.245;
const BLADE = 0.045;
/** The wing's blade: [z, y, half its thickness], from front to rear. It ends where the car ends. */
const WING: [z: number, y: number, t: number][] = [[-2.04, 0.872, 0.005], [-2.11, 0.882, 0.02], [-2.27, 0.895, 0.018], [-2.435, 0.93, 0.005]];
export const WING_HALF = 0.9;

/**
 * The wheel with its outside towards +X: ten spokes that fork towards a deep rim, on a low tyre. Rim, spokes and hub are `Wheel`,
 * so a livery can paint them (Luke: a lot of cool liveries use the wheel colour). The same at every corner of every car.
 */
function wheel(detail: Detail): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 20 : 8;
  const { radius: R, halfWidth: w } = FRONT;
  const at = (x: number, r: number, a: number): P => [x, r * Math.cos(a), r * Math.sin(a)];
  const rings: [x: number, r: number, mat: Mat][] = near
    ? [[-w, 0.2, 'Tyre'], [-w, R - 0.022, 'Tyre'], [-w + 0.018, R, 'Tyre'], [w - 0.018, R, 'Tyre'], [w, R - 0.022, 'Tyre'], [w, RIM + 0.01, 'Tyre'], [w - 0.008, RIM, 'Wheel'], [w - 0.02, RIM - 0.02, 'Dark'], [0.03, RIM - 0.03, 'Dark'], [0.03, 0, 'Dark']]
    : [[-w, R, 'Tyre'], [w, R, 'Tyre'], [w, RIM, 'Wheel'], [w - 0.045, 0, 'Wheel']];
  const last = rings.length - 1;
  for (let i = 1; i < rings.length; i++) {
    const [[x0, r0, mat], [x1, r1]] = [rings[i - 1], rings[i]];
    for (let k = 0; k < n; k++) {
      const [a, b] = [(2 * Math.PI * k) / n, (2 * Math.PI * (k + 1)) / n];
      const quad = [at(x0, r0, a), at(x1, r1, a), at(x1, r1, b), at(x0, r0, b)];
      if (r1 === 0) quad.splice(2, 1);
      const mid = mix(quad[0], quad[2] ?? quad[1], 0.5);
      m.face(mat, quad, mat === 'Wheel' || i === last ? { dir: [1, 0, 0] } : mat === 'Dark' ? { dir: [0, -mid[1], -mid[2]] } : { from: [0, 0, 0] });
    }
  }
  if (!near) return m;
  // Each spoke leaves the hub as one arm and forks on its way to the rim.
  const [hub, rim] = [w - 0.058, w - 0.022];
  for (let s = 0; s < 10; s++) {
    const a = (2 * Math.PI * s) / 10;
    const p = (x: number, r: number, turn: number) => at(x, r, a + turn);
    const [i0, i1, f0, f1] = [p(hub, 0.058, -0.2), p(hub, 0.058, 0.2), p(hub + 0.014, 0.15, -0.085), p(hub + 0.014, 0.15, 0.085)];
    m.face('Wheel', [i0, f0, f1, i1], { dir: [1, 0, 0] });
    for (const side of [-1, 1]) {
      const [o0, o1] = [p(rim, RIM - 0.016, side * 0.2 - 0.045), p(rim, RIM - 0.016, side * 0.2 + 0.045)];
      const [q0, q1] = side < 0 ? [f0, p(hub + 0.014, 0.15, -0.01)] : [p(hub + 0.014, 0.15, 0.01), f1];
      m.face('Wheel', [q0, o0, o1, q1], { dir: [1, 0, 0] });
      const behind = (q: P): P => [q[0] - 0.02, q[1], q[2]];
      const middle = mix(mix(q0, q1, 0.5), mix(o0, o1, 0.5), 0.5);
      for (const [q, r] of [[q0, o0], [q1, o1]]) m.face('Wheel', [q, r, behind(r), behind(q)], { from: middle });
    }
  }
  // The hub, and the one big nut that holds the wheel.
  for (let k = 0; k < 10; k++) {
    const [a, b] = [(2 * Math.PI * (k + 0.5)) / 10, (2 * Math.PI * (k + 1.5)) / 10];
    m.tri('Wheel', [hub + 0.012, 0, 0], at(hub, 0.07, a), at(hub, 0.07, b), { dir: [1, 0, 0] });
  }
  for (let k = 0; k < 6; k++) {
    const [a, b] = [(Math.PI * k) / 3, (Math.PI * (k + 1)) / 3];
    m.face('Steel', [at(hub + 0.01, 0.034, a), at(hub + 0.01, 0.034, b), at(hub + 0.034, 0.028, b), at(hub + 0.034, 0.028, a)], { from: [0, 0, 0] });
    m.tri('Steel', [hub + 0.034, 0, 0], at(hub + 0.034, 0.028, a), at(hub + 0.034, 0.028, b), { dir: [1, 0, 0] });
  }
  return m;
}

export interface Aero {
  /** The wing's end plates, seen from the left: [z, y], corners in order, each piece convex. One point has to lie at the tail. */
  plates: Pt[][];
  plateMat?: Mat;
  /** The splitter's front edge from the middle outwards: [x, z]. One point has to lie at the nose. */
  splitter: Pt[];
  /** The black walls at the outside of the diffuser, [z, y]. */
  wall?: Pt[];
}

/** The floor, the splitter, the diffuser and the wing, as the left half. */
export function underside(m: Mesh, detail: Detail, { plates, plateMat = 'Paint', splitter, wall }: Aero): void {
  const near = detail === 'near';
  const flat = (pts: Pt[], thick: number) => {
    const at = pts.map(([x, z]): P => [x, BLADE, z]);
    if (near) m.plate('Trim', at, [0, thick, 0]);
    else m.face('Trim', at.map(([x, y, z]): P => [x, y + thick, z]), { dir: [0, 1, 0] });
  };
  flat([...splitter, [splitter[splitter.length - 1][0], 1.9], [0, 1.9]], 0.022);
  // Between the wheels the floor is a black shelf: the flanks above it are drawn in.
  flat([[0.5, 1.12], [0.9, 1.1], [0.99, 1.02], [0.99, -1.18], [0.9, -1.26], [0.5, -1.26]], 0.024);
  m.face('Trim', [[0, FLOOR - 0.01, 2.2], [0.6, FLOOR - 0.01, 2.2], [0.6, FLOOR - 0.01, -1.95], [0, FLOOR - 0.01, -1.95]], { dir: [0, -1, 0] });

  // The diffuser: it climbs to the tail between two side walls.
  const [z0, z1, y0, y1, out] = [-1.98, -2.41, 0.06, 0.29, 0.9];
  m.face('Dark', [[0, y0, z0], [out, y0, z0], [out, y1, z1 + 0.02], [0, y1, z1 + 0.02]], { dir: [0, -0.4, -1] });
  if (near) {
    m.plate('Trim', [[0, y1, -2.22], [out, y1, -2.22], [out, y1, z1], [0, y1, z1]], [0, 0.02, 0]);
    for (const x of [0.16, 0.38, 0.6, 0.8]) m.plate('Trim', [[x, 0.055, z0 - 0.05], [x, 0.065, z1 + 0.03], [x, y1, z1 + 0.03], [x, 0.14, z0 - 0.05]], [0.012, 0, 0]);
  } else m.face('Trim', [[0, y1 - 0.02, z1], [out, y1 - 0.02, z1], [out, y1 + 0.03, z1], [0, y1 + 0.03, z1]], { dir: [0, 0, -1] });

  // The wing.
  const half = WING_HALF;
  const rows = near ? WING : ([WING[0], WING[WING.length - 1]].map(([z, y]) => [z, y, 0.012]) as typeof WING);
  const at = ([z, y, t]: number[]): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]];
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [at(rows[i - 1]), at(rows[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face('Paint2', [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(rows[0]), { dir: [0, 0, 1] });
  m.face('Trim', at(rows[rows.length - 1]), { dir: [0, 0, -1] });
  const upright = (mat: Mat, x: number, shape: Pt[], thick: number) => {
    const pts = shape.map(([z, y]): P => [x, y, z]);
    if (near) m.plate(mat, pts, [thick, 0, 0]);
    else for (const dir of [1, -1]) m.face(mat, pts, { dir: [dir, 0, 0] });
  };
  for (const plate of plates) upright(plateMat, half, plate, 0.018);
  if (wall) upright('Trim', out - 0.02, wall, 0.018);
}

/** The finished car: the whole body, and four times the same wheel, which takes its paint from the wheel's picture on the livery. */
export function assemble(body: Mesh, detail: Detail): Node[] {
  const m = wheel(detail);
  const paintAt = wheelPaintOn(HYPERCAR_LAYOUT);
  const corner = (name: string, side: 1 | -1, { x, radius, z }: typeof FRONT): Node => ({ name, mesh: m, at: [side * x, radius, z], ...(side === -1 && { turned: true }), paintAt });
  return [{ name: 'Body', mesh: body }, corner('Wheel_FL', 1, FRONT), corner('Wheel_FR', -1, FRONT), corner('Wheel_RL', 1, REAR), corner('Wheel_RR', -1, REAR)];
}
