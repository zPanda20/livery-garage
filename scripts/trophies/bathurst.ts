/** Bathurst 12 Hour: the Australian Tourist Trophy, a silver bowl of the 1950s with a border of vines and two branches for handles, on a block of mahogany. After Luke's pictures. */
import * as THREE from 'three';
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { BLACKLETTER } from './blackletter';
import { box, lathe, limb } from './shapes';

/** Measured in the picture of the whole cup: its dots, up from the ground. The rim is 250 of them across. */
const M = 0.45 / 312;
const BLOCK = 86;
const RIM = 302;

/** The bowl's outside, from its foot up. */
const BOWL: Pt[] = [[26, 187], [46, 190], [58, 194.5], [70, 201], [79, 207.5], [87, 215], [93.5, 223], [99, 232], [104.5, 243], [109, 254], [113, 266], [116.5, 278], [119, 290], [120, 298]];
const radius = (y: number) => {
  const i = Math.max(1, BOWL.findIndex((p) => p[1] >= y));
  const [[r0, y0], [r1, y1]] = [BOWL[i - 1], BOWL[i]];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
};
/** Round the cup by an angle, `out` from its axis. */
const on = (a: number, r: number, y: number): P => [Math.sin(a) * r * M, y * M, Math.cos(a) * r * M];
const outward = (a: number): P => [Math.sin(a), 0, Math.cos(a)];

function cup(m: Mesh, near: boolean) {
  const turned = (profile: Pt[], sides: number, mat: Mat = 'Silver') => lathe(m, mat, profile.map(([r, y]): Pt => [r * M, y * M]), sides);
  const [many, few] = near ? [48, 30] : [18, 12];
  turned(near ? [[53.5, BLOCK], [54, 88], [53, 90.5], [50, 95.5], [45, 102], [39, 109], [32.5, 116], [27, 123], [23.5, 130], [21.8, 138], [21.4, 145], [22.5, 148.5], [25.5, 151], [28.5, 154.5]] : [[54, BLOCK], [53, 90.5], [39, 109], [23.5, 130], [22, 146], [28.5, 154.5]], few);
  // The knot, with its fine rings.
  turned(near ? [[28.5, 154.5], [29.6, 155], [29.6, 156.6], [28.8, 157], [29.9, 157.4], [29.9, 159], [29.1, 159.4], [30.3, 159.8], [30.5, 163], [29.8, 166.5], [27.5, 170], [24.5, 173], [22.3, 176.5], [21.3, 180], [21.3, 183], [22.5, 184], [26.5, 184.5], [27, 187]] : [[28.5, 154.5], [30.5, 161], [22, 177], [26.5, 187]], few);
  turned(near ? BOWL : BOWL.filter((_, i) => [0, 2, 5, 8, 13].includes(i)), many);
  const inside = BOWL.slice(1).reverse().map(([r, y]): Pt => [r - 2.5, y + (y < 230 ? 2.5 : 0)]);
  turned([...(near ? inside.filter((_, i) => i % 2 === 0) : inside.filter((_, i) => i % 4 === 0)), [0, 191]], many);
}

/** A little uneven, but the same every time. */
const rough = (i: number, k = 0) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const BUNCHES = 6;
/** The first bunch hangs a little to the left of the middle, over the lettering. */
const bunch = (k: number) => (-5 + (k * 360) / BUNCHES) * (Math.PI / 180);

function vines(m: Mesh, near: boolean) {
  const n = near ? 120 : 24;
  // How high the border stands: it swells over each bunch and over the leaves between them.
  const swell = (a: number) => (near ? 1.7 * Math.cos(a * BUNCHES - bunch(0) * BUNCHES) + 1.5 * Math.cos(a * BUNCHES * 3 + 0.8) + 0.8 * Math.cos(a * BUNCHES * 5 + 2) : 0);
  const foot = (a: number) => RIM - 15 + (near ? 1.6 * Math.cos(a * BUNCHES * 2 + 1) + 1.1 * Math.cos(a * BUNCHES * 5) : 0);
  const rows = near ? [0, 0.3, 0.55, 0.8, 1] : [0, 0.6, 1];
  const at = (i: number, row: number): P => {
    const a = ((i % n) / n) * Math.PI * 2;
    const t = rows[row];
    const y = foot(a) + (RIM + swell(a) - foot(a)) * t;
    const lump = near && row > 0 && row < rows.length - 1 ? rough(i % n, row) * 2.2 : 0;
    return on(a, radius(Math.min(298, y)) + 0.4 + Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.05)) * 2.6 + lump, y);
  };
  for (let i = 0; i < n; i++) {
    const dir = outward(((i + 0.5) / n) * Math.PI * 2);
    for (let row = 1; row < rows.length; row++) {
      const quad = [at(i, row - 1), at(i + 1, row - 1), at(i + 1, row), at(i, row)];
      m.tri(near && row === 1 ? 'Pewter' : 'Silver', quad[0], quad[1], quad[2], { dir });
      m.tri('Silver', quad[0], quad[2], quad[3], { dir });
    }
    // Over the top and down to the inside of the bowl.
    const inner = (k: number, y: number) => on(((k % n) / n) * Math.PI * 2, 116.5, y);
    const [a, b] = [at(i, rows.length - 1), at(i + 1, rows.length - 1)];
    m.face('Silver', [a, b, inner(i + 1, b[1] / M - 1), inner(i, a[1] / M - 1)], { dir: [0, 1, 0] });
    m.face('Silver', [inner(i, a[1] / M - 1), inner(i + 1, b[1] / M - 1), inner(i + 1, 297), inner(i, 297)], { dir: [-dir[0], 0, -dir[2]] });
  }
  /** A point on the bowl beside a place on it: right and up along its skin, and out from it. */
  const skin = (a: number, y: number, x: number, up: number, out: number): P => on(a + x / 119, radius(Math.min(298, y + up)) + out, y + up);
  if (!near) {
    for (let k = 0; k < BUNCHES; k++) {
      const a = bunch(k);
      const tip = skin(a, 266, 0, 0, 1);
      const [l, r, c] = [skin(a, 291, -12, 0, 1), skin(a, 291, 12, 0, 1), skin(a, 284, 0, 0, 7)];
      m.tri('Silver', l, c, tip, { dir: outward(a) });
      m.tri('Silver', c, r, tip, { dir: outward(a) });
      m.tri('Silver', l, r, c, { dir: [outward(a)[0], 1, outward(a)[2]] });
    }
    return;
  }
  /** A vine leaf: five points round a raised middle. */
  const leaf = (a: number, y: number, size: number, turn: number) => {
    const edge = Array.from({ length: 10 }, (_, i) => {
      const w = turn + (i / 10) * Math.PI * 2;
      const r = size * (i % 2 ? 0.58 : i === 0 ? 1.15 : 0.95);
      return skin(a, y, Math.sin(w) * r, Math.cos(w) * r, i % 2 ? 4.4 : 2.4);
    });
    const middle = skin(a, y, 0, 0, 6.6);
    edge.forEach((p, i) => {
      const q = edge[(i + 1) % 10];
      m.tri(i % 2 ? 'Silver' : 'Pewter', p, q, middle, { dir: outward(a) });
    });
  };
  for (let k = 0; k < BUNCHES; k++) {
    const a = bunch(k);
    // Grapes in rows that get shorter, down to one, each a little out of line.
    [[4, 288], [4, 282.4], [3, 276.8], [2, 271.4], [1, 266.4]].forEach(([count, y], row) => {
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * 6.3 + (row === 1 ? 2.2 : row === 2 ? -1.2 : 0) + rough(i, row + k * 7) * 1.4 - 0.7;
        const c = skin(a, y + rough(i, row * 3 + k) * 1.6 - 0.8, x, 0, 1.8 + (row < 3 && i > 0 && i < count - 1 ? 1.8 : 0));
        const ball = new THREE.IcosahedronGeometry((3.5 + rough(i, row) * 0.5) * M, 1).getAttribute('position');
        for (let t = 0; t < ball.count; t += 3) {
          const p = [0, 1, 2].map((q): P => [c[0] + ball.getX(t + q), c[1] + ball.getY(t + q), c[2] + ball.getZ(t + q)]);
          // Those that look at the bowl can't be seen.
          const [x0, z0] = [0, 2].map((d) => (p[0][d] + p[1][d] + p[2][d]) / 3 - c[d]);
          if (x0 * Math.sin(a) + z0 * Math.cos(a) > 0) m.tri('Silver', p[0], p[1], p[2], { from: c });
        }
      }
    });
    const third = (Math.PI * 2) / BUNCHES;
    leaf(a - third * 0.13, 294, 10, 2.3);
    leaf(a + third * 0.14, 293.5, 10, 4);
    leaf(a + third * 0.35, 287.5, 11.5, 3 + rough(k) * 0.4);
    leaf(a + third * 0.52, 294.5, 9, 0.6);
    leaf(a + third * 0.69, 290.5, 9.5, 3.6);
  }
}

/** The branch of a handle from the rim out and back to the bowl: out from the axis, up, and how thick it is. */
const BRANCH: [number, number, number][] = [[118, 293, 4.6], [126, 299, 4.2], [135, 303.5, 4.6], [146, 305, 5.2], [156, 303.5, 5.4], [163, 298, 5.6], [167, 290, 5.6], [167.5, 281, 5.4], [163.5, 271.5, 5], [156, 262.5, 4.8], [146, 254.5, 4.6], [135, 248, 4.2], [124, 242, 4], [113, 235.5, 4.2], [105, 231, 4], [97, 227.5, 4.2]];
function handles(m: Mesh, near: boolean) {
  const branch = near ? BRANCH : BRANCH.filter((_, i) => i % 2 === 0);
  for (const s of [-1, 1]) {
    const at = (x: number, y: number, z = 0): P => [x * s * M, y * M, z * M];
    limb(m, 'Silver', branch.map(([x, y, r], i) => [at(x, y), (near ? r * (0.93 + (i % 2) * 0.13) : r) * M] as [P, number]), near ? 8 : 4);
    if (!near) continue;
    // Thorns where twigs were cut, and the curl at its foot that stands off the bowl.
    for (const [x, y, tx, ty, r] of [[151, 306, 155.5, 315, 3.4], [165.5, 294, 175, 303, 3.6], [150, 299, 147.5, 294, 2.2], [139, 247, 141.5, 242, 2.4], [167, 280, 171.5, 277, 2.2], [128, 247.5, 126, 253, 2]]) limb(m, 'Silver', [[at(x, y), r * M], [at((x + tx) / 2, (y + ty) / 2), r * 0.62 * M], [at(tx, ty), 0.3 * M]], 6);
    limb(m, 'Silver', [[at(113, 236), 3.6 * M], [at(111.5, 229), 3.2 * M], [at(113, 222.5), 2.6 * M], [at(117, 218), 1.9 * M], [at(119, 219.5), 0.8 * M]], 7);
    // The bark: thin ridges on either side.
    for (const z of [-1, 1]) for (const [i, k] of [[2, 4], [5, 7], [8, 11]]) limb(m, 'Pewter', BRANCH.slice(i, k + 1).map(([x, y, r], j, all) => [at(x, y + (j % 2 ? 0.8 : -0.8), z * r * 0.92), (j === 0 || j === all.length - 1 ? 0.2 : 0.95) * M] as [P, number]), 4);
  }
}

function lettering(m: Mesh) {
  /** Words set on the bowl, their middle `x` to the right of the front's, standing on `y`. */
  const set = (words: string, x: number, y: number, size: number, apart = 0) => {
    const s = size / 100;
    const reach = (c: string) => (c === ' ' ? 26 : BLACKLETTER[c][0] + apart) * s;
    let pen = x - [...words].reduce((sum, c) => sum + reach(c), 0) / 2;
    for (const c of words) {
      for (const [outline, ...holes] of c === ' ' ? [] : BLACKLETTER[c][1]) {
        const points = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => new THREE.Vector2(flat[i * 2], flat[i * 2 + 1]));
        const [shape, cuts] = [points(outline), holes.map(points)];
        const all = [shape, ...cuts].flat().map((p): P => {
          const [u, v] = [pen + p.x * s, y + p.y * s];
          return on(u / radius(v), radius(v) + 0.45, v);
        });
        for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(shape, cuts)) m.tri('Gold', all[a], all[b], all[d], { dir: [0, 0, 1] });
      }
      pen += reach(c);
    }
  };
  // The letters of the club stand in a bow over the other two lines.
  for (const [c, x, y] of [['C', -52, 249], ['A', -28, 256.5], ['M', 9, 256.5], ['S', 38, 249]] as const) set(c, x - 4, y, 20);
  for (const [x, y] of [[-46, 258], [22, 258]]) m.face('Gold', [[-1.4, 0], [0, -1.4], [1.4, 0], [0, 1.4]].map(([u, v]) => on((x + u) / radius(y), radius(y + v) + 0.45, y + v)), { dir: [0, 0, 1] });
  set('Australian', -9, 235, 21.5);
  set('Tourist Trophy', -9, 217.5, 21.5, 1);
}

function block(m: Mesh, near: boolean) {
  const wood: Mat = 'Mahogany';
  const dots = (w: number, y0: number, y1: number, bevel: number) => box(m, wood, [w * M, w * M], y0 * M, y1 * M, 0, 0, near ? bevel * M : 0);
  dots(141, 0, 12, 1.5);
  dots(126, 12, BLOCK, 1.2);
  // The black plate with the winners fills the front, but for a strip of wood above it.
  const front = 63;
  const at = (x: number, y: number, z: number): P => [x * M, y * M, (front + z) * M];
  const plate = (x: number, y0: number, y1: number, z: number) => [at(-x, y0, z), at(x, y0, z), at(x, y1, z), at(-x, y1, z)];
  if (!near) return m.face('Lacquer', plate(61.5, 13.5, 79, 0.6), { dir: [0, 0, 1] });
  m.hexa('Lacquer', [...plate(61.5, 13.5, 79, -0.5), ...plate(61.2, 13.8, 78.7, 1)]);
  const dash = (x: number, y: number, w: number) => m.face('Pewter', [at(x, y - 0.55, 1.15), at(x + w, y - 0.55, 1.15), at(x + w, y + 0.55, 1.15), at(x, y + 0.55, 1.15)], { dir: [0, 0, 1] });
  // Year, race, drivers and car, as dashes. Half of the plate is still free.
  for (let row = 0; row < 8; row++) {
    const y = 74 - row * 4.6 - (row ? 2.4 : 0);
    dash(-58, y, 5.5);
    dash(-48, y, 9 + rough(row, 1) * 4);
    dash(-33, y, 10 + rough(row, 2) * 5);
    dash(-12, y, 2.2);
    dash(-8.5, y, 9 + rough(row, 3) * 7);
    dash(23, y, 13 + rough(row, 4) * 6);
    dash(44, y, 7 + rough(row, 5) * 7);
  }
}

export function bathurst(detail: Detail): Node[] {
  const near = detail === 'near';
  const m = new Mesh();
  block(m, near);
  cup(m, near);
  vines(m, near);
  handles(m, near);
  if (near) lettering(m);
  return [{ name: 'Trophy', mesh: m }];
}
