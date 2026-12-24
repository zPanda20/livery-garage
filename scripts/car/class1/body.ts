import { Mesh, mix, normalOf, type Cut, type Detail, type P, type Pt } from '../mesh';
import { FLOOR, FRONT, REAR } from './chassis';

/**
 * Builds the skin of a Class 1 body from numbers, as its left half. Each make gives the lines that run the
 * length of the car, its nose and tail, and its cabin. The wheel arches come from the shared chassis.
 */

/** Points of [z, value], from front to rear, with straight lines between them. */
export type Line = Pt[];
export const along = (pts: Line) => (z: number) => {
  if (z >= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [[z0, a], [z1, b]] = [pts[i - 1], pts[i]];
    if (z >= z1) return a + ((b - a) * (z0 - z)) / (z0 - z1);
  }
  return pts[pts.length - 1][1];
};

/** One upright line of the skin, bottom to top: bottom edge, lip, crease, shoulder, crest of the wings. */
export type Column = [P, P, P, P, P];

export interface BodySpec {
  /** From bottom to top and outside to inside: the widest line, the shoulder, the crest of the wings, the edge of bonnet and cabin, the middle. */
  lines: Record<'creaseX' | 'creaseY' | 'shoulderX' | 'shoulderY' | 'crestX' | 'crestY' | 'innerX' | 'innerY' | 'middleY', Line>;
  /** Between the wheels, front to rear: [z, x and y of the bottom edge, x and y of the lip above it]. The far car keeps those marked true. */
  flank: [z: number, lowX: number, lowY: number, lipX: number, lipY: number, far?: boolean][];
  /** How far out the lips of the wheel arches stand at the top. */
  lips: { front: number; rear: number };
  /** Bumper columns from the middle of the car out to the corner. */
  nose: Column[];
  tail: Column[];
  /** The cabin, front to rear: [z, x and y of the roof's edge, y of the roof's middle]. */
  roof: [z: number, x: number, y: number, middle: number][];
  /** The bottom edge of the windscreen, from the middle out, and where the roof's front pillar meets the body. */
  screen: { foot: P[]; pillar: number };
  /** Where the bonnet ends and the deck starts: between them the cabin hides the body. */
  hidden: [from: number, to: number];
}

/** The columns of an arch that go on over the wing, of the 13 there are. */
const FOLDS = [0, 4, 6, 8, 12];
/** The body steps in behind the front wheel. That step doesn't go on over the wing either. */
const STEP = 2;

export const UP = { dir: [0, 1, 0] as P };

export class Body {
  readonly m = new Mesh();
  private readonly line: Record<keyof BodySpec['lines'], (z: number) => number>;
  readonly near: boolean;

  constructor(
    readonly spec: BodySpec,
    readonly detail: Detail,
  ) {
    this.near = detail === 'near';
    this.line = Object.fromEntries(Object.entries(spec.lines).map(([k, l]) => [k, along(l)])) as Body['line'];
    this.shell();
    this.cabin();
  }

  private column(z: number, low: P, lip: P): Column {
    const l = this.line;
    return [low, lip, [l.creaseX(z), Math.max(l.creaseY(z), lip[1] + 0.016), z], [l.shoulderX(z), l.shoulderY(z), z], [l.crestX(z), l.crestY(z), z]];
  }

  private arch({ z: cz, radius, arch: r }: typeof FRONT, out: number): Column[] {
    const steps = this.near ? 12 : 4;
    const start = Math.asin((FLOOR + 0.02 - radius) / r);
    return Array.from({ length: steps + 1 }, (_, k) => {
      const a = start + ((Math.PI - 2 * start) * k) / steps;
      const at = (rr: number, x: number): P => [x, radius + rr * Math.sin(a), cz + rr * Math.cos(a)];
      const lip = at(r + 0.028, out - 0.02 * (1 - Math.max(0, Math.sin(a))));
      // Below the axle the arch turns back in. The bodywork above it doesn't, or it would fold over itself.
      return this.column(cz + (r + 0.028) * Math.sign(Math.cos(a)) * (Math.sin(a) < 0 ? 1 : Math.abs(Math.cos(a))), at(r, lip[0] - 0.004), lip);
    });
  }

  private shell() {
    const { m, near, spec } = this;
    // The far car goes without the row that makes the lip round the wheels.
    const rows = near ? [0, 1, 2, 3, 4] : [0, 2, 3, 4];
    const arches = [this.arch(FRONT, spec.lips.front), this.arch(REAR, spec.lips.rear)];
    const flank = spec.flank.filter((f) => near || f[5]).map(([z, lowX, lowY, lipX, lipY]) => this.column(z, [lowX, lowY, z], [lipX, lipY, z]));
    // Round an arch there are many columns, but with so many the wing above it looks creased. So only some go
    // on over the wing; the tops of the others lie on straight lines between those.
    const middle = [...arches[0], ...flank, ...arches[1]];
    const over = near ? [...FOLDS.map((k) => arches[0][k]), ...flank.slice(STEP), ...FOLDS.map((k) => arches[1][k])] : middle;
    for (let i = 1; i < over.length; i++) {
      const [[a, b], [from, to]] = [[over[i - 1][4], over[i][4]], [middle.indexOf(over[i - 1]), middle.indexOf(over[i])]];
      for (const c of middle.slice(from + 1, to)) c[4] = mix(a, b, (a[2] - c[4][2]) / (a[2] - b[2]));
    }
    const thin = (c: Column[]) => (near ? c : c.filter((_, i) => i % 2 === 0));
    const [nose, tail] = [thin(spec.nose), thin(spec.tail)];
    const side = [...nose, ...middle, ...[...tail].reverse()];
    for (let i = 1; i < side.length; i++) {
      const [p, q] = [side[i - 1], side[i]];
      for (let r = 1; r < rows.length; r++) this.skin([p[rows[r - 1]], q[rows[r - 1]], q[rows[r]], p[rows[r]]]);
    }

    // The bonnet, the ledge beside the cabin and the deck behind it.
    const top = over.map((c): P[] => {
      const z = c[4][2];
      const [x, y, mid] = [this.line.innerX(z), this.line.innerY(z), this.line.middleY(z)];
      const across: P[] = [[0, mid, z], [x / 2, (y + mid * 3) / 4, z], [x, y, z], c[4]];
      return near ? across : across.filter((_, k) => k !== 1);
    });
    for (let i = 1; i < top.length; i++)
      for (let k = 1; k < top[i].length; k++) {
        if (k < top[i].length - 1 && top[i - 1][0][2] < spec.hidden[0] && top[i][0][2] > spec.hidden[1]) continue;
        m.face('Paint', [top[i - 1][k - 1], top[i][k - 1], top[i][k], top[i - 1][k]], UP);
      }
    for (const [end, row] of [[nose, top[0]], [tail, top[top.length - 1]]] as const) this.join(end.map((c) => c[4]), row);

    // Wheel wells and the floor.
    for (const [w, cols] of [[FRONT, arches[0]], [REAR, arches[1]]] as const)
      for (let i = 1; i < cols.length; i++) {
        const [p, q] = [cols[i - 1][0], cols[i][0]];
        const deep = (v: P): P => [0.5, v[1], v[2]];
        const mid = mix(p, q, 0.5);
        m.face('Dark', [p, q, deep(q), deep(p)], { dir: [0, w.radius - mid[1], w.z - mid[2]] });
        if (near) m.tri('Dark', deep(p), deep(q), [0.5, w.radius, w.z], { dir: [1, 0, 0] });
      }
  }

  /**
   * A face of the skin, given bottom front, bottom rear, top rear, top front as you go round the left side.
   * That order always turns the same way, so it also tells the outside where the skin steps in behind a wheel.
   */
  private skin([a, b, c, d]: P[]) {
    for (const t of [[a, b, c], [a, c, d]] as [P, P, P][]) this.m.tri('Paint', ...t, { dir: normalOf(t) });
  }

  /** Fill between the top edge of a bumper and the first row of the bonnet or deck, whatever their numbers of points. */
  private join(edge: P[], row: P[]) {
    let [i, k] = [0, 0];
    while (i < edge.length - 1 || k < row.length - 1) {
      const nextEdge = i < edge.length - 1 && (k === row.length - 1 || edge[i + 1][0] <= row[k + 1][0] + 1e-6);
      if (nextEdge) this.m.tri('Paint', edge[i], edge[++i], row[k], UP);
      else this.m.tri('Paint', edge[i], row[k + 1], row[k++], UP);
    }
  }

  private cabin() {
    const { m, near, spec } = this;
    const base = (z: number): P => [this.line.innerX(z), this.line.innerY(z) - 0.015, z];
    const kept = spec.roof.filter((_, i) => near || i % 2 === 0 || i === spec.roof.length - 1);
    const rows = kept.map(([z, x, y, mid]): P[] => [[0, mid, z], [x * 0.58, mid - (mid - y) * 0.16, z], [x, y, z], base(z)]);
    for (let i = 1; i < rows.length; i++) {
      m.face('Paint', [rows[i - 1][3], rows[i][3], rows[i][2], rows[i - 1][2]], { dir: [1, 0.2, 0] });
      for (let k = 1; k < 3; k++) m.face('Paint', [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]], UP);
    }
    // Closes the gap where the roof runs out over the deck.
    m.face('Paint', rows[rows.length - 1], { dir: [0, 0, -1] });
    const { foot, pillar } = spec.screen;
    const head = rows[0];
    for (let k = 1; k < 3; k++) m.face('Paint', [foot[k - 1], foot[k], head[k], head[k - 1]], { dir: [0, 1, 1] });
    m.tri('Paint', foot[2], base(pillar), head[2], { dir: [1, 0.2, 0] });
    m.tri('Paint', base(pillar), base(spec.roof[0][0]), head[2], { dir: [1, 0.2, 0] });
  }

  /** A shape sunk into the full car. On the far one it is laid on top, which doesn't cut up the paint. */
  cut(cut: Cut) {
    if (this.near) this.m.inlay(cut);
    else this.m.sticker({ ...cut, depth: 0.004 });
  }

  glass(cut: Omit<Cut, 'mat'>) {
    this.cut({ mat: 'Glass', depth: 0.012, ...cut });
  }
}

/** Where to look for a shape: from the front, from the rear, from above, from the left. */
export const front = { axis: 2 as const, zone: (p: P) => p[2] > 1.75 };
export const rear = { axis: 2 as const, from: -1 as const, zone: (p: P) => p[2] < -1.89 };
export const side = { axis: 0 as const };

/** A thin line from a to b, `w` wide: for shut lines and strips of light. */
export const stroke = (a: Pt, b: Pt, w: number): Pt[] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)];
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
};
