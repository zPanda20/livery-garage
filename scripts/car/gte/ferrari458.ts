import type { Detail, Node, P, Pt } from '../mesh';
import { pipe } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, roundLamp, underside } from './chassis';

/**
 * The Ferrari 458 GTE of 2011 to 2015, after Luke's pictures of AF Corse's number 71: a low mouth in three parts, long lamps that
 * climb the wings, two deep outlets in the bonnet, one bow from the windscreen to the tail, and a round lamp high in each corner
 * of the back beside a panel of mesh.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.8, 0.94], [1.34, 0.965], [0.95, 0.955], [0.7, 0.915], [-0.4, 0.92], [-0.95, 0.965], [-1.85, 0.915]],
    belt: [[1.8, 0.95], [1.34, 0.988], [0.95, 0.955], [0.65, 0.893], [0.0, 0.88], [-0.45, 0.918], [-0.9, 0.972], [-1.34, 0.994], [-1.85, 0.935]],
    beltY: [[1.8, 0.4], [0.9, 0.46], [0.0, 0.5], [-0.8, 0.6], [-1.85, 0.54]],
    edge: [[1.8, 0.862], [1.34, 0.905], [0.95, 0.885], [0.6, 0.842], [0.0, 0.83], [-0.5, 0.852], [-0.9, 0.892], [-1.34, 0.9], [-1.85, 0.845]],
    edgeY: [[1.8, 0.575], [1.6, 0.67], [1.34, 0.745], [1.0, 0.75], [0.5, 0.735], [0.0, 0.745], [-0.5, 0.775], [-0.9, 0.808], [-1.34, 0.812], [-1.6, 0.792], [-1.85, 0.755]],
    crestX: [[1.8, 0.735], [1.34, 0.775], [0.9, 0.785], [0.4, 0.8], [-0.5, 0.79], [-1.34, 0.76], [-1.85, 0.715]],
    crestY: [[1.8, 0.635], [1.6, 0.742], [1.34, 0.812], [1.0, 0.818], [0.5, 0.795], [0.0, 0.8], [-0.5, 0.835], [-0.9, 0.868], [-1.34, 0.873], [-1.6, 0.86], [-1.85, 0.835]],
    innerX: [[1.8, 0.48], [1.34, 0.56], [1.0, 0.68], [0.7, 0.738], [-0.4, 0.74], [-0.9, 0.67], [-1.4, 0.56], [-1.85, 0.47]],
    innerY: [[1.8, 0.578], [1.6, 0.648], [1.34, 0.715], [1.0, 0.778], [0.7, 0.8], [-0.4, 0.82], [-0.9, 0.842], [-1.4, 0.825], [-1.85, 0.802]],
    middle: [[1.8, 0.605], [1.6, 0.68], [1.34, 0.752], [1.12, 0.8], [0.7, 0.83], [-1.0, 0.83], [-1.5, 0.815], [-1.85, 0.8]],
  },
  at: [1.8, 0.94, 0.8, 0.65, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.82, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // The bonnet comes down in one round line to a lip over the mouth. The bumper under it bows forward and runs far round the corners.
  nose: [
    [[0, 0.09, 2.275], [0, 0.215, 2.307], [0, 0.35, 2.313], [0, 0.43, 2.28], [0, 0.528, 2.095]],
    [[0.22, 0.09, 2.26], [0.22, 0.215, 2.293], [0.22, 0.35, 2.295], [0.22, 0.43, 2.26], [0.21, 0.524, 2.071]],
    [[0.43, 0.09, 2.21], [0.43, 0.22, 2.24], [0.43, 0.352, 2.235], [0.43, 0.432, 2.2], [0.4, 0.518, 2.026]],
    [[0.62, 0.09, 2.118], [0.625, 0.225, 2.146], [0.625, 0.36, 2.135], [0.615, 0.44, 2.095], [0.56, 0.518, 1.985]],
    [[0.78, 0.09, 2.002], [0.79, 0.23, 2.02], [0.79, 0.375, 2.002], [0.77, 0.455, 1.974], [0.69, 0.543, 1.905]],
    [[0.895, 0.09, 1.893], [0.91, 0.23, 1.899], [0.905, 0.395, 1.887], [0.875, 0.485, 1.87], [0.795, 0.575, 1.839]],
  ],
  // The back bulges under the lamps, tucks in below them, and is cut off high over the open floor.
  tail: [
    [[0, 0.385, -2.1], [0, 0.5, -2.125], [0, 0.6, -2.11], [0, 0.7, -2.125], [0, 0.812, -2.13]],
    [[0.3, 0.385, -2.09], [0.3, 0.5, -2.115], [0.3, 0.6, -2.1], [0.3, 0.7, -2.112], [0.3, 0.812, -2.115]],
    [[0.47, 0.385, -2.065], [0.56, 0.48, -2.075], [0.57, 0.6, -2.06], [0.56, 0.7, -2.07], [0.52, 0.822, -2.07]],
    [[0.77, 0.165, -1.985], [0.775, 0.45, -2.01], [0.775, 0.6, -2.005], [0.755, 0.71, -2.005], [0.69, 0.846, -1.99]],
    [[0.88, 0.14, -1.905], [0.905, 0.42, -1.925], [0.9, 0.57, -1.925], [0.865, 0.68, -1.925], [0.79, 0.81, -1.92]],
  ],
  // A big cabin, far forward: one bow from the foot of the screen, over the doors, to the tail.
  foot: [[0, 1.14], [0.27, 1.11], [0.5, 1.02], [0.66, 0.88], [0.738, 0.7]],
  roof: [
    [0.36, [0.688, 0.95], [0.535, 1.078], 1.112],
    [0.08, [0.702, 0.96], [0.56, 1.108], 1.152],
    [-0.22, [0.697, 0.965], [0.555, 1.108], 1.155],
    [-0.55, [0.655, 0.955], [0.51, 1.07], 1.115],
    [-0.9, [0.585, 0.93], [0.445, 0.99], 1.03],
    [-1.35, [0.49, 0.87], [0.385, 0.89], 0.915],
    [-1.78, [0.42, 0.81], [0.34, 0.814], 0.822],
  ],
  hidden: [0.58, -1.2],
};

export function ferrari458(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.79 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, and a small dark one behind it that runs out in a point.
  b.glass({ ...side, shape: [[0.63, 0.838], [0.32, 1.02], [0.1, 1.068], [-0.28, 1.072], [-0.36, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.42, 0.865], [-0.34, 1.065], [-0.52, 1.045], [-0.82, 0.935]], zone: cabin });
  // The engine lies under one long window.
  b.glass({ axis: 1, shape: [[0, -0.66], [0.42, -0.7], [0.385, -1.15], [0.34, -1.5], [0, -1.55]], zone: (p) => p[1] > 0.83 && p[0] < 0.5 });

  // The mouth: low and wide like a smile, a small part in the middle and a long one on each side, between painted struts.
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0, 0.215], [0.15, 0.215], [0.155, 0.34], [0, 0.34]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.08, shape: [[0.19, 0.215], [0.52, 0.228], [0.6, 0.255], [0.665, 0.3], [0.65, 0.335], [0.57, 0.348], [0.195, 0.34]] });
  // A dark gap between the chin and the splitter.
  m.sticker({ ...front, mat: 'Dark', depth: 0.004, shape: [[0, 0.09], [0.6, 0.09], [0.56, 0.128], [0, 0.122]] });
  if (near) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0, 0.272], [0.63, 0.282], [0.63, 0.292], [0, 0.282]] });

  // The lamps, seen from above: long leaves that start low beside the mouth and climb the wings. A lamp in front, a strip of light along the outside.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.42 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.56, 2.07], [0.545, 1.94], [0.765, 1.53], [0.83, 1.55], [0.835, 1.72], [0.79, 1.87], [0.72, 1.98], [0.64, 2.06]] });
  m.sticker({ ...wing, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.575, 2.045], [0.565, 1.945], [0.768, 1.56], [0.8, 1.565], [0.805, 1.71], [0.765, 1.85], [0.7, 1.96], [0.64, 2.035]] });
  if (near) m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.003, shape: disc(0.655, 1.93, 0.062, 10) });
  m.sticker({ ...wing, on: near ? ['Steel'] : ['Rim'], mat: 'Headlight', depth: 0.005, shape: disc(0.655, 1.93, 0.04, near ? 8 : 6) });
  for (const strip of [[[0.806, 1.575], [0.822, 1.58], [0.825, 1.715], [0.809, 1.71]], [[0.809, 1.71], [0.825, 1.715], [0.782, 1.86], [0.769, 1.85]]] as Pt[][]) m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: strip });
  if (near) {
    for (const t of [0.1, 0.4, 0.7]) m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.002, shape: [[0.65 + t * 0.12, 1.79 - t * 0.21], [0.8, 1.79 - t * 0.21], [0.8, 1.775 - t * 0.21], [0.658 + t * 0.12, 1.775 - t * 0.21]] });
    // The dark cut that runs from the lamp towards the middle, and the long slit in the wing behind it.
    m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.34, 2.135], [0.545, 2.07], [0.53, 1.965]] });
    m.sticker({ ...wing, mat: 'Dark', depth: 0.003, shape: [[0.845, 1.8], [0.875, 1.64], [0.905, 1.55], [0.915, 1.58], [0.9, 1.68]] });
  }

  // The bonnet: two long outlets with slats that run from the nose to the windscreen, and a nostril ahead of each.
  const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.42 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Paint', depth: 0.05, shape: [[0.21, 1.9], [0.31, 1.87], [0.5, 1.36], [0.46, 1.32], [0.23, 1.34]], zone: bonnet });
  if (near) {
    for (const t of [0, 0.2, 0.4, 0.6, 0.8]) {
      const [z, x0, x1] = [1.885 - t * 0.56, 0.21 + t * 0.022, 0.31 + t * 0.19];
      const at = (x: number, dz: number, dy: number): P => [x, b.height(x, z - dz) + dy, z - dz];
      m.face('Paint', [at(x0, 0, -0.002), at(x1, 0.02, -0.002), at(x1 + 0.02, 0.085, -0.032), at(x0 + 0.004, 0.065, -0.032)], { dir: [0, 1, 0] });
    }
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.12, 2.12], [0.155, 2.12], [0.185, 2.0], [0.155, 1.99]], zone: bonnet });
    for (const [p, q] of [[[0, 2.13], [0.34, 2.135]], [[0.56, 1.86], [0.68, 1.3]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: bonnet });
  }

  // The back: a round lamp in each corner that stands out of the body, and a panel of mesh between it and the middle.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.36, 0.788], [0.4, 0.72], [0.48, 0.668], [0.62, 0.665], [0.72, 0.7], [0.72, 0.795]] });
  roundLamp(m, detail, [0.748, 0.77, -2.03], 0.079, 'Steel');
  // The bumper ends in a leg on each side with a black hole in it. Between the legs the floor is open.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.825, 0.375], [0.9, 0.35], [0.89, 0.225], [0.86, 0.215], [0.835, 0.25]] });
  if (near) {
    // Two pipes side by side.
    pipe(b, 0.05, 0.33, -2.04, 0.042);
    for (const [p, q] of [[[0, 0.612], [0.5, 0.63]], [[0.5, 0.63], [0.84, 0.655]]] as [Pt, Pt][]) m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.007) });
    m.sticker({ ...rear, mat: 'Taillight', depth: 0.005, shape: disc(0, 0.55, 0.032, 8) });
  // The filler behind the window, and the slot at the foot of the pillar that feeds the engine.
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.98, 0.9, 0.04, 10), zone: (p) => p[1] > 0.84 && p[0] < 0.76 });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(-0.98, 0.9, 0.027, 8), zone: (p) => p[1] > 0.84 && p[0] < 0.76 });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.42, 0.862], [-0.42, 0.895], [-0.88, 0.93], [-0.92, 0.912]], zone: cabin });
    // The small dark intake on the haunch.
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[-0.9, 0.785], [-0.8, 0.665], [-1.0, 0.672]], zone: flank });
    // The gap behind the front wheel, two buttons, and the doors.
    m.inlay({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.93, 0.18], [0.87, 0.18], [0.84, 0.5], [0.93, 0.62]], zone: flank });
    b.lines([[[0.66, 0.2], [0.58, 0.74]], [[-0.4, 0.2], [-0.42, 0.77]], [[0.66, 0.2], [-0.4, 0.2]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.24, 0.695], [-0.36, 0.7], [-0.36, 0.722], [-0.24, 0.717]], zone: flank });
    // A fin on each corner of the nose.
    m.plate('Trim', [[0.8, 0.2, 2.05], [0.9, 0.22, 1.96], [0.985, 0.3, 1.78], [0.92, 0.3, 1.78]], [0, 0.012, 0]);
  }
  b.mirror([0.905, 0.87, 0.62], [0.76, 0.79, 0.62]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.295], [0.66, 2.19], [0.84, 2.06], [0.965, 1.9]],
    wing: { lift: -0.035, forward: 0.2, half: 0.845, support: { x: 0.3, shapes: [[[-1.94, 0.79], [-2.06, 0.79], [-2.03, 0.96], [-1.91, 0.95]]] } },
    plate: [[-1.85, 0.86], [-1.85, 0.985], [-2.22, 1.03], [-2.22, 0.85], [-2.0, 0.83]],
    diffuser: { high: 0.15, wide: 0.66, end: -2.2, fins: [] },
    wall: [[-1.72, 0.055], [-2.12, 0.1], [-2.18, 0.168], [-1.95, 0.168]],
  });
  return assemble(m.mirrored(), detail, 'dark');
}
