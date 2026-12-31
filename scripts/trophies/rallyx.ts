/** The RallyX championship: a rock that is half tarmac and half gravel splits open. A tyre's print runs over the tarmac and up the hollow side of a wave of dirt, which grows out of the gravel. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt, mix } from '../car/mesh';
import { curve, leaf, lettering, way } from './shapes';

const TOP = 0.54;
/** A fixed, uneven number from 0 to 1 for any whole number. */
const uneven = (n: number) => {
  let x = (n * 374761393 + 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

/** How wide the rock is at each height, 0 to 1. */
const SIZE: Pt[] = [[0, 0.148], [0.12, 0.155], [0.45, 0.146], [0.8, 0.13], [1, 0.118]];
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
    const size = curve(SIZE, h);
    const rough = i > 0 && i < around && row > 0 ? (uneven(i * 31 + row * 17 + (s > 0 ? 500 : 0)) - 0.5) * (s < 0 ? 0.013 : 0.026) * (h < 0.7 ? Math.min(1, Math.max(0, i - 1.5) / 2) : 1) : 0;
    const [x, z] = [Math.sin(a) * (size + rough) * (s < 0 ? 1.02 : 1.14), Math.cos(a) * (size + rough) * 0.94];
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
  }
  if (s < 0 || !near) return;
  // Loose stones on the gravel.
  for (let i = 0; i < 16; i++) {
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
const FOOT_TO_TIP: P[] = [[-0.064, 0.09, 0.128], [-0.072, 0.16, 0.12], [-0.084, 0.25, 0.1], [-0.0845, 0.345, 0.082], [-0.0615, 0.435, 0.068], [-0.0075, 0.5, 0.06], [0.055, 0.508, 0.054], [0.105, 0.468, 0.045], [0.12, 0.412, 0.03], [0.103, 0.364, 0.009]];

function wave(m: Mesh, near: boolean) {
  const line = way(FOOT_TO_TIP.map(([x, y]): P => [x, y, 0]), 60);
  const point = (t: number): P => {
    const f = Math.min(59.999, Math.max(0, t) * 60);
    return mix(line[Math.floor(f)], line[Math.floor(f) + 1], f % 1);
  };
  const width = (t: number) => curve([[0, 0.078], [0.12, 0.086], [0.35, 0.104], [0.6, 0.112], [1, 0.118]], t);
  const thick = (t: number) => curve(FOOT_TO_TIP.map(([, , w], i): Pt => [i / (FOOT_TO_TIP.length - 1), w]), t);
  const fingers = 7;
  const ends = [0.88, 0.96, 0.9, 1, 0.92, 0.98, 0.87];
  const split = 0.62;
  /** `t` along the wave, `z` across it, `lift` out of its hollow side. */
  const on = (t: number, z: number, lift = 0): P => {
    const [p, a, b] = [point(t), point(t - 0.01), point(t + 0.01)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    const push = (z / width(t)) ** 2 * 0.022 + lift;
    return [p[0] + (dy / l) * push, p[1] - (dx / l) * push, z];
  };
  // Its back is folded in as many soft ridges as it has fingers. The ground it grows out of runs up into it, ever thinner.
  const groove = (w: number) => Math.abs(Math.cos(w * fingers * Math.PI));
  const [long, across] = near ? [22, 14] : [6, 2];
  const earth = (u: number, w: number): [Mat, Mat, Mat] => {
    const cell = Math.floor(u * long) * 31 + Math.floor((w * across) / 2) * 7;
    const mat: Mat = near && u < 0.12 + uneven(cell) * 0.26 ? 'Gravel' : 'Dirt';
    return [mat, mat, near && u < 0.16 ? 'Gravel' : 'Dirt'];
  };
  leaf(m, earth, (u, w) => on(u * split, (w * 2 - 1) * width(u * split)), [long, across], (u, w) => thick(u * split) - (near ? 0.009 : 0) * groove(w) * Math.min(1, u * 1.6));
  for (let k = 0; k < fingers; k++) {
    const run = (u: number) => split - 0.012 + (ends[k] - split + 0.012) * u;
    const at = (u: number, w: number): P => {
      const middle = ((k + 0.5) / fingers) * 2 - 1;
      return on(run(u), (middle + ((w * 2 - 1) / fingers) * (1 - 0.8 * u ** 1.7) + 0.06 * Math.sin(u * 3) * u * (k % 2 ? 1 : -1)) * width(run(u)));
    };
    leaf(m, ['Dirt', 'Dirt', 'Dirt'], at, near ? [13, 2] : [4, 1], (u, w) => thick(run(u)) * (1 - 0.3 * u) - (near ? 0.009 : 0) * Math.abs(w * 2 - 1) * (1 - u));
    if (!near) continue;
    // Clods on each finger's end, every one of them held by the one before.
    const [tip, before] = [at(1, 0.5), at(0.9, 0.5)];
    const l = Math.hypot(tip[0] - before[0], tip[1] - before[1], tip[2] - before[2]);
    for (const [i, go] of [0.002, 0.0125, 0.0205].slice(0, 2 + (k % 2)).entries()) stoneAt(m, 'Dirt', tip.map((v, q) => v + ((v - before[q]) * go) / l) as P, 0.0105 - i * 0.0022, k * 20 + i);
  }

  // The road: it leaves the tarmac's edge, bends up like a ramp and runs on over the hollow side. [x, y, how much it bends across].
  const joint = 0.3;
  const ramp: P[] = [[0.121, 0.1375, 0], [0.09, 0.146, 0], [0.058, 0.153, 0], [0.028, 0.1615, 0.1], [0.004, 0.181, 0.35], [-0.012, 0.212, 0.7], [-0.022, 0.247, 0.95]];
  const upper = Array.from({ length: 12 }, (_, i): P => {
    const t = joint + ((0.6 - joint) * i) / 11;
    const [x, y] = on(t, 0, thick(t) / 2);
    return [x, y, 1];
  });
  const rough = way([...ramp, ...upper], 480);
  // Even steps along it, so that every block of the tread is the same size.
  const far = [0];
  for (let i = 1; i < rough.length; i++) far.push(far[i - 1] + Math.hypot(rough[i][0] - rough[i - 1][0], rough[i][1] - rough[i - 1][1]));
  const road = Array.from({ length: 121 }, (_, i): P => {
    const want = (far[far.length - 1] * i) / 120;
    const k = Math.min(rough.length - 2, Math.max(0, far.findIndex((v) => v >= want) - 1));
    return mix(rough[k], rough[k + 1], (want - far[k]) / (far[k + 1] - far[k]));
  });
  const track = (s: number, side: number, lift: number): P => {
    const f = Math.min(118.999, Math.max(1, s * 120));
    const [i, e] = [Math.floor(f), f % 1];
    const p = mix(road[i], road[i + 1], e);
    const [dx, dy] = [road[i + 1][0] - road[i - 1][0], road[i + 1][1] - road[i - 1][1]];
    const l = Math.hypot(dx, dy);
    const push = lift + side ** 2 * 0.022 * p[2];
    const wide = 0.074 + 0.013 * Math.min(1, Math.max(0, (p[1] - 0.15) / 0.2));
    return [p[0] + (dy / l) * push, p[1] - (dx / l) * push, side * wide];
  };
  // Dirt under the whole track: driven out onto the tarmac as a thin tongue, and filling the corner between it and the wave.
  const wideAt = (u: number) => curve([[0, 0.5], [0.06, 0.86], [0.2, 1], [0.35, 0.93], [1, 0.9]], u);
  leaf(m, ['Dirt', 'Dirt', 'Dirt'], (u, w) => track(0.012 + u * 0.68, (w * 2 - 1) * wideAt(u), -0.0046 - 0.02 * Math.max(0, u - 0.6) / 0.4), near ? [24, 6] : [5, 2], () => 0.011);
  if (!near) return;
  for (let i = 0; i < 23; i++) {
    const s = 0.018 + i * 0.0415;
    for (const d of [-1, 1]) for (const [x0, x1, slant] of [[0.07, 0.43, 0.014], [0.51, 0.86, -0.005]]) {
      const block: Pt[] = [[s, x0], [s + slant, x1], [s + slant + 0.0225, x1], [s + 0.0225, x0]];
      m.hexa('Bronze', [...block.map(([u, x]) => track(u, d * x, -0.006)), ...block.map(([u, x]) => track(u, d * x, 0.0048))]);
    }
  }
}

export function rallyx(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  const rock = new Mesh();
  for (const s of [-1, 1]) half(rock, s, near);
  // Turned round, left for right: gravel on the left.
  for (const { mat, p } of rock.tris) {
    const [a, b, c] = p.map(([x, y, z]): P => [-x, y, z]);
    m.tris.push({ mat, p: [a, c, b] });
  }
  wave(m, near);
  // A bronze strap is bent round the front, over the crack, and holds the two halves together.
  const strap = (a: number, y: number, off: number): P => {
    const size = curve(SIZE, y / 0.158) + off;
    return [Math.sin(a) * size * (a < 0 ? 1.14 : 1.02), y, Math.cos(a) * size * 0.94];
  };
  const n = near ? 14 : 4;
  const plate = (mat: Mat, wide: number, y0: number, y1: number, off: number) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [-wide + (2 * wide * i) / n, -wide + (2 * wide * (i + 1)) / n];
      const mid = (a + b) / 2;
      const bar = (h: number, o: number): P[] => [strap(a, h, o), strap(b, h, o)];
      const [p, q] = bar(y0, off);
      const [r, t] = bar(y1, off);
      m.face(mat, [p, q, t, r], { dir: [Math.sin(mid), 0.1, Math.cos(mid)] });
      for (const [h, d] of [[y0, -1], [y1, 1]]) {
        const [f, g] = [bar(h, off), bar(h, -0.012)];
        m.face(mat, [f[0], f[1], g[1], g[0]], { dir: [0, d, 0] });
      }
      for (const [end, e] of [[0, a], [n - 1, b]]) if (i === end) m.face(mat, [strap(e, y0, off), strap(e, y1, off), strap(e, y1, -0.012), strap(e, y0, -0.012)], { dir: [Math.cos(e) * Math.sign(e), 0, -Math.abs(Math.sin(e))] });
    }
  };
  plate('Dirt', 0.6, 0.024, 0.08, 0.0045);
  if (near) {
    plate('Bronze', 0.565, 0.0285, 0.0755, 0.0054);
    const text = (word: string, y: number, h: number, wide: number) => lettering(m, 'Dirt', word, h, wide, (u, v) => strap(u / 0.146, y + v, 0.0062), (u) => [Math.sin(u / 0.146), 0.1, Math.cos(u / 0.146)]);
    text('RALLYX', 0.0585, 0.0195, 1.3);
    text('CHAMPION', 0.0385, 0.0088, 1.35);
  }
  // As high as it says.
  const top = Math.max(...m.tris.flatMap(({ p }) => p.map((q) => q[1])));
  const from = 0.26;
  const own = new Mesh();
  own.add(m, ([x, y, z]): P => [x, y <= from ? y : from + ((y - from) * (TOP - from)) / (top - from), z]);
  return [{ name: 'Trophy', mesh: own }];
}
