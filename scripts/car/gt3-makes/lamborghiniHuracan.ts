import type { Detail, Node, P, Pt } from '../mesh';
import { joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { disc } from '../lmp900/parts';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, underside } from './chassis';

/**
 * The first Lamborghini Huracán GT3, of the late 2010s, after Luke's pictures: one line from the nose over the roof to the tail,
 * lamps with a bright Y, one wide black mouth in a frame that comes to a point at each side, a black slash of an intake that runs
 * into a black sill, two rows of slots in a closed engine cover, and a wing that hangs from two swan's necks.
 */
const SPEC: GtSpec = {
  chassis: { ...CHASSIS, under: [[2, 0.11], [-1.74, 0.11], [-1.78, 0.14]] },
  lines: {
    sill: [[1.76, 0.95], [1.36, 0.985], [0.97, 0.965], [0.8, 0.9], [0.3, 0.885], [-0.4, 0.9], [-0.95, 0.975], [-1.36, 0.985], [-1.78, 0.915]],
    belt: [[1.76, 0.955], [1.36, 0.993], [0.97, 0.965], [0.75, 0.905], [0.2, 0.885], [-0.45, 0.905], [-0.93, 0.975], [-1.36, 0.995], [-1.78, 0.955]],
    beltY: [[1.76, 0.4], [0.9, 0.5], [0.0, 0.57], [-0.8, 0.6], [-1.78, 0.6]],
    edge: [[1.76, 0.875], [1.36, 0.925], [0.97, 0.895], [0.5, 0.845], [0.0, 0.83], [-0.5, 0.85], [-0.93, 0.9], [-1.36, 0.92], [-1.78, 0.87]],
    edgeY: [[1.76, 0.58], [1.6, 0.655], [1.36, 0.73], [1.0, 0.735], [0.5, 0.715], [0.0, 0.73], [-0.5, 0.77], [-0.93, 0.815], [-1.36, 0.83], [-1.78, 0.815]],
    crestX: [[1.76, 0.75], [1.36, 0.79], [0.9, 0.79], [0.3, 0.77], [-0.5, 0.78], [-1.36, 0.78], [-1.78, 0.74]],
    crestY: [[1.76, 0.612], [1.6, 0.69], [1.36, 0.77], [1.0, 0.785], [0.5, 0.765], [0.0, 0.775], [-0.5, 0.82], [-0.93, 0.87], [-1.36, 0.88], [-1.78, 0.862]],
    innerX: [[1.76, 0.5], [1.36, 0.58], [0.95, 0.7], [0.5, 0.735], [-0.3, 0.725], [-0.8, 0.68], [-1.3, 0.6], [-1.78, 0.52]],
    innerY: [[1.76, 0.598], [1.6, 0.645], [1.36, 0.712], [0.95, 0.785], [0.5, 0.775], [-0.3, 0.8], [-0.8, 0.86], [-1.3, 0.893], [-1.78, 0.878]],
    middle: [[1.76, 0.61], [1.6, 0.655], [1.36, 0.722], [1.15, 0.785], [0.9, 0.83], [-0.8, 0.88], [-1.3, 0.905], [-1.78, 0.888]],
  },
  at: [1.76, 0.95, 0.8, 0.55, 0.3, 0.0, -0.3, -0.5, -0.62, -0.8, -0.95, -1.78],
  keep: [1.76, 0.7, 0.3, -0.15, -0.65, -1.78],
  // A blunt blade over the mouth, drawn back hard at the corners.
  nose: [
    [[0, 0.11, 2.2], [0, 0.2, 2.225], [0, 0.345, 2.265], [0, 0.375, 2.28], [0, 0.455, 2.12]],
    [[0.24, 0.11, 2.195], [0.24, 0.2, 2.22], [0.24, 0.345, 2.255], [0.24, 0.377, 2.268], [0.23, 0.457, 2.105]],
    [[0.5, 0.11, 2.165], [0.5, 0.2, 2.19], [0.5, 0.345, 2.195], [0.495, 0.385, 2.19], [0.46, 0.475, 2.045]],
    [[0.69, 0.11, 2.085], [0.69, 0.2, 2.095], [0.69, 0.335, 2.07], [0.68, 0.402, 2.05], [0.645, 0.49, 1.96]],
    [[0.83, 0.11, 1.98], [0.835, 0.2, 1.985], [0.83, 0.34, 1.955], [0.81, 0.425, 1.93], [0.75, 0.515, 1.885]],
    [[0.915, 0.11, 1.87], [0.92, 0.2, 1.875], [0.915, 0.36, 1.86], [0.885, 0.46, 1.845], [0.81, 0.55, 1.825]],
  ],
  // The lip of the deck hangs out furthest; everything below it leans in.
  tail: [
    [[0, 0.26, -2.13], [0, 0.4, -2.16], [0, 0.64, -2.115], [0, 0.79, -2.12], [0, 0.885, -2.215]],
    [[0.39, 0.26, -2.12], [0.4, 0.4, -2.15], [0.4, 0.64, -2.105], [0.4, 0.79, -2.11], [0.39, 0.883, -2.2]],
    [[0.61, 0.24, -2.075], [0.64, 0.4, -2.1], [0.645, 0.64, -2.06], [0.635, 0.785, -2.06], [0.6, 0.876, -2.13]],
    [[0.765, 0.2, -1.985], [0.81, 0.4, -2.01], [0.815, 0.63, -1.985], [0.795, 0.77, -1.985], [0.735, 0.864, -2.03]],
    [[0.86, 0.16, -1.88], [0.905, 0.4, -1.91], [0.91, 0.61, -1.9], [0.875, 0.745, -1.895], [0.79, 0.845, -1.915]],
  ],
  foot: [[0, 1.32], [0.27, 1.3], [0.52, 1.215], [0.68, 1.06], [0.742, 0.82]],
  roof: [
    [0.5, [0.7, 0.925], [0.565, 1.025], 1.066],
    [0.25, [0.7, 0.95], [0.565, 1.085], 1.126],
    [-0.05, [0.69, 0.955], [0.55, 1.105], 1.146],
    [-0.4, [0.665, 0.95], [0.525, 1.09], 1.128],
    [-0.8, [0.625, 0.93], [0.495, 1.035], 1.07],
    [-1.3, [0.565, 0.905], [0.455, 0.955], 0.98],
    [-1.78, [0.5, 0.881], [0.43, 0.888], 0.9],
  ],
  hidden: [0.7, -1.2],
  crisp: true,
};

/** A swan's neck: out of the engine cover, over the blade, and down on it from above. [z, y] */
const NECK: Pt[][] = [
  [[-1.55, 0.89], [-1.68, 0.885], [-1.815, 1.165], [-1.745, 1.19]],
  [[-1.745, 1.19], [-1.815, 1.165], [-1.89, 1.195], [-1.86, 1.236], [-1.79, 1.228]],
  [[-1.86, 1.236], [-1.89, 1.195], [-2.02, 1.075], [-2.15, 1.085], [-2.06, 1.195], [-1.97, 1.236]],
];

export function lamborghiniHuracan(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.77 && p[0] < 0.75;
  const flank = (p: P) => p[0] > 0.78;

  b.windscreen();
  // One long window under the bow of the roof, that runs out in a point behind the door.
  b.glass({ ...side, shape: near ? [[0.98, 0.8], [0.62, 0.975], [0.36, 1.05], [0.1, 1.075], [-0.18, 1.072], [-0.27, 0.845]] : [[0.98, 0.8], [0.36, 1.05], [-0.18, 1.072], [-0.27, 0.845]], zone: cabin });
  b.glass({ ...side, shape: [[-0.32, 0.852], [-0.24, 1.066], [-0.5, 1.035], [-0.78, 0.965], [-1.0, 0.895], [-0.72, 0.895]], zone: cabin });

  // The mouth: a black opening as wide as the nose, in a dark frame that comes to a point at each side.
  joined(b, { ...front, on: ['Paint'], mat: 'Paint2', wall: 'Paint2', depth: near ? 0.012 : 0.004 }, [
    [[0, 0.112], [0.45, 0.112], [0.45, 0.346], [0, 0.346]],
    [[0.45, 0.112], [0.62, 0.112], [0.688, 0.215], [0.535, 0.346], [0.45, 0.346]],
  ], 0, [0.45]);
  b.cut({ ...front, on: ['Paint2'], mat: 'Dark', depth: 0.07, shape: [[0, 0.13], [0.36, 0.13], [0.4, 0.33], [0, 0.33]] });
  // An upright blade at each end of it, and a slot in the frame.
  if (near) {
    b.cut({ ...front, on: ['Paint2'], mat: 'Dark', depth: 0.03, shape: [[0.375, 0.135], [0.455, 0.135], [0.49, 0.32], [0.415, 0.325]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0, 0.21], [0.377, 0.21], [0.379, 0.222], [0, 0.222]] });
  }

  // Lamps that climb outwards to a point, with a bright Y in dark glass.
  const lamp = { axis: 2 as const, zone: (p: P) => p[2] > 1.62 && p[1] > 0.36 };
  m.sticker({ ...lamp, mat: 'Dark', depth: 0.004, shape: [[0.447, 0.437], [0.53, 0.402], [0.722, 0.455], [0.79, 0.577], [0.61, 0.517]] });
  if (near) {
    m.sticker({ ...lamp, on: ['Dark'], mat: 'Rim', depth: 0.003, shape: [[0.475, 0.436], [0.533, 0.413], [0.712, 0.463], [0.765, 0.56], [0.615, 0.506]] });
    for (const [p, q, w] of [[[0.548, 0.42], [0.6, 0.468], 0.022], [[0.598, 0.462], [0.606, 0.506], 0.022], [[0.6, 0.468], [0.735, 0.528], 0.018]] as [Pt, Pt, number][]) m.sticker({ ...lamp, on: ['Rim'], mat: 'Headlight', depth: 0.003, shape: stroke(p, q, w) });
    m.sticker({ ...lamp, on: ['Rim'], mat: 'Steel', depth: 0.002, shape: disc(0.658, 0.473, 0.018, 8) });
  } else m.sticker({ ...lamp, on: ['Dark'], mat: 'Headlight', depth: 0.004, shape: [[0.56, 0.425], [0.7, 0.465], [0.735, 0.54], [0.61, 0.5]] });

  // The bonnet: the radiator's wide outlet, a black triangle beside each lamp, and slots over the wheels.
  const bonnet = (p: P) => p[2] > 0.9 && p[1] > 0.4 && p[0] < 0.8;
  b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.035, shape: [[0, 1.78], [0.35, 1.76], [0.42, 1.5], [0, 1.5]], zone: bonnet });
  if (near) {
    // What lies over the outlet is a dark panel, up to the windscreen.
    m.plate('Paint2', [[0, 0.655, 1.66], [0.37, 0.65, 1.645], [0.42, 0.68, 1.5], [0, 0.69, 1.5]], [0, 0.008, 0]);
    m.sticker({ axis: 1, mat: 'Paint2', depth: 0.003, shape: [[0, 1.5], [0.42, 1.5], [0.46, 1.36], [0, 1.36]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.452, 1.975], [0.6, 1.8], [0.47, 1.83]], zone: bonnet });
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke([0.6, 1.8], [0.69, 1.12], 0.008), zone: bonnet });
    for (const z of [1.5, 1.42, 1.34, 1.26, 1.18]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[0.7, z], [0.86, z - 0.02], [0.86, z - 0.055], [0.7, z - 0.035]], zone: (p) => p[1] > 0.66 });
  }

  // The engine cover is closed, with a row of slanted slots along each side.
  const deck = (p: P) => p[1] > 0.88 && p[0] < 0.56;
  if (near) for (const z of [-0.42, -0.62, -0.82, -1.02, -1.22, -1.42]) {
    const x = 0.37 - (-0.42 - z) * 0.05;
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.004, shape: [[x - 0.1, z - 0.08], [x + 0.02, z], [x + 0.08, z - 0.015], [x + 0.06, z - 0.05], [x - 0.05, z - 0.12]], zone: deck });
  }

  // The flank: a black slash behind the door that runs down and forward into the sill, and a black skirt ahead of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.07, shape: [[-0.76, 0.59], [-0.55, 0.585], [-0.34, 0.33], [-0.4, 0.2], [-0.52, 0.2]], zone: flank });
  m.sticker({ ...side, mat: 'Trim', depth: 0.004, shape: [[-0.33, 0.322], [0.86, 0.2], [0.86, 0.112], [-0.36, 0.112]], zone: flank });
  m.sticker({ ...side, mat: 'Trim', depth: 0.004, shape: [[-0.715, 0.45], [-0.52, 0.2], [-0.52, 0.112], [-1.0, 0.112], [-1.0, 0.3]], zone: flank });
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.965, 0.2], [0.87, 0.2], [0.85, 0.56], [0.95, 0.62]], zone: flank });
  if (near) {
    b.lines([[[0.83, 0.2], [0.8, 0.7]], [[-0.36, 0.33], [-0.55, 0.62]], [[-0.55, 0.62], [-0.36, 0.76]]]);
    for (const y of [0.3, 0.4, 0.5]) m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0.96, y], [0.86, y + 0.015], [0.86, y + 0.035], [0.96, y + 0.02]], zone: flank });
    m.sticker({ ...side, mat: 'Trim', depth: 0.005, shape: [[-0.34, 0.672], [-0.48, 0.68], [-0.48, 0.702], [-0.34, 0.694]], zone: flank });
    // The fuel filler under the window's point.
    m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape: disc(-0.62, 0.836, 0.034, 8), zone: (p) => p[0] > 0.6 });
  }

  // The back. Under the lip a slim black band with the lamps; below a bar of paint one big black opening with the pipes in it.
  const back = { ...rear, zone: (p: P) => p[2] < -1.86 };
  joined(b, { ...back, mat: 'Dark', depth: near ? 0.02 : 0.004 }, [
    [[0, 0.76], [0.42, 0.76], [0.42, 0.838], [0, 0.838]],
    [[0.42, 0.76], [0.6, 0.72], [0.885, 0.682], [0.85, 0.745], [0.7, 0.828], [0.42, 0.838]],
  ], 0, [0.42]);
  // The lamps: a slim Y that lies on its side.
  const lit = { ...back, on: ['Dark' as const], mat: 'Taillight' as const, depth: near ? 0.012 : 0.004 };
  m.sticker({ ...lit, shape: [[0.45, 0.796], [0.64, 0.787], [0.64, 0.808], [0.45, 0.815]] });
  m.sticker({ ...lit, shape: [[0.64, 0.787], [0.855, 0.707], [0.838, 0.74], [0.66, 0.808], [0.64, 0.808]] });
  if (near) m.sticker({ ...lit, shape: [[0.52, 0.758], [0.6, 0.752], [0.66, 0.78], [0.62, 0.788]] });
  joined(b, { ...back, mat: 'Dark', depth: near ? 0.06 : 0.004 }, [
    [[0, 0.44], [0.5, 0.44], [0.5, 0.7], [0, 0.7]],
    [[0.5, 0.44], [0.6, 0.48], [0.79, 0.655], [0.72, 0.672], [0.5, 0.7]],
  ], 0, [0.5]);
  if (near) {
    for (const [x, y, r] of [[0.2, 0.585, 0.052], [0.33, 0.585, 0.052]]) {
      m.sticker({ ...back, on: ['Dark'], mat: 'Steel', depth: 0.05, shape: disc(x, y, r, 8) });
      m.sticker({ ...back, on: ['Steel'], mat: 'Dark', depth: 0.002, shape: disc(x, y, r - 0.012, 8) });
    }
    m.sticker({ ...back, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0, 0.49], [0.55, 0.49], [0.57, 0.51], [0, 0.51]] });
    m.sticker({ ...back, on: ['Dark'], mat: 'Taillight', depth: 0.03, shape: [[0, 0.6], [0.05, 0.6], [0.05, 0.64], [0, 0.64]] });
  }
  // Below the bumper it is black, from wheel to wheel.
  m.sticker({ ...back, mat: 'Trim', depth: 0.004, shape: [[0, 0.262], [0.62, 0.25], [0.7, 0.3], [0.62, 0.375], [0, 0.375]] });

  b.mirror([0.9, 0.875, 0.72], [0.74, 0.77, 0.68]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.5, 2.32], [0.75, 2.21], [0.92, 2.03], [0.995, 1.78]],
    sill: [[0.93, 0.15], [-0.93, 0.15]],
    dives: [[[0.8, 0.2, 2.03], [0.88, 0.205, 1.96], [0.998, 0.33, 1.76], [0.92, 0.335, 1.77]]],
    diffuser: { edge: [[0, 0.27, -2.32], [0.4, 0.27, -2.31], [0.66, 0.26, -2.26], [0.76, 0.22, -2.22], [0.78, 0.09, -2.21]], fins: [0.16, 0.33, 0.5, 0.66] },
    wing: { half: 0.94, support: { x: 0.45, shapes: NECK } },
    plate: { shape: [[-1.9, 1.0], [-1.9, 1.12], [-2.41, 1.215], [-2.41, 1.04], [-2.3, 1.0]], mat: 'Paint2' },
  });
  return assemble(m.mirrored(), detail);
}
