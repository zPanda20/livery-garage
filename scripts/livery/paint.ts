/**
 * Paints liveries for the Single Seaters, the R500 cars and VoltX's cars by script. A design is a colour for each point ON the car, in metres, so a line runs on over
 * an edge without a seam. Lettering and logos are drawn on the panels afterwards, and each one is checked: `npx tsx <painter>` warns
 * when art is cut off by the edge of a part, lies under a number plate, or can't be seen. See `docs/LIVERY-PAINTING.md`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { type Canvas, createCanvas, type Image, loadImage, type SKRSContext2D } from '@napi-rs/canvas';
import { carToTemplate, type LiveryLayout, type Panel, panelById, PLATE_ASPECT } from 'race-manager-3d-engine/render';
import { R500, type R500Id } from '../../src/r500';
import { SINGLE, type SingleSeaterId } from '../../src/singleSeater';
import { VOLTX, VOLTX_SIZE, type VoltxId } from '../../src/voltx';
import { r500, R500_ERAS } from '../car/r500';
import { ERAS, singleSeater } from '../car/single-seater';
import { cross, type Node, normalOf, type P, type Tri, unit } from '../car/mesh';
import { voltx } from '../car/voltx';

/** The cars that can be painted. */
export type CarId = SingleSeaterId | R500Id | VoltxId;
export type Ctx = SKRSContext2D;
export type Art = Canvas | Image;
export type PanelId = 'left' | 'right' | 'top' | 'front' | 'rear';
/** `nose` is the whole tub with the cockpit's edge, `cover` the engine cover with the airbox, `pod` the sidepods. `aero` is every small vane and winglet. VoltX's cars and the R500 cars also have covers over or beside their wheels. */
export type Part = 'nose' | 'cover' | 'pod' | 'fin' | 'front-wing' | 'front-plate' | 'rear-wing' | 'rear-plate' | 'mirror' | 'halo' | 'aero' | 'front-cover' | 'rear-cover';
/** What a design may want to know about the car it is on: its size and where its axles are, in metres. */
export interface CarFacts {
  id: CarId;
  nose: number;
  tail: number;
  half: number;
  height: number;
  front: number;
  rear: number;
}
/** @param at a point on the car. Its x is always positive: `side` is 1 on the car's left and -1 on its right. The same goes for `n`, the way the surface looks. */
export type Colour = (at: P, part: Part, n: P, side: 1 | -1, car: CarFacts) => string;
export interface PenOptions {
  /** Only draw on these parts. The same pixels still show on a part behind them. */
  on?: Part[];
  /** Don't check it: for patterns and stripes that are meant to run over an edge. */
  loose?: boolean;
  /** What a warning calls it. */
  name?: string;
}
/** Draw at a place on a panel. From there a unit is a centimetre, x goes right and y down as you look at that panel, then all is turned by `turn` degrees. */
export type Pen = (panel: PanelId, at: P, turn: number, draw: (c: Ctx) => void, options?: PenOptions) => void;

/** The painting is made this many times as big, then shrunk. */
const K = 2;
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const known = new Map<string, [number, number, number]>();
export const rgb = (c: string): [number, number, number] => {
  let v = known.get(c);
  if (!v) {
    if (!/^#[0-9a-f]{6}$/i.test(c)) throw new Error(`Not a colour like #1a2b3c: ${c}`);
    known.set(c, (v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]));
  }
  return v;
};
export const mix = (a: string, b: string, t: number): string => {
  const [p, q, k] = [rgb(a), rgb(b), Math.min(1, Math.max(0, t))];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};
/** Straight lines between points, by the first number, which rises. */
export const along = (points: [number, number][]) => (t: number): number => {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) if (t <= points[i][0]) return points[i - 1][1] + ((points[i][1] - points[i - 1][1]) * (t - points[i - 1][0])) / (points[i][0] - points[i - 1][0]);
  return points[points.length - 1][1];
};
/** Whether a point is in a shape. */
export const inside = (shape: [number, number][], a: number, b: number): boolean => {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [[a0, b0], [a1, b1]] = [shape[i], shape[j]];
    if (b0 > b !== b1 > b && a < ((a1 - a0) * (b - b0)) / (b1 - b0) + a0) hit = !hit;
  }
  return hit;
};
export const picture = (file: string | URL): Promise<Image> => loadImage(readFileSync(file));
/** The same picture in one colour. */
export function tint(art: Art, colour: string): Canvas {
  const c = createCanvas(art.width, art.height);
  const g = c.getContext('2d');
  g.drawImage(art, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = colour;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}
/** Lay a picture down with its middle at the pen, `w` centimetres wide and never higher than `h`. */
export function lay(c: Ctx, art: Art, w: number, h = Infinity): void {
  const k = Math.min(w / art.width, h / art.height);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  // Shrunk in halves first: one big step leaves jagged letters.
  let from: Art = art;
  const px = Math.abs(c.getTransform().a) + Math.abs(c.getTransform().b);
  while (from.width > 2.2 * art.width * k * px && from.width > 32) {
    const half = createCanvas(Math.ceil(from.width / 2), Math.ceil(from.height / 2));
    const g = half.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(from, 0, 0, half.width, half.height);
    from = half;
  }
  c.drawImage(from, (-art.width * k) / 2, (-art.height * k) / 2, art.width * k, art.height * k);
}

/** A small winglet above the bodywork shares its paint with what is under it. The bodywork has the say there, or its paint would get a patch. */
const yields = (part: Part, y: number) => part === 'aero' && y > 0.45;

const isStreet = (id: CarId): id is VoltxId => VOLTX.some((c) => c.id === id);
const isR500 = (id: CarId): id is R500Id => R500.some((c) => c.id === id);
/** A car's entry in its class's list, its model and its measures. */
export const carOf = (id: CarId) => [...SINGLE, ...R500, ...VOLTX].find((c) => c.id === id)!;
export const nodesOf = (id: CarId): Node[] => (isStreet(id) ? voltx[id]('near') : isR500(id) ? r500[id]('near') : singleSeater[id]('near'));
const eraOf = (id: Exclude<CarId, VoltxId>) => (isR500(id) ? R500_ERAS[id] : ERAS[id]);
function factsOf(id: CarId): CarFacts {
  if (!isStreet(id)) {
    const { size, front, rear } = eraOf(id);
    return { id, ...size, front: front.z, rear: rear.z };
  }
  const { length, width, height, wheelbase } = VOLTX_SIZE;
  return { id, nose: length / 2, tail: -length / 2, half: width / 2, height, front: wheelbase / 2, rear: -wheelbase / 2 };
}

interface Piece extends Tri {
  n: P;
  part: Part;
}
/** Which part of the car a joined-up piece of it is, by where it is. All eras are built from the same kinds of pieces. */
function partOf(id: SingleSeaterId, mat: string, low: P, high: P): Part {
  const { front, rear } = ERAS[id];
  const [x0, x1] = high[0] < 0.001 ? [-high[0], -low[0]] : [low[0], high[0]];
  const [wide, tall, long] = [x1 - x0, high[1] - low[1], high[2] - low[2]];
  if (x0 < 0 && wide < 0.05 && high[1] > 0.7 && high[2] < 0) return 'fin';
  if (x0 < 0 && wide > 0.15 && low[2] < front.z && high[2] > front.z) return 'nose';
  if (x0 < 0 && wide <= 0.21 && low[2] > front.z && mat === 'Paint') return 'nose';
  if (low[2] > front.z + 0.1) return x0 > 0.55 ? 'front-plate' : 'front-wing';
  if (x0 < 0 && high[1] > 0.95 && high[2] < 0.05 && long > 1) return 'cover';
  if (x0 >= 0 && long > 1.4 && tall > 0.3) return 'pod';
  if (high[2] < rear.z + 0.12) return x0 > 0.3 && wide < 0.1 ? 'rear-plate' : 'rear-wing';
  if (mat === 'Paint2' && low[1] > 0.6 && x0 < 0 && high[2] > 0.3) return 'halo';
  if (low[1] > 0.55 && x0 > 0.2 && low[2] > 0.3 && high[2] < 0.7 && long < 0.15) return 'mirror';
  return 'aero';
}
/** The same for the R500 cars. `rear-cover` is what stands ahead of the rear wheels and behind them. */
function r500PartOf(mat: string, low: P, high: P): Part {
  const [x0, wide] = high[0] < 0.001 ? [-high[0], high[0] - low[0]] : [low[0], high[0] - low[0]];
  if (x0 < 0 && low[2] < 1 && high[2] > 1.5) return 'nose';
  if (low[2] > 1.4) return x0 > 0.6 ? 'front-plate' : 'front-wing';
  if (mat === 'Paint2') return low[2] > 0.3 && low[1] > 0.5 ? 'mirror' : high[2] < -1.9 ? (x0 > 0.45 && wide < 0.2 ? 'rear-plate' : 'rear-wing') : 'aero';
  if (x0 < 0 || (x0 < 0.2 && low[1] > 0.6)) return 'cover';
  if (high[2] < 0 && (low[1] < 0.2 || high[2] < -1.9)) return 'rear-cover';
  return low[1] > 0.35 ? 'aero' : 'pod';
}
/** The same for VoltX's cars. Their pods and rear covers are one piece (on the Delta the nose too), so there the place of the face has the say. */
function streetPartOf(mat: string, low: P, high: P, face: P[]): Part {
  const x0 = high[0] < 0.001 ? -high[0] : Math.max(0, low[0]);
  if (low[2] > 1.7) return 'front-wing';
  if (mat === 'Paint2' && low[1] > 0.6 && low[2] > 0.3) return 'mirror';
  if (low[1] > 0.65 && high[2] < -1.4) return x0 > 0.6 ? 'rear-plate' : 'rear-wing';
  if (low[2] > 0.4) return x0 > 0.5 ? 'front-cover' : mat === 'Paint' ? 'aero' : 'nose';
  if (high[1] > 0.8 && Math.max(high[0], -low[0]) < 0.55) return 'cover';
  if (low[2] > -0.3) return 'nose';
  const z = face.reduce((s, q) => s + q[2], 0) / 3;
  return z < -0.95 ? 'rear-cover' : z > 0.45 ? 'nose' : 'pod';
}
const built = new Map<CarId, { painted: Piece[]; other: Tri[] }>();
function piecesOf(id: CarId) {
  const had = built.get(id);
  if (had) return had;
  const all = nodesOf(id).flatMap(({ mesh, at = [0, 0, 0], turned }) => {
    const s = turned ? -1 : 1;
    return mesh.tris.map(({ mat, p }): Tri => ({ mat, p: p.map(([x, y, z]): P => [s * x + at[0], y + at[1], s * z + at[2]]) as Tri['p'] }));
  });
  const tris = all.filter(({ mat }) => mat === 'Paint' || mat === 'Paint2');
  // Join the faces that touch.
  const up = tris.map((_, i) => i);
  const root = (i: number): number => (up[i] === i ? i : (up[i] = root(up[i])));
  const corners = new Map<string, number>();
  tris.forEach(({ mat, p }, i) => p.forEach((q) => {
    const key = mat + q.map((v) => Math.round(v * 1000)).join();
    const other = corners.get(key);
    if (other === undefined) corners.set(key, i);
    else up[root(i)] = root(other);
  }));
  const boxes = new Map<number, [P, P]>();
  tris.forEach(({ p }, i) => {
    const box = boxes.get(root(i)) ?? [[9, 9, 9], [-9, -9, -9]];
    for (const q of p) for (let k = 0; k < 3; k++) [box[0][k], box[1][k]] = [Math.min(box[0][k], q[k]), Math.max(box[1][k], q[k])];
    boxes.set(root(i), box);
  });
  const painted = tris.map((t, i): Piece => ({ ...t, n: unit(normalOf(t.p)), part: isStreet(id) ? streetPartOf(t.mat, ...boxes.get(root(i))!, t.p) : isR500(id) ? r500PartOf(t.mat, ...boxes.get(root(i))!) : partOf(id, t.mat, ...boxes.get(root(i))!) }));
  const made = { painted, other: all.filter(({ mat }) => mat !== 'Paint' && mat !== 'Paint2') };
  built.set(id, made);
  return made;
}

/** How much of a face's paint comes from a panel, as in the engine's shader. */
const share = (layout: LiveryLayout, n: P, panel: Panel) => Math.max(0, dot(n, panel.normal)) ** 6 / layout.panels.reduce((s, p) => s + Math.max(0, dot(n, p.normal)) ** 6, 1e-9);

/** Every dot of a panel inside a face, and a little round it, with its place on the car. */
function spread(layout: LiveryLayout, panel: Panel, k: number, [a, b, c]: P[], fn: (i: number, q: P, near: number) => void): void {
  const [A, B, C] = [a, b, c].map((q) => carToTemplate(layout, panel, q).map((v) => v * k));
  const area = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
  if (Math.abs(area) < 1e-6) return;
  const [W, H] = [layout.width * k, layout.height * k];
  // The dots just outside belong to it too, or the background shows along the edges.
  const e = Math.min(0.2, (0.8 * Math.max(Math.hypot(B[0] - A[0], B[1] - A[1]), Math.hypot(C[0] - A[0], C[1] - A[1]), Math.hypot(C[0] - B[0], C[1] - B[1]))) / Math.abs(area));
  for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1])) - 1); y <= Math.min(H - 1, Math.max(A[1], B[1], C[1]) + 1); y++)
    for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0])) - 1); x <= Math.min(W - 1, Math.max(A[0], B[0], C[0]) + 1); x++) {
      const v = ((x + 0.5 - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y + 0.5 - A[1])) / area;
      const w = ((B[0] - A[0]) * (y + 0.5 - A[1]) - (x + 0.5 - A[0]) * (B[1] - A[1])) / area;
      if (v < -e || w < -e || v + w > 1 + e) continue;
      const q = [0, 1, 2].map((i) => a[i] * (1 - v - w) + b[i] * v + c[i] * w) as P;
      fn(y * W + x, q, dot(q, panel.normal));
    }
}

/** What lies at each dot of the template: which part has its paint from there, how well it faces the panel, what is in front of it and behind it. */
interface Map2 {
  part: (Part | undefined)[];
  share: Float32Array;
  covered: Uint8Array;
  behind: (Part | undefined)[];
}
const maps = new Map<CarId, Map2>();
function mapOf(id: CarId, layout: LiveryLayout): Map2 {
  const had = maps.get(id);
  if (had) return had;
  const size = layout.width * layout.height;
  const map: Map2 = { part: new Array(size), share: new Float32Array(size), covered: new Uint8Array(size), behind: new Array(size) };
  const depth = new Float32Array(size).fill(-Infinity);
  const { painted, other } = piecesOf(id);
  for (const panel of layout.panels) {
    const faces = painted.map((t) => ({ ...t, s: share(layout, t.n, panel) })).filter(({ s }) => s > 0.02);
    for (const { p, part, s } of faces) spread(layout, panel, 1, p, (i, q, near) => {
      const r = near - (yields(part, q[1]) ? 5 : 0);
      if (r <= depth[i]) return;
      [depth[i], map.part[i], map.share[i]] = [r, part, s];
    });
    for (const { p, part, s } of faces) if (s > 0.5) spread(layout, panel, 1, p, (i, _, near) => { if (part !== map.part[i] && near < depth[i] - 0.04) map.behind[i] = part; });
    for (const { p, part, s } of faces) if (s > 0.5 && part === 'aero') spread(layout, panel, 1, p, (i, q, near) => { if (yields(part, q[1]) && near > depth[i] + 0.004) map.covered[i] = 1; });
    for (const { p } of other) if (dot(normalOf(p), panel.normal) > 0) spread(layout, panel, 1, p, (i, _, near) => { if (near > depth[i] + 0.004) map.covered[i] = 1; });
  }
  maps.set(id, map);
  return map;
}

/** What nothing may be drawn over: the number plates and the badge, as boxes on a panel. */
function blockedOn(id: CarId, layout: LiveryLayout, panel: Panel) {
  const own = carOf(id);
  const all = [...own.spec.plates.map((s) => ({ what: 'the number plate', center: s.center as P, normal: s.normal as P, up: s.up as P, w: s.width, h: s.width / PLATE_ASPECT })), ...own.badge.map((b) => ({ what: 'the badge', center: b.center as P, normal: b.normal as P, up: [0, 0, -1] as P, w: b.width, h: b.height }))];
  return all.filter(({ normal }) => dot(unit(normal), panel.normal) > 0.85).map(({ what, center, normal, up, w, h }) => {
    const n = unit(normal);
    const r = unit(cross(up, n));
    const u = cross(n, r);
    const corners = [[-1, -1], [1, 1]].map(([a, b]) => carToTemplate(layout, panel, center.map((c, i) => c + (a * w * r[i]) / 2 + (b * h * u[i]) / 2) as P));
    return { what, x: corners.map((c) => c[0]).sort((a, b) => a - b), y: corners.map((c) => c[1]).sort((a, b) => a - b) };
  });
}
/**
 * The biggest free place for lettering on some parts of a car: smooth paint that can be seen, clear of plates and badge.
 * @param aspect how many times as wide as high the lettering is. On `top`, for lettering across the car (turned by 90 or -90), pass 1 / aspect.
 * @param from,to where along the car to look, if not everywhere.
 * @returns the middle, for the pen, and the size in centimetres as it lies on the panel.
 */
export function spot(id: CarId, panelId: PanelId, parts: Part[], aspect: number, { from = -9, to = 9 } = {}): { at: P; width: number; height: number } {
  const real = id === 'early-2010s' ? 'early-2010s-fin' : id;
  const { layout } = carOf(real).spec;
  const panel = panelById(layout, panelId);
  const map = mapOf(real, layout);
  const [x0, y0, w, h] = [Math.round(panel.x), Math.round(panel.y), Math.round(panel.widthM * layout.pxPerM), Math.round(panel.heightM * layout.pxPerM)];
  const boxes = blockedOn(real, layout, panel);
  const place = (x: number, y: number) => [0, 1, 2].map((k) => panel.uAxis[k] * (panel.u0 + (x - panel.x) / layout.pxPerM) + panel.vAxis[k] * (panel.v0 + (y - panel.y) / layout.pxPerM)) as P;
  const sum = new Int32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y0 + y) * layout.width + x0 + x;
    const [px, py] = [x0 + x, y0 + y];
    const z = place(px, py)[2];
    const good = parts.includes(map.part[i]!) && map.share[i] > 0.5 && !map.covered[i] && (panelId === 'front' || panelId === 'rear' || (z >= from && z <= to)) && !boxes.some((b) => px >= b.x[0] - 3 && px <= b.x[1] + 3 && py >= b.y[0] - 3 && py <= b.y[1] + 3);
    sum[(y + 1) * (w + 1) + x + 1] = +good + sum[y * (w + 1) + x + 1] + sum[(y + 1) * (w + 1) + x] - sum[y * (w + 1) + x];
  }
  let best = { a: 0, b: 0, w: 0, h: 0 };
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2)
    for (let b = best.w + 1; ; b++) {
      const t = Math.max(1, Math.round(b / aspect));
      if (x + b > w || y + t > h) break;
      const good = sum[(y + t) * (w + 1) + x + b] - sum[y * (w + 1) + x + b] - sum[(y + t) * (w + 1) + x] + sum[y * (w + 1) + x];
      if (good < b * t * 0.985) break;
      best = { a: x, b: y, w: b, h: t };
    }
  return { at: place(x0 + best.a + best.w / 2, y0 + best.b + best.h / 2), width: (best.w / layout.pxPerM) * 100, height: (best.h / layout.pxPerM) * 100 };
}

/** Paint one livery and write it as `<name>.webp` in the folder (and as a PNG beside it, for the project's files). */
export function paint(id: CarId, folder: string, name: string, colour: Colour, marks: (pen: Pen, car: CarFacts) => void = () => {}): void {
  // The car with the shark fin has everything that the one without has, so a livery for both is painted on that one.
  const own = carOf(id === 'early-2010s' ? 'early-2010s-fin' : id);
  const { layout } = own.spec;
  const car: CarFacts = { ...factsOf(own.id), id };
  const [W, H] = [layout.width * K, layout.height * K];
  const big = createCanvas(W, H);
  const ctx = big.getContext('2d');
  const image = ctx.createImageData(W, H);
  // An R500 livery is for the road car and the oval car: the oval car's own wings get the paint that the road car leaves.
  const painted = [...piecesOf(own.id).painted.map((t) => ({ ...t, back: 0 })), ...(isR500(id) ? piecesOf(id.replace('-road', '-oval') as R500Id).painted.map((t) => ({ ...t, back: 8 })) : [])];
  const mirror = ([x, y, z]: P): P => [Math.abs(x), y, z];
  for (const panel of layout.panels) {
    const rank = new Float32Array(W * H).fill(-Infinity);
    for (const { p, n, part, back } of painted) {
      const s = share(layout, n, panel);
      if (s < 0.004) continue;
      const side = p[0][0] + p[1][0] + p[2][0] < 0 ? -1 : 1;
      const way = mirror(n);
      spread(layout, panel, K, p, (i, q, near) => {
        // The nearest face has the say. Among faces that hardly take any paint from here, it is the one that takes most.
        const r = (s < 0.1 ? s - 20 : near - (yields(part, q[1]) ? 5 : 0)) - back;
        if (r <= rank[i]) return;
        rank[i] = r;
        image.data.set(rgb(colour(mirror(q), part, way, Math.abs(q[0]) < 1e-4 ? side : q[0] < 0 ? -1 : 1, car)), i * 4);
        image.data[i * 4 + 3] = 255;
      });
    }
    // Let the paint run out a little over the edge.
    const [x0, y0, x1, y1] = [panel.x, panel.y, panel.x + panel.widthM * layout.pxPerM, panel.y + panel.heightM * layout.pxPerM].map((v, i) => Math.round(v * K) + (i < 2 ? -8 : 8));
    for (let pass = 0; pass < 8; pass++) {
      const add: [number, number][] = [];
      for (let y = Math.max(1, y0); y < Math.min(H - 1, y1); y++) for (let x = Math.max(1, x0); x < Math.min(W - 1, x1); x++) {
        const i = y * W + x;
        if (image.data[i * 4 + 3]) continue;
        const from = [i - 1, i + 1, i - W, i + W].find((j) => image.data[j * 4 + 3]);
        if (from !== undefined) add.push([i, from]);
      }
      for (const [i, from] of add) image.data.copyWithin(i * 4, from * 4, from * 4 + 4);
    }
  }
  // The rest is never seen. The nose's own colour, so that the picture is whole.
  const rest = rgb(colour([0.02, 0.5, 1], 'nose', [0, 1, 0], 1, car));
  for (let i = 0; i < W * H; i++) if (!image.data[i * 4 + 3]) image.data.set([...rest, 255], i * 4);
  ctx.putImageData(image, 0, 0);

  const map = mapOf(own.id, layout);
  let count = 0;
  const pen: Pen = (panelId, at, turn, draw, { on, loose, name: called } = {}) => {
    const panel = panelById(layout, panelId);
    const [px, py] = carToTemplate(layout, panel, at);
    const put = (g: Ctx, k: number) => {
      g.save();
      const m = (layout.pxPerM * k) / 100;
      g.beginPath();
      g.rect(panel.x * k, panel.y * k, panel.widthM * layout.pxPerM * k, panel.heightM * layout.pxPerM * k);
      g.clip();
      g.setTransform(m, 0, 0, m, px * k, py * k);
      g.rotate((turn * Math.PI) / 180);
      draw(g);
      g.restore();
    };
    count++;
    if (on) {
      const sheet = createCanvas(W, H);
      const g = sheet.getContext('2d');
      put(g, K);
      const d = g.getImageData(0, 0, W, H);
      for (let i = 0; i < W * H; i++) if (d.data[i * 4 + 3] && !on.includes(map.part[Math.floor(Math.floor(i / W) / K) * layout.width + Math.floor((i % W) / K)]!)) d.data[i * 4 + 3] = 0;
      g.putImageData(d, 0, 0);
      ctx.drawImage(sheet, 0, 0);
    } else put(ctx, K);
    if (loose) return;

    const test = createCanvas(layout.width, layout.height);
    const g = test.getContext('2d');
    put(g, 1);
    const { data } = g.getImageData(0, 0, layout.width, layout.height);
    const found = { all: 0, off: 0, turned: 0, covered: 0 };
    const under = new Map<string, number>();
    const again = new Map<string, number>();
    const boxes = blockedOn(own.id, layout, panel);
    for (let i = 0; i < layout.width * layout.height; i++) {
      if (data[i * 4 + 3] < 128) continue;
      const [x, y] = [i % layout.width, Math.floor(i / layout.width)];
      found.all++;
      if (!map.part[i] || (on && !on.includes(map.part[i]!))) found.off++;
      else if (map.share[i] < 0.4) found.turned++;
      else if (map.covered[i]) found.covered++;
      if (map.behind[i]) again.set(map.behind[i]!, (again.get(map.behind[i]!) ?? 0) + 1);
      for (const b of boxes) if (x >= b.x[0] && x <= b.x[1] && y >= b.y[0] && y <= b.y[1]) under.set(b.what, (under.get(b.what) ?? 0) + 1);
    }
    const say = `${name}: ${called ?? `art ${count}`} on ${panelId}`;
    const part = (v: number) => `${Math.round((100 * v) / found.all)}%`;
    if (!found.all) return console.warn(`! ${say} is not on the car at all`);
    if (found.off > 0.015 * found.all) console.warn(`! ${say}: ${part(found.off)} is off the bodywork`);
    if (found.turned > 0.03 * found.all) console.warn(`! ${say}: ${part(found.turned)} is where the bodywork turns away, and fades there`);
    if (found.covered > 0.03 * found.all) console.warn(`! ${say}: ${part(found.covered)} is behind a wheel, a winglet, glass or a black part`);
    for (const [what, v] of under) if (v > 0.005 * found.all) console.warn(`! ${say}: ${part(v)} is under ${what}`);
    for (const [what, v] of again) if (v > 0.05 * found.all) console.log(`  ${say}: ${part(v)} shows again on the ${what} behind it`);
  };
  marks(pen, car);

  const small = createCanvas(layout.width, layout.height);
  const c = small.getContext('2d');
  c.imageSmoothingQuality = 'high';
  c.drawImage(big, 0, 0, layout.width, layout.height);
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/${name}.webp`, small.toBuffer('image/webp', 92));
  console.log(`painted ${name}`);
}

/** For the preview: every part in a colour of its own. */
export const PART_COLOURS: Record<Part, string> = { nose: '#e9eaec', cover: '#f2c21a', pod: '#2f86d6', fin: '#18a548', 'front-wing': '#e3262c', 'front-plate': '#ff8fb0', 'rear-wing': '#8a2be2', 'rear-plate': '#35c9c3', mirror: '#ff7a00', halo: '#7a4a1e', aero: '#23262d', 'front-cover': '#e9a0ff', 'rear-cover': '#9fe07a' };
