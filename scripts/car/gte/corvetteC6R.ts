import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The Corvette C6.R of 2009 to 2013, the car for the GT2 and GTE classes, after Luke's pictures: a long bonnet with one big outlet
 * in it, lamps under clear covers on high wings, a low wide mouth between two square lamps, a small round cabin far back, wide
 * boxed haunches and two round lamps on each side of a flat tail.
 */
const SPEC: GtSpec = {
  chassis: CHASSIS,
  lines: {
    sill: [[1.8, 0.94], [1.34, 0.965], [0.95, 0.96], [0.7, 0.91], [-0.6, 0.915], [-0.92, 0.97], [-1.85, 0.94]],
    belt: [[1.8, 0.955], [1.34, 0.985], [0.95, 0.97], [0.7, 0.9], [0.0, 0.875], [-0.6, 0.895], [-0.84, 0.955], [-1.34, 0.995], [-1.85, 0.96]],
    beltY: [[1.8, 0.42], [0.9, 0.5], [0.0, 0.52], [-0.8, 0.58], [-1.85, 0.55]],
    edge: [[1.8, 0.9], [1.34, 0.925], [0.95, 0.905], [0.6, 0.85], [0.0, 0.835], [-0.6, 0.86], [-0.9, 0.91], [-1.34, 0.93], [-1.85, 0.9]],
    edgeY: [[1.8, 0.625], [1.6, 0.705], [1.34, 0.755], [1.0, 0.757], [0.5, 0.735], [0.0, 0.735], [-0.5, 0.765], [-0.9, 0.815], [-1.34, 0.84], [-1.85, 0.825]],
    crestX: [[1.8, 0.77], [1.34, 0.785], [0.9, 0.785], [0.4, 0.79], [-0.5, 0.79], [-1.34, 0.8], [-1.85, 0.78]],
    crestY: [[1.8, 0.69], [1.6, 0.782], [1.34, 0.832], [1.0, 0.828], [0.5, 0.79], [0.0, 0.78], [-0.5, 0.81], [-0.9, 0.87], [-1.34, 0.9], [-1.85, 0.895]],
    innerX: [[1.8, 0.45], [1.34, 0.5], [0.9, 0.6], [0.3, 0.73], [-0.5, 0.735], [-0.9, 0.68], [-1.4, 0.6], [-1.85, 0.55]],
    innerY: [[1.8, 0.622], [1.6, 0.68], [1.34, 0.732], [0.9, 0.782], [0.3, 0.8], [-0.5, 0.815], [-0.9, 0.85], [-1.4, 0.876], [-1.85, 0.888]],
    middle: [[1.8, 0.655], [1.6, 0.718], [1.34, 0.775], [0.9, 0.835], [0.3, 0.85], [-1.0, 0.86], [-1.5, 0.88], [-1.85, 0.89]],
  },
  at: [1.8, 0.94, 0.85, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.84, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // A long beak in the middle, that hangs a little over the mouth.
  nose: [
    [[0, 0.1, 2.26], [0, 0.18, 2.3], [0, 0.36, 2.305], [0, 0.46, 2.29], [0, 0.545, 2.13]],
    [[0.22, 0.1, 2.252], [0.22, 0.18, 2.29], [0.22, 0.36, 2.292], [0.22, 0.46, 2.268], [0.2, 0.542, 2.1]],
    [[0.44, 0.1, 2.215], [0.44, 0.18, 2.25], [0.44, 0.36, 2.245], [0.43, 0.46, 2.21], [0.4, 0.545, 2.04]],
    [[0.62, 0.1, 2.145], [0.63, 0.18, 2.175], [0.63, 0.37, 2.165], [0.615, 0.468, 2.125], [0.57, 0.565, 1.975]],
    [[0.78, 0.1, 2.05], [0.79, 0.19, 2.07], [0.79, 0.39, 2.055], [0.77, 0.49, 2.015], [0.71, 0.6, 1.92]],
    [[0.89, 0.1, 1.93], [0.905, 0.21, 1.945], [0.9, 0.4, 1.93], [0.875, 0.51, 1.9], [0.83, 0.62, 1.86]],
  ],
  // Flat and upright, with a sharp edge on top.
  tail: [
    [[0, 0.32, -2.13], [0, 0.42, -2.19], [0, 0.56, -2.19], [0, 0.74, -2.165], [0, 0.9, -2.2]],
    [[0.32, 0.32, -2.125], [0.32, 0.42, -2.183], [0.32, 0.56, -2.183], [0.32, 0.74, -2.158], [0.32, 0.9, -2.19]],
    [[0.6, 0.3, -2.095], [0.61, 0.42, -2.15], [0.61, 0.56, -2.148], [0.6, 0.74, -2.125], [0.58, 0.9, -2.15]],
    [[0.79, 0.22, -2.045], [0.815, 0.42, -2.085], [0.815, 0.56, -2.08], [0.8, 0.74, -2.065], [0.75, 0.892, -2.08]],
    [[0.9, 0.15, -1.96], [0.935, 0.4, -1.98], [0.935, 0.56, -1.975], [0.905, 0.73, -1.97], [0.83, 0.865, -1.985]],
  ],
  foot: [[0, 0.75], [0.26, 0.725], [0.49, 0.63], [0.65, 0.47], [0.735, 0.25]],
  roof: [
    [-0.02, [0.69, 0.955], [0.545, 1.105], 1.145],
    [-0.2, [0.695, 0.965], [0.552, 1.125], 1.165],
    [-0.45, [0.69, 0.97], [0.545, 1.125], 1.168],
    [-0.75, [0.65, 0.965], [0.51, 1.09], 1.142],
    [-1.08, [0.58, 0.95], [0.455, 1.03], 1.085],
    [-1.45, [0.51, 0.92], [0.405, 0.955], 0.995],
    [-1.8, [0.46, 0.89], [0.37, 0.895], 0.91],
  ],
  hidden: [0.2, -1.2],
};

export function corvetteC6R(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.795 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // The door's window, and the round corner of the big rear window behind the pillar.
  b.glass({ ...side, shape: [[0.18, 0.845], [-0.05, 1.05], [-0.22, 1.085], [-0.5, 1.082], [-0.58, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.68, 0.895], [-0.62, 1.055], [-0.85, 1.02], [-1.08, 0.96], [-1.02, 0.905]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.86], [0.44, -0.9], [0.42, -1.2], [0.35, -1.68], [0, -1.72]], zone: (p) => p[1] > 0.885 && p[0] < 0.52 });

  // The mouth: low and wide, with upright bars, between two square lamps.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.17], [0.4, 0.17], [0.5, 0.2], [0.515, 0.325], [0.48, 0.345], [0, 0.345]] });
  if (near) for (const x of [0.12, 0.24, 0.36]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.06, shape: [[x, 0.175], [x + 0.016, 0.175], [x + 0.016, 0.345], [x, 0.345]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.02, shape: [[0.57, 0.225], [0.72, 0.23], [0.755, 0.27], [0.745, 0.325], [0.7, 0.35], [0.57, 0.345]] });
  m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.012 : 0.006, shape: disc(0.655, 0.288, 0.045, near ? 10 : 6, 1.15) });
  // The lamps: a clear cover drawn out along the wing, with two round lights side by side.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.45 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.5, 2.02], [0.66, 1.975], [0.8, 1.88], [0.855, 1.77], [0.84, 1.62], [0.78, 1.6], [0.6, 1.76], [0.5, 1.94]] });
  for (const [x, z, r] of [[0.67, 1.865, 0.058], [0.775, 1.75, 0.058]]) {
    if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(x, z, r * 1.22, 10, 0.85) });
    m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(x, z, r, near ? 10 : 6, 0.85) });
  }

  // The bonnet: a bulge that starts in a point and holds one big outlet, and slits over the wheels.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.045, shape: [[0, 1.68], [0.2, 1.62], [0.31, 1.5], [0.33, 1.36], [0.24, 1.3], [0, 1.34]], zone: bonnet });
  if (near) {
    for (const z of [1.57, 1.46]) m.plate('Trim', [[0, b.height(0, z) - 0.03, z + 0.03], [0.26, b.height(0.26, z) - 0.035, z], [0.28, b.height(0.28, z - 0.05) - 0.004, z - 0.05], [0, b.height(0, z - 0.05) - 0.004, z - 0.02]], [0, 0.008, 0]);
    b.louvres([[0.72, 1.46], [0.72, 1.14]], [[0.86, 1.44], [0.87, 1.12]], 6);
    for (const [p, q] of [[[0, 2.03], [0.36, 1.97]], [[0.36, 1.97], [0.55, 1.6]], [[0.55, 1.6], [0.66, 0.75]], [[0.18, 1.9], [0.42, 1.3]], [[0.42, 1.3], [0.5, 0.72]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: (p) => p[1] > 0.5 && p[0] < 0.75 });
  }

  // The gill behind the front wheel, where the wing stands out from the door, and the mouth ahead of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[0.93, 0.17], [0.8, 0.2], [0.7, 0.42], [0.66, 0.62], [0.78, 0.65], [0.93, 0.6]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.72, 0.52], [-0.86, 0.5], [-0.89, 0.72], [-0.78, 0.74]], zone: flank });

  // The tail: two round lamps on each side, a black plate between them, and black below the bumper.
  for (const x of [0.79, 0.6]) {
    b.cut({ ...rear, mat: 'Dark', depth: 0.01, shape: disc(x, 0.735, 0.081, near ? 12 : 8) });
    m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.012 : 0.006, shape: disc(x, 0.735, 0.07, near ? 12 : 6) });
  }
  b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.47], [0.27, 0.47], [0.3, 0.61], [0, 0.61]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0, 0.3], [0.7, 0.28], [0.66, 0.4], [0, 0.41]] });
  if (near) {
    for (const x of [0.79, 0.6]) m.sticker({ ...rear, on: ['Taillight'], mat: 'Accent', depth: 0.002, shape: disc(x, 0.735, 0.03, 8) });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.005, shape: [[0, 0.5], [0.05, 0.5], [0.05, 0.525], [0, 0.525]] });
    m.sticker({ ...rear, mat: 'Dark', depth: 0.003, shape: stroke([0, 0.645], [0.48, 0.645], 0.008) });
    for (const x of [0.62]) m.sticker({ ...side, mat: 'Steel', depth: 0.004, shape: [[-0.2, 0.12], [-0.42, 0.12], [-0.42, 0.17], [-0.2, 0.17]], zone: (p) => p[0] > x });
    b.lines([[[0.5, 0.2], [0.44, 0.75]], [[-0.6, 0.2], [-0.62, 0.78]], [[0.5, 0.2], [-0.6, 0.2]]]);
    // A fin on each corner of the nose.
    m.plate('Trim', [[0.84, 0.19, 2.02], [0.92, 0.21, 1.95], [0.985, 0.29, 1.78], [0.92, 0.29, 1.78]], [0, 0.012, 0]);
  }
  b.mirror([0.89, 0.93, 0.28], [0.74, 0.81, 0.24]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.42, 2.335], [0.68, 2.245], [0.87, 2.09], [0.975, 1.88]],
    wing: { lift: 0.09, support: { x: 0.4, shapes: [[[-1.88, 0.88], [-2.0, 0.88], [-2.27, 1.08], [-2.15, 1.08]]] } },
    plate: [[-2.04, 0.94], [-2.04, 1.1], [-2.42, 1.15], [-2.42, 0.97]],
    diffuser: { high: 0.2, wide: 0.78 },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
