import type { Detail, Mat, Node, P, Pt } from '../mesh';
import { pipe } from '../class1/drawing';
import { front, rear, side } from '../class1/views';
import { curve } from '../lmp900/body';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, roundLamp, underside } from './chassis';

/**
 * The Ford GT of 2016 to 2019, after Luke's pictures. Behind the doors the cabin runs out in a narrow tail like a drop, and the rear
 * wheels stand beside it in bodies of their own. Between the two is an open tunnel, and a flying buttress bends over it from the
 * roof to the haunch. In front: a very low nose over a mouth that widens downwards, and two deep openings in the bonnet.
 */
const SPEC: GtSpec = {
  // The paint ends high behind the rear wheel.
  chassis: { ...CHASSIS, under: [[2, 0.1], [-1.7, 0.1], [-1.75, 0.28], [-1.95, 0.35]] },
  lines: {
    sill: [[1.8, 0.945], [1.34, 0.97], [0.95, 0.955], [0.7, 0.9], [-0.44, 0.885], [-0.95, 0.97], [-1.34, 0.985], [-1.9, 0.93]],
    belt: [[1.8, 0.955], [1.34, 0.985], [0.95, 0.965], [0.6, 0.9], [0.0, 0.885], [-0.44, 0.865], [-0.88, 0.955], [-1.34, 0.993], [-1.9, 0.955]],
    beltY: [[1.8, 0.4], [0.9, 0.42], [0.0, 0.41], [-0.44, 0.4], [-0.88, 0.44], [-1.34, 0.56], [-1.9, 0.53]],
    edge: [[1.8, 0.905], [1.34, 0.935], [0.95, 0.89], [0.6, 0.835], [0.3, 0.79], [0.0, 0.74], [-0.25, 0.695], [-0.44, 0.65], [-0.88, 0.785], [-0.98, 0.835], [-1.34, 0.895], [-1.9, 0.9]],
    edgeY: [[1.8, 0.565], [1.6, 0.635], [1.34, 0.695], [1.0, 0.705], [0.6, 0.7], [0.0, 0.71], [-0.44, 0.71], [-0.88, 0.752], [-1.34, 0.77], [-1.6, 0.75], [-1.9, 0.7]],
    crestX: [[1.8, 0.8], [1.34, 0.8], [0.9, 0.795], [0.6, 0.79], [0.3, 0.76], [0.0, 0.725], [-0.25, 0.68], [-0.44, 0.64], [-0.9, 0.7], [-1.34, 0.78], [-1.9, 0.76]],
    crestY: [[1.8, 0.61], [1.6, 0.695], [1.34, 0.756], [1.0, 0.75], [0.6, 0.72], [0.0, 0.724], [-0.44, 0.724], [-0.9, 0.79], [-1.34, 0.8], [-1.6, 0.785], [-1.9, 0.735]],
    innerX: [[1.8, 0.47], [1.34, 0.57], [1.0, 0.69], [0.6, 0.745], [0.2, 0.725], [-0.15, 0.69], [-0.44, 0.625], [-0.62, 0.55], [-0.95, 0.45], [-1.5, 0.39], [-2.05, 0.35]],
    innerY: [[1.8, 0.545], [1.6, 0.592], [1.34, 0.652], [1.0, 0.7], [0.6, 0.716], [-0.44, 0.73], [-0.62, 0.7], [-0.95, 0.6], [-1.5, 0.55], [-2.05, 0.53]],
    middle: [[1.8, 0.578], [1.6, 0.614], [1.34, 0.664], [1.1, 0.7], [0.6, 0.73], [-0.44, 0.74], [-2.05, 0.55]],
  },
  at: [1.8, 0.94, 0.8, 0.6, 0.35, 0.1, -0.15, -0.44, -0.88, -1.76, -1.9],
  keep: [1.8, 0.6, 0.1, -0.44, -0.88, -1.9],
  nose: [
    [[0, 0.1, 2.24], [0, 0.165, 2.27], [0, 0.33, 2.295], [0, 0.39, 2.265], [0, 0.47, 2.1]],
    [[0.22, 0.1, 2.235], [0.22, 0.165, 2.265], [0.22, 0.33, 2.288], [0.22, 0.39, 2.256], [0.21, 0.468, 2.085]],
    [[0.44, 0.1, 2.21], [0.44, 0.17, 2.24], [0.44, 0.335, 2.258], [0.44, 0.394, 2.224], [0.41, 0.468, 2.06]],
    [[0.64, 0.1, 2.14], [0.64, 0.17, 2.165], [0.635, 0.345, 2.175], [0.625, 0.404, 2.142], [0.585, 0.48, 2.0]],
    [[0.8, 0.1, 2.035], [0.805, 0.18, 2.055], [0.8, 0.355, 2.055], [0.785, 0.42, 2.03], [0.745, 0.505, 1.935]],
    [[0.91, 0.1, 1.925], [0.92, 0.2, 1.93], [0.918, 0.375, 1.925], [0.905, 0.45, 1.91], [0.865, 0.54, 1.86]],
  ],
  tail: [],
  // A windscreen far forward and very flat: its foot is nearly over the front axle.
  foot: [[0, 1.25], [0.28, 1.21], [0.52, 1.06], [0.67, 0.84], [0.735, 0.6]],
  roof: [
    [0.38, [0.655, 0.85], [0.45, 0.94], 0.978],
    [0.12, [0.652, 0.862], [0.47, 0.968], 1.012],
    [-0.15, [0.62, 0.865], [0.47, 0.968], 1.016],
    [-0.4, [0.56, 0.858], [0.44, 0.95], 1.002],
    [-0.62, [0.5, 0.84], [0.35, 0.93], 0.975],
    [-0.95, [0.425, 0.77], [0.33, 0.86], 0.925],
    [-1.5, [0.38, 0.69], [0.33, 0.755], 0.782],
    [-2.05, [0.345, 0.625], [0.3, 0.695], 0.715],
  ],
  hidden: [0.6, -0.44],
  open: [-0.44, -0.88],
  crisp: true,
};
/** Behind the doors: the buttress's inner edge over the tunnel, which becomes the inner edge of the haunch, and the wall below it. */
const EDGE_X = curve([[-0.88, 0.44], [-0.98, 0.49], [-1.2, 0.56], [-1.45, 0.6], [-1.9, 0.53]]);
const EDGE_Y = curve([[-0.88, 0.885], [-0.98, 0.855], [-1.2, 0.81], [-1.45, 0.785], [-1.9, 0.725]]);
const WALL_X = curve([[-0.88, 0.73], [-0.962, 0.655], [-1.1, 0.635], [-1.72, 0.625], [-1.9, 0.56]]);
/** The floor of the tunnel. */
const BED = 0.5;

/** The haunches, the tunnels and the buttresses. */
function behindTheDoors(b: Shell) {
  const { m, near, line: l } = b;
  const all = <T>(a: T[]) => (near ? a : a.filter((_, i) => i % 2 === 0));
  const zs = b.stations.filter((z) => z <= -0.879);
  const door = b.side(-0.44, 0.1);
  const strip = (mat: Mat, a: P[], c: P[], dir: P) => {
    for (let k = 1; k < a.length; k++) for (const t of [[a[k - 1], c[k - 1], c[k]], [a[k - 1], c[k], a[k]]] as [P, P, P][]) m.tri(mat, ...t, { dir });
  };

  // Over the top of a haunch at one place, from its outer edge to the edge over the tunnel; then under that edge and down the wall.
  const top = (z: number): P[] => {
    const [ex, ey, cx, cy, ix, iy] = [l.edge(z), l.edgeY(z), l.crestX(z), l.crestY(z), EDGE_X(z), EDGE_Y(z)];
    return all([[ex, ey, z], [(ex + cx) / 2, ey + (cy - ey) * 0.62, z], [cx, cy, z], [(cx + ix) / 2, (cy + iy) / 2 + 0.008, z], [ix, iy, z]]);
  };
  const wall = (z: number): P[] => [[EDGE_X(z), EDGE_Y(z), z], [EDGE_X(z) + 0.012, EDGE_Y(z) - 0.035, z], [WALL_X(z), Math.min(l.crestY(z), EDGE_Y(z)) - 0.055, z], [WALL_X(z), BED, z]];
  for (let i = 1; i < zs.length; i++) {
    strip('Paint', top(zs[i - 1]), top(zs[i]), [0, 1, 0]);
    strip('Paint', wall(zs[i - 1]), wall(zs[i]), [-1, -0.2, 0]);
  }

  // The front edge of the haunch leans back, from the foot of the door up to the buttress. Behind it the haunch opens.
  const first = zs[0];
  const [, , low, high, edge] = b.side(first, 0.1);
  const [tip, lean]: P[] = [door[2], [0.81, 0.6, -0.7]];
  for (const t of [[tip, low, high], [tip, high, lean], [lean, high, edge]] as [P, P, P][]) m.tri('Paint', ...t, { dir: [1, 0, 0.2] });
  const inner = wall(first);
  for (const t of [[tip, lean, inner[3]], [lean, inner[2], inner[3]], [lean, edge, inner[2]]] as [P, P, P][]) m.tri('Paint', ...t, { dir: [-1, 0, 0.1] });

  // The buttress: from the edge of the roof out to the haunch.
  const arch: P[][] = [
    all([[0.495, 0.95, -0.36], [0.44, 0.968, -0.41], [0.385, 0.977, -0.46], [0.325, 0.985, -0.53], [0.26, 0.985, -0.6]]),
    all([[0.672, 0.85, -0.68], [0.605, 0.88, -0.69], [0.525, 0.905, -0.7], [0.44, 0.928, -0.72], [0.35, 0.945, -0.74]]),
    top(first),
  ];
  const drop = ([x, y, z]: P): P => [x, y - 0.035, z];
  for (let i = 1; i < arch.length; i++) {
    const [p, q] = [arch[i - 1], arch[i]];
    strip('Paint', p, q, [0, 1, 0]);
    strip('Trim', p.map(drop), q.map(drop), [0, -1, 0]);
    const n = p.length - 1;
    strip('Paint', [p[0], drop(p[0])], [q[0], drop(q[0])], [1, 0, 0]);
    strip('Paint', [p[n], drop(p[n])], [q[n], drop(q[n])], [-1, 0, 0]);
  }

  // The flank of the narrow tail: from the door it bends inwards under the buttress.
  const base = (z: number): P => [l.innerX(z), l.innerY(z) + 0.004, z];
  const flank: P[][] = [
    [door[2], door[3], door[4], base(-0.44)],
    [[0.7, 0.43, -0.64], [0.615, 0.54, -0.64], [0.56, 0.64, -0.64], base(-0.64)],
    [[0.54, 0.47, -0.88], [0.5, 0.52, -0.88], [0.485, 0.565, -0.88], base(-0.88)],
    [[0.42, BED, -1.5], [0.41, 0.515, -1.5], [0.4, 0.53, -1.5], base(-1.5)],
    [[0.38, BED, -2.05], [0.37, 0.51, -2.05], [0.36, 0.52, -2.05], base(-2.05)],
  ];
  for (let i = 1; i < flank.length; i++) strip(i === 1 ? 'Paint' : 'Paint2', flank[i - 1], flank[i], [1, 0.1, 0]);
  m.tri('Dark', door[2], flank[1][0], low, UP);
  m.face('Dark', [flank[1][0], flank[2][0], [0.73, BED, -0.88], low], UP);
  m.face('Dark', [[0.36, BED, -0.88], [0.76, BED, -0.88], [0.66, BED, -2.02], [0.33, BED, -2.02]], UP);

  // The back of the haunch, with a lip that hangs over it. It reaches in to the tail, lower down than on top.
  const last = zs[zs.length - 1];
  const out = b.side(last, 0.332);
  const back: P[][] = [
    [[0.5, 0.41, -2.07], [0.5, 0.47, -2.1], [0.5, 0.55, -2.09], [0.5, 0.63, -2.07], [0.49, 0.71, -2.1]],
    [[0.67, 0.385, -2.045], [0.675, 0.46, -2.07], [0.675, 0.55, -2.065], [0.675, 0.63, -2.045], [0.665, 0.712, -2.065]],
    [[0.83, 0.355, -1.985], [0.84, 0.445, -2.005], [0.84, 0.54, -2.0], [0.835, 0.625, -1.985], [0.815, 0.706, -1.99]],
    out,
  ];
  for (let i = 1; i < back.length; i++) strip('Paint', back[i - 1], back[i], [0.2, 0, -1]);
  const end = top(last);
  const lip = back.map((c) => c[4]).reverse();
  if (near) {
    const over: P[] = [end[0], lip[1], lip[1], lip[2], lip[3]];
    strip('Paint', end, over, UP.dir);
    // The lip.
    const hang = lip.map(([x, y, z], i): P => [x - (i > 1 ? 0.03 : 0), y + [0, 0.002, 0.006, 0.016][i], z - [0, 0.03, 0.06, 0.08][i]]);
    strip('Paint', lip, hang, UP.dir);
    strip('Paint', lip.map(([x, y, z]): P => [x, y - 0.014, z]), hang, [0, -1, -0.3]);
  } else strip('Paint', end, [end[0], lip[1], lip[3]], UP.dir);
  strip('Paint', wall(last).slice(0, 1).concat(wall(last).slice(3)), [lip[3], [0.5, 0.47, -2.1]], [-1, 0, 0]);
}
const UP = { dir: [0, 1, 0] as P };

export function fordGTLate(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  // The narrow tail behind the cabin has a colour of its own, as on the real cars.
  for (const t of b.m.tris) if (t.mat === 'Paint' && t.p.every(([x, y, z]) => z < -0.61 && x < 0.52 && y > 0.45)) t.mat = 'Paint2';
  behindTheDoors(b);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.72 && p[0] < 0.75 && p[2] > -0.75;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen(0.012, false);
  b.glass({ ...side, shape: [[0.59, 0.722], [0.375, 0.872], [0.15, 0.95], [-0.16, 0.95], [-0.36, 0.91], [-0.52, 0.82], [-0.47, 0.75], [-0.3, 0.73]], zone: cabin });

  // The mouth: one opening that widens downwards.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.115], [0.57, 0.115], [0.535, 0.2], [0.42, 0.312], [0.36, 0.322], [0, 0.322]] });
  m.face('Trim', [[0, 0.06, 2.22], [0.62, 0.06, 2.12], [0.62, 0.105, 2.12], [0, 0.105, 2.22]], { dir: [0, 0, 1] });
  if (near) {
    // A frame of black bars stands in it.
    for (const s of [[[0, 0.15], [0.52, 0.15], [0.51, 0.165], [0, 0.165]], [[0, 0.275], [0.44, 0.275], [0.43, 0.29], [0, 0.29]], [[0.24, 0.165], [0.255, 0.165], [0.255, 0.275], [0.24, 0.275]]] as Pt[][]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: s });
  }

  // The lamps, seen from above: a wide leaf with a point ahead, dark, with three round lights in a row.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.4 && p[1] > 0.4 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.555, 2.02], [0.565, 1.9], [0.66, 1.74], [0.79, 1.68], [0.865, 1.7], [0.87, 1.78], [0.8, 1.9], [0.68, 1.99]] });
  if (!near) m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: [[0.63, 1.945], [0.61, 1.905], [0.77, 1.735], [0.83, 1.755], [0.8, 1.815]] });
  else for (const [x, z, r] of [[0.648, 1.905, 0.043], [0.725, 1.845, 0.046], [0.8, 1.775, 0.041]]) {
    m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, z, r * 1.2, 10) });
    m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: disc(x, z, r * 0.92, 10) });
  }

  // The bonnet: a deep opening on each side that lets the air out towards the windscreen.
  const bonnet = (p: P) => p[2] > 1 && p[1] > 0.45 && p[0] < 0.75;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Paint', depth: 0.06, shape: [[0.17, 1.94], [0.52, 1.79], [0.555, 1.33], [0.24, 1.5]], zone: bonnet });
  if (near) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0, 1.76], [0.07, 1.6], [0, 1.59]], zone: bonnet });

  // The glass over the engine, under a black hump, with louvres beside it.
  const engine = (p: P) => p[2] < -0.6 && p[0] < 0.42 && p[1] > 0.7;
  b.glass({ axis: 1, shape: [[0, -0.64], [0.235, -0.66], [0.255, -1.5], [0, -1.53]], zone: engine });
  if (near) for (let i = 0; i < 6; i++) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.275, -0.8 - i * 0.12], [0.335, -0.77 - i * 0.12], [0.335, -0.85 - i * 0.12], [0.275, -0.88 - i * 0.12]], zone: engine });
  m.hexa('Trim', [[0, 0.97, -0.58], [0.2, 0.965, -0.6], [0.2, 0.985, -0.66], [0, 1.0, -0.66], [0, 0.9, -1.12], [0.19, 0.885, -1.1], [0.2, 0.965, -0.92], [0, 0.985, -0.93]]);

  // The tail: one round lamp stands out of each corner, in a dark hollow.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.62, 0.5], [0.8, 0.49], [0.92, 0.6], [0.915, 0.665], [0.65, 0.675], [0.61, 0.6]] });
  roundLamp(m, detail, [0.74, 0.585, -2.09], 0.082, 'Dark', 0.62);
  if (near) m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(0.735, 0.585, 0.034, 10) });
  // The middle: the narrow tail ends in black, with a bar of paint across below it and two round openings.
  m.face('Dark', [[0, 0.4, -2.06], [0.5, 0.4, -2.06], [0.5, BED, -2.06], [0.34, BED + 0.02, -2.06], [0.34, 0.62, -2.06], [0.29, 0.69, -2.06], [0, 0.705, -2.06]], { dir: [0, 0, -1] });
  m.plate('Paint', [[0, 0.395, -2.095], [0.5, 0.41, -2.095], [0.5, 0.465, -2.095], [0, 0.455, -2.095]], [0, 0, 0.03]);
  if (near) {
    pipe(b, 0.088, 0.565, -2.11, 0.058);
    m.sticker({ ...side, mat: 'Steel', depth: 0.006, shape: disc(-0.56, 0.7, 0.03, 10), zone: (p) => p[0] < 0.75 && p[1] > 0.55 });
    b.lines([[[0.6, 0.2], [0.55, 0.68]], [[-0.36, 0.2], [-0.4, 0.7]]], (p) => p[0] > 0.6 && p[1] < 0.75);
    // The foot of the door lies deeper, under a crease that climbs to the haunch, and a small hole ends it.
    m.inlay({ ...side, mat: 'Paint', wall: 'Paint', depth: 0.03, shape: [[0.72, 0.17], [0.62, 0.235], [-0.43, 0.39], [-0.6, 0.17]], zone: flank });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.34, 0.27], [-0.5, 0.21], [-0.5, 0.33]], zone: flank });
    for (const [y, x] of [[0.2, 0], [0.28, 0.01]]) m.plate('Trim', [[0.89 - x, y, 2.0], [0.94, y + 0.008, 1.94], [0.985, y + 0.035, 1.76], [0.93, y + 0.035, 1.78]], [0, 0.011, 0]);
    // The exhaust comes out of the sill, ahead of the rear wheel.
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.7, 0.12], [-0.93, 0.12], [-0.94, 0.215], [-0.78, 0.205]], zone: flank });
    m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.01, shape: disc(-0.87, 0.165, 0.03, 8), zone: flank });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-1.775, 0.56], [-1.805, 0.56], [-1.805, 0.67], [-1.775, 0.67]], zone: flank });
  }
  b.mirror([0.905, 0.785, 0.47], [0.73, 0.72, 0.6]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.345], [0.73, 2.25], [0.9, 2.1], [0.985, 1.9]],
    wing: { lift: -0.005, half: 0.875, support: { x: 0.33, shapes: [[[-2.1, 0.985], [-2.22, 0.985], [-2.31, 0.84], [-2.22, 0.84]], [[-2.22, 0.84], [-2.31, 0.84], [-2.325, 0.7], [-2.23, 0.7]], [[-2.23, 0.7], [-2.325, 0.7], [-2.25, 0.5], [-2.05, 0.43], [-2.05, 0.52]]] } },
    plate: [[-2.06, 0.915], [-2.06, 1.02], [-2.42, 1.045], [-2.42, 0.915], [-2.3, 0.895]],
    sill: [[0.95, 0.15], [0.7, 0.165], [-0.2, 0.15], [-0.94, 0.13]],
    diffuser: { high: 0.25, wide: 0.72, fins: [0.16, 0.38, 0.6, 0.82] },
    wall: [[-1.72, 0.055], [-2.2, 0.08], [-2.25, 0.27], [-1.95, 0.3]],
  });
  return assemble(m.mirrored(), detail, 'dark');
}
