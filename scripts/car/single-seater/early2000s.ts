import { mirror, pipes, tube } from '../lmp900/parts';
import { Mesh, mix, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import type { Era } from './eras';
import { driver } from './parts';

/**
 * The single seater of the early 2000s, an invented car after Luke's pictures of the Jordan of 2000, the Ferraris of 2002 to 2005
 * and the Renault of 2005. Flat, creased panels; a high nose on two pillars; a front wing that dips in the middle; grooved tyres;
 * flat boards behind the front wheels; chimneys and flicks ahead of the rear wheels; a tail that is drawn in sharply.
 */
export const EARLY_2000S: Pick<Era, 'size' | 'front' | 'rear'> = {
  size: { nose: 2.35, tail: -2.35, half: 0.925, height: 1.08 },
  front: { z: 1.35, x: 0.745, radius: 0.33, halfWidth: 0.18, rim: 0.196, grooves: 4 },
  rear: { z: -1.73, x: 0.735, radius: 0.33, halfWidth: 0.19, rim: 0.196, grooves: 4 },
};
const { front: FRONT, rear: REAR } = EARLY_2000S;
/** Where the driver's helmet is. */
export const SEAT = { x: 0, y: 0.77, z: -0.05 };

/** Rows of points across the car, from low to high, joined into flat panels. `mats`: one for each panel of a row. */
function loft(m: Mesh, rows: P[][], mats: Mat | Mat[], out?: P) {
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = [rows[i - 1], rows[i]];
    const all = [...a, ...b];
    const from: P = out ?? [0, (Math.min(...all.map((p) => p[1])) + Math.max(...all.map((p) => p[1]))) / 2, (a[0][2] + b[0][2]) / 2];
    for (let k = 1; k < a.length; k++) quad(m, typeof mats === 'string' ? mats : mats[k - 1], [a[k - 1], b[k - 1], b[k], a[k]], from);
  }
}
/** Four corners in order, folded along the shorter diagonal, looking away from a point. */
function quad(m: Mesh, mat: Mat, [a, b, c, d]: P[], from: P) {
  const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  if (far(a, c) <= far(b, d)) m.face(mat, [a, b, c, d], { from });
  else m.face(mat, [b, c, d, a], { from });
}
/** A thin sheet that can be bent, seen from both sides: rows of points, moved by `thick` for the other side. */
function sheet(m: Mesh, near: boolean, rows: P[][], thick: P, mat: Mat, back: Mat = mat) {
  const move = (p: P): P => [p[0] + thick[0], p[1] + thick[1], p[2] + thick[2]];
  const neg = thick.map((v) => -v) as P;
  for (let i = 1; i < rows.length; i++)
    for (let k = 1; k < rows[i].length; k++) {
      const q = [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]];
      for (const [f, dir, w] of [[q, neg, mat], [q.map(move), thick, back]] as const) m.face(w, f, { dir });
    }
  if (!near) return;
  const rim = [...rows[0], ...rows.slice(1).map((r) => r[r.length - 1]), ...rows[rows.length - 1].slice(0, -1).reverse(), ...rows.slice(1, -1).map((r) => r[0]).reverse()];
  const from = mix(rows[0][0], rows[rows.length - 1][rows[0].length - 1], 0.5);
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % rim.length];
    m.face(mat, [p, q, move(q), move(p)], { from });
  });
}

/**
 * The panels are flat on purpose: every row across the car keeps the same slopes, so the four corners between two rows lie in one
 * plane. A row only says how high its folds are and how wide it is.
 *
 * The nose and the tub: [z, underside, fold below, half width, fold above, top].
 */
const TUB: [z: number, low: number, below: number, side: number, above: number, top: number][] = [
  [2.292, 0.29, 0.3, 0.075, 0.306, 0.326],
  [2.25, 0.262, 0.29, 0.118, 0.318, 0.366],
  [2.1, 0.252, 0.29, 0.142, 0.372, 0.436],
  [1.75, 0.272, 0.33, 0.166, 0.475, 0.553],
  [1.3, 0.29, 0.39, 0.206, 0.56, 0.638],
  [0.88, 0.2, 0.33, 0.248, 0.595, 0.675],
  [0.5, 0.07, 0.2, 0.3, 0.605, 0.685],
  [-0.1, 0.07, 0.2, 0.32, 0.65, 0.74],
  [-0.36, 0.07, 0.2, 0.31, 0.68, 0.775],
];
const tubRow = ([z, low, below, side, above, top]: (typeof TUB)[number]): P[] => [[0, low, z], [side - (below - low) * 0.42, low, z], [side, below, z], [side, above, z], [side - (top - above) * 0.7, top, z], [0, top, z]];

/** The airbox and the engine cover, down to the tail: [z, half width of the ridge, and from the ridge down: its height, the height of the shoulder, the neck, the hip and the foot]. */
const COVER: [z: number, ridge: number, top: number, shoulder: number, neck: number, hip: number, foot: number][] = [
  [-0.36, 0.05, 1.005, 0.95, 0.835, 0.765, 0.62],
  [-0.62, 0.028, 0.975, 0.925, 0.8, 0.715, 0.6],
  [-1.42, 0.01, 0.715, 0.685, 0.56, 0.52, 0.44],
  [-1.85, 0.008, 0.5, 0.48, 0.435, 0.41, 0.36],
  [-2.12, 0.008, 0.415, 0.405, 0.382, 0.365, 0.33],
];
const coverRow = ([z, ridge, top, shoulder, neck, hip, foot]: (typeof COVER)[number]): P[] => {
  const s = ridge + (top - shoulder) * 0.9;
  const n = s + (shoulder - neck) * 0.3;
  const h = n + (neck - hip) * 1.5;
  return [[h + (hip - foot) * 0.6, foot, z], [h, hip, z], [n, neck, z], [s, shoulder, z], [ridge, top, z], [0, top, z]];
};

/** The sidepod: [z, half width of the car there, the crease over the undercut, the top of the flat flank, the shoulder, where it ends inside]. */
const POD: [z: number, half: number, crease: number, flank: number, shoulder: number, inner: number][] = [
  [0.05, 0.71, 0.29, 0.51, 0.605, 0.22],
  [-0.42, 0.7, 0.27, 0.485, 0.58, 0.2],
  [-0.82, 0.64, 0.25, 0.44, 0.525, 0.17],
  [-1.2, 0.47, 0.215, 0.36, 0.43, 0.12],
  [-1.55, 0.29, 0.2, 0.3, 0.35, 0.08],
  [-2.0, 0.14, 0.21, 0.27, 0.31, 0.04],
];
const podRow = ([z, half, crease, flank, shoulder, inner]: (typeof POD)[number]): P[] => {
  const s = half - (flank - crease) * 0.1 - (shoulder - flank) * 0.8;
  // Behind the rear wheels' front edge the foot climbs over the diffuser.
  const foot = z > -1.4 ? 0.07 : z > -1.8 ? 0.09 : 0.17;
  return [[half - (crease - foot) * 0.5, foot, z], [half, crease, z], [half - (flank - crease) * 0.1, flank, z], [s, shoulder, z], [inner, shoulder + (s - inner) * 0.11, z]];
};
/** The front edge of the sidepod, which leans forward a little. */
const LIP: P[] = [[0.585, 0.075, 0.19], [0.695, 0.295, 0.255], [0.674, 0.515, 0.29], [0.6, 0.608, 0.305], [0.24, 0.648, 0.33]];

function tub(m: Mesh, near: boolean) {
  const rows = (near ? TUB : TUB.filter((_, i) => ![1, 4, 7].includes(i))).map(tubRow);
  loft(m, rows, 'Paint');
  m.face('Paint', rows[0], { dir: [0, 0, 1] });
  const cover = (near ? COVER : COVER.filter((_, i) => i !== 1 && i !== 3)).map(coverRow);
  loft(m, cover, 'Paint');
  m.face('Paint', [[0, 0.62, -0.36], ...cover[0]], { dir: [0, 0, 1] });
  const last = cover[cover.length - 1];
  m.face('Paint', [[0, 0.33, last[0][2]], ...last], { dir: [0, 0, -1] });
  const mouth = { axis: 2 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.835], [0.07, 0.835], [0.092, 0.86], [0.082, 0.935], [0.045, 0.984], [0, 0.986]] as Pt[], zone: (p: P) => p[2] < -0.3 && p[2] > -0.4 };
  if (near) m.inlay({ ...mouth, depth: 0.12 });
  else m.sticker({ ...mouth, depth: 0.004 });
}

function sidepod(m: Mesh, near: boolean) {
  const rows = [LIP, ...(near ? POD : POD.filter((_, i) => i !== 1 && i !== 4)).map(podRow)];
  loft(m, rows, 'Paint');
  // The mouth: a painted frame round a deep, dark opening.
  const [foot, crease, flank, shoulder, inner] = LIP;
  const root: P = [0.25, 0.09, 0.19];
  const frame = [foot, crease, flank, shoulder, inner, root];
  const hole: P[] = [[0.565, 0.15, 0.205], [0.65, 0.31, 0.25], [0.63, 0.49, 0.278], [0.58, 0.555, 0.29], [0.33, 0.58, 0.3], [0.325, 0.16, 0.2]];
  const deep = (p: P): P => [0.31 + (p[0] - 0.31) * 0.85, 0.35 + (p[1] - 0.35) * 0.9, -0.12];
  frame.forEach((p, i) => {
    const j = (i + 1) % frame.length;
    m.face('Paint', [p, frame[j], hole[j], hole[i]], { dir: [0, 0, 1] });
    if (near) m.face('Dark', [hole[i], hole[j], deep(hole[j]), deep(hole[i])], { dir: [0.48 - (p[0] + frame[j][0]) / 2, 0.36 - (p[1] + frame[j][1]) / 2, 0] });
  });
  m.face('Dark', near ? hole.map(deep) : hole, { dir: [0, 0, 1] });
  const end = rows[rows.length - 1];
  m.face('Trim', [[0, 0.17, -2], ...end, [0, 0.32, -2]], { dir: [0, 0, -1] });
}

/** The black floor, with the splitter under the driver's feet, and the diffuser. */
function floor(m: Mesh, near: boolean) {
  const outline: Pt[] = [[0, 0.98], [0.2, 0.96], [0.24, 0.55], [0.6, 0.2], [0.7, 0.08], [0.7, -1.3], [0.5, -1.36], [0.5, -1.72], [0, -1.72]];
  // Convex pieces, from front to rear.
  for (const p of [[outline[0], outline[1], outline[2], [0, 0.55]], [[0, 0.55], outline[2], outline[3], outline[4], outline[5], [0, -1.3]], [[0, -1.3], outline[5], outline[6], outline[7], outline[8]]] as Pt[][]) {
    const at = p.map(([x, z]): P => [x, 0.045, z]);
    if (near) m.plate('Trim', at, [0, 0.028, 0]);
    else m.face('Trim', at.map(([x, , z]): P => [x, 0.073, z]), { dir: [0, 1, 0] });
  }
  const [z0, z1] = [-1.7, -2.16];
  m.face('Dark', [[0, 0.06, z0], [0.48, 0.06, z0], [0.48, 0.24, z1], [0, 0.24, z1]], { dir: [0, -0.4, -1] });
  m.face('Trim', [[0, 0.075, z0], [0.48, 0.075, z0], [0.48, 0.26, z1], [0, 0.26, z1]], { dir: [0, 1, 0.3] });
  m.face('Trim', [[0, 0.235, z1], [0.48, 0.235, z1], [0.48, 0.26, z1], [0, 0.26, z1]], { dir: [0, 0, -1] });
  for (const x of near ? [0.13, 0.3, 0.475] : [0.475]) {
    const wall: P[] = [[x, 0.06, z0 + 0.04], [x, 0.075, z1 - 0.02], [x, 0.27, z1 - 0.02], [x, x > 0.4 ? 0.2 : 0.1, z0 + 0.04]];
    if (near) m.plate('Trim', wall, [0.012, 0, 0]);
    else for (const s of [1, -1]) m.face('Trim', wall, { dir: [s, 0, 0] });
  }
}

/** The front wing: at each place across, the front edge, the end of the main plane, and the end of the flap, [z, y]. It dips in the middle. */
const WING: [x: number, front: Pt, main: Pt, flap: Pt][] = [
  [0, [2.35, 0.088], [2.12, 0.112], [2.12, 0.112]],
  [0.12, [2.348, 0.09], [2.11, 0.115], [2.09, 0.12]],
  [0.24, [2.338, 0.104], [2.09, 0.145], [2.01, 0.178]],
  [0.38, [2.318, 0.136], [2.07, 0.19], [1.945, 0.262]],
  [0.52, [2.29, 0.152], [2.05, 0.21], [1.92, 0.298]],
  [0.69, [2.25, 0.156], [2.03, 0.214], [1.91, 0.305]],
];
function frontWing(m: Mesh, near: boolean) {
  const rows = near ? WING : WING.filter((_, i) => i % 2 === 0 || i === 5);
  for (let i = 1; i < rows.length; i++) {
    const at = ([x, [z, y]]: [number, Pt], up = 0): P => [x, y + up, z];
    const [a, b] = [rows[i - 1], rows[i]];
    const edge = (k: 1 | 2 | 3, up = 0) => [at([a[0], a[k]], up), at([b[0], b[k]], up)];
    const [f0, f1] = edge(1, 0.012);
    const [g0, g1] = edge(1, -0.012);
    const [t0, t1] = edge(2, 0.006);
    const [u0, u1] = edge(3);
    // A hump along the main plane, a dark slot, and the flap behind it.
    const crest = (f: P, t: P): P => [f[0], f[1] + (t[1] - f[1]) * 0.45 + 0.018, f[2] + (t[2] - f[2]) * 0.4];
    m.face('Trim', [f0, f1, g1, g0], { dir: [0, 0, 1] });
    if (near) m.face('Paint2', [f0, f1, crest(f1, t1), crest(f0, t0)], { dir: [0, 1, 0] });
    m.face('Paint2', near ? [crest(f0, t0), crest(f1, t1), t1, t0] : [f0, f1, t1, t0], { dir: [0, 1, 0] });
    m.face('Trim', [g0, g1, t1, t0], { dir: [0, -1, 0] });
    const lip = (t: P, u: P): P => mix(t, u, 0.06).map((v, k) => v + (k === 1 ? 0.014 : 0)) as P;
    if (b[0] > 0.15) {
      m.face('Dark', [t0, t1, lip(t1, u1), lip(t0, u0)], { dir: [0, 0.5, 1] });
      m.face('Paint', [lip(t0, u0), lip(t1, u1), u1, u0], { dir: [0, 1, 0.5] });
      m.face('Trim', [t0, t1, u1, u0], { dir: [0, -1, -0.5] });
    }
  }
  // The end plates: tall, turned outwards behind, with a foot outside and a fin inside.
  sheet(m, near, [[[0.685, 0.05, 2.28], [0.685, 0.2, 2.28]], [[0.69, 0.045, 2.1], [0.69, 0.27, 2.1]], [[0.745, 0.045, 1.86], [0.745, 0.305, 1.86]]], [0.012, 0, 0], 'Paint');
  if (near) {
    m.plate('Paint', [[0.695, 0.045, 2.25], [0.76, 0.045, 2.14], [0.81, 0.05, 1.88], [0.74, 0.05, 1.88]], [0, 0.012, 0]);
    m.plate('Paint', [[0.56, 0.3, 1.93], [0.59, 0.285, 2.05], [0.69, 0.27, 2.1], [0.72, 0.335, 1.89]], [0, 0.01, 0]);
  }
  // Two pillars carry the nose.
  m.hexa('Paint', [[0.088, 0.1, 2.19], [0.108, 0.1, 2.19], [0.112, 0.1, 2.05], [0.092, 0.1, 2.05], [0.064, 0.275, 2.215], [0.086, 0.275, 2.215], [0.098, 0.275, 2.03], [0.076, 0.275, 2.03]]);
}

/** The rear wing: two steep planes between big flat end plates, and a low blade over the gearbox. */
function rearWing(m: Mesh, near: boolean) {
  const half = 0.495;
  const blade = (a: Pt, b: Pt, t: number, mat: Mat, bend = 0) => {
    const middle: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bend];
    const pts = near && bend ? [a, middle, b] : [a, b];
    for (let i = 1; i < pts.length; i++) {
      const row = (up: number): P[] => [[0, pts[i - 1][1] + up, pts[i - 1][0]], [half, pts[i - 1][1] + up, pts[i - 1][0]], [half, pts[i][1] + up, pts[i][0]], [0, pts[i][1] + up, pts[i][0]]];
      m.face(mat, row(t), { dir: [0, 1, 0.4] });
      m.face('Trim', row(-t), { dir: [0, -1, -0.4] });
    }
    for (const [[z, y], d] of [[a, 1], [b, -1]] as const) m.face('Trim', [[0, y - t, z], [half, y - t, z], [half, y + t, z], [0, y + t, z]], { dir: [0, 0, d] });
  };
  blade([-1.985, 0.722], [-2.17, 0.772], 0.01, 'Paint2', 0.008);
  blade([-2.165, 0.79], [-2.335, 0.905], 0.007, 'Paint2', 0.012);
  blade([-2.03, 0.4], [-2.2, 0.455], 0.01, 'Trim');
  const plate: Pt[] = [[-1.94, 0.835], [-2.35, 0.93], [-2.35, 0.36], [-2.02, 0.33], [-1.94, 0.45]];
  const at = plate.map(([z, y]): P => [half, y, z]);
  if (near) m.plate('Paint', at, [0.014, 0, 0]);
  else for (const s of [1, -1]) m.face('Paint', at, { dir: [s, 0, 0] });
  // The tail lamp stands on the crash box.
  m.hexa('Trim', [[0, 0.24, -2.1], [0.06, 0.24, -2.1], [0.06, 0.37, -2.1], [0, 0.37, -2.1], [0, 0.29, -2.29], [0.04, 0.29, -2.29], [0.04, 0.36, -2.29], [0, 0.36, -2.29]]);
  m.face('Taillight', [[0, 0.3, -2.293], [0.033, 0.3, -2.293], [0.033, 0.35, -2.293], [0, 0.35, -2.293]], { dir: [0, 0, -1] });
}

/** Everything that grew on these cars: boards, chimneys, flicks, fins on the airbox, mirrors. */
function flaps(m: Mesh, near: boolean) {
  // The flat board behind the front wheel: it falls towards the sidepod.
  sheet(m, near, [[[0.36, 0.08, 0.9], [0.36, 0.375, 0.9]], [[0.53, 0.075, 0.57], [0.53, 0.33, 0.57]], [[0.7, 0.075, 0.12], [0.7, 0.2, 0.12]]], [0.012, 0, 0.004], 'Paint2');
  // The flick ahead of the rear wheel: the flank runs up and out into a scoop with a fence at its end.
  sheet(m, near, [[[0.575, 0.36, -0.72], [0.64, 0.33, -0.74]], [[0.47, 0.42, -0.98], [0.715, 0.35, -0.98]], [[0.4, 0.51, -1.2], [0.735, 0.46, -1.2]], [[0.38, 0.62, -1.35], [0.74, 0.585, -1.35]]], [0, -0.012, -0.004], 'Paint');
  sheet(m, near, [[[0.71, 0.31, -0.98], [0.71, 0.42, -0.94]], [[0.738, 0.4, -1.36], [0.738, 0.665, -1.36]]], [0.012, 0, 0], 'Paint');
  if (!near) return;
  m.plate('Paint2', [[0.42, 0.7, -1.33], [0.735, 0.665, -1.35], [0.735, 0.63, -1.21], [0.44, 0.65, -1.17]], [0, 0.01, 0]);
  sheet(m, true, [[[0.43, 0.5, -1.12], [0.44, 0.655, -1.17]], [[0.4, 0.56, -1.34], [0.42, 0.705, -1.33]]], [0.012, 0, 0], 'Paint');
  m.plate('Paint', [[0.36, 0.385, 0.87], [0.5, 0.35, 0.58], [0.6, 0.335, 0.5], [0.5, 0.375, 0.8]], [0, 0.01, 0]);
  // The chimney, open at the top, with a fin on its outside.
  const ring = (y: number, z: number, w: number, l: number): P[] => [[0.44 - w, y, z + l * 0.6], [0.44 + w, y, z + l * 0.6], [0.44 + w, y, z - l], [0.44 - w, y, z - l]];
  const [foot, top] = [ring(0.53, -0.56, 0.055, 0.17), ring(0.705, -0.68, 0.035, 0.1)];
  m.hexa('Paint', [...foot, ...top], 'Dark');
  m.plate('Paint', [[0.47, 0.665, -0.6], [0.6, 0.655, -0.66], [0.6, 0.665, -0.78], [0.47, 0.675, -0.76]], [0, 0.01, 0]);
  // The fins on the airbox.
  m.plate('Paint', [[0.08, 0.915, -0.46], [0.25, 0.925, -0.57], [0.25, 0.935, -0.67], [0.06, 0.93, -0.67]], [0, 0.01, 0]);
  // The mirror, on an arm from the edge of the cockpit.
  tube(m, 'Trim', [[0.29, 0.66, 0.4], [0.47, 0.71, 0.37]], [0.012, 0.045], [0, 1, 0]);
  const pod = (z: number, w: number, h: number): P[] => [[0.5 - w, 0.725 - h, z], [0.5 + w, 0.725 - h, z], [0.5 + w, 0.725 + h, z], [0.5 - w, 0.725 + h, z]];
  m.hexa('Paint2', [...pod(0.42, 0.05, 0.018), ...pod(0.335, 0.075, 0.03)]);
  m.face('Dark', pod(0.333, 0.066, 0.023), { dir: [0, 0, -1] });
}

/** The arms of the suspension, and the brake duct in the wheel. */
function arms(m: Mesh, near: boolean) {
  const arm = (a: P, b: P, w = 0.05) => {
    if (near) tube(m, 'Trim', [a, b], [0.014, w], [0, 1, 0]);
    else m.face('Trim', [[a[0], a[1], a[2] + w / 2], [b[0], b[1], b[2] + w / 2], [b[0], b[1], b[2] - w / 2], [a[0], a[1], a[2] - w / 2]], { dir: [0, 1, 0] });
  };
  const f = FRONT.x - FRONT.halfWidth + 0.05;
  const r = REAR.x - REAR.halfWidth + 0.05;
  arm([0.185, 0.5, 1.5], [f, 0.455, 1.34]);
  arm([0.21, 0.52, 1.02], [f, 0.455, 1.29]);
  arm([0.12, 0.295, 1.52], [f, 0.215, 1.35]);
  arm([0.15, 0.29, 0.98], [f, 0.215, 1.29]);
  arm([0.17, 0.585, 1.3], [f, 0.24, 1.32], 0.035);
  arm([0.09, 0.4, -1.42], [r, 0.45, -1.7]);
  arm([0.07, 0.38, -1.96], [r, 0.45, -1.76]);
  arm([0.16, 0.2, -1.4], [r, 0.2, -1.7]);
  arm([0.1, 0.2, -1.98], [r, 0.2, -1.76]);
  if (!near) return;
  arm([0.08, 0.33, -1.73], [r, 0.33, -1.73], 0.06);
  for (const [x, z, s] of [[FRONT.x - FRONT.halfWidth, FRONT.z, 1], [REAR.x - REAR.halfWidth, REAR.z, 1]]) m.hexa('Dark', [[x - 0.05, 0.22, z + 0.13], [x + 0.06, 0.22, z + 0.13], [x + 0.06, 0.44, z + 0.13], [x - 0.05, 0.44, z + 0.13], [x + 0.02, 0.2, z - 0.13 * s], [x + 0.06, 0.2, z - 0.13 * s], [x + 0.06, 0.46, z - 0.13 * s], [x + 0.02, 0.46, z - 0.13 * s]]);
}

/** A wheel with its outside towards +X: four grooves round the tyre, a small deep rim with split spokes, and a centre nut. */
function wheel(detail: Detail, { radius: R, halfWidth: w }: Era['front']): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 24 : 10;
  const at = (x: number, r: number, k: number): P => [x, r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)];
  const ring = (mat: Mat, [x0, r0]: Pt, [x1, r1]: Pt, dir?: (mid: P) => P) => {
    for (let k = 0; k < n; k++) {
      const q = [at(x0, r0, k), at(x1, r1, k), at(x1, r1, k + 1), at(x0, r0, k + 1)];
      m.face(mat, q, dir ? { dir: dir(mix(q[0], q[2], 0.5)) } : { from: [0, 0, 0] });
    }
  };
  if (!near) {
    ring('Tyre', [-w, R], [w, R]);
    ring('Tyre', [w, R], [w, 0.19]);
    ring('Rim', [w, 0.19], [w, 0], () => [1, 0, 0]);
    ring('Tyre', [-w, R], [-w, 0], () => [-1, 0, 0]);
    return m;
  }
  const flat = w - 0.035;
  ring('Dark', [-w + 0.04, 0], [-w, 0.19], () => [-1, 0, 0]);
  ring('Tyre', [-w, 0.19], [-w, R - 0.045]);
  ring('Tyre', [-w, R - 0.045], [-flat, R]);
  // The grooves are dark bands in the tread.
  const cuts = [-0.6, -0.2, 0.2, 0.6].flatMap((t) => [t * flat - 0.008, t * flat + 0.008]);
  [-flat, ...cuts, flat].forEach((x, i, all) => i && ring(i % 2 ? 'Tyre' : 'Dark', [all[i - 1], R], [x, R]));
  ring('Tyre', [flat, R], [w, R - 0.045]);
  ring('Tyre', [w, R - 0.045], [w - 0.004, 0.196]);
  ring('Steel', [w - 0.004, 0.196], [w - 0.012, 0.178], () => [1, 0, 0]);
  ring('Rim', [w - 0.012, 0.178], [w - 0.07, 0.165], ([, y, z]) => [0, -y, -z]);
  ring('Dark', [w - 0.07, 0.165], [w - 0.07, 0], () => [1, 0, 0]);
  const spokes = 10;
  for (let s = 0; s < spokes; s++) {
    const p = (x: number, r: number, turn: number): P => [x, r * Math.cos((2 * Math.PI * s) / spokes + turn), r * Math.sin((2 * Math.PI * s) / spokes + turn)];
    m.face('Rim', [p(w - 0.035, 0.04, -0.25), p(w - 0.04, 0.17, -0.07), p(w - 0.04, 0.17, 0.07), p(w - 0.035, 0.04, 0.25)], { dir: [1, 0, 0] });
  }
  for (let k = 0; k < 8; k++) {
    const c = (x: number, r: number, j: number): P => [x, r * Math.cos((j * Math.PI) / 4), r * Math.sin((j * Math.PI) / 4)];
    m.face('Rim', [c(w - 0.035, 0.05, k), c(w - 0.035, 0.05, k + 1), c(w - 0.015, 0.035, k + 1), c(w - 0.015, 0.035, k)], { from: [0, 0, 0] });
    m.tri('Accent', [w - 0.015, 0, 0], c(w - 0.015, 0.035, k), c(w - 0.015, 0.035, k + 1), { dir: [1, 0, 0] });
  }
  return m;
}

export function early2000s(detail: Detail): Node[] {
  const near = detail === 'near';
  const m = new Mesh();
  tub(m, near);
  sidepod(m, near);
  floor(m, near);
  frontWing(m, near);
  rearWing(m, near);
  flaps(m, near);
  arms(m, near);

  const whole = m.mirrored();
  // The cockpit: wide at the wheel, narrow round the driver's head.
  const half: Pt[] = [[0.13, 0.49], [0.215, 0.37], [0.235, 0.12], [0.185, -0.08], [0.165, -0.3]];
  const open = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [...half, ...mirror(half).reverse()], zone: (p: P) => p[1] > 0.6 && p[2] > -0.35 && p[2] < 0.7 };
  if (near) whole.inlay({ ...open, depth: 0.3 });
  else whole.sticker({ ...open, depth: 0.004 });
  driver(whole, detail, SEAT);
  // The T-shaped camera.
  const bar = (x: number): P[] => [[x, 1.045, -0.395], [x, 1.07, -0.4], [x, 1.074, -0.46], [x, 1.048, -0.465]];
  whole.hexa('Accent', [...bar(0.13), ...bar(-0.13)]);
  whole.hexa('Trim', [[0.022, 0.99, -0.39], [-0.022, 0.99, -0.39], [-0.022, 0.97, -0.48], [0.022, 0.97, -0.48], [0.016, 1.05, -0.4], [-0.016, 1.05, -0.4], [-0.016, 1.05, -0.46], [0.016, 1.05, -0.46]]);
  if (near) {
    pipes(whole, detail, [[0.17, 0.5, -1.36], [-0.17, 0.5, -1.36]], 0.035);
    // A low screen, and the aerial ahead of it.
    const foot: P[] = [[0.2, 0.688, 0.4], [0.125, 0.68, 0.52], [-0.125, 0.68, 0.52], [-0.2, 0.688, 0.4]];
    const top = foot.map(([x, y, z]): P => [x * 0.95, y + 0.045, z - 0.05]);
    for (let i = 1; i < 4; i++) for (const s of [1, -1]) whole.face('Glass', [foot[i - 1], foot[i], top[i], top[i - 1]], { dir: [foot[i - 1][0] + foot[i][0], 0.2, 0.5].map((v) => v * s) as P });
    tube(whole, 'Trim', [[0, 0.67, 0.8], [0, 0.765, 0.77]], [0.01, 0.022]);
  }
  const [front, rear] = [FRONT, REAR].map((axle) => wheel(detail, axle));
  return [
    { name: 'Body', mesh: whole },
    { name: 'Wheel_FL', mesh: front, at: [FRONT.x, FRONT.radius, FRONT.z] },
    { name: 'Wheel_FR', mesh: front, at: [-FRONT.x, FRONT.radius, FRONT.z], turned: true },
    { name: 'Wheel_RL', mesh: rear, at: [REAR.x, REAR.radius, REAR.z] },
    { name: 'Wheel_RR', mesh: rear, at: [-REAR.x, REAR.radius, REAR.z], turned: true },
  ];
}
