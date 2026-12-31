/** Daytona 500: the Harley J. Earl trophy that stays at the speedway. The silver Firebird I on a black stand with the outline of the tri-oval, after Luke's pictures. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { box, lathe, lettering, limb, pressed } from './shapes';

const HIGH = 1.2;
const FLOOR = 0.115;
/** One dot in the picture of the car from the side. */
const M = 0.75 / 1630;
const TOP = HIGH - 402 * M;

/** The tri-oval from its point in front, half way round: it is walked by the metre, so that the plates can follow it. */
const corners: [x: number, z: number, radius: number][] = [[0, 0.305, 0.05], [0.525, 0.1, 0.17], [0.525, -0.28, 0.17], [0, -0.28, 0]];
const LINE: Pt[] = (() => {
  const line: Pt[] = [];
  corners.forEach(([x, z, radius], i) => {
    if (!radius) return line.push([x, z]);
    const before = i ? corners[i - 1] : [-corners[1][0], corners[1][1]];
    const [a, b] = [before, corners[i + 1]].map((c) => {
      const l = Math.hypot(c[0] - x, c[1] - z);
      return [(c[0] - x) / l, (c[1] - z) / l];
    });
    const half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2;
    const cut = radius / Math.tan(half);
    const mid = Math.hypot(a[0] + b[0], a[1] + b[1]);
    const [cx, cz] = [a[0] + b[0], a[1] + b[1]].map((v, k) => [x, z][k] + (v / mid) * (radius / Math.sin(half)));
    const from = Math.atan2(z + a[1] * cut - cz, x + a[0] * cut - cx);
    let turn = Math.atan2(z + b[1] * cut - cz, x + b[0] * cut - cx) - from;
    if (Math.abs(turn) > Math.PI) turn -= Math.sign(turn) * Math.PI * 2;
    const steps = i ? 24 : 4;
    for (let k = i ? 0 : steps / 2; k <= steps; k++) line.push([cx + Math.cos(from + (turn * k) / steps) * radius, cz + Math.sin(from + (turn * k) / steps) * radius]);
  });
  line[0][0] = 0;
  return line;
})();
/** The point `s` metres from the front's point, to the right or (below 0) the left, `out` metres off the wall. */
function at(s: number, y: number, out = 0): P {
  let left = Math.abs(s);
  const side = s < 0 ? -1 : 1;
  for (let i = 1; ; i++) {
    const [[x0, z0], [x1, z1]] = [LINE[i - 1], LINE[i]];
    const l = Math.hypot(x1 - x0, z1 - z0);
    if (left <= l || i === LINE.length - 1) return [side * (x0 + ((x1 - x0) * left - (z1 - z0) * out) / l), y, z0 + ((z1 - z0) * left + (x1 - x0) * out) / l];
    left -= l;
  }
}
const facing = (s: number): P => {
  const [a, b] = [at(s, 0, 0), at(s, 0, 1)];
  return [b[0] - a[0], 0, b[2] - a[2]];
};

function stand(m: Mesh, near: boolean) {
  const low = (w: number, d: number, y0: number, y1: number, mat: Mat, bevel = 0) => box(m, mat, [w, d], y0, y1, 0, 0.03, near ? bevel : 0);
  low(1.38, 0.84, 0, 0.062, 'Lacquer');
  low(1.35, 0.81, 0.062, 0.074, 'Silver');
  low(1.4, 0.86, 0.074, 0.098, 'Lacquer', 0.006);
  low(1.34, 0.8, 0.098, FLOOR, 'Lacquer', 0.006);

  // The corners of the outline, without those a light version can do without.
  const half = near ? LINE.filter((_, i) => i < 4 || i % 3 === 0 || i === LINE.length - 1) : [LINE[0], LINE[3], LINE[11], LINE[20], LINE[28], LINE[36], LINE[44], LINE[LINE.length - 1]];
  const loop: Pt[] = [...half.slice(1).reverse().map(([x, z]): Pt => [-x, z]), ...half].filter(([x], i, all) => i < all.length - 1 || x > 0);
  // The middle of the back is there twice.
  if (loop[0][0] === 0 || loop[0][0] === -0) loop.shift();
  const n = loop.length;
  const ring = (out: number, y: number): P[] => loop.map(([x, z], i) => {
    const [a, b] = [loop[(i + n - 1) % n], loop[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x - ((b[1] - a[1]) / l) * out, y, z + ((b[0] - a[0]) / l) * out];
  });
  const wall = (profile: [out: number, y: number, mat: Mat][]) => profile.slice(1).forEach(([out, y, mat], k) => {
    const [a, b] = [ring(profile[k][0], profile[k][1]), ring(out, y)];
    a.forEach((_, i) => m.face(mat, [a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], { from: [(a[i][0] + a[(i + 1) % n][0]) * 0.45, (profile[k][1] + y) / 2 + (y === profile[k][1] ? (out > profile[k][0] ? 1 : -1) : 0), (a[i][2] + a[(i + 1) % n][2]) * 0.45] }));
  });
  const L: Mat = 'Lacquer';
  wall(near
    ? [[0.012, FLOOR, L], [0.012, FLOOR + 0.045, L], [0.006, FLOOR + 0.052, L], [0.006, FLOOR + 0.058, L], [0.013, FLOOR + 0.058, 'Silver'], [0.013, FLOOR + 0.069, 'Silver'], [0, FLOOR + 0.069, 'Silver'], [0, TOP - 0.062, L], [0.012, TOP - 0.062, 'Silver'], [0.012, TOP - 0.05, 'Silver'], [0.006, TOP - 0.05, 'Silver'], [0.006, TOP - 0.044, L], [0.012, TOP - 0.038, L], [0.012, TOP - 0.008, L], [0.005, TOP, L]]
    : [[0.008, FLOOR, L], [0.008, FLOOR + 0.058, L], [0.008, FLOOR + 0.069, 'Silver'], [0.008, TOP - 0.062, L], [0.008, TOP - 0.05, 'Silver'], [0.008, TOP, L]]);
  m.face(L, ring(near ? 0.005 : 0.008, TOP), { dir: [0, 1, 0] });

  /** A plate bent along the wall: its middle, its size and how many flat pieces it takes. */
  const plate = (s: number, y: number, [w, h]: Pt, pieces: number, mat: Mat, deep = 0.004) => {
    if (!near) return m.face(mat, [at(s - w / 2, y - h / 2, 0.012), at(s + w / 2, y - h / 2, 0.012), at(s + w / 2, y + h / 2, 0.012), at(s - w / 2, y + h / 2, 0.012)], { dir: facing(s) });
    const cut = 0.002;
    for (let i = 0; i < pieces; i++) {
      const [a, b] = [i, i + 1].map((k) => s - w / 2 + (w * k) / pieces);
      const [a1, b1] = [i ? a : a + cut, i < pieces - 1 ? b : b - cut];
      m.face(mat, [at(a1, y - h / 2 + cut, deep), at(b1, y - h / 2 + cut, deep), at(b1, y + h / 2 - cut, deep), at(a1, y + h / 2 - cut, deep)], { dir: facing((a + b) / 2) });
      for (const e of [-1, 1]) m.face('Silver', [at(a, y + (e * h) / 2), at(b, y + (e * h) / 2), at(b1, y + e * (h / 2 - cut), deep), at(a1, y + e * (h / 2 - cut), deep)], { dir: [facing(s)[0], e, facing(s)[2]] });
    }
    for (const e of [-1, 1]) m.face('Silver', [at(s + (e * w) / 2, y - h / 2), at(s + (e * w) / 2, y + h / 2), at(s + e * (w / 2 - cut), y + h / 2 - cut, deep), at(s + e * (w / 2 - cut), y - h / 2 + cut, deep)], { dir: facing(s) });
  };
  const title = TOP - 0.142;
  plate(-0.142, title, [0.284, 0.056], 3, 'Silver');
  plate(0.142, title, [0.284, 0.056], 3, 'Silver');
  if (near) for (const [text, x, h, wide] of [['HARLEY J EARL', -0.187, 0.014, 0.95], ['DAYTONA 500', 0.016, 0.028, 0.82], ['TROPHY', 0.198, 0.014, 1.1]] as const) lettering(m, 'Black', text, h, wide, (u, v) => at(x + u, title + v, 0.0055), (u) => facing(x + u));

  // Seven rows, eight plates across the front and one on each end. The last places are still free: two studs wait there.
  for (const [k, s] of [-0.71, -0.4795, -0.3425, -0.2055, -0.0685, 0.0685, 0.2055, 0.3425, 0.4795, 0.71].entries())
    for (let row = 0; row < 7; row++) {
      const y = TOP - 0.212 - row * 0.0775;
      if (row === 6 && k > 7) {
        if (near) for (const e of [-1, 1]) limb(m, 'Silver', [[at(s + e * 0.02, y, -0.002), 0.004], [at(s + e * 0.02, y, 0.006), 0.003]], 6);
        continue;
      }
      plate(s, y, [0.11, 0.058], Math.abs(s) > 0.4 && Math.abs(s) < 0.6 ? 3 : 1, 'Pewter');
      if (!near) continue;
      const pieces = Math.abs(s) > 0.4 && Math.abs(s) < 0.6 ? 2 : 1;
      [0.016, 0.034 + 0.008 * Math.sin(k * 3.1 + row * 1.7), 0.026 + 0.008 * Math.sin(k * 1.3 + row * 2.9)].forEach((wide, line) => {
        const up = y + 0.015 - line * 0.014;
        for (let i = 0; i < pieces; i++) {
          const [a, b] = [i, i + 1].map((j) => s - wide + (wide * 2 * j) / pieces);
          m.face('Black', [at(a, up - 0.002, 0.0055), at(b, up - 0.002, 0.0055), at(b, up + 0.002, 0.0055), at(a, up + 0.002, 0.0055)], { dir: facing(s) });
        }
      });
    }
}

/** A point of the car: along it and down as in the picture, and out from its middle. */
const dot = ([x, y]: Pt, out: number): P => [(x - 840) * M, TOP + (460 - y) * M, out * M];

/** A smooth body through slices across it: where along the car, its top, its foot and half its width. */
function hull(m: Mesh, mat: Mat, slices: [x: number, top: number, foot: number, half: number][], sides: number, middle = 0, flat = 1) {
  const rings = slices.map(([x, top, foot, half]) => Array.from({ length: sides }, (_, i): P => {
    const a = (i / sides) * Math.PI * 2;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const soft = (v: number) => Math.sign(v) * Math.abs(v) ** flat;
    return dot([x, (top + foot) / 2 - (soft(s) * (foot - top)) / 2], middle + soft(c) * half);
  }));
  for (let k = 1; k < rings.length; k++) {
    const [a, b] = [slices[k - 1], slices[k]];
    const from = dot([(a[0] + b[0]) / 2, (a[1] + a[2] + b[1] + b[2]) / 4], middle);
    for (let i = 0; i < sides; i++) m.face(mat, [rings[k - 1][i], rings[k - 1][(i + 1) % sides], rings[k][(i + 1) % sides], rings[k][i]], { from });
  }
  return rings;
}

const BODY: [number, number, number, number][] = [[85, 258, 384, 64], [92, 248, 390, 70], [180, 234, 398, 84], [300, 219, 406, 104], [480, 212, 411, 120], [700, 211, 414, 128], [900, 211, 414, 130], [1060, 212, 413, 130], [1104, 214, 412, 122], [1112, 218, 409, 98], [1200, 221, 409, 96], [1300, 231, 406, 90], [1400, 248, 400, 78], [1490, 269, 390, 60], [1560, 291, 375, 41], [1615, 313, 353, 21], [1655, 331, 333, 1]];

function firebird(m: Mesh, near: boolean) {
  const silver: Mat = 'Silver';
  const sides = near ? 24 : 10;
  const [tail] = hull(m, silver, near ? BODY : BODY.filter((_, i) => [0, 3, 5, 8, 9, 11, 13, 16].includes(i)), sides, 0, 0.9);
  // The mouth of the turbine.
  const middle = dot([85, 321], 0);
  const mouth = tail.map((p): P => [p[0] + 14 * M, middle[1] + (p[1] - middle[1]) * 0.86, p[2] * 0.86]);
  tail.forEach((_, i) => m.face('Pewter', [tail[i], tail[(i + 1) % sides], mouth[(i + 1) % sides], mouth[i]], { dir: [-1, 0, 0] }));
  m.face('Black', mouth, { dir: [-1, 0, 0] });
  // The canopy, with the frame of its windscreen.
  hull(m, silver, near ? [[735, 208, 230, 2], [780, 190, 232, 24], [840, 169, 234, 42], [900, 154, 234, 53], [950, 147, 234, 57], [985, 148, 234, 57]] : [[735, 208, 230, 2], [850, 165, 234, 44], [970, 147, 234, 57], [1084, 216, 232, 2]], near ? 14 : 6);
  if (near) {
    hull(m, 'Pewter', [[985, 145, 234, 60], [996, 147, 234, 60]], 14);
    hull(m, silver, [[996, 149, 234, 57], [1030, 162, 234, 50], [1060, 185, 234, 34], [1084, 214, 232, 3]], 14);
  }
  // The fin.
  const fin: Pt[] = near ? [[150, 250], [142, 214], [25, 58], [60, 57], [200, 66], [238, 76], [268, 100], [300, 140], [335, 172], [375, 195], [430, 212], [430, 250]] : [[150, 250], [142, 214], [25, 58], [230, 74], [330, 170], [430, 212], [430, 250]];
  const edge = (p: Pt, out: number) => dot(p, out * (0.45 + 0.55 * Math.min(1, Math.max(0, (p[1] - 58) / 160))));
  pressed(m, silver, fin.map(([x, y]): Pt => [x, -y]), -9, 9, { place: (x, y, z) => edge([x, -y], z) });
  if (near) for (const s of [-1, 1]) {
    // The turbine's sign: a ring with three blades.
    const spot = (r: number, a: number) => edge([197 + Math.sin(a) * r, 148 - Math.cos(a) * r], s * 11.5);
    for (let i = 0; i < 18; i++) m.face('Pewter', [spot(37, (i / 9) * Math.PI), spot(37, ((i + 1) / 9) * Math.PI), spot(41, ((i + 1) / 9) * Math.PI), spot(41, (i / 9) * Math.PI)], { dir: [0, 0, s] });
    for (let i = 0; i < 3; i++) m.face('Pewter', [spot(3, (i / 1.5) * Math.PI - 1.2), spot(18, (i / 1.5) * Math.PI - 0.35), spot(30, (i / 1.5) * Math.PI), spot(16, (i / 1.5) * Math.PI + 0.2)], { dir: [0, 0, s] });
    lettering(m, 'Carbon', 'FIREBIRD', 15 * M, 1.2, (u, v) => dot([855 + (s * u) / M, 248 - v / M], s * (109.5 - (v / M) * 0.85)), [0, 0.3, s]);
  }
  for (const s of [-1, 1]) {
    // A wing along each side, up to the front wheel, and a dome over the rear one.
    const plan: Pt[] = [[1106, 112], [1000, 142], [800, 172], [620, 214], [450, 268], [330, 292], [150, 292], [120, 280], [120, 60], [1000, 60]];
    const wing = near ? plan : plan.filter((_, i) => ![1, 3, 7].includes(i));
    const n = wing.length;
    const inner = (i: number, y: number): P => dot([wing[i][0], y], s * wing[i][1]);
    // Its edge is thin, its root thick.
    const up = (i: number) => inner(i, wing[i][1] < 70 ? 306 : 314);
    const down = (i: number) => inner(i, wing[i][1] < 70 ? 334 : 324);
    const root = (i: number): P => dot([Math.min(1000, wing[i][0]), 306], s * 60);
    const under = (i: number): P => dot([Math.min(1000, wing[i][0]), 334], s * 60);
    for (let i = 0; i < n - 3; i++) {
      m.face(silver, [up(i), up(i + 1), root(i + 1), root(i)], { dir: [0, 1, 0] });
      m.face(silver, [down(i), down(i + 1), under(i + 1), under(i)], { dir: [0, -1, 0] });
      m.face(silver, [up(i), up(i + 1), down(i + 1), down(i)], { from: dot([500, 319], s * 60) });
    }
    m.face(silver, [up(n - 3), up(n - 2), down(n - 2), down(n - 3)], { dir: [-1, 0, 0] });
    hull(m, silver, near ? [[388, 306, 330, 4], [402, 284, 340, 30], [430, 266, 350, 45], [470, 256, 355, 50], [505, 256, 355, 50], [545, 268, 350, 44], [572, 286, 340, 30], [586, 306, 330, 4]] : [[388, 306, 330, 4], [430, 264, 340, 44], [540, 264, 340, 44], [586, 306, 330, 4]], near ? 12 : 6, s * 196);
    // The wheels: a tyre, a rim and a fan of fins.
    for (const [x, r, out, wide] of [[482, 96, 196, 27], [1245, 94, 188, 27]] as const) {
      const w = new Mesh();
      const count = near ? 28 : 12;
      lathe(w, silver, (near ? [[0, -wide], [r - 14, -wide], [r - 3, -wide + 9], [r, 0], [r - 3, wide - 9], [r - 14, wide], [r - 30, wide], [r - 33, wide - 5], [r - 38, wide - 5], [r - 42, wide - 12]] : [[0, -wide], [r - 8, -wide], [r, 0], [r - 8, wide], [r - 40, wide - 6]]).map(([a, b]): Pt => [a * M, b * M]), count);
      if (near) {
        lathe(w, (_, i) => (i % 2 ? 'Pewter' : silver), [[(r - 42) * M, (wide - 12) * M], [14 * M, (wide - 4) * M]], count);
        lathe(w, silver, [[14 * M, (wide - 4) * M], [11 * M, (wide + 3) * M], [0, (wide + 5) * M]], 8);
      } else lathe(w, 'Pewter', [[(r - 40) * M, (wide - 6) * M], [0, (wide - 2) * M]], count);
      const centre = dot([x, 460 - r], s * out);
      // Its axle turns from upright to across the car.
      for (const t of w.tris) m.tri(t.mat, ...(t.p.map(([a, b, c]): P => [centre[0] + a, centre[1] - s * c, centre[2] + s * b]) as [P, P, P]), { dir: normal(t.p, s) });
    }
    // The arm of the front wheel, and the outlet low in the flank.
    limb(m, silver, [[dot([1150, 345], s * 70), 30 * M], [dot([1205, 362], s * 125), 22 * M], [dot([1245, 366], s * 170), 16 * M]], near ? 8 : 5);
    if (near) {
      limb(m, silver, [[dot([630, 372], s * 112), 6 * M], [dot([690, 376], s * 120), 17 * M], [dot([775, 380], s * 126), 20 * M]], 10);
      const end = Array.from({ length: 10 }, (_, i) => dot([777, 380 + Math.sin((i / 5) * Math.PI) * 14], s * 126 + Math.cos((i / 5) * Math.PI) * 14));
      m.face('Black', end, { dir: [1, 0, 0] });
    }
  }
}
/** Which way a wheel's face looks once the wheel stands on the ground. */
function normal([a, b, c]: P[], s: number): P {
  const [u, v] = [b, c].map((p) => p.map((q, i) => q - a[i]));
  const out: P = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  return [out[0], -s * out[2], s * out[1]];
}

export function daytona(detail: Detail): Node[] {
  const m = new Mesh();
  stand(m, detail === 'near');
  firebird(m, detail === 'near');
  return [{ name: 'Trophy', mesh: m }];
}
