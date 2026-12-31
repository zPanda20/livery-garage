/** The R500 championship: The Horn. Eight exhaust pipes spread from the floor, turn round each other and end in one huge golden horn. The champion blows it: the mouthpiece is at the back. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, unit, cross } from '../car/mesh';
import { curve, lathe, lettering, pipe, way } from './shapes';

const FLOOR = 0.05;
/** Where the eight become one. */
const KNOT = 0.5;

/** A ring of points round a way, square to it. The horn bends in one plane only, so this is easy to keep steady. */
function bell(m: Mesh, path: P[], radius: (t: number) => number, sides: number, near: boolean) {
  const n = path.length - 1;
  const ring = (i: number, less: number): P[] => {
    const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(n, i + 1)]];
    const along = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const up = cross(along, [1, 0, 0]);
    const r = radius(i / n) - less;
    return Array.from({ length: sides }, (_, k) => {
      const w = (k / sides) * Math.PI * 2;
      return [path[i][0] + Math.cos(w) * r, path[i][1] + up[1] * Math.sin(w) * r, path[i][2] + up[2] * Math.sin(w) * r];
    });
  };
  const from = near ? Math.floor(n * 0.45) : 1;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides;
      const [a, b] = [ring(i, 0), ring(i + 1, 0)];
      const c: P = [(path[i][0] + path[i + 1][0]) / 2, (path[i][1] + path[i + 1][1]) / 2, (path[i][2] + path[i + 1][2]) / 2];
      const quad = [a[k], a[j], b[j], b[k]];
      const out: P = [quad[0][0] + quad[2][0] - 2 * c[0], quad[0][1] + quad[2][1] - 2 * c[1], quad[0][2] + quad[2][2] - 2 * c[2]];
      m.face('Gold', quad, { dir: out });
      if (i < from) continue;
      const [e, f] = [ring(i, 0.003), ring(i + 1, 0.003)];
      m.face('Gold', [e[k], e[j], f[j], f[k]], { dir: [-out[0], -out[1], -out[2]] });
    }
  // Black in the depth of the horn.
  m.face('Dark', ring(from, 0.003), { dir: unit([0, path[from + 1][1] - path[from][1], path[from + 1][2] - path[from][2]]) });
  return ring;
}

export function r500(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  // A round of red lacquer with a steel edge.
  const n = near ? 48 : 16;
  lathe(m, 'Steel', [[0, 0], [0.196, 0], [0.198, 0.002], [0.198, 0.011], [0.194, 0.014]], n);
  lathe(m, 'Mahogany', [[0.194, 0.014], [0.189, 0.042], [0.184, FLOOR - 0.002], [0.178, FLOOR], [0, FLOOR]], n);
  // The eight pipes: each stands on a flange, leans over, runs round the middle and slips into the knot.
  const steps = near ? 34 : 9;
  const colours: [number, Mat][] = [[0.09, 'HotBlue'], [0.17, 'Violet'], [0.27, 'Straw'], [2, 'Silver']];
  for (let k = 0; k < 8; k++) {
    const at = (t: number): P => {
      const a = ((k * 45 + 22.5 + curve([[0, 0], [0.15, 6], [0.4, 62], [0.7, 165], [1, 255]], t)) * Math.PI) / 180;
      const r = curve([[0, 0.142], [0.12, 0.14], [0.3, 0.106], [0.5, 0.066], [0.72, 0.044], [0.9, 0.0405], [1, 0.036]], t);
      return [Math.sin(a) * r, FLOOR + 0.004 + curve([[0, 0], [0.12, 0.058], [0.3, 0.134], [0.55, 0.246], [1, KNOT - FLOOR]], t), Math.cos(a) * r];
    };
    const path = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
    pipe(m, (t) => colours.find(([to]) => t < to)![1], path, (t) => curve([[0, 0.0185], [0.45, 0.0172], [0.75, 0.0155], [1, 0.0135]], t), near ? 7 : 4);
    const [x, , z] = path[0];
    lathe(m, 'Steel', [[0.029, FLOOR], [0.029, FLOOR + 0.006], [0.0185, FLOOR + 0.0065]], near ? 12 : 5, 0, [x, 0, z]);
    if (near) for (const d of [-1, 1]) {
      const a = Math.atan2(x, z) + (d * 0.0235) / 0.142;
      lathe(m, 'Gold', [[0.0042, FLOOR + 0.006], [0.0042, FLOOR + 0.0105], [0, FLOOR + 0.0105]], 6, 0, [Math.sin(a) * 0.142, 0, Math.cos(a) * 0.142]);
    }
  }
  // The knot that joins them, and the horn: it rises, leans back, and opens to the front.
  lathe(m, 'Steel', near ? [[0.03, KNOT - 0.034], [0.0555, KNOT - 0.034], [0.0575, KNOT - 0.031], [0.0575, KNOT - 0.01], [0.055, KNOT - 0.006], [0.05, KNOT + 0.004], [0.04, KNOT + 0.03], [0.031, KNOT + 0.052]] : [[0.03, KNOT - 0.034], [0.0575, KNOT - 0.032], [0.0575, KNOT - 0.008], [0.031, KNOT + 0.052]], near ? 24 : 8);
  const horn = way([[0, KNOT + 0.045, 0], [0, 0.6, -0.008], [0, 0.69, -0.034], [0, 0.78, -0.046], [0, 0.865, -0.022], [0, 0.93, 0.034], [0, 0.975, 0.106], [0, 1.002, 0.168]], near ? 32 : 10);
  const wide = (t: number) => curve([[0, 0.031], [0.25, 0.034], [0.5, 0.046], [0.68, 0.066], [0.82, 0.098], [0.92, 0.137], [1, 0.186]], t);
  const ring = bell(m, horn, wide, near ? 36 : 12, near);
  // A rolled rim, and rings where a horn has its joints.
  const rim = (i: number, r: number, mat: Mat) => {
    const o = ring(i, 0);
    pipe(m, mat, [...o, o[0], o[1]], r, near ? 6 : 3);
  };
  rim(horn.length - 1, 0.0055, 'Gold');
  if (near) {
    rim(4, 0.0045, 'Silver');
    rim(12, 0.0045, 'Silver');
    // The mouthpiece: a thin pipe leaves the knot at the back and ends at the height of a mouth.
    const blow = way([[0, KNOT - 0.02, -0.05], [0, KNOT - 0.022, -0.085], [0, KNOT + 0.004, -0.122], [0, KNOT + 0.05, -0.135], [0, KNOT + 0.09, -0.142]], 14);
    pipe(m, 'Gold', blow, (t) => (t < 0.8 ? 0.0065 : 0.0065 + (t - 0.8) * 0.045), 10);
    const end = blow[14];
    lathe(m, 'Gold', [[0.0155, 0], [0.0175, 0.002], [0.017, 0.005], [0.0125, 0.004], [0.005, -0.004], [0, -0.005]], 12, 0, end);
    const words = (text: string, y: number, h: number, w: number) => lettering(m, 'Silver', text, h, w, (u, v) => {
      const r = 0.1935 - (y + v - 0.014) * 0.178;
      return [Math.sin(u / 0.19) * r, y + v, Math.cos(u / 0.19) * r];
    }, (u) => [Math.sin(u / 0.19), 0.1, Math.cos(u / 0.19)]);
    words('R500 CHAMPION', 0.0295, 0.0165, 1.3);
  }
  return [{ name: 'Trophy', mesh: m }];
}
