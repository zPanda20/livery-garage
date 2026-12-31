/** The RallyX championship: the ground is half tarmac and half gravel, and out of the crack between them breaks a wave of dirt with the print of a tyre in it. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt, mix } from '../car/mesh';
import { curve, lathe, leaf, lettering, way } from './shapes';

const [PLINTH, GROUND, TOP] = [0.034, 0.118, 0.54];
/** A fixed, uneven number from 0 to 1 for any whole number. */
const uneven = (n: number) => {
  let x = (n * 374761393 + 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
const ZIGZAG = [0, 0.011, -0.005, 0.008, -0.009, 0.004, -0.007, 0.01, -0.004, 0.007, -0.008, 0.005, 0];

/** One half of the ground: a slice of smooth tarmac or of rough gravel. `s` is its side; between the two runs the crack. */
function half(m: Mesh, s: number, near: boolean) {
  const mat: Mat = s > 0 ? 'Asphalt' : 'Gravel';
  const around = near ? 18 : 6;
  const deep = near ? 12 : 4;
  const R = 0.147;
  const crack = (k: number) => s * 0.0055 + (near ? ZIGZAG[k] * 0.5 : 0);
  const rough = (n: number, size: number) => (s < 0 && near ? (uneven(n) - 0.5) * size : 0);
  // Its side: straight for the tarmac, broken for the gravel.
  const heights = s > 0 || !near ? [PLINTH, GROUND - 0.006, GROUND] : [PLINTH, 0.06, 0.088, GROUND - 0.005, GROUND];
  const last = heights.length - 1;
  const out = (row: number, i: number): P => {
    const a = (i / around) * Math.PI;
    const end = i === 0 || i === around;
    const r = R - (row === last ? 0.006 : 0) + (end || row === 0 ? 0 : rough(row * 40 + i, 0.013));
    return [end ? crack(i ? deep : 0) : s * Math.max(0.012, Math.sin(a) * r), heights[row] + (row === last && !end ? rough(i + 700, 0.003) : 0), Math.cos(a) * r];
  };
  for (let row = 1; row <= last; row++) for (let i = 0; i < around; i++) {
    const [a, b, c, d] = [out(row - 1, i), out(row - 1, i + 1), out(row, i + 1), out(row, i)];
    for (const t of (row + i) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) m.face(mat, t, { from: [0, 0.05, 0] });
  }
  const across = near ? 5 : 1;
  const top = (k: number, j: number): P => {
    const f = Math.min(around - 1e-6, (k / deep) * around);
    const rim = mix(out(last, Math.floor(f)), out(last, Math.floor(f) + 1), f % 1);
    const [from, t] = [crack(k), j / across];
    return [from + (rim[0] - from) * t, GROUND + (rim[1] - GROUND) * t + (j > 0 && j < across ? rough(k * 9 + j + 300, 0.006) : 0), rim[2]];
  };
  for (let k = 0; k < deep; k++) {
    const [a, b] = [top(k, 0), top(k + 1, 0)];
    m.face('Bronze', [[a[0], PLINTH, a[2]], [b[0], PLINTH, b[2]], b, a], { dir: [-s, 0, 0] });
    for (let j = 0; j < across; j++) {
      const c = [top(k, j), top(k + 1, j), top(k + 1, j + 1), top(k, j + 1)];
      for (const t of (k + j) % 2 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) m.face(mat, t.map((v) => c[v]), { dir: [0, 1, 0] });
    }
  }
  // The road's white line, in three dashes.
  if (s > 0) for (const z of near ? [-0.066, 0, 0.066] : [0]) m.face('White', [[0.086, z - 0.02], [0.096, z - 0.02], [0.096, z + 0.02], [0.086, z + 0.02]].map(([x, zz]): P => [x, GROUND + 0.0009, zz]), { dir: [0, 1, 0] });
}

/** The wave from its foot in the ground to its tip, seen from the front: the middle, and how thick it is there. */
const FOOT_TO_TIP: P[] = [[-0.062, 0.09, 0.112], [-0.066, 0.16, 0.1], [-0.0745, 0.245, 0.085], [-0.0745, 0.335, 0.068], [-0.054, 0.42, 0.057], [-0.003, 0.482, 0.049], [0.056, 0.49, 0.042], [0.103, 0.452, 0.033], [0.117, 0.397, 0.022], [0.1, 0.35, 0.007]];

/** One clean sheet that breaks over from the gravel to the tarmac. Its end parts into fingers. */
function wave(m: Mesh, near: boolean) {
  const line = way(FOOT_TO_TIP.map(([x, y]): P => [x, y, 0]), 60);
  const point = (t: number): P => {
    const f = Math.min(59.999, Math.max(0, t) * 60);
    return mix(line[Math.floor(f)], line[Math.floor(f) + 1], f % 1);
  };
  const width = (t: number) => curve([[0, 0.058], [0.08, 0.063], [0.3, 0.08], [0.6, 0.092], [1, 0.1]], t);
  const thick = (t: number) => curve(FOOT_TO_TIP.map(([, , w], i): Pt => [i / (FOOT_TO_TIP.length - 1), w]), t);
  const fingers = 7;
  const ends = [0.87, 0.95, 0.9, 1, 0.92, 0.97, 0.88];
  const split = 0.62;
  /** `t` along the wave, `z` across it, `lift` out of its hollow side. */
  const on = (t: number, z: number, lift = 0): P => {
    const [p, a, b] = [point(t), point(t - 0.01), point(t + 0.01)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    const push = (z / width(t)) ** 2 * 0.02 + lift;
    return [p[0] + (dy / l) * push, p[1] - (dx / l) * push, z];
  };
  // Its back is folded in as many soft ridges as it has fingers.
  const groove = (w: number) => Math.abs(Math.cos(w * fingers * Math.PI));
  leaf(m, ['Dirt', 'Dirt', 'Dirt'], (u, w) => on(u * split, (w * 2 - 1) * width(u * split)), near ? [20, 14] : [6, 2], (u, w) => thick(u * split) - (near ? 0.008 : 0) * groove(w) * Math.min(1, u * 1.6));
  for (let k = 0; k < fingers; k++) {
    const way = (u: number) => split - 0.012 + (ends[k] - split + 0.012) * u;
    const at = (u: number, w: number): P => {
      const middle = ((k + 0.5) / fingers) * 2 - 1;
      return on(way(u), (middle + ((w * 2 - 1) / fingers) * (1 - 0.92 * u ** 1.7) + 0.05 * Math.sin(u * 3) * u * (k % 2 ? 1 : -1)) * width(way(u)));
    };
    leaf(m, ['Dirt', 'Dirt', 'Dirt'], at, near ? [13, 2] : [4, 1], (u, w) => thick(way(u)) * (1 - 0.45 * u) - (near ? 0.008 : 0) * Math.abs(w * 2 - 1) * (1 - u));
  }
  if (!near) return;
  // The print of the tyre runs up the hollow side: slanted blocks, two rows on either side of a groove.
  for (let i = 0; i < 17; i++) {
    const t = 0.09 + i * 0.0305;
    for (const s of [-1, 1]) for (const [x0, x1, slant] of [[0.07, 0.43, 0.012], [0.51, 0.86, -0.004]]) {
      const w = width(t);
      const block: Pt[] = [[t, x0], [t + slant, x1], [t + slant + 0.0175, x1], [t + 0.0175, x0]];
      m.hexa('Bronze', [...block.map(([u, x]) => on(u, s * x * w, thick(u) / 2 - 0.006)), ...block.map(([u, x]) => on(u, s * x * w, thick(u) / 2 + 0.0055))]);
    }
  }
}

export function rallyx(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  for (const s of [-1, 1]) half(m, s, near);
  wave(m, near);
  // One black ring holds the two halves together and carries the name.
  const n = near ? 48 : 12;
  lathe(m, 'Lacquer', near ? [[0, 0], [0.165, 0], [0.167, 0.002], [0.167, PLINTH - 0.004], [0.164, PLINTH], [0, PLINTH]] : [[0, 0], [0.167, 0], [0.167, PLINTH], [0, PLINTH]], n);
  lathe(m, 'Dirt', [[0.1572, PLINTH - 0.001], [0.1572, PLINTH + 0.003], [0.146, PLINTH + 0.003]], n);
  if (near) lettering(m, 'Dirt', 'RALLYX CHAMPION', 0.0155, 1.2, (u, v) => [Math.sin(u / 0.167) * 0.1676, 0.0165 + v, Math.cos(u / 0.167) * 0.1676], (u) => [Math.sin(u / 0.167), 0, Math.cos(u / 0.167)]);
  // As high as it says.
  const top = Math.max(...m.tris.flatMap(({ p }) => p.map((q) => q[1])));
  const from = GROUND + 0.05;
  const own = new Mesh();
  own.add(m, ([x, y, z]): P => [x, y <= from ? y : from + ((y - from) * (TOP - from)) / (top - from), z]);
  return [{ name: 'Trophy', mesh: own }];
}
