import { curve, type Line } from '../lmp900/body';
import { Mesh, mix, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { across, assemble, blade, driver, loft, rod, suspension, upright, type Span } from '../single-seater/parts';
import type { Seat } from '../lmp900/chassis';
import type { Kit, R500Era } from './eras';

/** What the R500 cars of every era share. Most parts come from the single seaters (../single-seater/parts.ts). */

/** Lines along the car as functions of z. */
export const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
/** The points of a row that the far car keeps. */
export const thin = (near: boolean, row: P[], keep: number[]) => (near ? row : keep.map((i) => row[i]));

/** A flat black plate, of [x, z] corners from above. */
export function slab(m: Mesh, near: boolean, pts: Pt[], y: number, thick: number, mat: Mat = 'Trim'): void {
  const p = pts.map(([x, z]): P => [x, y, z]);
  if (near) m.plate(mat, p, [0, thick, 0]);
  else m.face(mat, p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
}

/** The diffuser: a ramp from z0 to z1, up to `top`, with fences. */
export function diffuser(m: Mesh, near: boolean, half: number, z0: number, z1: number, top: number, fences: number[]): void {
  m.face('Dark', [[0, 0.05, z0], [half, 0.05, z0], [half, top, z1], [0, top, z1]], { dir: [0, -1, -0.4] });
  m.face('Trim', [[0, 0.067, z0], [half, 0.067, z0], [half, top + 0.014, z1], [0, top + 0.014, z1]], { dir: [0, 1, 0.3] });
  m.face('Trim', [[0, top, z1], [half, top, z1], [half, top + 0.014, z1], [0, top + 0.014, z1]], { dir: [0, 0, -1] });
  for (const x of near ? fences : fences.slice(-1)) upright(m, near ? 'near' : 'far', 'Trim', x, [[z0, 0.05], [z1, 0.09], [z1, top + 0.02], [z0, 0.085]], 0.012);
}

/** An open roll hoop: [half width, height, front, back] from the foot to the top, and how thick it is. */
export function hoop(m: Mesh, near: boolean, path: [x: number, y: number, front: number, back: number][], thick: number): void {
  const pick = near ? path : path.filter((_, i) => i % 2 === 0);
  const last = pick.length - 1;
  const inner = pick.map(([x, y], i): Pt => {
    const [a, b] = [pick[Math.max(0, i - 1)], pick[Math.min(last, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return i === last ? [0, y - thick] : [x - (thick * (b[1] - a[1])) / l, y + (thick * (b[0] - a[0])) / l];
  });
  for (let i = 1; i <= last; i++) {
    const at = (k: number, end: 2 | 3, inside = false): P => (inside ? [Math.max(0, inner[k][0]), inner[k][1], pick[k][end]] : [pick[k][0], pick[k][1], pick[k][end]]);
    const out: P = [pick[i][1] - pick[i - 1][1], pick[i - 1][0] - pick[i][0], 0];
    m.face('Paint', [at(i - 1, 2), at(i, 2), at(i, 3), at(i - 1, 3)], { dir: out });
    m.face('Dark', [at(i - 1, 2, true), at(i, 2, true), at(i, 3, true), at(i - 1, 3, true)], { dir: [-out[0], -out[1], 0] });
    for (const [end, d] of [[2, 1], [3, -1]] as const) m.face('Paint', [at(i - 1, end), at(i, end), at(i, end, true), at(i - 1, end, true)], { dir: [0, 0, d] });
  }
}

/** A tall air scoop, as rows of [z, half width, foot, top] from its round mouth back into the engine cover. */
export function scoop(m: Mesh, near: boolean, rows: [z: number, wide: number, foot: number, top: number][], front: number): void {
  const row = ([z, w, foot, top]: (typeof rows)[number]): P[] => across(z, near ? [[w * 0.94, foot], [w, top - w * 0.95], [w * 0.8, top - w * 0.42], [w * 0.42, top - w * 0.1], [0, top]] : [[w, foot], [w, top - w * 0.8], [0, top]]);
  loft(m, 'Paint', rows.map(row));
  // The mouth: a round lip round a dark hole.
  const [, w, , top] = rows[0];
  const ring = Array.from({ length: near ? 9 : 5 }, (_, i): Pt => { const a = (Math.PI * i) / (near ? 8 : 4) - Math.PI / 2; return [Math.cos(a) * w, top - w * 1.08 + Math.sin(a) * w * 1.08]; });
  const at = (s: number, z: number) => ring.map(([x, y]): P => [x * s, top - w * 1.08 + (y - top + w * 1.08) * s, z]);
  const [back, lip, hole, deep] = [at(1, rows[0][0]), at(0.97, front), at(0.8, front + 0.004), at(0.74, front - 0.05)];
  for (let i = 1; i < ring.length; i++) {
    const out: P = [ring[i][0] + ring[i - 1][0], ring[i][1] + ring[i - 1][1] - 2 * (top - w * 1.08), 0];
    m.face('Paint', [back[i - 1], back[i], lip[i], lip[i - 1]], { dir: out });
    m.face('Paint', [lip[i - 1], lip[i], hole[i], hole[i - 1]], { dir: [0, 0, 1] });
    if (near) m.face('Dark', [hole[i - 1], hole[i], deep[i], deep[i - 1]], { dir: [-out[0], -out[1], 0] });
  }
  m.face('Dark', near ? deep : hole, { dir: [0, 0, 1] });
  // What stands under the mouth.
  m.face('Paint', [[0, rows[0][2], rows[0][0]], [w * 0.94, rows[0][2], rows[0][0]], [w, top - w * 1.08, rows[0][0]], [0, top - w * 1.08, rows[0][0]]], { dir: [0, 0, 1] });
}

/** An air intake like an arch over the driver's head, with the mouth right down to the headrest. Rows of [z, foot's half width, foot, top], front to rear. */
export function arch(m: Mesh, near: boolean, rows: [z: number, wide: number, foot: number, top: number][]): void {
  const shape: Pt[] = near ? [[1, 0], [0.88, 0.42], [0.72, 0.72], [0.45, 0.93], [0, 1]] : [[1, 0], [0.78, 0.65], [0, 1]];
  const row = ([z, w, foot, top]: (typeof rows)[number], s = 1): P[] => shape.map(([x, y]): P => [x * w * s, foot + (top - foot) * y * (s < 1 ? s + 0.07 : 1), z]);
  loft(m, 'Paint', rows.map((r) => row(r)));
  const [z, w, foot, top] = rows[0];
  const [out, hole, deep] = [row(rows[0]), row([z + 0.003, w, foot, top], 0.76), row([z - 0.16, w, foot, top], 0.7)];
  for (let i = 1; i < out.length; i++) {
    m.face('Paint', [out[i - 1], out[i], hole[i], hole[i - 1]], { dir: [0, 0, 1] });
    if (near) m.face('Dark', [hole[i - 1], hole[i], deep[i], deep[i - 1]], { from: [out[i][0] * 2 + 0.01, out[i][1] * 2 - foot, z] });
  }
  m.face('Dark', near ? [[0, foot, z - 0.16], ...deep] : [[0, foot, z + 0.003], ...hole], { dir: [0, 0, 1] });
}

/** A mirror on a stalk: its foot on the bodywork, and the middle of the glass. */
export function mirrorOn(m: Mesh, near: boolean, foot: P, [x, y, z]: P, [w, h]: [number, number] = [0.085, 0.032]): void {
  const end = (dz: number, s: number): P[] => [[x - w * s, y - h * s, z + dz], [x + w * s, y - h * s, z + dz], [x + w * s, y + h * s, z + dz], [x - w * s, y + h * s, z + dz]];
  if (near) rod(m, 'Trim', foot, [x, y - h * 0.7, z + 0.04], 0.018, 0.008);
  m.hexa('Paint2', [...end(0.085, 0.65), ...end(0, 1)]);
  if (near) m.face('Dark', end(-0.003, 0.86), { dir: [0, 0, -1] });
}

/** The low clear screen in front of the driver: the left half, by its foot from the middle outwards. */
export function screen(m: Mesh, foot: P[], height: number): void {
  const top = foot.map(([x, y, z], i): P => [x * 0.96, y + height * (i === foot.length - 1 ? 0.35 : 1), z - height * 0.7]);
  for (let i = 1; i < foot.length; i++) for (const s of [1, -1]) m.face('Glass', [foot[i - 1], foot[i], top[i], top[i - 1]], { dir: [foot[i][0] * s, 0.2 * s, 0.6 * s] });
}

/** One wing's plane and the plates at its ends. */
export interface WingSet {
  planes: { spans: Span[]; thick?: number; top?: Mat }[];
  /** Upright plates: how far out, and the outline as [z, y]. */
  plates: { x: number; shape: Pt[]; thick?: number; mat?: Mat }[];
}
export function wing(m: Mesh, near: boolean, { planes, plates }: WingSet): void {
  for (const { spans, thick = 0.014, top = 'Paint2' } of planes) blade(m, near, spans, thick, top, 'Trim');
  for (const { x, shape, thick = 0.014, mat = 'Paint2' } of plates) upright(m, near ? 'near' : 'far', mat, x, shape, thick);
}

/** The skin of a sidepod's front: a thin painted lip round a dark mouth that runs in. `lip` goes round from the lower inside corner. */
export function mouth(m: Mesh, near: boolean, lip: P[], edge: number, deep: number): void {
  const c = lip.reduce((s, p) => s.map((v, k) => v + p[k] / lip.length) as P, [0, 0, 0] as P);
  const hole = lip.map((p) => mix(p, c, edge));
  lip.forEach((p, i) => {
    const j = (i + 1) % lip.length;
    m.face('Paint', [p, lip[j], hole[j], hole[i]], { dir: [0, 0, 1] });
    if (!near) return;
    const back = (q: P): P => [q[0] * 0.92 + c[0] * 0.08, q[1] * 0.92 + c[1] * 0.08, c[2] - deep];
    m.face('Dark', [hole[i], hole[j], back(hole[j]), back(hole[i])], { from: mix(hole[i], hole[j], 0.5).map((v, k) => 2 * v - c[k]) as P });
  });
  m.face('Dark', near ? hole.map((q): P => [q[0] * 0.92 + c[0] * 0.08, q[1] * 0.92 + c[1] * 0.08, c[2] - deep]) : hole, { dir: [0, 0, 1] });
}

/** The gearbox and the crash structure behind it, with a rain light. */
export function tail(m: Mesh, z0: number, z1: number, high: number): void {
  m.hexa('Trim', [[0, 0.14, z0], [0.12, 0.14, z0], [0.1, high, z0], [0, high + 0.02, z0], [0, 0.23, z1], [0.055, 0.23, z1], [0.055, 0.34, z1], [0, 0.34, z1]]);
  m.face('Taillight', [[0, 0.25, z1 - 0.003], [0.036, 0.25, z1 - 0.003], [0.036, 0.32, z1 - 0.003], [0, 0.32, z1 - 0.003]], { dir: [0, 0, -1] });
}

/** The finished car: both halves, the driver, and the wheels, which are covered on ovals. */
export function finish(half: Mesh, detail: Detail, kit: Kit, era: R500Era, seat: Seat, more?: (whole: Mesh) => void): Node[] {
  suspension(half, detail, era);
  const m = half.mirrored();
  driver(m, detail, seat);
  more?.(m);
  const axle = (a: R500Era['front']) => (kit === 'oval' ? { ...a, cover: true } : a);
  return assemble(m, detail, { front: axle(era.front), rear: axle(era.rear), rims: kit === 'oval' ? 'silver' : (era.rims ?? 'dark') });
}
export { across };

/** An upright box with a bent front and back edge, from x0 out to x1: rows of [y, front, back] from its foot to its top. */
export function slabBox(m: Mesh, mat: Mat, x0: number, x1: number, rows: [y: number, front: number, back: number][]): void {
  for (let i = 1; i < rows.length; i++) {
    const [[a, af, ab], [b, bf, bb]] = [rows[i - 1], rows[i]];
    for (const [x, d] of [[x0, -1], [x1, 1]] as const) m.face(mat, [[x, a, af], [x, a, ab], [x, b, bb], [x, b, bf]], { dir: [d, 0, 0] });
    m.face(mat, [[x0, a, af], [x1, a, af], [x1, b, bf], [x0, b, bf]], { dir: [0, (af - bf) / (b - a), 1] });
    m.face(mat, [[x0, a, ab], [x1, a, ab], [x1, b, bb], [x0, b, bb]], { dir: [0, (bb - ab) / (b - a), -1] });
  }
  for (const [[y, f, b], d] of [[rows[0], -1], [rows[rows.length - 1], 1]] as const) m.face(mat, [[x0, y, f], [x1, y, f], [x1, y, b], [x0, y, b]], { dir: [0, d, 0] });
}

/**
 * The tall clear screen of the 2020s round the cockpit, the left half: from its foot up to the frame's lower edge, the frame, and the open
 * top inside it. Each line runs from the middle in front round to the rear; all four have the same number of points.
 */
export function aeroscreen(m: Mesh, near: boolean, foot: P[], low: P[], high: P[], rim: P[]): void {
  const keep = <T,>(l: T[]) => (near ? l : l.filter((_, i) => i % 2 === 0));
  const [f, l, h, r] = [foot, low, high, rim].map(keep);
  const inside: P = [0, 0.7, 0];
  for (let i = 1; i < f.length; i++) {
    m.face('Screen', [f[i - 1], f[i], l[i], l[i - 1]], { from: inside });
    m.face('Paint', [l[i - 1], l[i], h[i], h[i - 1]], { from: inside });
    m.face('Paint', [h[i - 1], h[i], r[i], r[i - 1]], { dir: [0, 1, 0] });
    // The dark underside of the frame, down to the glass.
    m.face('Trim', [r[i - 1], r[i], l[i], l[i - 1]], { dir: [-r[i][0] - r[i - 1][0], -0.4, -r[i][2]] });
  }
}
