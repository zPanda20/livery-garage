import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { ribbon } from '../class1/drawing';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Aston Martin Vantage AMR of 2018, after Luke's pictures: a low beak over one huge mouth in a coloured frame, leaf-shaped
 * lamps on round wings, two long outlets in the bonnet, a hooked gill behind the front wheel, a door that tucks in far under the
 * waist above a bare black shelf, and one thin line of light that follows the bent lip of the tail.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  even: true,
  lines: {
    sill: [[1.8, 0.945], [1.34, 0.98], [0.95, 0.93], [0.72, 0.79], [0.45, 0.69], [-0.5, 0.69], [-0.75, 0.78], [-0.955, 0.95], [-1.85, 0.92]],
    belt: [[1.8, 0.95], [1.34, 0.99], [0.95, 0.975], [0.7, 0.915], [0.3, 0.895], [-0.35, 0.9], [-0.7, 0.93], [-0.95, 0.975], [-1.34, 0.995], [-1.85, 0.955]],
    beltY: [[1.8, 0.45], [1.34, 0.5], [0.9, 0.52], [0.3, 0.52], [-0.5, 0.52], [-0.9, 0.52], [-1.85, 0.5]],
    edge: [[1.8, 0.86], [1.34, 0.905], [0.95, 0.895], [0.5, 0.835], [0.0, 0.82], [-0.5, 0.835], [-0.9, 0.88], [-1.34, 0.905], [-1.85, 0.86]],
    edgeY: [[1.8, 0.545], [1.6, 0.655], [1.34, 0.73], [1.0, 0.735], [0.5, 0.735], [0.0, 0.74], [-0.5, 0.745], [-0.9, 0.76], [-1.34, 0.765], [-1.6, 0.735], [-1.85, 0.69]],
    crestX: [[1.8, 0.74], [1.34, 0.77], [0.9, 0.785], [0.4, 0.785], [-0.5, 0.785], [-1.0, 0.79], [-1.4, 0.76], [-1.85, 0.7]],
    crestY: [[1.8, 0.612], [1.6, 0.705], [1.34, 0.768], [1.0, 0.778], [0.5, 0.782], [0.0, 0.785], [-0.5, 0.795], [-0.9, 0.822], [-1.4, 0.836], [-1.6, 0.815], [-1.85, 0.765]],
    innerX: [[1.8, 0.42], [1.34, 0.45], [0.9, 0.58], [0.5, 0.725], [-0.5, 0.73], [-0.9, 0.68], [-1.4, 0.58], [-1.85, 0.48]],
    innerY: [[1.8, 0.665], [1.6, 0.728], [1.34, 0.782], [0.9, 0.812], [0.5, 0.802], [-0.5, 0.815], [-0.9, 0.842], [-1.4, 0.858], [-1.85, 0.832]],
    middle: [[1.8, 0.7], [1.6, 0.752], [1.34, 0.8], [0.9, 0.838], [0.3, 0.845], [-1.0, 0.86], [-1.5, 0.872], [-1.85, 0.845]],
  },
  at: [1.8, 0.86, 0.7, 0.5, 0.3, -0.05, -0.45, -0.65, -0.84, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.05, -0.65, -1.85],
  // A low rounded beak that hangs over the mouth.
  nose: [
    [[0, 0.09, 2.215], [0, 0.2, 2.225], [0, 0.385, 2.21], [0, 0.445, 2.24], [0, 0.535, 2.16]],
    [[0.23, 0.09, 2.205], [0.23, 0.2, 2.215], [0.23, 0.385, 2.195], [0.23, 0.445, 2.222], [0.22, 0.53, 2.14]],
    [[0.46, 0.09, 2.165], [0.46, 0.2, 2.175], [0.46, 0.375, 2.145], [0.46, 0.44, 2.16], [0.42, 0.515, 2.08]],
    [[0.66, 0.09, 2.085], [0.67, 0.2, 2.095], [0.66, 0.365, 2.06], [0.65, 0.435, 2.065], [0.59, 0.51, 2.0]],
    [[0.8, 0.09, 1.985], [0.82, 0.2, 1.995], [0.81, 0.355, 1.97], [0.795, 0.435, 1.955], [0.72, 0.515, 1.92]],
    [[0.89, 0.09, 1.885], [0.91, 0.2, 1.89], [0.905, 0.35, 1.88], [0.88, 0.445, 1.87], [0.81, 0.525, 1.855]],
  ],
  // A thin lip over a hollow back, high in the middle and low at the corners.
  tail: [
    [[0, 0.385, -2.1], [0, 0.5, -2.135], [0, 0.69, -2.12], [0, 0.8, -2.13], [0, 0.838, -2.175]],
    [[0.24, 0.385, -2.095], [0.24, 0.5, -2.13], [0.24, 0.69, -2.115], [0.24, 0.798, -2.125], [0.24, 0.834, -2.165]],
    [[0.42, 0.385, -2.08], [0.42, 0.5, -2.115], [0.43, 0.68, -2.1], [0.43, 0.775, -2.105], [0.42, 0.81, -2.14]],
    [[0.6, 0.45, -2.06], [0.61, 0.52, -2.08], [0.61, 0.62, -2.075], [0.6, 0.69, -2.07], [0.56, 0.738, -2.09]],
    [[0.77, 0.47, -2.01], [0.79, 0.53, -2.02], [0.79, 0.6, -2.02], [0.78, 0.67, -2.015], [0.72, 0.712, -2.02]],
    [[0.88, 0.355, -1.92], [0.905, 0.46, -1.945], [0.9, 0.58, -1.945], [0.885, 0.655, -1.94], [0.81, 0.7, -1.94]],
  ],
  foot: [[0, 0.8], [0.27, 0.79], [0.5, 0.745], [0.66, 0.65], [0.735, 0.5]],
  roof: [
    [0.06, [0.685, 0.94], [0.575, 1.085], 1.14],
    [-0.12, [0.695, 0.955], [0.585, 1.108], 1.168],
    [-0.4, [0.69, 0.965], [0.58, 1.118], 1.183],
    [-0.75, [0.655, 0.965], [0.545, 1.095], 1.162],
    [-1.05, [0.6, 0.955], [0.485, 1.05], 1.112],
    [-1.4, [0.53, 0.915], [0.405, 0.96], 1.01],
    [-1.76, [0.45, 0.846], [0.33, 0.853], 0.863],
  ],
  hidden: [0.36, -1.2],
};

export function astonMartinAMR(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.77;
  const flank = (p: P) => p[0] > 0.76;

  b.windscreen();
  // The door's window, and a pointed one behind the pillar with the filler of the fuel tank in it.
  b.glass({ ...side, shape: [[0.45, 0.818], [0.24, 0.93], [0.05, 1.022], [-0.12, 1.07], [-0.3, 1.083], [-0.5, 1.074], [-0.7, 1.036], [-0.7, 0.866]], zone: cabin });
  b.glass({ ...side, shape: [[-0.75, 0.875], [-0.75, 1.022], [-0.93, 0.982], [-1.12, 0.93], [-1.0, 0.89]], zone: cabin });
  if (near) {
    m.sticker({ ...side, on: ['Glass', 'Paint'], mat: 'Trim', depth: 0.008, shape: disc(-0.965, 0.917, 0.05, 8), zone: cabin });
    m.sticker({ ...side, on: ['Trim'], mat: 'Steel', depth: 0.006, shape: disc(-0.965, 0.917, 0.034, 8), zone: cabin });
  }
  b.glass({ axis: 1, shape: [[0, -0.92], [0.455, -0.985], [0.445, -1.25], [0.385, -1.58], [0.325, -1.7], [0, -1.73]], zone: (p) => p[1] > 0.875 && p[0] < 0.55 });

  // The mouth: narrow under the beak, then it steps out to the corners and reaches down to the splitter. Its frame has the second colour.
  const mouth: Pt[] = [[0, 0.405], [0.225, 0.402], [0.385, 0.312], [0.53, 0.272], [0.655, 0.105]];
  const frame: Pt[][] = [
    [[0, 0.402], [0.225, 0.399], [0.234, 0.425], [0, 0.428]],
    [[0.225, 0.399], [0.385, 0.309], [0.396, 0.335], [0.234, 0.425]],
    [[0.385, 0.309], [0.53, 0.269], [0.548, 0.293], [0.396, 0.335]],
    [[0.53, 0.272], [0.655, 0.103], [0.685, 0.103], [0.548, 0.293]],
    [[0, 0.09], [0.69, 0.09], [0.685, 0.108], [0, 0.108]],
  ];
  if (near) for (const shape of frame) m.inlay({ ...front, mat: 'Paint2', depth: 0, shape });
  const seam = new Set(m.tris);
  for (const shape of [[[0, 0.105], [0.385, 0.105], mouth[2], mouth[1], mouth[0]], [[0.385, 0.105], mouth[4], mouth[3], mouth[2]]] as Pt[][]) b.cut({ ...front, mat: 'Dark', depth: 0.09, shape });
  m.tris = m.tris.filter((t) => seam.has(t) || t.mat !== 'Trim' || !t.p.every((p) => Math.abs(p[0] - 0.385) < 1e-6));
  if (near) {
    for (const shape of [[[0, 0.325], [0.36, 0.316], [0.36, 0.33], [0, 0.34]], [[0, 0.212], [0.47, 0.205], [0.465, 0.22], [0, 0.228]]] as Pt[][]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.06, shape });
    // A broad strut stands in each corner of it.
    m.sticker({ ...front, on: ['Dark', 'Trim'], mat: 'Paint2', depth: 0.075, shape: [[0.425, 0.297], [0.482, 0.283], [0.597, 0.107], [0.53, 0.107]] });
  }
  // The dark duct in the corner of the bumper.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.715, 0.115], [0.872, 0.118], [0.86, 0.205], [0.815, 0.25], [0.675, 0.262]] });

  // The lamps: a dark leaf that lies on the wing and points at the mouth, with two round lights in it.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.4 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.522, 2.085], [0.508, 2.045], [0.555, 1.945], [0.66, 1.853], [0.79, 1.79], [0.848, 1.78], [0.846, 1.83], [0.75, 1.948], [0.61, 2.052]] });
  for (const [x, z, r] of [[0.755, 1.865, 0.05], [0.632, 1.968, 0.046]]) {
    if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, z, r, 8) });
    m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, z, r * 0.72, near ? 8 : 6) });
  }

  // The bonnet: two long outlets that open towards the windscreen, each in a frame of the second colour.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.8;
  const outlet: Pt[] = [[0.38, 1.775], [0.315, 1.69], [0.3, 1.52], [0.39, 1.22], [0.52, 1.02], [0.66, 0.91], [0.672, 1.12], [0.625, 1.42], [0.5, 1.68]];
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: near ? 0.06 : 0.004, shape: outlet, zone: bonnet });
  if (near) {
    const [cx, cz] = [0.485, 1.37];
    const ring = (i: number, t: number, out: boolean): P => {
      const [p, q] = [outlet[i], outlet[(i + 1) % outlet.length]];
      const [x, z] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const [u, v] = out ? [x + (x - cx) * 0.15, z + (z - cz) * 0.07] : [x, z];
      return [u, b.height(u, v) + 0.005, v];
    };
    for (let i = 0; i < outlet.length; i++) for (const t of [0, 0.5]) m.face('Paint2', [ring(i, t, false), ring(i, t + 0.5, false), ring(i, t + 0.5, true), ring(i, t, true)], { dir: [0, 1, 0] });
    // Flaps in it climb towards the rear.
    const flap = (a: Pt, c: Pt, d: Pt, e: Pt) => m.face('Trim', [a, c, d, e].map(([x, z], i): P => [x, b.height(x, z) - (i < 2 ? 0.055 : 0.008), z]), { dir: [0, 1, 0.2] });
    flap([0.36, 1.32], [0.63, 1.38], [0.65, 1.2], [0.415, 1.18]);
    flap([0.42, 1.17], [0.655, 1.19], [0.64, 0.945], [0.56, 0.998]);
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.445, 1.895], [0.452, 1.855], [0.49, 1.82], [0.522, 1.815], [0.518, 1.85], [0.478, 1.895]], zone: bonnet });
    for (const [p, q] of [[[0, 2.055], [0.3, 1.995]], [[0.3, 1.995], [0.535, 1.965]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: (p) => p[1] > 0.5 });
  }

  // The gill: a black hook that opens out of the back of the front wing, with a crease from its top into the door.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[0.6, 0.655], [0.78, 0.65], [0.91, 0.625], [0.962, 0.588], [0.87, 0.505], [0.7, 0.438], [0.6, 0.43]], zone: flank });
  // The exhaust comes out low, right behind the front wheel.
  const pipe = (r: number, k: number, x: number): P => [x, 0.18 + r * Math.cos((k * Math.PI) / 4), 0.68 + r * Math.sin((k * Math.PI) / 4)];
  for (let k = 0; k < (near ? 8 : 0); k++) {
    m.face('Steel', [pipe(0.047, k, 0.7), pipe(0.047, k + 1, 0.7), pipe(0.047, k + 1, 0.865), pipe(0.047, k, 0.865)], { from: [0.8, 0.18, 0.68] });
    m.face('Steel', [pipe(0.047, k, 0.865), pipe(0.047, k + 1, 0.865), pipe(0.036, k + 1, 0.865), pipe(0.036, k, 0.865)], { dir: [1, 0, 0] });
    m.tri('Dark', [0.85, 0.18, 0.68], pipe(0.037, k, 0.85), pipe(0.037, k + 1, 0.85), { dir: [1, 0, 0] });
  }

  // The tail: one line of light under the lip, level in the middle, that drops at the corners and runs out in a point on the flank.
  const light = { ...rear, zone: (p: P) => p[2] < -1.89 && p[1] > 0.6 };
  const band: Pt[][] = [
    [[0, 0.796], [0.32, 0.79], [0.32, 0.824], [0, 0.831]],
    [[0.32, 0.79], [0.46, 0.727], [0.47, 0.768], [0.32, 0.824]],
    [[0.46, 0.727], [0.58, 0.684], [0.59, 0.722], [0.47, 0.768]],
    [[0.58, 0.684], [0.93, 0.66], [0.93, 0.694], [0.59, 0.722]],
  ];
  for (const shape of band) m.sticker({ ...light, mat: 'Dark', depth: near ? 0.004 : 0.005, shape });
  m.sticker({ ...side, mat: near ? 'Dark' : 'Taillight', depth: 0.004, shape: [[-1.93, 0.66], [-1.68, 0.684], [-1.93, 0.696]], zone: (p) => p[0] > 0.8 && p[2] > -1.95 });
  if (near) m.sticker({ ...side, on: ['Dark'], mat: 'Taillight', depth: 0.003, shape: [[-1.93, 0.669], [-1.74, 0.683], [-1.93, 0.687]], zone: (p) => p[0] > 0.8 && p[1] > 0.6 });
  for (const shape of [...ribbon([[0.32, 0.804], [0.465, 0.744], [0.585, 0.7]], 0.017), [[0.585, 0.692], [0.93, 0.669], [0.93, 0.686], [0.585, 0.712]] as Pt[]]) m.sticker({ ...light, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape });
  // Below: the plate's dark strip with the rain light, and a hollow in each corner, where the bumper is cut away.
  const strip: Pt[] = [[0, 0.405], [0.032, 0.405], [0.032, 0.497], [0, 0.497]];
  m.sticker({ ...rear, mat: 'Dark', depth: 0.004, shape: strip });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape: strip.map(([x, y]): Pt => [x * 0.6, 0.451 + (y - 0.451) * 0.8]), zone: (p) => p[1] < 0.51 });
  if (near) {
    m.sticker({ ...rear, mat: 'Dark', depth: 0.0025, shape: stroke([0.032, 0.5], [0.5, 0.5], 0.008) });
    // The door, its handle, and the crease from the gill.
    b.lines([[[0.6, 0.2], [0.6, 0.43]], [[0.6, 0.655], [0.52, 0.735]], [[-0.7, 0.735], [-0.715, 0.56]], [[-0.715, 0.56], [-0.66, 0.2]], [[-0.46, 0.7], [-0.6, 0.7]]], (p) => p[0] > 0.66 && p[1] < 0.79);
  }
  b.mirror([0.905, 0.885, 0.23], [0.83, 0.735, 0.27]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.325], [0.68, 2.225], [0.87, 2.06], [0.98, 1.86]],
    wing: { lift: 0.115, forward: 0.17, half: 0.875, support: { x: 0.55, shapes: [[[-1.79, 0.79], [-1.87, 0.79], [-1.92, 1.15], [-1.87, 1.17]], [[-1.87, 1.17], [-1.9, 1.196], [-2.05, 1.19], [-2.05, 1.165], [-1.92, 1.15]]] } },
    plate: [[-1.89, 1.05], [-1.89, 1.168], [-2.23, 1.168], [-2.23, 1.05]],
    sill: [[0.96, 0.075], [-0.95, 0.075]],
    diffuser: { high: 0.28, wide: 0.7, end: -2.25 },
    wall: [[-1.72, 0.055], [-2.25, 0.06], [-2.25, 0.3], [-1.95, 0.3]],
  });
  // The hollow corners are dark right out to the flank, and the shelf's rear edge has the second colour.
  m.face('Dark', [[0.8, 0.1, -1.842], [0.918, 0.1, -1.842], [0.945, 0.5, -1.842], [0.8, 0.5, -1.842]], { dir: [0, 0, -1] });
  if (near) for (const shape of [[[0, 0.282], [0.708, 0.282], [0.708, 0.302], [0, 0.302]], [[0.692, 0.1], [0.708, 0.1], [0.708, 0.282], [0.692, 0.282]]] as Pt[][]) m.face('Paint2', shape.map(([x, y]): P => [x, y, -2.2515]), { dir: [0, 0, -1] });
  // The wing's blade is bare and black on this car; only its end plates have the second colour.
  for (const t of m.tris) if (t.mat === 'Paint2' && t.p.every((p) => p[2] < -1.8 && p[1] > 0.9) && t.p.some((p) => p[0] < 0.01)) t.mat = 'Trim';
  return assemble(m.mirrored(), detail, 'dark');
}
