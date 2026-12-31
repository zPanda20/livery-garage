/** The Class 1 championship: three blades, one for each region, rise from three corners, turn round each other and close into one cup, dark outside and gold inside. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { curve, lathe, leaf, lettering } from './shapes';

const [STONE, TOP] = [0.062, 0.78];
/** How far out a blade runs at each height, how much of the round it covers (degrees), and how far it has turned. */
const OUT: Pt[] = [[0, 0.094], [0.08, 0.077], [0.2, 0.05], [0.33, 0.031], [0.44, 0.03], [0.55, 0.05], [0.68, 0.083], [0.82, 0.107], [1, 0.13]];
const COVER: Pt[] = [[0, 34], [0.1, 38], [0.25, 62], [0.4, 100], [0.55, 113], [0.75, 114], [1, 114]];
const TURN: Pt[] = [[0, 0], [0.2, 22], [0.4, 82], [0.6, 142], [0.8, 178], [1, 200]];

export function class1(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  // Three corners cut flat, like the end of an axle.
  const corners = (r: number): Pt[] => Array.from({ length: 3 }, (_, i) => [-13, 13].map((d): Pt => {
    const a = ((i * 120 + 60 + d) * Math.PI) / 180;
    return [Math.sin(a) * r, Math.cos(a) * r];
  })).flat();
  const slab = (mat: Mat, r0: number, r1: number, y0: number, y1: number) => {
    const [a, b] = [corners(r0), corners(r1)];
    for (let i = 0; i < 6; i++) m.face(mat, [[a[i][0], y0, a[i][1]], [a[(i + 1) % 6][0], y0, a[(i + 1) % 6][1]], [b[(i + 1) % 6][0], y1, b[(i + 1) % 6][1]], [b[i][0], y1, b[i][1]]], { from: [0, (y0 + y1) / 2, 0] });
    for (const [o, y, d] of [[a, y0, -1], [b, y1, 1]] as const) m.face(mat, o.map(([x, z]): P => [x, y, z]), { dir: [0, d, 0] });
  };
  slab('Carbon', 0.168, 0.17, 0, 0.003);
  slab('Carbon', 0.17, 0.162, 0.003, 0.045);
  slab('Gold', 0.158, 0.158, 0.045, 0.049);
  slab('Gunmetal', 0.155, 0.145, 0.049, STONE);

  for (let k = 0; k < 3; k++) {
    const at = (t: number, w: number): P => {
      // Each blade ends in a slanted edge, like a knife.
      const y = STONE - 0.003 + (TOP - STONE + 0.003) * t * (1 - 0.2 * (1 - w) ** 1.6 * t ** 3);
      const a = ((60 + k * 120 + curve(TURN, t) + (w - 0.5) * curve(COVER, t)) * Math.PI) / 180;
      const bow = Math.cos((w - 0.5) * 2.2);
      const r = curve(OUT, t) + 0.012 * bow * (1 - t * 0.55) - 0.006 * (w - 0.5) * t;
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    };
    leaf(m, ['Gold', 'Gunmetal', 'Gold'], at, near ? [44, 6] : [10, 2], 0.0042);
    if (near) {
      // Two thin golden lines follow the leading edge.
      for (const [w0, w1] of [[0.9, 0.93], [0.955, 0.97]]) {
        const steps = 44;
        for (let i = 6; i < steps; i++) {
          const c = [at(i / steps, w0), at((i + 1) / steps, w0), at((i + 1) / steps, w1), at(i / steps, w1)];
          const out = c.map(([x, y, z]): P => {
            const r = Math.hypot(x, z);
            return [x * (1 + 0.0031 / r), y, z * (1 + 0.0031 / r)];
          });
          m.face('Gold', out, { dir: [c[0][0], 0, c[0][2]] });
        }
      }
    }
  }
  // Where they meet, a golden core shows between them and closes the cup.
  lathe(m, 'Gold', near ? [[0, 0.3], [0.012, 0.31], [0.021, 0.345], [0.0225, 0.385], [0.031, 0.43], [0.045, 0.462], [0.02, 0.45], [0, 0.445]] : [[0, 0.3], [0.021, 0.36], [0.045, 0.462], [0, 0.445]], near ? 24 : 6);
  if (near) {
    // The front of the base is the long side between two corners, which leans back.
    const front = (y: number) => {
      const r = 0.17 - ((y - 0.003) / 0.042) * 0.008;
      return Math.max(...corners(r).map(([, z]) => z));
    };
    const plate: Pt[] = [[-0.062, 0.009], [0.062, 0.009], [0.062, 0.04], [-0.062, 0.04]];
    m.face('Gunmetal', plate.map(([x, y]): P => [x, y, front(y) + 0.0006]), { dir: [0, 0, 1] });
    lettering(m, 'Gold', 'CLASS 1', 0.0145, 1.2, (u, v) => [u, 0.0285 + v, front(0.0285 + v) + 0.0012], [0, 0, 1]);
    lettering(m, 'Gold', 'CHAMPION', 0.0065, 1.1, (u, v) => [u, 0.0145 + v, front(0.0145 + v) + 0.0012], [0, 0, 1]);
  }
  return [{ name: 'Trophy', mesh: m }];
}
