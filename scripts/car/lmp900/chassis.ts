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

/**
 * The driver of an open car: a modern Formula 1 helmet, a HANS device (the collar that holds the helmet back in a crash),
 * shoulders and a steering wheel. Shared by every open car.
 */
export function driver(m: Mesh, detail: Detail, { x, y, z }: Seat): void {
  const near = detail === 'near';
  helmet(m, near, [x, y, z]);
  const [s, t] = [y - 0.15, y - 0.36];
  m.hexa('Trim', [[x - 0.145, s, z + 0.03], [x + 0.145, s, z + 0.03], [x + 0.145, s, z - 0.1], [x - 0.145, s, z - 0.1], [x - 0.22, t, z + 0.13], [x + 0.22, t, z + 0.13], [x + 0.2, t, z - 0.12], [x - 0.2, t, z - 0.12]]);
  if (!near) return;
  hans(m, [x, y, z]);
  // Arms, to a small wheel in front of the chest.
  const e = y - 0.12;
  for (const d of [1, -1]) m.hexa('Trim', [[x + d * 0.21, e - 0.1, z + 0.07], [x + d * 0.13, e - 0.08, z + 0.07], [x + d * 0.13, e - 0.18, z + 0.07], [x + d * 0.21, e - 0.2, z + 0.07], [x + d * 0.12, e - 0.1, z + 0.36], [x + d * 0.06, e - 0.1, z + 0.36], [x + d * 0.06, e - 0.16, z + 0.36], [x + d * 0.12, e - 0.16, z + 0.36]]);
  m.hexa('Dark', [[x - 0.13, e - 0.19, z + 0.37], [x + 0.13, e - 0.19, z + 0.37], [x + 0.13, e - 0.18, z + 0.4], [x - 0.13, e - 0.18, z + 0.4], [x - 0.13, e - 0.05, z + 0.34], [x + 0.13, e - 0.05, z + 0.34], [x + 0.13, e - 0.04, z + 0.37], [x - 0.13, e - 0.04, z + 0.37]]);
}

/** One level of the helmet, from the chin up: height, how far it reaches to the front and the back, half its width, how much the back is higher than the front. */
type Level = [h: number, front: number, back: number, half: number, rise: number];
const HELMET: Level[] = [
  [-0.15, 0.132, 0.086, 0.088, 0.036],
  [-0.136, 0.146, 0.098, 0.099, 0.034],
  [-0.088, 0.165, 0.116, 0.115, 0.02],
  [-0.03, 0.16, 0.13, 0.124, 0],
  [0.03, 0.146, 0.137, 0.126, 0.012],
  // The lip across the back, where the crown ends.
  [0.05, 0.138, 0.15, 0.122, 0.006],
  [0.092, 0.108, 0.122, 0.101, 0],
  [0.122, 0.056, 0.076, 0.062, 0],
];

/** After Luke's pictures of 2025 Formula 1 helmets: a chin that juts out, a visor that wraps round to its hinges with a strip along its top, and a lip across the back. */
export function helmet(m: Mesh, near: boolean, [x, y, z]: P): void {
  const levels = near ? HELMET : [0, 2, 4, 5, 6].map((i) => HELMET[i]);
  /** Round the helmet from the front, one side: degrees. */
  const half = near ? [12, 37, 62, 88, 116, 143, 168] : [28, 80, 130, 165];
  const angles = [...half, ...half.map((a) => 360 - a).reverse()];
  /** A point of the shell, `out` metres proud of it, and `up` metres above its level. */
  const at = ([h, front, back, wide, rise]: Level, degrees: number, out = 0, up = 0): P => {
    const a = (degrees * Math.PI) / 180;
    const [side, ahead] = [Math.sin(a), Math.cos(a)];
    const reach = ahead > 0 ? front : back;
    return [x + (wide + out) * side, y + h + up + rise * (1 - ahead) * 0.5, z + (reach + out) * ahead];
  };
  const from: P = [x, y - 0.02, z];
  angles.forEach((a, k) => {
    const b = angles[(k + 1) % angles.length];
    for (let i = 1; i < levels.length; i++) m.face(near && i === 1 ? 'Dark' : 'Helmet', [at(levels[i - 1], a), at(levels[i], a), at(levels[i], b), at(levels[i - 1], b)], { from });
    const last = levels[levels.length - 1];
    m.tri('Helmet', [x, y + 0.132, z - 0.02], at(last, a), at(last, b), { dir: [0, 1, 0] });
  });
  // The visor lies on the shell. Its ends narrow towards the hinges.
  const [low, high, brim] = [HELMET[3], HELMET[4], HELMET[5]];
  const ends = near ? [-90, -62, -37, -12, 12, 37, 62, 90] : [-80, -28, 28, 80];
  const last = ends.length - 1;
  const out = near ? 0.005 : 0.004;
  const line = (level: Level, narrow: number, o = out) => ends.map((a, i) => at(level, a, i === 0 || i === last ? o * 2 : o, i === 0 || i === last ? narrow : 0));
  const [foot, middle, top] = [line(low, 0.018), line(high, -0.012), line(brim, -0.02)];
  const [inFoot, inTop] = [line(low, 0.018, -0.002), line(brim, -0.02, -0.002)];
  for (let i = 1; i <= last; i++) {
    m.face('Glass', [foot[i - 1], foot[i], middle[i], middle[i - 1]], { from });
    m.face(near ? 'Steel' : 'Glass', [middle[i - 1], middle[i], top[i], top[i - 1]], { from });
    if (!near) continue;
    m.face('Glass', [foot[i - 1], foot[i], inFoot[i], inFoot[i - 1]], { dir: [0, -1, 0] });
    m.face('Dark', [top[i - 1], top[i], inTop[i], inTop[i - 1]], { dir: [0, 1, 0] });
  }
  if (!near) return;
  for (const s of [1, -1]) {
    // The hinge, two slots for air in the chin, and one in the forehead.
    const disc = Array.from({ length: 8 }, (_, k): P => [x + s * 0.128, y + 0.007 + 0.021 * Math.sin((Math.PI * (k + 0.5)) / 4), z - 0.008 + 0.021 * Math.cos((Math.PI * (k + 0.5)) / 4)]);
    m.plate('Dark', disc, [s * 0.007, 0, 0]);
    const [chin, lip] = [HELMET[2], HELMET[3]];
    const on = (degrees: number, t: number): P => {
      const [p, q] = [at(chin, s * degrees, 0.003), at(lip, s * degrees, 0.003)];
      return p.map((v, k) => v + (q[k] - v) * t) as P;
    };
    m.face('Dark', [on(16, 0.4), on(37, 0.5), on(37, 0.72), on(16, 0.72)], { from });
  }
}

/** The HANS device: a collar behind the neck, an arm over each shoulder down the chest, and a strap to each side of the helmet. Left out far away. */
function hans(m: Mesh, [x, y, z]: P): void {
  /** From the middle of the collar to the end of the arm: the inner and the outer edge. */
  const edges: [P, P][] = [
    [[0, -0.078, -0.122], [0, -0.17, -0.15]],
    [[0.06, -0.082, -0.117], [0.066, -0.17, -0.142]],
    [[0.1, -0.108, -0.085], [0.125, -0.158, -0.1]],
    [[0.088, -0.128, -0.02], [0.142, -0.142, -0.02]],
    [[0.08, -0.136, 0.04], [0.136, -0.146, 0.04]],
    [[0.07, -0.19, 0.08], [0.122, -0.196, 0.08]],
    [[0.06, -0.275, 0.12], [0.104, -0.275, 0.12]],
  ];
  /** How the thickness lies: to the back at the collar, down at the shoulder, into the chest at the arm. */
  const thick = 0.026;
  const under = [[0, 0, -1], [0.3, 0, -1], [0.5, -0.7, -0.5], [0, -1, 0], [0, -1, -0.4], [0, -0.5, -0.9], [0, -0.4, -0.9]];
  for (const s of [1, -1]) {
    const place = ([a, b, c]: P): P => [x + s * a, y + b, z + c];
    const ring = (i: number): P[] => {
      const [p, q] = edges[i];
      const down = (r: P) => r.map((v, k) => v + under[i][k] * thick) as P;
      return [p, q, down(q), down(p)].map(place);
    };
    for (let i = 1; i < edges.length; i++) m.hexa('Rim', [...ring(i - 1), ...ring(i)]);
    m.hexa('Accent', [[0.103, -0.082, -0.05], [0.108, -0.098, -0.044], [0.116, -0.098, -0.05], [0.111, -0.082, -0.056], [0.084, -0.1, -0.114], [0.09, -0.118, -0.11], [0.098, -0.118, -0.116], [0.092, -0.1, -0.12]].map((p) => place(p as P)));
    m.hexa('Steel', [[0.1, -0.078, -0.035], [0.1, -0.102, -0.035], [0.1, -0.102, -0.059], [0.1, -0.078, -0.059], [0.12, -0.083, -0.04], [0.12, -0.097, -0.04], [0.12, -0.097, -0.054], [0.12, -0.083, -0.054]].map((p) => place(p as P)));
  }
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
