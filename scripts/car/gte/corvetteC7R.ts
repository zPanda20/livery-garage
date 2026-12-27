import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Corvette C7.R of 2014 to 2019, after Luke's pictures: a folded car with sharp creases, narrow slanted lamps, a wide black
 * mouth with a round lamp in each end, a black outlet in the bonnet, a gill that leans forward behind the front wheel, intakes on
 * top of the haunches, and a tail of angular lamps over a black bumper.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  crisp: true,
  lines: {
    sill: [[1.8, 0.94], [1.34, 0.965], [0.95, 0.96], [0.7, 0.91], [-0.6, 0.915], [-0.92, 0.97], [-1.85, 0.94]],
    belt: [[1.8, 0.955], [1.34, 0.985], [0.95, 0.97], [0.7, 0.9], [0.0, 0.875], [-0.6, 0.895], [-0.84, 0.955], [-1.34, 0.995], [-1.85, 0.96]],
    beltY: [[1.8, 0.42], [0.9, 0.5], [0.0, 0.52], [-0.8, 0.58], [-1.85, 0.55]],
    edge: [[1.8, 0.9], [1.34, 0.925], [0.95, 0.905], [0.6, 0.85], [0.0, 0.835], [-0.6, 0.86], [-0.9, 0.91], [-1.34, 0.93], [-1.85, 0.9]],
    edgeY: [[1.8, 0.575], [1.6, 0.675], [1.34, 0.75], [1.0, 0.752], [0.5, 0.735], [0.0, 0.735], [-0.5, 0.765], [-0.9, 0.815], [-1.34, 0.838], [-1.85, 0.81]],
    crestX: [[1.8, 0.735], [1.34, 0.775], [0.9, 0.785], [0.4, 0.8], [-0.5, 0.8], [-1.34, 0.79], [-1.85, 0.745]],
    crestY: [[1.8, 0.632], [1.6, 0.748], [1.34, 0.825], [1.0, 0.82], [0.5, 0.79], [0.0, 0.785], [-0.5, 0.825], [-0.9, 0.892], [-1.34, 0.915], [-1.85, 0.882]],
    innerX: [[1.8, 0.32], [1.34, 0.39], [0.9, 0.55], [0.45, 0.735], [-0.5, 0.74], [-0.9, 0.68], [-1.4, 0.58], [-1.85, 0.5]],
    innerY: [[1.8, 0.565], [1.6, 0.635], [1.34, 0.7], [0.9, 0.775], [0.45, 0.795], [-0.5, 0.815], [-0.9, 0.85], [-1.4, 0.868], [-1.85, 0.876]],
    middle: [[1.8, 0.592], [1.6, 0.66], [1.34, 0.728], [0.9, 0.8], [0.3, 0.84], [-1.0, 0.86], [-1.5, 0.872], [-1.85, 0.882]],
  },
  at: [1.8, 0.94, 0.85, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.84, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // A sharp beak over the mouth: the face leans back under it.
  nose: [
    [[0, 0.09, 2.24], [0, 0.15, 2.262], [0, 0.345, 2.225], [0, 0.4, 2.262], [0, 0.488, 2.1]],
    [[0.2, 0.09, 2.23], [0.2, 0.15, 2.25], [0.2, 0.35, 2.205], [0.2, 0.408, 2.235], [0.17, 0.488, 2.07]],
    [[0.42, 0.09, 2.18], [0.42, 0.15, 2.2], [0.43, 0.362, 2.14], [0.41, 0.425, 2.15], [0.34, 0.49, 2.02]],
    [[0.63, 0.09, 2.09], [0.64, 0.16, 2.11], [0.65, 0.375, 2.045], [0.615, 0.443, 2.04], [0.53, 0.505, 1.965]],
    [[0.79, 0.09, 1.99], [0.8, 0.18, 2.005], [0.8, 0.385, 1.96], [0.765, 0.462, 1.945], [0.68, 0.545, 1.905]],
    [[0.895, 0.09, 1.9], [0.91, 0.2, 1.91], [0.905, 0.39, 1.89], [0.87, 0.483, 1.878], [0.805, 0.572, 1.85]],
  ],
  // It leans in towards a black bumper, and a lip runs along its top.
  tail: [
    [[0, 0.285, -2.12], [0, 0.44, -2.2], [0, 0.52, -2.175], [0, 0.74, -2.15], [0, 0.89, -2.21]],
    [[0.32, 0.285, -2.112], [0.32, 0.44, -2.19], [0.32, 0.52, -2.165], [0.32, 0.74, -2.14], [0.32, 0.89, -2.19]],
    [[0.6, 0.285, -2.075], [0.62, 0.44, -2.14], [0.62, 0.52, -2.118], [0.6, 0.74, -2.1], [0.56, 0.888, -2.135]],
    [[0.79, 0.29, -2.0], [0.82, 0.43, -2.065], [0.82, 0.52, -2.05], [0.8, 0.735, -2.04], [0.72, 0.89, -2.06]],
    [[0.9, 0.3, -1.93], [0.94, 0.42, -1.965], [0.94, 0.54, -1.96], [0.905, 0.72, -1.95], [0.815, 0.852, -1.965]],
  ],
  foot: [[0, 0.92], [0.27, 0.895], [0.51, 0.8], [0.67, 0.65], [0.738, 0.45]],
  roof: [
    [0.13, [0.7, 0.945], [0.585, 1.065], 1.112],
    [-0.1, [0.708, 0.96], [0.595, 1.092], 1.142],
    [-0.42, [0.7, 0.967], [0.585, 1.098], 1.152],
    [-0.75, [0.655, 0.962], [0.54, 1.068], 1.128],
    [-1.1, [0.585, 0.945], [0.475, 1.01], 1.06],
    [-1.45, [0.515, 0.915], [0.42, 0.945], 0.98],
    [-1.8, [0.46, 0.885], [0.38, 0.89], 0.905],
  ],
  hidden: [0.36, -1.2],
};

export function corvetteC7R(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.795 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // The door's window, and a pointed one behind the pillar.
  b.glass({ ...side, shape: [[0.36, 0.835], [0.08, 1.02], [-0.12, 1.06], [-0.5, 1.062], [-0.58, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.66, 0.89], [-0.6, 1.045], [-0.84, 1.0], [-1.14, 0.94], [-1.1, 0.915]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.66], [0.49, -0.7], [0.43, -1.15], [0.35, -1.68], [0, -1.7]], zone: (p) => p[1] > 0.895 && p[0] < 0.55 });

  // The mouth: a wide black trapezoid that runs out in a point on each side, with a round lamp in it, and reaches down to the splitter in the middle.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.172], [0.46, 0.178], [0.57, 0.212], [0.61, 0.272], [0.545, 0.358], [0, 0.345]] });
  m.sticker({ ...front, mat: 'Dark', depth: 0.004, shape: [[0, 0.092], [0.27, 0.092], [0.27, 0.168], [0, 0.165]] });
  if (near) {
    for (const x of [0.17, 0.41]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.07, shape: [[x, 0.178], [x + 0.016, 0.178], [x + 0.02, 0.35], [x + 0.004, 0.35]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: disc(0.525, 0.27, 0.056, 12) });
  }
  m.sticker({ ...front, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: near ? 0.004 : 0.006, shape: disc(0.525, 0.27, 0.036, near ? 10 : 6) });

  // The lamps: a sharp wedge that starts low beside the nose and climbs up and back along the wing.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.4 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.505, 2.025], [0.565, 1.895], [0.74, 1.71], [0.84, 1.61], [0.87, 1.65], [0.868, 1.78], [0.79, 1.888], [0.66, 1.97]] });
  if (near) {
    m.sticker({ ...wing, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.54, 1.99], [0.58, 1.91], [0.745, 1.735], [0.82, 1.665], [0.828, 1.76], [0.77, 1.86], [0.65, 1.945]] });
    m.sticker({ ...wing, on: ['Rim'], mat: 'Steel', depth: 0.003, shape: disc(0.735, 1.82, 0.062, 10) });
  }
  m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(0.735, 1.82, 0.045, near ? 10 : 6) });
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: [[0.836, 1.77], [0.854, 1.77], [0.854, 1.66], [0.836, 1.645]] });

  // The bonnet: one black panel that sinks towards the windscreen, where the hot air comes out between two raised flaps.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.42 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Paint', depth: 0.06, shape: [[0, 1.66], [0.205, 1.61], [0.275, 1.43], [0.335, 1.05], [0, 1.02]], zone: bonnet });
  if (near) {
    m.face('Trim', [[0, b.height(0, 1.64) - 0.004, 1.65], [0.2, b.height(0.2, 1.6) - 0.004, 1.602], [0.268, b.height(0.268, 1.43) - 0.012, 1.43], [0.3, b.height(0.3, 1.2) - 0.03, 1.2], [0, b.height(0, 1.18) - 0.038, 1.18]], { dir: [0, 1, 0] });
    for (const z of [1.15, 1.1]) m.plate('Trim', [[0, b.height(0, z) - 0.04, z], [0.3, b.height(0.3, z) - 0.04, z], [0.31, b.height(0.31, z) - 0.012, z - 0.035], [0, b.height(0, z) - 0.012, z - 0.035]], [0, 0.007, 0]);
    m.plate('Paint', [[0.29, b.height(0.29, 1.3) - 0.004, 1.3], [0.34, b.height(0.34, 1.0) + 0.042, 1.0], [0.385, b.height(0.385, 1.0) - 0.004, 1.0]], [0, 0.008, 0]);
    for (const [p, q] of [[[0, 1.93], [0.3, 1.89]], [[0.3, 1.89], [0.47, 1.8]], [[0.47, 1.8], [0.63, 1.4]], [[0.63, 1.4], [0.7, 0.9]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: bonnet });
  }

  // The gill behind the front wheel leans forward, and a broad slanted panel in the second colour runs along behind it.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[1.07, 0.675], [0.94, 0.66], [0.535, 0.3], [0.7, 0.29], [0.95, 0.46]], zone: flank });
  if (near) for (const [z, y] of [[0.74, 0.44], [0.86, 0.545]]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.045, shape: [[z + 0.09, y - 0.03], [z + 0.09, y - 0.008], [z - 0.04, y + 0.012], [z - 0.04, y - 0.01]], zone: flank });
  m.sticker({ ...side, mat: 'Paint2', depth: near ? 0.004 : 0.005, shape: [[0.925, 0.665], [0.66, 0.69], [0.25, 0.285], [0.52, 0.285]], zone: flank });
  // The mouth ahead of the rear wheel, and the slit on top of the haunch.
  if (near) b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.63, 0.37], [-0.72, 0.36], [-0.8, 0.48], [-0.67, 0.475]], zone: flank });
  if (near) b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.7, -0.74], [0.84, -0.8], [0.83, -0.9], [0.68, -1.08]], zone: (p) => p[1] > 0.78 && p[0] > 0.66 });
  // The dark blade along the sill climbs ahead of the rear wheel, and the corner behind that wheel is black below.
  for (const shape of [[[0.96, 0.1], [0.92, 0.19], [-0.3, 0.205], [-0.3, 0.1]], [[-0.3, 0.1], [-0.3, 0.205], [-0.955, 0.36], [-0.955, 0.1]], [[-1.72, 0.1], [-1.72, 0.36], [-2.02, 0.42], [-2.1, 0.42], [-2.1, 0.1]]] as Pt[][]) m.sticker({ ...side, mat: 'Trim', depth: near ? 0.004 : 0.005, shape, zone: flank });

  // The tail: two bent red lamps in one dark wedge on each side, a black box between them, and a black bumper with a red bar.
  const far = near ? 0.02 : 0.004;
  b.cut({ ...rear, mat: 'Dark', depth: far, shape: [[0.33, 0.73], [0.36, 0.685], [0.76, 0.682], [0.76, 0.838], [0.45, 0.835]] });
  b.cut({ ...rear, mat: 'Dark', depth: far, shape: [[0.76, 0.682], [0.9, 0.59], [0.925, 0.63], [0.9, 0.74], [0.82, 0.838], [0.76, 0.838]] });
  const lamps: Pt[][] = [[[0.805, 0.79], [0.625, 0.815], [0.565, 0.765], [0.59, 0.715], [0.76, 0.7], [0.812, 0.735]], [[0.545, 0.8], [0.42, 0.815], [0.36, 0.745], [0.378, 0.702], [0.515, 0.704]]];
  for (const shape of lamps) {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.016 : 0.006, shape });
    const c = [0, 1].map((k) => shape.reduce((t, p) => t + p[k], 0) / shape.length);
    if (near) m.sticker({ ...rear, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: shape.map(([x, y]): Pt => [c[0] + (x - c[0]) * 0.6, c[1] + 0.012 + (y - c[1]) * 0.42]) });
  }
  const box: Pt[] = [[0, 0.508], [0.195, 0.508], [0.24, 0.612], [0, 0.612]];
  if (near) b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: box });
  else m.sticker({ ...rear, mat: 'Dark', depth: 0.004, shape: box });
  m.sticker({ ...rear, mat: 'Trim', depth: 0.006, shape: [[0, 0.27], [0.95, 0.27], [0.95, 0.4], [0.86, 0.478], [0.585, 0.495], [0, 0.495]] });
  m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.005, shape: [[0.455, 0.446], [0.8, 0.45], [0.8, 0.474], [0.455, 0.472]], zone: (p) => p[1] > 0.3 });
  // The black lip over the tail rises to the middle.
  m.face('Trim', [[0, 0.855, -2.225], [0.36, 0.868, -2.2], [0.585, 0.884, -2.14], [0.36, 0.912, -2.215], [0, 0.93, -2.25]], { dir: [0, 0, -1] });
  m.face('Trim', [[0, 0.93, -2.25], [0.36, 0.912, -2.215], [0.585, 0.884, -2.14], [0.36, 0.89, -2.1], [0, 0.895, -2.12]], { dir: [0, 1, 0] });
  if (near) {
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0, 0.355], [0.165, 0.355], [0.185, 0.478], [0, 0.478]] });
    m.plate('Trim', [[0.36, 0.13, -2.2], [0.372, 0.13, -2.2], [0.372, 0.32, -2.13], [0.36, 0.32, -2.13]], [0, 0, 0.012]);
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.84, 0.755, 0.045, 10), zone: flank });
    b.lines([[[0.42, 0.45], [0.4, 0.74]], [[-0.56, 0.22], [-0.62, 0.5]], [[-0.62, 0.5], [-0.66, 0.79]]]);
  }
  b.mirror([0.9, 0.88, 0.36], [0.755, 0.79, 0.4]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.31], [0.68, 2.2], [0.88, 2.06], [0.985, 1.9]],
    wing: { lift: 0.09, forward: 0.1, half: 0.93, support: { x: 0.36, shapes: [[[-1.84, 0.87], [-1.88, 0.87], [-2.16, 1.08], [-2.1, 1.08]], [[-2.0, 0.87], [-2.04, 0.87], [-2.09, 1.08], [-2.05, 1.08]]] } },
    plate: [[-1.93, 1.03], [-1.93, 1.09], [-2.32, 1.165], [-2.32, 0.95], [-2.2, 0.95]],
    sill: [[0.96, 0.15], [-0.95, 0.15]],
    diffuser: { high: 0.125, wide: 0.82, end: -2.3, fins: [] },
    wall: [[-1.72, 0.055], [-2.26, 0.09], [-2.3, 0.15], [-2.02, 0.29], [-1.95, 0.29]],
  });
  return assemble(m.mirrored(), detail, 'dark');
}
