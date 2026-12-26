import type { Detail, Node, P } from '../mesh';
import { front, rear, side } from '../class1/views';
import { disc } from '../lmp900/parts';
import { assemble, underside } from './chassis';
import { Shell, type GtSpec } from './shell';

/**
 * The Nissan GT-R GT1 of 2009 to 2011: a tall blunt nose with one black opening from the bonnet to the road, lamps that stand up
 * the wings, slits over the front wheels, the GT-R's kinked roof, and four round lamps in a square tail.
 */
const SPEC: GtSpec = {
  flare: { front: 0.03, rear: 0.025 },
  lines: {
    sill: [[1.85, 0.94], [1.0, 0.94], [0.5, 0.9], [-0.4, 0.915], [-0.85, 0.955], [-1.85, 0.93]],
    belt: [[1.85, 0.95], [1.36, 0.96], [0.95, 0.945], [0.5, 0.895], [0.0, 0.89], [-0.5, 0.92], [-0.9, 0.96], [-1.29, 0.968], [-1.85, 0.945]],
    beltY: [[1.85, 0.46], [0.9, 0.54], [0.0, 0.58], [-0.8, 0.62], [-1.85, 0.58]],
    edge: [[1.85, 0.9], [1.36, 0.91], [0.95, 0.9], [0.5, 0.86], [0.0, 0.85], [-0.5, 0.87], [-0.9, 0.905], [-1.29, 0.912], [-1.85, 0.88]],
    edgeY: [[1.85, 0.71], [1.6, 0.77], [1.36, 0.8], [1.0, 0.8], [0.5, 0.79], [0.0, 0.795], [-0.5, 0.81], [-0.9, 0.835], [-1.25, 0.85], [-1.6, 0.845], [-1.85, 0.83]],
    crestX: [[1.85, 0.79], [1.36, 0.8], [0.9, 0.795], [0.4, 0.8], [-0.5, 0.8], [-1.29, 0.8], [-1.85, 0.77]],
    crestY: [[1.85, 0.775], [1.6, 0.835], [1.36, 0.862], [1.0, 0.858], [0.5, 0.838], [0.0, 0.835], [-0.5, 0.85], [-0.9, 0.885], [-1.25, 0.905], [-1.6, 0.905], [-1.85, 0.895]],
    innerX: [[1.85, 0.52], [1.36, 0.58], [0.9, 0.67], [0.5, 0.735], [-0.4, 0.745], [-0.9, 0.7], [-1.4, 0.62], [-1.85, 0.56]],
    innerY: [[1.85, 0.75], [1.6, 0.79], [1.36, 0.815], [0.9, 0.842], [0.5, 0.845], [-0.4, 0.852], [-0.9, 0.885], [-1.4, 0.9], [-1.85, 0.9]],
    middle: [[1.85, 0.782], [1.6, 0.82], [1.36, 0.845], [0.9, 0.88], [0.5, 0.89], [-1.0, 0.89], [-1.5, 0.905], [-1.85, 0.91]],
  },
  at: [1.85, 0.94, 0.86, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.6, -0.8, -1.75, -1.85],
  keep: [1.85, 0.7, 0.3, -0.15, -0.6, -1.85],
  // Upright from the road to the edge of the bonnet.
  nose: [
    [[0, 0.1, 2.24], [0, 0.3, 2.3], [0, 0.52, 2.31], [0, 0.65, 2.27], [0, 0.71, 2.12]],
    [[0.22, 0.1, 2.234], [0.22, 0.3, 2.293], [0.22, 0.52, 2.3], [0.22, 0.645, 2.255], [0.2, 0.706, 2.105]],
    [[0.44, 0.1, 2.21], [0.44, 0.3, 2.262], [0.44, 0.52, 2.262], [0.43, 0.63, 2.215], [0.4, 0.696, 2.075]],
    [[0.64, 0.1, 2.15], [0.65, 0.3, 2.19], [0.64, 0.5, 2.18], [0.62, 0.61, 2.125], [0.57, 0.695, 2.01]],
    [[0.79, 0.1, 2.06], [0.8, 0.3, 2.085], [0.79, 0.48, 2.07], [0.765, 0.6, 2.02], [0.7, 0.7, 1.945]],
    [[0.885, 0.1, 1.965], [0.9, 0.29, 1.975], [0.895, 0.47, 1.965], [0.86, 0.59, 1.94], [0.79, 0.715, 1.89]],
  ],
  // Square and flat, with a lip along the boot.
  tail: [
    [[0, 0.28, -2.22], [0, 0.45, -2.27], [0, 0.6, -2.26], [0, 0.78, -2.235], [0, 0.92, -2.24]],
    [[0.32, 0.28, -2.216], [0.32, 0.45, -2.263], [0.32, 0.6, -2.253], [0.32, 0.78, -2.228], [0.31, 0.917, -2.232]],
    [[0.62, 0.26, -2.185], [0.63, 0.45, -2.23], [0.63, 0.6, -2.22], [0.62, 0.775, -2.195], [0.59, 0.907, -2.195]],
    [[0.82, 0.16, -2.12], [0.835, 0.44, -2.15], [0.835, 0.6, -2.14], [0.815, 0.76, -2.115], [0.75, 0.892, -2.115]],
    [[0.91, 0.1, -2.0], [0.925, 0.42, -2.015], [0.925, 0.6, -2.005], [0.89, 0.75, -1.99], [0.81, 0.872, -1.99]],
  ],
  foot: [[0, 0.78], [0.27, 0.76], [0.51, 0.68], [0.67, 0.55], [0.745, 0.36]],
  roof: [
    [0.02, [0.7, 1.0], [0.555, 1.115], 1.145],
    [-0.16, [0.705, 1.005], [0.565, 1.135], 1.163],
    [-0.45, [0.7, 1.005], [0.56, 1.135], 1.165],
    [-0.75, [0.67, 0.995], [0.53, 1.108], 1.14],
    [-1.05, [0.61, 0.98], [0.485, 1.055], 1.09],
    [-1.4, [0.53, 0.945], [0.43, 0.975], 1.008],
    [-1.75, [0.47, 0.908], [0.39, 0.915], 0.935],
  ],
  hidden: [0.45, -1.2],
};

export function nissan(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.84 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // Two side windows whose lower edge kinks up at the rear pillar.
  b.glass({ ...side, shape: [[0.26, 0.87], [0.01, 1.065], [-0.18, 1.09], [-0.52, 1.09], [-0.58, 0.885], [-0.2, 0.868]], zone: cabin });
  b.glass({ ...side, shape: [[-0.64, 0.89], [-0.58, 1.087], [-0.82, 1.055], [-0.97, 1.02], [-0.92, 0.925]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.86], [0.44, -0.9], [0.38, -1.5], [0, -1.54]], zone: (p) => p[1] > 0.92 && p[0] < 0.52 });

  // One black opening: a carbon frame with the slot of the grille at its top, and the hole below.
  b.cut({ ...front, mat: 'Trim', depth: 0.008, shape: [[0, 0.1], [0.6, 0.1], [0.66, 0.44], [0.6, 0.555], [0.5, 0.64], [0, 0.65]] });
  if (near) {
    m.inlay({ ...front, on: ['Trim'], mat: 'Dark', depth: 0.05, shape: [[0, 0.5], [0.42, 0.5], [0.52, 0.59], [0.47, 0.622], [0, 0.63]] });
    m.inlay({ ...front, on: ['Trim'], mat: 'Dark', depth: 0.1, shape: [[0, 0.13], [0.55, 0.13], [0.57, 0.385], [0, 0.385]] });
    // The bow that hangs into the hole, and its two struts.
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0, 0.29], [0.28, 0.3], [0.44, 0.35], [0.46, 0.385], [0, 0.385]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0.4, 0.13], [0.415, 0.13], [0.415, 0.34], [0.4, 0.34]] });
  } else {
    m.sticker({ ...front, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0, 0.5], [0.42, 0.5], [0.52, 0.59], [0, 0.62]] });
    m.sticker({ ...front, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0, 0.13], [0.55, 0.13], [0.57, 0.385], [0, 0.385]] });
  }
  // The lamps, seen from above: they climb from the corner of the nose far up the wing.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.45 && p[1] > 0.5 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.6, 2.06], [0.76, 1.985], [0.87, 1.88], [0.86, 1.65], [0.79, 1.57], [0.72, 1.72]] });
  for (const [x, z, r] of [[0.735, 1.915, 0.048], [0.8, 1.77, 0.042]]) {
    if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, z, r, 10) });
    m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.008, shape: disc(x, z, r * 0.8, near ? 10 : 6) });
  }

  // Air out of the bonnet: two panels of long slits, and the fan of slits over the front wheel.
  b.louvres([[0.24, 1.56], [0.3, 1.02]], [[0.48, 1.46], [0.54, 0.92]], 6, 0.35);
  if (near) {
    for (let i = 0; i < 6; i++) {
      const z = 1.18 - i * 0.075;
      m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.7, z - 0.02], [0.875, z + 0.03], [0.875, z + 0.004], [0.7, z - 0.046]], zone: (p) => p[1] > 0.74 });
    }
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.2, 0.98], [0.42, 0.93], [0.4, 0.88], [0.2, 0.92]], zone: (p) => p[1] > 0.8 && p[0] < 0.5 });
  }
  // The black step behind the front wheel, which runs on under the door.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.95, 0.22], [0.72, 0.22], [0.6, 0.55], [0.66, 0.735], [0.95, 0.58]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[-0.62, 0.56], [-0.78, 0.62], [-0.78, 0.7], [-0.62, 0.68]], zone: flank });

  // The tail: four round lamps in a dark panel, a plate, and a deep black foot.
  for (const [x, r] of [[0.735, 0.078], [0.535, 0.066]]) {
    b.cut({ ...rear, mat: 'Dark', depth: 0.012, shape: disc(x, 0.74, r + 0.01, near ? 12 : 8) });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: disc(x, 0.74, r, near ? 12 : 6) });
    if (near) m.sticker({ ...rear, on: ['Taillight'], mat: 'Dark', depth: 0.002, shape: disc(x, 0.74, r * 0.42, 10) });
  }
  b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.5], [0.27, 0.5], [0.3, 0.63], [0, 0.63]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.28], [0.8, 0.26], [0.84, 0.3], [0.64, 0.38], [0, 0.38]] });
  if (near) {
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.3], [0.04, 0.3], [0.04, 0.36], [0, 0.36]] });
    for (const y of [0.3, 0.36, 0.42]) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: [[-1.76, y], [-1.95, y + 0.02], [-1.95, y + 0.045], [-1.76, y + 0.025]], zone: flank });
    b.lines([[[0.5, 0.2], [0.42, 0.8]], [[-0.55, 0.2], [-0.58, 0.82]], [[0.5, 0.2], [-0.55, 0.2]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.38, 0.745], [-0.52, 0.745], [-0.52, 0.768], [-0.38, 0.768]], zone: flank });
    m.sticker({ ...side, mat: 'Trim', depth: 0.004, shape: [[0.95, 0.1], [0.95, 0.16], [-0.86, 0.16], [-0.86, 0.1]], zone: flank });
    // The pipe that ends in the sill.
    m.sticker({ ...side, on: ['Trim', 'Paint'], mat: 'Steel', depth: 0.008, shape: disc(-0.1, 0.17, 0.045, 10, 1.3), zone: flank });
    m.sticker({ ...side, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(-0.1, 0.17, 0.034, 10, 1.3), zone: flank });
    for (const y of [0.17, 0.3]) m.plate('Trim', [[0.88, y - 0.02, 1.99], [0.95, y, 1.93], [0.985, y + 0.05, 1.79], [0.93, y + 0.05, 1.8]], [0, 0.012, 0]);
  }
  b.mirror([0.87, 0.96, 0.36], [0.74, 0.84, 0.33]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.35], [0.45, 2.335], [0.72, 2.25], [0.89, 2.1], [0.985, 1.9]],
    wing: { lift: 0.05, support: { x: 0.36, shape: [[-1.95, 0.87], [-2.16, 0.87], [-2.42, 1.08], [-2.24, 1.065]] } },
    plate: [[-2.17, 0.95], [-2.17, 1.06], [-2.55, 1.09], [-2.55, 0.95]],
    blade: 'Trim',
    diffuser: { end: -2.33, high: 0.22, wide: 0.7 },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
