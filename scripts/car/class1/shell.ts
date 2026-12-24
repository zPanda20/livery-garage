import * as THREE from 'three';
import { Mesh, mix, normalOf, type Cut, type Detail, type P, type Pt } from '../mesh';
import { along, UP, type Line } from './body';
import { FLOOR, FRONT, REAR, SIZE } from './chassis';

/**
 * The skin of a Class 1 body after the DTM cars of 2019 and 2020, as its left half.
 *
 * Shared by every make: four square arches that stand out from a narrower car, cut open behind the tyres,
 * with a carved channel and a wide sill between them. Each make's own: everything above and between the
 * arches (bonnet, wings, cabin, deck) and the whole nose and tail.
 */

/** The outside of the arches is one flat plane that leans in a little. */
const plane = (y: number) => 0.974 - 0.02 * Math.max(0, y - 0.3);
/** The arch opens at the front bottom, goes over the tyre and stops here, as an angle, so that the tyre shows behind. */
const CUT = 2.55;

/** The top edge of the car's side: [z, y] over each arch, and where the arch's tail ends. */
const FRONT_EDGE: Line = [[1.93, 0.765], [1.76, 0.838], [1.5, 0.85], [1.22, 0.846], [1.0, 0.815]];
const FRONT_TAIL: Pt = [1.02, 0.6];
const REAR_EDGE: Line = [[-0.74, 0.845], [-0.94, 0.888], [-1.25, 0.892], [-1.5, 0.885], [-1.76, 0.835]];
const REAR_TAIL: Pt = [-1.75, 0.6];

/** Across the car, from the nose or tail inwards: bottom, lip, middle, edge, and the top where the bonnet or deck begins. */
export type End = [P, P, P, P, P];

export interface ShellSpec {
  /** Over the top of the car: the crest of the wings, the edge of bonnet and cabin, the middle. */
  lines: Record<'crestX' | 'crestY' | 'innerX' | 'innerY' | 'middleY', Line>;
  /** The door: how far out its top edge stands and how high, and how far the skin below it is carved in. */
  door: { x: Line; y: Line; waist: number };
  /** Bumper columns from the middle of the car out to the corner, which the arches or the shared corner close. */
  nose: End[];
  tail: End[];
  /** The tail's corner behind the rear wheel. */
  corner: number;
  roof: [z: number, x: number, y: number, middle: number][];
  screen: { foot: P[]; pillar: number };
  hidden: [from: number, to: number];
}

export class Shell {
  readonly m = new Mesh();
  readonly near: boolean;
  private readonly line: Record<keyof ShellSpec['lines'], (z: number) => number>;

  constructor(
    readonly spec: ShellSpec,
    readonly detail: Detail,
  ) {
    this.near = detail === 'near';
    this.line = Object.fromEntries(Object.entries(spec.lines).map(([k, l]) => [k, along(l)])) as Shell['line'];
    this.body();
    this.cabin();
  }

  /** Quads between two lines of points on the left side: `a` nearer the front, both from bottom to top. */
  private strip(a: P[], b: P[], mat: 'Paint' | 'Trim' | 'Dark' = 'Paint') {
    for (let i = 1; i < a.length; i++)
      for (const t of [[a[i - 1], b[i - 1], b[i]], [a[i - 1], b[i], a[i]]] as [P, P, P][]) this.m.tri(mat, ...t, { dir: normalOf(t) });
  }

  /** A square arch: a flat side with the wheel's opening in it, and the well behind. */
  private arch({ z: cz, radius, arch: r }: typeof FRONT, front: P[], edge: Line, tail: Pt) {
    const { m, near } = this;
    const steps = near ? 14 : 5;
    const start = Math.asin((FLOOR + 0.02 - radius) / r);
    const lip = Array.from({ length: steps + 1 }, (_, k): Pt => {
      const a = start + ((CUT - start) * k) / steps;
      return [cz + r * Math.cos(a), radius + r * Math.sin(a)];
    });
    const outline: Pt[] = [...front.map(([, y, z]): Pt => [z, y]), ...edge.slice(1), tail, ...[...lip].reverse()];
    const on = ([z, y]: Pt): P => [plane(y), y, z];
    const shape = outline.map(([z, y]) => new THREE.Vector2(z, y));
    for (const t of THREE.ShapeUtils.triangulateShape(shape, [])) m.face('Paint', t.map((i) => on(outline[i])), { dir: [1, 0, 0] });
    // The well: round the tyre, then back under the arch's tail.
    const inside: Pt[] = [...lip, tail];
    for (let i = 1; i < inside.length; i++) {
      const [p, q] = [on(inside[i - 1]), on(inside[i])];
      const deep = ([, y, z]: P): P => [0.52, y, z];
      const mid = mix(p, q, 0.5);
      // A bright edge shows how thick the arch is.
      const [p1, q1] = near ? [p, q].map((v): P => [v[0] - 0.03, v[1], v[2]]) : [p, q];
      if (near) m.face('Trim', [p, q, q1, p1], { dir: [0, radius - mid[1], cz - mid[2]] });
      m.face('Dark', [p1, q1, deep(q), deep(p)], { dir: [0, radius - mid[1], cz - mid[2]] });
    }
    const under = this.line.innerY(cz) - 0.03;
    m.face('Dark', [[0.52, FLOOR, cz + r], [0.52, under - 0.03, cz + r], [0.52, under, cz - r - 0.12], [0.52, FLOOR, cz - r - 0.12]], { dir: [1, 0, 0] });
  }

  private body() {
    const { m, near, spec, line } = this;
    const every = <T>(a: T[]) => (near ? a : a.filter((_, i) => i % 2 === 0));

    // The sides, from the front. The corner of the nose stands at the front of the arch.
    const [f0] = FRONT_EDGE;
    const noseCorner: P[] = [0.075, 0.2, 0.42, f0[1]].map((y): P => [plane(y), y, f0[0]]);
    this.arch(FRONT, noseCorner, FRONT_EDGE, FRONT_TAIL);

    const [doorX, doorY] = [along(spec.door.x), along(spec.door.y)];
    /** The side between the wheels: a flat door, carved in towards the waist, over a sill that stands out as a shelf. */
    const side = (zs: number[]): P[] => {
      const [b, f, h, w, u, e] = zs;
      const x = doorX(e);
      // One flat face from the waist up, for the number.
      const lean = spec.door.waist + 0.025 + ((x - spec.door.waist - 0.025) * 0.18) / (doorY(e) - 0.42);
      return [[0.955, 0.1, b], [0.95, 0.165, f], [spec.door.waist, 0.27, h], [spec.door.waist + 0.025, 0.42, w], [lean, 0.6, u], [x, doorY(e), e]];
    };
    const doors = [side([0.8, 0.8, 0.8, 0.86, 0.97, 0.985]), ...(near ? [0.55, 0.1, -0.3] : [0.1]).map((z) => side(Array(6).fill(z))), side([-0.56, -0.56, -0.58, -0.59, -0.6, -0.6])];
    for (let i = 1; i < doors.length; i++) this.strip(doors[i - 1], doors[i]);
    const [r0] = REAR_EDGE;
    const ramp: P[] = [0.1, 0.165, 0.27, 0.42, 0.6, r0[1]].map((y): P => [plane(y), y, r0[0]]);
    this.strip(doors[doors.length - 1], ramp);
    this.arch(REAR, ramp, REAR_EDGE, REAR_TAIL);
    // The channel behind the front wheel, from the well out to the door, and the back of the arch above it.
    const first = doors[0];
    this.strip(first.map(([, y]): P => [0.52, y, 1.14]), first, 'Trim');
    const back = (top: Pt, low: Pt, [x, y, z]: P) => m.face('Dark', [[plane(top[1]), top[1], top[0]], [plane(low[1]), low[1], low[0]], [x, low[1], z], [x, y, z]], { dir: [0, 0, -1] });
    const lastF = FRONT_EDGE[FRONT_EDGE.length - 1];
    back(lastF, FRONT_TAIL, first[5]);

    // Behind the rear wheel the car is narrower again.
    const c = spec.corner;
    const lastR = REAR_EDGE[REAR_EDGE.length - 1];
    const corner: P[] = [[c, 0.3, -1.86], [c, 0.42, -1.84], [c, 0.6, -1.775], [c, lastR[1] - 0.004, -1.775]];
    back(lastR, REAR_TAIL, corner[3]);
    this.strip(corner.map(([, y]): P => [0.52, y, -1.62]), corner, 'Dark');

    // The nose and the tail.
    const [nose, tail] = [every(spec.nose), every(spec.tail)];
    for (let i = 1; i < nose.length; i++) this.strip(nose[i - 1].slice(0, 5), nose[i].slice(0, 5));
    this.strip(nose[nose.length - 1].slice(0, 4), noseCorner);
    const back2 = [...tail].reverse();
    this.strip(corner, back2[0].slice(0, 4));
    for (let i = 1; i < back2.length; i++) this.strip(back2[i - 1].slice(0, 5), back2[i].slice(0, 5));

    // Over the top, station by station: the side's edge, the shoulder, the crest, the inner edge, the middle.
    const station = (z: number, x: number, y: number, chamfer: number): P[] => {
      const crest: P = [line.crestX(z), Math.max(line.crestY(z), y + 0.01), z];
      const [ix, iy, mid] = [line.innerX(z), line.innerY(z), line.middleY(z)];
      const row: P[] = [[x, y, z], [x - chamfer, y + chamfer * 0.75, z], crest, [ix, iy, z], [ix / 2, (iy + mid * 3) / 4, z], [0, mid, z]];
      return near ? row : row.filter((_, k) => k !== 1 && k !== 4);
    };
    const top = [
      ...FRONT_EDGE.map(([z, y]) => station(z, plane(y), y, 0.035)),
      ...doors.map((d) => station(d[5][2], d[5][0], d[5][1], 0.025)),
      ...REAR_EDGE.map(([z, y]) => station(z, plane(y), y, 0.035)),
      station(corner[3][2], c, corner[3][1], 0.03),
    ];
    for (let i = 1; i < top.length; i++)
      for (let k = 1; k < top[i].length; k++) {
        if (k >= (near ? 4 : 3) && top[i - 1][0][2] < spec.hidden[0] && top[i][0][2] > spec.hidden[1]) continue;
        m.face('Paint', [top[i - 1][k - 1], top[i][k - 1], top[i][k], top[i - 1][k]], UP);
      }
    for (const [end, row] of [[nose, top[0]], [tail, top[top.length - 1]]] as const) this.join(end.map((e) => e[4]), [...row].reverse());
    // The little triangle between the last bumper column's edge and the arch.
    for (const [end, row] of [[nose, top[0]], [tail, top[top.length - 1]]] as const) m.tri('Paint', end[end.length - 1][3], row[0], end[end.length - 1][4], { dir: [0.5, 1, 0] });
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
    const rows = kept.map(([z, x, y, mid]): P[] => [[0, mid, z], [x * 0.62, mid - (mid - y) * 0.2, z], [x, y, z], base(z)]);
    for (let i = 1; i < rows.length; i++) {
      m.face('Paint', [rows[i - 1][3], rows[i][3], rows[i][2], rows[i - 1][2]], { dir: [1, 0.2, 0] });
      for (let k = 1; k < 3; k++) m.face('Paint', [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]], UP);
    }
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

const BLADE = 0.05;

/** What stands under and behind the body: splitter, floor, diffuser and a wing with one wide blade. */
export function underside(m: Mesh, detail: Detail, foot: { z: number; y: number }): void {
  const near = detail === 'near';
  // The splitter: a wide flat blade with a step up at each corner.
  const edge: P[] = [[0, BLADE, SIZE.nose], [0.45, BLADE, 2.48], [0.78, BLADE, 2.41], [0.93, BLADE, 2.29], [0.974, BLADE, 2.16], [0.974, BLADE, 1.88], [0, BLADE, 1.88]];
  if (near) {
    m.plate('Trim', edge, [0, 0.02, 0]);
    m.plate('Trim', [[0.974, BLADE, 2.2], [0.974, BLADE, 1.88], [0.974, 0.3, 1.9], [0.974, 0.24, 2.03]], [-0.012, 0, 0]);
  } else m.face('Trim', edge, { dir: [0, 1, 0] });
  // The floor between the wheels: as wide as the arches, with an upright edge.
  const plan: P[] = [[0.52, BLADE, 1.14], [0.8, BLADE, 1.1], [0.974, BLADE, 0.92], [0.974, BLADE, -0.84], [0.52, BLADE, -0.84]];
  if (near) {
    m.plate('Trim', plan, [0, 0.022, 0]);
    // The board that splits the air behind the front wheel.
    m.plate('Trim', [[0.95, BLADE, 1.0], [0.95, BLADE, 0.62], [0.95, 0.17, 0.7], [0.95, 0.31, 0.9], [0.95, 0.31, 1.0]], [-0.014, 0, 0]);
  } else m.face('Trim', plan, { dir: [0, 1, 0] });
  m.face('Trim', [[0, FLOOR - 0.02, 2.2], [0.62, FLOOR - 0.02, 2.2], [0.62, FLOOR - 0.02, -1.6], [0, FLOOR - 0.02, -1.6]], { dir: [0, -1, 0] });

  // The diffuser: tall, square and nearly as wide as the car.
  const [y0, y1, z0, z1] = [0.07, 0.34, -1.64, -2.215];
  const outer = 0.86;
  m.face('Dark', [[0, y0, z0], [outer - 0.2, y0, z0], [outer, y1 - 0.02, z1 + 0.1], [0, y1 - 0.02, z1 + 0.02]], { dir: [0, -0.4, -1] });
  m.plate('Trim', [[0, y1, -1.8], [outer, y1, -1.8], [outer, y1, z1 + 0.06], [0.6, y1, z1], [0, y1, z1]], [0, -0.022, 0]);
  if (near) {
    for (const x of [0.16, 0.38, 0.6]) m.plate('Trim', [[x, 0.06, z0 - 0.1], [x, 0.075, z1 - 0.005], [x, y1 - 0.02, z1 + 0.005], [x, 0.16, z0 - 0.1]], [0.012, 0, 0]);
    m.plate('Trim', [[outer, 0.06, -1.76], [outer, 0.075, z1 + 0.03], [outer, y1, z1 + 0.05], [outer, y1, -1.8]], [0.016, 0, 0]);
  } else m.face('Trim', [[outer, 0.06, -1.76], [outer, 0.075, z1 + 0.03], [outer, y1, z1 + 0.05], [outer, y1, -1.8]], { dir: [1, 0, 0] });

  // The wing: one blade, the full width of the car, between square end plates.
  const half = 0.955;
  type Row = [z: number, y: number, t: number];
  const blade: Row[] = near ? [[-2.13, 1.045, 0.006], [-2.19, 1.062, 0.024], [-2.33, 1.075, 0.024], [-2.475, 1.122, 0.006]] : [[-2.13, 1.045, 0.012], [-2.475, 1.122, 0.012]];
  const at = ([z, y, t]: Row): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]];
  for (let i = 1; i < blade.length; i++) {
    const [a, b] = [at(blade[i - 1]), at(blade[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face('Paint2', [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(blade[0]), { dir: [0, 0, 1] });
  m.face('Trim', at(blade[blade.length - 1]), { dir: [0, 0, -1] });
  const end: P[] = [[half, 0.9, -2.16], [half, 1.09, -2.08], [half, 1.148, -2.13], [half, 1.148, SIZE.wing], [half, 0.86, SIZE.wing], [half, 0.86, -2.3]];
  if (near) m.plate('Paint2', end, [0.018, 0, 0]);
  else for (const dir of [1, -1]) m.face('Paint2', end.map(([x, y, z]): P => [x + 0.008, y, z]), { dir: [dir, 0, 0] });
  const x = 0.32;
  const { z, y } = foot;
  const neck: Pt[][] = [
    [[z, y], [z - 0.2, y], [-2.1, 1.05], [-2.02, 1.06]],
    [[-2.02, 1.06], [-2.1, 1.05], [-2.15, 1.1], [-2.1, 1.143]],
    [[-2.1, 1.143], [-2.15, 1.1], [-2.24, 1.085], [-2.33, 1.1]],
  ];
  if (near) for (const s of neck) m.plate('Trim', s.map(([v, u]): P => [x, u, v]), [0.018, 0, 0]);
  else for (const dir of [1, -1]) m.face('Trim', [[x, y, z], [x, y, z - 0.2], [x, 1.05, -2.2], [x, 1.05, -2.1]], { dir: [dir, 0, 0] });
}
