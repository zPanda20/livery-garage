import { Mesh, mix, normalOf, unit, cross, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { helmet, type Seat } from '../lmp900/chassis';
import type { Axle, Era } from './eras';

/** The parts that single seaters of every era are made of. Everything is made as the left half, except the driver. */

/** Faces between rows of points, one row after the other. `mat` can leave a face out or give it another colour. */
export function skin(m: Mesh, rows: P[][], facing: (middle: P) => P, mat: (row: number, face: number) => Mat | undefined): void {
  for (let i = 1; i < rows.length; i++)
    for (let k = 1; k < rows[i].length; k++) {
      const of = mat(i - 1, k - 1);
      if (!of) continue;
      const [a, b, c, d] = [rows[i - 1][k - 1], rows[i - 1][k], rows[i][k], rows[i][k - 1]];
      m.face(of, [a, b, c, d], { dir: facing(mix(mix(a, c, 0.5), mix(b, d, 0.5), 0.5)) });
    }
}

/** A flat rod between two points, deep along the car and thin upwards, like a wishbone. */
export function rod(m: Mesh, mat: Mat, a: P, b: P, deep = 0.02, thick = 0.008): void {
  const along = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const up = unit(cross(cross(along, [0, 1, 0]), along));
  const side = cross(along, up);
  const ring = (p: P): P[] => ([[1, 0], [0, 1], [-1, 0], [0, -1]] as const).map(([s, u]) => p.map((v, k) => v + side[k] * s * deep + up[k] * u * thick) as P);
  const [from, to] = [ring(a), ring(b)];
  const middle = mix(a, b, 0.5);
  for (let k = 0; k < 4; k++) m.face(mat, [from[k], from[(k + 1) % 4], to[(k + 1) % 4], to[k]], { from: middle });
}

/** One end of a wing's plane: across, the height and place of its front edge, its length, its thickness and its angle, tail up. */
export type Section = [x: number, y: number, z: number, chord: number, thick: number, angle: number];

/** A plane of a wing between two sections. The far car gets a flat one. */
export function plane(m: Mesh, detail: Detail, top: Mat, under: Mat, root: Section, tip: Section): void {
  const outline: Pt[] = detail === 'near' ? [[0, 0], [0.1, 0.55], [0.4, 0.62], [1, 0.06], [1, -0.06], [0.45, -0.38], [0.1, -0.38]] : [[0, 0.3], [1, 0.06], [1, -0.06], [0, -0.3]];
  const ends = [root, tip].map(([x, y, z, chord, thick, angle]) =>
    outline.map(([a, b]): P => [x, y + a * chord * Math.sin(angle) + b * thick * Math.cos(angle), z - a * chord * Math.cos(angle) + b * thick * Math.sin(angle)]));
  const uppers = detail === 'near' ? 3 : 1;
  /** Between the front and the back edge, inside the plane. */
  const middle = [...ends[0], ...ends[1]].reduce((s, p) => s.map((v, k) => v + p[k] / (2 * outline.length)) as P, [0, 0, 0] as P);
  outline.forEach((_, k) => {
    const n = (k + 1) % outline.length;
    m.face(k < uppers ? top : under, [ends[0][k], ends[0][n], ends[1][n], ends[1][k]], { from: middle });
  });
  m.face(under, ends[1], { dir: [1, 0, 0] });
}

/** The skin between rows of points that run from the bottom, round the outside, to the top; front to rear. */
export function loft(m: Mesh, mat: Mat, rows: P[][]) {
  const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let i = 1; i < rows.length; i++)
    for (let k = 1; k < rows[i].length; k++) {
      const [a, b, c, d] = [rows[i - 1][k - 1], rows[i][k - 1], rows[i][k], rows[i - 1][k]];
      const tris: [P, P, P][] = far(a, c) <= far(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      for (const t of tris) m.tri(mat, ...t, { dir: normalOf(t) });
    }
}
/** A row across the car at one place along it. */
export const across = (z: number, pts: Pt[]): P[] => pts.map(([x, y]) => [x, y, z]);

/** A bent sheet: rows of points, and what to add to each for its other side. Far away it has no edges. */
export function sheet(m: Mesh, near: boolean, mat: Mat, rows: P[][], thick: P, back: Mat = mat) {
  const r = rows;
  const other = (p: P): P => [p[0] + thick[0], p[1] + thick[1], p[2] + thick[2]];
  const away: P = [-thick[0], -thick[1], -thick[2]];
  for (let i = 1; i < r.length; i++)
    for (let k = 1; k < r[i].length; k++) {
      const q = [r[i - 1][k - 1], r[i][k - 1], r[i][k], r[i - 1][k]];
      m.face(mat, q, { dir: away });
      m.face(back, near ? q.map(other) : q, { dir: thick });
    }
  if (!near) return;
  const last = r.length - 1;
  const rim = [...r[0], ...r.slice(1).map((x) => x[x.length - 1]), ...r[last].slice(0, -1).reverse(), ...r.slice(1, -1).map((x) => x[0]).reverse()];
  const c = rim.reduce((s, p): P => [s[0] + p[0] / rim.length, s[1] + p[1] / rim.length, s[2] + p[2] / rim.length], [0, 0, 0] as P);
  rim.forEach((p, i) => {
    const n = rim[(i + 1) % rim.length];
    // No edge down the middle of the car.
    if (p[0] === 0 && n[0] === 0) return;
    m.face(mat, [p, n, other(n), other(p)], { from: c });
  });
}
/** A wing's blade from the middle outwards: at each x its [z, y] from front to rear. */
export type Span = [x: number, ...chord: Pt[]];
export function blade(m: Mesh, near: boolean, spans: Span[], thick = 0.01, top: Mat = 'Paint2', under: Mat = 'Trim') {
  const pick = near ? spans : [spans[0], ...spans.slice(1, -1).filter((_, i) => i % 2), spans[spans.length - 1]];
  sheet(m, near, top, pick.map(([x, ...c]) => (near ? c : [c[0], c[c.length - 1]]).map(([z, y]): P => [x, y, z])), [0, -thick, 0], under);
}

/** An upright plate along the car: its outline as [z, y], how far out it stands, and which way is out. */
export function upright(m: Mesh, detail: Detail, mat: Mat, x: number, shape: Pt[], thick = 0.016): void {
  // In fans round the middle, so that the outline may be hollow a little.
  const c: Pt = [shape.reduce((s, p) => s + p[0], 0) / shape.length, shape.reduce((s, p) => s + p[1], 0) / shape.length];
  shape.forEach((p, i) => {
    const q = shape[(i + 1) % shape.length];
    for (const s of [1, -1] as const) m.tri(mat, [x + (s * thick) / 2, c[1], c[0]], [x + (s * thick) / 2, p[1], p[0]], [x + (s * thick) / 2, q[1], q[0]], { dir: [s, 0, 0] });
    if (detail === 'near') m.face(mat, [[x - thick / 2, p[1], p[0]], [x + thick / 2, p[1], p[0]], [x + thick / 2, q[1], q[0]], [x - thick / 2, q[1], q[0]]], { from: [x, c[1], c[0]] });
  });
}

export function box(m: Mesh, mat: Mat, [x, y, z]: P, [w, h, l]: P): void {
  const end = (dz: number): P[] => [[x - w, y - h, z + dz], [x + w, y - h, z + dz], [x + w, y + h, z + dz], [x - w, y + h, z + dz]];
  m.hexa(mat, [...end(l), ...end(-l)]);
}

/** The rods, and the upright with its brake duct inside each wheel. The far car keeps the thickest rods only. */
export function suspension(m: Mesh, detail: Detail, { rods, front, rear, duct: [high, long] }: Pick<Era, 'rods' | 'front' | 'rear' | 'duct'>): void {
  if (detail === 'far') {
    for (const [a, b] of rods.filter(([, , deep], i) => deep === undefined && i % 2 === 0)) m.face('Trim', [[a[0], a[1], a[2] + 0.03], [b[0], b[1], b[2] + 0.03], [b[0], b[1], b[2] - 0.03], [a[0], a[1], a[2] - 0.03]], { dir: [0, 1, 0] });
    return;
  }
  for (const [a, b, deep, thick] of rods) rod(m, 'Trim', a, b, deep, thick);
  for (const axle of [front, rear]) box(m, 'Dark', [axle.x - axle.halfWidth - 0.005, axle.radius - 0.02, axle.z], [0.03, high, long]);
}

/** A tyre, a slick unless its axle has grooves, with its outside towards +X: a high wall and a deep dark dish with spokes. */
export function wheel(detail: Detail, { radius: R, halfWidth: w, rim: r, grooves = 0, spokes = 5, letters = false, bands = false, cover = false }: Axle): Mesh {
  const m = new Mesh();
  const near = detail === 'near';
  const n = near ? 24 : 10;
  const at = (x: number, q: number, k: number): P => [x, q * Math.cos((2 * Math.PI * k) / n), q * Math.sin((2 * Math.PI * k) / n)];
  /** From the inside, over the tread, to the hub: [x, radius, material up to the next, which way it looks]. */
  type Ring = [x: number, radius: number, mat: Mat, look: 'out' | 'in' | 'left' | 'right'];
  const rings: Ring[] = near
    ? [
        [-w + 0.03, 0, 'Dark', 'right'],
        [-w + 0.03, r - 0.01, 'Dark', 'in'],
        [-w + 0.004, r, 'Tyre', 'right'],
        [-w, R - 0.06, 'Tyre', 'right'],
        [-w + 0.022, R - 0.012, 'Tyre', 'out'],
        [-w + 0.05, R, 'Tyre', 'out'],
        ...Array.from({ length: grooves }, (_, i) => -w + 0.05 + ((2 * w - 0.1) * (i + 1)) / (grooves + 1)).flatMap((x): Ring[] => [[x - 0.008, R, 'Dark', 'out'], [x + 0.008, R, 'Tyre', 'out']]),
        [w - 0.05, R, 'Tyre', 'out'],
        [w - 0.022, R - 0.012, 'Tyre', 'out'],
        [w, R - 0.06, 'Tyre', 'left'],
        [w - 0.004, r, 'Rim', 'left'],
        [w - 0.012, r - 0.014, 'Rim', 'in'],
        ...(cover
          ? ([[w - 0.03, r - 0.018, 'Rim', 'left'], [w - 0.014, r - 0.05, 'Rim', 'left'], [w - 0.03, 0.075, 'Dark', 'left'], [w - 0.055, 0.045, 'Dark', 'left'], [w - 0.055, 0, 'Dark', 'left']] satisfies Ring[])
          : ([[w - 0.085, r - 0.026, 'Dark', 'left'], [w - 0.095, 0, 'Dark', 'left']] satisfies Ring[])),
      ]
    : [[-w, 0, 'Dark', 'right'], [-w, r, 'Tyre', 'right'], [-w, R, 'Tyre', 'out'], [w, R, 'Tyre', 'left'], [w, r, 'Rim', 'left'], [w, 0, 'Rim', 'left']];
  for (let i = 1; i < rings.length; i++) {
    const [[x0, q0, mat, look], [x1, q1]] = [rings[i - 1], rings[i]];
    for (let k = 0; k < n; k++) {
      const quad = [at(x0, q0, k), at(x1, q1, k), at(x1, q1, k + 1), at(x0, q0, k + 1)];
      const [, y, z] = at(0, 1, k + 0.5);
      m.face(mat, quad, { dir: look === 'left' ? [1, 0, 0] : look === 'right' ? [-1, 0, 0] : look === 'out' ? [0, y, z] : [0, -y, -z] });
    }
  }
  if (!near) return m;
  if (letters) {
    // Blocks for letters: the maker's name above the rim, a shorter one below it.
    const [low, high] = cover ? [r + 0.022, r + 0.046] : [r + 0.034, r + 0.066];
    const wall = (q: number) => w - 0.004 + (0.004 * (q - r)) / (R - 0.06 - r) + 0.0015;
    const block = (a: number, wide: number) => m.face('Lettering', [[low, a - wide], [high, a - wide], [high, a + wide], [low, a + wide]].map(([q, turn]): P => [wall(q), q * Math.cos(turn), q * Math.sin(turn)]), { dir: [1, 0, 0] });
    for (let k = 0; k < 8; k++) block((k - 3.5) * 0.17, 0.062);
    for (let k = 0; k < 5; k++) block(Math.PI + (k - 2) * 0.17, 0.062);
    // On the low tyres of the 2020s a stripe joins the two words on either side.
    if (cover) for (const s of [1, -1]) for (let k = 0; k < 5; k++) block(s * (1.05 + k * 0.29), 0.146);
  }
  if (bands)
    for (const middle of [Math.PI * 0.48, Math.PI * 1.52])
      for (let k = -3; k < 3; k++) {
        const [a, b] = [middle + k * 0.16, middle + (k + 1) * 0.16];
        const [low, high] = [r + 0.044, r + 0.062];
        const wall = (q: number) => w - 0.004 + (0.004 * (q - r)) / (R - 0.06 - r) + 0.0015;
        m.face('Lettering', [[low, a], [high, a], [high, b], [low, b]].map(([q, turn]): P => [wall(q), q * Math.cos(turn), q * Math.sin(turn)]), { dir: [1, 0, 0] });
      }
  const face = w - 0.05;
  if (cover) {
    // Small holes round the cover, and the nut in its middle.
    const p = (x: number, q: number, a: number): P => [x, q * Math.cos(a), q * Math.sin(a)];
    for (let k = 0; k < 10; k++) {
      const a = (2 * Math.PI * k) / 10;
      m.face('Dark', [p(w - 0.0125, r - 0.062, a), p(w - 0.0125, r - 0.071, a + 0.055), p(w - 0.0125, r - 0.08, a), p(w - 0.0125, r - 0.071, a - 0.055)], { dir: [1, 0, 0] });
    }
    for (let k = 0; k < 6; k++) {
      const [a, b] = [(k * Math.PI) / 3, ((k + 1) * Math.PI) / 3];
      m.face('Steel', [p(w - 0.055, 0.03, a), p(w - 0.055, 0.03, b), p(w - 0.02, 0.022, b), p(w - 0.02, 0.022, a)], { from: [0, 0, 0] });
      m.tri('Steel', [w - 0.02, 0, 0], p(w - 0.02, 0.022, a), p(w - 0.02, 0.022, b), { dir: [1, 0, 0] });
    }
    return m;
  }
  for (let s = 0; s < spokes; s++) {
    const a = (2 * Math.PI * s) / spokes;
    const p = (x: number, q: number, turn: number): P => [x, q * Math.cos(a + turn), q * Math.sin(a + turn)];
    const [i0, i1, o0, o1] = [p(face, 0.045, -3 / spokes), p(face, 0.045, 3 / spokes), p(face - 0.02, r - 0.024, -0.85 / spokes), p(face - 0.02, r - 0.024, 0.85 / spokes)];
    m.face('Rim', [i0, o0, o1, i1], { dir: [1, 0, 0] });
    const middle = mix(mix(i0, i1, 0.5), mix(o0, o1, 0.5), 0.5);
    const behind = (q: P): P => [q[0] - 0.03, q[1], q[2]];
    for (const [q, t] of [[i0, o0], [i1, o1]]) m.face('Rim', [q, t, behind(t), behind(q)], { from: middle });
  }
  const hub = (x: number, q: number, k: number): P => [x, q * Math.cos((k * Math.PI) / 4), q * Math.sin((k * Math.PI) / 4)];
  for (let k = 0; k < 8; k++) {
    m.face('Rim', [hub(face - 0.02, 0.056, k), hub(face - 0.02, 0.056, k + 1), hub(face + 0.006, 0.05, k + 1), hub(face + 0.006, 0.05, k)], { from: [0, 0, 0] });
    m.tri('Rim', [face + 0.006, 0, 0], hub(face + 0.006, 0.05, k), hub(face + 0.006, 0.05, k + 1), { dir: [1, 0, 0] });
    m.face('Steel', [hub(face + 0.006, 0.026, k), hub(face + 0.006, 0.026, k + 1), hub(face + 0.03, 0.02, k + 1), hub(face + 0.03, 0.02, k)], { from: [0, 0, 0] });
    m.tri('Steel', [face + 0.03, 0, 0], hub(face + 0.03, 0.02, k), hub(face + 0.03, 0.02, k + 1), { dir: [1, 0, 0] });
  }
  return m;
}

/** The driver, deep in the car: the helmet every open car here shares, so that the same helmet paint fits, shoulders, arms and a small wheel. */
export function driver(m: Mesh, detail: Detail, seat: Seat): void {
  const { x, y, z } = seat;
  helmet(m, detail === 'near', [x, y, z]);
  const [s, t] = [y - 0.145, y - 0.34];
  m.hexa('Trim', [[x - 0.12, s, z + 0.03], [x + 0.12, s, z + 0.03], [x + 0.12, s, z - 0.09], [x - 0.12, s, z - 0.09], [x - 0.19, t, z + 0.12], [x + 0.19, t, z + 0.12], [x + 0.19, t, z - 0.1], [x - 0.19, t, z - 0.1]]);
  if (detail === 'far') return;
  for (const d of [1, -1]) {
    m.hexa('Trim', [[x + d * 0.19, y - 0.2, z + 0.05], [x + d * 0.11, y - 0.18, z + 0.05], [x + d * 0.11, y - 0.28, z + 0.05], [x + d * 0.19, y - 0.3, z + 0.05], [x + d * 0.13, y - 0.17, z + 0.37], [x + d * 0.07, y - 0.17, z + 0.37], [x + d * 0.07, y - 0.23, z + 0.37], [x + d * 0.13, y - 0.23, z + 0.37]]);
    // The belts.
    m.face('Accent', [[x + d * 0.045, s + 0.004, z + 0.025], [x + d * 0.095, s + 0.004, z + 0.025], [x + d * 0.1, t + 0.05, z + 0.105], [x + d * 0.05, t + 0.05, z + 0.105]], { dir: [0, 0.3, 1] });
  }
  box(m, 'Dark', [x, y - 0.19, z + 0.4], [0.13, 0.055, 0.016]);
}

/**
 * The halo, the bar over the driver's head: a hoop round the cockpit that ends in two feet behind the driver, and a strut in front. The
 * left half, like the bodywork. It is placed by the seat alone; the strut and the feet run on into the body, 9 and 2 cm below the seat.
 */
export function halo(m: Mesh, detail: Detail, { x, y, z }: Seat, mat: Mat = 'Paint2'): void {
  const near = detail === 'near';
  const path: P[] = [[0, 0.176, 0.42], [0.105, 0.178, 0.397], [0.21, 0.174, 0.312], [0.28, 0.16, 0.17], [0.306, 0.132, -0.02], [0.303, 0.075, -0.18], [0.285, -0.02, -0.28]];
  const pts = (near ? path : path.filter((_, i) => i % 2 === 0)).map(([a, b, c]): P => [x + a, y + b, z + c]);
  const rings = pts.map((p, i): P[] => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    // The two halves meet in the middle without a kink.
    const along = i ? unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) : ([1, 0, 0] as P);
    const side = unit(cross([0, 1, 0], along));
    const up = cross(along, side);
    return (near ? [0, 60, 120, 180, 240, 300] : [0, 90, 180, 270]).map((turn) => {
      const [c, s] = [Math.cos((turn * Math.PI) / 180) * 0.036, Math.sin((turn * Math.PI) / 180) * 0.03];
      return p.map((v, k) => v + side[k] * c + up[k] * s) as P;
    });
  });
  for (let i = 1; i < rings.length; i++) {
    const from = mix(pts[i - 1], pts[i], 0.5);
    rings[i].forEach((_, k) => {
      const n = (k + 1) % rings[i].length;
      m.face(mat, [rings[i - 1][k], rings[i - 1][n], rings[i][n], rings[i][k]], { from });
    });
  }
  const strut = (h: number, ahead: number, wide: number, long: number): P[] => ([[0, long], [wide, 0], [wide * 0.7, -long], [0, -long]] as Pt[]).map(([a, b]) => [x + a, y + h, z + ahead + b]);
  const [foot, head] = [strut(-0.09, 0.74, 0.032, 0.06), strut(0.17, 0.425, 0.016, 0.032)];
  for (let k = 0; k < 3; k++) m.face(mat, [foot[k], foot[k + 1], head[k + 1], head[k]], { from: [x, y + 0.04, z + 0.58] });
}

/** The finished car: the whole body, and the wheels in their era's places. */
export function assemble(body: Mesh, detail: Detail, { front, rear, rims = 'dark' }: Pick<Era, 'front' | 'rear' | 'rims'>): Node[] {
  const [f, r] = [front, rear].map((axle) => {
    const m = wheel(detail, axle);
    if (rims === 'silver') for (const t of m.tris) if (t.mat === 'Rim') t.mat = 'Steel';
    return m;
  });
  return [
    { name: 'Body', mesh: body },
    { name: 'Wheel_FL', mesh: f, at: [front.x, front.radius, front.z] },
    { name: 'Wheel_FR', mesh: f, at: [-front.x, front.radius, front.z], turned: true },
    { name: 'Wheel_RL', mesh: r, at: [rear.x, rear.radius, rear.z] },
    { name: 'Wheel_RR', mesh: r, at: [-rear.x, rear.radius, rear.z], turned: true },
  ];
}
