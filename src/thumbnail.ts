import { carToTemplate } from 'race-manager-3d-engine/render';
import { GT3, LAYOUT } from './car';
import { gt3 } from '../scripts/car/gt3';
import { cross, MATERIALS, normalOf, unit, type P } from '../scripts/car/mesh';

/** Small pictures of a livery on the car, drawn without a graphics card or a canvas, so that `npm run add` and the page make the same ones. */
export const THUMB = { width: 256, height: 144 };
const SCALE = 2; // Drawn twice as big, then shrunk, for smooth edges.
const [W, H] = [THUMB.width * SCALE, THUMB.height * SCALE];

const EYE: P = [3.9, 2.1, 5.2];
const TARGET: P = [0, 0.52, 0];
const ZOOM = 3;
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ahead = unit(sub(TARGET, EYE));
const right = unit(cross(ahead, [0, 1, 0]));
const up = cross(right, ahead);
const SUN = unit([4, 8, 5]);

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Which triangle each pixel shows and where on the car it is. The same for every livery, so worked out once. */
const pixels = (() => {
  const depth = new Float32Array(W * H).fill(Infinity);
  const place = new Float32Array(W * H * 3);
  const which = new Int32Array(W * H).fill(-1);
  const faces: { n: P; mat: keyof typeof MATERIALS; light: number }[] = [];
  for (const { mesh, at = [0, 0, 0], turned } of gt3('near')) {
    const s = turned ? -1 : 1;
    for (const { mat, p } of mesh.tris) {
      const car = p.map(([x, y, z]): P => [s * x + at[0], y + at[1], s * z + at[2]]);
      const n = unit(normalOf(car));
      if (dot(n, sub(EYE, car[0])) <= 0) continue;
      const v = car.map((q) => {
        const d = sub(q, EYE);
        const z = dot(d, ahead);
        return [W / 2 + (dot(d, right) / z) * ZOOM * (W / 2), H / 2 - (dot(d, up) / z) * ZOOM * (W / 2), z];
      });
      const face = faces.push({ n, mat, light: 0.55 + 0.5 * Math.max(0, dot(n, SUN)) }) - 1;
      const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = v;
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-9) continue;
      const range = (a: number, b: number, c: number, most: number) => [Math.max(0, Math.floor(Math.min(a, b, c))), Math.min(most - 1, Math.ceil(Math.max(a, b, c)))];
      const [x0, x1] = range(ax, bx, cx, W);
      const [y0, y1] = range(ay, by, cy, H);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const [px, py] = [x + 0.5, y + 0.5];
          const u = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / area;
          const w = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / area;
          if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
          const [ia, ib, ic] = [(1 - u - w) / az, u / bz, w / cz];
          const z = 1 / (ia + ib + ic);
          const i = y * W + x;
          if (z >= depth[i]) continue;
          depth[i] = z;
          which[i] = face;
          for (let k = 0; k < 3; k++) place[i * 3 + k] = (car[0][k] * ia + car[1][k] * ib + car[2][k] * ic) * z;
        }
    }
  }
  return { which, place, faces };
})();

/** RGBA pixels, THUMB.width x THUMB.height. @param painting the livery's pixels (RGBA), 2048 x 1024 */
export function thumbnail(painting: ArrayLike<number>, paint: string, paint2: string): Uint8ClampedArray<ArrayBuffer> {
  const out = new Float32Array(THUMB.width * THUMB.height * 4);
  const under = [hex(paint), hex(paint2)];
  const plain = Object.fromEntries(Object.entries(MATERIALS).map(([m, { color }]) => [m, hex(color)]));
  pixels.which.forEach((f, i) => {
    if (f < 0) return;
    const { n, mat, light } = pixels.faces[f];
    let colour = plain[mat];
    const slot = GT3.livery[mat];
    if (slot) {
      // The same sum as the engine's shader: each panel counts by how squarely the face looks at it.
      const at = [0, 1, 2].map((k) => pixels.place[i * 3 + k]) as P;
      const sum = [0, 0, 0, 0];
      let all = 0;
      for (const p of LAYOUT.panels) {
        const w = Math.max(0, dot(n, p.normal)) ** 6;
        if (w < 1e-4) continue;
        const [x, y] = carToTemplate(LAYOUT, p, at);
        const j = (Math.min(LAYOUT.height - 1, Math.max(0, Math.floor(y))) * LAYOUT.width + Math.min(LAYOUT.width - 1, Math.max(0, Math.floor(x)))) * 4;
        const a = painting[j + 3] / 255;
        for (let k = 0; k < 3; k++) sum[k] += w * a * painting[j + k];
        sum[3] += w * a;
        all += w;
      }
      const base = under[slot - 1];
      colour = all ? base.map((c, k) => sum[k] / all + c * (1 - sum[3] / all)) : base;
    }
    const to = (Math.floor(Math.floor(i / W) / SCALE) * THUMB.width + Math.floor((i % W) / SCALE)) * 4;
    for (let k = 0; k < 3; k++) out[to + k] += Math.min(255, colour[k] * light);
    out[to + 3]++;
  });
  const small = new Uint8ClampedArray(out.length);
  for (let i = 0; i < out.length; i += 4) {
    if (!out[i + 3]) continue;
    for (let k = 0; k < 3; k++) small[i + k] = out[i + k] / out[i + 3];
    small[i + 3] = (255 * out[i + 3]) / SCALE ** 2;
  }
  return small;
}

/** Every 8th pixel each way inside the panels: enough to name a painting's colours. */
export function panelPixels(data: ArrayLike<number>): number[] {
  const out: number[] = [];
  for (const p of LAYOUT.panels)
    for (let y = Math.ceil(p.y); y < p.y + p.heightM * LAYOUT.pxPerM; y += 8)
      for (let x = Math.ceil(p.x); x < p.x + p.widthM * LAYOUT.pxPerM; x += 8) {
        const i = (y * LAYOUT.width + x) * 4;
        out.push(data[i], data[i + 1], data[i + 2], data[i + 3]);
      }
  return out;
}
