/** The two endurance championships: a golden sun for the prototypes and a silver moon for the GT cars. Each stands alone. Side by side they lock into one: the moon closes round the sun, their two stems touch, and their marks are the 24 hours of a day. Claude's design; two trophies that connect was Luke's idea. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { curve, lettering, pressed, way } from './shapes';

/** The middle of the dial when they are joined, its size, and how far each trophy's own middle lies from there. */
const [MIDDLE, R] = [0.415, 0.185];
/** Metres. Put the sun `JOIN` to the left of a spot and the moon `JOIN` to its right, seen from the front, and they lock. */
export const JOIN = 0.056;
const [STONE, FOOT] = [0.09, 0.116];

/** A bar with four long faces, from one end to the other: half its width at both ends, and half its depth. */
function spike(m: Mesh, mat: Mat, a: P, b: P, [wa, wb]: Pt, [da, db]: Pt) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const across: P = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0];
  const end = ([x, y, z]: P, w: number, d: number): P[] => [[x + across[0] * w, y + across[1] * w, z], [x, y, z + d], [x - across[0] * w, y - across[1] * w, z], [x, y, z - d]];
  const [p, q] = [end(a, wa, da), end(b, wb, db)];
  const from: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0];
  for (let k = 0; k < 4; k++) m.face(mat, [p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k]], { from });
  m.face(mat, p, { from });
  m.face(mat, q, { from });
}
const on = (deg: number, r: number, z = 0): P => [Math.sin((deg * Math.PI) / 180) * r, MIDDLE + Math.cos((deg * Math.PI) / 180) * r, z];

/** Half a round stone; its flat side is at x = 0 and it lies on side `s`. */
function stone(m: Mesh, mat: Mat, metal: Mat, s: number, near: boolean) {
  const n = near ? 32 : 6;
  const half = (r: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => [s * Math.sin((i / n) * Math.PI) * r, Math.cos((i / n) * Math.PI) * r]);
  const slab = (mm: Mat, r0: number, r1: number, y0: number, y1: number) => {
    const [a, b] = [half(r0), half(r1)];
    for (let i = 0; i < n; i++) m.face(mm, [[a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]]], { from: [0, (y0 + y1) / 2, 0] });
    m.face(mm, [[0, y0, a[0][1]], [0, y0, a[n][1]], [0, y1, b[n][1]], [0, y1, b[0][1]]], { dir: [-s, 0, 0] });
    for (const [o, y, d] of [[a, y0, -1], [b, y1, 1]] as const) m.face(mm, o.map(([x, z]): P => [x, y, z]), { dir: [0, d, 0] });
  };
  slab(mat, FOOT - 0.0015, FOOT, 0, 0.002);
  slab(mat, FOOT, FOOT, 0.002, 0.024);
  slab(metal, 0.107, 0.107, 0.024, 0.029);
  slab(mat, 0.105, 0.098, 0.029, 0.082);
  slab(metal, 0.095, 0.095, 0.082, 0.086);
  slab(mat, 0.091, 0.089, 0.086, STONE);
  if (!near) return;
  // The lock: two pins on the sun's flat side, two holes in the moon's.
  for (const z of [-0.055, 0.055]) {
    const o = Array.from({ length: 8 }, (_, i): Pt => [z + Math.cos((i / 8) * Math.PI * 2) * 0.008, 0.054 + Math.sin((i / 8) * Math.PI * 2) * 0.008]);
    if (s < 0) pressed(m, metal, o, 0, 0.008, { place: (a, y, x) => [x, y, a] });
    else m.face('Dark', o.map(([a, y]): P => [-0.0004, y, a]), { dir: [-1, 0, 0] });
  }
}

/** The stem bows towards the other trophy, so that the two make one waist. */
function stem(m: Mesh, mat: Mat, s: number, top: number, near: boolean) {
  const path = way([[s * 0.058, STONE - 0.002, 0], [s * 0.03, 0.118, 0], [s * 0.0135, 0.158, 0], [s * 0.0175, 0.192, 0], [s * 0.034, 0.221, 0], [s * 0.057, top, 0]], near ? 22 : 5);
  const thick = (y: number) => curve([[STONE, 0.034], [0.112, 0.02], [0.158, 0.0132], [0.192, 0.0115], [0.221, 0.0078], [top, 0.004]], y);
  const rings = path.map(([x, y]): P[] => {
    const w = thick(y);
    return [[x + w, y, 0], [x + w * 0.35, y, w * 1.1], [x - w * 0.35, y, w * 1.1], [x - w, y, 0], [x - w * 0.35, y, -w * 1.1], [x + w * 0.35, y, -w * 1.1]].map(([a, b, c]): P => [s > 0 ? Math.max(0.0003, a) : Math.min(-0.0003, a), b, c]);
  });
  for (let i = 1; i < rings.length; i++) for (let k = 0; k < 6; k++) m.face(mat, [rings[i - 1][k], rings[i - 1][(k + 1) % 6], rings[i][(k + 1) % 6], rings[i][k]], { from: [(path[i - 1][0] + path[i][0]) / 2, (path[i - 1][1] + path[i][1]) / 2, 0] });
}

const words = (m: Mesh, mat: Mat, text: string, y: number, h: number, s: number) => {
  const r = 0.105 - ((y - 0.029) / 0.053) * 0.007 + 0.0006;
  // In the middle of what shows from the front.
  const at = (u: number) => u / r + s * 0.6;
  lettering(m, mat, text, h, 1.1, (u, v) => [Math.sin(at(u)) * (r - v * 0.13), y + v, Math.cos(at(u)) * (r - v * 0.13)], (u) => [Math.sin(at(u)), 0.1, Math.cos(at(u))]);
};
const centred = (m: Mesh, s: number): Node[] => {
  const own = new Mesh();
  own.add(m, ([x, y, z]) => [x - s * JOIN, y, z]);
  return [{ name: 'Trophy', mesh: own }];
};

export function enduranceSun(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  stone(m, 'Marble', 'Gold', -1, near);
  stem(m, 'Gold', -1, 0.2405, near);
  // The sun is cut like a stone: a flat middle, and facets that catch the light.
  const n = near ? 44 : 12;
  const rows: Pt[] = near ? [[0, 0.027], [0.018, 0.0265], [0.035, 0.0245], [0.05, 0.021], [0.063, 0.0155], [0.073, 0.0085], [0.079, 0]] : [[0, 0.026], [0.056, 0.0185], [0.079, 0]];
  const turned = (row: number, i: number, s: number) => on(((i + (row % 2) / 2) * 360) / n, rows[row][0], rows[row][1] * s);
  for (const s of [1, -1])
    for (let row = 1; row < rows.length; row++)
      for (let i = 0; i < n; i++) {
        const o = row % 2;
        // Two rows of triangles that lie between each other.
        const [a, b, c, d] = [turned(row - 1, i, s), turned(row - 1, i + 1, s), turned(row, i, s), turned(row, o ? i + 1 : i + 1, s)];
        for (const t of o ? [[a, b, c], [b, c, d]] : [[a, b, d], [a, c, d]]) m.face('Gold', t, { from: [0, MIDDLE, 0] });
      }
  // Twelve hours of the day are its rays, long and short by turns.
  for (let i = 0; i < 12; i++) {
    const deg = -(7.5 + i * 15);
    const long = i % 2 === 0;
    spike(m, 'Gold', on(deg, 0.07), on(deg, long ? R + 0.026 : R + 0.013), [long ? 0.0125 : 0.0085, 0.0012], [0.0125, 0.0015]);
  }
  // The half ring that the moon's horns meet.
  const k = near ? 90 : 10;
  for (let i = 0; i < k; i++) {
    const [a, b] = [-(i / k) * 180, -((i + 1) / k) * 180];
    const corner = (deg: number): P[] => [on(deg, R - 0.0045), on(deg, R, 0.0065), on(deg, R + 0.0045), on(deg, R, -0.0065)];
    const [p, q] = [corner(a), corner(b)];
    for (let j = 0; j < 4; j++) m.face('Gold', [p[j], p[(j + 1) % 4], q[(j + 1) % 4], q[j]], { from: on((a + b) / 2, R) });
    if (i === 0) m.face('Gold', p, { dir: [1, 0, 0] });
    if (i === k - 1) m.face('Gold', q, { dir: [1, 0, 0] });
  }
  if (near) {
    words(m, 'Night', 'PROTOTYPE', 0.062, 0.0125, -1);
    words(m, 'Night', 'CHAMPION', 0.043, 0.0082, -1);
  }
  return centred(m, -1);
}

export function enduranceMoon(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  stone(m, 'Night', 'Silver', 1, near);
  stem(m, 'Silver', 1, 0.2405, near);
  // The moon: a round hollowed by a wider one, whose middle lies to the left. A ridge runs along it, nearer to its inner edge.
  const d = 0.098;
  const hollow = Math.hypot(R, d);
  const n = near ? 72 : 14;
  const inner = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return -d * Math.sin(a) + Math.sqrt(hollow ** 2 - (d * Math.cos(a)) ** 2);
  };
  const rows = near ? [[0, 0], [0.13, 0.62], [0.36, 1], [0.7, 0.8], [0.93, 0.36], [1, 0]] : [[0, 0], [0.4, 1], [1, 0]];
  const at = (i: number, row: number, s: number): P => {
    const deg = 0.4 + (i / n) * 179.2;
    const [r0, r1] = [Math.min(inner(deg), R - 0.001), R + 0.004 * Math.min(1, Math.sin((deg * Math.PI) / 180) * 6)];
    return on(deg, r0 + (r1 - r0) * rows[row][0], s * rows[row][1] * Math.min(0.027, 0.004 + (r1 - r0) * 0.42));
  };
  for (const s of [1, -1])
    for (let i = 0; i < n; i++)
      for (let row = 1; row < rows.length; row++) {
        const quad = [at(i, row - 1, s), at(i + 1, row - 1, s), at(i + 1, row, s), at(i, row, s)];
        // Both triangles turn by turn, so that it looks cut like the sun.
        const o = (i + row) % 2;
        for (const t of o ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) m.face('Silver', t.map((j) => quad[j]), { dir: [0, 0, s] });
      }
  for (const i of [0, n]) m.face('Silver', [...rows.map((_, r) => at(i, r, 1)), ...rows.slice(1, -1).map((_, r) => at(i, rows.length - 2 - r, -1))], { dir: [-1, 0, 0] });
  // Craters, sunk flat into the front and back.
  if (near) for (const [deg, r, size] of [[62, 0.153, 0.0095], [84, 0.143, 0.013], [104, 0.163, 0.0072], [116, 0.146, 0.0088], [42, 0.166, 0.006]]) for (const s of [1, -1]) {
    const c = on(deg, r);
    const w = R - inner(deg);
    const z = Math.min(0.027, 0.004 + w * 0.42) * 0.93;
    const rim = (k: number, q: number, zz: number): P => [c[0] + Math.cos((k / 8) * Math.PI * 2) * q, c[1] + Math.sin((k / 8) * Math.PI * 2) * q, s * zz];
    for (let k = 0; k < 8; k++) {
      m.face('Silver', [rim(k, size * 1.25, z - 0.006), rim(k + 1, size * 1.25, z - 0.006), rim(k + 1, size, z + 0.003), rim(k, size, z + 0.003)], { from: [c[0], c[1], 0] });
      m.face('Pewter', [rim(k, size, z + 0.003), rim(k + 1, size, z + 0.003), rim(k + 1, size * 0.72, z + 0.0008), rim(k, size * 0.72, z + 0.0008)], { dir: [0, 0, s] });
    }
    m.face('Pewter', Array.from({ length: 8 }, (_, k) => rim(k, size * 0.72, z + 0.0008)), { dir: [0, 0, s] });
  }
  // The twelve hours of the night.
  for (let i = 0; i < 12; i++) {
    const deg = 7.5 + i * 15;
    spike(m, 'Silver', on(deg, R - 0.002), on(deg, i % 2 === 0 ? R + 0.026 : R + 0.013), [i % 2 === 0 ? 0.0085 : 0.0065, 0.0012], [0.0075, 0.0015]);
  }
  if (near) {
    words(m, 'Silver', 'GT', 0.062, 0.0125, 1);
    words(m, 'Silver', 'CHAMPION', 0.043, 0.0082, 1);
  }
  return centred(m, 1);
}
