import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The early Ford GT, after photos of the Robertson Racing car that Doran built from the 2005 road car and that came third in its
 * class at Le Mans in 2011: the GT40's shape with two round lights under a clear square cover, two painted channels in the bonnet,
 * lights in the mouth, a painted scoop on the haunch, one round lamp in each corner of an upright tail, and a wing below the roof
 * that hangs from two arms in the middle. It is the GT1 car's calmer sister.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.8, 0.92], [1.34, 0.965], [0.95, 0.945], [0.6, 0.895], [-0.4, 0.9], [-0.92, 0.96], [-1.85, 0.925]],
    belt: [[1.8, 0.94], [1.34, 0.992], [0.95, 0.965], [0.55, 0.905], [0.0, 0.89], [-0.5, 0.915], [-0.92, 0.975], [-1.34, 0.993], [-1.85, 0.945]],
    beltY: [[1.8, 0.4], [0.9, 0.46], [0.0, 0.48], [-0.8, 0.54], [-1.85, 0.52]],
    edge: [[1.8, 0.87], [1.34, 0.915], [0.95, 0.89], [0.5, 0.848], [0.0, 0.84], [-0.5, 0.865], [-0.92, 0.912], [-1.34, 0.92], [-1.85, 0.87]],
    edgeY: [[1.8, 0.55], [1.6, 0.64], [1.34, 0.712], [1.0, 0.705], [0.5, 0.672], [0.0, 0.672], [-0.5, 0.71], [-0.92, 0.75], [-1.34, 0.765], [-1.6, 0.755], [-1.85, 0.73]],
    crestX: [[1.8, 0.76], [1.34, 0.77], [0.9, 0.775], [0.3, 0.795], [-0.5, 0.8], [-1.34, 0.79], [-1.85, 0.75]],
    crestY: [[1.8, 0.598], [1.6, 0.698], [1.34, 0.767], [1.0, 0.76], [0.5, 0.722], [0.0, 0.72], [-0.5, 0.762], [-0.92, 0.81], [-1.34, 0.832], [-1.6, 0.826], [-1.85, 0.806]],
    innerX: [[1.8, 0.5], [1.34, 0.56], [0.9, 0.67], [0.5, 0.73], [-0.2, 0.73], [-0.7, 0.68], [-1.2, 0.58], [-1.85, 0.5]],
    innerY: [[1.8, 0.565], [1.6, 0.628], [1.34, 0.685], [0.9, 0.742], [0.5, 0.735], [-0.2, 0.74], [-0.7, 0.77], [-1.2, 0.79], [-1.85, 0.79]],
    middle: [[1.8, 0.592], [1.6, 0.648], [1.34, 0.7], [0.9, 0.765], [0.5, 0.78], [-0.7, 0.78], [-1.2, 0.795], [-1.85, 0.796]],
  },
  at: [1.8, 0.94, 0.82, 0.65, 0.5, 0.3, 0.1, -0.15, -0.36, -0.6, -0.82, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  nose: [
    [[0, 0.09, 2.23], [0, 0.155, 2.25], [0, 0.36, 2.29], [0, 0.41, 2.335], [0, 0.505, 2.19]],
    [[0.22, 0.09, 2.22], [0.22, 0.155, 2.24], [0.22, 0.36, 2.28], [0.22, 0.41, 2.325], [0.21, 0.503, 2.178]],
    [[0.44, 0.09, 2.18], [0.44, 0.155, 2.2], [0.44, 0.362, 2.235], [0.44, 0.413, 2.275], [0.41, 0.5, 2.13]],
    [[0.63, 0.09, 2.11], [0.635, 0.16, 2.13], [0.635, 0.365, 2.15], [0.625, 0.42, 2.18], [0.575, 0.5, 2.06]],
    [[0.79, 0.09, 2.01], [0.8, 0.18, 2.025], [0.8, 0.37, 2.03], [0.78, 0.43, 2.04], [0.71, 0.512, 1.95]],
    [[0.895, 0.09, 1.9], [0.91, 0.21, 1.905], [0.905, 0.385, 1.905], [0.876, 0.455, 1.9], [0.815, 0.54, 1.862]],
  ],
  // An upright panel that leans in towards its foot, over a bumper that stands out like a shelf.
  tail: [
    [[0, 0.32, -2.16], [0, 0.425, -2.21], [0, 0.445, -2.11], [0, 0.735, -2.17], [0, 0.78, -2.2]],
    [[0.32, 0.32, -2.155], [0.32, 0.425, -2.2], [0.32, 0.445, -2.105], [0.32, 0.735, -2.163], [0.31, 0.779, -2.19]],
    [[0.6, 0.31, -2.125], [0.61, 0.425, -2.165], [0.61, 0.445, -2.08], [0.6, 0.732, -2.135], [0.57, 0.777, -2.155]],
    [[0.78, 0.28, -2.08], [0.8, 0.42, -2.115], [0.8, 0.445, -2.045], [0.79, 0.722, -2.095], [0.71, 0.772, -2.11]],
    [[0.885, 0.24, -1.97], [0.91, 0.41, -2.0], [0.915, 0.46, -1.965], [0.88, 0.69, -1.985], [0.79, 0.76, -1.99]],
  ],
  foot: [[0, 1.05], [0.27, 1.02], [0.5, 0.925], [0.66, 0.79], [0.735, 0.6]],
  roof: [
    [0.2, [0.68, 0.905], [0.525, 1.02], 1.058],
    [0.0, [0.69, 0.92], [0.54, 1.045], 1.086],
    [-0.27, [0.685, 0.925], [0.535, 1.05], 1.093],
    [-0.55, [0.645, 0.91], [0.5, 1.025], 1.066],
    [-0.9, [0.57, 0.875], [0.45, 0.955], 0.99],
    [-1.3, [0.5, 0.835], [0.39, 0.88], 0.905],
    [-1.75, [0.43, 0.803], [0.33, 0.81], 0.822],
  ],
  hidden: [0.5, -1.2],
};

export function fordGTEarly(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.745 && p[0] < 0.75;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  b.glass({ ...side, shape: [[0.44, 0.775], [0.17, 0.97], [0.02, 1.01], [-0.38, 1.015], [-0.45, 0.985], [-0.43, 0.775]], zone: cabin });
  // The black intake in the pillar behind the door, and the glass over the engine between the two.
  m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.72, 0.955], [-0.8, 0.845], [-1.16, 0.838]], zone: (p) => p[1] > 0.8 && p[0] < 0.66 });
  b.glass({ axis: 1, shape: [[0, -0.6], [0.41, -0.66], [0.35, -1.2], [0.31, -1.48], [0, -1.52]], zone: (p) => p[1] > 0.83 && p[0] < 0.5 });

  // The mouth: one low mesh opening with two round lights in it, and a slot in the lip on each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.17], [0.41, 0.17], [0.465, 0.35], [0, 0.35]] });
  if (near) for (const y of [0.21, 0.255, 0.3]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, y], [0.42, y], [0.42, y + 0.009], [0, y + 0.009]] });
  if (near) m.sticker({ ...front, on: ['Dark', 'Trim'], mat: 'Steel', depth: 0.05, shape: disc(0.13, 0.258, 0.06, 12) });
  m.sticker({ ...front, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: near ? 0.004 : 0.006, shape: disc(0.13, 0.258, 0.047, near ? 12 : 6) });
  if (near) m.sticker({ ...front, mat: 'Dark', depth: 0.003, shape: [[0.27, 0.112], [0.41, 0.112], [0.425, 0.125], [0.41, 0.14], [0.27, 0.14], [0.255, 0.125]] });
  m.face('Trim', [[0, 0.06, 2.2], [0.62, 0.06, 2.09], [0.62, 0.105, 2.09], [0, 0.105, 2.2]], { dir: [0, 0, 1] });

  // The lamps, seen from above: a square with round corners, pulled out towards the nose, and two round lights side by side in it.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.45 && p[1] > 0.42 };
  const cover: Pt[] = [[0.555, 2.155], [0.6, 2.16], [0.695, 2.09], [0.8, 1.98], [0.864, 1.875], [0.87, 1.785], [0.84, 1.745], [0.605, 1.745], [0.563, 1.78]];
  const middle: Pt = [0.71, 1.92];
  b.cut({ ...wing, mat: 'Dark', depth: 0.006, shape: cover });
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: cover.map(([x, z]): Pt => [middle[0] + (x - middle[0]) * 0.87, middle[1] + (z - middle[1]) * 0.89]) });
  for (const [x, z] of [[0.668, 1.92], [0.771, 1.87]]) {
    if (near) m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.003, shape: disc(x, z, 0.05, 12, 0.88) });
    m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: near ? 0.004 : 0.006, shape: disc(x, z, 0.038, near ? 10 : 6, 0.88) });
  }

  // The channels in the bonnet: the air comes out under a straight edge and runs up a painted ramp that narrows to the windscreen.
  const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.55 && p[0] < 0.62;
  const [z0, z1] = [1.66, 1.1];
  const [low, high]: [Pt, Pt] = [[0.105, 0.525], [0.34, 0.49]];
  if (near) {
    m.inlay({ axis: 1, mat: 'Dark', wall: 'Paint', depth: 0.062, shape: [[low[0], z0], [low[1], z0], [high[1], z1], [high[0], z1]], zone: bonnet });
    const on = (x: number, z: number, down: number): P => [x, b.height(x, z) - down, z];
    const at = (t: number, k: 0 | 1) => low[k] + (high[k] - low[k]) * t;
    for (const [t, u] of [[0.13, 0.4], [0.4, 0.7], [0.7, 1]]) {
      const [za, zb] = [z0 + (z1 - z0) * t, z0 + (z1 - z0) * u];
      const [da, db] = [0.052 * (1 - t) + 0.007, 0.052 * (1 - u) + 0.007];
      m.face('Paint', [on(at(t, 0), za, da), on(at(t, 1), za, da), on(at(u, 1), zb, db), on(at(u, 0), zb, db)], { dir: [0, 1, 0] });
    }
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0, 1.17], [0.115, 1.165], [0.1, 1.1], [0, 1.105]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0, 1.62], [0.03, 1.612], [0.045, 1.59], [0.045, 1.49], [0.03, 1.462], [0, 1.455]], zone: bonnet });
    // The bonnet's edges.
    for (const [p, q] of [[[0.49, 2.14], [0.54, 1.66]], [[0.54, 1.66], [0.51, 1.06]], [[0, z0], [low[0], z0]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: bonnet });
  } else m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[low[0], z0], [low[1], z0], [0.49, 1.45], [0.2, 1.45]], zone: bonnet });

  // The scoop: a black mouth at the end of the door, and a painted pod behind it that swells out of the haunch.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[-0.36, 0.47], [-0.5, 0.43], [-0.56, 0.43], [-0.56, 0.665], [-0.5, 0.665], [-0.38, 0.64]], zone: flank });
  const pod = (z: number, out: number, y0: number, y1: number): P[] => [[0.84, y0, z], [0.9 + out, y0 + 0.025, z], [0.878 + out, y1 - 0.02, z], [0.82, y1, z]];
  m.face('Dark', pod(-0.479, 0.054, 0.45, 0.652), { dir: [0, 0, 1] });
  m.hexa('Paint', [...pod(-0.485, 0.06, 0.435, 0.665), ...pod(-0.84, 0.03, 0.45, 0.67)]);

  // The tail: mesh in the middle, a round lamp in each corner, and two pipes in the bumper below.
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.485], [0.36, 0.485], [0.41, 0.52], [0.41, 0.69], [0.38, 0.715], [0, 0.715]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: disc(0.645, 0.6, 0.105, near ? 14 : 8) });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.018 : 0.006, shape: disc(0.645, 0.6, 0.088, near ? 14 : 8) });
  if (near) {
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: disc(0.645, 0.6, 0.05, 12) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Taillight', depth: 0.003, shape: disc(0.645, 0.6, 0.028, 8) });
    for (const y of [0.53, 0.575, 0.62, 0.665]) m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.015, shape: [[0, y], [0.4, y], [0.4, y + 0.01], [0, y + 0.01]] });
    m.inlay({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0, 0.335], [0.16, 0.335], [0.18, 0.37], [0.16, 0.412], [0, 0.412]] });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.045, shape: disc(0.075, 0.374, 0.05, 12) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.075, 0.374, 0.04, 12) });
    // Slits along the engine's lid, behind the glass.
    for (const x of [0.12, 0.24, 0.36]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: stroke([x, -1.6], [x * 1.05, -1.98], 0.03), zone: (p) => p[1] > 0.75 && p[0] < 0.6 });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.89, 0.63], [-0.965, 0.63], [-0.965, 0.66], [-0.89, 0.66]], zone: flank });
    b.lines([[[0.6, 0.2], [0.6, 0.5]], [[0.6, 0.5], [0.56, 0.7]], [[-0.4, 0.2], [-0.4, 0.45]], [[0.6, 0.2], [-0.4, 0.2]], [[-0.46, 0.68], [-0.46, 0.72]]]);
  }
  b.mirror([0.9, 0.93, 0.58], [0.745, 0.75, 0.6]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.325], [0.68, 2.22], [0.86, 2.06], [0.965, 1.87]],
    wing: { lift: -0.06, forward: 0.2, half: 0.88, support: { x: 0.13, shapes: [[[-1.72, 0.78], [-1.87, 0.78], [-1.98, 0.965], [-1.88, 0.985]], [[-1.88, 0.985], [-1.98, 0.965], [-2.1, 0.965], [-2.1, 1.0], [-2.0, 1.035], [-1.92, 1.028]]] } },
    plate: [[-1.86, 0.85], [-1.85, 0.965], [-2.21, 1.0], [-2.21, 0.87]],
    sill: [[0.96, 0.14], [-0.95, 0.14]],
    diffuser: { high: 0.27, wide: 0.77, end: -2.2, fins: [0.35, 0.7] },
    wall: [[-1.72, 0.055], [-2.13, 0.08], [-2.2, 0.288], [-1.95, 0.29]],
  });
  return assemble(m.mirrored(), detail, 'dark');
}
