/**
 * What every painted helmet needs: which point of the helmet each dot of the template shows, sheets to draw on, and the way back
 * to the five panels. A design gives the colour of a point on the helmet itself, so the panels always meet.
 */
import { createCanvas, type SKRSContext2D } from '@napi-rs/canvas';
import { HELMET_SPEC, helmetAlone } from '../car/helmet';

/** In mm from the middle of the helmet: to the driver's left, up, and forwards. */
export type P = [x: number, y: number, z: number];
export type Pt = [number, number];
/** Red, green and blue, or for a colour map how much there is of mark, accent and shade (0 to 255). */
export type Rgb = [number, number, number];
export type Ctx = SKRSContext2D;
export type Design = (p: P) => Rgb;

export const hex = (c: string): Rgb => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as Rgb;
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((v, k) => v + (b[k] - v) * t) as Rgb;
/** 0 below `a`, 1 above `b`. */
export const step = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
export const away = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** What is left of a division, never below 0. */
export const wrap = (v: number, by = 1) => ((v % by) + by) % by;
/** The colours of a map as a sheet wants them, and as a design does: see `recolour` in src/helmetColours.ts. */
export const [GROUND, MARK, ACCENT, SHADE] = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
export const [ground, mark, accent, shade] = [GROUND, MARK, ACCENT, SHADE].map(hex);
/** The same numbers every time, so that a helmet can be painted again. */
export function dice(seed: number): () => number {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}

/** Twice as fine as the template, for smooth edges. */
const FINE = 2;
const { layout } = HELMET_SPEC;
const [W, H] = [layout.width * FINE, layout.height * FINE];
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** For each fine dot of the template, the point of the helmet that it shows, or NaN. */
const place = (() => {
  const place = new Float32Array(W * H * 3).fill(NaN);
  const shell = helmetAlone('near')[0].mesh.tris.filter((t) => t.mat === 'Helmet').map((t) => t.p as P[]);
  for (const p of layout.panels) {
    const depth = new Map<number, number>();
    const at = (q: P) => [(p.x + (dot(q, p.uAxis) - p.u0) * layout.pxPerM) * FINE, (p.y + (dot(q, p.vAxis) - p.v0) * layout.pxPerM) * FINE];
    for (const t of shell) {
      const [a, b, c] = t.map(at);
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(area) < 1e-6) continue;
      for (let y = Math.floor(Math.min(a[1], b[1], c[1])); y <= Math.max(a[1], b[1], c[1]); y++)
        for (let x = Math.floor(Math.min(a[0], b[0], c[0])); x <= Math.max(a[0], b[0], c[0]); x++) {
          const [px, py] = [x + 0.5 - a[0], y + 0.5 - a[1]];
          const u = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / area;
          const v = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / area;
          if (u < -1e-3 || v < -1e-3 || u + v > 1.001) continue;
          const q = [0, 1, 2].map((k) => t[0][k] * (1 - u - v) + t[1][k] * u + t[2][k] * v) as P;
          const i = y * W + x;
          const d = dot(q, p.normal);
          if (d <= (depth.get(i) ?? -Infinity)) continue;
          depth.set(i, d);
          place.set(q.map((n) => n * 1000), i * 3);
        }
    }
  }
  return place;
})();

/** Lay a design on the five panels. Gives the dots of the template, 2048 × 1024, clear where the helmet isn't. */
export function paint(design: Design): Uint8ClampedArray<ArrayBuffer> {
  const { width, height } = layout;
  const sum = new Float32Array(width * height * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      if (Number.isNaN(place[i])) continue;
      const c = design([place[i], place[i + 1], place[i + 2]]);
      const j = (Math.floor(y / FINE) * width + Math.floor(x / FINE)) * 4;
      for (let k = 0; k < 3; k++) sum[j + k] += c[k];
      sum[j + 3]++;
    }
  for (let i = 0; i < sum.length; i += 4) for (let k = 0; k < 4; k++) if (sum[i + 3]) sum[i + k] /= sum[i + 3];
  // Let the paint run past the outline, so that no edge catches an empty dot.
  for (let pass = 0; pass < 14; pass++) {
    const from = sum.slice();
    for (let y = 1; y < height - 1; y++)
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        if (from[i * 4 + 3]) continue;
        const near = [i - 1, i + 1, i - width, i + width].filter((j) => from[j * 4 + 3]);
        if (near.length) for (let k = 0; k < 4; k++) sum[i * 4 + k] = near.reduce((s, j) => s + from[j * 4 + k], 0) / near.length;
      }
  }
  return Uint8ClampedArray.from(sum, (v, i) => (i % 4 === 3 ? v * 255 : Math.round(v)));
}

/** `count` points on the painted shell, never closer to each other than `gap` mm, or fewer if they don't fit. */
export function spots(random: () => number, count: number, gap: number): P[] {
  const found: P[] = [];
  for (let tries = 0; tries < 400_000 && found.length < count; tries++) {
    const i = Math.floor(random() * W * H) * 3;
    if (Number.isNaN(place[i])) continue;
    const p: P = [place[i], place[i + 1], place[i + 2]];
    if (found.every((q) => away(p, q) >= gap)) found.push(p);
  }
  return found;
}

/** The left side pressed flat from its middle: across to the back, down. True to size in the middle; the middle line of the helmet is a circle of 177 round it. */
export const side = ([x, y, z]: P): Pt => {
  const flat = Math.hypot(y, z) || 1e-9;
  const r = 250 * Math.sin(Math.atan2(flat, Math.abs(x)) / 2);
  return [(-z / flat) * r, (-y / flat) * r];
};
/** The crown pressed flat from above: across to the driver's left, and to the front. */
export const crown = ([x, y, z]: P): Pt => {
  const flat = Math.hypot(x, z) || 1e-9;
  const r = 250 * Math.sin(Math.atan2(flat, y) / 2);
  return [(x / flat) * r, (z / flat) * r];
};
/** `side`, but level at the front: a line along it stays at one height round the chin and the brow. */
export function level(p: P): Pt {
  const [u, v] = side(p);
  const k = step(-30, 40, p[2]);
  return [u, v + (-p[1] - v) * k];
}
/** The back pressed flat, seen from behind: across to the driver's right, down. */
export const rear = ([x, y, z]: P): Pt => {
  const flat = Math.hypot(x, y) || 1e-9;
  const r = 250 * Math.sin(Math.atan2(flat, -z) / 2);
  return [(-x / flat) * r, (-y / flat) * r];
};
/** The face pressed flat, seen from in front: across to the driver's left, down. */
export const face = ([x, y, z]: P): Pt => {
  const flat = Math.hypot(x, y) || 1e-9;
  const r = 250 * Math.sin(Math.atan2(flat, z) / 2);
  return [(x / flat) * r, (-y / flat) * r];
};
/** Round the helmet (turns, 0 at the chin, a quarter on the driver's left) and down from the crown (radians), and how many mm one of each is here. */
export function globe([x, y, z]: P): { round: number; down: number; wide: number; high: number } {
  const flat = Math.hypot(x, z);
  return { round: wrap(Math.atan2(x, z) / (Math.PI * 2)), down: Math.atan2(flat, y + 8), wide: flat * Math.PI * 2, high: Math.hypot(flat, y + 8) };
}
/** How far it is to the line through the middle of the visor, which ends at the hinge. */
export const fromVisor = ([, y, z]: P) => Math.hypot(Math.min(0, z + 14), y - 8);

export interface Sheet {
  dots: Uint8ClampedArray;
}
/** Sheets are square, `REACH` mm from the middle to each edge. */
const REACH = 190;
const PER_MM = 8;
const SIZE = REACH * 2 * PER_MM;
export function sheet(draw: (c: Ctx) => void): Sheet {
  const c = createCanvas(SIZE, SIZE).getContext('2d');
  c.setTransform(PER_MM, 0, 0, PER_MM, SIZE / 2, SIZE / 2);
  draw(c);
  return { dots: c.getImageData(0, 0, SIZE, SIZE).data };
}
/** What a sheet shows at a point, laid over a colour. Between four dots, so that edges stay smooth. */
export function over(under: Rgb, { dots }: Sheet, [u, v]: Pt): Rgb {
  const [x, y] = [(u + REACH) * PER_MM - 0.5, (v + REACH) * PER_MM - 0.5];
  const [i, j] = [Math.floor(x), Math.floor(y)];
  if (i < 0 || j < 0 || i >= SIZE - 1 || j >= SIZE - 1) return under;
  const [fx, fy] = [x - i, y - j];
  const res: Rgb = [0, 0, 0];
  let alpha = 0;
  for (const [di, dj, k] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const q = ((j + dj) * SIZE + i + di) * 4;
    const a = (dots[q + 3] / 255) * k;
    alpha += a;
    for (let n = 0; n < 3; n++) res[n] += dots[q + n] * a;
  }
  return under.map((b, n) => b * (1 - alpha) + res[n]) as Rgb;
}
export function trace(c: Ctx, line: Pt[], close = true): void {
  c.beginPath();
  line.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (close) c.closePath();
}

/** A smooth line through points, as many short straight ones. */
export function smooth(points: Pt[], close = false, steps = 14): Pt[] {
  const n = points.length;
  const at = (i: number) => (close ? points[wrap(i, n)] : points[Math.min(n - 1, Math.max(0, i))]);
  const line: Pt[] = [];
  for (let i = 0; i < (close ? n : n - 1); i++)
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      line.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) as Pt);
    }
  if (!close) line.push(points[n - 1]);
  return line;
}
/** The place on a line at `t` (0 to 1), moved `off` mm to its side. */
export function beside(line: Pt[], t: number, off = 0): Pt {
  const s = Math.min(1, Math.max(0, t)) * (line.length - 1);
  const i = Math.min(line.length - 2, Math.floor(s));
  const [a, b] = [line[i], line[i + 1]];
  const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 2)]];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [a[0] + (b[0] - a[0]) * (s - i) - ((q[1] - p[1]) / l) * off, a[1] + (b[1] - a[1]) * (s - i) + ((q[0] - p[0]) / l) * off];
}
/** The outline of a line with a width: `half(t)` mm to each side of it. */
export function tube(line: Pt[], half: (t: number) => number, steps = 90): Pt[] {
  const edge = (s: number) => Array.from({ length: steps + 1 }, (_, i) => beside(line, i / steps, s * half(i / steps)));
  return [...edge(1), ...edge(-1).reverse()];
}
/** Draw something, and its mirror image. */
export function twice(c: Ctx, draw: () => void): void {
  for (const s of [1, -1]) {
    c.save();
    c.scale(s, 1);
    draw();
    c.restore();
  }
}
/** Fill a shape, and draw its edge if it gets a width. */
export function fill(c: Ctx, line: Pt[], colour: string, wide = 0, edge = SHADE): void {
  trace(c, line);
  if (wide) {
    c.lineWidth = wide;
    c.strokeStyle = edge;
    c.stroke();
  }
  c.fillStyle = colour;
  c.fill();
}
export function draw(c: Ctx, line: Pt[], wide: number, colour: string): void {
  trace(c, line, false);
  c.lineWidth = wide;
  c.strokeStyle = colour;
  c.stroke();
}
export function disc(c: Ctx, [x, y]: Pt, r: number, colour: string): void {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = colour;
  c.fill();
}
/** Soft clouds of light and dark, from -1 to 1, `size` mm across. */
export function drift([x, y, z]: P, size: number): number {
  const [a, b, c] = [x / size, y / size, z / size];
  return (Math.sin(a * 3.1 + Math.sin(b * 2.3 + c) * 1.7) + Math.sin(b * 3.7 + Math.sin(c * 2.9 + a) * 1.5) + Math.sin(c * 3.3 + Math.sin(a * 2.1 + b) * 1.9)) / 3;
}
/** A different number from 0 to 1 for every speck of the helmet, `size` mm big. */
export function speck(p: P, size: number): number {
  const [a, b, c] = p.map((v) => Math.floor(v / size));
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
