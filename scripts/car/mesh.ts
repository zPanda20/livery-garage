import * as THREE from 'three';
import { PAINT_FROM } from '../../src/stockWheel';

/**
 * A small flat-shaded mesh builder and .glb writer, after RallyX Manager's scripts/lib/carBuilder.ts.
 * Car space: metres, +X the car's left, +Y up, +Z the front, origin on the ground under the middle.
 */
export type P = [number, number, number];
export type Pt = [number, number];
/** The full car, or the light one for far away. */
export type Detail = 'near' | 'far';
type Axis = 0 | 1 | 2;

interface Material {
  color: string;
  roughness: number;
  metalness?: number;
  /** Below 1 the material is see-through. */
  opacity?: number;
  /** Shines by itself, in its own colour. */
  glows?: boolean;
}

/** The same names as RallyX's cars. Paint and Paint2 take the livery. */
export const MATERIALS = {
  Paint: { color: '#e9e7e0', roughness: 0.42, metalness: 0.1 },
  Paint2: { color: '#d9582b', roughness: 0.45, metalness: 0.05 },
  Glass: { color: '#1d2a36', roughness: 0.12, metalness: 0.2 },
  Trim: { color: '#1f2023', roughness: 0.7 },
  Dark: { color: '#0b0c0e', roughness: 0.9 },
  Tyre: { color: '#18181a', roughness: 0.92 },
  Rim: { color: '#3a3d42', roughness: 0.35, metalness: 0.6 },
  Steel: { color: '#a9adb3', roughness: 0.35, metalness: 0.7 },
  Accent: { color: '#d3161c', roughness: 0.45 },
  Headlight: { color: '#fff7df', roughness: 0.2 },
  Taillight: { color: '#ff2b2b', roughness: 0.3 },
  /** The series' strip across the windscreen. Only in the files of cars that have one. */
  Strip: { color: '#f2f1ec', roughness: 0.5 },
  /** A see-through windscreen. Only in VoltX's files and those of the R500 cars of the 2020s. */
  Screen: { color: '#0d151d', roughness: 0.1, metalness: 0.2, opacity: 0.45 },
  /** The driver's helmet. Only in the files of open cars, so that a game can give each driver a colour. */
  Helmet: { color: '#f4f4f0', roughness: 0.3 },
  /** Steel wheels that take the livery. Only in the files of the Stock Cars. */
  Wheel: { color: '#d9582b', roughness: 0.45, metalness: 0.2 },
  /** The letters on the tyres, and the car's name on its nose: a game can recolour or hide them. */
  Lettering: { color: '#f3c51d', roughness: 0.6 },
  Name: { color: '#f2f1ec', roughness: 0.5 },
  /** Only in the files of the trophies (`scripts/trophies/`). */
  Gold: { color: '#e3a540', roughness: 0.26, metalness: 0.95 },
  /** The band of the winner's cup: a game gives it the colour of the series. */
  Series: { color: '#c8202f', roughness: 0.28, metalness: 0.35 },
  Silver: { color: '#dcdfe3', roughness: 0.18, metalness: 0.95 },
  /** Silver one tone darker: the other squares of a chequered pattern, and grounds behind lettering. */
  Pewter: { color: '#969ba3', roughness: 0.28, metalness: 0.9 },
  /** Polished bronze, paler than gold. */
  PaleGold: { color: '#dcc58f', roughness: 0.14, metalness: 0.96 },
  /** Small engraved plates. */
  Brass: { color: '#d2bd7c', roughness: 0.34, metalness: 0.85 },
  /** The three tones of striped ebony. */
  Wood: { color: '#4a2a1c', roughness: 0.38, metalness: 0.05 },
  LightWood: { color: '#8a5b3a', roughness: 0.38, metalness: 0.05 },
  DarkWood: { color: '#21130f', roughness: 0.35, metalness: 0.05 },
  /** Red wood under a coat of varnish. */
  Mahogany: { color: '#360b0a', roughness: 0.2, metalness: 0.05 },
  Bronze: { color: '#5a3825', roughness: 0.42, metalness: 0.7 },
  Ebony: { color: '#15161b', roughness: 0.3, metalness: 0.1 },
  /** Black lacquer that shines. */
  Lacquer: { color: '#0b0b0f', roughness: 0.12, metalness: 0.15 },
  Carbon: { color: '#2b2d31', roughness: 0.5, metalness: 0.25 },
  /** The other threads of the carbon's weave. */
  Weave: { color: '#222428', roughness: 0.6, metalness: 0.25 },
  Clear: { color: '#dfe8ee', roughness: 0.08, metalness: 0.1, opacity: 0.3 },
  /** Thick clear glass. */
  Crystal: { color: '#e6f0f2', roughness: 0.05, metalness: 0.1, opacity: 0.13 },
  /** The championship trophies: each has metals and stone of its own. */
  Copper: { color: '#c8703f', roughness: 0.24, metalness: 0.95 },
  Flame: { color: '#b4552a', roughness: 0.3, metalness: 0.9 },
  Gunmetal: { color: '#4d525c', roughness: 0.27, metalness: 0.92 },
  Dirt: { color: '#a4723f', roughness: 0.38, metalness: 0.85 },
  Asphalt: { color: '#34363a', roughness: 0.85 },
  Gravel: { color: '#a08361', roughness: 0.9 },
  Marble: { color: '#e9e4d8', roughness: 0.25 },
  Night: { color: '#131c3a', roughness: 0.2, metalness: 0.15 },
  /** Hot steel: straw, violet and blue. */
  Straw: { color: '#c79a52', roughness: 0.24, metalness: 0.95 },
  Violet: { color: '#8a4a86', roughness: 0.24, metalness: 0.95 },
  HotBlue: { color: '#3f62b0', roughness: 0.24, metalness: 0.95 },
  /** The light in VoltX's trophy, and the glass round it. */
  Volt: { color: '#0070ff', roughness: 0.3, glows: true },
  VoltGlass: { color: '#5f9fd0', roughness: 0.03, metalness: 0.6, opacity: 0.3 },
  VoltIce: { color: '#a9d2f0', roughness: 0.05, metalness: 0.6, opacity: 0.4 },
  VoltEdge: { color: '#eaf6ff', roughness: 0.1, metalness: 0.5 },
  VoltHalo: { color: '#0060ff', roughness: 0.3, opacity: 0.42, glows: true },
  Spark: { color: '#bfeaff', roughness: 0.3, glows: true },
  White: { color: '#f4f3ee', roughness: 0.45 },
  Black: { color: '#101114', roughness: 0.5 },
  Red: { color: '#c8142a', roughness: 0.45 },
  Blue: { color: '#1440a8', roughness: 0.45 },
  Green: { color: '#4c9f1f', roughness: 0.45 },
} satisfies Record<string, Material>;
export type Mat = keyof typeof MATERIALS;
/** Left out of a file that doesn't use them. The others are in every file, used or not. */
const OPTIONAL: Mat[] = ['Strip', 'Screen', 'Helmet', 'Wheel', 'Lettering', 'Name', 'Gold', 'Series', 'Silver', 'Pewter', 'PaleGold', 'Brass', 'Wood', 'LightWood', 'DarkWood', 'Mahogany', 'Bronze', 'Ebony', 'Lacquer', 'Carbon', 'Weave', 'Clear', 'Crystal', 'Copper', 'Flame', 'Gunmetal', 'Dirt', 'Asphalt', 'Gravel', 'Marble', 'Night', 'Straw', 'Violet', 'HotBlue', 'Volt', 'VoltGlass', 'VoltIce', 'VoltEdge', 'VoltHalo', 'Spark', 'White', 'Black', 'Red', 'Blue', 'Green'];

export interface Tri {
  mat: Mat;
  p: [P, P, P];
}

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: P, b: P): P => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const unit = (a: P): P => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mean = (ps: P[]): P => [0, 1, 2].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length) as P;

/** The face's direction; its length is twice the area. */
export const normalOf = ([a, b, c]: P[]): P => cross(sub(b, a), sub(c, a));

/** Which way a face looks: away from a point, or roughly along a direction. */
type Facing = { from: P } | { dir: P };

/** A straight-on view of the car: which axis you look along, from which side, and what is across and up in it. */
const VIEW: Record<Axis, [Axis, Axis]> = { 0: [2, 1], 1: [0, 2], 2: [0, 1] };

export interface Cut {
  /** The view the shape is drawn in: 0 from the side [z, y], 1 from above [x, z], 2 from the front or rear [x, y]. */
  axis: Axis;
  /** 1: from +axis, -1: from the other side. */
  from?: 1 | -1;
  /** Convex, corners in order. */
  shape: Pt[];
  mat: Mat;
  /** How deep the hole is; 0 only changes the material. */
  depth?: number;
  wall?: Mat;
  on?: Mat[];
  /** Only faces whose middle is in here. */
  zone?: (p: P) => boolean;
}

export class Mesh {
  tris: Tri[] = [];

  tri(mat: Mat, a: P, b: P, c: P, facing: Facing) {
    const n = normalOf([a, b, c]);
    if (dot(n, n) < 1e-13) return;
    const out = 'dir' in facing ? facing.dir : sub(mean([a, b, c]), facing.from);
    this.tris.push({ mat, p: dot(n, out) < 0 ? [a, c, b] : [a, b, c] });
  }

  /** A convex face, corners in order. */
  face(mat: Mat, pts: P[], facing: Facing) {
    for (let i = 2; i < pts.length; i++) this.tri(mat, pts[0], pts[i - 1], pts[i], facing);
  }

  /** Eight corners: the four of one end, then the matching four of the other end. */
  hexa(mat: Mat, c: P[], top: Mat = mat) {
    const from = mean(c);
    [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].forEach((f, i) => this.face(i === 4 ? top : mat, f.map((k) => c[k]), { from }));
  }

  /** A flat plate: a convex outline, and the same outline moved by `thick`. */
  plate(mat: Mat, outline: P[], thick: P) {
    const other = outline.map((p): P => [p[0] + thick[0], p[1] + thick[1], p[2] + thick[2]]);
    const from = mean([...outline, ...other]);
    this.face(mat, outline, { from });
    this.face(mat, other, { from });
    outline.forEach((p, i) => {
      const n = (i + 1) % outline.length;
      this.face(mat, [p, outline[n], other[n], other[i]], { from });
    });
  }

  /** Cut a shape out of the paint and set it deeper, with walls. */
  inlay(cut: Cut) {
    this.stamp(cut, true);
  }

  /** Lay a shape over the surface like a sticker, `depth` metres proud of it. */
  sticker(cut: Cut) {
    this.stamp(cut, false);
  }

  private stamp({ axis, from = 1, shape, mat, depth = 0, wall = 'Trim', on = ['Paint', 'Paint2'], zone = () => true }: Cut, replace: boolean) {
    const [u, v] = VIEW[axis];
    const area = shape.reduce((s, [x, y], i) => s + x * shape[(i + 1) % shape.length][1] - shape[(i + 1) % shape.length][0] * y, 0);
    const s = area > 0 ? shape : [...shape].reverse();
    /** Distance inside each edge. */
    const edges = s.map(([x0, y0], i) => {
      const [x1, y1] = s[(i + 1) % s.length];
      const l = Math.hypot(x1 - x0, y1 - y0);
      const [nx, ny] = [-(y1 - y0) / l, (x1 - x0) / l];
      return { nx, ny, d: (p: P) => (p[u] - x0) * nx + (p[v] - y0) * ny };
    });
    const move = (p: P, by: number): P => p.map((c, k) => (k === axis ? c + by * from : c)) as P;
    const keep: Tri[] = [];
    const added = new Mesh();
    let hits = 0;
    for (const t of this.tris) {
      const n = normalOf(t.p);
      if (!on.includes(t.mat) || (n[axis] * from) / Math.hypot(...n) < 0.08 || !zone(mean(t.p))) {
        keep.push(t);
        continue;
      }
      let rest: P[] = t.p;
      const outside: P[][] = [];
      for (const { d } of edges) {
        const [inn, out] = split(rest, d);
        if (big(out)) outside.push(out);
        rest = inn;
        if (!big(rest)) break;
      }
      if (!big(rest)) {
        keep.push(t);
        continue;
      }
      hits++;
      if (!replace) {
        keep.push(t);
        added.face(mat, rest.map((p) => move(p, depth)), { dir: n });
        continue;
      }
      for (const o of outside) for (let i = 2; i < o.length; i++) keep.push({ mat: t.mat, p: [o[0], o[i - 1], o[i]] });
      added.face(mat, rest.map((p) => move(p, -depth)), { dir: n });
      if (!depth) continue;
      rest.forEach((p, i) => {
        const q = rest[(i + 1) % rest.length];
        // No wall down the middle of the car: the hole goes on in the other half.
        if (Math.abs(p[0]) < 1e-6 && Math.abs(q[0]) < 1e-6) return;
        const e = edges.find(({ d }) => Math.abs(d(p)) < 1e-6 && Math.abs(d(q)) < 1e-6);
        if (!e) return;
        const dir: P = [0, 0, 0];
        dir[u] = e.nx;
        dir[v] = e.ny;
        added.face(wall, [p, q, move(q, -depth), move(p, -depth)], { dir });
      });
    }
    if (!hits) throw new Error(`a ${mat} shape doesn't touch the car: ${JSON.stringify(shape)}`);
    this.tris = [...keep.filter((t) => big(t.p)), ...added.tris];
  }

  add(other: Mesh, map: (p: P) => P = (p) => p) {
    for (const { mat, p } of other.tris) this.tris.push({ mat, p: p.map(map) as [P, P, P] });
  }

  /** Both halves of a car built as its left half. */
  mirrored(): Mesh {
    const m = new Mesh();
    m.add(this);
    for (const { mat, p } of this.tris) {
      const [a, b, c] = p.map((q): P => [-q[0], q[1], q[2]]);
      m.tris.push({ mat, p: [a, c, b] });
    }
    return m;
  }
}

const big = (poly: P[]) => {
  const total: P = [0, 0, 0];
  for (let i = 2; i < poly.length; i++) normalOf([poly[0], poly[i - 1], poly[i]]).forEach((v, k) => (total[k] += v));
  return Math.hypot(...total) > 2e-7;
};

/** Cut a convex polygon in two along d = 0: the part where d > 0, then the rest. */
function split(poly: P[], d: (p: P) => number): [P[], P[]] {
  const [inn, out]: [P[], P[]] = [[], []];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const [a, b] = [d(p), d(q)];
    if (a >= -1e-9) inn.push(p);
    if (a <= 1e-9) out.push(p);
    if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) {
      const c = mix(p, q, a / (a - b));
      inn.push(c);
      out.push(c);
    }
  });
  return [inn, out];
}

export interface Node {
  name: string;
  mesh: Mesh;
  at?: P;
  /** Turned half round, for the wheels on the right. */
  turned?: boolean;
  /**
   * Where the `Wheel` paint comes from: a place in the car's space on the left panel's plane, which may lie outside the panel. Such
   * parts turn, so they can't take their paint from where they are. In the file it is the attribute `_LIVERY`, with `_LIVERYNORMAL`.
   */
  paintAt?: (p: P) => P;
}

/** One root node with the parts under it; one primitive per material; flat normals; no UVs. `onlyUsed` leaves out the car materials it doesn't need. */
export function writeGlb(name: string, parts: Node[], onlyUsed = false): Buffer {
  const used = new Set(parts.flatMap(({ mesh }) => mesh.tris.map((t) => t.mat)));
  const mats = (Object.keys(MATERIALS) as Mat[]).filter((mat) => used.has(mat) || (!onlyUsed && !OPTIONAL.includes(mat)));
  const chunks: Buffer[] = [];
  let length = 0;
  const bufferViews: object[] = [];
  const accessors: object[] = [];
  const meshes: object[] = [];
  const push = (data: Float32Array | Uint16Array, target: number) => {
    const b = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    bufferViews.push({ buffer: 0, byteOffset: length, byteLength: b.length, target });
    const pad = Buffer.alloc((4 - (b.length % 4)) % 4);
    chunks.push(b, pad);
    length += b.length + pad.length;
    return bufferViews.length - 1;
  };
  const known = new Map<Mesh, number>();
  const meshOf = (mesh: Mesh, meshName: string, paintAt?: (p: P) => P) => {
    if (known.has(mesh)) return known.get(mesh)!;
    const primitives = mats.flatMap((mat, material) => {
      const tris = mesh.tris.filter((t) => t.mat === mat);
      if (!tris.length) return [];
      const seen = new Map<string, number>();
      const [pos, nor, index]: number[][] = [[], [], []];
      for (const { p } of tris) {
        const n = unit(normalOf(p)).map((c) => +c.toFixed(4));
        for (const corner of p) {
          const q = corner.map((c) => +c.toFixed(4));
          const key = `${q}|${n}`;
          if (!seen.has(key)) {
            seen.set(key, pos.length / 3);
            pos.push(...q);
            nor.push(...n);
          }
          index.push(seen.get(key)!);
        }
      }
      const count = pos.length / 3;
      const range = (f: (...n: number[]) => number) => [0, 1, 2].map((k) => Math.fround(f(...pos.filter((_, i) => i % 3 === k))));
      accessors.push({ bufferView: push(new Float32Array(pos), 34962), componentType: 5126, count, type: 'VEC3', min: range(Math.min), max: range(Math.max) });
      accessors.push({ bufferView: push(new Float32Array(nor), 34962), componentType: 5126, count, type: 'VEC3' });
      accessors.push({ bufferView: push(new Uint16Array(index), 34963), componentType: 5123, count: index.length, type: 'SCALAR' });
      const at = accessors.length;
      const attributes: Record<string, number> = { POSITION: at - 3, NORMAL: at - 2 };
      if (paintAt && mat === 'Wheel') {
        const from = Array.from({ length: count }, (_, i) => paintAt(pos.slice(i * 3, i * 3 + 3) as P).map((c) => +c.toFixed(4)));
        for (const [name, data] of [[PAINT_FROM.position, from.flat()], [PAINT_FROM.normal, from.flatMap(() => [1, 0, 0])]] as const) attributes[name.toUpperCase()] = accessors.push({ bufferView: push(new Float32Array(data), 34962), componentType: 5126, count, type: 'VEC3' }) - 1;
      }
      return [{ attributes, indices: at - 1, material }];
    });
    known.set(mesh, meshes.push({ name: meshName, primitives }) - 1);
    return meshes.length - 1;
  };
  const nodes = [
    { name, children: parts.map((_, i) => i + 1) },
    ...parts.map(({ name: n, mesh, at, turned, paintAt }) => ({ name: n, mesh: meshOf(mesh, n, paintAt), ...(at && { translation: at }), ...(turned && { rotation: [0, 1, 0, 0] }) })),
  ];
  const json = Buffer.from(
    JSON.stringify({
      asset: { version: '2.0', generator: 'livery-garage, npm run car' },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes,
      meshes,
      materials: mats.map((m) => {
        const { color, roughness, metalness, opacity = 1, glows }: Material = MATERIALS[m];
        const c = new THREE.Color(color);
        // What shines by itself hardly mirrors the light around it, or it looks pale.
        const lit = glows ? 0.12 : 1;
        return { name: m, ...(opacity < 1 && { alphaMode: 'BLEND', doubleSided: true }), ...(glows && { emissiveFactor: [c.r, c.g, c.b] }), pbrMetallicRoughness: { baseColorFactor: [c.r * lit, c.g * lit, c.b * lit, opacity], metallicFactor: metalness ?? 0, roughnessFactor: roughness } };
      }),
      accessors,
      bufferViews,
      buffers: [{ byteLength: length }],
    }),
  );
  const text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
  const bin = Buffer.concat(chunks);
  const words = (...w: number[]) => {
    const b = Buffer.alloc(w.length * 4);
    w.forEach((x, i) => b.writeUInt32LE(x, i * 4));
    return b;
  };
  return Buffer.concat([words(0x46546c67, 2, 28 + text.length + bin.length), words(text.length, 0x4e4f534a), text, words(bin.length, 0x004e4942), bin]);
}
