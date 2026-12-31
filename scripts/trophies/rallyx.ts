/** The RallyX championship: a rock that is half tarmac and half gravel splits open, and out of the crack breaks a wave of dirt with the print of a tyre in it. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt, mix } from '../car/mesh';
import { curve, leaf, lettering, way } from './shapes';

const TOP = 0.54;
/** A fixed, uneven number from 0 to 1 for any whole number. */
const uneven = (n: number) => {
  let x = (n * 374761393 + 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

/** One half of the rock. `s` is its side; its inner face is the crack, which zigzags. */
function half(m: Mesh, s: number, near: boolean) {
  const rows = near ? 7 : 3;
  const around = near ? 13 : 6;
  const mat: Mat = s < 0 ? 'Asphalt' : 'Gravel';
  const high = s < 0 ? 0.15 : 0.166;
  // The crack leans open towards the top.
  const crack = (y: number, z: number) => s * (0.004 + (y / 0.16) * 0.021) + 0.011 * Math.sin(z * 58 + 0.6) + 0.004 * Math.sin(z * 131);
  const at = (row: number, i: number): P => {
    const h = row / rows;
    const a = (i / around) * Math.PI;
    const y = high * h;
    const size = curve([[0, 0.148], [0.12, 0.155], [0.45, 0.146], [0.8, 0.128], [1, 0.114]], h);
    const rough = i > 0 && i < around && row > 0 ? (uneven(i * 31 + row * 17 + (s > 0 ? 500 : 0)) - 0.5) * (s < 0 ? 0.013 : 0.026) : 0;
    const [x, z] = [Math.sin(a) * (size + rough) * 1.02, Math.cos(a) * (size + rough) * 0.88];
    const edge = i === 0 || i === around;
    return [edge ? crack(y, z) : s * Math.max(0.02 + h * 0.02, x), y + (row === rows ? (s < 0 ? -0.02 * (x / 0.12) ** 2 : rough * 0.6 - 0.018 * (x / 0.12) ** 2) : 0), z];
  };
  const from: P = [s * 0.06, 0.07, 0];
  for (let r = 1; r <= rows; r++) for (let i = 0; i < around; i++) {
    const [a, b, c, d] = [at(r - 1, i), at(r - 1, i + 1), at(r, i + 1), at(r, i)];
    for (const t of (r + i) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) m.face(mat, t, { from });
  }
  // The crack's wall and the top, both from strips that run from the crack to the outside.
  const deep = near ? 14 : 4;
  const [front, back] = [at(rows, 0)[2], at(rows, around)[2]];
  const wall = (k: number, r: number): P => {
    const [f, b] = [at(r, 0)[2], at(r, around)[2]];
    const z = f + (b - f) * (k / deep);
    return [crack((r / rows) * high, z), (r / rows) * high, z];
  };
  for (let k = 0; k < deep; k++) for (let r = 1; r <= rows; r++) m.face('Bronze', [wall(k, r - 1), wall(k + 1, r - 1), wall(k + 1, r), wall(k, r)], { dir: [-s, 0, 0] });
  const across = near ? 6 : 2;
  const rim = (z: number) => {
    for (let i = 0; i < around; i++) {
      const [a, b] = [at(rows, i), at(rows, i + 1)];
      if (z <= a[2] + 1e-9 && z >= b[2] - 1e-9) return mix(a, b, (z - a[2]) / (b[2] - a[2] || 1));
    }
    return at(rows, around);
  };
  const top = (k: number, j: number): P => {
    const z = front + (back - front) * (k / deep);
    const [p, q]: P[] = [[crack(high, z), high, z], rim(z)];
    const t = j / across;
    const [x] = mix(p, q, t);
    const bump = s > 0 && j > 0 && j < across && k > 0 && k < deep ? uneven(k * 7 + j * 101) * 0.009 : 0;
    return [x, high + (q[1] - high) * t * t + bump, z];
  };
  for (let k = 0; k < deep; k++) for (let j = 0; j < across; j++) {
    const c = [top(k, j), top(k + 1, j), top(k + 1, j + 1), top(k, j + 1)];
    for (const t of (k + j) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) m.face(mat, t.map((v) => c[v]), { dir: [0, 1, 0] });
    // The white line of the road, broken like the real one.
    if (s < 0 && j === 3 && near && k % 5 !== 2 && k > 0 && k < deep - 1) m.face('White', c.map(([x, y, z]): P => [x, y + 0.0009, z]), { dir: [0, 1, 0] });
  }
  if (s < 0 || !near) return;
  // Loose stones on the gravel.
  for (let i = 0; i < 22; i++) {
    const [z, t] = [0.088 - uneven(i + 40) * 0.17, 0.3 + uneven(i + 80) * 0.62];
    const p = mix([crack(high, z), high, z], rim(z), t);
    const r = 0.0035 + uneven(i + 120) * 0.006;
    stoneAt(m, i % 4 ? 'Gravel' : 'Bronze', [p[0], p[1] + r * 0.5 + 0.001, p[2]], r, i);
  }
}
/** A small stone with eight faces, each corner pulled a little. */
function stoneAt(m: Mesh, mat: Mat, [x, y, z]: P, r: number, seed: number) {
  const q = (k: number) => r * (0.75 + uneven(seed * 13 + k) * 0.5);
  const turn = uneven(seed + 900) * 3;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const ring: P[] = [[c, s], [-s, c], [-c, -s], [s, -c]].map(([a, b], k) => [x + a * q(k), y + (uneven(seed + k) - 0.5) * r * 0.5, z + b * q(k)]);
  for (const v of [[x, y + q(5), z], [x, y - q(6), z]] as P[]) for (let k = 0; k < 4; k++) m.tri(mat, ring[k], ring[(k + 1) % 4], v, { from: [x, y, z] });
}

/** The wave from its foot in the rock to its tip, seen from the front: the middle, and how thick it is there. */
const FOOT_TO_TIP: P[] = [[0.0725, 0.1, 0.145], [0.08, 0.165, 0.126], [0.09, 0.25, 0.1], [0.0875, 0.345, 0.082], [0.0625, 0.435, 0.068], [0.0075, 0.5, 0.06], [-0.055, 0.508, 0.054], [-0.105, 0.468, 0.045], [-0.12, 0.412, 0.03], [-0.103, 0.364, 0.01]];

/** The wave: a broad band that comes out of the crack at the back and breaks over to the front. Its end falls apart into fingers. */
function wave(m: Mesh, near: boolean) {
  const line = way(FOOT_TO_TIP.map(([x, y]): P => [0, y, -x]), 60);
  const point = (t: number): P => {
    const f = Math.min(59.999, Math.max(0, t) * 60);
    return mix(line[Math.floor(f)], line[Math.floor(f) + 1], f % 1);
  };
  const width = (t: number) => curve([[0, 0.1], [0.2, 0.108], [0.5, 0.112], [1, 0.118]], t);
  // Heavy at the foot, thin where it breaks.
  const thick = (t: number) => curve(FOOT_TO_TIP.map(([, , w], i): Pt => [i / (FOOT_TO_TIP.length - 1), w]), t);
  const strips = 7;
  const ends = [0.86, 0.95, 0.88, 1, 0.9, 0.97, 0.84];
  const split = 0.66;
  for (let k = 0; k < strips; k++) {
    const at = (u: number, w: number): P => {
      const t = u * ends[k];
      // After the split each finger narrows on its own and swings a little.
      const free = Math.max(0, (t - split) / (ends[k] - split));
      const full = (k + 0.5) / strips - 0.5;
      const thin = 1 - 0.8 * free ** 1.5;
      const x = (full + ((w - 0.5) / strips) * thin + free ** 2 * (uneven(k + 3) - 0.5) * 0.05) * 2 * width(t);
      const p = point(t);
      // Hollow across, so that it wraps round the air, and lumpy like thrown earth.
      const over = (x / width(t)) ** 2;
      const before = point(t - 0.01);
      const after = point(t + 0.01);
      const [dy, dz] = [after[1] - before[1], after[2] - before[2]];
      const l = Math.hypot(dy, dz) || 1;
      const push = over * 0.026 + 0.007 * Math.sin(Math.PI * w) * -free;
      return [x, p[1] - (dz / l) * push + (free * free * (uneven(k + 11) - 0.5)) * 0.03, p[2] + (dy / l) * push];
    };
    leaf(m, ['Dirt', 'Dirt', 'Dirt'], at, near ? [28, 3] : [6, 1], (u) => thick(u * ends[k]) * (1 - 0.09 * (k % 2) * Math.min(1, u * 3)));
    // Clods that fly off each finger's end; the first one still touches it.
    if (near) {
      const [tip, before] = [at(0.995, 0.5), at(0.9, 0.5)];
      for (let i = 0; i < 3; i++) {
        const go = 0.1 + i * 0.32;
        stoneAt(m, 'Dirt', [tip[0] + (uneven(k * 5 + i) - 0.5) * 0.012 * i, tip[1] + (tip[1] - before[1]) * go, tip[2] + (tip[2] - before[2]) * go], 0.0085 - i * 0.0012, k * 20 + i);
      }
    }
  }
  if (!near) return;
  const under = (t: number) => thick(t) / 2;
  // The print of the tyre runs up the inside: two rows of slanted blocks and a zigzag between them.
  const inside = (t: number, x: number, lift: number): P => {
    const [p, a, b] = [point(t), point(t - 0.01), point(t + 0.01)];
    const l = Math.hypot(b[1] - a[1], b[2] - a[2]);
    const [oy, oz] = [-(b[2] - a[2]) / l, (b[1] - a[1]) / l];
    const push = (x / width(t)) ** 2 * 0.026 + lift;
    return [x, p[1] + oy * push, p[2] + oz * push];
  };
  for (let i = 0; i < 15; i++) {
    const t = 0.13 + i * 0.026;
    for (const s of [-1, 1]) for (const [x0, x1, slant] of [[0.1, 0.42, 0.011], [0.5, 0.82, -0.004]]) {
      const w = width(t);
      const block: [number, number][] = [[t, x0], [t + slant, x1], [t + slant + 0.0155, x1], [t + 0.0155, x0]];
      m.hexa('Bronze', [...block.map(([u, x]) => inside(u, s * x * w, 0.002 + under(u))), ...block.map(([u, x]) => inside(u + 0.0006, s * x * w, 0.0075 + under(u)))]);
    }
  }
  // Lines of flow run up both flanks and out into the crest.
  for (const s of [-1, 1]) for (const [w, from, to] of [[-0.34, 0.02, 0.6], [-0.12, 0.12, 0.8], [0.1, 0.02, 0.72], [0.31, 0.1, 0.62]]) {
    const n = 22;
    const on = (i: number, d: number): P => {
      const t = from + ((to - from) * i) / n;
      const half = 0.0038 * Math.sin((Math.PI * Math.min(n, i + 0.4)) / (n + 0.4)) ** 0.6;
      const p = inside(t, s * width(t), w * thick(t) + d * half);
      return [p[0] + s * 0.0012, p[1], p[2]];
    };
    for (let i = 0; i < n; i++) m.face('Bronze', [on(i, -1), on(i + 1, -1), on(i + 1, 1), on(i, 1)], { dir: [s, 0, 0] });
  }
  // Clods, where the wave leaves the rock.
  for (let i = 0; i < 30; i++) {
    const x = (i / 29 - 0.5) * 0.17;
    stoneAt(m, 'Dirt', [x, 0.162 + uneven(i + 20) * 0.008 - Math.abs(x) * 0.12, (i % 2 ? -0.042 : -0.07) + uneven(i + 60) * 0.012], 0.009 + uneven(i + 70) * 0.008, 300 + i);
  }
}

export function rallyx(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  // It rises from the gravel and breaks over the tarmac, so its curl is seen from the front.
  const [body, dirt] = [new Mesh(), new Mesh()];
  for (const s of [-1, 1]) half(body, s, near);
  wave(dirt, near);
  body.add(dirt, ([x, y, z]): P => [-z, y, x]);
  // Turned round, left for right.
  for (const { mat, p } of body.tris) {
    const [a, b, c] = p.map(([x, y, z]): P => [-x, y, z]);
    m.tris.push({ mat, p: [a, c, b] });
  }
  // A bronze plate is let into the front, across the crack: it holds the two halves together.
  const z = (y: number) => 0.1395 - y * 0.09;
  const plate = (mat: Mat, w: number, y0: number, y1: number, o: number) => m.hexa(mat, [[-w, y0, 0.09], [w, y0, 0.09], [w, y1, 0.09], [-w, y1, 0.09], [-w, y0, z(y0) + o], [w, y0, z(y0) + o], [w, y1, z(y1) + o], [-w, y1, z(y1) + o]]);
  plate('Dirt', 0.066, 0.026, 0.078, 0.004);
  if (near) {
    plate('Bronze', 0.062, 0.03, 0.074, 0.0048);
    lettering(m, 'Dirt', 'RALLYX', 0.0175, 1.25, (u, v) => [u, 0.0585 + v, z(0.0585 + v) + 0.0056], [0, 0.1, 1]);
    lettering(m, 'Dirt', 'CHAMPION', 0.0072, 1.1, (u, v) => [u, 0.0395 + v, z(0.0395 + v) + 0.0056], [0, 0.1, 1]);
  }
  // As high as it says.
  const top = Math.max(...m.tris.flatMap(({ p }) => p.map((q) => q[1])));
  const own = new Mesh();
  own.add(m, ([x, y, zz]): P => [x, y <= 0.17 ? y : 0.17 + ((y - 0.17) * (TOP - 0.17)) / (top - 0.17), zz]);
  return [{ name: 'Trophy', mesh: own }];
}
