import { mix, type Detail, type Mat, type Mesh, type P, type Pt } from '../mesh';

/** Parts that several LMP900 cars use, each with its own numbers. The driver sits left or right of the middle, so these work on the whole car. */

/** A round shape in a view, for lamps. */
export const disc = (x: number, y: number, r: number, n = 10, squash = 1): Pt[] => Array.from({ length: n }, (_, k) => [x + r * squash * Math.cos((2 * Math.PI * (k + 0.5)) / n), y + r * Math.sin((2 * Math.PI * (k + 0.5)) / n)]);

/** The same shape on the right of the car. */
export const mirror = (shape: Pt[]): Pt[] => shape.map(([x, y]): Pt => [-x, y]);

/** An open cockpit: a dark hole in the middle part, [x, z] corners from above. */
export function cockpit(m: Mesh, detail: Detail, shape: Pt[], zone: (p: P) => boolean, depth = 0.33) {
  const cut = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape, zone };
  if (detail === 'near') m.inlay({ ...cut, depth });
  else m.sticker({ ...cut, depth: 0.004 });
}

/** Across a hump, at one place along the car: the middle, half the width at the foot and at the shoulder, and the heights. */
export interface HumpRow {
  z: number;
  x: number;
  foot: number;
  shoulder: number;
  base: number;
  top: number;
}

/** The fairing behind the driver's head, from the roll hoop back to the deck. */
export function hump(m: Mesh, detail: Detail, rows: HumpRow[], mat: Mat = 'Paint') {
  const near = detail === 'near';
  const line = near ? rows : rows.filter((_, i) => i % 2 === 0 || i === rows.length - 1);
  const across = ({ z, x, foot, shoulder, base, top }: HumpRow): P[] => {
    const h = top - base;
    const half: Pt[] = near ? [[foot, 0], [foot * 0.45 + shoulder * 0.55, 0.5], [shoulder, 0.84], [shoulder * 0.5, 0.97]] : [[foot, 0], [shoulder, 0.86]];
    return [...half.map(([d, t]): P => [x + d, base + h * t, z]), [x, top, z], ...half.map(([d, t]): P => [x - d, base + h * t, z]).reverse()];
  };
  const pts = line.map(across);
  for (let i = 1; i < pts.length; i++)
    for (let k = 1; k < pts[i].length; k++) m.face(mat, [pts[i - 1][k - 1], pts[i][k - 1], pts[i][k], pts[i - 1][k]], { from: [line[i].x, Math.min(line[i].base, line[i - 1].base) - 0.3, (line[i].z + line[i - 1].z) / 2] });
  const [face] = pts;
  m.face(mat, face, { dir: [0, 0, 1] });
  m.face(mat, pts[pts.length - 1], { dir: [0, 0, -1] });
  // The roll hoop is the front edge of the fairing: inside it is dark.
  const { z, x, foot, shoulder, base, top } = rows[0];
  const h = top - base;
  m.face('Dark', [[x + foot * 0.78, base], [x + shoulder * 0.66, base + h * 0.76], [x + shoulder * 0.3, base + h * 0.89], [x - shoulder * 0.3, base + h * 0.89], [x - shoulder * 0.66, base + h * 0.76], [x - foot * 0.78, base]].map(([a, b]): P => [a, b, z + 0.004]), { dir: [0, 0, 1] });
}

/** A low clear screen round the front of an open cockpit. The points are its foot; the height is the same all round. */
export function screen(m: Mesh, foot: P[], height: number, lean = 0.5) {
  const top = foot.map(([x, y, z]): P => [x * 0.97, y + height, z - height * lean]);
  for (let i = 1; i < foot.length; i++) for (const s of [1, -1]) m.face('Glass', [foot[i - 1], foot[i], top[i], top[i - 1]].map(([x, y, z]): P => [x, y, z - (s > 0 ? 0 : 0.006)]), { dir: [((foot[i - 1][0] + foot[i][0]) / 2) * 2 * s, 0.1, 0.4 * s] });
}

/** An air scoop that stands on the bodywork with its mouth to the front, on the left or on both sides. */
export function scoop(m: Mesh, { x, z, y, w, h, length, sides = [1, -1] }: { x: number; z: number; y: number; w: number; h: number; length: number; sides?: (1 | -1)[] }) {
  for (const s of sides) {
    const at = (dx: number, dy: number, dz: number): P => [s * (x + dx), y + dy, z + dz];
    const mouth = [at(-w, -0.03, 0), at(w, -0.03, 0), at(w * 0.75, h, -0.05), at(-w * 0.75, h, -0.05)];
    m.hexa('Paint', [...mouth, at(-w * 0.6, -0.04, -length), at(w * 0.6, -0.04, -length), at(w * 0.35, h * 0.1, -length), at(-w * 0.35, h * 0.1, -length)]);
    m.face('Dark', [at(-w * 0.75, 0.0, 0.003), at(w * 0.75, 0.0, 0.003), at(w * 0.55, h * 0.84, -0.038), at(-w * 0.55, h * 0.84, -0.038)], { dir: [0, 0, 1] });
  }
}

/** Round pipes out of the tail. */
export function pipes(m: Mesh, detail: Detail, at: P[], r = 0.045) {
  const n = 8;
  for (const [x, y, z] of detail === 'near' ? at : []) {
    const ring = (k: number, q: number, dz: number): P => [x + q * Math.cos((2 * Math.PI * k) / n), y + q * Math.sin((2 * Math.PI * k) / n), z + dz];
    for (let k = 0; k < n; k++) {
      m.face('Steel', [ring(k, r, 0.1), ring(k + 1, r, 0.1), ring(k + 1, r, 0), ring(k, r, 0)], { from: [x, y, z + 0.05] });
      m.face('Steel', [ring(k, r * 0.78, 0), ring(k, r, 0), ring(k + 1, r, 0), ring(k + 1, r * 0.78, 0)], { dir: [0, 0, -1] });
      m.tri('Dark', [x, y, z + 0.012], ring(k, r * 0.8, 0.012), ring(k + 1, r * 0.8, 0.012), { dir: [0, 0, -1] });
    }
  }
}

/** A tube along a line of points, with four sides: roll hoops, stalks and aerials. */
export function tube(m: Mesh, mat: Mat, path: P[], [w, d]: Pt, across: P = [1, 0, 0], along: P = [0, 0, 1]) {
  const ring = (p: P): P[] => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => p.map((v, k) => v + (across[k] * w * a) / 2 + (along[k] * d * b) / 2) as P);
  for (let i = 1; i < path.length; i++) m.hexa(mat, [...ring(path[i - 1]), ...ring(path[i])]);
}

/** A flat roll hoop that stands across the car: an arch of `w` thick tube, `d` deep. */
export function hoop(m: Mesh, detail: Detail, { x, z, half, base, top, w = 0.045, d = 0.07, mat = 'Trim', lean = 0 }: { x: number; z: number; half: number; base: number; top: number; w?: number; d?: number; mat?: Mat; lean?: number }) {
  const n = detail === 'near' ? 8 : 4;
  const arc = (r: number, h: number): P[] => {
    const spring = base + (top - base) * 0.45;
    const on = (y: number, across: number): P => [x + across, y, z - (y - base) * lean];
    return [on(base, r), ...Array.from({ length: n + 1 }, (_, k) => on(spring + (h - spring) * Math.sin((Math.PI * k) / n), r * Math.cos((Math.PI * k) / n))), on(base, -r)];
  };
  const [outer, inner] = [arc(half, top), arc(half - w, top - w)];
  const back = ([a, b, c]: P): P => [a, b, c - d];
  for (let i = 1; i < outer.length; i++) {
    const [o0, o1, i0, i1] = [outer[i - 1], outer[i], inner[i - 1], inner[i]];
    const from = mix(mix(o0, i1, 0.5), back(mix(o1, i0, 0.5)), 0.5);
    m.face(mat, [o0, o1, i1, i0], { dir: [0, 0, 1] });
    m.face(mat, [o0, o1, i1, i0].map(back), { dir: [0, 0, -1] });
    m.face(mat, [o0, o1, back(o1), back(o0)], { from });
    if (detail === 'near') m.face(mat, [i0, i1, back(i1), back(i0)], { from });
  }
}

/** A mirror on a stalk, on both sides of the car. */
export function mirrors(m: Mesh, [x, y, z]: P, foot: P) {
  for (const s of [1, -1]) {
    const at = (a: number, b: number, c: number): P => [s * a, b, c];
    m.hexa('Trim', [at(foot[0] - 0.012, foot[1], foot[2] + 0.02), at(foot[0] + 0.012, foot[1], foot[2] + 0.02), at(foot[0] + 0.012, foot[1], foot[2] - 0.03), at(foot[0] - 0.012, foot[1], foot[2] - 0.03), at(x - 0.012, y, z + 0.02), at(x + 0.012, y, z + 0.02), at(x + 0.012, y, z - 0.03), at(x - 0.012, y, z - 0.03)]);
    const pod = (d: number, h: number, w: number): P[] => [at(x - w, y - h, z + d), at(x + w, y - h, z + d), at(x + w, y + h, z + d), at(x - w, y + h, z + d)];
    m.hexa('Paint2', [...pod(0.06, 0.02, 0.05), ...pod(-0.05, 0.042, 0.085)]);
    m.face('Dark', pod(-0.053, 0.034, 0.075), { dir: [0, 0, -1] });
  }
}
