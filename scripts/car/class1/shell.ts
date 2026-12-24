import * as THREE from 'three';
import { Mesh, mix, normalOf, type Cut, type Detail, type P, type Pt } from '../mesh';
import { along, UP, type Line } from './views';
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
/** The front arch stops here behind the wheel, as an angle: the air comes out through a black gap. The rear one goes all the way round. */
const CUT = 2.72;

/** The top edge of the car's side: [z, y] over each arch, and where the front arch ends. The arches stand only just above the tyres. */
const FRONT_EDGE: Line = [[1.93, 0.7], [1.76, 0.765], [1.62, 0.793], [1.3, 0.794], [1.04, 0.755]];
const FRONT_TAIL: Pt = [1.06, 0.46];
const REAR_EDGE: Line = [[-0.74, 0.765], [-0.95, 0.812], [-1.2, 0.828], [-1.5, 0.823], [-1.93, 0.782]];
/** Where the paint stops and the black floor begins, along the doors. */
const HEM = 0.35;
/** How far in the wheel wells go: just past the tyre, so that they stay under a low bonnet. */
const WELL = 0.63;

/** Across the car, from the nose or tail inwards: bottom, lip, middle, edge, and the top where the bonnet or deck begins. */
export type End = [P, P, P, P, P];

export interface ShellSpec {
  /** Over the top of the car: the crest of the wings, the edge of bonnet and cabin, the middle. */
  lines: Record<'crestX' | 'crestY' | 'innerX' | 'innerY' | 'middleY', Line>;
  /** The door: how far out it stands at its top edge and at its hem, and how high the top edge is. */
  door: { x: Line; y: Line; hem: number };
  /** Bumper columns from the middle of the car out to the corner. */
  nose: End[];
  tail: End[];
  roof: [z: number, x: number, y: number, middle: number][];
  screen: { foot: P[]; pillar: number };
  hidden: [from: number, to: number];
  /** How high the paint stands at the front end of the front arch, where the nose begins. */
  corner?: number;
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

  /** A square arch: a flat side with the wheel's opening in it, and the well behind. `back` goes down from its top edge. */
  private arch({ z: cz, radius, arch: r }: typeof FRONT, front: P[], edge: Line, back: Pt[], open: boolean) {
    const { m, near } = this;
    const steps = near ? 14 : 5;
    const start = Math.asin((FLOOR + 0.02 - radius) / r);
    const stop = open ? CUT : Math.PI - start;
    const lip = Array.from({ length: steps + 1 }, (_, k): Pt => {
      const a = start + ((stop - start) * k) / steps;
      return [cz + r * Math.cos(a), radius + r * Math.sin(a)];
    });
    const outline: Pt[] = [...front.map(([, y, z]): Pt => [z, y]), ...edge.slice(1), ...back, ...[...lip].reverse()];
    const on = ([z, y]: Pt): P => [plane(y), y, z];
    const shape = outline.map(([z, y]) => new THREE.Vector2(z, y));
    for (const t of THREE.ShapeUtils.triangulateShape(shape, [])) m.face('Paint', t.map((i) => on(outline[i])), { dir: [1, 0, 0] });
    // The well: round the tyre and, on an open arch, back under its tail.
    const inside: Pt[] = open ? [...lip, back[back.length - 1]] : lip;
    for (let i = 1; i < inside.length; i++) {
      const [p, q] = [on(inside[i - 1]), on(inside[i])];
      const deep = ([, y, z]: P): P => [WELL, y, z];
      const mid = mix(p, q, 0.5);
      const dir: P = [0, radius - mid[1], cz - mid[2]];
      // The edge shows how thick the arch is.
      const [p1, q1] = near ? [p, q].map((v): P => [v[0] - 0.03, v[1], v[2]]) : [p, q];
      if (near) m.face('Trim', [p, q, q1, p1], { dir });
      m.face('Dark', [p1, q1, deep(q), deep(p)], { dir });
    }
    m.face('Dark', [[WELL, FLOOR, cz + r], [WELL, 0.58, cz + r], [WELL, 0.7, cz - r - 0.12], [WELL, FLOOR, cz - r - 0.12]], { dir: [1, 0, 0] });
  }

  private body() {
    const { m, near, spec, line } = this;
    const every = <T>(a: T[]) => (near ? a : a.filter((_, i) => i % 2 === 0));
    const flat = (z: number, ys: number[]): P[] => ys.map((y) => [plane(y), y, z]);

    // The sides, from the front. The corner of the nose stands at the front of the arch.
    const f0: Pt = [FRONT_EDGE[0][0], spec.corner ?? FRONT_EDGE[0][1]];
    const frontEdge: Line = [f0, ...FRONT_EDGE.slice(1)];
    const noseCorner = flat(f0[0], [0.075, 0.22, 0.42, f0[1]]);
    this.arch(FRONT, noseCorner, frontEdge, [FRONT_TAIL], true);

    const [doorX, doorY] = [along(spec.door.x), along(spec.door.y)];
    const { hem } = spec.door;
    /** The side between the wheels, bottom to top: the black floor's edge, its shelf, the step up to the hem, and one flat door. */
    const side = (low: number, high: number): P[] => [[0.955, 0.075, low], [0.95, 0.2, low], [hem - 0.05, 0.235, low], [hem - 0.02, HEM - 0.002, low], [hem, HEM, low], [doorX(high), doorY(high), high]];
    const doors = [side(0.93, 1.02), ...(near ? [0.62, 0.2] : []).map((z) => side(z, z)), side(-0.58, -0.58)];
    const [r0] = REAR_EDGE;
    const ramp = flat(r0[0], [0.075, 0.2, 0.235, HEM - 0.002, HEM, r0[1]]);
    const between = [...doors, ramp];
    for (let i = 1; i < between.length; i++) {
      this.strip(between[i - 1].slice(0, 4), between[i].slice(0, 4), 'Trim');
      this.strip(between[i - 1].slice(4), between[i].slice(4));
    }
    const tailCorner = flat(-1.93, [0.13, 0.42, 0.64, REAR_EDGE[REAR_EDGE.length - 1][1]]);
    this.arch(REAR, ramp, REAR_EDGE, [...tailCorner].reverse().slice(1).map(([, y, z]): Pt => [z, y]), false);
    // Behind the front wheel: from the well out to the door, and the back of the arch.
    const [first] = doors;
    this.strip(first.map(([, y]): P => [WELL, y, 1.13]), first, 'Dark');
    const lastF = FRONT_EDGE[FRONT_EDGE.length - 1];
    m.face('Dark', [[plane(lastF[1]), lastF[1], lastF[0]], [plane(FRONT_TAIL[1]), FRONT_TAIL[1], FRONT_TAIL[0]], [hem, FRONT_TAIL[1], first[4][2] + 0.03], first[5]], { dir: [0, 0, -1] });

    // The nose and the tail.
    const [nose, tail] = [every(spec.nose), every(spec.tail)];
    for (let i = 1; i < nose.length; i++) this.strip(nose[i - 1], nose[i]);
    this.strip(nose[nose.length - 1].slice(0, 4), noseCorner);
    const inward = [...tail].reverse();
    this.strip(tailCorner, inward[0].slice(0, 4));
    for (let i = 1; i < inward.length; i++) this.strip(inward[i - 1], inward[i]);

    // Over the top, station by station: the side's edge, the shoulder, the crest, the inner edge, the middle.
    const station = (z: number, x: number, y: number, chamfer: number): P[] => {
      const crest: P = [line.crestX(z), Math.max(line.crestY(z), y + 0.01), z];
      const [ix, iy, mid] = [line.innerX(z), line.innerY(z), line.middleY(z)];
      const row: P[] = [[x, y, z], [x - chamfer, y + chamfer * 0.75, z], crest, [ix, iy, z], [ix / 2, (iy + mid * 3) / 4, z], [0, mid, z]];
      return near ? row : row.filter((_, k) => k !== 1 && k !== 4);
    };
    const top = [
      ...frontEdge.map(([z, y]) => station(z, plane(y), y, 0.03)),
      ...doors.map((d) => station(d[5][2], d[5][0], d[5][1], 0.025)),
      ...REAR_EDGE.map(([z, y]) => station(z, plane(y), y, 0.03)),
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

  /** The windscreen, with the strip for the series across its top. */
  windscreen() {
    const { screen, roof } = this.spec;
    const [z, x, y, mid] = roof[0];
    const head: P[] = [[0, mid, z], [x * 0.62, mid - (mid - y) * 0.2, z], [x, y, z]];
    const at = (k: number, t: number): Pt => {
      const [px, py] = mix(screen.foot[k], head[k], t);
      return [k === 2 ? px - 0.02 : px, py];
    };
    /** The strip's lower edge hangs a little in the middle, so that it looks straight from the front. */
    const edge = [at(0, 0.67), at(1, 0.71), at(2, 0.775)];
    const zone = (p: P) => p[2] > z - 0.02 && p[2] < screen.foot[0][2] + 0.02 && p[1] > screen.foot[2][1] && p[0] < screen.foot[2][0];
    this.cut({ axis: 2, mat: 'Strip', depth: 0, shape: [...edge, at(2, 0.97), at(1, 0.97), at(0, 0.97)], zone });
    this.glass({ axis: 2, shape: [at(0, 0.06), at(1, 0.06), at(2, 0.06), ...[...edge].reverse()], zone });
  }

  /** The height of the bonnet at a point, as `body` builds it. */
  private bonnet(x: number, z: number): number {
    const [ix, iy, mid] = [this.line.innerX(z), this.line.innerY(z), this.line.middleY(z)];
    const half = (iy + mid * 3) / 4;
    return x < ix / 2 ? mid + ((half - mid) * x) / (ix / 2) : half + ((iy - half) * (x - ix / 2)) / (ix / 2);
  }

  /**
   * A deep opening in the bonnet, where the air from the radiator comes out: a drop at the front, a floor that climbs back
   * up to the windscreen, and vanes along it. Corners [x, z]: front inside, front outside, rear outside, rear inside.
   */
  vent(shape: [Pt, Pt, Pt, Pt], vanes = 2) {
    const { m } = this;
    const zone = (p: P) => p[2] > this.spec.screen.foot[2][2] && p[1] > 0.55 && p[1] < 0.8;
    if (!this.near) return this.m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape, zone });
    m.inlay({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.13, shape, zone });
    const on = ([x, z]: Pt, down: number): P => [x, this.bonnet(x, z) - down, z];
    const [a, b, c, d] = shape;
    m.face('Trim', [on(a, 0.1), on(b, 0.1), on(c, 0.018), on(d, 0.018)], UP);
    const between = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    for (let k = 1; k <= vanes; k++) {
      const [p, q] = [between(a, b, k / (vanes + 1)), between(d, c, k / (vanes + 1))];
      m.plate('Trim', [on(p, 0.11), on(p, 0.03), on(q, 0.004), on(q, 0.03)], [0.014, 0, 0]);
    }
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
    m.plate('Trim', [[0.974, BLADE, 2.2], [0.974, BLADE, 1.94], [0.974, 0.3, 1.94], [0.974, 0.24, 2.03]], [-0.012, 0, 0]);
  } else m.face('Trim', edge, { dir: [0, 1, 0] });
  // The floor between the wheels: as wide as the arches.
  const plan: P[] = [[0.52, BLADE, 1.14], [0.8, BLADE, 1.1], [0.974, BLADE, 0.96], [0.974, BLADE, -0.84], [0.52, BLADE, -0.84]];
  if (near) m.plate('Trim', plan, [0, 0.022, 0]);
  else m.face('Trim', plan, { dir: [0, 1, 0] });
  if (near) {
    // On the sill: a blade that turns the air out behind the front wheel, a rib along the shelf, and a kick up ahead of the rear wheel.
    m.plate('Trim', [[0.955, 0.075, 0.9], [0.955, 0.33, 0.86], [0.955, 0.33, 0.74], [0.955, 0.2, 0.46], [0.955, 0.075, 0.46]], [0.016, 0, 0]);
    m.plate('Trim', [[0.955, 0.075, -0.42], [0.955, 0.2, -0.42], [0.955, 0.33, -0.66], [0.955, 0.33, -0.76], [0.955, 0.075, -0.76]], [0.016, 0, 0]);
    for (const z of [0.3, 0.02, -0.26]) m.plate('Trim', [[0.84, 0.2, z], [0.965, 0.2, z], [0.965, 0.235, z], [0.845, 0.335, z]], [0, 0, -0.016]);
  }
  m.face('Trim', [[0, FLOOR - 0.02, 2.2], [0.62, FLOOR - 0.02, 2.2], [0.62, FLOOR - 0.02, -1.6], [0, FLOOR - 0.02, -1.6]], { dir: [0, -1, 0] });

  // The diffuser: a black box across the whole tail, open to the rear.
  const [y0, y1, z0, z1] = [0.07, 0.36, -1.64, -2.2];
  const outer = 0.84;
  m.face('Dark', [[0, y0, z0], [outer, y0, z0], [outer, y1 - 0.02, z1 + 0.12], [0, y1 - 0.02, z1 + 0.03]], { dir: [0, -0.4, -1] });
  if (near) {
    m.plate('Trim', [[0, y1, -1.95], [0.86, y1, -1.95], [0.86, y1, z1 + 0.05], [0.62, y1, z1 - 0.012], [0, y1, z1 - 0.015]], [0, -0.03, 0]);
    for (const x of [0.2, 0.43, 0.66]) m.plate('Trim', [[x, 0.06, z0 - 0.1], [x, 0.075, z1], [x, y1 - 0.02, z1], [x, 0.16, z0 - 0.1]], [0.014, 0, 0]);
    // The blade at the end of the car, outside the paint.
    m.plate('Trim', [[0.85, 0.075, -1.78], [0.85, 0.085, -2.15], [0.85, 0.36, -2.15], [0.85, 0.36, -1.95]], [0.02, 0, 0]);
  } else m.face('Trim', [[0, y1 + 0.03, z1 - 0.015], [0.86, y1 + 0.03, z1 + 0.05], [0.86, y1 - 0.08, z1 + 0.05], [0, y1 - 0.08, z1 - 0.015]], { dir: [0, 0, -1] });

  // The wing: one thin straight blade, nearly the full width of the car, hung from two swan necks.
  const half = 0.95;
  type Row = [z: number, y: number, t: number];
  const blade: Row[] = near ? [[-2.17, 1.062, 0.005], [-2.24, 1.07, 0.018], [-2.36, 1.082, 0.016], [-2.48, 1.108, 0.005]] : [[-2.17, 1.062, 0.01], [-2.48, 1.108, 0.01]];
  const at = ([z, y, t]: Row): P[] => [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]];
  for (let i = 1; i < blade.length; i++) {
    const [a, b] = [at(blade[i - 1]), at(blade[i])];
    m.face('Trim', [a[0], b[0], b[1], a[1]], { dir: [0, -1, 0] });
    m.face('Paint2', [a[3], b[3], b[2], a[2]], { dir: [0, 1, 0] });
  }
  m.face('Trim', at(blade[0]), { dir: [0, 0, 1] });
  m.face('Trim', at(blade[blade.length - 1]), { dir: [0, 0, -1] });
  const end: P[] = [[half, 0.97, -2.17], [half, 1.13, -2.13], [half, 1.145, SIZE.wing], [half, 0.985, SIZE.wing]];
  if (near) m.plate('Paint2', end, [0.016, 0, 0]);
  else for (const dir of [1, -1]) m.face('Paint2', end.map(([x, y, z]): P => [x + 0.008, y, z]), { dir: [dir, 0, 0] });
  const x = 0.34;
  const { z, y } = foot;
  const neck: Pt[][] = [
    [[z, y], [z - 0.16, y], [-2.09, 1.06], [-2.0, 1.09]],
    [[-2.0, 1.09], [-2.09, 1.06], [-2.16, 1.1], [-2.09, 1.146]],
    [[-2.09, 1.146], [-2.16, 1.1], [-2.26, 1.085], [-2.34, 1.09], [-2.24, 1.146]],
  ];
  if (near) for (const s of neck) m.plate('Trim', s.map(([v, u]): P => [x, u, v]), [0.022, 0, 0]);
  else for (const dir of [1, -1]) m.face('Trim', [[x, y, z], [x, y, z - 0.16], [x, 1.07, -2.25], [x, 1.1, -2.1]], { dir: [dir, 0, 0] });
}
