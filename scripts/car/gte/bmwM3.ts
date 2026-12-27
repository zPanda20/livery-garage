import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The BMW M3 GT2 (E92) of 2009 to 2012, after Luke's pictures of the works cars: a road coupe with an upright cabin and a real boot,
 * the two kidneys under a high bonnet, one black mouth nearly as wide as the nose, a slatted gill behind the front wheel, pipes in
 * the sill ahead of the rear wheel, and lamps like an L in a square tail. Its lines were measured in the photos. The real car is some
 * 9 cm higher than the class allows, so everything above the wheels is a little lower here.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.88, 0.935], [1.34, 0.985], [0.95, 0.985], [0.56, 0.93], [-0.5, 0.928], [-0.94, 0.98], [-1.34, 0.988], [-1.84, 0.945]],
    belt: [[1.88, 0.945], [1.34, 0.99], [0.95, 0.98], [0.76, 0.955], [0.56, 0.898], [0.0, 0.884], [-0.55, 0.888], [-0.9, 0.974], [-1.34, 0.993], [-1.84, 0.95]],
    beltY: [[1.88, 0.4], [0.9, 0.46], [0.0, 0.5], [-0.8, 0.5], [-1.84, 0.46]],
    edge: [[1.88, 0.885], [1.34, 0.93], [0.95, 0.915], [0.56, 0.857], [0.0, 0.853], [-0.55, 0.857], [-0.9, 0.918], [-1.34, 0.942], [-1.84, 0.88]],
    edgeY: [[1.88, 0.655], [1.65, 0.7], [1.34, 0.735], [1.0, 0.74], [0.54, 0.72], [0.0, 0.72], [-0.5, 0.728], [-0.92, 0.755], [-1.34, 0.768], [-1.84, 0.735]],
    crestX: [[1.88, 0.77], [1.34, 0.8], [0.9, 0.8], [0.5, 0.826], [-0.55, 0.826], [-0.95, 0.82], [-1.34, 0.79], [-1.84, 0.74]],
    crestY: [[1.88, 0.69], [1.65, 0.74], [1.34, 0.775], [1.0, 0.775], [0.5, 0.758], [0.0, 0.765], [-0.5, 0.782], [-0.95, 0.803], [-1.34, 0.812], [-1.84, 0.8]],
    innerX: [[1.88, 0.47], [1.34, 0.56], [0.9, 0.67], [0.68, 0.71], [0.45, 0.79], [0.0, 0.8], [-0.6, 0.79], [-1.1, 0.74], [-1.5, 0.695], [-1.84, 0.665]],
    innerY: [[1.88, 0.69], [1.65, 0.727], [1.34, 0.763], [0.9, 0.828], [0.68, 0.832], [0.45, 0.787], [0.0, 0.797], [-0.6, 0.818], [-1.1, 0.835], [-1.5, 0.843], [-1.84, 0.846]],
    middle: [[1.88, 0.702], [1.65, 0.735], [1.34, 0.782], [0.9, 0.858], [0.3, 0.87], [-1.0, 0.86], [-1.84, 0.862]],
  },
  at: [1.88, 0.94, 0.76, 0.56, 0.0, -0.55, -0.74, -1.76, -1.84],
  keep: [1.88, 0.56, 0.0, -0.55, -1.84],
  // The bumper stands out over the mouth, and the kidneys lean back above it.
  nose: [
    [[0, 0.1, 2.18], [0, 0.36, 2.205], [0, 0.47, 2.175], [0, 0.605, 2.115], [0, 0.65, 2.06]],
    [[0.2, 0.1, 2.175], [0.2, 0.36, 2.2], [0.2, 0.47, 2.17], [0.2, 0.612, 2.105], [0.2, 0.652, 2.05]],
    [[0.4, 0.1, 2.15], [0.4, 0.36, 2.175], [0.4, 0.47, 2.15], [0.4, 0.6, 2.07], [0.4, 0.648, 2.01]],
    [[0.6, 0.1, 2.1], [0.6, 0.37, 2.12], [0.605, 0.485, 2.095], [0.6, 0.595, 2], [0.58, 0.646, 1.96]],
    [[0.74, 0.1, 2.04], [0.76, 0.38, 2.055], [0.76, 0.5, 2.025], [0.74, 0.6, 1.955], [0.71, 0.655, 1.935]],
    [[0.86, 0.1, 1.95], [0.88, 0.39, 1.96], [0.87, 0.5, 1.945], [0.84, 0.59, 1.92], [0.8, 0.66, 1.902]],
  ],
  // A square tail: the bumper stands out a little, and the boot's lid ends in a sharp lip.
  tail: [
    [[0, 0.14, -2.2], [0, 0.32, -2.25], [0, 0.5, -2.245], [0, 0.72, -2.2], [0, 0.866, -2.185]],
    [[0.32, 0.14, -2.19], [0.32, 0.32, -2.24], [0.32, 0.5, -2.235], [0.32, 0.72, -2.19], [0.32, 0.86, -2.17]],
    [[0.6, 0.12, -2.14], [0.61, 0.32, -2.19], [0.61, 0.5, -2.185], [0.6, 0.7, -2.14], [0.58, 0.835, -2.115]],
    [[0.79, 0.1, -2.05], [0.8, 0.32, -2.09], [0.8, 0.5, -2.085], [0.775, 0.68, -2.05], [0.7, 0.805, -2.02]],
    [[0.9, 0.1, -1.93], [0.915, 0.32, -1.955], [0.91, 0.5, -1.95], [0.86, 0.68, -1.94], [0.75, 0.795, -1.93]],
  ],
  foot: [[0, 0.86], [0.26, 0.85], [0.49, 0.79], [0.66, 0.68], [0.755, 0.53]],
  roof: [
    [0.04, [0.725, 0.96], [0.578, 1.12], 1.166],
    [-0.16, [0.73, 0.968], [0.592, 1.14], 1.189],
    [-0.45, [0.725, 0.97], [0.595, 1.146], 1.198],
    [-0.8, [0.712, 0.965], [0.585, 1.124], 1.193],
    [-1.1, [0.69, 0.95], [0.568, 1.072], 1.17],
    [-1.28, [0.672, 0.932], [0.562, 1.022], 1.125],
    [-1.55, [0.65, 0.89], [0.575, 0.944], 1.0],
    [-1.84, [0.63, 0.855], [0.6, 0.862], 0.876],
  ],
  hidden: [0.5, -1.2],
};

export function bmwM3(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.775 && p[0] < 0.8;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window and the one behind it make one long bow, with a dark post between them.
  b.glass({ ...side, shape: [[0.44, 0.803], [0.0, 1.065], [-0.2, 1.108], [-0.5, 1.112], [-0.82, 1.078], [-1.04, 1.012], [-1.17, 0.93], [-1.17, 0.872], [-1.1, 0.842]], zone: cabin });
  m.sticker({ ...side, on: ['Glass'], mat: 'Trim', depth: 0.004, shape: [[-0.578, 0.82], [-0.493, 1.12], [-0.542, 1.12], [-0.627, 0.82]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -1.17], [0.47, -1.2], [0.51, -1.28], [0.575, -1.77], [0, -1.8]], zone: (p) => p[1] > 0.865 && p[0] < 0.62 });

  // The mouth: one black opening, with a wide mesh in the middle and a box with a round lamp on each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: [[0, 0.115], [0.655, 0.115], [0.66, 0.26], [0.635, 0.33], [0.575, 0.368], [0, 0.372]] });
  const bar = (shape: Pt[], depth = 0.05) => m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth, shape });
  bar([[0.35, 0.12], [0.405, 0.12], [0.41, 0.36], [0.37, 0.36]], 0.06);
  if (near) {
    for (const y of [0.17, 0.25]) bar([[0.4, y], [0.65, y], [0.65, y + 0.022], [0.4, y + 0.022]]);
    for (const y of [0.21, 0.29]) bar([[0, y], [0.36, y], [0.36, y + 0.01], [0, y + 0.01]], 0.02);
    m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.045, shape: disc(0.575, 0.312, 0.024, 8) });
  }

  // The kidneys: a bright frame, and upright bars in it.
  const kidney = (g: number): Pt[] => [[0.018 + g, 0.49 + g * 0.5], [0.06 + g * 0.5, 0.455 + g], [0.245 - g * 0.4, 0.455 + g], [0.322 - g * 0.8, 0.515 + g * 0.4], [0.342 - g, 0.585 - g * 0.3], [0.31 - g * 0.5, 0.614 - g], [0.045 + g * 0.5, 0.614 - g], [0.018 + g, 0.588 - g * 0.5]];
  b.cut({ ...front, mat: 'Dark', wall: 'Steel', depth: 0.035, shape: kidney(0) });
  if (near) {
    const ring = kidney(0), inner = kidney(0.014);
    ring.forEach((p, i) => {
      const j = (i + 1) % ring.length;
      m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.036, shape: [p, ring[j], inner[j], inner[i]] });
    });
    for (let i = 0; i < 5; i++) {
      const x = 0.066 + i * 0.05;
      m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.022, shape: [[x, 0.47], [x + 0.009, 0.47], [x + 0.009, 0.602], [x, 0.602]] });
    }
  }

  // The lamps: a flat top under the bonnet's edge, a point towards the kidneys, and two round lights.
  const eye = { axis: 2 as const, zone: (p: P) => p[2] > 1.55 && p[0] > 0.4 };
  b.cut({ ...eye, mat: 'Dark', depth: 0.012, shape: [[0.435, 0.5], [0.45, 0.555], [0.525, 0.61], [0.66, 0.634], [0.745, 0.63], [0.8, 0.612], [0.79, 0.545], [0.71, 0.498]] });
  for (const [x, y, r] of [[0.635, 0.566, 0.056], [0.516, 0.552, 0.043]]) {
    if (near) m.sticker({ ...eye, on: ['Dark'], mat: 'Steel', depth: 0.006, shape: disc(x, y, r, 10) });
    m.sticker({ ...eye, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.004, shape: disc(x, y, r * 0.74, near ? 8 : 6) });
  }

  // The bonnet: the seam to the lamps, a slanted outlet on each side, and two caps near the nose.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.75;
  if (near) {
    b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.035, shape: [[0.27, 1.32], [0.42, 1.24], [0.44, 1.13], [0.29, 1.17]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: disc(0.347, 1.9, 0.036, 6, 1.2), zone: bonnet });
    for (const [p, q] of [[[0.47, 1.95], [0.6, 1.36]], [[0.6, 1.34], [0.675, 0.96]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  }

  // Behind the front wheel: an oval vent with a bright blade, and a tall slatted gill below it.
  b.cut({ ...side, mat: 'Dark', depth: 0.045, shape: [[0.8, 0.09], [0.55, 0.09], [0.55, 0.32], [0.8, 0.3], [0.9, 0.24], [0.9, 0.09]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.78, 0.6], [0.72, 0.53], [0.63, 0.53], [0.565, 0.62], [0.59, 0.655], [0.75, 0.65]], zone: flank });
  if (near) {
    for (const y of [0.16, 0.235]) m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.03, shape: [[0.89, y], [0.555, y], [0.555, y + 0.009], [0.89, y + 0.009]], zone: (p) => p[0] > 0.7 });
    m.sticker({ ...side, on: ['Dark'], mat: 'Steel', depth: 0.034, shape: [[0.77, 0.605], [0.57, 0.605], [0.57, 0.622], [0.77, 0.622]], zone: (p) => p[0] > 0.7 });
  }
  // Ahead of the rear wheel: the hollow at the end of the door, a small scoop, and the pipes in a dark piece of the sill.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.56, 0.615], [-0.62, 0.58], [-0.79, 0.59], [-0.86, 0.68], [-0.84, 0.69]], zone: flank });
  b.cut({ ...side, mat: 'Trim', depth: 0.02, shape: [[-0.4, 0.105], [-0.9, 0.105], [-0.9, 0.24], [-0.46, 0.225]], zone: flank });
  if (near) {
    m.sticker({ ...side, mat: 'Dark', depth: 0.003, shape: [[-0.66, 0.4], [-0.82, 0.33], [-0.82, 0.41]], zone: flank });
    for (const z of [-0.56, -0.68]) {
      m.sticker({ ...side, on: ['Trim'], mat: 'Steel', depth: 0.02, shape: disc(z, 0.165, 0.046, 8), zone: flank });
      m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(z, 0.165, 0.035, 6), zone: flank });
    }
  }

  // The tail: lamps like an L that lies down, in two parts, with a lighter strip under the outer one.
  b.cut({ ...rear, mat: 'Dark', depth: 0.008, shape: [[0.36, 0.66], [0.375, 0.72], [0.41, 0.75], [0.574, 0.77], [0.537, 0.645]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.008, shape: [[0.574, 0.77], [0.81, 0.768], [0.87, 0.6], [0.52, 0.588]] });
  const lamp = (mat: 'Taillight' | 'Steel' | 'Accent', shape: Pt[]) => m.sticker({ ...rear, on: ['Dark'], mat, depth: near ? 0.008 : 0.006, shape });
  lamp('Taillight', [[0.37, 0.664], [0.384, 0.716], [0.415, 0.742], [0.565, 0.76], [0.535, 0.655]]);
  lamp('Taillight', [[0.55, 0.65], [0.58, 0.762], [0.8, 0.76], [0.846, 0.65]]);
  if (near) lamp('Accent', [[0.532, 0.6], [0.547, 0.642], [0.85, 0.642], [0.855, 0.608]]);
  // Between them the lid is hollow, for the number plate.
  if (near) m.inlay({ ...rear, mat: 'Paint', wall: 'Paint', depth: 0.03, shape: [[0, 0.545], [0.29, 0.55], [0.352, 0.7], [0, 0.705]] });
  m.sticker({ ...rear, mat: 'Dark', depth: 0.004, shape: [[0, 0.822], [0.12, 0.82], [0.12, 0.836], [0, 0.838]] });
  // The bumper: a wide mesh in the middle, a slot beside it, and a big slatted opening round each corner.
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.165], [0.27, 0.165], [0.33, 0.2], [0.345, 0.295], [0, 0.3]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.46, 0.255], [0.49, 0.225], [0.62, 0.225], [0.655, 0.255], [0.63, 0.28]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.715, 0.325], [0.725, 0.21], [0.79, 0.12], [0.91, 0.105], [0.916, 0.315], [0.88, 0.34]] });
  if (near) {
    for (const y of [0.18, 0.25]) m.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.02, shape: [[0.72, y + 0.01], [0.912, y], [0.912, y + 0.008], [0.72, y + 0.018]], zone: (p) => p[2] < -1.8 && p[0] > 0.7 });
    for (const [p, q] of [[[0.6, 0.83], [0.57, 0.765]], [[0.515, 0.59], [0.46, 0.51]], [[0.46, 0.51], [0, 0.505]]] as [Pt, Pt][]) m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    b.lines([[[0.52, 0.2], [0.5, 0.72]], [[-0.36, 0.22], [-0.5, 0.72]], [[0.52, 0.2], [-0.36, 0.22]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.3, 0.695], [-0.46, 0.7], [-0.46, 0.722], [-0.3, 0.717]], zone: flank });
    // The filler behind the door.
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: disc(0.812, -0.72, 0.045, 6, 0.55), zone: (p) => p[1] > 0.74 && p[0] > 0.74 });
  }
  // The mirrors have the body's colour.
  const before = new Set(m.tris);
  b.mirror([0.9, 0.885, 0.5], [0.77, 0.8, 0.46]);
  for (const t of m.tris) if (!before.has(t) && t.mat === 'Paint2') t.mat = 'Paint';
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.34], [0.72, 2.255], [0.89, 2.13], [0.96, 1.96]],
    wing: { lift: 0.115, forward: 0.05, half: 0.86, support: { x: 0.65, shapes: [[[-1.94, 0.82], [-1.985, 0.82], [-2.14, 1.105], [-2.09, 1.105]], [[-2.04, 0.8], [-2.09, 0.8], [-2.25, 1.12], [-2.2, 1.12]]] } },
    plate: [[-2.04, 1.055], [-2.04, 1.18], [-2.365, 1.185], [-2.365, 1.055]],
    sill: [[0.94, 0.095], [-0.93, 0.095]],
    wall: [[-1.72, 0.055], [-2.08, 0.085], [-2.16, 0.145], [-1.95, 0.145]],
    diffuser: { high: 0.13, wide: 0.6, end: -2.2, fins: [] },
  });
  return assemble(m.mirrored(), detail, 'silver');
}
