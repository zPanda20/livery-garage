import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { roundLamp } from '../gte/chassis';
import { Shell, type GtSpec } from '../gt1/shell';
import { disc } from '../lmp900/parts';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Ferrari 458 GT3 of 2011 to 2015, after Luke's pictures: the sister of the GTE class's 458 (`../gte/ferrari458.ts`), from which
 * it was made. What sets it apart: one wide mouth without struts, one deep vent in the middle of the bonnet, a painted rear bumper
 * that goes right down, with a mesh opening in each corner and the pipes in the middle, and a tall wing on two curved arms.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.8, 0.11], [-1.9, 0.12]] },
  lines: {
    sill: [[1.82, 0.94], [1.36, 0.965], [0.964, 0.955], [0.71, 0.915], [-0.406, 0.92], [-0.964, 0.965], [-1.87, 0.915]],
    belt: [[1.82, 0.95], [1.36, 0.988], [0.964, 0.955], [0.66, 0.893], [0, 0.88], [-0.457, 0.918], [-0.913, 0.972], [-1.36, 0.994], [-1.87, 0.935]],
    beltY: [[1.82, 0.4], [0.913, 0.46], [0, 0.5], [-0.812, 0.6], [-1.87, 0.54]],
    edge: [[1.82, 0.862], [1.36, 0.905], [0.964, 0.885], [0.609, 0.842], [0, 0.83], [-0.507, 0.852], [-0.913, 0.892], [-1.36, 0.9], [-1.87, 0.845]],
    edgeY: [[1.82, 0.575], [1.62, 0.67], [1.36, 0.745], [1.015, 0.75], [0.507, 0.735], [0, 0.745], [-0.507, 0.775], [-0.913, 0.808], [-1.36, 0.812], [-1.62, 0.792], [-1.87, 0.755]],
    crestX: [[1.82, 0.735], [1.36, 0.775], [0.913, 0.785], [0.406, 0.8], [-0.507, 0.79], [-1.36, 0.76], [-1.87, 0.715]],
    crestY: [[1.82, 0.635], [1.62, 0.742], [1.36, 0.812], [1.015, 0.818], [0.507, 0.795], [0, 0.8], [-0.507, 0.835], [-0.913, 0.868], [-1.36, 0.873], [-1.62, 0.86], [-1.87, 0.835]],
    innerX: [[1.82, 0.48], [1.36, 0.56], [1.015, 0.68], [0.71, 0.738], [-0.406, 0.74], [-0.913, 0.67], [-1.42, 0.56], [-1.87, 0.47]],
    innerY: [[1.82, 0.578], [1.62, 0.648], [1.36, 0.715], [1.015, 0.778], [0.71, 0.8], [-0.406, 0.82], [-0.913, 0.842], [-1.42, 0.825], [-1.87, 0.802]],
    middle: [[1.82, 0.605], [1.62, 0.68], [1.36, 0.752], [1.137, 0.8], [0.71, 0.83], [-1.015, 0.83], [-1.52, 0.815], [-1.87, 0.8]],
  },
  at: [1.82, 0.954, 0.812, 0.66, 0.507, 0.304, 0.101, -0.152, -0.406, -0.629, -0.832, -1.78, -1.87],
  keep: [1.82, 0.71, 0.304, -0.152, -0.609, -1.87],
  // The bonnet comes down in one round line to a lip over the mouth. The bumper under it bows forward and runs far round the corners.
  nose: [
    [[0, 0.105, 2.295], [0, 0.215, 2.327], [0, 0.35, 2.333], [0, 0.43, 2.3], [0, 0.528, 2.115]],
    [[0.22, 0.105, 2.28], [0.22, 0.215, 2.313], [0.22, 0.35, 2.315], [0.22, 0.43, 2.28], [0.21, 0.524, 2.091]],
    [[0.43, 0.105, 2.23], [0.43, 0.22, 2.26], [0.43, 0.352, 2.255], [0.43, 0.432, 2.22], [0.4, 0.518, 2.046]],
    [[0.62, 0.105, 2.138], [0.625, 0.225, 2.166], [0.625, 0.36, 2.155], [0.615, 0.44, 2.115], [0.56, 0.518, 2.005]],
    [[0.78, 0.105, 2.022], [0.79, 0.23, 2.04], [0.79, 0.375, 2.022], [0.77, 0.455, 1.994], [0.69, 0.543, 1.925]],
    [[0.895, 0.105, 1.913], [0.91, 0.23, 1.919], [0.905, 0.395, 1.907], [0.875, 0.485, 1.89], [0.795, 0.575, 1.859]],
  ],
  // The painted bumper goes right down: low at the corners, higher beside the middle, and low again round the pipes.
  tail: [
    [[0, 0.205, -2.115], [0, 0.36, -2.155], [0, 0.54, -2.175], [0, 0.7, -2.15], [0, 0.812, -2.155]],
    [[0.21, 0.205, -2.11], [0.21, 0.36, -2.15], [0.21, 0.54, -2.168], [0.21, 0.7, -2.143], [0.21, 0.812, -2.148]],
    [[0.32, 0.245, -2.1], [0.32, 0.36, -2.14], [0.32, 0.54, -2.155], [0.32, 0.7, -2.132], [0.32, 0.814, -2.135]],
    [[0.56, 0.18, -2.07], [0.565, 0.37, -2.105], [0.57, 0.56, -2.105], [0.56, 0.7, -2.09], [0.52, 0.822, -2.09]],
    [[0.785, 0.135, -2.005], [0.79, 0.4, -2.035], [0.785, 0.58, -2.035], [0.755, 0.71, -2.025], [0.69, 0.846, -2.01]],
    [[0.9, 0.12, -1.93], [0.918, 0.4, -1.95], [0.908, 0.57, -1.95], [0.868, 0.68, -1.948], [0.79, 0.81, -1.94]],
  ],
  // A big cabin, far forward: one bow from the foot of the screen, over the doors, to the tail.
  foot: [[0, 1.157], [0.27, 1.127], [0.5, 1.035], [0.66, 0.893], [0.738, 0.71]],
  roof: [
    [0.365, [0.688, 0.95], [0.535, 1.078], 1.112],
    [0.081, [0.702, 0.96], [0.56, 1.108], 1.152],
    [-0.223, [0.697, 0.965], [0.555, 1.108], 1.155],
    [-0.558, [0.655, 0.955], [0.51, 1.07], 1.115],
    [-0.913, [0.585, 0.93], [0.445, 0.99], 1.03],
    [-1.37, [0.49, 0.87], [0.385, 0.89], 0.915],
    [-1.8, [0.42, 0.81], [0.34, 0.814], 0.822],
  ],
  hidden: [0.589, -1.218],
};

/** The bonnet's vent: how deep it is, where along the car it starts and ends, and half the width of the ramp in it. */
const VENT = { deep: 0.08, from: 1.7, to: 1.33, ramp: 0.2 };
/** The wing's arms, [z, y]: from the deck forward, then up to the blade. */
const ARM: Pt[][] = [
  [[-1.99, 0.8], [-2.1, 0.8], [-2.07, 0.855], [-1.95, 0.865]],
  [[-1.95, 0.865], [-2.07, 0.855], [-1.96, 0.93], [-1.875, 0.94]],
  [[-1.875, 0.94], [-1.96, 0.93], [-1.935, 1.055], [-1.86, 1.05]],
];

export function ferrari458(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and a small dark one behind it that runs out in a point.
  b.glass({ ...side, shape: [[0.64, 0.838], [0.325, 1.02], [0.1, 1.068], [-0.285, 1.072], [-0.365, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.425, 0.865], [-0.345, 1.065], [-0.53, 1.045], [-0.83, 0.935]], zone: cabin });
  // The engine lies under one long window.
  b.glass({ axis: 1, shape: [[0, -0.67], [0.42, -0.71], [0.385, -1.17], [0.34, -1.52], [0, -1.57]], zone: (p) => p[1] > 0.83 && p[0] < 0.5 });

  // One wide mouth, like a smile.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.2], [0.5, 0.207], [0.6, 0.24], [0.655, 0.3], [0.65, 0.345], [0.6, 0.358], [0, 0.348]] });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, 0.272], [0.63, 0.282], [0.63, 0.292], [0, 0.282]] });

  // The lamps, seen from above: long leaves that start low beside the mouth and climb the wings. A lamp in front, a strip of light along the outside.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.42 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.56, 2.115], [0.545, 1.96], [0.765, 1.55], [0.83, 1.57], [0.835, 1.74], [0.79, 1.89], [0.72, 2.01], [0.63, 2.105]] });
  m.sticker({ ...wing, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.575, 2.085], [0.565, 1.965], [0.768, 1.58], [0.8, 1.585], [0.805, 1.73], [0.765, 1.87], [0.7, 1.99], [0.63, 2.075]] });
  if (near) m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.003, shape: disc(0.65, 1.965, 0.062, 10) });
  m.sticker({ ...wing, on: near ? ['Steel'] : ['Rim'], mat: 'Headlight', depth: 0.005, shape: disc(0.65, 1.965, 0.04, near ? 8 : 6) });
  for (const strip of [[[0.806, 1.595], [0.822, 1.6], [0.825, 1.735], [0.809, 1.73]], [[0.809, 1.73], [0.825, 1.735], [0.782, 1.88], [0.769, 1.87]]] as Pt[][]) m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: strip });
  if (near) {
    // The dark cut that runs from the lamp towards the middle, and the shutlines of the bonnet.
    m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.32, 2.15], [0.55, 2.09], [0.53, 1.985]] });
    for (const [p, q] of [[[0, 2.15], [0.32, 2.155]], [[0.56, 1.88], [0.68, 1.32]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: (p) => p[1] > 0.42 && p[0] < 0.72 });
    // Four short slats over the front wheel.
    for (const z of [1.47, 1.4, 1.33, 1.26]) m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.79, z], [0.88, z - 0.02], [0.88, z - 0.045], [0.79, z - 0.025]] });
  }

  // The vent in the bonnet: a deep hole behind a straight front lip. In it a painted ramp climbs back to the windscreen, with a fin along the middle and a black gap on each side.
  const { deep, from, to, ramp } = VENT;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: deep, shape: [[0, from], [ramp + 0.02, from - 0.01], [0.32, to], [0, to]], zone: (p) => p[2] > 1.2 && p[1] > 0.5 && p[0] < 0.6 });
  if (near) {
    const [lip, end, edge, low] = [b.height(0, from), b.height(0, to), b.height(ramp, to), b.height(ramp, from) - deep + 0.01];
    m.face('Paint', [[0, lip - deep + 0.035, from - 0.13], [ramp, low + 0.025, from - 0.13], [ramp, edge, to], [0, end, to]], { dir: [0, 1, 0] });
    const fin: P[] = [[0.01, lip - deep, from], [0.01, lip, from], [0.01, b.height(0, to + 0.06), to + 0.06]];
    m.face('Paint', fin, { dir: [1, 0, 0] });
    m.face('Paint', [[0, lip, from], fin[1], fin[2], [0, fin[2][1], fin[2][2]]], { dir: [0, 1, 0] });
  } else m.sticker({ axis: 1, on: ['Dark'], mat: 'Paint', depth: 0.002, shape: [[0, 1.58], [ramp, 1.58], [ramp, to], [0, to]] });

  // The back: a round lamp in each corner that stands out of the body, and a panel of mesh between it and the middle.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.36, 0.788], [0.4, 0.72], [0.48, 0.668], [0.62, 0.665], [0.72, 0.7], [0.72, 0.795]] });
  roundLamp(m, detail, [0.745, 0.77, -2.038], 0.079, 'Steel');
  // In the bumper a big mesh opening runs from each corner to a point beside the pipes.
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.8, 0.43], [0.32, 0.345], [0.285, 0.305], [0.45, 0.245], [0.65, 0.2], [0.795, 0.185]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.232], [0.165, 0.232], [0.2, 0.265], [0.18, 0.35], [0, 0.352]] });
  m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: near ? 0.06 : 0.006, shape: disc(0.095, 0.292, 0.052, near ? 12 : 6) });
  if (near) {
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(0.095, 0.292, 0.04, 10) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.552], [0.36, 0.565], 0.012) });
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.005, shape: disc(0, 0.45, 0.036, 8) });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.005, shape: disc(0, 0.518, 0.024, 6) });
    // The filler behind the window.
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.985, 0.9, 0.04, 10), zone: (p) => p[1] > 0.84 && p[0] < 0.76 });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(-0.985, 0.9, 0.027, 8), zone: (p) => p[1] > 0.84 && p[0] < 0.76 });
    // The opening behind the front wheel with its rungs, and the doors.
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.95, 0.62], [0.88, 0.62], [0.835, 0.27], [0.93, 0.2]], zone: flank });
    for (const y of [0.4, 0.5]) m.sticker({ ...side, on: ['Dark'], mat: 'Paint', depth: 0.03, shape: [[0.955, y], [0.84, y + 0.015], [0.84, y + 0.035], [0.955, y + 0.02]], zone: (p) => p[0] > 0.7 });
    b.lines([[[0.67, 0.2], [0.59, 0.74]], [[-0.41, 0.2], [-0.43, 0.77]], [[0.67, 0.2], [-0.41, 0.2]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.245, 0.695], [-0.365, 0.7], [-0.365, 0.722], [-0.245, 0.717]], zone: flank });
  }
  b.mirror([0.905, 0.87, 0.63], [0.76, 0.79, 0.63]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.325], [0.68, 2.21], [0.86, 2.07], [0.97, 1.9]],
    sill: [[0.94, 0.1], [-0.93, 0.1]],
    // One triangular blade on each corner of the nose, and a small one behind the rear wheel.
    dives: [[[0.88, 0.2, -1.92], [0.975, 0.21, -1.92], [0.965, 0.27, -2.04], [0.86, 0.26, -2.05]], [[0.79, 0.13, 2.06], [0.93, 0.15, 1.95], [0.985, 0.31, 1.8], [0.9, 0.24, 1.9]]],
    diffuser: { edge: [[0, 0.15, -2.17], [0.3, 0.15, -2.16], [0.62, 0.12, -2.1], [0.7, 0.075, -2.08]], fins: [0.16, 0.45] },
    wing: { lift: -0.005, forward: 0.13, half: 0.93, support: { x: 0.27, shapes: ARM } },
    plate: { shape: [[-1.87, 1.14], [-1.85, 1.05], [-1.9, 0.955], [-2.02, 0.92], [-2.15, 0.95], [-2.27, 1.05], [-2.29, 1.18]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
