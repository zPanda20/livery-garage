import { wheel } from '../class1/chassis';
import { Mesh, type Detail, type Node, type P, type Pt } from '../mesh';

/**
 * What every LMP900 car shares: the size, the wheels, the black floor with its splitter and diffuser, the blade of the
 * wing, and the driver. The size is that of the Audi R8 and the Cadillac LMP-02, near the limits of the class: 4.65 m
 * long, 2 m wide, 2.74 m between the axles. The bodywork is each make's own.
 */
export const SIZE = { nose: 2.325, tail: -2.325, half: 0.995, height: 1.09 };
export const FRONT = { z: 1.37, x: 0.805, radius: 0.325, halfWidth: 0.165, arch: 0.35 };
export const REAR = { z: -1.37, x: 0.79, radius: 0.35, halfWidth: 0.18, arch: 0.374 };
export type Axle = typeof FRONT;
/** The underside of the body. The floor and the splitter lie below it. */
export const FLOOR = 0.075;
const BLADE = 0.045;
/** The wing's blade: [z, y, half its thickness], from front to rear. */
const WING: [z: number, y: number, t: number][] = [[-1.97, 0.985, 0.005], [-2.04, 0.995, 0.02], [-2.17, 1.008, 0.018], [-2.31, 1.036, 0.005]];

export interface Aero {
  /** The wing's end plates, seen from the left: [z, y], corners in order. They stand at the ends of the blade. */
  plate: Pt[];
  plateMat?: 'Paint2' | 'Trim';
  /** The two plates that carry the wing: how far out, and [z, y] corners. */
  pylon: { x: number; shape: Pt[] };
  /** The splitter's front edge from the middle outwards: [x, z]. */
  splitter: Pt[];
}

/** The floor, the splitter, the diffuser and the wing, as the left half. */
export function underside(m: Mesh, detail: Detail, { plate, plateMat = 'Paint2', pylon, splitter }: Aero): void {
  const near = detail === 'near';
  const flat = (mat: 'Trim', pts: Pt[], thick: number) => {
    const at = pts.map(([x, z]): P => [x, BLADE, z]);
    if (near) m.plate(mat, at, [0, thick, 0]);
    else m.face(mat, at.map(([x, y, z]): P => [x, y + thick, z]), { dir: [0, 1, 0] });
  };
  flat('Trim', [...splitter, [splitter[splitter.length - 1][0], 1.76], [0, 1.76]], 0.022);
  flat('Trim', [[0.55, 1.05], [0.85, 1.03], [0.99, 0.93], [0.99, -0.93], [0.55, -0.93]], 0.024);
  m.face('Trim', [[0, FLOOR - 0.01, 2.1], [0.6, FLOOR - 0.01, 2.1], [0.6, FLOOR - 0.01, -1.7], [0, FLOOR - 0.01, -1.7]], { dir: [0, -1, 0] });

  // The diffuser: it climbs to the tail between two side walls.
  const [z0, z1, y0, y1, out] = [-1.72, -2.3, 0.06, 0.3, 0.9];
  m.face('Dark', [[0, y0, z0], [out, y0, z0], [out, y1, z1 + 0.02], [0, y1, z1 + 0.02]], { dir: [0, -0.4, -1] });
  if (near) {
    m.plate('Trim', [[0, y1, -2.05], [out, y1, -2.05], [out, y1, z1], [0, y1, z1]], [0, 0.022, 0]);
    for (const x of [0.17, 0.42, 0.66]) m.plate('Trim', [[x, 0.055, z0 - 0.1], [x, 0.065, z1 + 0.03], [x, y1, z1 + 0.03], [x, 0.14, z0 - 0.1]], [0.012, 0, 0]);
    m.plate('Trim', [[out, 0.06, z0 - 0.07], [out, 0.07, z1], [out, y1 + 0.04, z1], [out, y1 + 0.04, z0 - 0.07]], [0.02, 0, 0]);
  } else m.face('Trim', [[0, y1 - 0.02, z1], [out, y1 - 0.02, z1], [out, y1 + 0.03, z1], [0, y1 + 0.03, z1]], { dir: [0, 0, -1] });

  // The wing.
  const half = 0.955;
  const rows = near ? WING : [[-1.97, 0.985, 0.012], [-2.31, 1.036, 0.012]];
  const at = ([z, y, t]: number[]): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]];
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [at(rows[i - 1]), at(rows[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face('Paint2', [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(rows[0]), { dir: [0, 0, 1] });
  m.face('Trim', at(rows[rows.length - 1]), { dir: [0, 0, -1] });
  const upright = (mat: 'Paint2' | 'Trim', x: number, shape: Pt[], thick: number) => {
    const pts = shape.map(([z, y]): P => [x, y, z]);
    if (near) m.plate(mat, pts, [thick, 0, 0]);
    else for (const dir of [1, -1]) m.face(mat, pts, { dir: [dir, 0, 0] });
  };
  upright(plateMat, half, plate, 0.018);
  upright('Trim', pylon.x, pylon.shape, 0.02);
}

/** Where the driver sits: the middle of the helmet. */
export interface Seat {
  x: number;
  y: number;
  z: number;
}

/** The driver of an open car: helmet, shoulders and a steering wheel. Shared by every open car. */
export function driver(m: Mesh, detail: Detail, { x, y, z }: Seat): void {
  const near = detail === 'near';
  const [n, rings] = near ? [10, [-0.95, -0.6, -0.15, 0.3, 0.68, 0.92]] : [6, [-0.8, 0.1, 0.8]];
  const from: P = [x, y, z];
  /** The helmet is a little longer than it is wide, and narrower at the chin. */
  const at = (h: number, k: number): P => {
    const r = Math.sqrt(1 - h * h) * (h < 0 ? 1 + h * 0.12 : 1);
    const a = (2 * Math.PI * (k + 0.5)) / n;
    return [x + 0.122 * r * Math.sin(a), y + 0.13 * h, z + 0.142 * r * Math.cos(a)];
  };
  for (let k = 0; k < n; k++) {
    for (let i = 1; i < rings.length; i++) {
      const facing = Math.min(k, n - 1 - k) <= (near ? 1 : 0) || k === n - 1;
      const visor = facing && (near ? i === 3 : i === 2);
      m.face(visor ? 'Glass' : 'Helmet', [at(rings[i - 1], k), at(rings[i], k), at(rings[i], k + 1), at(rings[i - 1], k + 1)], { from });
    }
    m.tri('Helmet', [x, y + 0.13, z], at(rings[rings.length - 1], k), at(rings[rings.length - 1], k + 1), { dir: [0, 1, 0] });
  }
  const [s, t] = [y - 0.12, y - 0.36];
  m.hexa('Trim', [[x - 0.13, s, z + 0.03], [x + 0.13, s, z + 0.03], [x + 0.13, s, z - 0.1], [x - 0.13, s, z - 0.1], [x - 0.22, t, z + 0.13], [x + 0.22, t, z + 0.13], [x + 0.2, t, z - 0.12], [x - 0.2, t, z - 0.12]]);
  if (!near) return;
  // Arms, to a small wheel in front of the chest.
  for (const d of [1, -1]) m.hexa('Trim', [[x + d * 0.21, s - 0.1, z + 0.07], [x + d * 0.13, s - 0.08, z + 0.07], [x + d * 0.13, s - 0.18, z + 0.07], [x + d * 0.21, s - 0.2, z + 0.07], [x + d * 0.12, s - 0.1, z + 0.36], [x + d * 0.06, s - 0.1, z + 0.36], [x + d * 0.06, s - 0.16, z + 0.36], [x + d * 0.12, s - 0.16, z + 0.36]]);
  m.hexa('Dark', [[x - 0.13, s - 0.19, z + 0.37], [x + 0.13, s - 0.19, z + 0.37], [x + 0.13, s - 0.18, z + 0.4], [x - 0.13, s - 0.18, z + 0.4], [x - 0.13, s - 0.05, z + 0.34], [x + 0.13, s - 0.05, z + 0.34], [x + 0.13, s - 0.04, z + 0.37], [x - 0.13, s - 0.04, z + 0.37]]);
}

/** The finished car: the whole body, and the four wheels in their shared places. The wheels are the same on every car, silver or dark. */
export function assemble(body: Mesh, detail: Detail, rims: 'silver' | 'dark'): Node[] {
  const [front, rear] = [FRONT, REAR].map((axle) => {
    const m = wheel(detail, axle, 12);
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
