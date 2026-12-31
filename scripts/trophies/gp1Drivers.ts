/** The GP1 drivers' championship: an abstract winged figure whose wings are the cup, silver outside and gold inside, with one golden ribbon for the champions' names. An original design, agreed with Luke. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lathe, lettering } from './shapes';

const DEG = Math.PI / 180;
/** Metres: the top of the stone, and of the highest feathers. */
const [STONE, TOP] = [0.128, 0.82];
/** One feather on each wing for every era of the class. */
const FEATHERS = 8;

/** A smooth line through [where, value] points. */
function line(points: Pt[], at: number) {
  if (at <= points[0][0]) return points[0][1];
  const i = points.findIndex(([x]) => x >= at);
  if (i < 0) return points[points.length - 1][1];
  const slope = (k: number) => {
    const [a, b] = [points[Math.max(0, k - 1)], points[Math.min(points.length - 1, k + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
  const [l, t] = [x1 - x0, (at - x0) / (x1 - x0)];
  return (2 * t ** 3 - 3 * t ** 2 + 1) * y0 + (t ** 3 - 2 * t ** 2 + t) * l * slope(i - 1) + (-2 * t ** 3 + 3 * t ** 2) * y1 + (t ** 3 - t ** 2) * l * slope(i);
}
const polar = (a: number, r: number, y: number): P => [Math.sin(a) * r, y, Math.cos(a) * r];

/** The figure: half widths across and in depth at each height. Its gown ends in folds that turn. */
const WIDE: Pt[] = [[STONE, 0.066], [0.14, 0.057], [0.165, 0.045], [0.2, 0.034], [0.25, 0.0255], [0.31, 0.023], [0.36, 0.026], [0.4, 0.0265], [0.445, 0.0195], [0.49, 0.024], [0.525, 0.031], [0.545, 0.03], [0.565, 0.0195], [0.585, 0.0118], [0.6, 0.0098]];
const DEEP: Pt[] = [[STONE, 0.062], [0.14, 0.054], [0.165, 0.042], [0.2, 0.031], [0.25, 0.023], [0.31, 0.0205], [0.36, 0.023], [0.4, 0.0225], [0.445, 0.0165], [0.49, 0.0195], [0.525, 0.0185], [0.545, 0.0165], [0.565, 0.0135], [0.585, 0.0105], [0.6, 0.0098]];
/** It leans back a little and looks up. */
const LEAN: Pt[] = [[STONE, 0], [0.3, 0.004], [0.4, 0.006], [0.5, 0.002], [0.6, -0.004]];

function figure(m: Mesh, near: boolean) {
  const sides = near ? 36 : 10;
  const heights = near ? [STONE, 0.134, 0.142, 0.153, 0.168, 0.186, 0.207, 0.23, 0.255, 0.282, 0.31, 0.338, 0.365, 0.39, 0.412, 0.432, 0.45, 0.47, 0.49, 0.508, 0.523, 0.535, 0.545, 0.555, 0.565, 0.575, 0.587, 0.6] : [STONE, 0.165, 0.25, 0.38, 0.445, 0.535, 0.565, 0.6];
  const rings = heights.map((y) =>
    Array.from({ length: sides }, (_, i): P => {
      const a = (i / sides) * Math.PI * 2;
      const fold = near ? 1 + 0.11 * Math.max(0, 1 - (y - STONE) / 0.24) * Math.cos(6 * a - y * 22) : 1;
      return [Math.sin(a) * line(WIDE, y) * fold, y, Math.cos(a) * line(DEEP, y) * fold + line(LEAN, y)];
    }),
  );
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < sides; i++) m.face('Silver', [rings[k - 1][i], rings[k - 1][(i + 1) % sides], rings[k][(i + 1) % sides], rings[k][i]], { from: [0, (heights[k - 1] + heights[k]) / 2, line(LEAN, heights[k])] });
  // The head is only a drop that points up, and there are no arms: the wings are its arms.
  const head: Pt[] = near ? [[0.0098, -0.01], [0.0104, -0.003], [0.0122, 0.005], [0.0134, 0.013], [0.0129, 0.022], [0.0106, 0.032], [0.0074, 0.042], [0.0036, 0.052], [0, 0.06]] : [[0.0098, -0.01], [0.0134, 0.014], [0, 0.06]];
  lathe(m, 'Silver', head, near ? 16 : 6, 0, [0, 0.61, -0.004]);
}

/** The cup that the two wings make together, from the hips to the rim. */
const CUP: Pt[] = [[0.3, 0.018], [0.34, 0.034], [0.385, 0.055], [0.44, 0.078], [0.51, 0.099], [0.59, 0.114], [0.67, 0.128], [0.745, 0.149], [TOP, 0.186]];
/** How high each feather reaches, from the front to the back. */
const TIP: Pt[] = [[0, 0.625], [1, 0.7], [2, 0.76], [3, 0.803], [4, TOP], [5, 0.805], [6, 0.77], [7, 0.725]];
const [FRONT, BACK]: [Pt[], Pt[]] = [[[0, 62], [0.3, 30], [0.6, 18], [1, 27]], [[0, 140], [0.3, 160], [0.6, 171], [1, 174]]];

function wing(m: Mesh, side: number, near: boolean) {
  const [across, along] = near ? [4, 20] : [2, 4];
  const point = (k: number, w: number, t: number, inner: boolean): P => {
    // A feather gets narrower and ends in a point that leans back.
    const drop = Math.abs(w - 0.5) / 0.5;
    const y = 0.3 + (TIP[k][1] - 0.062 * drop ** 1.25 * t ** 4 - 0.3) * t;
    const u = (k + w) / FEATHERS;
    const [a0, a1] = [line(FRONT, t), line(BACK, t)];
    const a = (a0 + (a1 - a0) * u + 16 * t ** 3 * (1 - u) * u * 4 * 0.5) * DEG;
    // Each one lies over the next, like tiles.
    const ridge = Math.min(1, t * 3) * (0.007 * Math.sin(Math.PI * w) + 0.004 * (1 - w));
    return polar(side * a, line(CUP, y) + ridge - (inner ? 0.0046 : 0), y);
  };
  for (let k = 0; k < FEATHERS; k++)
    for (const inner of [false, true])
      for (let i = 0; i < across; i++)
        for (let j = 0; j < along; j++) {
          const [w0, w1, t0, t1] = [i / across, (i + 1) / across, j / along, (j + 1) / along];
          const quad = [point(k, w0, t0, inner), point(k, w1, t0, inner), point(k, w1, t1, inner), point(k, w0, t1, inner)];
          const [x, , z] = quad[0];
          const s = inner ? -1 : 1;
          m.face(inner ? 'Gold' : 'Silver', quad, { dir: [x * s, inner ? 0.02 : -0.02, z * s] });
        }
  // Its edges: the tips, the step from each feather to the next, and the wing's front and back.
  const strip = (mat: Mat, a: P[], b: P[], from: (i: number) => P) => {
    for (let i = 1; i < a.length; i++) m.face(mat, [a[i - 1], a[i], b[i], b[i - 1]], { from: from(i) });
  };
  for (let k = 0; k < FEATHERS; k++) {
    const ws = Array.from({ length: across + 1 }, (_, i) => i / across);
    const ts = Array.from({ length: along + 1 }, (_, i) => i / along);
    strip('Gold', ws.map((w) => point(k, w, 1, false)), ws.map((w) => point(k, w, 1, true)), (i) => point(k, ws[i], 0.9, false));
    for (const w of [0, 1]) strip('Silver', ts.map((t) => point(k, w, t, false)), ts.map((t) => point(k, w, t, true)), (i) => point(k, 0.5, ts[i], false));
  }
}

/** The ribbon: round the figure by an angle, how high, and how far out. It starts on the stone and ends between the wings. */
const RISE: Pt[] = [[-75, 0.148], [-30, 0.162], [30, 0.186], [90, 0.214], [150, 0.246], [210, 0.286], [260, 0.33], [310, 0.388], [350, 0.44], [400, 0.515]];
const OUT: Pt[] = [[-75, 0.084], [-30, 0.077], [30, 0.067], [90, 0.059], [150, 0.054], [210, 0.054], [260, 0.063], [310, 0.082], [350, 0.088], [400, 0.082]];
const [FROM, TO] = [-75, 400];
const RIBBON = 0.034;

function ribbon(m: Mesh, near: boolean) {
  const at = (s: number, across: number, out: number): P => {
    const a = FROM + (TO - FROM) * s;
    const [r, y] = [line(OUT, a), line(RISE, a)];
    const climb = (line(RISE, a + 1) - line(RISE, a - 1)) / (2 * DEG * r);
    const l = Math.hypot(1, climb);
    // Across the ribbon is square to the way it runs; it flares a little at the top, like the cup.
    const half = across * RIBBON * Math.min(1, ((1 - s) * 5.5) ** 0.75);
    return polar(a * DEG - (half * climb) / l / r, r + out + half * 0.12, y + half / l);
  };
  const n = near ? 64 : 24;
  const thick = 0.0022;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    const w = (FROM + (TO - FROM) * (a + b) * 0.5) * DEG;
    const dir: P = [Math.sin(w), 0, Math.cos(w)];
    m.face('Gold', [at(a, -0.5, 0), at(b, -0.5, 0), at(b, 0.5, 0), at(a, 0.5, 0)], { dir });
    m.face('Gold', [at(a, -0.5, -thick), at(b, -0.5, -thick), at(b, 0.5, -thick), at(a, 0.5, -thick)], { dir: [-dir[0], 0, -dir[2]] });
    for (const e of [-0.5, 0.5]) m.face('Gold', [at(a, e, 0), at(b, e, 0), at(b, e, -thick), at(a, e, -thick)], { dir: [0, e, 0] });
  }
  for (const [s, k] of [[0, 1], [1, -1]]) m.face('Gold', [at(s, -0.5, 0), at(s, 0.5, 0), at(s, 0.5, -thick), at(s, -0.5, -thick)], { from: at(s + k * 0.02, 0, 0) });
  if (!near) return;
  const patch = (mat: Mat, a: number, b: number, low: number, high: number) => {
    const w = (FROM + (TO - FROM) * (a + b) * 0.5) * DEG;
    m.face(mat, [at(a, low, 0.0005), at(b, low, 0.0005), at(b, high, 0.0005), at(a, high, 0.0005)], { dir: [Math.sin(w), 0, Math.cos(w)] });
  };
  // A chequered start. The rest stays plain, for the champions' names.
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) patch((i + k) % 2 ? 'Black' : 'White', 0.012 + i * 0.0095, 0.012 + (i + 1) * 0.0095, -0.46 + k * (0.92 / 6), -0.46 + (k + 1) * (0.92 / 6));
}

function stone(m: Mesh, near: boolean) {
  // Eight sides, one of them to the front: widths are measured to the corners.
  const c = 1 / Math.cos(Math.PI / 8);
  const turned = (mat: Mat, profile: Pt[]) => lathe(m, mat, profile.map(([r, y]): Pt => [r * c, y]), 8, 0.5);
  turned('Ebony', near ? [[0, 0], [0.118, 0], [0.12, 0.002], [0.12, 0.021], [0.118, 0.023], [0.108, 0.023]] : [[0, 0], [0.12, 0], [0.12, 0.023], [0.108, 0.023]]);
  turned('Gold', [[0.108, 0.023], [0.109, 0.0245], [0.109, 0.0275], [0.108, 0.029]]);
  turned('Ebony', near ? [[0.107, 0.029], [0.098, 0.118], [0.095, 0.121]] : [[0.107, 0.029], [0.097, 0.121]]);
  turned('Gold', [[0.095, 0.121], [0.0955, 0.1225], [0.0955, 0.1265], [0.094, STONE]]);
  turned('Ebony', [[0.094, STONE], [0, STONE]]);
  // The sign of the class on the front.
  const on = (x: number, y: number, out: number): P => [x, y, 0.107 - ((y - 0.029) / 0.089) * 0.009 + out];
  const plate = (mat: Mat, w: number, low: number, high: number, out: number) => m.face(mat, [on(-w, low, out), on(w, low, out), on(w, high, out), on(-w, high, out)], { dir: [0, 0.1, 1] });
  plate('Gold', 0.037, 0.04, 0.108, 0.0006);
  if (!near) return;
  const words = (text: string, y: number, h: number, wide: number) => lettering(m, 'Black', text, h, wide, (u, v) => on(u, y + v, 0.0012), [0, 0.1, 1]);
  words('GP1', 0.085, 0.026, 1.05);
  words('DRIVERS', 0.06, 0.0082, 1.1);
  words('CHAMPION', 0.048, 0.0082, 0.95);
}

export function gp1Drivers(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  stone(m, near);
  figure(m, near);
  for (const side of [-1, 1]) wing(m, side, near);
  ribbon(m, near);
  return [{ name: 'Trophy', mesh: m }];
}
