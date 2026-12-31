import type { Detail, Node, P, Pt } from '../mesh';
import { joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The second Audi R8 LMS, of the late 2010s, after Luke's pictures of the white car of 2015. What sets it apart from the first:
 * a wide six-sided grille, slim lamps over two upright openings, a blade that is split by the shoulder, a long window behind the
 * door, slatted corners at the back and a wing that hangs from two posts.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.78, 0.14]] },
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.985], [0.97, 0.97], [0.82, 0.93], [0.4, 0.925], [-0.5, 0.93], [-0.95, 0.975], [-1.36, 0.985], [-1.78, 0.95]],
    belt: [[1.76, 0.955], [1.36, 0.993], [0.97, 0.965], [0.75, 0.9], [0.0, 0.885], [-0.5, 0.91], [-0.93, 0.975], [-1.36, 0.995], [-1.78, 0.965]],
    beltY: [[1.76, 0.44], [0.9, 0.56], [0.0, 0.62], [-0.8, 0.655], [-1.78, 0.62]],
    edge: [[1.76, 0.88], [1.36, 0.93], [0.97, 0.9], [0.6, 0.85], [0.0, 0.84], [-0.5, 0.86], [-0.93, 0.91], [-1.36, 0.925], [-1.78, 0.885]],
    edgeY: [[1.76, 0.6], [1.6, 0.668], [1.36, 0.735], [1.0, 0.74], [0.5, 0.725], [0.0, 0.735], [-0.5, 0.765], [-0.93, 0.8], [-1.36, 0.805], [-1.78, 0.762]],
    crestX: [[1.76, 0.77], [1.36, 0.8], [0.9, 0.8], [0.4, 0.785], [-0.5, 0.785], [-0.93, 0.79], [-1.36, 0.785], [-1.78, 0.75]],
    crestY: [[1.76, 0.648], [1.6, 0.718], [1.36, 0.785], [1.0, 0.795], [0.5, 0.78], [0.0, 0.79], [-0.5, 0.825], [-0.93, 0.862], [-1.36, 0.865], [-1.78, 0.822]],
    innerX: [[1.76, 0.5], [1.36, 0.57], [0.95, 0.69], [0.5, 0.74], [-0.3, 0.735], [-0.8, 0.69], [-1.3, 0.6], [-1.78, 0.5]],
    innerY: [[1.76, 0.652], [1.6, 0.695], [1.36, 0.745], [0.95, 0.795], [0.5, 0.79], [-0.3, 0.81], [-0.8, 0.852], [-1.3, 0.87], [-1.78, 0.842]],
    middle: [[1.76, 0.67], [1.6, 0.71], [1.36, 0.762], [1.1, 0.808], [0.9, 0.825], [-0.8, 0.86], [-1.3, 0.882], [-1.78, 0.855]],
  },
  at: [1.76, 0.95, 0.8, 0.55, 0.3, 0.0, -0.3, -0.5, -0.68, -0.84, -0.95, -1.78],
  keep: [1.76, 0.7, 0.3, -0.15, -0.65, -1.78],
  // The grille stands upright in the middle, and the corners are cut back flat.
  nose: [
    [[0, 0.11, 2.27], [0, 0.2, 2.295], [0, 0.43, 2.315], [0, 0.515, 2.285], [0, 0.565, 2.195]],
    [[0.24, 0.11, 2.262], [0.25, 0.2, 2.288], [0.25, 0.43, 2.305], [0.24, 0.515, 2.27], [0.23, 0.565, 2.175]],
    [[0.43, 0.11, 2.23], [0.44, 0.2, 2.252], [0.445, 0.43, 2.255], [0.43, 0.515, 2.2], [0.41, 0.565, 2.1]],
    [[0.62, 0.11, 2.12], [0.62, 0.2, 2.135], [0.62, 0.42, 2.11], [0.61, 0.5, 2.06], [0.58, 0.572, 1.985]],
    [[0.785, 0.11, 1.99], [0.79, 0.2, 2.0], [0.79, 0.41, 1.965], [0.775, 0.5, 1.93], [0.72, 0.59, 1.875]],
    [[0.91, 0.11, 1.87], [0.915, 0.2, 1.878], [0.91, 0.4, 1.86], [0.885, 0.505, 1.842], [0.82, 0.598, 1.82]],
  ],
  tail: [
    [[0, 0.3, -2.17], [0, 0.42, -2.2], [0, 0.6, -2.165], [0, 0.72, -2.155], [0, 0.835, -2.215]],
    [[0.4, 0.3, -2.16], [0.41, 0.42, -2.19], [0.41, 0.6, -2.155], [0.41, 0.72, -2.145], [0.4, 0.833, -2.2]],
    [[0.62, 0.28, -2.11], [0.63, 0.42, -2.14], [0.635, 0.6, -2.11], [0.625, 0.72, -2.1], [0.59, 0.825, -2.13]],
    [[0.8, 0.22, -2.02], [0.815, 0.42, -2.045], [0.82, 0.6, -2.02], [0.805, 0.71, -2.0], [0.745, 0.808, -2.0]],
    [[0.91, 0.15, -1.9], [0.925, 0.42, -1.925], [0.925, 0.59, -1.915], [0.895, 0.7, -1.9], [0.815, 0.79, -1.885]],
  ],
  foot: [[0, 1.2], [0.27, 1.18], [0.51, 1.1], [0.67, 0.96], [0.748, 0.76]],
  roof: [
    [0.44, [0.705, 0.94], [0.57, 1.06], 1.102],
    [0.18, [0.71, 0.965], [0.585, 1.122], 1.165],
    [-0.12, [0.705, 0.97], [0.58, 1.142], 1.187],
    [-0.45, [0.685, 0.965], [0.558, 1.12], 1.165],
    [-0.85, [0.645, 0.94], [0.52, 1.045], 1.083],
    [-1.35, [0.57, 0.885], [0.465, 0.93], 0.955],
    [-1.78, [0.5, 0.845], [0.43, 0.852], 0.865],
  ],
  hidden: [0.6, -1.2],
};

/** The wing's posts: they climb ahead of the blade and hold it from above with a square plate. [z, y] */
const POST: Pt[][] = [
  [[-1.72, 0.85], [-1.88, 0.84], [-1.93, 1.18], [-1.86, 1.2]],
  [[-1.86, 1.2], [-1.93, 1.18], [-2.05, 1.07], [-2.17, 1.085], [-2.17, 1.2], [-2.12, 1.238], [-1.93, 1.238]],
];

export function audiR8Second(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.785 && p[0] < 0.75;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // The door's window, and behind a slim post a long one that ends round.
  b.glass({ ...side, shape: near ? [[0.78, 0.815], [0.46, 0.99], [0.2, 1.082], [-0.1, 1.108], [-0.37, 1.09], [-0.42, 0.85]] : [[0.78, 0.815], [0.32, 1.045], [-0.1, 1.108], [-0.37, 1.09], [-0.42, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.5, 0.858], [-0.45, 1.078], [-0.7, 1.01], [-0.88, 0.94], [-0.92, 0.89], [-0.86, 0.878]], zone: cabin });

  // The blade's lower half: a dark panel behind the door, that leans, with the intake in its front edge. The shoulder over it is paint.
  joined(b, { ...side, mat: 'Paint2', wall: 'Paint2', depth: near ? 0.02 : 0.004, zone: flank }, [
    [[-0.44, 0.665], [-0.9, 0.668], [-0.86, 0.6], [-0.42, 0.6]],
    [[-0.42, 0.6], [-0.86, 0.6], [-0.7, 0.33], [-0.61, 0.275], [-0.29, 0.25]],
  ], 1, [0.6]);
  b.cut({ ...side, on: ['Paint2'], mat: 'Dark', depth: 0.055, shape: [[-0.455, 0.655], [-0.6, 0.655], [-0.46, 0.27], [-0.305, 0.26]], zone: flank });

  // The single frame: six-sided and wide, with a dark panel across its top and a mesh below.
  b.cut({ ...front, mat: 'Dark', depth: 0.045, shape: [[0, 0.128], [0.365, 0.128], [0.436, 0.43], [0.366, 0.506], [0, 0.506]] });
  if (near) {
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.036, shape: [[0, 0.388], [0.27, 0.388], [0.29, 0.478], [0, 0.478]] });
    for (const x of [0.05, 0.13, 0.21, 0.29]) for (const lean of [1, -1]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: stroke([x - 0.045 * lean, 0.14], [x + 0.045 * lean, 0.38], 0.007) });
  }

  // A tall black opening on each side, with two upright bars in the second colour, between broad struts of paint.
  const face = { ...front, zone: (p: P) => p[2] > 1.7 };
  b.cut({ ...face, mat: 'Dark', depth: 0.045, shape: [[0.585, 0.165], [0.795, 0.17], [0.845, 0.425], [0.625, 0.425]] });
  if (near) for (const x of [0.655, 0.755]) m.sticker({ ...face, on: ['Dark'], mat: 'Paint2', depth: 0.05, shape: [[x - 0.012, 0.19], [x + 0.008, 0.19], [x + 0.04, 0.405], [x + 0.018, 0.405]] });

  // Slim lamps over them: tall at the wing, down to a point beside the grille.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.65 };
  m.sticker({ ...lamp, on: ['Paint', 'Dark'], mat: 'Dark', depth: 0.005, shape: [[0.445, 0.515], [0.555, 0.436], [0.858, 0.455], [0.868, 0.578], [0.8, 0.578]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: [[0.475, 0.508], [0.562, 0.449], [0.845, 0.466], [0.853, 0.564], [0.8, 0.565]] });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Rim', depth: 0.003, shape: [[0.54, 0.503], [0.58, 0.47], [0.828, 0.483], [0.835, 0.548], [0.795, 0.549]] });
    for (const x of [0.665, 0.765]) m.sticker({ ...lamp, on: ['Rim'], mat: 'Headlight', depth: 0.003, shape: [[x - 0.03, 0.486], [x + 0.03, 0.489], [x + 0.03, 0.532], [x - 0.03, 0.522]] });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: [[0.475, 0.508], [0.49, 0.498], [0.853, 0.553], [0.853, 0.564], [0.8, 0.565]] });
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.52, 0.505], [0.575, 0.455], [0.845, 0.47], [0.85, 0.56], [0.8, 0.562]] });

  // The bonnet: a wide outlet under a thin lip, and a small black triangle and a round duct on each side.
  const bonnet = (p: P) => p[2] > 0.85 && p[1] > 0.5 && p[0] < 0.78;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0, 1.7], [0.33, 1.68], [0.38, 1.46], [0, 1.46]], zone: bonnet });
  if (near) {
    m.plate('Paint', [[0, 0.728, 1.62], [0.345, 0.718, 1.605], [0.385, 0.738, 1.45], [0, 0.752, 1.45]], [0, 0.01, 0]);
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.47, 1.68], [0.565, 1.56], [0.48, 1.55]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.4, 1.89], [0.44, 1.9], [0.48, 1.85], [0.475, 1.8], [0.43, 1.79], [0.4, 1.83]], zone: bonnet });
    for (const z of [1.48, 1.39, 1.3, 1.21]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.73, z], [0.87, z - 0.02], [0.87, z - 0.05], [0.73, z - 0.03]], zone: (p) => p[1] > 0.68 });
  }

  // The rear window lies in the bow of the cabin, with a dark edge.
  const deck = (p: P) => p[1] > 0.84 && p[0] < 0.56;
  b.cut({ axis: 1, mat: 'Glass', wall: 'Dark', depth: 0.012, shape: [[0, -0.62], [0.42, -0.66], [0.4, -1.42], [0, -1.45]], zone: deck });
  if (near) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.445, -0.7], [0.475, -0.72], [0.45, -1.4], [0.425, -1.4]], zone: deck });

  // Behind the front wheel a tall gap with slats. The door, its crease, and a black wedge in the skirt ahead of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.965, 0.2], [0.85, 0.2], [0.83, 0.62], [0.94, 0.68]], zone: flank });
  m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-0.6, 0.2], [-0.9, 0.15], [-0.9, 0.29]], zone: flank });
  if (near) {
    for (const y of [0.27, 0.36, 0.45, 0.54]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.036, shape: [[0.96, y], [0.84, y + 0.02], [0.84, y + 0.045], [0.96, y + 0.025]], zone: flank });
    b.lines([[[0.8, 0.2], [0.78, 0.7]], [[-0.27, 0.23], [-0.45, 0.76]], [[0.8, 0.2], [-0.27, 0.23]], [[0.76, 0.655], [-0.42, 0.7]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.2, 0.655], [-0.36, 0.66], [-0.36, 0.684], [-0.2, 0.679]], zone: flank });
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: disc(-0.72, 0.8, 0.04, 8), zone: (p) => p[0] > 0.6 });
  }

  // The back: slim lamps, under each a black box, and between the boxes a black panel with the pipes, over a bar of paint.
  const back = { ...rear, zone: (p: P) => p[2] < -1.86 };
  m.sticker({ ...back, mat: 'Dark', depth: 0.004, shape: [[0.365, 0.655], [0.86, 0.628], [0.872, 0.745], [0.82, 0.772], [0.46, 0.772]] });
  m.sticker({ ...back, on: ['Dark'], mat: near ? 'Accent' : 'Taillight', depth: 0.004, shape: [[0.385, 0.68], [0.85, 0.66], [0.86, 0.738], [0.815, 0.76], [0.47, 0.76]] });
  if (near) {
    m.sticker({ ...back, on: ['Accent'], mat: 'Taillight', depth: 0.003, shape: [[0.388, 0.683], [0.85, 0.663], [0.852, 0.678], [0.405, 0.698]] });
    for (const x of [0.62, 0.71, 0.8]) m.sticker({ ...back, on: ['Accent'], mat: 'Taillight', depth: 0.003, shape: [[x - 0.012, 0.69], [x + 0.012, 0.689], [x + 0.012, 0.752], [x - 0.012, 0.753]] });
  }
  joined(b, { ...back, mat: 'Dark', depth: near ? 0.05 : 0.004 }, [
    [[0, 0.47], [0.4, 0.47], [0.4, 0.636], [0, 0.636]],
    [[0.4, 0.47], [0.46, 0.45], [0.82, 0.44], [0.865, 0.61], [0.4, 0.636]],
  ], 0, [0.4]);
  if (near) {
    // The frame of paint between the box and the panel, a red line, and the pipes.
    m.sticker({ ...back, on: ['Dark'], mat: 'Paint', depth: 0.05, shape: [[0.415, 0.46], [0.432, 0.46], [0.392, 0.636], [0.374, 0.636]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.03, shape: [[0, 0.6], [0.37, 0.6], [0.37, 0.61], [0, 0.61]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.03, shape: disc(0.25, 0.53, 0.044, 8) });
    m.sticker({ ...back, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.25, 0.53, 0.033, 8) });
    for (const x of [0.64, 0.75]) m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.03, shape: [[x, 0.468], [x + 0.012, 0.468], [x + 0.03, 0.59], [x + 0.018, 0.59]] });
  }
  // The bumper arches over the diffuser. In the corners behind the wheels, tall slatted panels.
  m.sticker({ ...back, mat: 'Dark', depth: 0.004, shape: [[0, 0.302], [0.63, 0.285], [0.8, 0.23], [0.74, 0.34], [0.66, 0.372], [0, 0.38]] });
  const corner = { ...side, zone: (p: P) => p[2] < -1.78 && p[0] > 0.8 };
  m.sticker({ ...corner, mat: 'Dark', depth: 0.004, shape: [[-1.83, 0.2], [-1.985, 0.23], [-1.985, 0.6], [-1.9, 0.7], [-1.83, 0.69]] });
  if (near) for (const y of [0.27, 0.35, 0.43, 0.51, 0.59]) m.sticker({ ...corner, on: ['Dark'], mat: 'Trim', depth: 0.012, shape: [[-1.835, y], [-1.98, y], [-1.98, y + 0.022], [-1.835, y + 0.022]] });
  // The lip in the second colour, with the brake light under it.
  if (near) {
    m.plate('Paint2', [[0, 0.838, -2.13], [0.5, 0.83, -2.1], [0.56, 0.832, -2.165], [0, 0.848, -2.245]], [0, 0.01, 0]);
    m.sticker({ ...back, mat: 'Taillight', depth: 0.004, shape: [[0, 0.798], [0.17, 0.798], [0.17, 0.811], [0, 0.811]] });
  }

  b.mirror([0.9, 0.885, 0.6], [0.745, 0.785, 0.6]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.47, 2.32], [0.75, 2.2], [0.91, 2.04], [0.995, 1.78]],
    sill: [[0.93, 0.13], [-0.93, 0.13]],
    dives: [
      [[0.85, 0.17, 1.99], [0.93, 0.175, 1.92], [0.998, 0.255, 1.76], [0.93, 0.26, 1.77]],
      [[0.88, 0.29, 1.94], [0.935, 0.295, 1.9], [0.997, 0.36, 1.77], [0.93, 0.365, 1.78]],
    ],
    diffuser: { edge: [[0, 0.285, -2.31], [0.4, 0.28, -2.3], [0.6, 0.27, -2.26], [0.7, 0.24, -2.23], [0.73, 0.085, -2.22]], fins: [0.36, 0.52] },
    wing: { half: 0.93, support: { x: 0.45, shapes: POST } },
    plate: { shape: [[-1.93, 1.0], [-1.93, 1.19], [-2.41, 1.215], [-2.41, 1.05], [-2.34, 1.0]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
