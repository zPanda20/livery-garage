/** Spa 24 Hours: a hammered Art Deco cup of the 1920s on an eight-sided stand of striped ebony, after Luke's pictures. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lathe } from './shapes';

/** Measured in the picture taken on the start line: dots from the middle and up from the ground. */
const M = 1 / 2116;
const PLINTH = 90;
const TOP = PLINTH + 1156;
/** Across the flats. A corner is further out. */
const STAND = 314;
const CORNER = 1 / Math.cos(Math.PI / 8);
const DEG = Math.PI / 180;

/** The cup's outside, from its bottom up to the lip. */
const CUP: Pt[] = [[131, 107], [139, 130], [152, 190], [166, 270], [188, 345], [209, 430], [227, 520], [240, 600], [249, 675], [250, 705], [252, 745], [252, 780], [256, 812], [264, 836], [276, 858], [284, 870]];
/** Each of the three sunken panels reaches from the bottom up to this row, and this far to either side. */
const PANEL_ROW = 9;
const [OUTER, INNER] = [21, 16.5];

const dots = (a: number, r: number, y: number): P => [Math.sin(a) * r * M, y * M, Math.cos(a) * r * M];

function cup(m: Mesh, near: boolean) {
  const rows = near ? CUP.map((_, i) => i) : [0, 3, 6, PANEL_ROW, 11, 13, 15];
  // The hammer left it a little uneven, but not at its edges.
  const dent = (row: number, i: number) => (near && row > 0 && row < CUP.length - 2 ? 1 + Math.sin(row * 127.1 + i * 311.7) * 0.0018 : 1);
  const plain = near ? 12 : 4;
  const sunk = near ? 4 : 2;
  const across = plain + sunk;
  const angle = (i: number) => {
    const [third, k] = [Math.floor(i / across), i % across];
    const a = k <= sunk ? -OUTER + (k / sunk) * OUTER * 2 : OUTER + ((k - sunk) / plain) * (120 - OUTER * 2);
    return (60 + third * 120 + a) * DEG;
  };
  const on = (row: number, i: number): P => {
    const [r, y] = CUP[row];
    return dots(angle(i), r * dent(row, i % (across * 3)), TOP + y);
  };
  const face = (quad: P[], a: number) => m.face('Gold', quad, { dir: [Math.sin(a), 0, Math.cos(a)] });
  for (let k = 1; k < rows.length; k++)
    for (let i = 0; i < across * 3; i++) {
      if (rows[k] <= PANEL_ROW && i % across < sunk) continue;
      face([on(rows[k - 1], i), on(rows[k - 1], i + 1), on(rows[k], i + 1), on(rows[k], i)], (angle(i) + angle(i + 1)) / 2);
    }
  const inPanel = rows.filter((row) => row <= PANEL_ROW);
  for (let third = 0; third < 3; third++) {
    const middle = (60 + third * 120) * DEG;
    const first = third * across;
    // The panel itself is flat, with slanted edges that meet in its corners.
    const floor = (row: number, t: number): P => {
      const [r, y] = CUP[row];
      const lift = row === PANEL_ROW ? -20 : row === 0 ? 8 : 0;
      const [a, b] = [-1, 1].map((s) => dots(middle + s * INNER * DEG, (r + lift * 0.2) * 0.955, TOP + y + lift));
      return [a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t];
    };
    for (let k = 1; k < inPanel.length; k++) {
      const [lo, hi] = [inPanel[k - 1], inPanel[k]];
      face([floor(lo, 0), floor(lo, 1), floor(hi, 1), floor(hi, 0)], middle);
      face([on(lo, first), floor(lo, 0), floor(hi, 0), on(hi, first)], middle);
      face([on(lo, first + sunk), floor(lo, 1), floor(hi, 1), on(hi, first + sunk)], middle);
    }
    for (const row of [0, PANEL_ROW])
      for (let i = 0; i < sunk; i++) {
        const quad = [on(row, first + i), on(row, first + i + 1), floor(row, (i + 1) / sunk), floor(row, i / sunk)];
        m.face('Gold', quad, { dir: [Math.sin(middle) * 0.3, row ? -1 : 1, Math.cos(middle) * 0.3] });
      }
  }
  const sides = near ? 36 : 12;
  const turned = (profile: Pt[]) => lathe(m, 'Gold', profile.map(([r, y]): Pt => [r * M, (TOP + y) * M]), sides);
  // The rolled lip, the inside, and the foot that spreads over the stand.
  turned(near ? [[283, 869], [284, 875], [280, 879], [274, 876], [252, 838], [240, 780], [233, 700], [195, 520], [145, 270], [112, 135], [0, 128]] : [[284, 870], [278, 879], [240, 780], [145, 270], [0, 130]]);
  turned(near ? [[288, 0], [288, 9], [262, 28], [225, 52], [170, 78], [141, 92], [134, 97], [139, 102], [131, 108]] : [[288, 0], [288, 9], [225, 52], [139, 92], [131, 108]]);
  // Four short lines are engraved in the front. They can't be read in the pictures, so they are dashes.
  if (near) [[70, 25, 20, 30, 66], [48, 58, 22, 52], [30, 62, 60], [18, 26, 120, 56]].forEach((words, line) => {
    const y = 728 - line * 27;
    const r = CUP.reduce((best, p, i) => (i && CUP[i - 1][1] <= y && p[1] >= y ? CUP[i - 1][0] + ((p[0] - CUP[i - 1][0]) * (y - CUP[i - 1][1])) / (p[1] - CUP[i - 1][1]) : best), 250);
    let x = -(words.reduce((s, w) => s + w + 12, -12) / 2);
    for (const w of words) {
      const pieces = Math.ceil(w / 28);
      for (let i = 0; i < pieces; i++) {
        const at = (u: number, v: number) => dots((x + u * w) / r, r + 2.2, TOP + y + v);
        m.face('Bronze', [at(i / pieces, -4), at((i + 1) / pieces, -4), at((i + 1) / pieces, 4), at(i / pieces, 4)], { dir: [0, 0, 1] });
      }
      x += w + 12;
    }
  });
}

/** The grain of the ebony over half a turn of the pattern: how wide each stripe is, and its tone. */
const GRAIN: [number, Mat][] = [[7, 'Wood'], [3, 'DarkWood'], [4, 'LightWood'], [9, 'DarkWood'], [5, 'Wood'], [2, 'LightWood'], [8, 'DarkWood'], [4, 'Wood'], [3, 'DarkWood'], [3, 'LightWood'], [6, 'Wood'], [9, 'DarkWood'], [2, 'LightWood'], [7, 'Wood'], [10, 'DarkWood'], [3, 'LightWood'], [6, 'Wood'], [5, 'DarkWood']];

function stand(m: Mesh, near: boolean) {
  const eight = (profile: Pt[], mat: Mat) => lathe(m, mat, profile.map(([r, y]): Pt => [r * CORNER * M, y * M]), 8, 0.5);
  eight([[0, 0], [354, 0], [354, 44], [near ? 349 : 354, 49], [336, 49], [336, 85], [near ? 331 : 336, PLINTH], [0, PLINTH]], 'Ebony');
  eight([[STAND, TOP], [0, TOP]], 'DarkWood');
  const side = STAND * Math.tan(Math.PI / 8);
  const whole = GRAIN.reduce((s, [w]) => s + w, 0);
  for (let f = 0; f < 8; f++) {
    const a = (f * Math.PI) / 4;
    const [sin, cos] = [Math.sin(a), Math.cos(a)];
    /** Across and up on this side, and out of it. */
    const at = (x: number, y: number, out = 0): P => [(cos * x + sin * (STAND + out)) * M, y * M, (-sin * x + cos * (STAND + out)) * M];
    const quad = (mat: Mat, x0: number, x1: number, y0: number, y1: number, out: number) => m.face(mat, [at(x0, y0, out), at(x1, y0, out), at(x1, y1, out), at(x0, y1, out)], { dir: [sin, 0, cos] });
    if (near) {
      // The veneer is cut like an open book: the grain of one side is the mirror of the next. It wavers a little on its way up.
      const mirror = f % 2 ? -1 : 1;
      const levels = 6;
      const edge = (i: number, level: number) => {
        const x = -side + (GRAIN.slice(0, i).reduce((s, [w]) => s + w, 0) / whole) * side * 2;
        return i === 0 || i === GRAIN.length ? x : x + Math.sin(level * 1.7 + i * 0.35) * 1.8;
      };
      const height = (level: number) => PLINTH + ((TOP - PLINTH) * level) / levels;
      GRAIN.forEach(([, mat], i) => {
        for (let l = 0; l < levels; l++) m.face(mat, [at(mirror * edge(i, l), height(l)), at(mirror * edge(i + 1, l), height(l)), at(mirror * edge(i + 1, l + 1), height(l + 1)), at(mirror * edge(i, l + 1), height(l + 1))], { dir: [sin, 0, cos] });
      });
    } else for (const [x0, x1, mat] of [[-1, -0.45, 'DarkWood'], [-0.45, 0.45, 'Wood'], [0.45, 1, 'DarkWood']] as const) quad(mat, x0 * side, x1 * side, PLINTH, TOP, 0);
    // A plate for each winner. The front still has room for two more.
    for (let row = 0; row < (f ? 9 : 7); row++) {
      const top = TOP - 38 - row * 124;
      const [half, high] = [side * 0.59, 82];
      if (!near) {
        quad('Brass', -half, half, top - high, top, 2);
        continue;
      }
      const [low, up] = [[0, half + 1.5, 1.5], [3.5, half - 1.5, -1.5]].map(([out, x, more]) => [[-x, top - high - more], [x, top - high - more], [x, top + more], [-x, top + more]].map(([u, v]) => at(u, v, out)));
      m.face('Brass', up, { dir: [sin, 0, cos] });
      for (let i = 0; i < 4; i++) m.face('Brass', [low[i], low[(i + 1) % 4], up[(i + 1) % 4], up[i]], { from: at(0, top - high / 2, -4) });
      // Year, drivers and car, as dashes.
      const long = (n: number) => half * (0.5 + 0.28 * Math.abs(Math.sin(f * 5.3 + row * 2.1 + n * 1.9)));
      quad('Bronze', -13, 13, top - 20, top - 13, 4);
      for (const n of [1, 2]) quad('Bronze', -long(n), long(n), top - 20 - n * 20, top - 14 - n * 20, 4);
    }
  }
}

export function spa(detail: Detail): Node[] {
  const m = new Mesh();
  stand(m, detail === 'near');
  cup(m, detail === 'near');
  return [{ name: 'Trophy', mesh: m }];
}
