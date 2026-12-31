/** 24 Hours of Nürburgring: the glass that the overall winners get, with a golden ring round its rim, on a thick block of glass. After Luke's pictures. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { box, lathe, lettering } from './shapes';

/** Metres. */
const [WIDE, HIGH] = [0.122, 0.044];
const TOP = 0.46;
const RING = 0.034;
const [FOOT, RIM] = [0.0465, 0.0615];
/** The glass gets wider evenly on its way up. */
const radius = (y: number) => FOOT + ((RIM - FOOT) * (y - HIGH)) / (TOP - HIGH);

function glass(m: Mesh, near: boolean) {
  const sides = near ? 96 : 16;
  const wall = 0.0045;
  const floor = HIGH + 0.012;
  lathe(m, 'Crystal', near ? [[radius(TOP) - wall, TOP - 0.002], [radius(floor) - wall, floor + 0.004], [radius(floor) - wall - 0.006, floor], [0, floor]] : [[RIM - wall, TOP - 0.002], [FOOT - wall, floor], [0, floor]], sides);
  lathe(m, 'Crystal', [[FOOT, HIGH], [radius(TOP - RING), TOP - RING]], sides);
  // The ring lies round the rim and reaches a little way down inside.
  const [low, r] = [TOP - RING, radius(TOP) + 0.002];
  const cut = 0.0015;
  lathe(m, 'Gold', near ? [[radius(low), low], [r - 0.002, low], [r - 0.0005, low + cut], [r, TOP - cut], [r - cut, TOP], [RIM - wall - 0.001, TOP], [RIM - wall - 0.002, TOP - cut], [radius(low) - wall, low]] : [[radius(low), low], [r, TOP], [RIM - wall, TOP], [radius(low) - wall, low]], sides);
  // The block: clear, with bright edges where the light collects, and a round hollow ground into it from below.
  box(m, 'Crystal', [WIDE, WIDE], 0, HIGH, 0, 0, near ? 0.002 : 0);
  lathe(m, 'Crystal', near ? [[0.047, 0.0005], [0.044, 0.007], [0.036, 0.0105], [0, 0.0115]] : [[0.046, 0.0005], [0, 0.0115]], near ? 72 : 10);
  if (!near) return;
  lathe(m, 'White', [[0.0485, 0.0008], [0.0465, 0.0016]], 72);
  lathe(m, 'White', [[FOOT + 0.0012, HIGH + 0.0004], [FOOT, HIGH + 0.0012]], 96);
  const h = WIDE / 2;
  const thin = 0.0009;
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    // A thin light line on every edge.
    box(m, 'White', [thin, thin], 0.001, HIGH - 0.002, x * (h - thin / 2), z * (h - thin / 2));
    const along = x * z > 0;
    for (const y of [0, HIGH - 0.0028]) box(m, 'White', along ? [WIDE, thin] : [thin, WIDE], y, y + thin, along ? 0 : x * (h - thin / 2), along ? z * (h - thin / 2) : 0);
  }
}

/** What is printed on the front of the glass. It can be read through it from behind, the wrong way round. */
function print(m: Mesh, near: boolean) {
  const put = (x: number, y: number): P => {
    const r = radius(y) + 0.0004;
    return [Math.sin(x / r) * r, y, Math.cos(x / r) * r];
  };
  const both = (mat: Mat, draw: (into: Mesh) => void) => {
    const one = new Mesh();
    draw(one);
    for (const t of one.tris) for (const s of [-1, 1]) m.tri(mat, ...t.p, { dir: [0, 0, s] });
  };
  const words = (mat: Mat, text: string, x: number, y: number, h: number, wide: number) => both(mat, (into) => lettering(into, mat, text, h, wide, (u, v) => put(x + u, y + v), [0, 0, 1]));
  // The sign of the race, in the dots of Luke's picture of it: 330 to 655 across, 722 to 848 down.
  const S = 0.066 / 325;
  const sign = (shape: Pt[]) => {
    // Cut into narrow strips where it is wide, so that it bends with the glass.
    both('Green', (into) => into.face('Green', shape.map(([x, y]) => put((x - 495) * S, 0.352 + (785 - y) * S)), { dir: [0, 0, 1] }));
  };
  /** A slanted bar between two heights, from its left to its right edge along the top. */
  const LEAN = 0.47;
  const bar = (x0: number, x1: number, y0: number, y1: number) => {
    const n = Math.ceil((x1 - x0) / 45);
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => x0 + ((x1 - x0) * k) / n);
      sign([[a, y0], [b, y0], [b - (y1 - y0) * LEAN, y1], [a - (y1 - y0) * LEAN, y1]]);
    }
  };
  bar(397, 517, 722, 747);
  bar(451, 505, 747, 761);
  bar(379, 505, 761, 794);
  bar(364, 412, 794, 848);
  bar(404, 520, 824, 848);
  bar(530, 562, 722, 766);
  bar(509, 640, 766, 794);
  for (const y of [722, 737, 752]) bar(655 - (y - 722) * LEAN - 42, 655 - (y - 722) * LEAN, y, y + 11);
  for (const y of [798, 813, 828, 843]) bar(655 - (y - 722) * LEAN - 42, 655 - (y - 722) * LEAN, y, y + 11);
  if (!near) return words('Black', 'NURBURGRING', 0, 0.329, 0.0085, 1.02);
  words('Red', 'TOTAL', 0.009, 0.379, 0.0085, 1.15);
  // The ring in three colours beside the name.
  for (const [k, mat] of (['Red', 'Blue', 'Gold'] as const).entries())
    both(mat, (into) => {
      for (let i = 0; i < 4; i++) {
        const [a, b] = [i, i + 1].map((j) => ((k + j / 4) / 3) * Math.PI * 2);
        const at = (r: number, w: number) => put(-0.023 + Math.sin(w) * r, 0.3795 + Math.cos(w) * r);
        into.face(mat, [at(0.0062, a), at(0.0062, b), at(0.003, b), at(0.003, a)], { dir: [0, 0, 1] });
      }
    });
  words('Black', 'NURBURGRING', 0, 0.329, 0.0085, 1.02);
  // The two dots over its U.
  for (const x of [-0.0275, -0.0246]) both('Black', (into) => into.face('Black', [put(x - 0.0008, 0.3345), put(x + 0.0008, 0.3345), put(x + 0.0008, 0.3361), put(x - 0.0008, 0.3361)], { dir: [0, 0, 1] }));
  words('Black', '1', -0.001, 0.302, 0.017, 1);
  both('Black', (into) => into.face('Black', [put(0.0055, 0.2935), put(0.0085, 0.2935), put(0.0085, 0.2965), put(0.0055, 0.2965)], { dir: [0, 0, 1] }));
  words('Black', 'GESAMTSIEGER', 0, 0.281, 0.0068, 1.12);
}

export function nurburgring(detail: Detail): Node[] {
  const m = new Mesh();
  glass(m, detail === 'near');
  print(m, detail === 'near');
  return [{ name: 'Trophy', mesh: m }];
}
