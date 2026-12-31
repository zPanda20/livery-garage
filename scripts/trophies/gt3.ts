/** The GT3 championship: The Veil. A race car under a cloth, in silver, on a tall stone: you see its roof and its wing, but never which make it is. Claude's design. */
import { type Detail, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { box, curve, lettering } from './shapes';

const STONE = 0.2;
/** The car, about a tenth of its size, nose to the left: its middle line and its wings over the wheels, height above the stone by place along. */
const LONG = 0.232;
const ROOF: Pt[] = [[-0.232, 0.03], [-0.222, 0.046], [-0.15, 0.066], [-0.085, 0.079], [-0.03, 0.115], [0.025, 0.126], [0.08, 0.121], [0.14, 0.1], [0.2, 0.087], [0.232, 0.08]];
const SIDE: Pt[] = [[-0.232, 0.026], [-0.2, 0.052], [-0.14, 0.077], [-0.08, 0.068], [0, 0.063], [0.07, 0.069], [0.125, 0.086], [0.19, 0.082], [0.232, 0.074]];
const HALF: Pt[] = [[-0.232, 0.062], [-0.212, 0.084], [-0.16, 0.096], [-0.04, 0.095], [0.12, 0.099], [0.21, 0.094], [0.232, 0.086]];
/** The cloth lies over the car, the wing and the stone. */
const [SX, SZ] = [0.29, 0.14];

function under(x: number, z: number): number {
  const a = Math.abs(z);
  let h = Math.abs(x) <= SX && a <= SZ ? 0 : -1;
  if (Math.abs(x) < LONG && a < curve(HALF, x)) {
    const w = a / curve(HALF, x);
    // Cabin in the middle, wings outside, and a shoulder that falls at the edge.
    const cabin = curve([[0, 1], [0.45, 0.97], [0.66, 0.35], [0.76, 0], [1, 0]], w);
    const [r, s] = [curve(ROOF, x), curve(SIDE, x)];
    h = Math.max(h, (s + Math.max(0, r - s) * cabin) * curve([[0, 1], [0.86, 1], [1, 0.8]], w));
  }
  // The rear wing stands clear of the car.
  if (x > 0.196 && x < 0.246 && a < 0.092) h = Math.max(h, 0.136 + (x - 0.196) * 0.1);
  return h;
}

/** The cloth over the car: as low as its weight pulls it, but never below what lies under it. [across the length][across the width], evenly over the stone. */
function drape(nx: number, nz: number, rounds: number): { h: number[][]; free: number[][] } {
  const [dx, dz] = [(2 * SX) / nx, (2 * SZ) / nz];
  const low = Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: nz + 1 }, (_, j) => under(-SX + i * dx, -SZ + j * dz)));
  const h: number[][] = low.map((r) => r.map((v) => (v > 0 ? 0.16 : 0)));
  const [wx, wz] = [1 / dx ** 2, 1 / dz ** 2];
  for (let t = 0; t < rounds; t++)
    for (let i = 1; i < nx; i++) for (let j = 1; j < nz; j++) {
      const even = ((h[i - 1][j] + h[i + 1][j]) * wx + (h[i][j - 1] + h[i][j + 1]) * wz) / (2 * (wx + wz));
      h[i][j] = Math.max(low[i][j], even - WEIGHT / (2 * (wx + wz)));
    }
  return { h, free: h.map((r, i) => r.map((v, j) => Math.min(1, (v - low[i][j]) / 0.03))) };
}
const WEIGHT = 27;

export function gt3(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  // Black stone, plain, so that the silver stands out.
  box(m, 'Lacquer', [0.64, 0.35], 0, 0.022, 0, 0, near ? 0.003 : 0);
  box(m, 'Lacquer', [SX * 2 - 0.006, SZ * 2 - 0.006], 0.022, STONE - 0.001);
  const [nx, nz] = near ? [76, 37] : [16, 10];
  const { h, free } = drape(nx, nz, near ? 1500 : 200);
  const at = (i: number, j: number): P => {
    const [x, z] = [-SX + (2 * SX * i) / nx, -SZ + (2 * SZ * j) / nz];
    // Where it hangs free between the car and the stone it falls into folds.
    const inner = Math.min(1, Math.min(i, nx - i) / 5) * Math.min(1, Math.min(j, nz - j) / 3);
    const fold = near ? free[i][j] * inner * 0.0055 * Math.sin(x * 84 + z * 22 + Math.sin(x * 27) * 1.5 + (z > 0 ? 0 : 2)) : 0;
    return [x, STONE + 0.002 + h[i][j] + fold * 0.8, z + Math.sign(z) * fold * 0.9];
  };
  const sheet = (c: P[], dir: P) => {
    // Cut along the shorter way across, so that the folds stay smooth.
    const far = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
    m.face('Pewter', far(c[0], c[2]) < far(c[1], c[3]) ? c : [c[1], c[2], c[3], c[0]], { dir });
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) sheet([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], [0, 1, 0]);
  // What hangs over the stone's edges, all the way round, longest at the corners.
  const edge: [i: number, j: number, looks: number][] = [];
  // Round each corner it turns in small steps.
  const steps = near ? 6 : 2;
  const corner = (i: number, j: number, from: number) => {
    for (let k = 0; k <= steps; k++) edge.push([i, j, from + (k / steps) * 90]);
  };
  for (let i = 1; i < nx; i++) edge.push([i, nz, 0]);
  corner(nx, nz, 0);
  for (let j = nz - 1; j > 0; j--) edge.push([nx, j, 90]);
  corner(nx, 0, 90);
  for (let i = nx - 1; i > 0; i--) edge.push([i, 0, 180]);
  corner(0, 0, 180);
  for (let j = 1; j < nz; j++) edge.push([0, j, 270]);
  corner(0, nz, 270);
  const rows = near ? 9 : 2;
  const hang = (k: number, row: number): P => {
    const [i, j, looks] = edge[k % edge.length];
    const [x, y, z] = at(i, j);
    const t = row / rows;
    // How near to a corner, 0 to 1: there the cloth stands off in a cone.
    const [ax, az] = [SX - Math.abs(x), SZ - Math.abs(z)];
    const tip = Math.max(0, 1 - (ax + az) / 0.052);
    const turn = (looks * Math.PI) / 180;
    const side: P = [Math.sin(turn), 0, Math.cos(turn)];
    // The cone's own point stands off most.
    const bend = looks % 90 ? 0.55 + 0.45 * Math.sin((looks % 90) * (Math.PI / 90)) : 0.55;
    const s = az < 1e-6 ? x : z;
    const wave = near ? Math.sin(s * 84 + Math.sin(s * 23 + (x + z > 0 ? 1 : 3)) * 2.2) : 0;
    const long = 0.066 + 0.055 * tip + 0.014 * Math.sin(s * 14 + 1) + 0.004 * wave;
    const out = 0.0025 + Math.min(1, t * 2.2) * (0.0065 * (1 + wave) * (0.45 + 0.55 * t)) + tip ** 1.5 * 0.034 * bend * Math.min(1, t * 1.8);
    return [x + side[0] * out, y - 0.0015 * Math.min(1, row) - long * t, z + side[2] * out];
  };
  for (let k = 0; k < edge.length; k++) for (let row = 0; row < rows; row++) {
    const c = [hang(k, row), hang(k + 1, row), hang(k + 1, row + 1), hang(k, row + 1)];
    const looks = ((edge[k][2] + edge[(k + 1) % edge.length][2] + (k === edge.length - 1 ? 360 : 0)) / 2) * (Math.PI / 180);
    const dir: P = [Math.sin(looks), 0, Math.cos(looks)];
    sheet(c, [dir[0], row === 0 ? 0.6 : 0.02, dir[2]]);
    // The back of the cloth shows only at its hem.
    if (row >= rows - 2) m.face('Steel', c, { dir: [-dir[0], -0.02, -dir[2]] });
  }
  if (near) {
    lettering(m, 'Silver', 'GT3', 0.032, 1.2, (u, v) => [u, 0.079 + v, SZ - 0.0024], [0, 0, 1]);
    lettering(m, 'Silver', 'CHAMPION', 0.0115, 1.15, (u, v) => [u, 0.047 + v, SZ - 0.0024], [0, 0, 1]);
  }
  return [{ name: 'Trophy', mesh: m }];
}
