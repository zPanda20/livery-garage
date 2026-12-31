/** The VoltX championship: a tall shard of cut glass, split from top to bottom by a glowing blue bolt of lightning, in a stand of copper (Luke's idea). */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt, mix } from '../car/mesh';
import { lathe, lettering, pipe, pressed } from './shapes';

const STAND = 0.036;
/** The crack, from the foot to the top: long strokes one way, short sharp ones back. */
const CRACK: Pt[] = [[-0.014, STAND], [0.006, 0.2], [0.046, 0.336], [-0.03, 0.3], [0.018, 0.478], [0.058, 0.588], [-0.024, 0.548], [0.05, 0.75]];
/** The outer edges beside each of those points. The right half stands higher. */
const LEFT: Pt[] = [[-0.062, STAND], [-0.071, 0.2], [-0.079, 0.285], [-0.082, 0.33], [-0.092, 0.462], [-0.098, 0.535], [-0.101, 0.568], [-0.108, 0.64]];
const RIGHT: Pt[] = [[0.062, STAND], [0.071, 0.2], [0.08, 0.3], [0.084, 0.35], [0.096, 0.478], [0.106, 0.585], [0.11, 0.628], [0.126, 0.768]];
/** Half the depth at the crack and at the outer edge, and half the width of the crack at each point. */
const [DEEP, THIN] = [0.034, 0.004];
const OPEN = [0.005, 0.0068, 0.0082, 0.0082, 0.0098, 0.0112, 0.0112, 0.017];

/** Fine branches: the corner of the crack they start at, and their steps from there. */
const BRANCHES: [number, ...Pt[]][] = [
  [2, [0.012, 0.03], [-0.003, 0.012], [0.016, 0.042]], [2, [0.018, -0.03], [0.002, -0.03]],
  [3, [-0.02, -0.022], [0.004, -0.01], [-0.014, -0.05]], [3, [-0.018, 0.03], [-0.012, 0.012]],
  [5, [0.014, 0.03], [-0.002, 0.014], [0.02, 0.045]], [5, [0.02, -0.026], [0.002, -0.04]],
  [6, [-0.024, -0.024], [0.004, -0.012], [-0.012, -0.055]], [6, [-0.03, 0.022], [-0.018, 0.024]],
  [4, [-0.03, -0.034], [0.003, -0.016], [-0.02, -0.03]], [1, [-0.024, -0.03], [-0.008, -0.034]], [1, [0.026, -0.02], [0.006, -0.036]],
];

export function voltx(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 80 : 22;
  // The stand is copper all over: a fluted foot, a ring of light, and a smooth band for the name.
  const turned = (mat: Mat, profile: Pt[]) => lathe(m, mat, profile, n);
  if (near) {
    const flutes: Pt[] = Array.from({ length: 96 * 3 }, (_, i) => {
      const a = (i / 288) * Math.PI * 2;
      return [Math.sin(a) * (i % 3 ? 0.1285 : 0.1255), Math.cos(a) * (i % 3 ? 0.1285 : 0.1255)];
    });
    pressed(m, 'Copper', flutes, 0, 0.0095, { place: (x, y, z) => [x, z, y] });
  } else turned('Copper', [[0, 0], [0.127, 0], [0.127, 0.0095]]);
  turned('Volt', [[0.1225, 0.009], [0.1225, 0.0125]]);
  turned('Copper', near ? [[0.1215, 0.012], [0.125, 0.012], [0.125, 0.0285], [0.1225, 0.0305], [0.09, STAND + 0.001], [0, STAND + 0.001]] : [[0.125, 0.012], [0.125, 0.029], [0, STAND]]);

  const depth = (p: Pt) => DEEP * (0.72 + 0.28 * Math.min(1, (p[1] - STAND) / 0.4));
  for (const s of [-1, 1]) {
    const outer = s < 0 ? LEFT : RIGHT;
    const seam = CRACK.map(([x, y], i): Pt => [x + s * OPEN[i], y]);
    const ridge = (i: number, z: number): P => [seam[i][0], seam[i][1], z * depth(CRACK[i])];
    const edge = (i: number, z: number): P => [outer[i][0], outer[i][1], z * THIN];
    for (let i = 1; i < seam.length; i++) {
      for (const z of [-1, 1]) {
        // Big flat faces that turn with every bend of the crack, clear and frosted by turns.
        const quad = [ridge(i - 1, z), edge(i - 1, z), edge(i, z), ridge(i, z)];
        const facets: [number, number, number][] = [[0, 1, 2], [0, 2, 3]];
        facets.forEach((t, k) => m.face((i + k + (s > 0 ? 1 : 0)) % 2 ? 'VoltGlass' : 'VoltIce', t.map((c) => quad[c]), { dir: [0, 0, z] }));
        // The light spills out over the glass beside the crack.
        const beside = (k: number, w: number): P => mix(ridge(k, z), edge(k, z), w / Math.abs(outer[k][0] - seam[k][0])).map((v, c) => v + (c === 2 ? z * 0.0008 : 0)) as P;
        if (near) for (const w of [0.006, 0.013]) m.face('VoltHalo', [beside(i - 1, 0), beside(i - 1, w), beside(i, w), beside(i, 0)], { dir: [0, 0, z] });
        // Polished edges catch the light.
        if (near) for (const [p, q] of [[edge(i - 1, z), edge(i, z)], [ridge(i, z), edge(i, z)]] as const) pipe(m, 'VoltEdge', [p, q], 0.0007, 4);
      }
      // The broken walls are lit from inside, and the outer edge is cut and polished.
      m.face('VoltHalo', [ridge(i - 1, -1), ridge(i, -1), ridge(i, 1), ridge(i - 1, 1)], { dir: [-s, 0, 0] });
      m.face('VoltIce', [edge(i - 1, -1), edge(i, -1), edge(i, 1), edge(i - 1, 1)], { dir: [s, 0, 0] });
    }
    const last = seam.length - 1;
    m.face('VoltIce', [ridge(last, 1), edge(last, 1), edge(last, -1), ridge(last, -1)], { dir: [0, 1, 0] });
  }
  // The bolt: a solid blade that fills the crack, with a white-hot core along its ridge, and ends in a point above the glass.
  const bolt: [Pt, number][] = [...CRACK.map((p, i): [Pt, number] => [p, OPEN[i]]), [[0.0668, 0.79], 0.0002]];
  for (let i = 1; i < bolt.length; i++) {
    const at = (k: number, s: number, z: number, lift = 0): P => [bolt[k][0][0] + s * bolt[k][1], bolt[k][0][1], z * (depth(bolt[k][0]) * (k === bolt.length - 1 ? 0.05 : s === 0 || Math.abs(s) < 0.5 ? 1.1 : 0.9) + lift)];
    for (const z of [-1, 1]) for (const s of [-1, 1]) {
      m.face('Volt', [at(i - 1, s, z), at(i - 1, 0, z), at(i, 0, z), at(i, s, z)], { dir: [s * 0.3, 0, z] });
      if (near) m.face('Spark', [at(i - 1, s * 0.2, z, 0.0006), at(i - 1, 0, z, 0.0006), at(i, 0, z, 0.0006), at(i, s * 0.2, z, 0.0006)], { dir: [s * 0.3, 0, z] });
    }
    if (i === bolt.length - 1) for (const s of [-1, 1]) m.face('Volt', [at(i - 1, s, 1), at(i, s, 1), at(i, s, -1), at(i - 1, s, -1)], { dir: [s, 0, 0] });
  }
  // Finer lightning branches off its corners, inside the glass.
  if (near) for (const [k, ...way] of BRANCHES) {
    const from = CRACK[k as number];
    let [x, y] = from;
    const path: P[] = [[x, y, 0], ...(way as Pt[]).map(([dx, dy], i): P => [(x += dx), (y += dy), i % 2 ? 0.003 : -0.003])];
    pipe(m, 'Spark', path, (t: number) => 0.0017 * (1 - 0.85 * t), 5);
  }

  // A copper collar grips the glass. It is cut like the glass and rises to a point at either side.
  const between = (line: Pt[], y: number) => line[0][0] + ((line[1][0] - line[0][0]) * (y - line[0][1])) / (line[1][1] - line[0][1]);
  const round = (y: number, off: number, climb = 0): P[] => {
    const [l, r, c] = [between(LEFT, y), between(RIGHT, y), between(CRACK, y)];
    const d = depth([0, y]) + off;
    const side = y + climb;
    return [[l - off, side, -THIN - off * 0.6], [l - off, side, THIN + off * 0.6], [c - 0.012, y, d], [c + 0.012, y, d], [r + off, side, THIN + off * 0.6], [r + off, side, -THIN - off * 0.6], [c + 0.012, y, -d], [c - 0.012, y, -d]];
  };
  const band = (mat: Mat, a: P[], b: P[]) => {
    for (let k = 0; k < a.length; k++) m.face(mat, [a[k], a[(k + 1) % a.length], b[(k + 1) % a.length], b[k]], { from: [0, (a[k][1] + b[k][1]) / 2, 0] });
  };
  const levels: [y: number, off: number, climb: number][] = [[STAND, 0.02, 0], [0.046, 0.011, 0], [0.094, 0.0065, 0.044]];
  for (let i = 1; i < levels.length; i++) band('Copper', round(...levels[i - 1]), round(...levels[i]));
  const lip = levels[levels.length - 1];
  const [rim, inner] = [round(...lip), round(lip[0], 0.0006, lip[2])];
  for (let k = 0; k < rim.length; k++) m.face('Copper', [rim[k], rim[(k + 1) % rim.length], inner[(k + 1) % rim.length], inner[k]], { dir: [0, 1, 0] });
  if (near) lettering(m, 'Black', 'VOLTX CHAMPION', 0.0105, 1.35, (u, v) => [Math.sin(u / 0.125) * 0.1255, 0.0152 + v, Math.cos(u / 0.125) * 0.1255], (u) => [Math.sin(u / 0.125), 0, Math.cos(u / 0.125)]);
  return [{ name: 'Trophy', mesh: m }];
}
