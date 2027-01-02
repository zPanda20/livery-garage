import { LMP1_LAYOUT } from '../../../src/lmp1';
import { wheelPaintOn } from '../../../src/stockWheel';
import { wheel } from '../class1/chassis';
import type { Mesh, Detail, Mat, Node, P, Pt } from '../mesh';

/**
 * What every LMP1 car shares: the size, the wheels, the black floor with its splitter and diffuser, the wing, and the tall fin
 * from the roof to the wing that the rules asked for from 2011. The size lies between the cars of 2011 and those of 2016: 4.65 m
 * long, 1.95 m wide, 2.97 m between the axles, 1.1 m high. The bodywork is each car's own.
 */
export const SIZE = { nose: 2.325, tail: -2.325, half: 0.975, height: 1.1 };
export const FRONT = { z: 1.45, x: 0.8, radius: 0.35, halfWidth: 0.158, arch: 0.374 };
export const REAR = { z: -1.52, x: 0.8, radius: 0.35, halfWidth: 0.158, arch: 0.374 };
/** What the body needs to know of it. */
export const CHASSIS = { front: FRONT, rear: REAR, well: 0.636 };
/** The underside of the body. The floor and the splitter lie below it. */
export const FLOOR = 0.075;
const BLADE = 0.045;
/** The wing's blade: [z, y, half its thickness], from front to rear. It ends where the car ends. */
const WING: [z: number, y: number, t: number][] = [[-1.965, 0.935, 0.005], [-2.03, 0.945, 0.019], [-2.16, 0.956, 0.017], [-2.31, 0.985, 0.005]];
const WING_HALF = 0.872;

export interface Aero {
  /** The wing's end plates, seen from the left: [z, y], corners in order, convex. One point has to lie at z -2.325. */
  plate: Pt[];
  plateMat?: Mat;
  /** The splitter's front edge from the middle outwards: [x, z]. One point has to lie at z 2.325. */
  splitter: Pt[];
  /** The black walls at the outside of the diffuser, [z, y]. */
  wall?: Pt[];
}

/** The floor, the splitter, the diffuser and the wing, as the left half. */
export function underside(m: Mesh, detail: Detail, { plate, plateMat = 'Paint2', splitter, wall }: Aero): void {
  const near = detail === 'near';
  const flat = (pts: Pt[], thick: number) => {
    const at = pts.map(([x, z]): P => [x, BLADE, z]);
    if (near) m.plate('Trim', at, [0, thick, 0]);
    else m.face('Trim', at.map(([x, y, z]): P => [x, y + thick, z]), { dir: [0, 1, 0] });
  };
  flat([...splitter, [splitter[splitter.length - 1][0], 1.84], [0, 1.84]], 0.022);
  // Between the wheels the floor is a black shelf: the flanks above it are drawn in.
  flat([[0.5, 1.1], [0.88, 1.08], [0.972, 1.0], [0.972, -1.08], [0.5, -1.08]], 0.024);
  m.face('Trim', [[0, FLOOR - 0.01, 2.1], [0.6, FLOOR - 0.01, 2.1], [0.6, FLOOR - 0.01, -1.8], [0, FLOOR - 0.01, -1.8]], { dir: [0, -1, 0] });

  // The diffuser: it climbs to the tail between two side walls.
  const [z0, z1, y0, y1, out] = [-1.86, -2.29, 0.06, 0.27, 0.88];
  m.face('Dark', [[0, y0, z0], [out, y0, z0], [out, y1, z1 + 0.02], [0, y1, z1 + 0.02]], { dir: [0, -0.4, -1] });
  if (near) {
    m.plate('Trim', [[0, y1, -2.1], [out, y1, -2.1], [out, y1, z1], [0, y1, z1]], [0, 0.02, 0]);
    for (const x of [0.2, 0.44, 0.68]) m.plate('Trim', [[x, 0.055, z0 - 0.05], [x, 0.065, z1 + 0.03], [x, y1, z1 + 0.03], [x, 0.14, z0 - 0.05]], [0.012, 0, 0]);
  } else m.face('Trim', [[0, y1 - 0.02, z1], [out, y1 - 0.02, z1], [out, y1 + 0.03, z1], [0, y1 + 0.03, z1]], { dir: [0, 0, -1] });

  // The wing.
  const half = WING_HALF;
  const rows = near ? WING : ([[-1.965, 0.935, 0.012], [-2.31, 0.985, 0.012]] as typeof WING);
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
  upright(plateMat, half, plate, 0.016);
  if (wall) upright('Trim', out, wall, 0.018);
}

/** One place along the fin: how high it stands. Its foot is hidden in the body. */
export type FinRow = [z: number, foot: number, top: number];

/** The fin over the engine, on the whole car. It may have a notch at its end, where the wing hangs on it. */
export function fin(m: Mesh, detail: Detail, rows: FinRow[], mat: Mat = 'Paint2', half = 0.011) {
  const at = (s: number, [z, foot, top]: FinRow): [P, P] => [[s * half, foot, z], [s * half, top, z]];
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    for (const s of [1, -1]) {
      const [[a0, a1], [b0, b1]] = [at(s, a), at(s, b)];
      m.face(mat, [a0, b0, b1, a1], { dir: [s, 0, 0] });
    }
    if (detail === 'near') m.face(mat, [at(1, a)[1], at(1, b)[1], at(-1, b)[1], at(-1, a)[1]], { dir: [0, 1, 0] });
  }
  const last = rows[rows.length - 1];
  m.face(mat, [...at(1, last), ...at(-1, last).reverse()], { dir: [0, 0, -1] });
}

/** The rim's outside edge, where the paint of the livery's wheel picture ends. */
export const RIM = 0.25;

/**
 * The finished car: the whole body, and the four wheels in their shared places. The same on every car, silver or dark. From the
 * Insurgent R-Two on the rims are `painted` (Luke): they take the livery from the picture of a wheel on the sheet, as the Stock Cars' do.
 */
export function assemble(body: Mesh, detail: Detail, rims: 'silver' | 'dark' | 'painted'): Node[] {
  const [front, rear] = [FRONT, REAR].map((axle) => {
    const m = wheel(detail, axle, 15);
    if (rims !== 'dark') for (const t of m.tris) if (t.mat === 'Rim') t.mat = rims === 'silver' ? 'Steel' : 'Wheel';
    return m;
  });
  const paintAt = rims === 'painted' ? wheelPaintOn(LMP1_LAYOUT) : undefined;
  return [
    { name: 'Body', mesh: body },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z], paintAt },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true, paintAt },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z], paintAt },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true, paintAt },
  ];
}
