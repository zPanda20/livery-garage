import { wheel } from '../class1/chassis';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';

/**
 * What every GT1 car shares: the size, the wheels, the black floor with its diffuser, and the blade of the wing. The size is
 * close to the average of the ten real cars: 4.70 m long without the wing, 2 m wide, 2.65 m between the axles, 1.17 m high.
 * The body is each make's own.
 */
export const SIZE = { nose: 2.35, tail: -2.35, wing: -2.55, half: 1, height: 1.17 };
export const FRONT = { z: 1.36, x: 0.83, radius: 0.335, halfWidth: 0.145, arch: 0.36 };
export const REAR = { z: -1.29, x: 0.815, radius: 0.35, halfWidth: 0.16, arch: 0.375 };
export type Axle = typeof FRONT;
/** The underside of the paint. The splitter, the floor and the diffuser lie below it. */
export const FLOOR = 0.1;
const BLADE = 0.05;

export interface Aero {
  /** The splitter's front edge from the middle outwards: [x, z]. The first point is the front of the car. */
  splitter: Pt[];
  /** The wing: how far it is moved up from its lowest place, and the two supports: how far out, and [z, y] corners. */
  wing: { lift: number; support: { x: number; shape: Pt[]; mat?: 'Trim' | 'Paint2' | 'Steel' } };
  /** The wing's end plates, seen from the left, from the blade: [z, y]. */
  plate: Pt[];
  /** The blade's paint. Black on cars that wear a bare one. */
  blade?: 'Paint2' | 'Trim';
  /** How far the diffuser reaches behind the bodywork, and how high it ends. */
  diffuser?: { end: number; high: number; wide: number };
}

/** The wing's blade: [z, y, half its thickness], from front to rear. */
const WING: [z: number, y: number, t: number][] = [[-2.19, 1.02, 0.006], [-2.27, 1.026, 0.02], [-2.4, 1.04, 0.017], [-2.53, 1.068, 0.005]];

/** The splitter, the floor, the diffuser and the wing, as the left half. */
export function underside(m: Mesh, detail: Detail, { splitter, wing, plate, blade = 'Paint2', diffuser = { end: -2.3, high: 0.2, wide: 0.64 } }: Aero): void {
  const near = detail === 'near';
  const flat = (pts: Pt[], y: number, thick: number) => {
    const at = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', at, [0, thick, 0]);
    else m.face('Trim', at.map(([x, , z]): P => [x, y + thick, z]), { dir: [0, 1, 0] });
  };
  flat([...splitter, [splitter[splitter.length - 1][0], 1.72], [0, 1.72]], BLADE, 0.018);
  // The floor between the wheels shows as a thin black edge under the sills.
  flat([[0.5, 0.97], [0.9, 0.97], [0.985, 0.9], [0.985, -0.88], [0.5, -0.88]], BLADE, 0.022);
  m.face('Trim', [[0, FLOOR - 0.03, 2.1], [0.6, FLOOR - 0.03, 2.1], [0.6, FLOOR - 0.03, -1.7], [0, FLOOR - 0.03, -1.7]], { dir: [0, -1, 0] });

  const { end, high, wide } = diffuser;
  m.face('Dark', [[0, 0.07, -1.7], [wide, 0.07, -1.7], [wide, high, end + 0.05], [0, high, end + 0.05]], { dir: [0, -0.4, -1] });
  // Behind the bumper it is dark: no light comes through between the diffuser and the paint.
  m.face('Dark', [[0, 0.08, -1.86], [0.84, 0.08, -1.86], [0.84, 0.5, -1.86], [0, 0.5, -1.86]], { dir: [0, 0, -1] });
  if (near) {
    m.plate('Trim', [[0, high, -2.0], [wide, high, -2.0], [wide, high, end], [0, high, end]], [0, 0.018, 0]);
    for (const x of [0.2, 0.47, 0.74].map((t) => t * wide)) m.plate('Trim', [[x, 0.06, -1.8], [x, 0.075, end + 0.05], [x, high, end + 0.02], [x, 0.13, -1.8]], [0.012, 0, 0]);
    m.plate('Trim', [[wide, 0.06, -1.72], [wide, 0.07, end + 0.07], [wide, high + 0.018, end], [wide, high + 0.018, -2.05]], [0.016, 0, 0]);
  } else m.face('Trim', [[0, high - 0.02, end], [wide, high - 0.02, end], [wide, high + 0.02, end], [0, high + 0.02, end]], { dir: [0, 0, -1] });

  const half = 0.94;
  const rows = near ? WING : ([[-2.19, 1.02, 0.012], [-2.53, 1.068, 0.012]] as typeof WING);
  const at = ([z, y, t]: number[]): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]].map(([a, b, c]): P => [a, b + wing.lift, c]);
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [at(rows[i - 1]), at(rows[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face(blade, [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(rows[0]), { dir: [0, 0, 1] });
  m.face(blade, at(rows[rows.length - 1]), { dir: [0, 0, -1] });
  // A small flap stands up along the rear edge: from behind it is what you see of the wing.
  if (near) m.plate(blade, [[0, 1.062, -2.536], [half, 1.062, -2.536], [half, 1.092, -2.542], [0, 1.092, -2.542]].map(([x, y, z]): P => [x, y + wing.lift, z]), [0, 0, 0.008]);
  const upright = (mat: 'Paint2' | 'Trim' | 'Steel', x: number, shape: Pt[], thick: number) => {
    const pts = shape.map(([z, y]): P => [x, y, z]);
    if (near) m.plate(mat, pts, [thick, 0, 0]);
    else for (const dir of [1, -1]) m.face(mat, pts, { dir: [dir, 0, 0] });
  };
  upright('Paint2', half, plate.map(([z, y]): Pt => [z, y + wing.lift]), 0.016);
  upright(wing.support.mat ?? 'Trim', wing.support.x, wing.support.shape, 0.018);
}

/** The finished car: the whole body, and the four wheels in their shared places. The same on every car, silver or dark. */
export function assemble(body: Mesh, detail: Detail, rims: 'silver' | 'dark'): Node[] {
  const [front, rear] = [FRONT, REAR].map((axle) => {
    const m = wheel(detail, axle, 14);
    if (rims === 'silver') for (const t of m.tris) if (t.mat === 'Rim') t.mat = 'Steel';
    return m;
  });
  return [
    { name: 'Body', mesh: body },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
