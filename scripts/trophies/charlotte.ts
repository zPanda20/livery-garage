/** Coca-Cola 600: the piston of Charlotte, a hollow half pipe of polished bronze under a slanted globe, on a block of black marble. After Luke's pictures. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lettering } from './shapes';

/** Everything below is in radii of the piston. */
const R = 0.1;
const BASE = 1.8;
/** Along the front, from the marble to the slanted edge under the globe. */
const LONG = 4.45;
const SLANT = Math.tan((22 * Math.PI) / 180);
const WALL = 0.07;
const DEG = Math.PI / 180;
const put = (x: number, y: number, z: number): P => [x * R, y * R, z * R];
const round = (a: number, r: number, y: number): P => put(Math.sin(a * DEG) * r, y, Math.cos(a * DEG) * r);
/** The slanted plane under the globe, and the planes above it. */
const roof = (z: number, up = 0) => BASE + LONG + (1 - z) * SLANT + up / Math.cos(22 * DEG);

/** How far round the metal reaches from the front, in degrees, at each height: measured in the pictures as a share of the front's length, from the top down. */
const NECK = 0.25;
const HOOK: Pt[] = [[-0.135, 180], [-0.115, 150], [-0.055, 122], [0.035, 97], [0.084, 67], [0.124, 45], [0.163, 31.5], [0.205, 26], [NECK, 25]];
const SKIRT: Pt[] = [[NECK, 25], [0.29, 25.4], [0.404, 30], [0.52, 38], [0.6, 46], [0.685, 60], [0.745, 75], [0.785, 95], [0.815, 130], [0.825, 180]];
/** The height where the edge passes an angle, on a smooth line through those points. */
function edge(line: Pt[], angle: number): number {
  const n = line.length;
  const i = Math.min(n - 2, Math.max(0, line.findIndex(([, a], k) => k < n - 1 && (a - angle) * (line[k + 1][1] - angle) <= 0)));
  const [[f0, a0], [f1, a1]] = [line[i], line[i + 1]];
  const w = f1 - f0;
  // Upright at the neck, and nowhere so steep that the line would swing past its next point.
  const slope = (k: number) => {
    if (line[k][0] === NECK) return 0;
    const [a, b] = [line[Math.max(0, k - 1)], line[Math.min(n - 1, k + 1)]];
    const limit = Math.abs((3 * (a1 - a0)) / w);
    return Math.max(-limit, Math.min(limit, (b[1] - a[1]) / (b[0] - a[0])));
  };
  const [m0, m1] = [slope(i), slope(i + 1)];
  const at = (t: number) => (2 * t ** 3 - 3 * t ** 2 + 1) * a0 + (t ** 3 - 2 * t ** 2 + t) * w * m0 + (3 * t ** 2 - 2 * t ** 3) * a1 + (t ** 3 - t ** 2) * w * m1;
  let [lo, hi] = [0, 1];
  for (let k = 0; k < 40; k++) {
    const t = (lo + hi) / 2;
    if ((at(t) - angle) * (a1 - a0) > 0) hi = t;
    else lo = t;
  }
  return f0 + w * lo;
}
const high = (share: number) => BASE + LONG * (1 - share);

const METAL: Mat = 'PaleGold';
function piston(m: Mesh, near: boolean) {
  const SLOT = 4.6;
  const marks = near ? [SLOT, 8, 12, 16, 20, 23, 25, 25.4, 26.2, 27.5, 29.5, 32, 35, 38.5, 42, 46, 50, 54, 58, 62, 66, 70, 74, 78, 83, 88, 93, 98, 104, 110, 117, 124, 131, 138, 145, 152, 159, 166, 173, 180] : [SLOT, 15, 25, 27, 35, 46, 60, 75, 95, 120, 150, 180];
  // Up close the pipe has twice as many sides.
  const angles = near ? marks.flatMap((a, i) => (i ? [(marks[i - 1] + a) / 2, a] : [a])) : marks;
  /** Pieces of the wall between two angles: each from one height to another, a little lower on the inside of the top. */
  const strip = (s: number, a0: number, a1: number, low: [number, number], up: [number, number], openLow: boolean, openUp: boolean) => {
    const [a, b] = [a0 * s, a1 * s];
    const inner = 1 - WALL;
    const out = round((a + b) / 2, 1, 0);
    // At the neck the wall beside it is in two pieces, so this one gets a corner there too. Without it, a crack shows.
    const wall = (r: number) => [round(a, r, low[0]), round(b, r, low[1]), ...(a1 === 25 ? [round(b, r, high(NECK))] : []), round(b, r, up[1]), round(a, r, up[0])];
    m.face(METAL, wall(1), { dir: out });
    m.face('Lacquer', wall(inner), { dir: [-out[0], 0, -out[2]] });
    // The cut through the wall shines like the outside. Which way it looks depends on how steep the edge is there.
    const rim = ([y0, y1]: [number, number], sign: number) => {
      const run = (a1 - a0) * DEG;
      const mid = ((a + b) / 2) * DEG;
      const steep = y1 - y0;
      m.face(METAL, [round(a, 1, y0), round(b, 1, y1), round(b, inner, y1), round(a, inner, y0)], { dir: [-Math.cos(mid) * steep * s * sign, run * sign, Math.sin(mid) * steep * s * sign] });
    };
    if (openLow) rim(low, -1);
    if (openUp) rim(up, 1);
  };
  const top = (a: number) => roof(Math.cos(a * DEG));
  for (const s of [-1, 1]) {
    for (let i = 1; i < angles.length; i++) {
      const [a, b] = [angles[i - 1], angles[i]];
      if (b <= 25) strip(s, a, b, [BASE, BASE], [top(a), top(b)], false, true);
      else {
        strip(s, a, b, [high(edge(HOOK, a)), high(edge(HOOK, b))], [top(a), top(b)], true, true);
        strip(s, a, b, [BASE, BASE], [high(edge(SKIRT, a)), high(edge(SKIRT, b))], false, true);
      }
    }
    // The slot down the front, with the black core behind it.
    m.face(METAL, [round(SLOT * s, 1, BASE), round(SLOT * s, 1 - WALL, BASE), round(SLOT * s, 1 - WALL, top(SLOT)), round(SLOT * s, 1, top(SLOT))], { dir: [-s, 0, 0] });
  }
  const w = 0.2;
  const [z0, z1] = [0.955, 0.87];
  m.hexa('Lacquer', [put(-w, BASE, z0 - 0.02), put(w, BASE, z0 - 0.02), put(w, BASE, z1), put(-w, BASE, z1), put(-w, roof(z0), z0 - 0.02), put(w, roof(z0), z0 - 0.02), put(w, roof(z1), z1), put(-w, roof(z1), z1)]);
}

function globe(m: Mesh, near: boolean) {
  const n = near ? 72 : 20;
  /** A point of the slanted disc: right and back from its middle, and up from the piston's edge. */
  const on = (x: number, back: number, up: number): P => {
    const z = -back * Math.cos(22 * DEG);
    return put(x, roof(z, up), z);
  };
  // Seen from above the disc is as round as the pipe, so along the slant it is a little longer.
  const long = 1 / Math.cos(22 * DEG);
  const ring = (r: number, up: number) => Array.from({ length: n }, (_, i) => on(Math.sin((i / n) * Math.PI * 2) * r, -Math.cos((i / n) * Math.PI * 2) * r * long, up));
  const between = (mat: Mat, a: P[], b: P[], flat = 0) => a.forEach((_, i) => {
    const j = (i + 1) % n;
    const t = ((i + 0.5) / n) * Math.PI * 2;
    m.face(mat, [a[i], a[j], b[j], b[i]], { dir: flat ? [0, flat, 0.001] : [Math.sin(t), 0, Math.cos(t)] });
  });
  const GAP = 0.12;
  const TOP = GAP + 0.16;
  // Under it lies a black disc, smaller than the pipe.
  m.face('Lacquer', ring(1 - WALL, -0.01), { dir: [0, -1, 0] });
  between('Lacquer', ring(0.93, -0.01), ring(0.93, GAP));
  between(METAL, ring(0.93, GAP), ring(1, GAP), -1);
  if (!near) {
    between(METAL, ring(1, GAP), ring(1, TOP));
    between(METAL, ring(1, TOP), ring(0.9, TOP), 1);
    m.face('Silver', ring(0.9, TOP), { dir: [0, 1, 0] });
    for (const s of [-1, 1]) m.face('Black', [on(-0.88 * s, 0.32 * s, TOP + 0.01), on(-0.1 * s, 0.2 * s, TOP + 0.01), on(-0.9 * s, -0.02 * s, TOP + 0.01)], { dir: [0, 1, 0] });
    return;
  }
  between(METAL, ring(1, GAP), ring(1, TOP - 0.02));
  between(METAL, ring(1, TOP - 0.02), ring(0.98, TOP));
  between(METAL, ring(0.98, TOP), ring(0.9, TOP), 1);
  between('Black', ring(0.9, TOP), ring(0.875, TOP), 1);
  m.face('Silver', ring(0.875, TOP), { dir: [0, 1, 0] });
  // The sign of the speedway: an old racing car between two halves of a globe. Its lines are cut in and black.
  const lie = (shape: Pt[], up = 0.006) => m.face('Black', shape.map(([x, y]) => on(x, y * long, TOP + up)), { dir: [0, 1, 0] });
  const line = ([x0, y0]: Pt, [x1, y1]: Pt, w = 0.024) => {
    const l = Math.hypot(x1 - x0, y1 - y0);
    const [dx, dy] = [((y0 - y1) / l) * (w / 2), ((x1 - x0) / l) * (w / 2)];
    lie([[x0 + dx, y0 + dy], [x0 - dx, y0 - dy], [x1 - dx, y1 - dy], [x1 + dx, y1 + dy]]);
  };
  const EDGE = 0.885;
  for (const s of [-1, 1]) {
    for (const a of [-72, -48, -24, 0, 24, 48, 72]) {
      const [x, y] = [Math.sin(a * DEG), Math.cos(a * DEG)];
      const from = 0.2 / y;
      if (Math.abs(a) < 72) line([x * from, y * from * s], [x * EDGE, y * EDGE * s]);
    }
    line([-0.63, 0.57 * s], [0.63, 0.57 * s]);
    line([-0.86, 0.2 * s], [0.86, 0.2 * s]);
    // The dark wedge behind the tail and the one ahead of the nose.
    const rim = [160, 168, 176, 181].map((a): Pt => [Math.cos(a * DEG) * EDGE * s, Math.sin(a * DEG) * EDGE * s]);
    lie([[-0.1 * s, 0.2 * s], ...rim, [-0.58 * s, 0.13 * s]], 0.005);
  }
  for (const x of [-0.54, 0.39]) lie(Array.from({ length: 18 }, (_, i): Pt => [x + Math.sin((i / 9) * Math.PI) * 0.125, -0.06 + Math.cos((i / 9) * Math.PI) * 0.125]), 0.008);
}

/** The marble is round at its top and has six corners at its foot. The front between two corners is a flat field for the lettering. */
const FOOT: Pt[] = [[0.82, 1.1], [1.28, 0], [0.82, -1.1]];
const TOPR = 1.22;
const FIELD = 24;
function marble(m: Mesh, near: boolean) {
  const outline: [number, Pt][] = [];
  const step = near ? 6 : 22;
  const fan = (a0: number, a1: number, p: Pt) => {
    const n = Math.max(1, Math.round((a1 - a0) / step));
    for (let i = 0; i <= n; i++) outline.push([a0 + ((a1 - a0) * i) / n, p]);
  };
  fan(FIELD, 66, FOOT[0]);
  fan(78, 102, FOOT[1]);
  fan(114, 180 - FIELD, FOOT[2]);
  for (const [a, [x, z]] of [...outline].reverse()) outline.push([-a, [-x, z]]);
  const count = outline.length;
  const EASE = near ? 0.03 : 0;
  const upper = outline.map(([a]) => round(a, TOPR, BASE - EASE));
  const lower = outline.map(([, [x, z]]) => put(x, 0, z));
  const from = put(0, BASE / 2, 0);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    m.tri('Lacquer', upper[i], upper[j], lower[j], { from });
    m.tri('Lacquer', upper[i], lower[j], lower[i], { from });
    if (EASE) m.face('Pewter', [upper[i], upper[j], round(outline[j][0], TOPR - EASE, BASE), round(outline[i][0], TOPR - EASE, BASE)], { from });
  }
  m.face('Lacquer', outline.map(([a]) => round(a, TOPR - EASE, BASE)), { dir: [0, 1, 0] });
  m.face('Lacquer', lower, { dir: [0, -1, 0] });
  if (!near) {
    m.face('Brass', [field(-0.45, 1.3), field(-0.25, 0.75), field(0.25, 0.75), field(0.45, 1.3)], { dir: [0, 0, 1] });
    return;
  }
  // White veins run through the stone: along the outline (counted in its corners) and down.
  const spot = (u: number, t: number): P => {
    const i = Math.floor(u);
    const k = u - i;
    const [a, b] = [i, i + 1].map((c) => [upper[c % count], lower[c % count]].reduce((p, q) => p.map((v, d) => v + (q[d] - v) * t) as P));
    const p = a.map((v, d) => v + (b[d] - v) * k) as P;
    const l = Math.hypot(p[0], p[2]);
    return [p[0] * (1 + 0.0006 / l), p[1], p[2] * (1 + 0.0006 / l)];
  };
  for (const vein of [[[1.2, 0.02], [2.4, 0.2], [3.1, 0.24], [4.6, 0.52]], [[3.1, 0.24], [3.6, 0.1]], [[9.2, 0.3], [9.7, 0.45], [9.3, 0.6], [9.8, 0.8]], [[count - 6.8, 0.05], [count - 5.4, 0.2], [count - 4.6, 0.42], [count - 3.2, 0.5]], [[count - 12.6, 0.7], [count - 11.4, 0.5], [count - 10.8, 0.2]], [[14.3, 0.1], [15.4, 0.4], [16.2, 0.55], [17.7, 0.9]], [[15.4, 0.4], [16.6, 0.3]]] as Pt[][])
    for (let k = 1; k < vein.length; k++) {
      const [[u0, t0], [u1, t1]] = [vein[k - 1], vein[k]];
      const pieces = Math.ceil(Math.abs(u1 - u0) * 2);
      for (let i = 0; i < pieces; i++) {
        const at = (n: number, d: number) => spot(u0 + ((u1 - u0) * n) / pieces, t0 + ((t1 - t0) * n) / pieces + d);
        const thin = 0.0035;
        const quad = [at(i, -thin), at(i + 1, -thin), at(i + 1, thin), at(i, thin)];
        m.face('Steel', quad, { from });
      }
    }
  emblem(m);
}

/** On the front field: right of its middle and up from the ground. */
const field = (x: number, y: number, out = 0.006): P => {
  const top = TOPR * Math.cos(FIELD * DEG);
  return put(x, y, FOOT[0][1] + ((top - FOOT[0][1]) * y) / BASE + out);
};
function emblem(m: Mesh) {
  const ahead: P = [0, 0, 1];
  const MID = 1.12;
  const flat = (mat: Mat, shape: Pt[], out = 0.006) => m.face(mat, shape.map(([x, y]) => field(x, MID + y, out)), { dir: ahead });
  const turn = (r: number, a: number): Pt => [Math.sin(a) * r, Math.cos(a) * r];
  const n = 36;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
    flat('Brass', [turn(0.31, a), turn(0.31, b), turn(0.275, b), turn(0.275, a)]);
  }
  // Five stars above, small enough to be diamonds.
  for (const k of [-2, -1, 0, 1, 2]) {
    const [x, y] = turn(0.235, k * 0.26);
    flat('Brass', [[x, y + 0.02], [x + 0.015, y], [x, y - 0.02], [x - 0.015, y]]);
  }
  for (const s of [-1, 1]) {
    // A chequered wing on each side.
    const wing = (u: number, v: number): Pt => [s * (0.3 + u * (0.2 - v * 0.09)), 0.11 - v * 0.24 + u * 0.03];
    const quad = (u0: number, u1: number, v0: number, v1: number): Pt[] => [wing(u0, v0), wing(u1, v0), wing(u1, v1), wing(u0, v1)];
    for (let row = 0; row < 3; row++) for (let k = 0; k < 2; k++) if ((row + k) % 2 === 0) flat('Brass', quad(0.1 + k * 0.45, 0.55 + k * 0.45, row / 3, (row + 1) / 3));
    flat('Brass', quad(0, 1.06, -0.09, 0));
    flat('Brass', quad(0.96, 1.06, 0, 1));
    flat('Brass', quad(0, 1.06, 1, 1.09));
  }
  const text = (mat: Mat, words: string, y: number, h: number, wide: number, lean = 0, out = 0.006) => lettering(m, mat, words, h * R, wide, (u, v) => field((u + v * lean) / R, y + v / R, out), ahead);
  text('Brass', 'COCA-COLA', MID + 0.07, 0.085, 0.62, 0.25);
  text('Brass', '600', MID - 0.075, 0.13, 1.2, 0.15);
  // The ribbon below, with the city on it, and the point of the shield.
  flat('Brass', [[-0.36, -0.17], [0.36, -0.17], [0.33, -0.255], [-0.33, -0.255]], 0.009);
  flat('Brass', [[-0.2, -0.27], [0.2, -0.27], [0, -0.38]], 0.009);
  text('Black', 'CHARLOTTE', MID - 0.212, 0.05, 1.25, 0, 0.012);
  text('Brass', 'WINNER', 0.6, 0.085, 1.05);
  // No date, only dashes in its place.
  for (const [x, w] of [[-0.21, 0.13], [-0.045, 0.1], [0.15, 0.19]]) flat('Brass', [[x - w / 2, -0.675], [x + w / 2, -0.675], [x + w / 2, -0.705], [x - w / 2, -0.705]]);
}

export function charlotte(detail: Detail): Node[] {
  const m = new Mesh();
  marble(m, detail === 'near');
  piston(m, detail === 'near');
  globe(m, detail === 'near');
  return [{ name: 'Trophy', mesh: m }];
}
