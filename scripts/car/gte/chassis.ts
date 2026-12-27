import { wheel as plainWheel } from '../class1/chassis';
import { mix, type Detail, type Mat, type Mesh, type Node, type P, type Pt } from '../mesh';

/**
 * What every GTE car shares: the size, the wheels, the black floor with its splitter, side blades and deep diffuser, and the
 * wing's blade. The size is close to the average of the real cars: 4.62 m long without the wing, 2 m wide, 2.68 m between the
 * axles. The body is each car's own, on the GT1 cars' `Shell`.
 */
export const SIZE = { nose: 2.36, tail: -2.26, wing: -2.42, half: 1, height: 1.2 };
export const FRONT = { z: 1.34, x: 0.838, radius: 0.335, halfWidth: 0.145, arch: 0.362 };
export const REAR = { z: -1.34, x: 0.825, radius: 0.35, halfWidth: 0.158, arch: 0.378 };
/** The underside of the paint. The floor lies below it. */
export const FLOOR = 0.1;
/** What the body needs to know of it. */
export const CHASSIS = { front: FRONT, rear: REAR, well: 0.645, under: [[2, FLOOR], [-1.72, FLOOR], [-1.9, 0.15]] as Pt[], steps: 11 };
const BLADE = 0.05;
/** The wing's blade: [z, y, half its thickness], from front to rear, before it is lifted. It ends where the car ends. */
const WING: [z: number, y: number, t: number][] = [[-2.06, 0.985, 0.006], [-2.13, 0.997, 0.02], [-2.27, 1.004, 0.018], [-2.408, 1.03, 0.006]];
const WING_HALF = 0.93;

export interface Aero {
  /** The splitter's front edge from the middle outwards: [x, z]. One point has to lie at z 2.36. */
  splitter: Pt[];
  /** How far the wing is moved up and forward, half its width, and its two supports: how far out they stand, and convex pieces of [z, y]. They may reach over the blade, like a swan's neck. */
  wing: { lift: number; forward?: number; half?: number; support: { x: number; shapes: Pt[][] } };
  /** The wing's end plates, seen from the left: [z, y]. None reaches behind z -2.42. */
  plate: Pt[];
  /** The black blade along the sill, seen from the left: [z, y] of its top edge, from front to rear. */
  sill?: Pt[];
  /** The black walls at the outside of the diffuser: [z, y]. */
  wall?: Pt[];
  /** How high the diffuser ends, how far out, how far back, and where its fins stand, as parts of its width. */
  diffuser?: { high: number; wide: number; end?: number; fins?: number[] };
  /** The car's own file draws the diffuser. */
  ownDiffuser?: boolean;
}

/** The splitter, the floor, the side blades, the diffuser and the wing, as the left half. */
export function underside(m: Mesh, detail: Detail, { splitter, wing, plate, sill = [[0.96, 0.12], [-0.95, 0.12]], wall, ownDiffuser, diffuser: { high, wide, end = SIZE.tail, fins = [0.2, 0.46, 0.74] } = { high: 0.2, wide: 0.7 } }: Aero): void {
  const near = detail === 'near';
  const flat = (pts: Pt[], thick: number) => {
    const at = pts.map(([x, z]): P => [x, BLADE, z]);
    if (near) m.plate('Trim', at, [0, thick, 0]);
    else m.face('Trim', at.map(([x, y, z]): P => [x, y + thick, z]), { dir: [0, 1, 0] });
  };
  const upright = (mat: Mat, x: number, shape: Pt[], thick: number) => {
    const pts = shape.map(([z, y]): P => [x, y, z]);
    if (near) m.plate(mat, pts, [thick, 0, 0]);
    else for (const dir of [1, -1]) m.face(mat, pts, { dir: [dir, 0, 0] });
  };
  flat([...splitter, [splitter[splitter.length - 1][0], 1.74], [0, 1.74]], 0.02);
  // Between the wheels the floor stands out under the sill, with an upright edge.
  flat([[0.5, 0.95], [0.9, 0.95], [0.99, 0.86], [0.99, -0.93], [0.5, -0.93]], 0.022);
  for (let i = 1; i < sill.length; i++) {
    const [[z0, y0], [z1, y1]] = [sill[i - 1], sill[i]];
    upright('Trim', 0.968, [[z0, BLADE], [z0, y0], [z1, y1], [z1, BLADE]], 0.014);
  }
  m.face('Trim', [[0, FLOOR - 0.03, 2.1], [0.6, FLOOR - 0.03, 2.1], [0.6, FLOOR - 0.03, -1.6], [0, FLOOR - 0.03, -1.6]], { dir: [0, -1, 0] });

  // The diffuser climbs from the rear axle and ends in a shelf behind the bumper: the mark of these cars from behind.
  const z0 = -1.62;
  if (!ownDiffuser) m.face('Dark', [[0, 0.07, z0], [wide, 0.07, z0], [wide, high, end + 0.03], [0, high, end + 0.03]], { dir: [0, -0.4, -1] });
  // Behind the bumper it is dark: no light comes through above the diffuser.
  m.face('Dark', [[0, 0.08, -1.84], [0.84, 0.08, -1.84], [0.84, 0.5, -1.84], [0, 0.5, -1.84]], { dir: [0, 0, -1] });
  if (ownDiffuser) {
    // Nothing of the shared one.
  } else if (near) {
    m.plate('Trim', [[0, high, -1.95], [wide, high, -1.95], [wide, high, end + 0.04], [wide * 0.8, high, end], [0, high, end]], [0, 0.018, 0]);
    for (const x of fins.map((t) => t * wide)) m.plate('Trim', [[x, 0.055, z0 - 0.12], [x, 0.065, end + 0.06], [x, high, end + 0.02], [x, 0.12, z0 - 0.12]], [0.012, 0, 0]);
  } else {
    m.face('Trim', [[0, high - 0.02, end], [wide, high - 0.02, end], [wide, high + 0.02, end], [0, high + 0.02, end]], { dir: [0, 0, -1] });
    m.face('Trim', [[0, high + 0.02, end], [wide, high + 0.02, end], [wide, high + 0.02, -1.95], [0, high + 0.02, -1.95]], { dir: [0, 1, 0] });
  }
  if (!ownDiffuser) upright('Trim', wide, wall ?? [[z0 - 0.1, 0.055], [end + 0.08, 0.06], [end + 0.02, high + 0.018], [-1.95, high + 0.018]], 0.016);

  const { lift, forward = 0, half = WING_HALF } = wing;
  const rows = near ? WING : ([[WING[0][0], WING[0][1], 0.012], [WING[3][0], WING[3][1], 0.012]] as typeof WING);
  const at = ([z, y, t]: number[]): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]].map(([a, b, c]): P => [a, b + lift, c + forward]);
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [at(rows[i - 1]), at(rows[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face('Paint2', [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(rows[0]), { dir: [0, 0, 1] });
  m.face('Paint2', at(rows[rows.length - 1]), { dir: [0, 0, -1] });
  // A small flap stands up along the rear edge: from behind it is what you see of the wing.
  if (near) m.plate('Paint2', [[0, 1.026, -2.4], [half, 1.026, -2.4], [half, 1.052, -2.406], [0, 1.052, -2.406]].map(([x, y, z]): P => [x, y + lift, z + forward]), [0, 0, -0.008]);
  upright('Paint2', half, plate, 0.016);
  for (const shape of wing.support.shapes) upright('Trim', wing.support.x, shape, 0.02);
}

/** A round lamp that stands out of the tail: a short tube with a ring of light, and another colour inside. */
export function roundLamp(m: Mesh, detail: Detail, [x, y, z]: P, r: number, inside: Mat, ring = 0.62): void {
  const n = detail === 'near' ? 14 : 8;
  const at = (radius: number, k: number, dz: number): P => [x + radius * Math.cos((k * 2 * Math.PI) / n), y + radius * Math.sin((k * 2 * Math.PI) / n), z + dz];
  for (let k = 0; k < n; k++) {
    if (detail === 'near') m.face('Dark', [at(r, k, 0.12), at(r, k + 1, 0.12), at(r, k + 1, 0), at(r, k, 0)], { from: [x, y, z + 0.06] });
    m.face('Taillight', [at(r * ring, k, 0), at(r, k, 0), at(r, k + 1, 0), at(r * ring, k + 1, 0)], { dir: [0, 0, -1] });
  }
  m.face(inside, Array.from({ length: n }, (_, k) => at(r * ring, k, 0.006)), { dir: [0, 0, -1] });
}

/** A wheel with ten spokes that split like a Y, as most GTE cars have. */
function wheel(detail: Detail, axle: typeof FRONT, rims: 'silver' | 'dark'): Mesh {
  const m = plainWheel(detail, axle, 0);
  const w = axle.halfWidth;
  for (let s = 0; s < (detail === 'near' ? 10 : 0); s++) {
    const a = (2 * Math.PI * s) / 10;
    const p = (x: number, r: number, turn: number): P => [x, r * Math.cos(a + turn), r * Math.sin(a + turn)];
    const bar = (i0: P, i1: P, o0: P, o1: P, sides: [P, P][]) => {
      m.face('Rim', [i0, o0, o1, i1], { dir: [1, 0, 0] });
      const middle = mix(mix(i0, i1, 0.5), mix(o0, o1, 0.5), 0.5);
      const behind = (q: P): P => [q[0] - 0.024, q[1], q[2]];
      for (const [q, r] of sides) m.face('Rim', [q, r, behind(r), behind(q)], { from: middle });
    };
    const fork = 0.115;
    const x = 0.075 + (w - 0.091) * 0.35;
    bar(p(0.075, 0.055, -0.2), p(0.075, 0.055, 0.2), p(x, fork, -0.1), p(x, fork, 0.1), []);
    for (const t of [1, -1]) {
      const [i0, i1, o0, o1] = [p(x, fork, -0.02 * t), p(x, fork, 0.1 * t), p(w - 0.016, 0.23, 0.13 * t), p(w - 0.016, 0.23, 0.2 * t)];
      bar(i0, i1, o0, o1, [[i1, o1]]);
    }
  }
  if (rims === 'silver') for (const t of m.tris) if (t.mat === 'Rim') t.mat = 'Steel';
  return m;
}

/** The finished car: the whole body, and the four wheels in their shared places. The same on every car, silver or dark. */
export function assemble(body: Mesh, detail: Detail, rims: 'silver' | 'dark'): Node[] {
  const [front, rear] = [FRONT, REAR].map((axle) => wheel(detail, axle, rims));
  return [
    { name: 'Body', mesh: body },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
