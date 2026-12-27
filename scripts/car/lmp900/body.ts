import { Mesh, mix, normalOf, type Cut, type Detail, type Mat, type P, type Pt } from '../mesh';
import { stroke } from '../class1/views';
import { FLOOR, FRONT, REAR, type Axle } from './chassis';

/** Points of [z, value], from front to rear. */
export type Line = Pt[];

/** A smooth line through the points that never swings past them (Fritsch and Carlson's monotone cubic). */
export function curve(pts: Line): (z: number) => number {
  const [x, y] = [pts.map(([z]) => -z), pts.map(([, v]) => v)];
  const n = x.length;
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  const m = x.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (z) => {
    const v = -z;
    if (v <= x[0]) return y[0];
    if (v >= x[n - 1]) return y[n - 1];
    const i = x.findIndex((_, k) => v < x[k + 1]);
    const h = x[i + 1] - x[i];
    const t = (v - x[i]) / h;
    const [t2, t3] = [t * t, t * t * t];
    return y[i] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + y[i + 1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2);
  };
}

/**
 * The lines that make a body, each along the car. Across the car, from the outside in, they are: the side, the wing over
 * the wheels, the valley next to it, and the middle part with the nose, the cockpit and the engine.
 */
export interface Lines {
  /** How far out the side stands. */
  side: Line;
  /** The top of the wing: how far out, and how high. */
  crestX: Line;
  crestY: Line;
  /** The inner edge of the wing's top, and the foot of its inner wall. */
  wingX: Line;
  footX: Line;
  /** The height of the valley. A step in it is an air duct. */
  valley: Line;
  /** The middle part: its foot in the valley, its widest place, and its top in the middle of the car. */
  baseX: Line;
  bodyX: Line;
  bodyY: Line;
  middle: Line;
}
export type Part = 'side' | 'wing' | 'valley' | 'body';

export interface BodySpec {
  lines: Lines;
  /** Where the car is measured, besides around the wheels: more places make rounder shapes. Front to rear, first and last included. */
  at: number[];
  /** Of those, the ones that the far car needs too. */
  keep: number[];
  /** How far the nose is swept back towards the outside: [x, metres]. It fades out before the front wheel. */
  sweep: Pt[];
  /** The same at the tail, forwards. */
  tailSweep?: Pt[];
  /** How far the side's top edge is below the top of the wing. */
  round?: number;
  /** The bottom edge of the bodywork. */
  hem?: Line;
  /** Another material than paint, for a part of the car at a place along it. */
  mat?: (part: Part, z: number) => Mat | undefined;
  /** Another class's wheels, and how far in their wells go. None: the LMP900 cars'. */
  chassis?: { front: Axle; rear: Axle; well: number };
}

/** How far in the wheel wells go: just past the tyre. */
const WELL = 0.618;
const lerp = (pts: Pt[]) => (x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [[x0, a], [x1, b]] = [pts[i - 1], pts[i]];
    if (x <= x1) return a + ((b - a) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

/**
 * The skin of a Le Mans prototype, as its left half: one row of points across the car at every place along it, joined up.
 * The wheel arches are cut out of the same rows, so there are no seams.
 */
export class Body {
  readonly m = new Mesh();
  readonly near: boolean;
  readonly line: Record<keyof Lines, (z: number) => number>;
  private readonly axles: { front: Axle; rear: Axle; well: number };

  constructor(
    readonly spec: BodySpec,
    readonly detail: Detail,
  ) {
    this.near = detail === 'near';
    this.axles = spec.chassis ?? { front: FRONT, rear: REAR, well: WELL };
    this.line = Object.fromEntries(Object.entries(spec.lines).map(([k, l]) => [k, curve(l)])) as Body['line'];
    this.skin();
  }

  /** One row across the car, from the bottom of the side to the middle. */
  private row(z: number, bottom: number): P[] {
    const { front, rear } = this.axles;
    const { line: l, near, spec } = this;
    const [side, cx, cy, wx, fx, v, bx, ux, uy, mid] = [l.side(z), l.crestX(z), l.crestY(z), l.wingX(z), l.footX(z), l.valley(z), l.baseX(z), l.bodyX(z), l.bodyY(z), l.middle(z)];
    const edge = Math.max(cy - (spec.round ?? 0.05), bottom + 0.012);
    const top = Math.max(cy, edge + 0.004);
    const drop = Math.max(0, top - v);
    const pts: Pt[] = [
      [side, bottom],
      [side, edge],
      ...(near ? [[side + (cx - side) * 0.3, edge + (top - edge) * 0.7] as Pt] : []),
      [cx, top],
      [wx, top - Math.min(0.045, drop * 0.35)],
      [fx, v],
      [bx, v],
      [ux, uy],
      ...(near ? [[ux * 0.87, uy + (mid - uy) * 0.5] as Pt] : []),
      [ux * 0.52, uy + (mid - uy) * 0.9],
      [0, mid],
    ];
    // The sweep of the nose and the tail bends the rows, and is gone where the wheel arches begin.
    const fade = Math.max(0, z - (front.z + front.arch)) / (spec.at[0] - front.z - front.arch);
    const last = spec.at[spec.at.length - 1];
    const fadeTail = Math.max(0, rear.z - rear.arch - z) / (rear.z - rear.arch - last);
    const [nose, tail] = [lerp(spec.sweep), lerp(spec.tailSweep ?? [[0, 0]])];
    return pts.map(([x, y]): P => [x, y, z - nose(x) * fade + tail(x) * fadeTail]);
  }

  private skin() {
    const { m, near, spec } = this;
    const { front, rear, well: WELL } = this.axles;
    const hem = curve(spec.hem ?? [[2.3, FLOOR], [-2.3, FLOOR]]);
    const steps = near ? 12 : 4;
    const arches = [front, rear].map((a) => {
      const low = Math.asin((FLOOR + 0.01 - a.radius) / a.arch);
      const flat = Array.from({ length: steps + 1 }, (_, k): Pt => {
        const t = (Math.PI * k) / steps;
        return [a.z + a.arch * Math.cos(t), a.radius + a.arch * Math.sin(t)];
      });
      return { ...a, low, flat };
    });
    /** [z, bottom of the side in front of it, behind it]: only at the ends of an arch they differ. */
    const rows: [z: number, ahead: number, behind: number][] = [];
    for (const z of near ? spec.at : spec.keep) if (!arches.some((a) => Math.abs(z - a.z) < a.arch + 0.012)) rows.push([z, hem(z), hem(z)]);
    for (const { flat } of arches) flat.forEach(([z, y], k) => rows.push([z, k === 0 ? hem(z) : y, k === steps ? hem(z) : y]));
    rows.sort((a, b) => b[0] - a[0]);

    const cols: Part[] = near ? ['side', 'wing', 'wing', 'wing', 'wing', 'valley', 'body', 'body', 'body', 'body'] : ['side', 'wing', 'wing', 'wing', 'valley', 'body', 'body', 'body'];
    for (let i = 1; i < rows.length; i++) {
      const [[z0, , b0], [z1, b1]] = [rows[i - 1], rows[i]];
      const [a, b] = [this.row(z0, b0), this.row(z1, b1)];
      for (let k = 1; k < a.length; k++) {
        const mat = spec.mat?.(cols[k - 1], (z0 + z1) / 2) ?? 'Paint';
        this.quad(mat, a[k - 1], b[k - 1], b[k], a[k]);
      }
    }
    // The front and the back: straight down from the first and the last row.
    const [first, last] = [this.row(rows[0][0], rows[0][1]), this.row(rows[rows.length - 1][0], rows[rows.length - 1][1])];
    const down = (row: P[], y: number) => row.map((p): P => [p[0], Math.min(p[1], y), p[2]]);
    const [foot, lip, low] = [down(first, FLOOR), last.map((p): P => [p[0], Math.max(p[1] - 0.045, hem(-2.3)), p[2]]), down(last, 0.3)];
    /** The back of the car is open: the panel under the edge of the deck lies deeper. */
    const deep = ([x, y, z]: P): P => [x, y, z + 0.08];
    for (let k = 1; k < first.length; k++) {
      m.face(spec.mat?.(cols[k - 1], rows[0][0]) ?? 'Paint', [foot[k - 1], foot[k], first[k], first[k - 1]], { dir: [0, 0, 1] });
      m.face('Paint', [lip[k - 1], lip[k], last[k], last[k - 1]], { dir: [0, 0, -1] });
      m.face('Dark', [low[k - 1], low[k], lip[k], lip[k - 1]].map(deep), { dir: [0, 0, -1] });
      m.face('Trim', [lip[k - 1], lip[k], deep(lip[k]), deep(lip[k - 1])], { dir: [0, -1, 0] });
    }
    m.face('Dark', [low[0], lip[0], deep(lip[0]), deep(low[0])], { dir: [-1, 0, 0] });

    // The wells. Their roof comes down a little towards the inside, to stay under the wing.
    for (const { z: cz, radius, arch: r, flat } of arches) {
      const line: Pt[] = [[cz + r, FLOOR], ...flat, [cz - r, FLOOR]];
      const x = (z: number) => this.line.side(z);
      for (let i = 1; i < line.length; i++) {
        const [[za, ya], [zb, yb]] = [line[i - 1], line[i]];
        const inside = (y: number) => (y > radius ? radius + (y - radius) * 0.965 : y);
        const [p, q]: P[] = [[x(za), ya, za], [x(zb), yb, zb]];
        const mid = mix(p, q, 0.5);
        const dir: P = [0, radius - mid[1], cz - mid[2]];
        const [p1, q1]: P[] = near ? [[p[0] - 0.025, ya, za], [q[0] - 0.025, yb, zb]] : [p, q];
        if (near) m.face('Trim', [p, q, q1, p1], { dir });
        m.face('Dark', [p1, q1, [WELL, inside(yb), zb], [WELL, inside(ya), za]], { dir });
      }
      m.face('Dark', [...flat, [cz - r, FLOOR] as Pt, [cz + r, FLOOR] as Pt].map(([z, y]): P => [WELL, y > radius ? radius + (y - radius) * 0.965 : y, z]), { dir: [1, 0, 0] });
    }
  }

  /** Four corners in order, folded along the shorter diagonal. */
  private quad(mat: Mat, a: P, b: P, c: P, d: P) {
    const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const tris: [P, P, P][] = far(a, c) <= far(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
    for (const t of tris) this.m.tri(mat, ...t, { dir: normalOf(t) });
  }

  /** How high the top of the car is at a place, not counting the sweep of the nose and tail. */
  height(x: number, z: number): number {
    const row = this.row(z, FLOOR).slice(1);
    const i = row.findIndex((p, k) => k > 0 && p[0] <= Math.abs(x));
    if (i < 0) return row[row.length - 1][1];
    const [a, b] = [row[i - 1], row[i]];
    return a[0] === b[0] ? b[1] : b[1] + ((a[1] - b[1]) * (Math.abs(x) - b[0])) / (a[0] - b[0]);
  }

  /** Slots across the top of the wing over a front wheel, or anywhere else from above: rules asked for them from 2001. */
  louvres([x0, x1]: Pt, [z0, z1]: Pt, count: number) {
    if (!this.near) return;
    for (let i = 0; i < count; i++) {
      const z = z0 + ((z1 - z0) * (i + 0.5)) / count;
      const w = (Math.abs(z1 - z0) / count) * 0.22;
      this.m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[x0, z - w], [x1, z - w], [x1, z + w], [x0, z + w]], zone: (p) => p[1] > 0.5 });
    }
  }

  /** The small things on the flanks: the gap behind the front wheel, an intake, and shut lines ([from, to] in [z, y]). */
  flanks({ gap, intake, lines = [] }: { gap?: Pt[]; intake?: Pt[]; lines?: [Pt, Pt][] }) {
    const zone = (p: P) => p[0] > 0.9;
    if (gap) this.cut({ axis: 0, mat: 'Dark', wall: 'Dark', depth: 0.08, shape: gap, zone });
    if (intake) this.cut({ axis: 0, mat: 'Dark', depth: 0.05, shape: intake, zone });
    if (this.near) for (const [a, b] of lines) this.m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: stroke(a, b, 0.008), zone });
  }

  /** A shape sunk into the full car. On the far one it is laid on top, which doesn't cut up the paint. */
  cut(cut: Cut) {
    if (this.near) this.m.inlay(cut);
    else this.m.sticker({ ...cut, depth: 0.004 });
  }
}
