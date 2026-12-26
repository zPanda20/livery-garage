import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { assemble, underside } from './chassis';
import { Shell, type GtSpec } from './shell';

/**
 * The Lamborghini Murciélago LP 670 R-SV of 2009 to 2011: one flat wedge from the nose to the roof, two big meshed openings with
 * a peak of paint between them, a cabin far forward, shoulders that rise behind the doors, and slats over the engine.
 */
const SPEC: GtSpec = {
  lines: {
    sill: [[1.85, 0.94], [1.0, 0.95], [0.5, 0.92], [-0.3, 0.92], [-0.9, 0.965], [-1.85, 0.94]],
    belt: [[1.85, 0.96], [1.36, 0.985], [0.95, 0.96], [0.5, 0.93], [0.0, 0.93], [-0.5, 0.95], [-0.9, 0.985], [-1.29, 0.995], [-1.85, 0.965]],
    beltY: [[1.85, 0.42], [0.9, 0.5], [0.0, 0.54], [-0.8, 0.6], [-1.85, 0.6]],
    edge: [[1.85, 0.915], [1.36, 0.935], [0.95, 0.9], [0.5, 0.86], [0.0, 0.85], [-0.5, 0.88], [-0.9, 0.925], [-1.29, 0.94], [-1.85, 0.905]],
    edgeY: [[1.85, 0.55], [1.6, 0.655], [1.36, 0.72], [1.0, 0.725], [0.5, 0.72], [0.0, 0.735], [-0.5, 0.775], [-0.9, 0.825], [-1.25, 0.845], [-1.6, 0.84], [-1.85, 0.825]],
    crestX: [[1.85, 0.83], [1.36, 0.85], [0.9, 0.82], [0.3, 0.78], [-0.5, 0.8], [-1.29, 0.84], [-1.85, 0.81]],
    crestY: [[1.85, 0.585], [1.6, 0.692], [1.36, 0.757], [1.0, 0.765], [0.5, 0.75], [0.0, 0.765], [-0.5, 0.81], [-0.9, 0.87], [-1.25, 0.893], [-1.6, 0.885], [-1.85, 0.868]],
    innerX: [[1.85, 0.52], [1.36, 0.58], [0.9, 0.69], [0.5, 0.735], [-0.2, 0.74], [-0.7, 0.71], [-1.2, 0.62], [-1.85, 0.56]],
    innerY: [[1.85, 0.553], [1.6, 0.63], [1.36, 0.7], [0.9, 0.785], [0.5, 0.765], [-0.2, 0.78], [-0.7, 0.825], [-1.2, 0.85], [-1.85, 0.855]],
    middle: [[1.85, 0.56], [1.6, 0.638], [1.36, 0.712], [1.1, 0.793], [0.9, 0.85], [-0.7, 0.86], [-1.2, 0.86], [-1.85, 0.862]],
  },
  at: [1.85, 0.94, 0.86, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.6, -0.8, -1.75, -1.85],
  keep: [1.85, 0.7, 0.3, -0.15, -0.6, -1.85],
  // Low and sharp: the edge of the bonnet hangs over the openings.
  nose: [
    [[0, 0.1, 2.18], [0, 0.17, 2.2], [0, 0.29, 2.27], [0, 0.375, 2.35], [0, 0.42, 2.25]],
    [[0.24, 0.1, 2.165], [0.24, 0.17, 2.185], [0.24, 0.295, 2.235], [0.23, 0.388, 2.298], [0.22, 0.428, 2.2]],
    [[0.48, 0.1, 2.135], [0.48, 0.17, 2.155], [0.48, 0.3, 2.192], [0.465, 0.402, 2.232], [0.45, 0.44, 2.13]],
    [[0.7, 0.1, 2.095], [0.7, 0.18, 2.112], [0.7, 0.305, 2.137], [0.675, 0.416, 2.16], [0.65, 0.458, 2.06]],
    [[0.86, 0.1, 2.04], [0.86, 0.19, 2.055], [0.86, 0.315, 2.07], [0.825, 0.426, 2.07], [0.79, 0.487, 1.985]],
    [[0.93, 0.1, 1.96], [0.93, 0.2, 1.97], [0.93, 0.35, 1.972], [0.896, 0.455, 1.95], [0.862, 0.518, 1.92]],
  ],
  tail: [
    [[0, 0.28, -2.16], [0, 0.42, -2.2], [0, 0.58, -2.23], [0, 0.74, -2.26], [0, 0.86, -2.24]],
    [[0.32, 0.28, -2.155], [0.32, 0.42, -2.195], [0.32, 0.58, -2.223], [0.32, 0.74, -2.252], [0.31, 0.859, -2.232]],
    [[0.62, 0.26, -2.13], [0.63, 0.42, -2.17], [0.63, 0.58, -2.195], [0.62, 0.74, -2.215], [0.59, 0.858, -2.195]],
    [[0.83, 0.16, -2.08], [0.84, 0.42, -2.105], [0.845, 0.58, -2.125], [0.83, 0.74, -2.135], [0.77, 0.86, -2.12]],
    [[0.91, 0.1, -1.98], [0.93, 0.42, -1.995], [0.935, 0.58, -2.005], [0.905, 0.74, -2.005], [0.83, 0.85, -2.0]],
  ],
  foot: [[0, 1.2], [0.27, 1.17], [0.51, 1.05], [0.67, 0.86], [0.735, 0.6]],
  roof: [
    [0.24, [0.68, 0.945], [0.51, 1.075], 1.105],
    [0.04, [0.685, 0.955], [0.52, 1.1], 1.13],
    [-0.22, [0.68, 0.955], [0.515, 1.1], 1.135],
    [-0.55, [0.655, 0.94], [0.495, 1.065], 1.1],
    [-0.95, [0.6, 0.91], [0.46, 0.995], 1.022],
    [-1.4, [0.54, 0.875], [0.42, 0.92], 0.938],
    [-1.8, [0.5, 0.856], [0.38, 0.868], 0.878],
  ],
  hidden: [0.6, -1.2],
  crisp: true,
};

export function lamborghini(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.775 && p[0] < 0.75;
  const flank = (p: P) => p[0] > 0.8;

  b.windscreen();
  // The door's window, a small one behind it, and the black hole of the engine's intake further back.
  b.glass({ ...side, shape: [[0.56, 0.8], [0.22, 1.035], [0.05, 1.06], [-0.18, 1.06], [-0.32, 0.82], [0.1, 0.8]], zone: cabin });
  b.glass({ ...side, shape: [[-0.38, 0.835], [-0.25, 1.05], [-0.38, 1.04], [-0.55, 0.86]], zone: cabin });
  b.cut({ ...side, mat: 'Dark', depth: 0.03, shape: [[-0.63, 0.875], [-0.5, 1.02], [-0.75, 0.98], [-1.06, 0.895]], zone: cabin });

  // Two meshed openings that lean towards the middle, and a low slot between them.
  b.cut({ ...front, mat: 'Dark', depth: 0.07, shape: [[0.27, 0.14], [0.77, 0.14], [0.87, 0.26], [0.8, 0.392], [0.36, 0.37]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.15], [0.22, 0.15], [0.3, 0.345], [0, 0.325]] });
  if (near) for (const y of [0.18, 0.215, 0.25, 0.285, 0.32, 0.355]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.02, shape: [[0.27, y], [0.83, y], [0.83, y + 0.012], [0.27, y + 0.012]] });

  // Lamps like a kite, seen from above, along the front edge.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.45 && p[1] > 0.42 };
  m.sticker({ ...wing, mat: 'Dark', depth: 0.004, shape: [[0.46, 2.1], [0.79, 1.94], [0.87, 1.62], [0.64, 1.74]] });
  // Clear glass: a bright kite within the dark one, and in it two black tubes with their lights.
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: [[0.56, 2.015], [0.775, 1.915], [0.84, 1.68], [0.655, 1.77]] });
  for (const [x, z] of [[0.675, 1.885], [0.77, 1.8]]) {
    if (near) m.sticker({ ...wing, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(x, z, 0.05, 8) });
    m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, z, 0.034, near ? 8 : 6) });
  }
  // The bonnet's own edges run in from the windscreen past the lamps, to the point of the nose.
  if (near) for (const [p, q] of [[[0.645, 1.74], [0.68, 0.98]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.009), zone: (p) => p[1] > 0.45 && p[0] < 0.75 });
  // The bonnet's two outlets, and slits over the wheels.
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.2, 1.62], [0.46, 1.52], [0.5, 1.42], [0.22, 1.5]], zone: (p) => p[1] > 0.6 && p[0] < 0.6 });
  b.louvres([[0.7, 1.46], [0.71, 1.14]], [[0.88, 1.44], [0.88, 1.12]], 4);

  // Slats over the engine, between the two spines.
  const deck = (p: P) => p[1] > 0.85 && p[0] < 0.5;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0, -0.6], [0.36, -0.64], [0.3, -1.5], [0, -1.54]], zone: deck });
  if (near) {
    const roofAt = (z: number) => [[-0.55, 1.1], [-0.95, 1.022], [-1.4, 0.938], [-1.8, 0.878]].reduce((y, [a, h], i, all) => (i && z <= all[i - 1][0] && z >= a ? h + ((all[i - 1][1] - h) * (z - a)) / (all[i - 1][0] - a) : y), 0.9);
    for (const z of [-0.72, -0.9, -1.08, -1.26, -1.44]) {
      const [y0, y1] = [roofAt(z) + 0.004, roofAt(z - 0.11) - 0.012];
      m.plate('Paint', [[0, y0, z], [0.35, y0 - 0.032, z], [0.33, y1 - 0.028, z - 0.11], [0, y1, z - 0.11]], [0, 0.01, 0]);
    }
    // The flat scoop on the roof.
    m.hexa('Paint', [[0, 1.115, 0.12], [0.16, 1.112, 0.12], [0.15, 1.145, 0.08], [0, 1.15, 0.08], [0, 1.11, -0.42], [0.12, 1.108, -0.42], [0.11, 1.124, -0.42], [0, 1.128, -0.42]]);
    m.face('Dark', [[0, 1.122, 0.123], [0.145, 1.119, 0.123], [0.138, 1.14, 0.09], [0, 1.145, 0.09]], { dir: [0, 0.3, 1] });
  }

  // The wedge-shaped scoop in the sill ahead of the rear wheel, and the gap behind the front one.
  b.cut({ ...side, mat: 'Dark', depth: 0.07, shape: [[-0.42, 0.2], [-0.72, 0.17], [-0.84, 0.24], [-0.87, 0.42], [-0.7, 0.42], [-0.52, 0.34]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[0.95, 0.2], [0.86, 0.2], [0.8, 0.42], [0.84, 0.56], [0.95, 0.58]], zone: flank });

  // The tail: kite-shaped lamps with two rings each, black mesh between, and the big pair of pipes.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.63], [0.42, 0.65], [0.5, 0.735], [0.46, 0.785], [0, 0.785]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.012, shape: [[0.47, 0.645], [0.88, 0.63], [0.91, 0.72], [0.85, 0.8], [0.6, 0.8]] });
  for (const x of [0.795, 0.65]) {
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.008 : 0.006, shape: disc(x, 0.715, 0.055, near ? 12 : 6) });
    if (near) m.sticker({ ...rear, on: ['Taillight'], mat: 'Steel', depth: 0.002, shape: disc(x, 0.715, 0.026, 10) });
  }
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.45, 0.43], [0.86, 0.43], [0.9, 0.58], [0.4, 0.58]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.28], [0.8, 0.27], [0.85, 0.36], [0, 0.375]] });
  if (near) {
    m.sticker({ ...rear, on: ['Paint'], mat: 'Trim', depth: 0.004, shape: [[0, 0.46], [0.24, 0.46], [0.27, 0.59], [0, 0.59]] });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: 0.006, shape: [[0, 0.68], [0.045, 0.68], [0.045, 0.74], [0, 0.74]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Steel', depth: 0.06, shape: disc(0.09, 0.325, 0.055, 10) });
    m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(0.09, 0.325, 0.044, 10) });
    b.lines([[[0.66, 0.2], [0.62, 0.71]], [[-0.34, 0.2], [-0.42, 0.73]], [[0.66, 0.2], [-0.34, 0.2]]]);
    m.plate('Trim', [[0.89, 0.16, 2.0], [0.96, 0.18, 1.94], [0.985, 0.24, 1.78], [0.94, 0.24, 1.8]], [0, 0.012, 0]);
  }
  b.mirror([0.88, 0.9, 0.6], [0.735, 0.77, 0.56]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.35], [0.5, 2.285], [0.74, 2.21], [0.9, 2.08], [0.985, 1.9]],
    wing: { lift: 0.03, support: { x: 0.4, shape: [[-1.94, 0.84], [-2.16, 0.84], [-2.42, 1.06], [-2.23, 1.045]] } },
    plate: [[-2.17, 0.95], [-2.17, 1.06], [-2.55, 1.11], [-2.55, 0.95]],
    blade: 'Trim',
    diffuser: { end: -2.35, high: 0.24, wide: 0.76 },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
