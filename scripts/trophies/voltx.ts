/** The VoltX championship: a tall shard of dark metal, split from top to bottom by lightning that glows out of the crack. Copper is wound tight round its foot, as in an electric motor. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lathe, lettering, pipe } from './shapes';

const STAND = 0.036;
/** The crack, from the foot to the top: long strokes one way, short sharp ones back. */
const CRACK: Pt[] = [[-0.014, STAND], [0.006, 0.2], [0.046, 0.336], [-0.03, 0.3], [0.018, 0.478], [0.058, 0.588], [-0.024, 0.548], [0.05, 0.75]];
/** The outer edges beside each of those points. The right half stands higher. */
const LEFT: Pt[] = [[-0.062, STAND], [-0.071, 0.2], [-0.079, 0.285], [-0.082, 0.33], [-0.092, 0.462], [-0.098, 0.535], [-0.101, 0.568], [-0.108, 0.64]];
const RIGHT: Pt[] = [[0.062, STAND], [0.071, 0.2], [0.08, 0.3], [0.084, 0.35], [0.096, 0.478], [0.106, 0.585], [0.11, 0.628], [0.126, 0.79]];
/** Half the depth at the crack and at the outer edge, and half the width of the crack at each point. */
const [DEEP, THIN] = [0.034, 0.004];
const OPEN = [0.005, 0.0068, 0.0082, 0.0082, 0.0098, 0.0112, 0.0112, 0.017];

export function voltx(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 80 : 16;
  // A flat black stand; a ring of light runs round it.
  const turned = (mat: Mat, profile: Pt[]) => lathe(m, mat, profile, n);
  turned('Lacquer', near ? [[0, 0], [0.117, 0], [0.12, 0.003], [0.12, 0.0215], [0.1185, 0.023]] : [[0, 0], [0.12, 0], [0.12, 0.022]]);
  turned('Volt', [[0.1165, 0.022], [0.1165, 0.0262]]);
  turned('Lacquer', near ? [[0.1185, 0.0255], [0.1185, 0.0275], [0.112, 0.0335], [0.107, STAND], [0, STAND]] : [[0.1185, 0.0255], [0.107, STAND], [0, STAND]]);

  const depth = (p: Pt) => DEEP * (0.72 + 0.28 * Math.min(1, (p[1] - STAND) / 0.4));
  for (const s of [-1, 1]) {
    const outer = s < 0 ? LEFT : RIGHT;
    const seam = CRACK.map(([x, y], i): Pt => [x + s * OPEN[i], y]);
    const ridge = (i: number, z: number): P => [seam[i][0], seam[i][1], z * depth(CRACK[i])];
    const edge = (i: number, z: number): P => [outer[i][0], outer[i][1], z * THIN];
    for (let i = 1; i < seam.length; i++) {
      for (const z of [-1, 1]) {
        // Big flat faces that turn with every bend of the crack.
        const quad = [ridge(i - 1, z), edge(i - 1, z), edge(i, z), ridge(i, z)];
        for (const t of [[0, 1, 2], [0, 2, 3]]) m.face('Titanium', t.map((k) => quad[k]), { dir: [0, 0, z] });
        // A thin bright line where the metal broke.
        const lip = (k: number): P => [seam[k][0] + s * 0.0042, seam[k][1], z * (depth(CRACK[k]) - 0.0042 * ((depth(CRACK[k]) - THIN) / Math.abs(outer[k][0] - seam[k][0])) + 0.0007)];
        if (near) m.face('Copper', [[seam[i - 1][0], seam[i - 1][1], z * (depth(CRACK[i - 1]) + 0.0007)], lip(i - 1), lip(i), [seam[i][0], seam[i][1], z * (depth(CRACK[i]) + 0.0007)]], { dir: [0, 0, z] });
      }
      m.face('HotBlue', [ridge(i - 1, -1), ridge(i, -1), ridge(i, 1), ridge(i - 1, 1)], { dir: [-s, 0, 0] });
      m.face('Titanium', [edge(i - 1, -1), edge(i, -1), edge(i, 1), edge(i - 1, 1)], { dir: [s, 0, 0] });
    }
    const last = seam.length - 1;
    m.face('Titanium', [ridge(last, 1), edge(last, 1), edge(last, -1), ridge(last, -1)], { dir: [0, 1, 0] });
  }
  // The light: a thin sheet in the middle of the crack, whose edges reach nearly to the surface.
  for (let i = 1; i < CRACK.length; i++) {
    const at = (k: number, s: number, z: number): P => [CRACK[k][0] + s * (OPEN[k] + 0.0004), CRACK[k][1] - (k === CRACK.length - 1 ? 0.006 : 0), z * depth(CRACK[k]) * 0.92];
    for (const z of [-1, 1]) m.face('Volt', [at(i - 1, -1, z), at(i - 1, 1, z), at(i, 1, z), at(i, -1, z)], { dir: [0, 0, z] });
    if (i === CRACK.length - 1) m.face('Volt', [at(i, -1, 1), at(i, 1, 1), at(i, 1, -1), at(i, -1, -1)], { dir: [0, 1, 0] });
  }

  // The winding: turns of copper that lie on each other, held by a black clamp above and below.
  const between = (line: Pt[], y: number) => line[0][0] + ((line[1][0] - line[0][0]) * (y - line[0][1])) / (line[1][1] - line[0][1]);
  const round = (y: number, off: number): P[] => {
    const [l, r, c] = [between(LEFT, y), between(RIGHT, y), between(CRACK, y)];
    const d = depth([0, y]);
    return [[l - off * 1.3, y, 0], [l + 0.002, y, THIN + off], [c - 0.005, y, d + off], [c + 0.005, y, d + off], [r - 0.002, y, THIN + off], [r + off * 1.3, y, 0], [r - 0.002, y, -THIN - off], [c + 0.005, y, -d - off], [c - 0.005, y, -d - off], [l + 0.002, y, -THIN - off]];
  };
  const closed = (path: P[]) => [...path, path[0], path[1]];
  const turns = near ? 11 : 3;
  const [low, high] = [0.045, 0.125];
  for (let i = 0; i < turns; i++) {
    const y = low + ((high - low) * (i + 0.5)) / turns;
    pipe(m, 'Copper', closed(round(y, 0.0025)), near ? 0.0034 : 0.012, near ? 6 : 4);
  }
  for (const y of [low - 0.004, high + 0.004]) {
    const [a, b] = [round(y - 0.0045, 0.0065), round(y + 0.0045, 0.0065)];
    for (let k = 0; k < a.length; k++) m.face('Lacquer', [a[k], a[(k + 1) % a.length], b[(k + 1) % a.length], b[k]], { from: [0, y, 0] });
    m.face('Lacquer', b, { dir: [0, 1, 0] });
    m.face('Lacquer', a, { dir: [0, -1, 0] });
  }
  if (near) lettering(m, 'White', 'VOLTX CHAMPION', 0.0115, 1.35, (u, v) => [Math.sin(u / 0.12) * 0.1205, 0.0122 + v, Math.cos(u / 0.12) * 0.1205], (u) => [Math.sin(u / 0.12), 0, Math.cos(u / 0.12)]);
  return [{ name: 'Trophy', mesh: m }];
}
