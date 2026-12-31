import type { Detail, Node, P, Pt } from '../mesh';
import { inside, joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Mercedes-AMG GT3 of the late 2010s, after Luke's pictures, measured on them: a tall grille with upright bars that is widest
 * low down, lamps like drops that climb the wings, one big opening in a long round bonnet, slats over the front wheels, a deep
 * hollow behind them that runs out into the door, the exhaust and slanted slots in the skirt, and a round fastback with slim lamps.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.94], [1.36, 0.975], [0.95, 0.965], [0.7, 0.945], [0.3, 0.935], [-0.7, 0.945], [-0.95, 0.965], [-1.36, 0.98], [-1.78, 0.95]],
    belt: [[1.76, 0.945], [1.36, 0.985], [0.95, 0.965], [0.7, 0.95], [0.3, 0.938], [-0.3, 0.935], [-0.7, 0.945], [-0.95, 0.965], [-1.36, 0.992], [-1.78, 0.965]],
    beltY: [[1.76, 0.4], [0.9, 0.46], [0.3, 0.34], [-0.5, 0.34], [-0.9, 0.48], [-1.78, 0.5]],
    edge: [[1.76, 0.875], [1.36, 0.93], [0.95, 0.915], [0.6, 0.885], [0.0, 0.855], [-0.5, 0.86], [-0.95, 0.915], [-1.36, 0.935], [-1.78, 0.895]],
    edgeY: [[1.76, 0.61], [1.6, 0.67], [1.36, 0.72], [1.0, 0.735], [0.5, 0.74], [0.0, 0.75], [-0.5, 0.765], [-0.9, 0.785], [-1.36, 0.785], [-1.78, 0.735]],
    crestX: [[1.76, 0.77], [1.36, 0.8], [0.9, 0.815], [0.2, 0.805], [-0.5, 0.795], [-0.9, 0.81], [-1.36, 0.8], [-1.78, 0.74]],
    crestY: [[1.76, 0.68], [1.6, 0.728], [1.36, 0.768], [1.0, 0.78], [0.5, 0.79], [0.0, 0.81], [-0.5, 0.83], [-0.9, 0.85], [-1.36, 0.857], [-1.78, 0.815]],
    innerX: [[1.76, 0.5], [1.36, 0.56], [0.9, 0.63], [0.4, 0.71], [-0.5, 0.74], [-0.9, 0.72], [-1.4, 0.63], [-1.78, 0.54]],
    innerY: [[1.76, 0.703], [1.6, 0.742], [1.36, 0.777], [0.9, 0.803], [0.4, 0.822], [-0.5, 0.848], [-0.9, 0.865], [-1.4, 0.888], [-1.78, 0.868]],
    middle: [[1.76, 0.74], [1.6, 0.768], [1.36, 0.797], [0.9, 0.825], [0.4, 0.84], [-1.0, 0.885], [-1.5, 0.92], [-1.78, 0.91]],
  },
  at: [1.76, 0.95, 0.8, 0.5, 0.1, -0.3, -0.65, -0.88, -1.78],
  keep: [1.76, 0.75, 0.3, -0.1, -0.65, -1.78],
  // The grille stands upright in the round nose, and the bonnet folds over its top edge.
  nose: [
    [[0, 0.11, 2.21], [0, 0.285, 2.272], [0, 0.31, 2.262], [0, 0.545, 2.255], [0, 0.605, 2.165]],
    [[0.28, 0.11, 2.2], [0.28, 0.285, 2.257], [0.28, 0.31, 2.247], [0.28, 0.542, 2.232], [0.27, 0.6, 2.135]],
    [[0.51, 0.11, 2.165], [0.51, 0.28, 2.205], [0.53, 0.36, 2.19], [0.5, 0.525, 2.16], [0.47, 0.585, 2.06]],
    [[0.69, 0.11, 2.095], [0.69, 0.27, 2.105], [0.69, 0.4, 2.085], [0.66, 0.515, 2.03], [0.62, 0.59, 1.925]],
    [[0.82, 0.11, 1.99], [0.825, 0.27, 1.99], [0.82, 0.41, 1.965], [0.79, 0.53, 1.905], [0.735, 0.62, 1.835]],
    [[0.905, 0.11, 1.87], [0.91, 0.27, 1.87], [0.905, 0.42, 1.85], [0.885, 0.53, 1.82], [0.82, 0.63, 1.79]],
  ],
  // A round tail without an edge: the lid runs over into the panel with the badge.
  tail: [
    [[0, 0.2, -2.14], [0, 0.4, -2.28], [0, 0.6, -2.295], [0, 0.735, -2.27], [0, 0.835, -2.19]],
    [[0.3, 0.2, -2.13], [0.3, 0.4, -2.27], [0.3, 0.6, -2.282], [0.3, 0.73, -2.25], [0.29, 0.825, -2.165]],
    [[0.54, 0.2, -2.09], [0.545, 0.4, -2.22], [0.545, 0.59, -2.225], [0.53, 0.72, -2.185], [0.49, 0.805, -2.09]],
    [[0.75, 0.19, -2.0], [0.765, 0.4, -2.105], [0.755, 0.58, -2.1], [0.735, 0.71, -2.05], [0.67, 0.785, -1.97]],
    [[0.88, 0.18, -1.89], [0.905, 0.4, -1.955], [0.89, 0.57, -1.94], [0.87, 0.69, -1.9], [0.8, 0.765, -1.86]],
  ],
  foot: [[0, 0.5], [0.27, 0.475], [0.51, 0.39], [0.66, 0.28], [0.745, 0.13]],
  roof: [
    [-0.16, [0.7, 0.93], [0.575, 1.1], 1.166],
    [-0.38, [0.72, 0.95], [0.6, 1.14], 1.21],
    [-0.66, [0.725, 0.96], [0.6, 1.145], 1.217],
    [-0.98, [0.71, 0.96], [0.58, 1.115], 1.178],
    [-1.28, [0.68, 0.945], [0.545, 1.05], 1.11],
    [-1.55, [0.63, 0.92], [0.505, 0.98], 1.018],
    [-1.78, [0.56, 0.885], [0.46, 0.905], 0.93],
  ],
  hidden: [0.0, -1.2],
};

/** The bonnet's opening: how deep it is behind its round lip, and the outline of the painted floor that climbs out of it to the rear, [x, z]. */
const SCOOP = { deep: 0.1, lip: [[0, 1.75], [0.15, 1.74], [0.3, 1.69], [0.385, 1.6]] as Pt[], end: [[0, 1.12], [0.29, 1.12]] as Pt[] };
/** The wing's arms, [z, y]: a triangular foot on the lid, and a bow that leans forward up to the blade. */
const ARM: Pt[][] = [
  [[-2.0, 0.81], [-2.17, 0.79], [-2.17, 0.815], [-2.03, 0.835]],
  [[-2.0, 0.81], [-2.035, 0.81], [-2.15, 0.93], [-2.11, 0.955]],
  [[-2.13, 0.79], [-2.18, 0.79], [-2.19, 0.92], [-2.1, 0.97]],
  [[-2.19, 0.92], [-2.1, 0.97], [-2.02, 1.055], [-2.095, 1.055]],
  [[-2.02, 1.055], [-2.095, 1.055], [-2.085, 1.085], [-2.0, 1.075]],
];

export function mercedesAMG(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.82 && p[0] < 0.78;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window falls to a point at the mirror. The one behind it follows the bow of the roof down to another point.
  b.glass({ ...side, shape: [[-0.02, 0.862], [-0.2, 0.995], [-0.42, 1.085], [-0.66, 1.112], [-0.87, 1.1], [-0.77, 0.866]], zone: cabin });
  b.glass({ ...side, shape: [[-0.81, 0.868], [-0.91, 1.095], [-1.1, 1.06], [-1.28, 0.995], [-1.36, 0.945], [-1.3, 0.9], [-1.19, 0.874]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.44, -1.03], [0.475, -1.12], [0.46, -1.5], [0.4, -1.7], [0, -1.74]], zone: (p) => p[1] > 0.9 && p[0] < 0.6 });

  // The grille: widest low down, with upright bars and the star in the middle.
  b.cut({ ...front, mat: 'Dark', depth: 0.055, shape: near ? [[0, 0.312], [0.3, 0.32], [0.45, 0.342], [0.508, 0.385], [0.512, 0.425], [0.452, 0.52], [0.41, 0.532], [0, 0.543]] : [[0, 0.312], [0.44, 0.335], [0.512, 0.405], [0.44, 0.527], [0, 0.543]] });
  if (near) for (const x of [0.05, 0.11, 0.17, 0.23, 0.29, 0.35, 0.41, 0.463]) {
    const [low, high] = [0.318 + Math.max(0, x - 0.28) * 0.17, x > 0.44 ? 0.495 : 0.536];
    inside(b, front, 'Steel', [[[x, low], [x + 0.011, low], [x + 0.011, high], [x, high]]], 0.045);
  }
  // The mouth below its painted bar: narrow at the top, and as wide as the nose at the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.112], [0.67, 0.112], [0.638, 0.146], [0.505, 0.268], [0.46, 0.275], [0, 0.278]] });

  // The lamps, a drop that lies on its side: two round lights behind clear glass, with a hook of light at the inner end.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 && p[1] > 0.4 };
  m.sticker({ ...lamp, mat: 'Dark', depth: 0.004, shape: near ? [[0.522, 0.54], [0.545, 0.478], [0.585, 0.455], [0.66, 0.467], [0.735, 0.495], [0.8, 0.555], [0.84, 0.64], [0.842, 0.7], [0.82, 0.702], [0.62, 0.63]] : [[0.522, 0.54], [0.58, 0.455], [0.735, 0.495], [0.842, 0.695], [0.62, 0.63]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.555, 0.55], [0.573, 0.49], [0.6, 0.472], [0.66, 0.482], [0.728, 0.508], [0.788, 0.565], [0.825, 0.645], [0.825, 0.685], [0.63, 0.617]] });
    for (const [x, y] of [[0.636, 0.546], [0.744, 0.6]]) {
      m.sticker({ ...lamp, on: ['Rim'], mat: 'Steel', depth: 0.003, shape: disc(x, y, 0.041, 9) });
      m.sticker({ ...lamp, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(x, y, 0.03, 8) });
    }
    for (const strip of [[[0.527, 0.54], [0.548, 0.482], [0.568, 0.49], [0.549, 0.548]], [[0.548, 0.482], [0.586, 0.46], [0.6, 0.472], [0.568, 0.49]]] as Pt[][]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: strip });
  } else for (const [x, y] of [[0.636, 0.546], [0.744, 0.6]]) m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, y, 0.036, 4) });

  // The bonnet's opening: deep behind its lip, with a painted floor that climbs out to the rear.
  const bonnet = (p: P) => p[2] > 0.3 && p[1] > 0.5 && p[0] < 0.79;
  const { deep, lip, end } = SCOOP;
  b.cut({ axis: 1, mat: 'Dark', wall: near ? 'Paint' : 'Dark', depth: deep, shape: [...lip, [0.38, 1.48], [end[1][0], end[1][1]], end[0]], zone: bonnet });
  if (near) {
    const at = (x: number, z: number, down: number): P => [x, b.height(x, z) - down, z];
    const [f0, f1, g0, g1] = [at(0, 1.47, deep - 0.012), at(0.365, 1.38, deep - 0.012), at(0, 1.12, 0), at(0.29, 1.12, 0)];
    m.face('Paint', [f0, f1, at(0.35, 1.34, deep * 0.72), g1, g0], { dir: [0, 1, 0] });
    // Behind it one outlet on each side.
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.33, 0.9], [0.375, 0.79], [0.59, 0.63], [0.535, 0.75]], zone: bonnet });
    for (const [p, q] of [[[0, 2.08], [0.3, 2.055]], [[0.3, 2.055], [0.47, 1.94]], [[0.47, 1.94], [0.555, 1.75]], [[0.555, 1.75], [0.7, 1.12]], [[0.7, 1.12], [0.745, 0.6]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
    // Over the front wheel a black panel with slats across it, wider towards the rear.
    const slats = { axis: 1 as const, zone: (p: P) => p[1] > 0.6 };
    m.sticker({ ...slats, mat: 'Dark', depth: 0.003, shape: [[0.7, 1.63], [0.728, 1.17], [0.9, 1.03], [0.852, 1.25]] });
    for (const [z, x] of [[1.47, 0.775], [1.38, 0.81], [1.29, 0.845], [1.2, 0.87]]) m.sticker({ ...slats, on: ['Dark'], mat: 'Paint', depth: 0.004, shape: [[0.69, z + 0.03], [x, z - 0.05], [x, z - 0.068], [0.69, z + 0.012]] });
  } else m.sticker({ axis: 1, on: ['Dark'], mat: 'Paint', depth: 0.002, shape: [[0, 1.55], [0.33, 1.5], [0.29, 1.12], [0, 1.12]] });

  // Behind the front wheel: a deep hollow with a black front, whose painted floor runs out flush with the door.
  b.cut({ ...side, mat: 'Dark', depth: 0.075, shape: near ? [[0.855, 0.655], [0.32, 0.668], [0.4, 0.255], [0.67, 0.245], [0.72, 0.275], [0.86, 0.62]] : [[0.858, 0.655], [0.4, 0.668], [0.44, 0.255], [0.69, 0.25]], zone: flank });
  if (near) {
    m.face('Paint', [[0.83, 0.657, 0.63], [0.896, 0.666, 0.32], [0.92, 0.255, 0.4], [0.86, 0.25, 0.52]], { dir: [1, 0, 0] });
  }
  // The skirt: slanted slots, the exhaust, and a scoop ahead of the rear wheel.
  if (near) {
    for (let k = 0; k < 6; k++) {
      const [z, w] = [0.5 - k * 0.1, k === 5 ? 0.12 : 0.055];
      m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [[z, 0.205], [z - w, 0.205], [z - w - 0.09, 0.13], [z - 0.09, 0.13]], zone: flank });
    }
    m.sticker({ ...side, mat: 'Steel', depth: 0.008, shape: disc(-0.268, 0.165, 0.045, 10, 1.35), zone: flank });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(-0.268, 0.165, 0.034, 10, 1.35), zone: flank });
    b.cut({ ...side, mat: 'Dark', depth: 0.045, shape: [[-0.6, 0.262], [-0.74, 0.266], [-0.79, 0.24], [-0.875, 0.125], [-0.62, 0.125]], zone: flank });
    m.face('Paint', [[0.94, 0.262, -0.6], [0.94, 0.125, -0.62], [0.9, 0.125, -0.8], [0.9, 0.264, -0.72]], { dir: [1, 0, 0] });
    b.lines([[[0.36, 0.8], [0.37, 0.25]], [[0.37, 0.25], [-0.6, 0.29]], [[-0.6, 0.29], [-0.93, 0.36]], [[-0.93, 0.36], [-1.0, 0.6]], [[-1.0, 0.6], [-0.93, 0.84]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.55, 0.738], [-0.73, 0.742], [-0.73, 0.765], [-0.55, 0.761]], zone: flank });
  } else m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[0.5, 0.205], [-0.15, 0.205], [-0.23, 0.13], [0.42, 0.13]], zone: flank });

  // The tail: slim lamps that run round the corners.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 };
  joined(b, { ...back, mat: 'Dark', depth: 0.008 }, [[[0.325, 0.668], [0.6, 0.655], [0.6, 0.735], [0.38, 0.725]], [[0.6, 0.655], [0.8, 0.652], [0.88, 0.675], [0.893, 0.72], [0.875, 0.742], [0.6, 0.735]]], 0, [0.6]);
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: [[0.35, 0.676], [0.6, 0.664], [0.79, 0.661], [0.845, 0.674], [0.845, 0.728], [0.6, 0.726], [0.39, 0.716]] });
  if (near) {
    m.sticker({ ...back, on: ['Taillight'], mat: 'Steel', depth: 0.003, shape: [[0.735, 0.668], [0.79, 0.668], [0.838, 0.68], [0.838, 0.7], [0.735, 0.692]] });
    // The brake light under the lid's edge, the lid's shut line and two round covers beside the badge.
    m.sticker({ ...back, mat: 'Dark', depth: 0.004, shape: [[0, 0.785], [0.42, 0.768], [0.42, 0.78], [0.2, 0.805], [0, 0.808]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.79], [0.17, 0.785], [0.17, 0.799], [0, 0.803]] });
    for (const [p, q] of [[[0, 0.632], [0.27, 0.636]], [[0.27, 0.636], [0.33, 0.668]], [[0.4, 0.725], [0.47, 0.79]]] as [Pt, Pt][]) m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: disc(0.24, 0.72, 0.03, 8, 1.4) });
  }
  // In each corner of the bumper a round opening that is deep on the outside and runs out flat towards the middle.
  b.cut({ ...back, mat: 'Dark', depth: 0.07, shape: [[0.55, 0.255], [0.87, 0.215], [0.885, 0.26], [0.86, 0.42], [0.825, 0.465], [0.76, 0.485], [0.57, 0.485]] });
  if (near) m.face('Paint', [[0.55, 0.255, -2.12], [0.57, 0.485, -2.205], [0.76, 0.47, -2.06], [0.75, 0.24, -1.99]], { dir: [0, 0, -1] });
  // The black middle goes down to the diffuser.
  b.cut({ ...back, mat: 'Dark', depth: 0.05, shape: [[0, 0.202], [0.53, 0.202], [0.49, 0.325], [0.46, 0.34], [0, 0.35]] });

  b.mirror([0.905, 0.895, -0.02], [0.77, 0.83, 0.08]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.4, 2.345], [0.68, 2.26], [0.9, 2.09], [0.99, 1.8]],
    sill: [[0.94, 0.1], [-0.93, 0.1]],
    dives: [
      [[0.73, 0.262, 2.07], [0.87, 0.31, 1.97], [0.997, 0.47, 1.74], [0.9, 0.35, 1.76]],
      [[0.79, 0.175, 2.03], [0.92, 0.185, 1.93], [0.997, 0.3, 1.74], [0.9, 0.22, 1.76]],
    ],
    diffuser: { edge: [[0, 0.17, -2.28], [0.35, 0.17, -2.27], [0.55, 0.165, -2.24], [0.68, 0.13, -2.2], [0.72, 0.075, -2.18]], fins: [0.14, 0.32, 0.5] },
    wing: { lift: 0.03, mat: 'Paint', half: 0.93, support: { x: 0.4, shapes: ARM } },
    plate: { shape: [[-1.96, 1.225], [-2.42, 1.225], [-2.41, 1.07], [-2.34, 1.04], [-1.97, 1.02]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
