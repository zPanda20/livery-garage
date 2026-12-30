import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Mercedes SLS AMG GT3 of 2011, after Luke's pictures: a very long bonnet over a wide, low grille with the star on a bar, a
 * small cabin far back that runs out in one bow over the tail, a gill in a hollow behind the front wheel, the exhaust in the skirt,
 * and slim pointed tail lamps.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.945], [1.36, 0.98], [0.95, 0.97], [0.7, 0.925], [0.3, 0.91], [-0.7, 0.915], [-0.95, 0.97], [-1.36, 0.985], [-1.78, 0.965]],
    belt: [[1.76, 0.95], [1.36, 0.99], [0.95, 0.975], [0.7, 0.93], [0.3, 0.905], [-0.3, 0.9], [-0.7, 0.92], [-0.95, 0.975], [-1.36, 0.993], [-1.78, 0.97]],
    beltY: [[1.76, 0.4], [0.9, 0.5], [0.0, 0.56], [-0.8, 0.6], [-1.78, 0.52]],
    edge: [[1.76, 0.885], [1.36, 0.945], [0.95, 0.93], [0.6, 0.895], [0.0, 0.875], [-0.5, 0.88], [-0.95, 0.935], [-1.36, 0.95], [-1.78, 0.915]],
    edgeY: [[1.76, 0.575], [1.6, 0.645], [1.36, 0.71], [1.0, 0.735], [0.5, 0.745], [0.0, 0.755], [-0.5, 0.765], [-0.9, 0.775], [-1.36, 0.765], [-1.78, 0.695]],
    crestX: [[1.76, 0.77], [1.36, 0.8], [0.9, 0.82], [0.2, 0.825], [-0.5, 0.82], [-0.9, 0.84], [-1.36, 0.83], [-1.78, 0.77]],
    crestY: [[1.76, 0.63], [1.6, 0.7], [1.36, 0.76], [1.0, 0.785], [0.5, 0.798], [0.0, 0.808], [-0.5, 0.825], [-0.9, 0.838], [-1.36, 0.84], [-1.6, 0.82], [-1.78, 0.79]],
    innerX: [[1.76, 0.5], [1.36, 0.58], [0.9, 0.67], [0.2, 0.76], [-0.5, 0.765], [-0.9, 0.74], [-1.4, 0.65], [-1.78, 0.55]],
    innerY: [[1.76, 0.635], [1.6, 0.692], [1.36, 0.752], [0.9, 0.803], [0.2, 0.828], [-0.5, 0.845], [-0.9, 0.86], [-1.4, 0.88], [-1.78, 0.845]],
    middle: [[1.76, 0.68], [1.6, 0.728], [1.36, 0.785], [0.9, 0.845], [0.4, 0.875], [-1.0, 0.885], [-1.5, 0.92], [-1.78, 0.9]],
  },
  at: [1.76, 0.95, 0.8, 0.5, 0.1, -0.3, -0.65, -0.88, -1.78],
  keep: [1.76, 0.75, 0.3, -0.1, -0.65, -1.78],
  // The grille stands upright, and the bonnet folds over its top edge.
  nose: [
    [[0, 0.11, 2.235], [0, 0.21, 2.255], [0, 0.32, 2.275], [0, 0.553, 2.268], [0, 0.605, 2.18]],
    [[0.27, 0.11, 2.22], [0.27, 0.21, 2.24], [0.27, 0.32, 2.258], [0.27, 0.545, 2.25], [0.26, 0.598, 2.16]],
    [[0.5, 0.11, 2.175], [0.5, 0.21, 2.19], [0.5, 0.32, 2.2], [0.5, 0.52, 2.18], [0.47, 0.58, 2.09]],
    [[0.68, 0.11, 2.09], [0.68, 0.21, 2.095], [0.68, 0.32, 2.095], [0.67, 0.49, 2.055], [0.63, 0.565, 1.95]],
    [[0.82, 0.11, 1.98], [0.82, 0.21, 1.98], [0.82, 0.32, 1.97], [0.8, 0.475, 1.93], [0.76, 0.57, 1.84]],
    [[0.91, 0.11, 1.86], [0.91, 0.21, 1.86], [0.91, 0.32, 1.85], [0.9, 0.46, 1.825], [0.855, 0.56, 1.79]],
  ],
  // A round tail: the lid ends in a lip, and the panel below it leans in.
  tail: [
    [[0, 0.2, -2.12], [0, 0.425, -2.275], [0, 0.6, -2.285], [0, 0.73, -2.255], [0, 0.82, -2.25]],
    [[0.3, 0.2, -2.11], [0.3, 0.425, -2.265], [0.3, 0.6, -2.265], [0.3, 0.73, -2.235], [0.3, 0.815, -2.225]],
    [[0.54, 0.2, -2.07], [0.54, 0.425, -2.21], [0.54, 0.6, -2.18], [0.53, 0.71, -2.13], [0.5, 0.785, -2.08]],
    [[0.74, 0.19, -1.99], [0.755, 0.42, -2.11], [0.745, 0.58, -2.05], [0.725, 0.69, -1.98], [0.68, 0.765, -1.93]],
    [[0.88, 0.18, -1.89], [0.905, 0.415, -1.955], [0.885, 0.57, -1.91], [0.865, 0.67, -1.87], [0.81, 0.745, -1.845]],
  ],
  foot: [[0, 0.47], [0.27, 0.45], [0.51, 0.375], [0.67, 0.25], [0.755, 0.1]],
  roof: [
    [-0.22, [0.705, 0.965], [0.575, 1.1], 1.165],
    [-0.42, [0.725, 0.98], [0.595, 1.13], 1.192],
    [-0.68, [0.725, 0.985], [0.59, 1.135], 1.197],
    [-0.98, [0.705, 0.98], [0.57, 1.1], 1.165],
    [-1.28, [0.665, 0.955], [0.54, 1.03], 1.095],
    [-1.55, [0.61, 0.915], [0.5, 0.955], 1.005],
    [-1.78, [0.54, 0.865], [0.46, 0.89], 0.925],
  ],
  hidden: [-0.05, -1.2],
};

/** The wing's brackets: a foot on the lid, and two bars that part towards the blade. [z, y] */
const BRACKET: Pt[][] = [
  [[-2.0, 0.83], [-2.2, 0.79], [-2.2, 0.835], [-2.03, 0.875]],
  [[-2.0, 0.85], [-2.05, 0.86], [-2.07, 1.12], [-1.99, 1.11]],
  [[-2.155, 0.83], [-2.2, 0.82], [-2.29, 1.14], [-2.235, 1.13]],
  [[-2.05, 0.9], [-2.05, 0.94], [-2.24, 1.1], [-2.24, 1.06]],
];

export function mercedesSLS(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.82 && p[0] < 0.79;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window with its upright rear edge, and a small oval one far back.
  b.glass({ ...side, shape: [[0.02, 0.86], [-0.24, 1.08], [-0.42, 1.11], [-0.7, 1.115], [-0.8, 1.105], [-0.835, 0.872], [-0.4, 0.856]], zone: cabin });
  b.glass({ ...side, shape: [[-0.97, 0.95], [-0.995, 1.02], [-1.05, 1.052], [-1.12, 1.035], [-1.2, 0.98], [-1.22, 0.93], [-1.15, 0.9], [-1.03, 0.905]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.0], [0.44, -1.04], [0.47, -1.12], [0.44, -1.5], [0.36, -1.66], [0, -1.7]], zone: (p) => p[1] > 0.9 && p[0] < 0.6 });

  // The grille: wide and low, its lower corners drawn in, with a bar on either side of the star.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: near ? [[0, 0.27], [0.34, 0.28], [0.43, 0.315], [0.475, 0.385], [0.492, 0.475], [0.472, 0.508], [0.25, 0.528], [0, 0.535]] : [[0, 0.275], [0.4, 0.29], [0.492, 0.477], [0.465, 0.51], [0, 0.53]] });
  if (near) {
    inside(b, front, 'Steel', [[[0, 0.394], [0.455, 0.394], [0.463, 0.419], [0, 0.425]]], 0.045);
  }
  // The low mouth under it, as wide as the nose, and a box with two round lights in each corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.112], [0.7, 0.112], [0.6, 0.19], [0.52, 0.205], [0, 0.215]] });
  b.cut({ ...front, zone: (p) => p[2] > 1.7, mat: 'Dark', depth: 0.03, shape: [[0.61, 0.305], [0.625, 0.395], [0.79, 0.408], [0.8, 0.325], [0.77, 0.305]] });
  if (near) for (const x of [0.665, 0.745]) m.sticker({ ...front, zone: (p) => p[2] > 1.7, on: ['Dark'], mat: 'Headlight', depth: 0.012, shape: disc(x, 0.354, 0.032, 8) });

  // The lamps lie far back on the wings: a slanted lower edge, and a long point at the top.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.5 && p[1] > 0.42 };
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: [[0.605, 0.452], [0.608, 0.478], [0.75, 0.665], [0.835, 0.675], [0.86, 0.585], [0.83, 0.472], [0.8, 0.455]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(0.755, 0.55, 0.048, 10) });
    m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.004, shape: disc(0.755, 0.55, 0.036, 10) });
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.635, 0.463], [0.8, 0.466], [0.812, 0.483], [0.64, 0.481]] });
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(0.755, 0.55, 0.05, 4) });

  // The bonnet: three slots on each side at its rear, and its thin shut line.
  const bonnet = (p: P) => p[2] > 0.3 && p[1] > 0.5 && p[0] < 0.8;
  if (near) {
    for (let k = 0; k < 3; k++) {
      const x = 0.36 + k * 0.095;
      m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[x, 0.62 - k * 0.018], [x + 0.075, 0.605 - k * 0.018], [x + 0.06, 0.55 - k * 0.018], [x - 0.01, 0.565 - k * 0.018]], zone: bonnet });
    }
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.5, 1.62], [0.53, 1.6], [0.525, 1.55], [0.49, 1.56]], zone: bonnet });
    for (const [p, q] of [[[0, 1.93], [0.4, 1.9]], [[0.4, 1.9], [0.53, 1.75]], [[0.53, 1.75], [0.6, 1.35]], [[0.6, 1.35], [0.73, 0.42]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // Behind the front wheel: a hollow that runs out towards the door, with a black gill at its front and a bar across it.
  b.cut({ ...side, mat: 'Dark', wall: 'Paint', depth: 0.05, shape: [[0.87, 0.6], [0.28, 0.592], [0.34, 0.3], [0.785, 0.275]], zone: flank });
  if (near) {
    m.face('Paint', [[0.846, 0.594, 0.6], [0.9, 0.59, 0.285], [0.9, 0.303, 0.34], [0.852, 0.29, 0.57]], { dir: [1, 0, 0] });
    m.hexa('Paint', [[0.85, 0.43, 0.83], [0.9, 0.43, 0.83], [0.9, 0.455, 0.835], [0.85, 0.455, 0.835], [0.85, 0.42, 0.55], [0.875, 0.42, 0.55], [0.875, 0.445, 0.55], [0.85, 0.445, 0.55]]);
  }
  // The skirt: a black panel with the exhaust at its front.
  b.cut({ ...side, mat: 'Dark', depth: 0.015, shape: [[0.8, 0.125], [0.74, 0.225], [-0.38, 0.235], [-0.5, 0.135]], zone: flank });
  if (near) {
    m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.03, shape: disc(0.64, 0.175, 0.048, 10, 0.8), zone: flank });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.64, 0.175, 0.036, 10, 0.8), zone: flank });
    // The gull-wing door reaches down only to the hollow.
    b.lines([[[0.12, 0.78], [0.1, 0.34]], [[0.1, 0.34], [-0.55, 0.36]], [[-0.55, 0.36], [-0.86, 0.6]], [[-0.86, 0.6], [-0.86, 0.8]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.5, 0.5], [-0.66, 0.51], [-0.66, 0.525], [-0.5, 0.515]], zone: flank });
  }

  // The tail: pointed lamps that run round the corners, a slot under the lip, and the lid's shut line.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  b.cut({ ...back, mat: 'Dark', depth: 0.008, shape: [[0.48, 0.592], [0.74, 0.585], [0.87, 0.605], [0.905, 0.66], [0.84, 0.708], [0.7, 0.695]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: [[0.515, 0.598], [0.74, 0.593], [0.862, 0.612], [0.893, 0.658], [0.835, 0.7], [0.705, 0.687]] });
  if (near) m.sticker({ ...back, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: [[0.62, 0.628], [0.76, 0.624], [0.85, 0.64], [0.76, 0.646]] });
  m.sticker({ ...back, mat: 'Dark', depth: 0.004, shape: [[0, 0.755], [0.5, 0.737], [0.515, 0.755], [0, 0.785]] });
  if (near) {
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.762], [0.15, 0.758], [0.15, 0.772], [0, 0.777]] });
    for (const [p, q] of [[[0, 0.582], [0.33, 0.585]], [[0.33, 0.585], [0.44, 0.625]], [[0.44, 0.625], [0.56, 0.742]]] as [Pt, Pt][]) m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: disc(0.3, 0.645, 0.034, 8, 1.4) });
  }
  // Below the bumper's crease the panel leans in, and a wide black opening goes down to the diffuser.
  b.cut({ ...back, mat: 'Dark', depth: 0.06, shape: [[0, 0.202], [0.56, 0.202], [0.49, 0.33], [0.43, 0.355], [0, 0.365]] });

  b.mirror([0.905, 0.895, -0.13], [0.775, 0.835, 0.0]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.33], [0.72, 2.22], [0.9, 2.04], [0.985, 1.8]],
    sill: [[0.94, 0.12], [-0.93, 0.12]],
    dives: [
      [[0.82, 0.35, 1.97], [0.9, 0.345, 1.87], [0.995, 0.42, 1.72], [0.92, 0.415, 1.75]],
      [[0.82, 0.215, 1.99], [0.91, 0.215, 1.88], [0.998, 0.29, 1.72], [0.92, 0.285, 1.75]],
    ],
    diffuser: { edge: [[0, 0.2, -2.3], [0.35, 0.2, -2.29], [0.55, 0.19, -2.25], [0.62, 0.15, -2.23], [0.64, 0.08, -2.22]], fins: [0.14, 0.32, 0.5] },
    wing: { lift: 0.03, mat: 'Paint', half: 0.93, support: { x: 0.36, shapes: BRACKET } },
    plate: { shape: [[-1.98, 1.07], [-1.96, 1.2], [-2.4, 1.24], [-2.42, 1.2], [-2.36, 1.08]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
