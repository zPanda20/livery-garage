/** The stock car championship: an engine's piston on its rod, before a wall of fire that waves like a chequered flag (Luke's idea, after the cup of the 2000s). */
import { type Detail, type Mat, Mesh, type Node, type P, type Pt } from '../car/mesh';
import { lathe, leaf, lettering, pressed } from './shapes';

/** Metres: the flywheel it stands on, the middle of the crank, the piston's pin, its foot and its crown, and the highest flame. */
const [WHEEL, CRANK, PIN, SKIRT, CROWN, TOP] = [0.05, 0.128, 0.372, 0.33, 0.448, 0.72];
const BORE = 0.088;
const ring = (r: number, n: number, y: number, turn = 0): Pt[] => Array.from({ length: n }, (_, i) => [Math.sin(((i + turn) / n) * Math.PI * 2) * r, y + Math.cos(((i + turn) / n) * Math.PI * 2) * r]);

function flywheel(m: Mesh, near: boolean) {
  const teeth = near ? 60 : 0;
  lathe(m, 'Lacquer', [[0, 0], [0.128, 0], [0.13, 0.002], [0.13, 0.008]], near ? 48 : 16);
  // Its toothed rim, flat on the ground plate.
  const gear: Pt[] = teeth ? Array.from({ length: teeth * 4 }, (_, i) => {
    const a = ((i + 0.5) / (teeth * 4)) * Math.PI * 2;
    const r = i % 4 < 2 ? 0.148 : 0.1405;
    return [Math.sin(a) * r, Math.cos(a) * r];
  }) : ring(0.146, 16, 0);
  pressed(m, 'Steel', gear, 0.008, 0.032, { place: (x, y, z) => [x, z, y] });
  lathe(m, 'Lacquer', [[0.134, 0.032], [0.1335, 0.034], [0.118, 0.0345]], near ? 48 : 16);
  lathe(m, 'Black', [[0.118, 0.0345], [0.113, WHEEL], [0, WHEEL]], near ? 48 : 16);
  if (!near) return;
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    lathe(m, 'Silver', [[0.0062, 0.034], [0.0062, 0.0385], [0.005, 0.0395], [0, 0.0395]], 6, 0, [Math.sin(a) * 0.123, 0, Math.cos(a) * 0.123]);
  }
}

/** Things turned round a line that runs to the front. */
function round(m: Mesh, mat: Mat, y: number, r: number, back: number, front: number, sides: number, hole = 0) {
  const at = (rr: number, a: number, z: number): P => [Math.sin(a) * rr, y + Math.cos(a) * rr, z];
  for (let i = 0; i < sides; i++) {
    const [a, b] = [(i / sides) * Math.PI * 2, ((i + 1) / sides) * Math.PI * 2];
    m.face(mat, [at(r, a, back), at(r, b, back), at(r, b, front), at(r, a, front)], { from: [0, y, (back + front) / 2] });
    for (const [z, s] of [[front, 1], [back, -1]]) m.face(mat, [at(hole, a, z), at(r, a, z), at(r, b, z), at(hole, b, z)], { dir: [0, 0, s] });
  }
}

function rod(m: Mesh, near: boolean) {
  const n = near ? 32 : 10;
  // The crank between its two cheeks, which stand on the wheel.
  for (const s of [-1, 1]) {
    const [a, b] = [s * 0.031, s * 0.05];
    const cheek: Pt[] = [[-0.062, WHEEL], [0.062, WHEEL], [0.056, 0.085], ...ring(0.047, n, CRANK).filter(([, y]) => y > 0.125).sort((p, q) => q[0] - p[0]), [-0.056, 0.085]];
    pressed(m, 'Gunmetal', cheek, Math.min(a, b), Math.max(a, b));
  }
  round(m, 'Silver', CRANK, 0.029, -0.058, 0.058, n);
  if (near) round(m, 'Copper', CRANK, 0.014, -0.06, 0.06, 16);
  // The rod: big eye with its cap and bolts, a beam with a hollow on either side, small eye.
  round(m, 'Silver', CRANK, 0.046, -0.02, 0.02, n, 0.028);
  if (near) for (const s of [-1, 1]) {
    m.hexa('Silver', [[s * 0.036, CRANK - 0.026, -0.013], [s * 0.056, CRANK - 0.026, -0.013], [s * 0.056, CRANK + 0.024, -0.013], [s * 0.036, CRANK + 0.024, -0.013], [s * 0.036, CRANK - 0.026, 0.013], [s * 0.056, CRANK - 0.026, 0.013], [s * 0.056, CRANK + 0.024, 0.013], [s * 0.036, CRANK + 0.024, 0.013]]);
    for (const [y0, y1] of [[CRANK + 0.024, CRANK + 0.033], [CRANK - 0.026, CRANK - 0.034]]) lathe(m, 'Copper', y1 > y0 ? [[0.0075, y0], [0.0075, y1], [0, y1]] : [[0, y1], [0.0075, y1], [0.0075, y0]], 6, 0, [s * 0.046, 0, 0]);
  }
  const beam = (w: number, z0: number, z1: number, mat: Mat, y0: number, y1: number) => m.hexa(mat, [[-0.036 * w, y0, z0], [0.036 * w, y0, z0], [0.02 * w, y1, z0], [-0.02 * w, y1, z0], [-0.036 * w, y0, z1], [0.036 * w, y0, z1], [0.02 * w, y1, z1], [-0.02 * w, y1, z1]]);
  const [low, high] = [CRANK + 0.038, PIN - 0.01];
  if (near) {
    beam(1, -0.005, 0.005, 'Gunmetal', low, high);
    for (const s of [-1, 1]) m.hexa('Silver', [[s * 0.036, low - 0.008, -0.016], [s * 0.025, low - 0.004, -0.016], [s * 0.012, high, -0.016], [s * 0.021, high, -0.016], [s * 0.036, low - 0.008, 0.016], [s * 0.025, low - 0.004, 0.016], [s * 0.012, high, 0.016], [s * 0.021, high, 0.016]]);
  } else beam(1, -0.016, 0.016, 'Silver', low, high);
}

function piston(m: Mesh, near: boolean) {
  const n = near ? 48 : 14;
  // Its skirt is cut out below the pin, front and back, so that the rod shows.
  const foot = (a: number) => SKIRT + 0.034 * Math.max(0, Math.abs(Math.cos(a)) * 1.7 - 0.7) ** 0.5;
  const at = (r: number, a: number, y: number): P => [Math.sin(a) * r, y, Math.cos(a) * r];
  const groove = near ? [0.402, 0.4085, 0.417, 0.4235, 0.432, 0.4375] : [];
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
    const from: P = [0, 0.38, 0];
    const side = (mat: Mat, r: number, y0: [number, number], y1: number) => m.face(mat, [at(r, a, y0[0]), at(r, b, y0[1]), at(r, b, y1), at(r, a, y1)], { dir: [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)] });
    let y: [number, number] = [foot(a), foot(b)];
    for (let g = 0; g < groove.length; g += 2) {
      side('Silver', BORE, y, groove[g]);
      side('Copper', BORE * 0.985, [groove[g], groove[g]], groove[g + 1]);
      for (const [h, d] of [[groove[g], 1], [groove[g + 1], -1]]) m.face('Silver', [at(BORE, a, h), at(BORE, b, h), at(BORE * 0.985, b, h), at(BORE * 0.985, a, h)], { dir: [0, d, 0] });
      y = [groove[g + 1], groove[g + 1]];
    }
    side('Silver', BORE, y, CROWN - 0.003);
    m.face('Silver', [at(BORE, a, CROWN - 0.003), at(BORE, b, CROWN - 0.003), at(BORE - 0.003, b, CROWN), at(BORE - 0.003, a, CROWN)], { from });
    m.face('Silver', [at(BORE - 0.003, a, CROWN), at(BORE - 0.003, b, CROWN), at(0, 0, CROWN)], { dir: [0, 1, 0] });
    m.face('Gunmetal', [at(BORE - 0.006, a, foot(a)), at(BORE - 0.006, b, foot(b)), at(BORE - 0.006, b, 0.398), at(BORE - 0.006, a, 0.398)], { dir: [-Math.sin(a), 0, -Math.cos(a)] });
    m.face('Silver', [at(BORE, a, foot(a)), at(BORE, b, foot(b)), at(BORE - 0.006, b, foot(b)), at(BORE - 0.006, a, foot(a))], { dir: [0, -1, 0] });
    m.face('Gunmetal', [at(BORE - 0.006, a, 0.398), at(BORE - 0.006, b, 0.398), at(0, 0, 0.398)], { dir: [0, -1, 0] });
  }
  lathe(m, 'Copper', [[0.056, CROWN + 0.0004], [0.053, CROWN + 0.0022], [0.05, CROWN + 0.0004]], n);
  round(m, 'Silver', PIN, 0.028, -0.02, 0.02, near ? 24 : 8, 0.012);
  round(m, 'Copper', PIN, 0.0145, -BORE * 0.985, BORE * 0.985, near ? 20 : 6);
  if (near) for (const s of [-1, 1]) round(m, 'Silver', PIN, 0.022, s > 0 ? 0.05 : -BORE, s > 0 ? BORE : -0.05, 24, 0.0145);
}

/** The wall of fire behind the piston: a sheet that waves like a chequered flag and fans out to one side. Each column of its squares ends in a flame. */
function fire(m: Mesh, near: boolean) {
  const columns = 8;
  const rows = 7;
  const tips = [0.79, 0.86, 0.95, 0.89, 1, 0.92, 0.97, 0.85];
  // Up to here the columns are one cloth.
  const free = 0.62;
  for (let k = 0; k < columns; k++) {
    const at = (u: number, w: number): P => {
      const v = u * tips[k];
      const loose = Math.max(0, (v - free) / (tips[k] - free));
      const narrow = 1 - 0.97 * loose ** 1.35;
      // A flame leans and swings back at its tip.
      const across = (k + 0.5 + (w - 0.5) * narrow * 1.004 + 0.75 * loose ** 1.2 * Math.sin(loose * 2.5 + 0.3)) / columns;
      const lean = (-0.1 + across * 0.52) * v;
      const x = -0.098 + across * 0.196 + lean * 0.62 + 0.012 * Math.sin(v * 5);
      const y = WHEEL - 0.004 + (TOP - WHEEL) * v * (1 - 0.13 * (across - 0.55) ** 2);
      // The waves run across the cloth and travel a little as they climb.
      const z = -0.074 + (0.024 + 0.026 * v) * Math.sin(across * 11.4 - v * 2.1 + 0.7) - 0.05 * v;
      return [x, y, z];
    };
    const hot = (t: number): Mat => (t < 0.24 ? 'Flame' : t < 0.52 ? 'Copper' : 'Gold');
    const cloth = (u: number): [Mat, Mat, Mat] => {
      const v = u * tips[k];
      const dark = v < free + 0.03 && (Math.floor((v / (free + 0.03)) * rows) + k) % 2 === 0;
      const mat: Mat = dark ? 'Gunmetal' : hot(v);
      return [mat, mat, v > 0.6 ? 'Gold' : 'Copper'];
    };
    leaf(m, cloth, at, near ? [38, 4] : [11, 1], 0.0048);
  }
}

export function stockCar(detail: Detail): Node[] {
  const m = new Mesh();
  const near = detail === 'near';
  flywheel(m, near);
  // Rod and piston stand ahead of the fire.
  const engine = new Mesh();
  rod(engine, near);
  piston(engine, near);
  m.add(engine, ([x, y, z]): P => [x * 0.9, WHEEL + (y - WHEEL) * 0.9, z * 0.9 + 0.036]);
  fire(m, near);
  if (near) {
    // Its name stands on the slope between the wheel's rim and the crank.
    const on = (u: number, v: number): P => {
      const r = 0.1158 - v * 0.32 + 0.0006;
      return [Math.sin(u / 0.116) * r, 0.0424 + v, Math.cos(u / 0.116) * r];
    };
    lettering(m, 'Gold', 'STOCK CAR CHAMPION', 0.0112, 1.15, on, (x) => [Math.sin(x / 0.116), 0.3, Math.cos(x / 0.116)]);
  }
  return [{ name: 'Trophy', mesh: m }];
}
