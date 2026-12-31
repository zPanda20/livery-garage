import type { Detail, Node, P, Pt } from '../mesh';
import { inside } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Emil Frey Jaguar, the XK that Emil Frey Racing built for the late 2010s, after Luke's pictures of the cars 14, 37 and 114: the next step of the XKR
 * (`jaguarXKR.ts`). The same cabin and lamps' outline, but a lower, shorter nose with round lights in the grille and a mouth like a
 * smile, smoked lamps, two deep square vents in the bonnet, wings that end right behind the wheel, a black skirt with the exhaust in
 * it, and a wing on two broad posts that lean back. No picture shows its back: see the notes there.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.985], [0.96, 0.985], [0.88, 0.85], [0.6, 0.835], [-0.3, 0.835], [-0.62, 0.862], [-0.93, 0.975], [-1.36, 0.992], [-1.78, 0.97]],
    belt: [[1.76, 0.955], [1.36, 0.992], [0.96, 0.988], [0.88, 0.875], [0.6, 0.858], [0.0, 0.852], [-0.3, 0.856], [-0.62, 0.885], [-0.93, 0.98], [-1.36, 0.995], [-1.78, 0.97]],
    beltY: [[1.76, 0.42], [0.9, 0.52], [0.0, 0.57], [-0.8, 0.6], [-1.78, 0.52]],
    edge: [[1.76, 0.88], [1.36, 0.94], [0.96, 0.93], [0.88, 0.89], [0.6, 0.86], [0.0, 0.842], [-0.45, 0.85], [-0.75, 0.878], [-0.95, 0.912], [-1.36, 0.93], [-1.78, 0.885]],
    edgeY: [[1.76, 0.565], [1.6, 0.645], [1.36, 0.727], [1.0, 0.742], [0.5, 0.735], [0.0, 0.75], [-0.5, 0.772], [-0.9, 0.79], [-1.36, 0.79], [-1.78, 0.7]],
    crestX: [[1.76, 0.745], [1.36, 0.8], [0.9, 0.805], [0.2, 0.805], [-0.5, 0.805], [-0.9, 0.815], [-1.36, 0.795], [-1.78, 0.7]],
    crestY: [[1.76, 0.672], [1.6, 0.73], [1.36, 0.785], [1.0, 0.807], [0.5, 0.808], [0.0, 0.822], [-0.5, 0.847], [-0.9, 0.878], [-1.36, 0.89], [-1.6, 0.875], [-1.78, 0.845]],
    innerX: [[1.76, 0.42], [1.36, 0.5], [0.9, 0.62], [0.3, 0.75], [-0.5, 0.755], [-0.9, 0.73], [-1.4, 0.64], [-1.78, 0.53]],
    innerY: [[1.76, 0.683], [1.6, 0.73], [1.36, 0.778], [0.9, 0.828], [0.3, 0.852], [-0.5, 0.87], [-0.9, 0.895], [-1.4, 0.925], [-1.78, 0.905]],
    middle: [[1.76, 0.72], [1.6, 0.768], [1.36, 0.818], [0.9, 0.874], [0.5, 0.896], [-1.0, 0.91], [-1.5, 0.95], [-1.78, 0.935]],
  },
  at: [1.76, 0.96, 0.88, 0.6, 0.1, -0.35, -0.62, -0.8, -0.93, -1.78],
  keep: [1.76, 0.88, 0.5, -0.1, -0.62, -1.78],
  // One smooth bumper, rounder at the corners than the older car's, that leans in to the splitter.
  nose: [
    [[0, 0.11, 2.2], [0, 0.24, 2.245], [0, 0.4, 2.25], [0, 0.53, 2.195], [0, 0.592, 2.08]],
    [[0.25, 0.11, 2.185], [0.25, 0.24, 2.228], [0.25, 0.4, 2.23], [0.25, 0.525, 2.175], [0.24, 0.588, 2.065]],
    [[0.48, 0.11, 2.13], [0.49, 0.24, 2.165], [0.48, 0.4, 2.16], [0.47, 0.512, 2.11], [0.44, 0.578, 2.02]],
    [[0.69, 0.11, 2.03], [0.7, 0.24, 2.055], [0.69, 0.4, 2.04], [0.665, 0.51, 1.99], [0.61, 0.582, 1.93]],
    [[0.83, 0.11, 1.93], [0.84, 0.24, 1.945], [0.83, 0.4, 1.93], [0.805, 0.51, 1.895], [0.745, 0.595, 1.86]],
    [[0.915, 0.11, 1.84], [0.92, 0.25, 1.845], [0.915, 0.4, 1.835], [0.885, 0.51, 1.82], [0.835, 0.597, 1.8]],
  ],
  // Above, the older car's back. Below, the bumper ends high over a large black opening.
  tail: [
    [[0, 0.36, -2.21], [0, 0.45, -2.275], [0, 0.57, -2.285], [0, 0.8, -2.235], [0, 0.92, -2.25]],
    [[0.31, 0.36, -2.2], [0.31, 0.45, -2.262], [0.31, 0.57, -2.268], [0.31, 0.79, -2.215], [0.31, 0.91, -2.22]],
    [[0.56, 0.35, -2.14], [0.56, 0.44, -2.2], [0.56, 0.57, -2.195], [0.555, 0.74, -2.12], [0.52, 0.86, -2.105]],
    [[0.77, 0.27, -2.02], [0.775, 0.42, -2.06], [0.77, 0.55, -2.045], [0.745, 0.69, -1.97], [0.68, 0.802, -1.935]],
    [[0.9, 0.2, -1.88], [0.91, 0.42, -1.91], [0.905, 0.54, -1.9], [0.87, 0.66, -1.865], [0.79, 0.768, -1.845]],
  ],
  foot: [[0, 0.8], [0.27, 0.785], [0.51, 0.72], [0.68, 0.62], [0.765, 0.47]],
  roof: [
    [0.0, [0.705, 0.98], [0.565, 1.12], 1.185],
    [-0.2, [0.72, 0.99], [0.58, 1.15], 1.222],
    [-0.5, [0.725, 1.0], [0.58, 1.152], 1.23],
    [-0.8, [0.715, 1.0], [0.565, 1.13], 1.205],
    [-1.12, [0.68, 0.99], [0.54, 1.075], 1.145],
    [-1.45, [0.615, 0.965], [0.505, 1.0], 1.052],
    [-1.76, [0.54, 0.925], [0.45, 0.935], 0.962],
  ],
  hidden: [0.35, -1.2],
};

/** The wing's posts: broad flat plates that lean back. [z, y] */
const POST: Pt[][] = [[[-1.84, 0.9], [-2.02, 0.87], [-2.27, 1.13], [-2.14, 1.13]]];

export function jaguarEmilFrey(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.84 && p[0] < 0.79;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // The side windows lie in one bright frame that ends in a round tip over the rear wheel, with the filler cap in the rear one.
  if (near) {
    m.sticker({ ...side, mat: 'Steel', depth: 0.002, shape: [[0.45, 0.862], [0.14, 1.033], [-0.08, 1.104], [-0.32, 1.131], [-0.68, 1.127], [-0.93, 1.092], [-1.16, 1.034], [-1.235, 0.99], [-1.21, 0.948], [-1.05, 0.908], [-0.6, 0.878]], zone: cabin });
    const pane = (shape: Pt[]) => m.sticker({ ...side, on: ['Steel'], mat: 'Glass', depth: 0.002, shape, zone: cabin });
    pane([[0.4, 0.878], [0.13, 1.02], [-0.08, 1.09], [-0.3, 1.118], [-0.66, 1.115], [-0.695, 0.898], [-0.1, 0.885]]);
    pane([[-0.695, 0.898], [-0.66, 1.115], [-0.92, 1.08], [-1.14, 1.022], [-1.21, 0.988], [-1.19, 0.962], [-1.04, 0.925]]);
    m.sticker({ ...side, on: ['Glass'], mat: 'Dark', depth: 0.002, shape: stroke([-0.665, 1.115], [-0.7, 0.898], 0.03), zone: cabin });
    m.sticker({ ...side, on: ['Glass'], mat: 'Steel', depth: 0.003, shape: disc(-0.95, 0.997, 0.05, 8), zone: cabin });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(-0.95, 0.997, 0.036, 8), zone: cabin });
  } else b.glass({ ...side, shape: [[0.4, 0.878], [-0.08, 1.09], [-0.5, 1.118], [-1.14, 1.022], [-1.19, 0.962], [-0.1, 0.885]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.42, -1.02], [0.47, -1.1], [0.43, -1.6], [0.36, -1.7], [0, -1.73]], zone: (p) => p[1] > 0.93 && p[0] < 0.58 });

  // The grille: a wide open oval with a round light at each end.
  b.cut({ ...front, mat: 'Dark', depth: 0.06, shape: near ? [[0, 0.36], [0.22, 0.364], [0.36, 0.388], [0.425, 0.425], [0.435, 0.455], [0.4, 0.485], [0.26, 0.512], [0, 0.522]] : [[0, 0.36], [0.34, 0.382], [0.435, 0.445], [0.33, 0.5], [0, 0.522]] });
  if (near) {
    inside(b, front, 'Trim', [[[0, 0.385], [0.17, 0.385], [0.17, 0.505], [0, 0.51]]], 0.012);
    m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.03, shape: disc(0.255, 0.44, 0.042, 10) });
    m.sticker({ ...front, on: ['Steel'], mat: 'Headlight', depth: 0.003, shape: disc(0.255, 0.44, 0.026, 8) });
  }
  // The mouth: a smile in three parts, flat below and arched above.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0, 0.178], [0.44, 0.183], [0.515, 0.2], [0.505, 0.226], [0.42, 0.275], [0.27, 0.306], [0, 0.316]] });
  if (near) inside(b, front, 'Trim', [[[0, 0.19], [0.285, 0.19], [0.27, 0.294], [0, 0.305]], [[0.315, 0.193], [0.44, 0.196], [0.495, 0.21], [0.41, 0.265], [0.305, 0.288]]], 0.012);

  // The lamps, traced from the three pictures: they lie level, with a flat foot, a round back and a pointed outer end.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 && p[1] > 0.47 };
  const outline: Pt[] = near
    ? [[0.478, 0.585], [0.505, 0.64], [0.56, 0.667], [0.65, 0.676], [0.73, 0.665], [0.785, 0.642], [0.835, 0.606], [0.852, 0.585], [0.84, 0.569], [0.76, 0.548], [0.67, 0.531], [0.58, 0.529], [0.525, 0.541]]
    : [[0.478, 0.585], [0.56, 0.667], [0.745, 0.667], [0.858, 0.585], [0.76, 0.54], [0.54, 0.532]];
  const glass = outline.map(([x, y]): Pt => [0.668 + (x - 0.668) * 0.92, 0.602 + (y - 0.602) * 0.86]);
  b.cut({ ...lamp, mat: 'Dark', depth: 0.008, shape: outline });
  if (near) m.sticker({ ...lamp, on: ['Dark'], mat: 'Glass', depth: 0.004, shape: glass });
  // The skin leans back and to the side here, so the lights are drawn skewed to look round from most sides.
  const round = (x: number, y: number, r: number): Pt[] => disc(0, 0, r, near ? 8 : 6).map(([u, v]): Pt => [x + u * 0.95 + v * -0.13, y + u * -0.13 + v * 0.62]);
  for (const [x, y] of [[0.59, 0.587], [0.712, 0.594]]) {
    if (near) m.sticker({ ...lamp, on: ['Glass'], mat: 'Steel', depth: 0.002, shape: round(x, y, 0.036) });
    m.sticker({ ...lamp, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.003, shape: round(x, y, 0.026) });
  }

  // The bonnet: two deep square vents that slant towards the nose, slats over the wheels, and a small duct at the windscreen.
  const bonnet = (p: P) => p[2] > 0.5 && p[1] > 0.5 && p[0] < 0.88;
  b.cut({ axis: 1, mat: 'Dark', depth: 0.05, shape: [[0.29, 1.17], [0.565, 1.24], [0.475, 1.59], [0.2, 1.62]], zone: bonnet });
  if (near) {
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0, 1.02], [0.085, 0.91], [0, 0.89]], zone: bonnet });
    for (let i = 0; i < 6; i++) {
      const z = 1.41 - i * 0.075;
      m.sticker({ axis: 1, mat: 'Dark', depth: 0.005, shape: [[0.61 + i * 0.01, z], [0.8, z + 0.035], [0.8, z - 0.012], [0.61 + i * 0.01, z - 0.047]], zone: bonnet });
    }
    for (const [p, q] of [[[0, 1.93], [0.3, 1.89]], [[0.3, 1.89], [0.5, 1.7]], [[0.5, 1.7], [0.71, 0.85]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
    b.lines([[[0.42, 0.8], [0.4, 0.34]], [[0.4, 0.34], [-0.5, 0.35]], [[-0.5, 0.35], [-0.68, 0.5]], [[-0.68, 0.5], [-0.7, 0.84]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.003, shape: [[-0.5, 0.685], [-0.66, 0.695], [-0.66, 0.715], [-0.5, 0.705]], zone: flank });
  }
  // A slanted slot on the haunch.
  m.sticker({ axis: 0, mat: 'Dark', depth: 0.004, shape: [[-0.86, 0.815], [-0.93, 0.83], [-0.85, 0.7], [-0.78, 0.69]], zone: flank });

  // The black skirt: a box that stands out to the wheels and climbs to the rear one, with slats and the exhaust between them.
  const box = (z: number, x: number, y: number): P[] => [[0.8, 0.08, z], [x, 0.08, z], [x - 0.012, y, z], [0.8, y + 0.02, z]];
  m.hexa('Trim', [...box(0.94, 0.975, 0.27), ...box(-0.42, 0.975, 0.27)]);
  m.hexa('Trim', [...box(-0.42, 0.975, 0.27), ...box(-0.95, 0.975, 0.31)]);
  if (near) {
    const skirt = { ...side, on: ['Trim'] as const, zone: (p: P) => p[0] > 0.94 && Math.abs(p[2]) < 0.96 };
    for (const z of [-0.42, -0.46, -0.5, -0.54, -0.78, -0.82, -0.86, -0.9]) m.sticker({ ...skirt, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[z, 0.145], [z - 0.02, 0.145], [z - 0.02, 0.245], [z, 0.245]] });
    m.sticker({ ...skirt, on: ['Trim'], mat: 'Steel', depth: 0.018, shape: disc(-0.66, 0.19, 0.05, 8) });
    m.sticker({ ...skirt, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: disc(-0.66, 0.19, 0.038, 8) });
  }

  // The back. Luke's pictures don't show it: the lamps are the XK's own, and the black below them is made up after cars of its time.
  const back = { ...rear, zone: (p: P) => p[2] < -1.8 && p[1] > 0.15 };
  b.cut({ ...back, mat: 'Dark', depth: 0.006, shape: [[0.34, 0.76], [0.358, 0.808], [0.42, 0.835], [0.53, 0.842], [0.64, 0.803], [0.775, 0.688], [0.41, 0.69], [0.358, 0.712]] });
  m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.005, shape: [[0.472, 0.697], [0.758, 0.695], [0.632, 0.8], [0.5, 0.835]] });
  if (near) {
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.008, shape: disc(0.41, 0.762, 0.064, 10) });
    m.sticker({ ...back, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: disc(0.41, 0.762, 0.034, 8) });
    m.sticker({ ...back, on: ['Paint'], mat: 'Taillight', depth: 0.005, shape: [[0, 0.888], [0.19, 0.888], [0.17, 0.903], [0, 0.912]] });
    for (const [p, q] of [[[0, 0.59], [0.31, 0.595]], [[0.31, 0.595], [0.4, 0.62]], [[0.4, 0.62], [0.46, 0.7]]] as [Pt, Pt][]) m.sticker({ ...back, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009) });
  }
  // Tall slatted openings behind the wheels, and a wide mesh one across the middle.
  b.cut({ ...back, mat: 'Dark', depth: 0.03, shape: [[0.67, 0.35], [0.87, 0.3], [0.875, 0.56], [0.69, 0.58]] });
  if (near) for (const y of [0.37, 0.42, 0.47, 0.52]) m.sticker({ ...back, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0.685, y], [0.862, y - 0.015], [0.862, y + 0.005], [0.685, y + 0.02]] });
  b.cut({ ...back, mat: 'Dark', depth: 0.04, shape: [[0, 0.4], [0.54, 0.395], [0.5, 0.5], [0.44, 0.52], [0, 0.525]] });
  if (near) inside(b, back, 'Trim', [[[0, 0.41], [0.2, 0.41], [0.2, 0.512], [0, 0.513]], [[0.235, 0.41], [0.505, 0.407], [0.48, 0.487], [0.43, 0.508], [0.235, 0.512]]], 0.012);

  b.mirror([0.905, 0.955, 0.19], [0.77, 0.86, 0.33]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.335], [0.72, 2.24], [0.9, 2.08], [0.995, 1.82]],
    sill: [[0.94, 0.1], [-0.93, 0.1]],
    dives: [
      [[0.85, 0.215, 1.94], [0.93, 0.215, 1.86], [0.998, 0.27, 1.72], [0.9, 0.275, 1.73]],
      [[0.84, 0.34, 1.93], [0.925, 0.34, 1.84], [0.998, 0.4, 1.71], [0.9, 0.405, 1.72]],
    ],
    diffuser: { edge: [[0, 0.33, -2.3], [0.42, 0.33, -2.29], [0.62, 0.32, -2.26], [0.74, 0.26, -2.22], [0.77, 0.08, -2.2]], fins: [0.14, 0.34, 0.54] },
    wing: { lift: 0.03, half: 0.95, support: { x: 0.44, shapes: POST } },
    plate: { shape: [[-2.03, 1.235], [-2.42, 1.24], [-2.42, 1.06], [-2.27, 1.0], [-2.06, 1.035]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
