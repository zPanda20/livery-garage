import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Ferrari 458 GTE of 2011 to 2015, after Luke's pictures of AF Corse's number 71: a low mouth in three parts, long lamps that
 * climb the wings, two deep outlets in the bonnet, one bow from the windscreen to the tail, and a round lamp high in each corner
 * of the back beside a panel of mesh.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.8, 0.93], [1.34, 0.96], [0.95, 0.955], [0.7, 0.92], [-0.4, 0.925], [-0.95, 0.96], [-1.85, 0.93]],
    belt: [[1.8, 0.95], [1.34, 0.987], [0.95, 0.955], [0.65, 0.9], [0.0, 0.893], [-0.5, 0.93], [-0.9, 0.968], [-1.34, 0.992], [-1.85, 0.96]],
    beltY: [[1.8, 0.4], [0.9, 0.46], [0.0, 0.52], [-0.8, 0.6], [-1.85, 0.58]],
    edge: [[1.8, 0.885], [1.34, 0.91], [0.95, 0.89], [0.6, 0.855], [0.0, 0.845], [-0.5, 0.87], [-0.9, 0.9], [-1.34, 0.91], [-1.85, 0.885]],
    edgeY: [[1.8, 0.6], [1.6, 0.68], [1.34, 0.738], [1.0, 0.74], [0.5, 0.72], [0.0, 0.732], [-0.5, 0.766], [-0.9, 0.808], [-1.34, 0.832], [-1.6, 0.82], [-1.85, 0.79]],
    crestX: [[1.8, 0.77], [1.34, 0.785], [0.9, 0.785], [0.4, 0.8], [-0.5, 0.8], [-1.34, 0.79], [-1.85, 0.77]],
    crestY: [[1.8, 0.652], [1.6, 0.742], [1.34, 0.8], [1.0, 0.8], [0.5, 0.775], [0.0, 0.775], [-0.5, 0.812], [-0.9, 0.862], [-1.34, 0.892], [-1.6, 0.885], [-1.85, 0.862]],
    innerX: [[1.8, 0.52], [1.34, 0.56], [0.9, 0.65], [0.5, 0.735], [-0.4, 0.745], [-0.9, 0.68], [-1.4, 0.58], [-1.85, 0.52]],
    innerY: [[1.8, 0.585], [1.6, 0.648], [1.34, 0.706], [0.9, 0.778], [0.5, 0.79], [-0.4, 0.8], [-0.9, 0.838], [-1.4, 0.855], [-1.85, 0.852]],
    middle: [[1.8, 0.612], [1.6, 0.668], [1.34, 0.73], [0.9, 0.825], [0.5, 0.84], [-1.0, 0.84], [-1.5, 0.855], [-1.85, 0.855]],
  },
  at: [1.8, 0.94, 0.8, 0.65, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.82, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // A blunt nose: the bonnet comes down in one line to an edge over the mouth, and the lip under it bows out.
  nose: [
    [[0, 0.1, 2.27], [0, 0.19, 2.31], [0, 0.38, 2.3], [0, 0.46, 2.265], [0, 0.53, 2.1]],
    [[0.22, 0.1, 2.262], [0.22, 0.19, 2.302], [0.22, 0.38, 2.29], [0.22, 0.46, 2.253], [0.21, 0.53, 2.085]],
    [[0.44, 0.1, 2.225], [0.44, 0.19, 2.265], [0.44, 0.385, 2.25], [0.44, 0.464, 2.21], [0.41, 0.532, 2.045]],
    [[0.63, 0.1, 2.15], [0.635, 0.19, 2.185], [0.635, 0.39, 2.165], [0.625, 0.468, 2.125], [0.58, 0.54, 1.985]],
    [[0.78, 0.1, 2.045], [0.79, 0.19, 2.07], [0.79, 0.395, 2.05], [0.775, 0.475, 2.015], [0.72, 0.562, 1.92]],
    [[0.885, 0.1, 1.925], [0.9, 0.2, 1.94], [0.9, 0.4, 1.925], [0.875, 0.495, 1.9], [0.82, 0.59, 1.855]],
  ],
  // The back leans forward, hollow under its edge, and ends high over the diffuser.
  tail: [
    [[0, 0.32, -2.13], [0, 0.44, -2.2], [0, 0.56, -2.175], [0, 0.7, -2.13], [0, 0.856, -2.165]],
    [[0.32, 0.32, -2.125], [0.32, 0.44, -2.193], [0.32, 0.56, -2.168], [0.32, 0.7, -2.122], [0.32, 0.856, -2.155]],
    [[0.6, 0.3, -2.1], [0.61, 0.44, -2.165], [0.61, 0.56, -2.14], [0.6, 0.7, -2.1], [0.57, 0.856, -2.125]],
    [[0.79, 0.2, -2.05], [0.81, 0.43, -2.095], [0.81, 0.56, -2.08], [0.79, 0.7, -2.06], [0.73, 0.858, -2.075]],
    [[0.9, 0.15, -1.96], [0.925, 0.42, -1.98], [0.92, 0.56, -1.975], [0.885, 0.7, -1.97], [0.8, 0.835, -1.985]],
  ],
  foot: [[0, 1.08], [0.27, 1.05], [0.5, 0.94], [0.66, 0.78], [0.742, 0.56]],
  roof: [
    [0.22, [0.69, 0.95], [0.54, 1.085], 1.125],
    [0.0, [0.695, 0.96], [0.55, 1.11], 1.148],
    [-0.3, [0.685, 0.965], [0.54, 1.105], 1.15],
    [-0.65, [0.63, 0.955], [0.485, 1.05], 1.105],
    [-1.0, [0.56, 0.935], [0.43, 0.985], 1.035],
    [-1.4, [0.49, 0.9], [0.39, 0.918], 0.95],
    [-1.8, [0.43, 0.862], [0.35, 0.866], 0.876],
  ],
  hidden: [0.45, -1.2],
};

export function ferrari458(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and a small dark one behind it that runs out in a point.
  b.glass({ ...side, shape: [[0.52, 0.83], [0.2, 1.035], [0.0, 1.07], [-0.31, 1.065], [-0.35, 0.835]], zone: cabin });
  b.glass({ ...side, shape: [[-0.4, 0.915], [-0.37, 1.06], [-0.56, 1.03], [-0.84, 0.955]], zone: cabin });
  // The engine lies under one long window.
  b.glass({ axis: 1, shape: [[0, -0.72], [0.4, -0.76], [0.38, -1.2], [0.31, -1.66], [0, -1.7]], zone: (p) => p[1] > 0.86 && p[0] < 0.5 });

  // The mouth: a small part in the middle and a long one on each side, between painted struts.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.2], [0.17, 0.2], [0.21, 0.375], [0, 0.375]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0.23, 0.2], [0.58, 0.215], [0.68, 0.27], [0.715, 0.345], [0.68, 0.385], [0.27, 0.375]] });
  if (near) for (const y of [0.235, 0.275, 0.315]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, y], [0.66, y], [0.66, y + 0.008], [0, y + 0.008]] });
  // The extra lamp over the strut.
  if (near) {
    m.sticker({ ...front, mat: 'Dark', depth: 0.005, shape: disc(0.36, 0.425, 0.045, 10) });
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.006, shape: disc(0.36, 0.425, 0.034, 10) });
  }

  // The lamps, seen from above: round in front, and drawn out in a long strip up the wing.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.45 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.63, 2.0], [0.745, 1.955], [0.825, 1.86], [0.835, 1.74], [0.775, 1.36], [0.71, 1.36], [0.62, 1.85]] });
  const light = (shape: Pt[]) => m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: near ? 0.008 : 0.006, shape });
  light(disc(0.73, 1.86, 0.058, near ? 10 : 6));
  light([[0.805, 1.74], [0.818, 1.72], [0.766, 1.38], [0.745, 1.38]]);
  if (near) {
    m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: [[0.66, 1.79], [0.77, 1.77], [0.735, 1.39], [0.72, 1.39]] });
    // The dark cut that leads to the lamp, and the slit in the wing behind it.
    m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.44, 2.02], [0.6, 1.985], [0.6, 1.93]] });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.84, 1.52], [0.865, 1.5], [0.86, 1.2], [0.83, 1.16]], zone: wing.zone });
  }

  // The bonnet: two deep outlets that widen towards the windscreen, a nostril ahead of each, and the edges of the lid.
  const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.5 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Paint', depth: 0.045, shape: [[0.31, 1.6], [0.37, 1.6], [0.56, 1.17], [0.5, 1.11], [0.21, 1.17]], zone: bonnet });
  if (near) {
    // The floor of each outlet is painted, and climbs to its dark end.
    m.face('Paint', [[0.31, b.height(0.31, 1.59) - 0.012, 1.59], [0.37, b.height(0.37, 1.59) - 0.012, 1.59], [0.5, b.height(0.5, 1.28) - 0.036, 1.28], [0.24, b.height(0.24, 1.28) - 0.036, 1.28]], { dir: [0, 1, 0] });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: disc(0.255, 1.74, 0.045, 8, 0.7), zone: bonnet });
    for (const [p, q] of [[[0, 1.99], [0.42, 1.95]], [[0.42, 1.95], [0.6, 1.62]], [[0.6, 1.62], [0.66, 1.1]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // The back: a round lamp in each corner, and a panel of mesh between it and the middle.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.31, 0.79], [0.42, 0.6], [0.7, 0.63], [0.7, 0.8]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.008, shape: disc(0.765, 0.735, 0.088, near ? 14 : 8, 0.95) });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.02 : 0.006, shape: disc(0.765, 0.735, 0.076, near ? 14 : 6, 0.95) });
  // Under the bumper it is open: dark mesh in the middle, and a black hole in each corner.
  b.cut({ ...rear, mat: 'Dark', depth: 0.06, shape: [[0, 0.3], [0.62, 0.29], [0.57, 0.42], [0, 0.43]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.71, 0.22], [0.86, 0.2], [0.885, 0.37], [0.74, 0.37]] });
  if (near) {
    m.sticker({ ...rear, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: disc(0.765, 0.735, 0.038, 10, 0.95) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Taillight', depth: 0.003, shape: disc(0.765, 0.735, 0.022, 8, 0.95) });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.07, shape: disc(0.055, 0.372, 0.04, 10) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.055, 0.372, 0.031, 10) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.5], [0.8, 0.49], 0.008) });
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.005, shape: disc(0, 0.545, 0.03, 8) });
    // The filler behind the window, and the slot at the foot of the pillar that feeds the engine.
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.98, 0.9, 0.04, 10), zone: (p) => p[1] > 0.84 && p[0] < 0.76 });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(-0.98, 0.9, 0.027, 8), zone: (p) => p[1] > 0.84 && p[0] < 0.76 });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.42, 0.862], [-0.42, 0.895], [-0.88, 0.93], [-0.92, 0.912]], zone: cabin });
    // The gap behind the front wheel, two buttons, and the doors.
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.93, 0.18], [0.87, 0.18], [0.84, 0.5], [0.93, 0.62]], zone: flank });
    b.lines([[[0.66, 0.2], [0.58, 0.74]], [[-0.4, 0.2], [-0.42, 0.77]], [[0.66, 0.2], [-0.4, 0.2]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.24, 0.695], [-0.36, 0.7], [-0.36, 0.722], [-0.24, 0.717]], zone: flank });
    // A fin on each corner of the nose.
    m.plate('Trim', [[0.8, 0.2, 2.05], [0.9, 0.22, 1.96], [0.985, 0.3, 1.78], [0.92, 0.3, 1.78]], [0, 0.012, 0]);
  }
  b.mirror([0.9, 0.93, 0.6], [0.745, 0.8, 0.56]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.33], [0.68, 2.235], [0.86, 2.09], [0.975, 1.88]],
    wing: { lift: 0.02, support: { x: 0.34, shapes: [[[-2.02, 0.84], [-2.14, 0.84], [-2.27, 1.01], [-2.12, 1.0]]] } },
    plate: [[-2.04, 0.9], [-2.04, 1.035], [-2.42, 1.08], [-2.42, 0.93]],
    diffuser: { high: 0.17, wide: 0.72 },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
