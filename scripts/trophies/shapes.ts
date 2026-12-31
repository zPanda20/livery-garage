/** Shapes the trophies are made of: turned, pressed, swept and round ones. Metres, +Y up, front +Z, origin on the ground under the middle. */
import * as THREE from 'three';
import { word } from '../car/stock/letters';
import { cross, type Mat, type Mesh, mix, type P, type Pt, unit } from '../car/mesh';

const add = (a: P, b: P, t = 1): P => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];

/** Turned on a lathe: `profile` is [radius, height] from the foot up. Open at both ends. */
export function lathe(m: Mesh, mat: Mat | ((row: number, column: number) => Mat), profile: Pt[], sides: number, turn = 0, at: P = [0, 0, 0]) {
  const on = (r: number, y: number, i: number): P => {
    const a = ((i + turn) / sides) * Math.PI * 2;
    return [at[0] + Math.sin(a) * r, at[1] + y, at[2] + Math.cos(a) * r];
  };
  for (let row = 1; row < profile.length; row++) {
    const [[r0, y0], [r1, y1]] = [profile[row - 1], profile[row]];
    for (let i = 0; i < sides; i++) {
      const a = ((i + 0.5 + turn) / sides) * Math.PI * 2;
      const dir: P = [Math.sin(a) * (y1 - y0), r0 - r1, Math.cos(a) * (y1 - y0)];
      m.face(typeof mat === 'function' ? mat(row - 1, i) : mat, [on(r0, y0, i), on(r0, y0, i + 1), on(r1, y1, i + 1), on(r1, y1, i)], { dir });
    }
  }
}

/** A box standing on `y0`, its middle at x, z. `bevel` takes the corners off its top edge. */
export function box(m: Mesh, mat: Mat, [w, d]: Pt, y0: number, y1: number, x = 0, z = 0, bevel = 0) {
  const ring = (y: number, less: number): P[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [x + i * (w / 2 - less), y, z + k * (d / 2 - less)]);
  if (!bevel) return m.hexa(mat, [...ring(y0, 0), ...ring(y1, 0)]);
  const rings = [ring(y0, 0), ring(y1 - bevel, 0), ring(y1, bevel)];
  const from: P = [x, (y0 + y1) / 2, z];
  m.face(mat, rings[0], { dir: [0, -1, 0] });
  m.face(mat, rings[2], { dir: [0, 1, 0] });
  for (let r = 1; r < 3; r++) for (let i = 0; i < 4; i++) m.face(mat, [rings[r - 1][i], rings[r - 1][(i + 1) % 4], rings[r][(i + 1) % 4], rings[r][i]], { from });
}

/** Any flat outline, also a hollow one, pressed out between two depths. `place` puts [x, y, depth] in the trophy's space. */
export function pressed(m: Mesh, mat: Mat, outline: Pt[], back: number, front: number, { side = mat, backFace = true, place = (x, y, z) => [x, y, z] }: { side?: Mat; backFace?: boolean; place?: (x: number, y: number, z: number) => P } = {}) {
  const flat = outline.map(([x, y]) => new THREE.Vector2(x, y));
  const shape = THREE.ShapeUtils.isClockWise(flat) ? [...outline].reverse() : outline;
  const at = (i: number, z: number) => place(...shape[i % shape.length], z);
  const out = unit(cross(add(place(1, 0, 0), place(0, 0, 0), -1), add(place(0, 1, 0), place(0, 0, 0), -1)));
  // A place that mirrors the outline turns its faces round, but not its sides.
  const deep = add(place(0, 0, 1), place(0, 0, 0), -1);
  const ahead = out.map((v) => v * (deep[0] * out[0] + deep[1] * out[1] + deep[2] * out[2] < 0 ? -1 : 1)) as P;
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(shape.map(([x, y]) => new THREE.Vector2(x, y)), [])) {
    m.tri(mat, at(a, front), at(b, front), at(c, front), { dir: ahead });
    if (backFace) m.tri(mat, at(a, back), at(b, back), at(c, back), { dir: [-ahead[0], -ahead[1], -ahead[2]] });
  }
  shape.forEach((_, i) => m.face(side, [at(i, back), at(i + 1, back), at(i + 1, front), at(i, front)], { dir: cross(add(at(i + 1, front), at(i, front), -1), out) }));
}

/** A closed bar that lies in the plane z = 0, with its edges taken off: `half` its half width across and in depth. */
export function closedBar(m: Mesh, mat: Mat, path: Pt[], [half, deep]: Pt, bevel: number) {
  const n = path.length;
  const section: Pt[] = bevel ? [[-half, -deep + bevel], [-half + bevel, -deep], [half - bevel, -deep], [half, -deep + bevel], [half, deep - bevel], [half - bevel, deep], [-half + bevel, deep], [-half, deep - bevel]] : [[-half, -deep], [half, -deep], [half, deep], [-half, deep]];
  const rings = path.map((p, i): P[] => {
    const [a, b] = [path[(i + n - 1) % n], path[(i + 1) % n]];
    const [u, v] = [[p[0] - a[0], p[1] - a[1]], [b[0] - p[0], b[1] - p[1]]].map(([x, y]) => [x / Math.hypot(x, y), y / Math.hypot(x, y)]);
    const [tx, ty] = [u[0] + v[0], u[1] + v[1]];
    const l = Math.hypot(tx, ty);
    // Longer in a corner, so that the bar keeps its width, but never a spike.
    const long = Math.min(1.35, 1 / Math.max(0.2, (u[0] * tx + u[1] * ty) / l));
    return section.map(([s, z]) => [p[0] + (-ty / l) * s * long, p[1] + (tx / l) * s * long, z]);
  });
  rings.forEach((ring, i) => {
    const next = rings[(i + 1) % n];
    ring.forEach((_, k) => {
      const j = (k + 1) % section.length;
      m.face(mat, [ring[k], ring[j], next[j], next[k]], { from: mix(path3(path[i]), path3(path[(i + 1) % n]), 0.5) });
    });
  });
}
const path3 = ([x, y]: Pt): P => [x, y, 0];

/** More points on a smooth closed line through the given ones. */
export function smooth(path: Pt[], more: number, tension = 0.5): Pt[] {
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', tension);
  return Array.from({ length: path.length * more }, (_, i) => curve.getPoint(i / (path.length * more))).map(({ x, y }): Pt => [x, y]);
}

/** A round limb through points, each with its thickness; `flat` below 1 makes it thinner along z. Closed at both ends. */
export function limb(m: Mesh, mat: Mat, points: [P, number][], sides = 6, flat = 1) {
  const rings = points.map(([p, r], i): P[] => {
    const along = unit(add(points[Math.min(i + 1, points.length - 1)][0], points[Math.max(i - 1, 0)][0], -1));
    const right = unit(cross(along, Math.abs(along[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]));
    const front = cross(right, along);
    return Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      return add(add(p, right, Math.cos(a) * r), front, Math.sin(a) * r * flat);
    });
  });
  for (let i = 1; i < rings.length; i++) {
    const from = mix(points[i - 1][0], points[i][0], 0.5);
    for (let k = 0; k < sides; k++) m.face(mat, [rings[i - 1][k], rings[i - 1][(k + 1) % sides], rings[i][(k + 1) % sides], rings[i][k]], { from });
  }
  m.face(mat, rings[0], { from: points[1][0] });
  m.face(mat, rings[rings.length - 1], { from: points[points.length - 2][0] });
}

/** Letters laid on a surface: `place` puts a point of the word, metres right and up from its middle, in space. */
export function lettering(m: Mesh, mat: Mat, text: string, height: number, wide: number, place: (x: number, y: number) => P, dir: P | ((x: number) => P)) {
  for (const shape of word(text, height, wide)) {
    const x = shape.reduce((s, p) => s + p[0], 0) / shape.length;
    m.face(mat, shape.map(([u, v]) => place(u, v)), { dir: typeof dir === 'function' ? dir(x) : dir });
  }
}

/** A flat line of even width, seen from the front (and from behind). */
export function drawn(m: Mesh, mat: Mat, path: Pt[], width: number, z: number, both = false) {
  for (let i = 1; i < path.length; i++) {
    const [[x0, y0], [x1, y1]] = [path[i - 1], path[i]];
    const l = Math.hypot(x1 - x0, y1 - y0);
    if (l < 1e-6) continue;
    const [dx, dy] = [((y0 - y1) / l) * (width / 2), ((x1 - x0) / l) * (width / 2)];
    const quad: P[] = [[x0 + dx, y0 + dy, z], [x0 - dx, y0 - dy, z], [x1 - dx, y1 - dy, z], [x1 + dx, y1 + dy, z]];
    m.face(mat, quad, { dir: [0, 0, 1] });
    if (both) m.face(mat, quad, { dir: [0, 0, -1] });
  }
}

/** A chequered or striped flag, both sides. `at` gives its cloth, 0 to 1 across and up. */
export function flag(m: Mesh, columns: number, rows: number, at: (u: number, v: number) => P, mat: (column: number, row: number) => Mat, front: P) {
  for (let i = 0; i < columns; i++)
    for (let k = 0; k < rows; k++) {
      const quad = [at(i / columns, k / rows), at((i + 1) / columns, k / rows), at((i + 1) / columns, (k + 1) / rows), at(i / columns, (k + 1) / rows)];
      m.face(mat(i, k), quad, { dir: front });
      m.face(mat(i, k), quad, { dir: [-front[0], -front[1], -front[2]] });
    }
}

/** A smooth way through points, `n` + 1 of them evenly along it. */
export function way(points: P[], n: number): P[] {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  return Array.from({ length: n + 1 }, (_, i) => curve.getPoint(i / n).toArray() as P);
}

/** A smooth value through [where, value] points, without swinging past them. */
export function curve(points: Pt[], at: number): number {
  if (at <= points[0][0]) return points[0][1];
  const i = points.findIndex(([x]) => x >= at);
  if (i < 0) return points[points.length - 1][1];
  const step = (k: number) => (points[k + 1][1] - points[k][1]) / (points[k + 1][0] - points[k][0]);
  const slope = (k: number) => {
    if (k === 0 || k === points.length - 1) return step(Math.min(k, points.length - 2));
    const [a, b] = [step(k - 1), step(k)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
  const [l, t] = [x1 - x0, (at - x0) / (x1 - x0)];
  return (2 * t ** 3 - 3 * t ** 2 + 1) * y0 + (t ** 3 - 2 * t ** 2 + t) * l * slope(i - 1) + (-2 * t ** 3 + 3 * t ** 2) * y1 + (t ** 3 - t ** 2) * l * slope(i);
}

/** A pipe along a way that may bend anywhere: `radius` and `mat` by how far along, 0 to 1. Open at both ends. */
export function pipe(m: Mesh, mat: Mat | ((t: number) => Mat), path: P[], radius: number | ((t: number) => number), sides: number, inside = false) {
  const n = path.length - 1;
  let right: P = [1, 0, 0];
  const rings = path.map((p, i): P[] => {
    const along = unit(add(path[Math.min(i + 1, n)], path[Math.max(i - 1, 0)], -1));
    // Carry the last ring's direction on, so that the pipe never twists by itself.
    const d = right[0] * along[0] + right[1] * along[1] + right[2] * along[2];
    right = unit(add(right, along, -d));
    const up = cross(right, along);
    const r = typeof radius === 'function' ? radius(i / n) : radius;
    return Array.from({ length: sides }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      return add(add(p, right, Math.cos(a) * r), up, Math.sin(a) * r);
    });
  });
  for (let i = 0; i < n; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides;
      const quad = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]];
      const out = add(mix(quad[0], quad[2], 0.5), mix(path[i], path[i + 1], 0.5), -1);
      m.face(typeof mat === 'function' ? mat((i + 0.5) / n) : mat, quad, { dir: inside ? [-out[0], -out[1], -out[2]] : out });
    }
}

/** A bent sheet with a thickness: `at` gives its middle, 0 to 1 along and across. Its first side is the one that `along` x `across` points to. */
export function leaf(m: Mesh, mats: [Mat, Mat, Mat] | ((along: number, across: number) => [Mat, Mat, Mat]), at: (along: number, across: number) => P, [n, k]: Pt, thick: number | ((along: number, across: number) => number)) {
  const of = (i: number, j: number) => (typeof mats === 'function' ? mats((i + 0.5) / n, (j + 0.5) / k) : mats);
  const e = 1e-3;
  const normal = (t: number, w: number): P => {
    const [t0, t1, w0, w1] = [Math.max(0, t - e), Math.min(0.995, t + e), Math.max(0, w - e), Math.min(1, w + e)];
    return unit(cross(add(at(t1, w), at(Math.min(t0, 0.993), w), -1), add(at(Math.min(t, 0.97), w1), at(Math.min(t, 0.97), w0), -1)));
  };
  const both = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: k + 1 }, (_, j) => {
    const [t, w] = [i / n, j / k];
    const [p, o] = [at(t, w), normal(t, w)];
    const h = (typeof thick === 'function' ? thick(t, w) : thick) / 2;
    return [add(p, o, h), add(p, o, -h), o] as [P, P, P];
  }));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) {
      const c = [both[i][j], both[i + 1][j], both[i + 1][j + 1], both[i][j + 1]];
      const o = c[0][2];
      // Cut along the shorter way across, or a twisted sheet looks like a saw.
      const [d0, d1] = [add(c[2][0], c[0][0], -1), add(c[3][0], c[1][0], -1)].map((v) => Math.hypot(...v));
      if (d1 < d0) c.push(c.shift()!);
      const [first, second] = of(i, j);
      m.face(first, c.map((v) => v[0]), { dir: o });
      m.face(second, c.map((v) => v[1]), { dir: [-o[0], -o[1], -o[2]] });
    }
  const rim = (a: [P, P, P], b: [P, P, P], from: P, i: number, j: number) => m.face(of(i, j)[2], [a[0], b[0], b[1], a[1]], { from });
  for (let i = 0; i < n; i++) for (const j of [0, k]) rim(both[i][j], both[i + 1][j], mix(both[i][k / 2 | 0][0], both[i][k / 2 | 0][1], 0.5), i, Math.min(j, k - 1));
  for (let j = 0; j < k; j++) for (const i of [0, n]) rim(both[i][j], both[i][j + 1], both[i ? n - 1 : 1][k / 2 | 0][0], Math.min(i, n - 1), j);
}
