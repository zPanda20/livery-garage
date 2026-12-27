import { mix, Mesh, normalOf, type Cut, type Detail, type Mat, type P, type Pt } from '../mesh';
import { stroke, UP } from '../class1/views';
import { curve, type Line } from '../lmp900/body';
import { type Axle, FLOOR, FRONT, REAR } from './chassis';

/**
 * The skin of a GT1 car, as its left half: a road car made wider. Like an LMP900 body it is rows of points across the car,
 * measured along smooth lines, with the round wheel arches cut out of the same rows. Like a Class 1 body it has a nose and a
 * tail made of upright columns, and a cabin that stands on top.
 */
export interface GtLines {
  /** The side: how far out it stands at the sill, at its widest crease, and at its top edge. */
  sill: Line;
  belt: Line;
  beltY: Line;
  edge: Line;
  edgeY: Line;
  /** The crest of the wings. */
  crestX: Line;
  crestY: Line;
  /** The edge of the bonnet, the foot of the cabin and the edge of the boot, and the middle of the car. */
  innerX: Line;
  innerY: Line;
  middle: Line;
}

/** One place along the cabin, from the windscreen's top to the tail: the widest place of the side windows, the edge of the roof, and the middle. */
export type RoofRow = [z: number, waist: Pt, rail: Pt, middle: number];

export interface GtSpec {
  lines: GtLines;
  /** Where the car is measured, besides around the wheels: front to rear, first and last included. The first and last are where the nose and tail columns join on. */
  at: number[];
  /** Of those, the ones the far car needs. */
  keep: number[];
  /** Bumper columns from the middle outwards, each five points from bottom to top. The side of the car follows after the last one. */
  nose: P[][];
  tail: P[][];
  /** The windscreen's foot from the middle outwards, [x, z]: it lies on the bonnet. The last point is the foot of the front pillar. */
  foot: Pt[];
  roof: RoofRow[];
  /** Between these the bonnet and the boot are under the cabin, and left out. */
  hidden: [from: number, to: number];
  /** Straight planes and hard creases between the lines, for a car that looks folded, not blown up. */
  crisp?: boolean;
  /** The nose has as many columns as the bonnet has points: join them point to point. A crisp car always does. */
  even?: boolean;
  /**
   * The car's own file draws what lies behind here, but for the side below its top edge, the wheel wells and the cabin: the top, the
   * tail, and the side's upper half between these two places. For a body with an open tunnel beside the cabin.
   */
  open?: [from: number, to: number];
  /** How far the skirt of the arch stands out of the side: 0 for a smooth car. */
  flare?: { front: number; rear: number };
  /** Another class's wheels, how far in their wells go, the lower edge of its paint along the car, and how many flat pieces make a wheel arch. None: the GT1 cars'. */
  chassis?: { front: Axle; rear: Axle; well: number; under: Line; steps: number };
}

/** How far in the wheel wells go: just past the tyre. */
const WELL = 0.645;

export class Shell {
  readonly m = new Mesh();
  readonly near: boolean;
  readonly line: Record<keyof GtLines, (z: number) => number>;
  /** Where the skin was measured, front to rear. */
  stations: number[] = [];
  private readonly foot: P[];
  private readonly axles: { front: Axle; rear: Axle; well: number };
  /** The lower edge of the paint at a place along the car. */
  private readonly under: (z: number) => number;

  constructor(
    readonly spec: GtSpec,
    readonly detail: Detail,
  ) {
    this.near = detail === 'near';
    this.axles = spec.chassis ?? { front: FRONT, rear: REAR, well: WELL };
    this.under = spec.chassis ? curve(spec.chassis.under) : () => FLOOR;
    this.line = Object.fromEntries(Object.entries(spec.lines).map(([k, l]) => [k, curve(l)])) as Shell['line'];
    this.skin();
    const foot = spec.foot.map(([x, z]): P => [x, this.height(x, z) - 0.008, z]);
    this.foot = this.near ? foot : foot.filter((_, i) => i % 2 === 0 || i === foot.length - 1);
    this.cabin();
  }

  /** The side of the car at one place, five points from `bottom` up to its top edge. */
  side(z: number, bottom: number): P[] {
    const { line: l, spec, axles } = this;
    const [y1, y2] = [l.beltY(z), l.edgeY(z)];
    const profile: Pt[] = [[l.sill(z), this.under(z)], [l.belt(z), y1], [l.edge(z), y2]];
    // The skirt round a wheel comes out softly from the side.
    const skirt = (y: number) => {
      let out = 0;
      for (const [a, by] of [[axles.front, spec.flare?.front ?? 0], [axles.rear, spec.flare?.rear ?? 0]] as [Axle, number][]) {
        const d = Math.hypot(z - a.z, y - a.radius) - a.arch;
        if (by && y > a.radius - 0.24) out = Math.max(out, by * Math.max(0, 1 - Math.max(0, d) / 0.1));
      }
      return out;
    };
    const x = (y: number) => {
      const [[x0, a], [x1, b], [x2, c]] = profile;
      // Two soft curves: hollow under the crease, round above it.
      if (y <= b) return x1 + (x0 - x1) * ((b - y) / (b - a)) ** (spec.crisp ? 1.1 : 1.5);
      return x1 + (x2 - x1) * ((y - b) / (c - b)) ** (spec.crisp ? 1.15 : 1.7);
    };
    const split = Math.max(y1, bottom + (y2 - bottom) * 0.35);
    return [bottom, (bottom + split) / 2, split, split + (y2 - split) * 0.6, y2].map((y): P => [Math.min(0.995, x(y) + skirt(y)), y, z]);
  }

  /** Over the top at one place, from the side's edge to the middle. */
  private top(z: number): P[] {
    const { line: l, near, spec: { crisp } } = this;
    const [ex, ey, cx, ix, iy, mid] = [l.edge(z), l.edgeY(z), l.crestX(z), l.innerX(z), l.innerY(z), l.middle(z)];
    const cy = Math.max(l.crestY(z), ey + 0.006);
    const row: Pt[] = [
      [ex, ey],
      ...(near ? [[ex + (cx - ex) * 0.34, ey + (cy - ey) * (crisp ? 0.5 : 0.72)] as Pt] : []),
      [cx, cy],
      ...(near ? [[cx + (ix - cx) * 0.45, cy + (iy - cy) * (crisp ? 0.42 : 0.3)] as Pt] : []),
      [ix, iy],
      ...(near ? [[ix * 0.55, iy + (mid - iy) * (crisp ? 0.5 : 0.72)] as Pt] : []),
      [0, mid],
    ];
    return row.map(([x, y]): P => [x, y, z]);
  }

  private skin() {
    const { m, near, spec, under } = this;
    const { front, rear, well: WELL } = this.axles;
    const steps = near ? (spec.chassis?.steps ?? 14) : 4;
    const arches = [front, rear].map((a) => {
      const low = Math.asin((under(a.z) - a.radius) / a.arch);
      const flat = Array.from({ length: steps + 1 }, (_, k): Pt => {
        const t = low + ((Math.PI - 2 * low) * k) / steps;
        return [a.z + a.arch * Math.cos(t), a.radius + a.arch * Math.sin(t)];
      });
      return { ...a, flat };
    });
    // Rows go front to rear. An arch bends back under itself below the hub, so its lowest points only shape the well.
    const rows: [z: number, bottom: number][] = [];
    const clear = (z: number) => arches.every((a) => Math.abs(z - a.z) > a.arch + 0.015);
    for (const z of near ? spec.at : spec.keep) if (clear(z)) rows.push([z, under(z)]);
    for (const { flat, z: cz, arch, radius } of arches) {
      const [f, b] = [cz + arch, cz - arch];
      rows.push([f, under(f)], ...flat.filter(([z, y]) => y > radius + 0.001 && z < f - 1e-4 && z > b + 1e-4), [b, under(b)]);
    }
    rows.sort((a, b) => b[0] - a[0]);
    this.stations = [...new Set(rows.map(([z]) => z))];
    const { open } = spec;
    const atEdge = (z: number) => arches.find((a) => Math.abs(Math.abs(z - a.z) - a.arch) < 1e-6);
    const inside = (z: number) => arches.find((a) => Math.abs(z - a.z) < a.arch - 1e-6);
    for (let i = 1; i < rows.length; i++) {
      const [[z0, y0], [z1, y1]] = [rows[i - 1], rows[i]];
      const within = inside((z0 + z1) / 2);
      const bottom = (z: number, y: number) => (within && atEdge(z) ? within.radius : y);
      const [a, b] = [this.side(z0, bottom(z0, y0)), this.side(z1, bottom(z1, y1))];
      for (let k = 1; k < a.length; k++) if (!open || k < 3 || z0 > open[0] || z1 < open[1]) this.quad('Paint', a[k - 1], b[k - 1], b[k], a[k]);
      if (open && z0 <= open[0]) continue;
      const [s, t] = [this.top(z0), this.top(z1)];
      for (let k = 1; k < s.length; k++) {
        if (k >= s.length - (near ? 2 : 1) && z0 < spec.hidden[0] && z1 > spec.hidden[1]) continue;
        this.quad('Paint', s[k - 1], t[k - 1], t[k], s[k]);
      }
    }

    // The nose and the tail: column by column, and then the side of the car.
    const every = <T>(a: T[]) => (near ? a : a.filter((_, i) => i % 2 === 0));
    const [zf, zr] = [rows[0][0], rows[rows.length - 1][0]];
    const nose = [...every(spec.nose), this.side(zf, under(zf))];
    const tail = [...every(spec.tail), this.side(zr, under(zr))];
    const ends = [[nose, 1, zf], [tail, -1, zr]] as const;
    for (const [end, s] of open ? ends.slice(0, 1) : ends)
      for (let i = 1; i < end.length; i++)
        for (let k = 1; k < 5; k++) {
          const [a, b, c, d] = [end[i - 1][k - 1], end[i][k - 1], end[i][k], end[i - 1][k]];
          if (s === 1) this.quad('Paint', a, b, c, d);
          else this.quad('Paint', b, a, d, c);
        }
    for (const [end, , z] of open ? ends.slice(0, 1) : ends) this.join(end.map((c) => c[4]), [...this.top(z)].reverse());

    // The wells. Their roof comes down a little towards the inside, to stay under the bonnet.
    for (const { z: cz, radius, arch: r, flat } of arches) {
      const line: Pt[] = [[cz + r, under(cz + r)], [cz + r, radius], ...flat.filter(([, y]) => y > radius + 0.001), [cz - r, radius], [cz - r, under(cz - r)]];
      const deep = (y: number) => (y > radius ? radius + (y - radius) * 0.97 : y);
      const lip = ([z, y]: Pt): P => [this.side(z, Math.max(under(z), y))[0][0], y, z];
      for (let i = 1; i < line.length; i++) {
        const [p, q] = [lip(line[i - 1]), lip(line[i])];
        const mid = mix(p, q, 0.5);
        const dir: P = [0, radius - mid[1], cz - mid[2]];
        const [p1, q1]: P[] = near ? [[p[0] - 0.02, p[1], p[2]], [q[0] - 0.02, q[1], q[2]]] : [p, q];
        if (near) m.face('Trim', [p, q, q1, p1], { dir });
        m.face('Dark', [p1, q1, [WELL, deep(q[1]), q[2]], [WELL, deep(p[1]), p[2]]], { dir });
      }
      m.face('Dark', line.map(([z, y]): P => [WELL, deep(y), z]), { dir: [1, 0, 0] });
    }
  }

  /** Fill between the top edge of a bumper and the first row of the bonnet or boot, whatever their numbers of points. */
  private join(edge: P[], row: P[]) {
    // As many points on both: point to point, which keeps the creases of the bonnet straight.
    if ((this.spec.crisp || this.spec.even) && edge.length === row.length) {
      for (let i = 1; i < row.length; i++) this.quadUp(edge[i - 1], edge[i], row[i], row[i - 1]);
      return;
    }
    let [i, k] = [0, 0];
    while (i < edge.length - 1 || k < row.length - 1) {
      const onEdge = i < edge.length - 1 && (k === row.length - 1 || edge[i + 1][0] <= row[k + 1][0] + 1e-6);
      if (onEdge) this.m.tri('Paint', edge[i], edge[++i], row[k], UP);
      else this.m.tri('Paint', edge[i], row[k + 1], row[k++], UP);
    }
  }

  private base(z: number): P {
    return [this.line.innerX(z), this.line.innerY(z) - 0.015, z];
  }

  /** Across the windscreen's top edge, or any other row of the roof, from the middle to the edge. */
  private across([z, , [x, y], mid]: RoofRow, count: number): P[] {
    return Array.from({ length: count }, (_, i): P => {
      const t = i / (count - 1);
      return [x * t, mid - (mid - y) * t ** 2.4, z];
    });
  }

  private cabin() {
    const { m, near, spec } = this;
    const kept = spec.roof.filter((_, i) => near || i % 2 === 0 || i === spec.roof.length - 1);
    const { foot } = this;
    const n = foot.length;
    const rows = kept.map((row): P[] => [...this.across(row, n), ...(near ? [[...row[1], row[0]] as P] : []), this.base(row[0])]);
    for (let i = 1; i < rows.length; i++) for (let k = 1; k < rows[i].length; k++) this.quad('Paint', rows[i - 1][k], rows[i][k], rows[i][k - 1], rows[i - 1][k - 1]);
    const end = rows[rows.length - 1];
    const under: P = [0, Math.min(end[0][1], this.height(0, end[0][2])) - 0.015, end[0][2]];
    for (let k = 1; k < end.length; k++) m.tri('Paint', under, end[k - 1], end[k], { dir: [0, 0, -1] });
    for (let k = 1; k < n; k++) m.face('Paint', [foot[k - 1], foot[k], rows[0][k], rows[0][k - 1]], { dir: [0, 1, 1] });
    // From the pillar back to the first row of the roof.
    const outer = rows[0].slice(n - 1);
    for (let k = 1; k < outer.length; k++) m.tri('Paint', foot[n - 1], outer[k], outer[k - 1], { dir: [1, 0.2, 0] });
  }

  /** Four corners of the bonnet, folded so that it stands out, never in. */
  private quadUp(a: P, b: P, c: P, d: P) {
    const up = (p: P, q: P) => (p[1] + q[1]) / 2;
    const tris: [P, P, P][] = up(a, c) >= up(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
    for (const t of tris) this.m.tri('Paint', ...t, UP);
  }

  /** Four corners in order, folded along the shorter diagonal. */
  quad(mat: Mat, a: P, b: P, c: P, d: P) {
    const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const tris: [P, P, P][] = far(a, c) <= far(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
    for (const t of tris) this.m.tri(mat, ...t, { dir: normalOf(t) });
  }

  /** A shape sunk into the full car. On the far one it is laid on top, which doesn't cut up the paint. */
  cut(cut: Cut) {
    if (this.near) this.m.inlay(cut);
    else this.m.sticker({ ...cut, depth: 0.004 });
  }

  glass(cut: Omit<Cut, 'mat'>) {
    this.cut({ mat: 'Glass', depth: 0.01, ...cut });
  }

  /** The windscreen, with the strip for the series across its top, or without one. */
  windscreen(edge = 0.03, strip = true) {
    const { foot, spec: { roof } } = this;
    const head = this.across(roof[0], foot.length);
    const last = foot.length - 1;
    const at = (k: number, t: number): Pt => {
      const [x, y] = mix(foot[k], head[k], t);
      return [k === last ? x - edge : x, y];
    };
    const zone = (p: P) => p[2] > roof[0][0] - 0.01 && p[2] < foot[0][2] + 0.02 && p[1] > Math.min(...foot.map((f) => f[1])) && p[0] < foot[last][0];
    const top = strip ? 0.78 : 0.95;
    // Column by column, so that the strip's edge can bend with the glass.
    for (let k = 1; k <= last; k++) {
      if (strip) this.m[this.near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Strip', depth: this.near ? 0 : 0.005, shape: [at(k - 1, 0.78), at(k, 0.78), at(k, 0.97), at(k - 1, 0.97)], zone });
      const before = new Set(this.m.tris);
      this.glass({ axis: 2, shape: [at(k - 1, 0.05), at(k, 0.05), at(k, top), at(k - 1, top)], zone });
      // No walls between two columns of glass.
      const seam = (p: P) => [k - 1, k].some((j) => j > 0 && j < last && Math.abs((at(j, top)[0] - at(j, 0.05)[0]) * (p[1] - at(j, 0.05)[1]) - (at(j, top)[1] - at(j, 0.05)[1]) * (p[0] - at(j, 0.05)[0])) < 1e-6);
      this.m.tris = this.m.tris.filter((t) => before.has(t) || t.mat !== 'Trim' || !t.p.every(seam));
    }
  }

  /** How high the bonnet or boot is at a place. */
  height(x: number, z: number): number {
    const row = this.top(z);
    const i = row.findIndex((p, k) => k > 0 && p[0] <= x);
    if (i < 0) return row[row.length - 1][1];
    const [a, b] = [row[i - 1], row[i]];
    return b[1] + ((a[1] - b[1]) * (x - b[0])) / Math.max(1e-6, a[0] - b[0]);
  }

  /** Slots cut across the bodywork, seen from above: from [x, z] to [x, z] along each side, `count` of them. */
  louvres(inner: [Pt, Pt], outer: [Pt, Pt], count: number, thick = 0.3, zone: (p: P) => boolean = (p) => p[1] > 0.5) {
    if (!this.near) return;
    const on = ([a, b]: [Pt, Pt], t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < count; i++) {
      const [t0, t1] = [(i + 0.5 - thick / 2) / count, (i + 0.5 + thick / 2) / count];
      this.m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [on(inner, t0), on(outer, t0), on(outer, t1), on(inner, t1)], zone });
    }
  }

  /** Thin dark lines on the side of the car: doors and panels, [z, y]. */
  lines(lines: [Pt, Pt][], zone: (p: P) => boolean = (p) => p[0] > 0.7 && p[1] < 0.85) {
    if (this.near) for (const [a, b] of lines) this.m.sticker({ axis: 0, mat: 'Dark', depth: 0.003, shape: stroke(a, b, 0.008), zone });
  }

  /** Mirrors: a thin arm out of the foot of the pillar, and a small pod. */
  mirror([x, y, z]: P, foot: P) {
    const { m } = this;
    if (!this.near) return;
    const arm = ([a, b, c]: P): P[] => [[a, b - 0.012, c + 0.025], [a, b + 0.012, c + 0.025], [a, b + 0.012, c - 0.025], [a, b - 0.012, c - 0.025]];
    m.hexa('Trim', [...arm(foot), ...arm([x, y - 0.02, z])]);
    const pod = (d: number, h: number, w: number): P[] => [[x - w, y - h, z + d], [x + w, y - h, z + d], [x + w * 0.9, y + h, z + d], [x - w * 0.9, y + h, z + d]];
    m.hexa('Paint2', [...pod(0.085, 0.022, 0.05), ...pod(-0.045, 0.047, 0.09)]);
    m.face('Dark', pod(-0.047, 0.037, 0.078), { dir: [0, 0, -1] });
  }

  /** The wiper lies in the middle of the windscreen. */
  wiper() {
    if (!this.near) return;
    const { foot, spec: { roof } } = this;
    const on = (t: number, up: number): P => [0, foot[0][1] + (roof[0][3] - foot[0][1]) * t + up, foot[0][2] + (roof[0][0] - foot[0][2]) * t + up * 0.4];
    const w = (p: P): P => [0.01, p[1], p[2]];
    const [a, b, c, d] = [on(0.05, 0.002), on(0.05, 0.016), on(0.66, 0.002), on(0.66, 0.016)];
    this.m.hexa('Trim', [a, w(a), w(b), b, c, w(c), w(d), d]);
  }
}
