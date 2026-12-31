/** Draws a small picture of a car in its livery, without a browser or a graphics card. For the page with every car. */
import { type Canvas, createCanvas, type Image } from '@napi-rs/canvas';
import { type CarSpec, carToTemplate, drawNumberPlate, type LiveryLayout, type NumberStyle, PLATE_ASPECT } from 'race-manager-3d-engine/render';
import type { GameCar } from '../src/games';
import type { View } from '../src/pictures';
import { type BigNumberStyle, drawBigNumber, PLAIN_NUMBER } from '../src/bigNumbers';
import { cross, MATERIALS, type Node, normalOf, type P, unit } from './car/mesh';

const WIDTH = 480;
/** Drawn this many times as big, then shrunk, for smooth edges. */
const SCALE = 3;

export interface Shot {
  eye: P;
  target: P;
  /** Metres from the left to the right edge of the picture, at the target. */
  across: number;
  height: number;
}
/** The rear is seen from the car's right, so that the three together show the whole car. */
const SHOTS: Record<View, Shot> = {
  front: { eye: [8.6, 4.9, 12.4], target: [0, 0.42, 0.02], across: 5.1, height: 254 },
  rear: { eye: [-8.6, 4.9, -12.4], target: [0, 0.42, -0.02], across: 5.1, height: 254 },
  side: { eye: [30, 1.6, 0], target: [0, 0.6, 0], across: 5.5, height: 142 },
};

type Rgb = [number, number, number];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const along = (a: P, b: P, t: number): P => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Light adds up in linear colour, as on the page. */
const linear = Float32Array.from({ length: 256 }, (_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const encoded = (v: number) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
const hex = (c: string) => [1, 3, 5].map((i) => linear[parseInt(c.slice(i, i + 2), 16)]) as Rgb;

/** What a camera sees of a car: which face each dot shows, how far away it is and where on the car. The same for all its liveries. */
interface Seen {
  shot: Shot;
  w: number;
  h: number;
  ahead: P;
  right: P;
  up: P;
  zoom: number;
  depth: Float32Array;
  which: Int32Array;
  place: Float32Array;
  /** How dark the ground is, where there is no car. */
  shade: Float32Array;
  faces: { n: P; mat: keyof typeof MATERIALS; light: number }[];
}

type Corner = [x: number, y: number, depth: number];
/** Every dot inside a triangle, with the shares of its three corners. */
function fill(w: number, h: number, [a, b, c]: Corner[], dotAt: (i: number, z: number, u: number, v: number) => void): void {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  if (Math.abs(area) < 1e-9) return;
  const range = (k: 0 | 1, most: number) => [Math.max(0, Math.floor(Math.min(a[k], b[k], c[k]))), Math.min(most - 1, Math.ceil(Math.max(a[k], b[k], c[k])))];
  const [[x0, x1], [y0, y1]] = [range(0, w), range(1, h)];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const [px, py] = [x + 0.5 - a[0], y + 0.5 - a[1]];
      const u = (px * (c[1] - a[1]) - (c[0] - a[0]) * py) / area;
      const v = ((b[0] - a[0]) * py - px * (b[1] - a[1])) / area;
      if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      const z = 1 / ((1 - u - v) / a[2] + u / b[2] + v / c[2]);
      dotAt(y * w + x, z, (u * z) / b[2], (v * z) / c[2]);
    }
}
const project = ({ shot, w, h, ahead, right, up, zoom }: Seen, p: P): Corner => {
  const d = sub(p, shot.eye);
  const z = dot(d, ahead);
  return [w / 2 + (dot(d, right) / z) * zoom, h / 2 - (dot(d, up) / z) * zoom, z];
};

/** A soft shadow: the car seen from above, blurred. Metres to darkness. */
function shadowOf(faces: P[][]): (x: number, z: number) => number {
  const [W, H, CELL] = [80, 160, 0.05];
  let map: Float32Array = new Float32Array(W * H);
  for (const f of faces) fill(W, H, f.map((p): Corner => [p[0] / CELL + W / 2, p[2] / CELL + H / 2, 1]), (i) => (map[i] = 1));
  for (let pass = 0; pass < 3; pass++)
    for (const step of [1, W]) {
      const next = new Float32Array(map.length);
      for (let i = 3 * W; i < map.length - 3 * W; i++) for (let k = -3; k <= 3; k++) next[i] += map[i + k * step] / 7;
      map = next;
    }
  return (x, z) => {
    const [cx, cz] = [Math.floor(x / CELL + W / 2), Math.floor(z / CELL + H / 2)];
    return cx < 0 || cz < 0 || cx >= W || cz >= H ? 0 : 0.5 * map[cz * W + cx];
  };
}

/** @param view one of the page's three, or any other camera. */
export function look(nodes: Node[], view: View | Shot, width = WIDTH): Seen {
  // All cars at one scale, but the longest are a little smaller, so that they are whole.
  const long = Math.max(...nodes.flatMap(({ mesh, at }) => mesh.tris.flatMap(({ p }) => p.map((q) => Math.abs(q[2] + (at?.[2] ?? 0))))));
  const wanted = typeof view === 'string' ? SHOTS[view] : view;
  const shot = { ...wanted, across: wanted.across * Math.max(1, long / 2.6) };
  const [w, h] = [width * SCALE, shot.height * SCALE];
  const away = sub(shot.target, shot.eye);
  const ahead = unit(away);
  const right = unit(cross(ahead, [0, 1, 0]));
  const up = cross(right, ahead);
  const seen: Seen = { shot, w, h, ahead, right, up, zoom: (w * Math.hypot(...away)) / shot.across, depth: new Float32Array(w * h).fill(Infinity), which: new Int32Array(w * h).fill(-1), place: new Float32Array(w * h * 3), shade: new Float32Array(w * h), faces: [] };
  // The sun is over the viewer's shoulder, so that every side is in the light.
  const sun = unit(along(along([0, 1.5, 0], ahead, -1), right, view === 'side' ? -0.3 : 0.55));
  const rim = unit(along([0, 0.4, 0], right, -1));
  const all: P[][] = [];
  for (const { mesh, at = [0, 0, 0], turned, paintAt } of nodes) {
    const s = turned ? -1 : 1;
    for (const { mat, p } of mesh.tris) {
      const car = p.map(([x, y, z]): P => [s * x + at[0], y + at[1], s * z + at[2]]);
      all.push(car);
      const n = unit(normalOf(car));
      if (dot(n, sub(shot.eye, car[0])) <= 0) continue;
      const light = 0.4 + 0.16 * n[1] + 0.62 * Math.max(0, dot(n, sun)) + 0.14 * Math.max(0, dot(n, rim));
      // A wheel's paint comes from a picture of its own, which faces left.
      const from = paintAt && mat === 'Wheel' ? p.map(paintAt) : car;
      const face = seen.faces.push({ n: from === car ? n : [1, 0, 0], mat, light }) - 1;
      fill(w, h, car.map((q) => project(seen, q)), (i, z, u, v) => {
        if (z >= seen.depth[i]) return;
        // See-through glass covers two dots of three, which the shrinking blends.
        if (mat === 'Screen' && ((i % w) + Math.floor(i / w)) % 3 === 0) return;
        seen.depth[i] = z;
        seen.which[i] = face;
        for (let k = 0; k < 3; k++) seen.place[i * 3 + k] = from[0][k] * (1 - u - v) + from[1][k] * u + from[2][k] * v;
      });
    }
  }
  const shadow = shadowOf(all);
  for (let i = 0; i < seen.which.length; i++) {
    if (seen.which[i] >= 0) continue;
    const ray = along(along(ahead, right, ((i % w) + 0.5 - w / 2) / seen.zoom), up, (h / 2 - Math.floor(i / w) - 0.5) / seen.zoom);
    if (ray[1] >= 0) continue;
    const ground = along(shot.eye, ray, -shot.eye[1] / ray[1]);
    seen.shade[i] = shadow(ground[0], ground[2]);
  }
  return seen;
}

/** Shrink a picture first where it lands much smaller than it is, or its thin lines break up. */
function pixels(image: Image | Canvas, width: number, height: number): Uint8ClampedArray {
  const ctx = createCanvas(width, height).getContext('2d');
  ctx.drawImage(image, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height).data;
}

export interface Wear {
  spec: Pick<CarSpec, 'livery' | 'plates'> & { layout: LiveryLayout; bigNumbers?: boolean };
  /** The livery's pixels (RGBA), as big as the template. Without one the car is in its two colours. */
  painting?: ArrayLike<number>;
  paint: string;
  paint2: string;
  number?: string;
  numberStyle?: BigNumberStyle;
  /** The colours of its number plates. */
  plate?: NumberStyle;
  badge?: { image: Image; spots: NonNullable<GameCar['badge']>['spots'] };
}

export function draw(seen: Seen, { spec, painting, paint, paint2, number, numberStyle = PLAIN_NUMBER, plate: look = { plate: 'white' }, badge }: Wear): Canvas {
  const { w, h, which, place, faces, shade } = seen;
  const { layout, livery, plates } = spec;
  const colour = new Float32Array(w * h * 3);
  const under = [hex(paint), hex(paint2)];
  const plain = Object.fromEntries(Object.entries(MATERIALS).map(([m, { color }]) => [m, hex(color)]));
  for (let i = 0; i < which.length; i++) {
    if (which[i] < 0) continue;
    const { n, mat, light } = faces[which[i]];
    const slot = livery[mat];
    let c = slot ? under[slot - 1] : plain[mat];
    if (slot && painting) {
      // The same sum as the engine's shader: each panel counts by how squarely the face looks at it.
      const at: P = [place[i * 3], place[i * 3 + 1], place[i * 3 + 2]];
      const sum: Rgb = [0, 0, 0];
      let [cover, all] = [0, 0];
      for (const p of layout.panels) {
        const share = Math.max(0, dot(n, p.normal)) ** 6;
        if (share < 1e-4) continue;
        const [x, y] = carToTemplate(layout, p, at);
        const j = (Math.min(layout.height - 1, Math.max(0, Math.floor(y))) * layout.width + Math.min(layout.width - 1, Math.max(0, Math.floor(x)))) * 4;
        const a = share * (painting[j + 3] / 255);
        for (let k = 0; k < 3; k++) sum[k] += a * linear[painting[j + k]];
        cover += a;
        all += share;
      }
      if (all) c = c.map((v, k) => sum[k] / all + v * (1 - cover / all)) as Rgb;
    }
    // Lamps shine by themselves, and glass mirrors some sky.
    const lit = mat === 'Headlight' || mat === 'Taillight' ? 1 : light;
    const sky = mat === 'Glass' || mat === 'Screen' ? 0.05 * Math.max(0, n[1]) + 0.015 : 0;
    for (let k = 0; k < 3; k++) colour[i * 3 + k] = c[k] * lit + sky;
  }

  /** Lay a flat picture on the car, as the page does with badges and number plates. */
  function lay(image: Image | Canvas, center: P, normal: P, upward: P, width: number, height: number): void {
    const n = unit(normal);
    if (dot(n, sub(seen.shot.eye, center)) <= 0) return;
    const r = unit(cross(upward, n));
    const u = cross(n, r);
    const [pw, ph] = [width, height].map((m) => Math.max(1, Math.round((m * seen.zoom) / Math.hypot(...sub(center, seen.shot.eye)))));
    const data = pixels(image, pw, ph);
    const light = 0.4 + 0.16 * n[1] + 0.62 * Math.max(0, dot(n, unit(along([0, 1.5, 0], seen.ahead, -1))));
    const corner = (x: number, y: number) => along(along(along(center, n, 0.004), r, x * width), u, -y * height);
    for (const t of [[[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 1], [0, 1]]])
      fill(w, h, t.map(([x, y]) => project(seen, corner(x - 0.5, y - 0.5))), (i, z, b, c) => {
        // The body may bulge a little through a flat picture.
        if (which[i] < 0 || z > seen.depth[i] + 0.05) return;
        const [x, y] = [0, 1].map((k) => t[0][k] * (1 - b - c) + t[1][k] * b + t[2][k] * c);
        const j = (Math.min(ph - 1, Math.floor(y * ph)) * pw + Math.min(pw - 1, Math.floor(x * pw))) * 4;
        const a = data[j + 3] / 255;
        for (let k = 0; k < 3; k++) colour[i * 3 + k] += (linear[data[j + k]] * light - colour[i * 3 + k]) * a;
      });
  }
  if (badge) for (const { center, normal, width, height } of badge.spots) lay(badge.image, center, normal, [0, 1, 0], width, height);
  if (number) {
    const plate = createCanvas(384, 384 / PLATE_ASPECT);
    const ctx = plate.getContext('2d');
    if (spec.bigNumbers) drawBigNumber(ctx as unknown as CanvasRenderingContext2D, number, numberStyle);
    else {
      drawNumberPlate(ctx as unknown as CanvasRenderingContext2D, number, look);
      // The page's heavy font may not be on this computer: thicken whatever took its place.
      ctx.lineWidth = plate.height * 0.06;
      ctx.strokeStyle = look.color ?? '#111214';
      ctx.strokeText(number, plate.width / 2, plate.height * 0.54);
    }
    for (const { center, normal, up, width } of plates) lay(plate, center as P, normal as P, up as P, width, width / PLATE_ASPECT);
  }

  const out = createCanvas(w / SCALE, h / SCALE);
  const ctx = out.getContext('2d');
  const image = ctx.createImageData(out.width, out.height);
  for (let y = 0; y < out.height; y++)
    for (let x = 0; x < out.width; x++) {
      const sum = [0, 0, 0];
      let [cars, dark] = [0, 0];
      for (let k = 0; k < SCALE ** 2; k++) {
        const i = (y * SCALE + Math.floor(k / SCALE)) * w + x * SCALE + (k % SCALE);
        if (which[i] < 0) dark += shade[i];
        else {
          cars++;
          for (let c = 0; c < 3; c++) sum[c] += Math.min(1, colour[i * 3 + c]);
        }
      }
      // The shadow is black, so it only counts in how see-through the dot is.
      const all = cars + dark;
      const to = (y * out.width + x) * 4;
      if (all) for (let c = 0; c < 3; c++) image.data[to + c] = cars ? encoded(sum[c] / cars) * (cars / all) : 0;
      image.data[to + 3] = (255 * all) / SCALE ** 2;
    }
  ctx.putImageData(image, 0, 0);
  return out;
}
