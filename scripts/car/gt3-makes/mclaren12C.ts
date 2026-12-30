import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { Shell, type GtSpec } from '../gt1/shell';
import { disc } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The McLaren MP4-12C GT3 of 2012 to 2014, after Luke's pictures of the orange cars. What makes it: the whole door is a dark scoop that
 * runs into the haunch, lamps like boomerangs, a small mouth between two big corner openings, a black panel in the bonnet at the foot of
 * the screen, and a tail that is one black opening with thin lines of light, between two painted corners.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.7, 0.11], [-1.8, 0.16], [-1.9, 0.18]] },
  lines: {
    sill: [[1.82, 0.94], [1.36, 0.965], [0.964, 0.955], [0.71, 0.93], [-0.406, 0.935], [-0.964, 0.97], [-1.87, 0.915]],
    belt: [[1.82, 0.95], [1.36, 0.988], [0.964, 0.955], [0.66, 0.9], [0, 0.895], [-0.457, 0.93], [-0.913, 0.98], [-1.36, 0.994], [-1.87, 0.93]],
    beltY: [[1.82, 0.37], [0.913, 0.42], [0, 0.45], [-0.812, 0.56], [-1.87, 0.52]],
    edge: [[1.82, 0.862], [1.36, 0.905], [0.964, 0.885], [0.609, 0.85], [0, 0.84], [-0.507, 0.86], [-0.913, 0.895], [-1.36, 0.9], [-1.87, 0.85]],
    edgeY: [[1.82, 0.54], [1.62, 0.64], [1.36, 0.735], [1.015, 0.728], [0.76, 0.705], [0.5, 0.7], [0, 0.735], [-0.507, 0.778], [-0.913, 0.815], [-1.36, 0.825], [-1.62, 0.805], [-1.87, 0.77]],
    crestX: [[1.82, 0.745], [1.36, 0.78], [0.913, 0.785], [0.406, 0.8], [-0.507, 0.79], [-1.36, 0.77], [-1.87, 0.73]],
    crestY: [[1.82, 0.585], [1.62, 0.695], [1.36, 0.787], [1.1, 0.785], [0.8, 0.748], [0.5, 0.738], [0, 0.78], [-0.507, 0.83], [-0.913, 0.87], [-1.36, 0.888], [-1.62, 0.878], [-1.87, 0.855]],
    innerX: [[1.82, 0.5], [1.36, 0.58], [1.015, 0.7], [0.71, 0.738], [-0.406, 0.74], [-0.913, 0.67], [-1.42, 0.57], [-1.87, 0.49]],
    innerY: [[1.82, 0.553], [1.62, 0.615], [1.36, 0.702], [1.015, 0.735], [0.71, 0.745], [0.3, 0.76], [-0.406, 0.81], [-0.913, 0.85], [-1.42, 0.855], [-1.87, 0.835]],
    middle: [[1.82, 0.582], [1.62, 0.632], [1.36, 0.69], [1.137, 0.735], [0.71, 0.78], [-1.015, 0.83], [-1.52, 0.84], [-1.87, 0.835]],
  },
  at: [1.82, 0.954, 0.78, 0.6, 0.3, 0, -0.406, -0.629, -0.832, -1.78, -1.87],
  keep: [1.82, 0.78, 0.3, -0.406, -1.87],
  nose: [
    [[0, 0.105, 2.255], [0, 0.2, 2.285], [0, 0.31, 2.3], [0, 0.41, 2.265], [0, 0.51, 2.14]],
    [[0.22, 0.105, 2.24], [0.22, 0.2, 2.27], [0.22, 0.31, 2.285], [0.22, 0.41, 2.25], [0.21, 0.506, 2.125]],
    [[0.43, 0.105, 2.18], [0.43, 0.205, 2.205], [0.43, 0.315, 2.215], [0.43, 0.41, 2.18], [0.4, 0.5, 2.075]],
    [[0.62, 0.105, 2.085], [0.625, 0.21, 2.11], [0.625, 0.325, 2.11], [0.615, 0.415, 2.075], [0.56, 0.503, 1.995]],
    [[0.78, 0.105, 1.975], [0.79, 0.215, 1.995], [0.79, 0.34, 1.985], [0.77, 0.43, 1.96], [0.7, 0.525, 1.91]],
    [[0.895, 0.105, 1.885], [0.91, 0.22, 1.892], [0.905, 0.36, 1.885], [0.875, 0.455, 1.872], [0.8, 0.55, 1.855]],
  ],
  tail: [
    [[0, 0.2, -2.07], [0, 0.38, -2.12], [0, 0.58, -2.15], [0, 0.72, -2.12], [0, 0.845, -2.14]],
    [[0.21, 0.2, -2.065], [0.21, 0.38, -2.115], [0.21, 0.58, -2.145], [0.21, 0.72, -2.115], [0.21, 0.847, -2.132]],
    [[0.38, 0.2, -2.055], [0.38, 0.38, -2.105], [0.38, 0.58, -2.135], [0.38, 0.72, -2.1], [0.37, 0.85, -2.115]],
    [[0.57, 0.18, -2.035], [0.575, 0.38, -2.085], [0.575, 0.57, -2.105], [0.565, 0.7, -2.07], [0.53, 0.857, -2.075]],
    [[0.785, 0.195, -1.985], [0.79, 0.38, -2.025], [0.785, 0.56, -2.035], [0.76, 0.69, -2.005], [0.7, 0.862, -1.995]],
    [[0.9, 0.19, -1.92], [0.918, 0.38, -1.942], [0.908, 0.55, -1.945], [0.872, 0.67, -1.935], [0.795, 0.83, -1.93]],
  ],
  // The cabin stands far forward: a short bonnet, a flat screen and one long bow to the tail.
  foot: [[0, 1.27], [0.27, 1.245], [0.5, 1.165], [0.66, 1.06], [0.738, 0.85]],
  roof: [
    [0.46, [0.69, 0.9], [0.54, 0.99], 1.04],
    [0.2, [0.705, 0.94], [0.565, 1.06], 1.103],
    [-0.1, [0.7, 0.95], [0.56, 1.085], 1.13],
    [-0.45, [0.66, 0.95], [0.52, 1.065], 1.115],
    [-0.85, [0.595, 0.935], [0.45, 1.0], 1.055],
    [-1.35, [0.48, 0.892], [0.38, 0.915], 0.945],
    [-1.8, [0.42, 0.85], [0.34, 0.855], 0.862],
  ],
  hidden: [0.75, -1.218],
};

/** The dark scoop in the flank, [z, y]: from behind the front wheel along the shoulder, into the haunch, and back along the blade over the sill. */
const SCOOP: Pt[] = [[0.93, 0.57], [0.9, 0.35], [0.8, 0.225], [-0.2, 0.33], [-0.42, 0.38], [-0.62, 0.52], [-0.72, 0.64], [-0.76, 0.735], [-0.2, 0.682]];
/** The wing's arms, [z, y]: they stand on the deck and lean back. */
const ARM: Pt[][] = [[[-1.86, 0.83], [-2.02, 0.82], [-2.1, 1.02], [-1.93, 1.025]]];

export function mclaren12C(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.745 && p[0] < 0.765;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window and a small one behind it, under one bow of a roof that is dark on top.
  b.glass({ ...side, shape: [[0.8, 0.77], [0.44, 0.955], [0.16, 1.042], [-0.36, 1.045], [-0.46, 0.85], [0.2, 0.785]], zone: cabin });
  b.glass({ ...side, shape: [[-0.51, 0.858], [-0.42, 1.035], [-0.62, 0.995], [-0.93, 0.915]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.72], [0.4, -0.76], [0.375, -1.25], [0.33, -1.9], [0, -1.93]], zone: (p) => p[1] > 0.84 && p[0] < 0.5 });

  // A small mouth, and beside it a big opening that rises to the outside.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.19], [0.135, 0.19], [0.235, 0.283], [0, 0.283]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0.235, 0.135], [0.545, 0.135], [0.705, 0.378], [0.45, 0.36], [0.31, 0.295]] });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: stroke([0.5, 0.14], [0.59, 0.36], 0.014) });

  // The lamps, seen from above: a point beside the bonnet, a broad outer end that climbs the wing.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.4 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.42, 2.09], [0.55, 1.83], [0.73, 1.605], [0.78, 1.62], [0.782, 1.77], [0.71, 1.91], [0.58, 2.02]] });
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.45, 2.065], [0.56, 1.85], [0.732, 1.63], [0.765, 1.638], [0.765, 1.765], [0.7, 1.892], [0.575, 2.0]] });
  if (near) m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.003, shape: disc(0.67, 1.825, 0.058, 10) });
  m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(0.67, 1.825, 0.038, near ? 8 : 6) });
  // A line of light along the inside of the lamp, bent like the lamp itself.
  if (near) for (const strip of [[[0.462, 2.042], [0.478, 2.048], [0.574, 1.858], [0.56, 1.85]], [[0.56, 1.85], [0.574, 1.858], [0.74, 1.642], [0.728, 1.634]]] as Pt[][]) m.sticker({ ...wing, on: ['Rim'], mat: 'Headlight', depth: 0.005, shape: strip });

  // The black panel in the bonnet, from the foot of the screen, with a bar of paint along the middle.
  m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[near ? 0.012 : 0, 1.65], [0.285, 1.64], [0.33, 1.42], [0.34, 1.2], [near ? 0.012 : 0, 1.2]], zone: (p) => p[1] > 0.5 && p[0] < 0.6 && p[2] > 1.1 });
  if (near) {
    for (const z of [1.56, 1.46]) m.sticker({ axis: 1, on: ['Dark'], mat: 'Trim', depth: 0.004, shape: [[0.02, z], [0.28, z - 0.006], [0.284, z - 0.03], [0.02, z - 0.024]] });
    // A small duct on each side of it, black slats on top of the wing, and the front edge of the bonnet.
    m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.32, 1.7], [0.355, 1.8], [0.42, 1.69]], zone: (p) => p[1] > 0.45 });
    m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.67, 1.42], [0.84, 1.36], [0.83, 1.49], [0.68, 1.55]] });
    for (const [p, q] of [[[0, 2.115], [0.25, 2.09]], [[0.25, 2.09], [0.42, 2.03]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: (p) => p[1] > 0.42 && p[0] < 0.72 && p[2] > 1.05 });
  }

  // The roof is dark between two painted rails, as on the orange cars.
  if (near) m.inlay({ axis: 1, mat: 'Paint2', depth: 0, shape: [[0, 0.62], [0.5, 0.5], [0.515, 0.1], [0.46, -0.45], [0.4, -0.76], [0, -0.72]], zone: (p) => p[1] > 0.99 && p[0] < 0.6 });
  else for (const t of m.tris) if (t.mat === 'Paint' && t.p.every((p) => p[1] > 1 && p[0] < 0.57)) t.mat = 'Paint2';
  // Slats beside the rear window.
  if (near) for (const z of [-0.84, -0.94, -1.04, -1.14, -1.24]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.41 - (0.84 + z) * -0.1, z], [0.475 - (0.84 + z) * -0.1, z - 0.015], [0.47 - (0.84 + z) * -0.1, z - 0.06], [0.405 - (0.84 + z) * -0.1, z - 0.045]], zone: (p) => p[1] > 0.88 });

  // The tail: one black opening between the corners, with a black bumper under it.
  b.cut({ ...rear, mat: 'Trim', wall: 'Trim', depth: 0.02, shape: [[0, 0.19], [0.71, 0.17], [0.72, 0.3], [0.5, 0.57], [0, 0.585]] });
  b.cut({ ...rear, mat: 'Dark', wall: 'Dark', depth: 0.04, shape: [[0, 0.585], [0.5, 0.57], [0.88, 0.655], [0.86, 0.75], [0.74, 0.8], [0, 0.8]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.012, shape: [[0.44, 0.69], [0.83, 0.725], [0.83, 0.745], [0.44, 0.71]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.04, shape: [[0.62, 0.525], [0.885, 0.42], [0.885, 0.27], [0.735, 0.31]] });
  if (near) {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: disc(0.215, 0.655, 0.05, 12) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(0.215, 0.655, 0.038, 10) });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: disc(0, 0.33, 0.034, 8) });
    // Louvres above and below the light, and across the openings in the corners.
    for (const y of [0.625, 0.745]) m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0.42, y], [0.82, y + 0.035], [0.82, y + 0.05], [0.42, y + 0.015]] });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0.72, 0.39], [0.88, 0.355], [0.88, 0.371], [0.71, 0.407]] });
  }

  // The flank: door and haunch are one dark hollow.
  b.cut({ ...side, mat: 'Dark', depth: 0.03, shape: SCOOP, zone: flank });
  // Black behind the bumper, up to the front wheel.
  m.sticker({ ...side, mat: 'Trim', depth: 0.004, shape: [[1.9, 0.11], [1.9, 0.27], [1.82, 0.45], [1.73, 0.53], [1.7, 0.11]], zone: flank });
  if (near) {
    // A dark line and a slot in the sill under the blade.
    for (const [p, q] of [[[0.75, 0.185], [-0.2, 0.25]], [[-0.2, 0.25], [-0.9, 0.325]]] as [Pt, Pt][]) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: stroke(p, q, 0.014), zone: flank });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[0.1, 0.15], [-0.06, 0.215], [-0.58, 0.24], [-0.74, 0.15]], zone: flank });
    // The door is a dark panel in the second colour, and the opening goes on behind it.
    m.sticker({ ...side, on: ['Dark'], mat: 'Paint2', depth: 0.004, shape: [[0.91, 0.56], [0.885, 0.35], [0.79, 0.24], [0.02, 0.318], [-0.33, 0.67]], zone: (p) => p[0] > 0.75 });
    m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.012, shape: stroke([-0.33, 0.67], [0.02, 0.318], 0.014), zone: (p) => p[0] > 0.75 });
  }
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.315], [0.68, 2.2], [0.86, 2.07], [0.985, 1.9]],
    sill: [[0.94, 0.1], [-0.93, 0.1]],
    dives: [[[0.79, 0.13, 2.04], [0.94, 0.14, 1.94], [0.99, 0.25, 1.8], [0.89, 0.2, 1.9]]],
    diffuser: { edge: [[0, 0.19, -2.26], [0.38, 0.19, -2.25], [0.62, 0.15, -2.17], [0.72, 0.075, -2.12]], fins: [0.14, 0.34, 0.54] },
    wing: { lift: -0.03, forward: 0.2, half: 0.93, support: { x: 0.4, shapes: ARM } },
    plate: { shape: [[-1.8, 1.13], [-1.8, 1.03], [-1.88, 0.98], [-2.17, 0.98], [-2.24, 1.03], [-2.24, 1.16]], mat: 'Paint2' },
  });
  b.mirror([0.905, 0.85, 0.72], [0.75, 0.755, 0.78]);
  b.wiper();
  return assemble(m.mirrored(), detail, 'dark');
}
