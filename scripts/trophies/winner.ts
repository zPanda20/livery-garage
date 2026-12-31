/** The winner's cup: for every race without a trophy of its own. A silver cup with two handles on the black stone of the championship trophies. The band is `Series`, which a game gives the colour of the series, and the plate has room for the race and the year. Claude's design. */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lathe, lettering, limb, smooth } from './shapes';

/** Metres: the top of the stone, and the rim. */
const [STONE, TOP] = [0.088, 0.35];
/** The coloured band, between two golden lines. */
const BAND: Pt[] = [[0.0762, 0.268], [0.0797, 0.284], [0.0829, 0.3]];
/** Where a game writes the race and the year: the middle of the free part of the plate, its width and its height. The plate leans back by `lean` (metres in depth for each metre up). */
export const PLATE = { at: [0, 0.0395, 0.0803] as P, width: 0.056, height: 0.024, lean: 0.12 };

function cup(m: Mesh, near: boolean) {
  const [many, few] = near ? [48, 32] : [16, 10];
  const turned = (mat: Mat, profile: Pt[], sides = many) => lathe(m, mat, profile, sides);
  // The foot, a slim stem with a golden knot, and the bowl.
  turned('Silver', near ? [[0.05, STONE], [0.0505, 0.091], [0.049, 0.094], [0.042, 0.097], [0.031, 0.102], [0.021, 0.109], [0.0145, 0.118], [0.0115, 0.128], [0.0105, 0.137]] : [[0.05, STONE], [0.047, 0.095], [0.02, 0.11], [0.0105, 0.137]], few);
  turned('Gold', near ? [[0.0105, 0.137], [0.0145, 0.1385], [0.0172, 0.142], [0.0172, 0.146], [0.0145, 0.1495], [0.0105, 0.151]] : [[0.0105, 0.137], [0.0172, 0.144], [0.0105, 0.151]], few);
  // Low on the bowl, long leaves stand round the stem.
  const leaves = 16;
  const low: Pt[] = [[0.0105, 0.151], [0.015, 0.157], [0.026, 0.165], [0.039, 0.176], [0.05, 0.19], [0.0585, 0.206], [0.064, 0.222]];
  if (near) {
    const at = (row: number, i: number): P => {
      const a = (i / (leaves * 4)) * Math.PI * 2;
      const r = low[row][0] + [0, 0.0016, 0.004, 0.0056, 0.0058, 0.0046, 0.0026][row] * Math.abs(Math.sin((i / 4) * Math.PI));
      return [Math.sin(a) * r, low[row][1], Math.cos(a) * r];
    };
    for (let k = 1; k < low.length; k++) for (let i = 0; i < leaves * 4; i++) m.face('Silver', [at(k - 1, i), at(k - 1, i + 1), at(k, i + 1), at(k, i)], { from: [0, low[k][1] + 0.01, 0] });
  } else turned('Silver', [low[0], low[2], low[4], low[6]]);
  // A golden line covers the ends of the leaves.
  turned('Gold', [[0.0625, 0.2205], [0.067, 0.2208], [0.0675, 0.2225], [0.0668, 0.2242], [0.0645, 0.2245]]);
  turned('Silver', near ? [low[6], [0.0685, 0.238], [0.0725, 0.253], [0.0754, 0.2645]] : [low[6], [0.0754, 0.2645]]);
  turned('Gold', [[0.0754, 0.2645], [0.0774, 0.2652], [0.0777, 0.2672], [BAND[0][0], BAND[0][1]]]);
  turned('Series', near ? BAND : [BAND[0], BAND[2]]);
  turned('Gold', [[BAND[2][0], BAND[2][1]], [0.0847, 0.3008], [0.085, 0.3028], [0.0836, 0.3035]]);
  turned('Silver', near ? [[0.0836, 0.3035], [0.0862, 0.316], [0.0895, 0.328], [0.0942, 0.339], [0.0988, 0.3455], [0.1002, 0.348], [0.0998, TOP], [0.0975, TOP]] : [[0.0836, 0.3035], [0.0895, 0.328], [0.1, TOP], [0.0975, TOP]]);
  // Gold inside.
  turned('Gold', near ? [[0.0975, TOP], [0.092, 0.342], [0.0865, 0.329], [0.0815, 0.31], [0.0765, 0.285], [0.0705, 0.256], [0.062, 0.226], [0.048, 0.195], [0.027, 0.172], [0, 0.166]] : [[0.0975, TOP], [0.08, 0.305], [0.062, 0.226], [0, 0.166]]);
}

/** The handles sweep up over the rim and come back low on the bowl. */
function handles(m: Mesh, near: boolean) {
  const path: [number, number, number][] = [[0.0835, 0.309, 0.0046], [0.095, 0.3105, 0.0046], [0.111, 0.319, 0.0048], [0.1275, 0.3235, 0.005], [0.139, 0.315, 0.0052], [0.1405, 0.296, 0.0052], [0.132, 0.273, 0.005], [0.116, 0.25, 0.0048], [0.0985, 0.237, 0.0046], [0.0815, 0.2315, 0.0044], [0.0668, 0.2305, 0.0042]];
  const fine = near ? open(path, 4) : path.filter((_, i) => i % 2 === 0);
  for (const s of [-1, 1]) {
    limb(m, 'Silver', fine.map(([x, y, r]): [P, number] => [[s * x, y, 0], r]), near ? 10 : 4, 1.35);
    if (near) lathe(m, 'Gold', [[0, -0.0085], [0.005, -0.007], [0.0078, -0.0025], [0.0078, 0.0025], [0.005, 0.007], [0, 0.0085]], 12, 0, [s * 0.1335, 0.3275, 0]);
  }
}
function open(path: [number, number, number][], more: number) {
  // `smooth` closes its line, so each end gets one more point, straight on, and only the way between is kept.
  const beyond = ([x, y]: number[], [u, v]: number[]): Pt => [2 * x - u, 2 * y - v];
  const flat = path.map(([x, y]): Pt => [x, y]);
  const line = smooth([beyond(flat[0], flat[1]), ...flat, beyond(flat[flat.length - 1], flat[flat.length - 2])], more).slice(more, path.length * more + 1);
  return line.map(([x, y], i): [number, number, number] => [x, y, path[Math.round(i / more)][2]]);
}

function stone(m: Mesh, near: boolean) {
  const c = 1 / Math.cos(Math.PI / 8);
  const turned = (mat: Mat, profile: Pt[]) => lathe(m, mat, profile.map(([r, y]): Pt => [r * c, y]), 8, 0.5);
  turned('Ebony', near ? [[0, 0], [0.0885, 0], [0.09, 0.0015], [0.09, 0.0135], [0.0885, 0.015], [0.083, 0.015]] : [[0, 0], [0.09, 0], [0.09, 0.015], [0.083, 0.015]]);
  turned('Gold', [[0.083, 0.015], [0.0838, 0.016], [0.0838, 0.018], [0.083, 0.019]]);
  turned('Ebony', near ? [[0.0822, 0.019], [0.0747, 0.081], [0.0725, 0.0835]] : [[0.0822, 0.019], [0.0735, 0.0835]]);
  turned('Gold', [[0.0725, 0.0835], [0.073, 0.0845], [0.073, 0.087], [0.072, STONE]]);
  turned('Ebony', [[0.072, STONE], [0, STONE]]);
  const on = (x: number, y: number, out: number): P => [x, y, 0.0822 - (y - 0.019) * 0.121 + out];
  const plate = (mat: Mat, w: number, low: number, high: number, out: number) => m.face(mat, [on(-w, low, out), on(w, low, out), on(w, high, out), on(-w, high, out)], { dir: [0, 0.1, 1] });
  plate('Gold', 0.0305, 0.0255, 0.0755, 0.0005);
  if (!near) return;
  plate('Black', 0.0292, 0.0535, 0.0742, 0.0008);
  lettering(m, 'Gold', 'WINNER', 0.0098, 1.12, (u, v) => on(u, 0.06385 + v, 0.0011), [0, 0.1, 1]);
}

export function winner(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  stone(m, near);
  cup(m, near);
  handles(m, near);
  return [{ name: 'Trophy', mesh: m }];
}
