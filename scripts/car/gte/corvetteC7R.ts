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
    edgeY: [[1.8, 0.625], [1.6, 0.705], [1.34, 0.755], [1.0, 0.757], [0.5, 0.735], [0.0, 0.735], [-0.5, 0.765], [-0.9, 0.815], [-1.34, 0.84], [-1.85, 0.825]],
    crestX: [[1.8, 0.76], [1.34, 0.78], [0.9, 0.785], [0.4, 0.79], [-0.5, 0.79], [-1.34, 0.79], [-1.85, 0.76]],
    crestY: [[1.8, 0.685], [1.6, 0.785], [1.34, 0.84], [1.0, 0.825], [0.5, 0.788], [0.0, 0.782], [-0.5, 0.825], [-0.9, 0.892], [-1.34, 0.915], [-1.85, 0.89]],
    innerX: [[1.8, 0.36], [1.34, 0.42], [0.9, 0.56], [0.3, 0.73], [-0.5, 0.735], [-0.9, 0.68], [-1.4, 0.6], [-1.85, 0.54]],
    innerY: [[1.8, 0.632], [1.6, 0.698], [1.34, 0.752], [0.9, 0.8], [0.3, 0.8], [-0.5, 0.815], [-0.9, 0.85], [-1.4, 0.872], [-1.85, 0.884]],
    middle: [[1.8, 0.65], [1.6, 0.715], [1.34, 0.77], [0.9, 0.828], [0.3, 0.845], [-1.0, 0.86], [-1.5, 0.875], [-1.85, 0.886]],
  },
  at: [1.8, 0.94, 0.85, 0.7, 0.5, 0.3, 0.1, -0.15, -0.4, -0.62, -0.84, -1.76, -1.85],
  keep: [1.8, 0.7, 0.3, -0.15, -0.6, -1.85],
  // A sharp beak over the mouth: the face leans back under it.
  nose: [
    [[0, 0.1, 2.27], [0, 0.17, 2.3], [0, 0.375, 2.27], [0, 0.46, 2.3], [0, 0.55, 2.13]],
    [[0.2, 0.1, 2.262], [0.2, 0.17, 2.292], [0.2, 0.375, 2.26], [0.2, 0.462, 2.28], [0.18, 0.55, 2.105]],
    [[0.42, 0.1, 2.222], [0.42, 0.17, 2.25], [0.43, 0.38, 2.215], [0.42, 0.47, 2.215], [0.36, 0.556, 2.05]],
    [[0.63, 0.1, 2.145], [0.64, 0.17, 2.175], [0.65, 0.385, 2.13], [0.62, 0.475, 2.115], [0.55, 0.572, 1.98]],
    [[0.79, 0.1, 2.045], [0.8, 0.18, 2.07], [0.8, 0.39, 2.03], [0.775, 0.49, 2.0], [0.7, 0.602, 1.915]],
    [[0.895, 0.1, 1.93], [0.91, 0.2, 1.945], [0.905, 0.4, 1.925], [0.875, 0.51, 1.9], [0.825, 0.618, 1.86]],
  ],
  // It leans in towards a black bumper, and a lip runs along its top.
  tail: [
    [[0, 0.27, -2.15], [0, 0.45, -2.2], [0, 0.56, -2.165], [0, 0.76, -2.15], [0, 0.905, -2.215]],
    [[0.32, 0.27, -2.145], [0.32, 0.45, -2.193], [0.32, 0.56, -2.158], [0.32, 0.76, -2.143], [0.32, 0.905, -2.205]],
    [[0.6, 0.27, -2.11], [0.62, 0.45, -2.155], [0.62, 0.56, -2.122], [0.6, 0.76, -2.108], [0.58, 0.9, -2.15]],
    [[0.79, 0.22, -2.045], [0.82, 0.44, -2.085], [0.82, 0.56, -2.06], [0.8, 0.75, -2.048], [0.74, 0.888, -2.075]],
    [[0.9, 0.15, -1.96], [0.935, 0.4, -1.98], [0.93, 0.56, -1.965], [0.905, 0.73, -1.96], [0.82, 0.862, -1.98]],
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

export function corvetteC7R(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.795 && p[0] < 0.76;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // The door's window, and a pointed one behind the pillar.
  b.glass({ ...side, shape: [[0.18, 0.845], [-0.05, 1.05], [-0.22, 1.085], [-0.52, 1.075], [-0.58, 0.85]], zone: cabin });
  b.glass({ ...side, shape: [[-0.66, 0.89], [-0.61, 1.055], [-0.84, 1.018], [-1.14, 0.94], [-1.1, 0.915]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.86], [0.44, -0.9], [0.42, -1.2], [0.35, -1.66], [0, -1.7]], zone: (p) => p[1] > 0.885 && p[0] < 0.52 });

  // The mouth: wide and black, narrower at the foot, with a round lamp in each end.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.16], [0.5, 0.165], [0.6, 0.185], [0.7, 0.3], [0.68, 0.36], [0.6, 0.375], [0, 0.365]] });
  if (near) {
    for (const x of [0.2, 0.47]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.075, shape: [[x, 0.165], [x + 0.022, 0.165], [x + 0.03, 0.37], [x + 0.008, 0.37]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.06, shape: [[0, 0.262], [0.47, 0.262], [0.47, 0.274], [0, 0.274]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: disc(0.59, 0.282, 0.066, 12, 1.1) });
  }
  m.sticker({ ...front, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: near ? 0.004 : 0.006, shape: disc(0.59, 0.282, 0.05, near ? 10 : 6, 1.1) });

  // The lamps: a sharp wedge that starts low beside the nose and climbs up and back along the wing.
  const wing = { axis: 1 as const, zone: (p: P) => p[2] > 1.2 && p[1] > 0.45 };
  b.cut({ ...wing, mat: 'Dark', depth: 0.008, shape: [[0.53, 1.955], [0.62, 1.965], [0.78, 1.905], [0.858, 1.8], [0.845, 1.6], [0.81, 1.57], [0.72, 1.67]] });
  if (near) m.sticker({ ...wing, on: ['Dark'], mat: 'Steel', depth: 0.004, shape: disc(0.735, 1.815, 0.062, 10, 0.85) });
  m.sticker({ ...wing, on: near ? ['Steel'] : ['Dark'], mat: 'Headlight', depth: 0.005, shape: disc(0.735, 1.815, 0.05, near ? 10 : 6, 0.85) });
  m.sticker({ ...wing, on: ['Dark'], mat: 'Headlight', depth: near ? 0.007 : 0.006, shape: [[0.826, 1.82], [0.848, 1.79], [0.836, 1.61], [0.822, 1.6]] });

  // The bonnet: one black panel with the outlet of the radiator in it, wider towards the nose, and a crease on each side of it.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.72;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.05, shape: [[0, 1.7], [0.3, 1.66], [0.36, 1.58], [0.3, 1.22], [0, 1.2]], zone: bonnet });
  if (near) {
    for (const z of [1.6, 1.47, 1.34]) m.plate('Trim', [[0, b.height(0, z) - 0.036, z + 0.05], [0.29, b.height(0.29, z) - 0.04, z + 0.03], [0.29, b.height(0.29, z - 0.06) - 0.004, z - 0.06], [0, b.height(0, z - 0.05) - 0.004, z - 0.04]], [0, 0.008, 0]);
    m.sticker({ axis: 1, mat: 'Trim', depth: 0.004, shape: [[0, 1.2], [0.3, 1.22], [0.33, 0.95], [0.26, 0.8], [0, 0.82]], zone: bonnet });
    b.louvres([[0.74, 1.46], [0.74, 1.14]], [[0.86, 1.44], [0.87, 1.12]], 5);
    for (const [p, q] of [[[0, 2.0], [0.34, 1.94]], [[0.34, 1.94], [0.56, 1.5]], [[0.56, 1.5], [0.68, 0.75]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.008), zone: bonnet });
  } else m.sticker({ axis: 1, mat: 'Trim', depth: 0.004, shape: [[0, 1.2], [0.3, 1.22], [0.33, 0.95], [0, 0.85]], zone: bonnet });

  // The gill behind the front wheel leans forward and runs out in a point in the door, with two blades in it.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[0.93, 0.2], [0.76, 0.2], [0.5, 0.56], [0.46, 0.66], [0.78, 0.655], [0.93, 0.6]], zone: flank });
  if (near) for (const y of [0.33, 0.47]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.045, shape: [[0.93, y], [0.93, y + 0.022], [0.55, y + 0.1], [0.56, y + 0.078]], zone: flank });
  // The mouth ahead of the rear wheel, and the slit on top of the haunch.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.76, 0.2], [-0.9, 0.2], [-0.93, 0.42], [-0.84, 0.42]], zone: flank });
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0.7, -0.74], [0.84, -0.8], [0.83, -0.9], [0.68, -1.08]], zone: (p) => p[1] > 0.78 && p[0] > 0.66 });
  // The dark blade along the sill.
  m.sticker({ ...side, mat: 'Trim', depth: near ? 0.004 : 0.005, shape: [[0.76, 0.1], [0.72, 0.19], [-0.76, 0.2], [-0.92, 0.1]], zone: flank });

  // The tail: two bent red lamps in one dark wedge on each side, a black box between them, and a black bumper with a red bar.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.44, 0.665], [0.86, 0.6], [0.885, 0.64], [0.85, 0.75], [0.8, 0.815], [0.47, 0.785]] });
  for (const x of [0.475, 0.645]) m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.016 : 0.006, shape: [[x, 0.685], [x + 0.12, 0.665], [x + 0.155, 0.72], [x + 0.12, 0.79], [x + 0.03, 0.775]] });
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.57], [0.22, 0.57], [0.25, 0.665], [0, 0.665]] });
  // The bumper is black from corner to corner.
  m.sticker({ ...rear, mat: 'Trim', depth: 0.006, shape: [[0, 0.24], [0.8, 0.2], [0.94, 0.26], [0.94, 0.5], [0.8, 0.515], [0, 0.53]] });
  m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.005, shape: [[0.42, 0.462], [0.76, 0.462], [0.76, 0.488], [0.42, 0.488]], zone: (p) => p[1] > 0.3 });
  if (near) {
    for (const x of [0.51, 0.68]) m.sticker({ ...rear, on: ['Taillight'], mat: 'Dark', depth: 0.003, shape: [[x, 0.71], [x + 0.065, 0.7], [x + 0.085, 0.725], [x + 0.065, 0.755], [x + 0.015, 0.75]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: [[0, 0.38], [0.14, 0.38], [0.17, 0.48], [0, 0.48]] });
    // The lip over the tail, in black.
    m.plate('Trim', [[0, 0.908, -2.215], [0.32, 0.908, -2.205], [0.56, 0.905, -2.155], [0.6, 0.915, -2.13], [0.32, 0.93, -2.225], [0, 0.93, -2.235]], [0, 0.006, 0.02]);
    m.sticker({ ...side, mat: 'Steel', depth: 0.005, shape: disc(-0.72, 0.7, 0.045, 10), zone: flank });
    b.lines([[[0.46, 0.66], [0.44, 0.74]], [[-0.6, 0.2], [-0.62, 0.79]], [[0.68, 0.33], [0.3, 0.22]]]);
    // A fin on each corner of the nose.
    m.plate('Trim', [[0.84, 0.19, 2.02], [0.92, 0.21, 1.95], [0.985, 0.29, 1.78], [0.92, 0.29, 1.78]], [0, 0.012, 0]);
  }
  b.mirror([0.9, 0.925, 0.28], [0.74, 0.81, 0.24]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.45, 2.345], [0.72, 2.26], [0.9, 2.11], [0.985, 1.9]],
    wing: { lift: 0.09, support: { x: 0.36, shapes: [[[-1.9, 0.88], [-1.98, 0.88], [-2.24, 1.08], [-2.16, 1.08]]] } },
    plate: [[-2.04, 1.03], [-2.04, 1.1], [-2.42, 1.17], [-2.42, 0.97], [-2.3, 0.97]],
    sill: [[0.96, 0.15], [-0.95, 0.15]],
    diffuser: { high: 0.17, wide: 0.82 },
  });
  return assemble(m.mirrored(), detail, 'dark');
}
