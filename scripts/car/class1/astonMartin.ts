import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * An Aston Martin in Class 1 dress, after Luke's sheet: the wide low mouth, blade-thin lamps and hollow bonnet of the Vulcan,
 * a low cabin between the biggest haunches of the field, and the tail of the Valiant.
 */
const SPEC: ShellSpec = {
  corner: 0.7,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.8], [1.04, 0.79], [0.7, 0.79], [-0.45, 0.8], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.86]],
    crestY: [[1.93, 0.756], [1.76, 0.826], [1.62, 0.852], [1.3, 0.85], [1.04, 0.796], [0.2, 0.742], [-0.45, 0.776], [-0.95, 0.896], [-1.2, 0.938], [-1.5, 0.942], [-1.93, 0.9]],
    innerX: [[1.93, 0.45], [1.62, 0.5], [1.3, 0.54], [1.04, 0.58], [0.6, 0.7], [0.3, 0.765], [-0.7, 0.765], [-1.1, 0.68], [-1.6, 0.6], [-1.93, 0.56]],
    innerY: [[1.93, 0.676], [1.62, 0.714], [1.3, 0.732], [1.04, 0.742], [0.6, 0.756], [0.2, 0.758], [-0.58, 0.788], [-1.0, 0.82], [-1.6, 0.86], [-1.93, 0.902]],
    middleY: [[1.93, 0.726], [1.62, 0.77], [1.3, 0.79], [1.04, 0.796], [0.6, 0.79], [-1.0, 0.828], [-1.6, 0.868], [-1.93, 0.916]],
  },
  door: { x: [[1.02, 0.87], [-0.58, 0.885]], y: [[1.02, 0.73], [0.2, 0.712], [-0.58, 0.752]], hem: 0.835 },
  nose: [
    [[0, 0.075, 2.45], [0, 0.2, 2.47], [0, 0.4, 2.476], [0, 0.535, 2.44], [0, 0.63, 2.3]],
    [[0.34, 0.075, 2.42], [0.34, 0.2, 2.438], [0.34, 0.4, 2.436], [0.33, 0.52, 2.4], [0.31, 0.618, 2.25]],
    [[0.6, 0.075, 2.34], [0.6, 0.2, 2.352], [0.6, 0.38, 2.33], [0.58, 0.5, 2.275], [0.5, 0.616, 2.13]],
    [[0.83, 0.075, 2.2], [0.83, 0.2, 2.21], [0.83, 0.4, 2.18], [0.81, 0.575, 2.095], [0.75, 0.684, 1.99]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.935, 0.625, 1.985], [0.86, 0.715, 1.95]],
  ],
  // A tall smooth panel that leans out to a high lip, over a slot for the lamps and a bumper that is cut in underneath.
  tail: [
    [[0, 0.36, -2.08], [0, 0.6, -2.165], [0, 0.66, -2.09], [0, 0.755, -2.09], [0, 0.972, -2.22]],
    [[0.34, 0.36, -2.075], [0.34, 0.6, -2.158], [0.34, 0.66, -2.082], [0.34, 0.755, -2.082], [0.34, 0.964, -2.205]],
    [[0.62, 0.34, -2.06], [0.62, 0.595, -2.135], [0.62, 0.66, -2.062], [0.62, 0.755, -2.06], [0.6, 0.94, -2.165]],
    [[0.86, 0.14, -2.02], [0.86, 0.585, -2.08], [0.86, 0.66, -2.012], [0.855, 0.752, -2.008], [0.8, 0.908, -2.09]],
    [[0.95, 0.13, -1.98], [0.95, 0.565, -2.0], [0.95, 0.66, -1.968], [0.94, 0.752, -1.962], [0.875, 0.892, -1.99]],
  ],
  roof: [
    [-0.06, 0.56, 1.074, 1.114],
    [-0.4, 0.58, 1.104, 1.146],
    [-0.78, 0.565, 1.088, 1.136],
    [-1.16, 0.52, 1.03, 1.086],
    [-1.52, 0.46, 0.962, 1.008],
    [-1.86, 0.4, 0.9, 0.922],
  ],
  screen: { foot: [[0, 0.788, 0.76], [0.4, 0.776, 0.69], [0.71, 0.742, 0.48]], pillar: 0.3 },
  hidden: [0.46, -1.0],
};

const circle = (x: number, y: number, r: number, n: number): Pt[] => Array.from({ length: n }, (_, k): Pt => [x + r * Math.cos((2 * Math.PI * k) / n), y + r * Math.sin((2 * Math.PI * k) / n)]);

export function astonMartin(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.76 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;
  b.windscreen();
  b.glass({ ...side, shape: [[0.33, 0.78], [-0.1, 1.05], [-0.4, 1.078], [-0.62, 1.07], [-0.67, 0.812]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.72, 0.822], [-0.675, 1.066], [-0.86, 1.046], [-1.2, 0.955], [-1.02, 0.856]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.49, -1.02], [0.4, -1.74], [0, -1.76]], zone: (p) => p[1] > 0.9 && p[0] < 0.53 });

  // The mouth: Aston's own outline, straight on top, dipping at the shoulders and round at the ends, with a bright rim along the top.
  /** The upper edge, from the middle outwards, and then round the end. */
  const over: Pt[] = [[0, 0.482], [0.31, 0.468], [0.43, 0.38], [0.545, 0.338], [0.615, 0.272], [0.636, 0.185], [0.605, 0.105]];
  const [middle, shoulder, end] = [[over[0], over[1]], [over[1], over[2]], over.slice(2)];
  const parts = (near ? [middle, shoulder, end] : [[over[0], over[1], over[3], over[5]]]).map((top): Pt[] => [[top[0][0], 0.105], ...(top === end ? [] : [[top[top.length - 1][0], 0.105] as Pt]), ...[...top].reverse()]);
  for (const shape of parts) b.cut({ ...front, mat: 'Dark', depth: 0.09, shape });
  for (let i = 1; i < over.length && near; i++) {
    const [p, q] = [over[i - 1], over[i]];
    m.sticker({ ...front, on: ['Paint'], mat: i < 5 ? 'Steel' : 'Trim', depth: 0.006, shape: stroke([p[0], p[1] + 0.006], [q[0] + 0.002, q[1] + 0.006], 0.018) });
  }
  // Lamps like blades, that point at the mouth's shoulder.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.5, 0.432], [0.72, 0.415], [0.92, 0.475], [0.945, 0.55], [0.9, 0.582], [0.66, 0.51]] });
  const light = (shape: Pt[]) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? 0.02 : 0.006, shape });
  light(stroke([0.55, 0.449], [0.9, 0.564], 0.013));
  light([[0.695, 0.433], [0.755, 0.442], [0.763, 0.492], [0.7, 0.472]]);
  light([[0.815, 0.46], [0.88, 0.482], [0.887, 0.532], [0.823, 0.51]]);

  // The tail: a black slot across the car with three pairs of dashes at each end, black below it, and a bright line round that.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.664], [0.93, 0.664], [0.93, 0.748], [0, 0.748]] });
  for (const x of [0.575, 0.7, 0.825])
    for (const y of near ? [0.682, 0.716] : [0.694]) m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? 0.014 : 0.006, shape: [[x, y], [x + 0.092, y], [x + 0.092, y + 0.018], [x, y + 0.018]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.47, 0.36], [0.56, 0.52], [0.56, 0.652], [0, 0.652]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });
  // Two wide vents at the foot of the windscreen, on both sides of the raised middle.
  b.vent([[0.15, 1.4], [0.42, 1.52], [0.55, 0.82], [0.18, 0.9]], 3);

  if (near) {
    // The mesh in the mouth, and two uprights on each side of it.
    for (const [row, y] of [0.15, 0.2, 0.25, 0.3, 0.35, 0.4].entries())
      for (let x = row % 2 ? 0.02 : 0.05; x < 0.25; x += 0.06) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[x, y], [x + 0.022, y + 0.014], [x + 0.044, y], [x + 0.022, y - 0.014]] });
    for (const x of [0.31, 0.43]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.07, shape: [[x - 0.012, 0.11], [x + 0.012, 0.11], [x + 0.012, x < 0.4 ? 0.452 : 0.37], [x - 0.012, x < 0.4 ? 0.46 : 0.378]] });
    for (const y of [0.17, 0.23]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0.45, y], [0.615, y], [0.615, y + 0.014], [0.45, y + 0.014]] });
    // Four pipes in a row, the low lamps beside them and the bright line that turns out at its foot.
    for (const x of [0.07, 0.21]) {
      m.sticker({ ...rear, on: ['Trim'], mat: 'Steel', depth: 0.045, shape: circle(x, 0.43, 0.054, 12) });
      m.sticker({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.003, shape: circle(x, 0.43, 0.041, 12) });
    }
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.01, shape: [[0.4, 0.548], [0.53, 0.542], [0.53, 0.578], [0.4, 0.58]] });
    m.sticker({ ...rear, on: ['Paint'], mat: 'Steel', depth: 0.006, shape: stroke([0.57, 0.645], [0.57, 0.52], 0.012) });
    m.sticker({ ...rear, on: ['Paint'], mat: 'Steel', depth: 0.006, shape: stroke([0.57, 0.52], [0.505, 0.402], 0.012) });
    m.sticker({ ...rear, on: ['Paint'], mat: 'Steel', depth: 0.006, shape: stroke([0.505, 0.402], [0.85, 0.39], 0.012) });
    // The deep cut behind the front wheel that runs out to a point along the door.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[1.0, 0.48], [1.0, 0.705], [0.88, 0.705], [0.42, 0.63], [0.47, 0.6]], zone: low });
    m.sticker({ ...side, on: ['Dark'], mat: 'Trim', depth: 0.045, shape: stroke([0.99, 0.6], [0.52, 0.625], 0.016), zone: low });
    // Louvres along the foot of the door.
    for (let z = 0.4; z > -0.42; z -= 0.1) m.sticker({ ...side, on: ['Paint'], mat: 'Dark', depth: 0.004, shape: [[z, 0.362], [z - 0.045, 0.362], [z - 0.08, 0.4], [z - 0.035, 0.4]], zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.64], [-0.61, 0.5]], zone: low });
    // Three fins on each corner of the nose, the lowest one the widest.
    for (const [y, out] of [[0.29, 0.972], [0.37, 0.97], [0.45, 0.968]]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [out - 0.004, y - 0.012, 2.02], [out, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.38, rear: -0.55, low: 0.43, high: 0.705 }, mirror: 0.3 });
  }
  underside(m, detail, { z: -1.88, y: 0.9 });
  return assemble(m, detail);
}
