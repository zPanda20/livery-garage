import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Nissan GT-R Nismo GT3 of 2018, the update of the tall, square GT-R (`nissanGTR.ts`), after Luke's pictures. The two are pushed
 * apart on purpose: this one has a lower nose, a bonnet that falls further, round shoulders and slimmer lamps, a V round the grille,
 * red slashes in the mouth, dive planes, slats over the front wheels, an open flank behind them, and a wing on arms like a V.
 * The kinked rear pillar and the four round lamps stay: they are the family.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  even: true,
  lines: {
    sill: [[1.76, 0.955], [1.36, 0.985], [0.95, 0.965], [0.6, 0.9], [-0.45, 0.905], [-0.8, 0.96], [-1.36, 0.99], [-1.78, 0.955]],
    belt: [[1.76, 0.955], [1.36, 0.99], [0.95, 0.965], [0.6, 0.89], [0.0, 0.885], [-0.45, 0.9], [-0.8, 0.965], [-1.36, 0.993], [-1.78, 0.955]],
    beltY: [[1.76, 0.4], [0.9, 0.5], [0.0, 0.56], [-0.8, 0.62], [-1.78, 0.56]],
    edge: [[1.76, 0.87], [1.36, 0.905], [0.95, 0.89], [0.6, 0.845], [0.0, 0.84], [-0.5, 0.85], [-0.9, 0.895], [-1.36, 0.91], [-1.78, 0.87]],
    edgeY: [[1.76, 0.55], [1.6, 0.62], [1.36, 0.695], [1.0, 0.72], [0.5, 0.745], [0.0, 0.77], [-0.5, 0.79], [-0.9, 0.805], [-1.36, 0.8], [-1.78, 0.765]],
    crestX: [[1.76, 0.77], [1.36, 0.8], [0.9, 0.8], [0.2, 0.79], [-0.5, 0.8], [-0.9, 0.82], [-1.36, 0.82], [-1.78, 0.775]],
    crestY: [[1.76, 0.618], [1.6, 0.69], [1.36, 0.76], [1.0, 0.786], [0.5, 0.803], [0.0, 0.826], [-0.5, 0.85], [-0.9, 0.876], [-1.36, 0.882], [-1.78, 0.86]],
    innerX: [[1.76, 0.5], [1.36, 0.57], [0.9, 0.66], [0.35, 0.745], [-0.5, 0.755], [-0.9, 0.73], [-1.4, 0.65], [-1.78, 0.57]],
    innerY: [[1.76, 0.58], [1.6, 0.628], [1.36, 0.692], [0.9, 0.778], [0.35, 0.836], [-0.5, 0.868], [-0.9, 0.89], [-1.4, 0.91], [-1.78, 0.902]],
    middle: [[1.76, 0.608], [1.6, 0.654], [1.36, 0.716], [0.9, 0.808], [0.5, 0.868], [-1.0, 0.905], [-1.5, 0.93], [-1.78, 0.925]],
  },
  at: [1.76, 0.95, 0.75, 0.6, 0.1, -0.4, -0.62, -0.85, -1.78],
  keep: [1.76, 0.65, 0.3, -0.1, -0.65, -1.78],
  // Low, leaning back and swept: the bonnet runs down almost to the mouth.
  nose: [
    [[0, 0.11, 2.29], [0, 0.26, 2.3], [0, 0.378, 2.295], [0, 0.475, 2.25], [0, 0.52, 2.14]],
    [[0.25, 0.11, 2.27], [0.25, 0.26, 2.28], [0.25, 0.378, 2.27], [0.25, 0.47, 2.22], [0.24, 0.516, 2.115]],
    [[0.49, 0.11, 2.21], [0.5, 0.26, 2.215], [0.5, 0.368, 2.195], [0.48, 0.458, 2.13], [0.44, 0.513, 2.04]],
    [[0.69, 0.11, 2.1], [0.7, 0.26, 2.1], [0.69, 0.358, 2.075], [0.66, 0.445, 2.01], [0.6, 0.515, 1.94]],
    [[0.83, 0.11, 1.98], [0.84, 0.26, 1.975], [0.83, 0.363, 1.95], [0.8, 0.445, 1.905], [0.73, 0.525, 1.86]],
    [[0.92, 0.11, 1.86], [0.925, 0.26, 1.855], [0.915, 0.368, 1.84], [0.885, 0.455, 1.82], [0.82, 0.535, 1.8]],
  ],
  // Rounder at the corners than the first car's, with a lip that kicks up.
  tail: [
    [[0, 0.32, -2.2], [0, 0.46, -2.285], [0, 0.6, -2.28], [0, 0.8, -2.215], [0, 0.915, -2.265]],
    [[0.33, 0.32, -2.19], [0.33, 0.46, -2.272], [0.33, 0.6, -2.265], [0.33, 0.8, -2.2], [0.33, 0.908, -2.245]],
    [[0.61, 0.29, -2.14], [0.62, 0.45, -2.21], [0.62, 0.6, -2.2], [0.61, 0.79, -2.13], [0.58, 0.886, -2.16]],
    [[0.8, 0.22, -2.03], [0.81, 0.44, -2.07], [0.81, 0.59, -2.055], [0.785, 0.76, -1.995], [0.72, 0.85, -1.99]],
    [[0.915, 0.16, -1.89], [0.92, 0.42, -1.9], [0.915, 0.58, -1.895], [0.875, 0.73, -1.875], [0.8, 0.826, -1.87]],
  ],
  foot: [[0, 0.95], [0.28, 0.93], [0.53, 0.865], [0.675, 0.76], [0.75, 0.62]],
  roof: [
    [0.03, [0.71, 0.965], [0.59, 1.115], 1.178],
    [-0.18, [0.72, 0.975], [0.605, 1.145], 1.212],
    [-0.5, [0.725, 0.98], [0.605, 1.15], 1.22],
    [-0.8, [0.72, 0.98], [0.59, 1.125], 1.196],
    [-1.08, [0.705, 0.975], [0.57, 1.07], 1.138],
    [-1.4, [0.65, 0.955], [0.54, 0.99], 1.046],
    [-1.74, [0.59, 0.918], [0.49, 0.925], 0.95],
  ],
  hidden: [0.35, -1.2],
};

/** Each arm of the wing is a V: two thin rods that part upwards. */
const ARM: Pt[][] = [
  [[-2.03, 0.89], [-2.065, 0.89], [-2.03, 1.1], [-2.0, 1.1]],
  [[-2.03, 0.89], [-2.065, 0.89], [-2.17, 1.11], [-2.14, 1.11]],
];

export function nissanGTRNismo(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.83 && p[0] < 0.8;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and a wedge behind it that ends at the kinked pillar.
  b.glass({ ...side, shape: [[0.42, 0.868], [0.15, 1.015], [-0.04, 1.08], [-0.25, 1.11], [-0.56, 1.11], [-0.6, 0.905], [-0.1, 0.882]], zone: cabin });
  b.glass({ ...side, shape: [[-0.68, 0.91], [-0.645, 1.102], [-0.8, 1.078], [-0.93, 1.042], [-1.09, 0.952], [-1.04, 0.925]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.96], [0.47, -1.0], [0.51, -1.08], [0.47, -1.6], [0.42, -1.68], [0, -1.7]], zone: (p) => p[1] > 0.93 && p[0] < 0.61 });

  // The mouth: black from the V of the grille down to the ground, between corners that lean in, with a red slash in each.
  const nose = { ...front, zone: (p: P) => p[2] > 1.7 };
  b.cut({ ...nose, mat: 'Dark', depth: 0.05, shape: [[0, 0.112], [0.53, 0.112], [0.47, 0.395], [0.365, 0.482], [0, 0.492]] });
  // The V: a bright band from the bonnet's edge down each side and across under the grille.
  for (const shape of [[[0, 0.358], [0.262, 0.365], [0.272, 0.391], [0, 0.383]], [[0.262, 0.365], [0.3, 0.367], [0.405, 0.46], [0.362, 0.478], [0.272, 0.391]]] as Pt[][]) m.sticker({ ...nose, on: ['Dark'], mat: 'Steel', depth: near ? 0.054 : 0.01, shape });
  // The slash, with its foot along the ground.
  for (const shape of [[[0.375, 0.315], [0.405, 0.315], [0.468, 0.15], [0.428, 0.15]], [[0.428, 0.15], [0.44, 0.122], [0.527, 0.122], [0.522, 0.15]]] as Pt[][]) m.sticker({ ...nose, on: ['Dark'], mat: 'Paint2', depth: near ? 0.052 : 0.01, shape });
  if (near) {
    inside(b, front, 'Trim', [[[0, 0.322], [0.44, 0.322], [0.43, 0.35], [0, 0.35]]], 0.04);
    inside(b, front, 'Trim', [[[0.01, 0.135], [0.185, 0.135], [0.185, 0.305], [0.01, 0.305]], [[0.2, 0.135], [0.39, 0.135], [0.35, 0.305], [0.2, 0.305]]], 0.012);
    inside(b, front, 'Trim', [[[0, 0.428], [0.32, 0.428], [0.33, 0.439], [0, 0.439]]], 0.02);
  }

  // The lamps are slim: a long blade that climbs back over the wing, with a line of light along its upper edge.
  const lamp = { axis: 1 as const, zone: (p: P) => p[2] > 1.35 && p[1] > 0.42 && p[0] < 0.9 };
  const slim: Pt[] = [[0.565, 2.005], [0.6, 2.035], [0.75, 1.945], [0.812, 1.8], [0.832, 1.47], [0.8, 1.48]];
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: near ? slim : [slim[0], slim[1], slim[2], slim[4]] });
  m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.574, 1.998], [0.592, 2.012], [0.822, 1.49], [0.802, 1.488]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: [[0.61, 2.012], [0.742, 1.936], [0.8, 1.795], [0.82, 1.54]] });
    for (const [x, z] of [[0.685, 1.93], [0.742, 1.84]]) {
      m.sticker({ ...lamp, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(x, z, 0.04, 8) });
      m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x, z, 0.03, 8) });
    }
  }

  // One slanted outlet on each side of the bonnet, and slats over the front wheels.
  const above = (p: P) => p[2] > 0.5 && p[1] > 0.5 && p[0] < 0.92;
  b.cut({ axis: 1, mat: 'Dark', depth: 0.035, shape: [[0.2, 1.5], [0.47, 1.36], [0.5, 1.2], [0.23, 1.31]], zone: above });
  b.louvres([[0.715, 1.44], [0.715, 1.02]], [[0.86, 1.4], [0.86, 0.98]], 5, 0.5, above);
  if (near) for (const [p, q] of [[[0.46, 2.0], [0.56, 1.6]], [[0.56, 1.6], [0.68, 0.8]]] as [Pt, Pt][]) m.sticker({ axis: 1, on: ['Paint'], mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: above });

  // Behind the front wheel the flank is open: a deep wedge under a blade of paint, with slats in it.
  b.cut({ ...side, mat: 'Dark', depth: 0.09, shape: [[0.945, 0.16], [0.93, 0.5], [0.86, 0.6], [0.46, 0.27], [0.43, 0.16]], zone: flank });
  if (near) for (const z of [0.83, 0.7]) inside(b, side, 'Trim', [[[z, 0.18], [z + 0.03, 0.18], [z + 0.05, 0.42], [z + 0.02, 0.42]]], 0.05);
  // The intake ahead of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.62, 0.58], [-0.83, 0.62], [-0.84, 0.4], [-0.68, 0.4]], zone: flank });
  // The skirt is black, with bare panels and the exhaust in it, and a red line along its foot.
  const box = (z: number): P[] => [[0.8, 0.09, z], [0.985, 0.09, z], [0.955, 0.24, z], [0.8, 0.255, z]];
  m.hexa('Trim', [...box(0.92), ...box(-0.92)]);
  if (near) {
    const skirt = { ...side, zone: (p: P) => p[0] > 0.93 && p[1] < 0.26 };
    for (const z of [0.3, 0.06, -0.18]) m.sticker({ ...skirt, on: ['Trim'], mat: 'Steel', depth: 0.004, shape: [[z, 0.105], [z + 0.03, 0.225], [z - 0.17, 0.225], [z - 0.2, 0.105]] });
    m.sticker({ ...skirt, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: disc(-0.52, 0.165, 0.052, 10) });
    b.lines([[[0.46, 0.78], [0.42, 0.3]], [[0.42, 0.3], [-0.45, 0.3]], [[-0.45, 0.3], [-0.56, 0.45]], [[-0.56, 0.45], [-0.56, 0.84]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.36, 0.725], [-0.53, 0.735], [-0.53, 0.75], [-0.36, 0.74]], zone: flank });
  }

  // Four round lamps, the outer ones larger.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 && p[1] > 0.15 };
  for (const [x, y, r] of [[0.69, 0.75, 0.092], [0.472, 0.738, 0.072]]) {
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: disc(x, y, r * 1.12, near ? 12 : 6) });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: disc(x, y, r, near ? 12 : 6) });
    if (near) {
      m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.002, shape: disc(x, y, r * 0.48, 8) });
      m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, y, r * 0.38, 8) });
    }
  }
  if (near) for (const [p, q] of [[[0, 0.6], [0.31, 0.6]], [[0.31, 0.6], [0.36, 0.8]], [[0.36, 0.8], [0.4, 0.86]]] as [Pt, Pt][]) m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
  // The whole foot of the bumper is black, and sweeps up at the corners.
  b.cut({ ...back, mat: 'Dark', wall: 'Paint', depth: 0.02, shape: [[0, 0.52], [0.22, 0.52], [0.25, 0.6], [0, 0.6]] });
  for (const shape of [[[0, 0.3], [0.6, 0.25], [0.6, 0.4], [0, 0.42]], [[0.6, 0.25], [0.9, 0.17], [0.81, 0.462], [0.6, 0.4]]] as Pt[][]) m.sticker({ ...back, on: ['Paint'], mat: 'Trim', depth: 0.004, shape });
  m.sticker({ ...back, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0, 0.32], [0.5, 0.3], [0.45, 0.375], [0, 0.4]] });
  if (near) for (const shape of [[[0, 0.42], [0.6, 0.4], [0.6, 0.414], [0, 0.434]], [[0.6, 0.4], [0.81, 0.462], [0.81, 0.476], [0.6, 0.414]]] as Pt[][]) m.sticker({ ...back, on: ['Paint', 'Trim'], mat: 'Paint2', depth: 0.007, shape });

  b.mirror([0.895, 0.92, 0.34], [0.77, 0.82, 0.44]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.5, 2.33], [0.78, 2.2], [0.95, 2.02], [0.995, 1.8]],
    sill: [[0.93, 0.1], [-0.93, 0.1]],
    dives: [
      [[0.77, 0.36, 1.99], [0.885, 0.355, 1.88], [0.996, 0.5, 1.75], [0.9, 0.49, 1.78]],
      [[0.8, 0.22, 1.99], [0.91, 0.215, 1.89], [0.998, 0.33, 1.73], [0.91, 0.325, 1.76]],
    ],
    diffuser: { edge: [[0, 0.24, -2.3], [0.5, 0.24, -2.29], [0.66, 0.2, -2.26], [0.76, 0.13, -2.21], [0.78, 0.07, -2.2]], fins: [0.13, 0.32, 0.52] },
    wing: { lift: 0.05, mat: 'Paint', half: 0.95, support: { x: 0.26, shapes: ARM } },
    plate: { shape: [[-1.93, 1.03], [-1.95, 1.18], [-2.41, 1.24], [-2.42, 1.05]], mat: 'Paint2' },
    edges: 'Paint2',
  });
  return assemble(m.mirrored(), detail);
}
