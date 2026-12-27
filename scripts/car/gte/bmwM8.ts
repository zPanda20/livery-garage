import type { Cut, Detail, Mat, Node, P, Pt } from '../mesh';
import { inside, joined } from '../class1/drawing';
import { front, rear, side, stroke } from '../class1/views';
import { Shell, type GtSpec } from '../gt1/shell';
import { assemble, CHASSIS, FLOOR, underside } from './chassis';

/**
 * The BMW M8 GTE of 2018 to 2021, after Luke's pictures: a long, wide coupe with two huge kidneys that share one black frame over
 * a black lower face, slim lamps with two hooks of light, an M-shaped gill, a dark roof between painted rails, long bent tail
 * lamps, a black rear bumper and a wing on two swan's necks.
 */
const SPEC: GtSpec = {
  // The bumper ends high behind the rear wheel.
  chassis: { ...CHASSIS, steps: 9, under: [[2, FLOOR], [-1.7, FLOOR], [-1.76, 0.2], [-1.9, 0.28]] },
  even: true,
  lines: {
    sill: [[1.78, 0.93], [1.34, 0.965], [0.96, 0.955], [0.7, 0.895], [-0.55, 0.905], [-0.9, 0.97], [-1.34, 0.985], [-1.85, 0.95]],
    belt: [[1.78, 0.945], [1.34, 0.985], [0.96, 0.97], [0.68, 0.905], [0.0, 0.885], [-0.5, 0.902], [-0.86, 0.968], [-1.34, 0.995], [-1.85, 0.965]],
    beltY: [[1.78, 0.42], [0.9, 0.5], [0.0, 0.52], [-0.8, 0.58], [-1.85, 0.56]],
    edge: [[1.78, 0.905], [1.34, 0.94], [0.96, 0.915], [0.66, 0.86], [0.0, 0.843], [-0.5, 0.862], [-0.9, 0.918], [-1.34, 0.94], [-1.85, 0.905]],
    edgeY: [[1.78, 0.6], [1.6, 0.668], [1.34, 0.72], [1, 0.722], [0.6, 0.705], [0, 0.71], [-0.5, 0.738], [-0.9, 0.788], [-1.34, 0.82], [-1.6, 0.81], [-1.85, 0.775]],
    crestX: [[1.78, 0.79], [1.34, 0.81], [0.9, 0.8], [0.4, 0.79], [-0.5, 0.79], [-1.34, 0.795], [-1.85, 0.75]],
    crestY: [[1.78, 0.655], [1.6, 0.718], [1.34, 0.772], [1, 0.784], [0.6, 0.76], [0.3, 0.752], [0, 0.758], [-0.5, 0.8], [-0.9, 0.86], [-1.34, 0.898], [-1.6, 0.897], [-1.85, 0.872]],
    innerX: [[1.78, 0.52], [1.34, 0.56], [0.9, 0.66], [0.45, 0.73], [-0.5, 0.74], [-0.9, 0.69], [-1.4, 0.62], [-1.85, 0.55]],
    innerY: [[1.78, 0.662], [1.6, 0.712], [1.34, 0.758], [0.9, 0.798], [0.45, 0.782], [-0.5, 0.815], [-0.9, 0.87], [-1.4, 0.91], [-1.85, 0.9]],
    middle: [[1.78, 0.672], [1.6, 0.72], [1.34, 0.77], [0.9, 0.828], [0.3, 0.85], [-1, 0.88], [-1.5, 0.925], [-1.85, 0.915]],
  },
  at: [1.78, 0.94, 0.86, 0.68, 0.35, -0.05, -0.5, -0.7, -0.86, -1.76, -1.85],
  keep: [1.78, 0.68, 0.1, -0.6, -1.85],
  // An upright black foot, the kidneys above it, and the bonnet's edge.
  nose: [
    [[0, 0.1, 2.175], [0, 0.2, 2.18], [0, 0.32, 2.17], [0, 0.5, 2.135], [0, 0.56, 2.03]],
    [[0.25, 0.1, 2.165], [0.25, 0.2, 2.17], [0.25, 0.32, 2.158], [0.25, 0.53, 2.1], [0.24, 0.58, 2.0]],
    [[0.47, 0.1, 2.125], [0.47, 0.2, 2.13], [0.47, 0.325, 2.115], [0.47, 0.505, 2.04], [0.43, 0.575, 1.96]],
    [[0.65, 0.1, 2.07], [0.66, 0.2, 2.08], [0.66, 0.345, 2.06], [0.65, 0.52, 1.975], [0.6, 0.588, 1.905]],
    [[0.8, 0.1, 1.975], [0.815, 0.2, 1.98], [0.815, 0.36, 1.96], [0.795, 0.53, 1.89], [0.74, 0.6, 1.845]],
    [[0.9, 0.1, 1.89], [0.915, 0.2, 1.895], [0.915, 0.38, 1.88], [0.885, 0.535, 1.83], [0.83, 0.603, 1.805]],
  ],
  // The boot ends in a lip, hollow under it, and the black bumper leans in below.
  tail: [
    [[0, 0.3, -2.13], [0, 0.585, -2.215], [0, 0.71, -2.205], [0, 0.825, -2.235], [0, 0.915, -2.13]],
    [[0.32, 0.3, -2.12], [0.32, 0.585, -2.205], [0.32, 0.71, -2.195], [0.32, 0.825, -2.222], [0.31, 0.91, -2.115]],
    [[0.58, 0.3, -2.09], [0.6, 0.582, -2.165], [0.6, 0.71, -2.155], [0.59, 0.822, -2.165], [0.54, 0.899, -2.07]],
    [[0.78, 0.3, -2.03], [0.81, 0.572, -2.085], [0.81, 0.71, -2.07], [0.78, 0.808, -2.06], [0.7, 0.88, -1.995]],
    [[0.9, 0.29, -1.945], [0.935, 0.555, -1.975], [0.93, 0.7, -1.955], [0.88, 0.788, -1.94], [0.79, 0.862, -1.915]],
  ],
  foot: [[0, 0.98], [0.27, 0.95], [0.5, 0.86], [0.665, 0.7], [0.745, 0.52]],
  roof: [
    [0.21, [0.715, 0.93], [0.585, 1.06], 1.128],
    [0.0, [0.72, 0.95], [0.598, 1.096], 1.165],
    [-0.3, [0.715, 0.96], [0.598, 1.11], 1.178],
    [-0.7, [0.69, 0.965], [0.57, 1.086], 1.16],
    [-1.05, [0.65, 0.962], [0.53, 1.045], 1.118],
    [-1.4, [0.6, 0.945], [0.48, 0.99], 1.055],
    [-1.84, [0.54, 0.905], [0.42, 0.912], 0.935],
  ],
  hidden: [0.45, -1.2],
};

export function bmwM8(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const cabin = (p: P) => p[1] > 0.76 && p[0] < 0.775;
  const flank = (p: P) => p[0] > 0.78;
  const roof = (p: P) => p[1] > 0.93 && p[0] < 0.6;

  /** Another colour in the skin itself. On the far car it is laid on top, which doesn't cut up the paint. */
  const area = (mat: Mat, shape: Pt[], view: Pick<Cut, 'axis' | 'from' | 'zone'>) => (near ? m.inlay({ ...view, mat, shape }) : m.sticker({ ...view, mat, depth: 0.004, shape }));

  // The roof is dark between two painted rails, from the windscreen to the rear window.
  area('Paint2', [[0, 0.2], [0.5, 0.18], [0.53, -0.1], [0.53, -0.4], [0.49, -0.78], [0, -0.74]], { axis: 1, zone: roof });
  b.windscreen();
  // The door's window, and a long one behind the pillar that runs out in a point.
  b.glass({ ...side, shape: [[0.53, 0.775], [0.31, 0.945], [0.12, 1.045], [-0.1, 1.08], [-0.52, 1.073], [-0.48, 0.822], [0.1, 0.785]], zone: cabin });
  b.glass({ ...side, shape: [[-0.535, 0.83], [-0.575, 1.068], [-0.85, 1.032], [-1.12, 0.973], [-1.23, 0.937], [-1.08, 0.88]], zone: cabin });
  b.glass({ axis: 1, shape: [[0, -0.77], [0.48, -0.81], [0.44, -1.3], [0.37, -1.75], [0, -1.79]], zone: roof });

  // The kidneys: one black frame round both, open and deep, with a coloured floor that climbs to the back.
  const ring: Pt[] = [[0, 0.342], [0.1, 0.312], [0.39, 0.322], [0.555, 0.425], [0.505, 0.512], [0.42, 0.545], [0.08, 0.525], [0, 0.488]];
  area('Trim', ring, front);
  const kidney: Pt[] = [[0.036, 0.357], [0.075, 0.334], [0.385, 0.344], [0.525, 0.428], [0.485, 0.498], [0.415, 0.525], [0.085, 0.506], [0.036, 0.476]];
  if (near) {
    m.inlay({ ...front, on: ['Trim'], mat: 'Dark', wall: 'Trim', depth: 0.09, shape: kidney });
    // Its floor, in strips that follow the bow of the nose.
    const lower: [number, number, number][] = [[0.038, 0.359, 2.164], [0.078, 0.336, 2.164], [0.23, 0.34, 2.156], [0.385, 0.346, 2.124], [0.515, 0.425, 2.05]];
    for (let i = 1; i < lower.length; i++) {
      const [[x0, y0, z0], [x1, y1, z1]] = [lower[i - 1], lower[i]];
      const up = i === lower.length - 1 ? 0.012 : 0.095;
      m.face('Paint', [[x0, y0 + 0.004, z0 - 0.008], [x1, y1 + 0.004, z1 - 0.008], [x1, y1 + up, z1 - 0.062], [x0, y0 + 0.095, z0 - 0.062]], { dir: [0, 1, 0.8] });
    }
  } else {
    m.sticker({ ...front, on: ['Trim'], mat: 'Dark', depth: 0.004, shape: kidney });
  }

  // Below them the face is black down to the splitter, and black again in a big box with four lights and at the corner.
  area(near ? 'Dark' : 'Trim', [[0, 0.1], [0.55, 0.1], [0.51, 0.293], [0, 0.302]], front);
  area('Trim', [[0.51, 0.293], [0.6, 0.352], [0.655, 0.352], [0.576, 0.28], [0.514, 0.275]], front);
  if (near) area('Trim', [[1.69, 0.1], [1.69, 0.285], [1.76, 0.285], [1.93, 0.17], [1.96, 0.1]], { ...side, zone: flank });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.655, 0.1], [0.605, 0.265], [0.665, 0.33], [0.835, 0.335], [0.87, 0.27], [0.9, 0.1]] });
  if (near) {
    // Two rows of lights in a frame that leans with the box.
    inside(b, front, 'Rim', [[[0.685, 0.125], [0.85, 0.125], [0.81, 0.3], [0.63, 0.29]]], 0.018);
    for (const [y, x0, x1] of [[0.155, 0.69, 0.83], [0.23, 0.666, 0.81]]) for (const t of [0, 0.52]) {
      const [a, c] = [x0 + (x1 - x0) * t, x0 + (x1 - x0) * (t + 0.42)];
      m.sticker({ ...front, on: ['Rim'], mat: 'Headlight', depth: 0.004, shape: [[a, y], [c, y], [c - 0.013, y + 0.042], [a - 0.013, y + 0.042]] });
    }
  } else m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: 0.005, shape: [[0.68, 0.16], [0.83, 0.16], [0.81, 0.26], [0.65, 0.26]], zone: (p) => p[1] < 0.31 });
  if (near) {
    // An upright frame in the middle, and thin blades beside it.
    for (const [p, q] of [[[0.085, 0.12], [0.055, 0.3]], [[0.22, 0.12], [0.21, 0.3]], [[0.37, 0.12], [0.355, 0.298]]] as [Pt, Pt][]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.006, shape: stroke(p, q, 0.014), zone: (p) => p[1] < 0.31 && p[0] < 0.56 });
    // One strut stands in each kidney.
    m.plate('Trim', [[0.27, 0.34, 2.12], [0.27, 0.515, 2.075], [0.27, 0.515, 2.03], [0.27, 0.34, 2.06]], [0.012, 0, 0]);
  }

  // The lamps: slim, pointed towards the kidneys, with two hooks of light in the dark.
  area('Dark', [[0.548, 0.488], [0.6, 0.43], [0.74, 0.435], [0.845, 0.488], [0.893, 0.553], [0.72, 0.543]], front);
  const hooks: Pt[][] = near
    ? [[[0.565, 0.482], [0.606, 0.438], [0.622, 0.446], [0.582, 0.488]], [[0.606, 0.438], [0.7, 0.44], [0.7, 0.454], [0.615, 0.452]], [[0.7, 0.44], [0.735, 0.53], [0.715, 0.53], [0.685, 0.454]],
      [[0.728, 0.442], [0.742, 0.441], [0.838, 0.49], [0.826, 0.498]], [[0.838, 0.49], [0.88, 0.546], [0.857, 0.542], [0.816, 0.495]]]
    : [[[0.6, 0.445], [0.735, 0.445], [0.85, 0.505], [0.72, 0.52]]];
  inside(b, front, 'Headlight', hooks, 0.004);
  if (near) for (const [x, y] of [[0.65, 0.49], [0.775, 0.51]]) m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: 0.003, shape: [[x - 0.025, y - 0.018], [x + 0.022, y - 0.014], [x + 0.03, y + 0.018], [x - 0.018, y + 0.016]] });

  // The bonnet: two small outlets one behind the other in the middle, and a long one on each side under a raised lip.
  const bonnet = (p: P) => p[2] > 0.7 && p[1] > 0.5 && p[0] < 0.78;
  if (near) b.cut({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.05, shape: [[0.4, 1.66], [0.47, 1.65], [0.62, 1.1], [0.49, 1.06]], zone: bonnet });
  if (near) {
    m.plate('Paint', [[0.375, b.height(0.375, 1.68) - 0.004, 1.68], [0.47, b.height(0.47, 1.1) - 0.004, 1.08], [0.525, b.height(0.525, 1.1) + 0.02, 1.08], [0.41, b.height(0.41, 1.6) + 0.004, 1.63]], [0, 0.008, 0]);
    for (const [z0, z1] of [[1.5, 1.37], [1.12, 1.03]]) m.inlay({ axis: 1, mat: 'Dark', wall: 'Dark', depth: 0.03, shape: [[0, z0], [0.1, z0 - 0.03], [0.045, z1], [0, z1 - 0.01]], zone: bonnet });
    for (const [p, q] of [[[0.6, 1.88], [0.745, 1.62]], [[0.745, 1.62], [0.77, 1.3]], [[0.77, 1.3], [0.735, 0.72]], [[0.16, 1.98], [0.3, 1.55]], [[0.3, 1.55], [0.36, 1.08]]] as [Pt, Pt][]) m.sticker({ axis: 1, mat: 'Dark', depth: 0.0025, shape: stroke(p, q, 0.007), zone: bonnet });
  }

  // Behind the front wheel: the gill, shaped like the legs of an M, and a black opening where the door begins.
  if (near) joined(b, { ...side, mat: 'Dark', depth: 0.05, zone: flank }, [[[0.655, 0.665], [0.6, 0.665], [0.64, 0.51], [0.705, 0.51]], [[0.705, 0.51], [0.64, 0.51], [0.6, 0.35], [0.67, 0.35]]], 1, [0.51]);
  if (near) for (const shape of [[[0.905, 0.492], [0.835, 0.6], [0.805, 0.585], [0.835, 0.492]], [[0.9, 0.462], [0.755, 0.45], [0.755, 0.5], [0.9, 0.482]], [[0.9, 0.452], [0.84, 0.44], [0.8, 0.37], [0.835, 0.365]]] as Pt[][]) m.sticker({ ...side, mat: 'Dark', depth: 0.004, shape, zone: flank });
  // The paint ends above the ground, and climbs ahead of the rear wheel over a black panel.
  for (const shape of [[[0.98, 0.09], [0.98, 0.205], [-0.52, 0.27], [-0.52, 0.09]], [[-0.52, 0.09], [-0.52, 0.27], [-0.6, 0.335], [-0.98, 0.386], [-0.98, 0.09]], [[-1.69, 0.09], [-1.69, 0.513], [-2.1, 0.575], [-2.1, 0.09]]] as Pt[][]) area('Trim', shape, { ...side, zone: flank });

  // The tail: a black bumper, a black slot above it, and long lamps that bend up round the corner.
  area('Trim', [[0, 0.27], [0.97, 0.27], [0.97, 0.552], [0.81, 0.572], [0.6, 0.582], [0, 0.585]], rear);
  if (near) b.cut({ ...rear, mat: 'Dark', depth: 0.025, shape: [[0, 0.612], [0.46, 0.609], [0.52, 0.65], [0, 0.65]] });
  else m.sticker({ ...rear, mat: 'Dark', depth: 0.004, shape: [[0, 0.612], [0.46, 0.609], [0.52, 0.65], [0, 0.65]] });
  area('Dark', [[0.28, 0.717], [0.345, 0.66], [0.62, 0.66], [0.84, 0.69], [0.93, 0.762], [0.915, 0.795], [0.85, 0.807], [0.7, 0.795], [0.325, 0.752]], rear);
  const red: Pt[][] = near
    ? [[[0.3, 0.704], [0.355, 0.67], [0.605, 0.67], [0.605, 0.704]], [[0.62, 0.67], [0.835, 0.7], [0.805, 0.735], [0.62, 0.706]], [[0.835, 0.7], [0.915, 0.765], [0.902, 0.79], [0.855, 0.79], [0.805, 0.735]], [[0.45, 0.74], [0.82, 0.782], [0.82, 0.79], [0.45, 0.75]]]
    : [[[0.3, 0.71], [0.355, 0.67], [0.62, 0.67], [0.835, 0.7], [0.805, 0.735]], [[0.835, 0.7], [0.915, 0.765], [0.902, 0.79], [0.855, 0.79], [0.805, 0.735]]];
  inside(b, rear, 'Taillight', red, 0.004);
  if (near) {
    // The bumper: a panel in the middle, a vent under the plate, and an opening low on each side.
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0, 0.525], [0.48, 0.52], [0.5, 0.562], [0, 0.567]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: stroke([0.5, 0.565], [0.4, 0.395], 0.008) });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0, 0.315], [0.27, 0.315], [0.3, 0.36], [0, 0.365]] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0.42, 0.3], [0.68, 0.3], [0.68, 0.39], [0.57, 0.39]] });
    m.sticker({ ...side, mat: 'Dark', depth: 0.005, shape: [[-1.87, 0.5], [-1.905, 0.5], [-1.905, 0.65], [-1.87, 0.65]], zone: flank });
    b.lines([[[-0.56, 0.3], [-0.49, 0.5]], [[-0.49, 0.5], [-0.5, 0.8]]]);
    m.sticker({ ...side, mat: 'Trim', depth: 0.006, shape: [[-0.28, 0.665], [-0.42, 0.67], [-0.42, 0.7], [-0.28, 0.695]], zone: flank });
  }

  b.mirror([0.89, 0.865, 0.42], [0.765, 0.77, 0.46]);
  b.wiper();
  underside(m, detail, {
    splitter: [[0, 2.36], [0.4, 2.33], [0.7, 2.2], [0.89, 2.02], [0.985, 1.82]],
    // The necks stand on the boot and reach over the blade to its rear edge.
    wing: { lift: 0.12, half: 0.88, support: { x: 0.45, shapes: [[[-1.86, 0.9], [-1.99, 0.89], [-2.05, 1.11], [-1.92, 1.11]], [[-1.92, 1.11], [-2.05, 1.11], [-2.075, 1.14], [-2.0, 1.185]], [[-2.0, 1.185], [-2.075, 1.14], [-2.37, 1.15], [-2.37, 1.197], [-2.06, 1.199]]] } },
    plate: [[-2.04, 1.12], [-2.1, 1.175], [-2.2, 1.197], [-2.42, 1.198], [-2.42, 1.07], [-2.23, 1.045], [-2.08, 1.055]],
    sill: [[0.96, 0.1], [0.4, 0.15], [-0.93, 0.17]],
    wall: [[-1.72, 0.055], [-2.3, 0.09], [-2.36, 0.3], [-2.0, 0.3]],
    diffuser: { high: 0.285, wide: 0.46, end: -2.36, fins: [0.33] },
  });
  // The diffuser steps down towards the outside, with a tall wall at each step.
  for (const [x0, x1, y] of [[0.47, 0.6, 0.23], [0.6, 0.72, 0.185]]) {
    m.face('Trim', [[x0, y, -1.8], [x1, y, -1.8], [x1, y, -2.33], [x0, y, -2.33]], { dir: [0, 1, 0] });
    if (near) m.face('Dark', [[x0, 0.07, -1.62], [x1, 0.07, -1.62], [x1, y - 0.012, -2.33], [x0, y - 0.012, -2.33]], { dir: [0, -1, -0.4] });
    if (near) m.face('Trim', [[x0, y - 0.012, -2.33], [x1, y - 0.012, -2.33], [x1, y, -2.33], [x0, y, -2.33]], { dir: [0, 0, -1] });
    if (near) m.plate('Trim', [[x1, 0.055, -1.75], [x1, 0.09, -2.3], [x1, y + 0.012, -2.35], [x1, y + 0.012, -1.8]], [0.014, 0, 0]);
  }
  const whole = m.mirrored();
  // The exhaust comes out of the right sill only.
  if (near) {
    const right = (p: P) => p[0] < -0.8 && p[1] < 0.3;
    whole.sticker({ axis: 0, from: -1, on: ['Trim'], mat: 'Steel', depth: 0.012, shape: [[-0.3, 0.1], [-0.36, 0.2], [-0.8, 0.215], [-0.93, 0.1]], zone: right });
    whole.sticker({ axis: 0, from: -1, on: ['Steel'], mat: 'Dark', depth: 0.004, shape: [[-0.42, 0.155], [-0.46, 0.185], [-0.6, 0.185], [-0.64, 0.155], [-0.6, 0.125], [-0.46, 0.125]], zone: right });
  }
  return assemble(whole, detail, 'dark');
}
