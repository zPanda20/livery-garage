import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { joined, pipe } from './details';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The BMW M8 in Class 1 dress, after the car Luke circled: two wide kidneys over a black mouth that opens downwards, a long
 * bonnet with a raised middle, a long low roof, and the tail of the saloon in his sheet with its L-shaped lights.
 */
const SPEC: ShellSpec = {
  corner: 0.705,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.84], [1.04, 0.81], [0.7, 0.805], [-0.4, 0.81], [-0.95, 0.85], [-1.5, 0.86], [-1.93, 0.85]],
    crestY: [[1.93, 0.735], [1.76, 0.788], [1.62, 0.815], [1.3, 0.82], [1.04, 0.784], [0.2, 0.752], [-0.5, 0.78], [-0.95, 0.86], [-1.2, 0.884], [-1.5, 0.886], [-1.93, 0.862]],
    innerX: [[1.93, 0.4], [1.62, 0.44], [1.3, 0.5], [0.9, 0.62], [0.55, 0.75], [0.25, 0.775], [-0.6, 0.775], [-1.1, 0.72], [-1.6, 0.63], [-1.93, 0.58]],
    innerY: [[1.93, 0.706], [1.62, 0.742], [1.3, 0.762], [1.04, 0.768], [0.6, 0.764], [0.2, 0.764], [-0.58, 0.788], [-1.0, 0.82], [-1.93, 0.872]],
    middleY: [[1.93, 0.734], [1.62, 0.77], [1.3, 0.788], [1.04, 0.794], [0.6, 0.79], [-1.0, 0.83], [-1.93, 0.884]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.885]], y: [[1.02, 0.736], [0.2, 0.728], [-0.58, 0.754]], hem: 0.842 },
  nose: [
    [[0, 0.075, 2.4], [0, 0.34, 2.45], [0, 0.44, 2.494], [0, 0.59, 2.47], [0, 0.655, 2.36]],
    [[0.3, 0.075, 2.375], [0.3, 0.34, 2.424], [0.3, 0.44, 2.464], [0.3, 0.59, 2.436], [0.29, 0.648, 2.325]],
    [[0.56, 0.075, 2.31], [0.56, 0.33, 2.335], [0.56, 0.44, 2.35], [0.55, 0.575, 2.31], [0.51, 0.645, 2.2]],
    [[0.82, 0.075, 2.2], [0.82, 0.24, 2.215], [0.82, 0.42, 2.195], [0.8, 0.605, 2.11], [0.76, 0.684, 2.01]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.65, 1.99], [0.87, 0.715, 1.95]],
  ],
  // A deep bumper that stands out, a boot lid that leans in above it with the lights, and a sharp lip along its top.
  tail: [
    [[0, 0.36, -2.13], [0, 0.545, -2.205], [0, 0.61, -2.1], [0, 0.8, -2.09], [0, 0.93, -2.215]],
    [[0.34, 0.36, -2.125], [0.34, 0.545, -2.2], [0.34, 0.61, -2.09], [0.34, 0.798, -2.078], [0.34, 0.926, -2.202]],
    [[0.62, 0.36, -2.1], [0.62, 0.545, -2.17], [0.62, 0.61, -2.06], [0.62, 0.795, -2.045], [0.61, 0.91, -2.158]],
    [[0.86, 0.14, -2.06], [0.86, 0.53, -2.1], [0.86, 0.605, -2.015], [0.85, 0.79, -1.995], [0.8, 0.878, -2.07]],
    [[0.95, 0.13, -1.99], [0.95, 0.5, -2.01], [0.95, 0.6, -1.975], [0.935, 0.785, -1.955], [0.88, 0.845, -1.975]],
  ],
  roof: [
    [-0.02, 0.59, 1.078, 1.114],
    [-0.4, 0.605, 1.108, 1.146],
    [-0.82, 0.59, 1.096, 1.14],
    [-1.18, 0.555, 1.045, 1.092],
    [-1.5, 0.505, 0.97, 1.01],
    [-1.84, 0.45, 0.878, 0.894],
  ],
  screen: { foot: [[0, 0.784, 0.78], [0.4, 0.776, 0.72], [0.72, 0.748, 0.52]], pillar: 0.34 },
  hidden: [0.5, -1.0],
};

/** One kidney: wide, with round corners, lower and narrower at its inside. `e` makes it larger for the frame. */
const kidney = (e: number): Pt[] => [
  [0.03 - e, 0.43], [0.055 - e * 0.6, 0.4 - e], [0.3, 0.39 - e], [0.37 + e * 0.6, 0.415 - e * 0.7], [0.42 + e, 0.486],
  [0.395 + e * 0.7, 0.553 + e * 0.6], [0.32, 0.592 + e], [0.075 - e * 0.3, 0.597 + e], [0.03 - e, 0.562 + e * 0.5],
];

export function bmw(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;

  b.windscreen();
  // The side windows end in BMW's kink: the last edge leans forward on its way down.
  b.glass({ ...side, shape: [[0.37, 0.784], [-0.05, 1.052], [-0.4, 1.083], [-0.5, 1.082], [-0.54, 0.802]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.595, 0.806], [-0.555, 1.08], [-0.82, 1.07], [-1.1, 1.026], [-1.27, 0.97], [-1.25, 0.925], [-1.06, 0.828]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.52, -1.02], [0.42, -1.72], [0, -1.75]], zone: (p) => p[1] > 0.89 && p[0] < 0.55 });

  const outline = (e: number) => (near ? kidney(e) : kidney(e).filter((_, i) => i % 2 === 0));
  // The face: two kidneys in bright frames with upright bars, and the mouth that opens wide to the splitter.
  b.cut({ ...front, mat: 'Steel', depth: 0, shape: outline(0.014) });
  b.cut({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.06, shape: outline(0) });
  const w = near ? 0.007 : 0.012;
  for (let x = near ? 0.084 : 0.15; x < 0.39; x += near ? 0.05 : 0.14) {
    const inner = x > 0.35 ? 0.03 : 0;
    m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: near ? 0.045 : 0.006, shape: [[x - w, 0.402 + inner], [x + w, 0.402 + inner], [x + w, 0.588 - inner], [x - w, 0.588 - inner]] });
  }
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.085], [0.64, 0.085], [0.635, 0.13], [0.51, 0.338], [0, 0.338]] });
  // The corner: an opening with a second lamp behind a grid.
  b.cut({ ...front, mat: 'Dark', depth: 0.035, shape: [[0.655, 0.275], [0.86, 0.275], [0.905, 0.33], [0.88, 0.415], [0.6, 0.415], [0.59, 0.385]] });

  // Wide slim lamps, pointed towards the kidneys, each with two hooks of light under a dark brow.
  b.cut({ ...front, mat: 'Dark', depth: 0.025, shape: [[0.475, 0.525], [0.54, 0.477], [0.86, 0.505], [0.945, 0.56], [0.935, 0.66], [0.83, 0.655], [0.62, 0.592]] });
  const light = (shape: Pt[], proud = 0.018) => m.sticker({ ...front, on: ['Dark'], mat: 'Headlight', depth: near ? proud : 0.006, shape });
  const hook = (x: number, y: number, s: number) => {
    light([[x, y], [x + 0.115 * s, y + 0.012], [x + 0.135 * s, y + 0.036], [x + 0.012, y + 0.024]]);
    if (near) light([[x + 0.115 * s, y + 0.012], [x + 0.17 * s, y + 0.07 * s], [x + 0.152 * s, y + 0.082 * s], [x + 0.1 * s, y + 0.03]]);
  };
  if (near) hook(0.535, 0.493, 1);
  hook(near ? 0.735 : 0.6, 0.518, near ? 1.12 : 2.2);

  // The tail: an L of light on each side, that runs in along the boot lid to a point.
  b.cut({ ...rear, mat: 'Dark', depth: 0.03, shape: [[0.36, 0.735], [0.44, 0.672], [0.62, 0.655], [0.945, 0.65], [0.937, 0.782], [0.68, 0.778], [0.6, 0.752]] });
  const red = (shape: Pt[], proud = 0.02) => m.sticker({ ...rear, on: ['Dark'], mat: 'Taillight', depth: near ? proud : 0.008, shape });
  red([[0.4, 0.717], [0.455, 0.69], [0.66, 0.672], [0.66, 0.703], [0.57, 0.72]]);
  red([[0.68, 0.67], [0.938, 0.665], [0.936, 0.704], [0.68, 0.704]]);
  red([[0.875, 0.704], [0.936, 0.704], [0.932, 0.77], [0.865, 0.762]]);
  // An upright slit with a red strip in each corner of the bumper.
  if (near) b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.875, 0.35], [0.925, 0.35], [0.93, 0.545], [0.89, 0.55]] });
  if (near) red([[0.896, 0.37], [0.912, 0.37], [0.918, 0.525], [0.904, 0.525]], 0.02);
  // The black below, higher round the wide pipes.
  joined(b, { ...rear, mat: 'Trim', wall: 'Dark', depth: 0.03 }, [[[0, 0.36], [0.42, 0.36], [0.42, 0.405], [0, 0.405]], [[0.42, 0.36], [0.855, 0.36], [0.8, 0.475], [0.52, 0.48], [0.42, 0.405]]], 0, [0.42]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // Two deep vents beside the raised middle of the bonnet.
  b.vent([[0.2, 1.56], [0.42, 1.62], [0.6, 0.9], [0.27, 0.96]], 3);

  if (near) {
    // The lamp in the corner: three tall cells, cut in two.
    for (const x of [0.66, 0.725, 0.79]) for (const y of [0.29, 0.352]) light([[x + (y < 0.3 ? 0.012 : -0.004), y], [x + 0.054, y], [x + 0.05, y + 0.05], [x - (y < 0.3 ? 0 : 0.014), y + 0.05]], 0.02);
    // Struts in the mouth.
    for (const [a, c] of [[[0.15, 0.09], [0.13, 0.333]], [[0.34, 0.09], [0.29, 0.333]]] as [Pt, Pt][]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: stroke(a, c, 0.014) });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0, 0.2], [0.58, 0.2], [0.57, 0.213], [0, 0.213]] });
    // The two round catches on the bonnet.
    m.sticker({ axis: 1, mat: 'Dark', depth: 0.003, shape: [[0.31, 2.03], [0.338, 2.01], [0.338, 1.97], [0.31, 1.95], [0.27, 1.95], [0.242, 1.97], [0.242, 2.01], [0.27, 2.03]], zone: (p) => p[1] > 0.6 && p[1] < 0.8 });
    // The edge of the boot lid.
    for (const [a, c] of [[[0.6, 0.79], [0.61, 0.9]], [[0.61, 0.655], [0.56, 0.575]], [[0.56, 0.575], [0.5, 0.558]], [[0.5, 0.558], [0, 0.558]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(a, c, 0.009) });
    pipe(b, [[0.52, 0.375], [0.75, 0.375], [0.79, 0.4], [0.745, 0.452], [0.56, 0.452], [0.5, 0.41]], -2.19);
    // M's gill behind the front wheel, with a bright bar across, and the scoop in front of the rear one.
    const low = (p: P) => p[1] < 0.8;
    m.inlay({ ...side, mat: 'Dark', depth: 0.03, shape: [[0.9, 0.4], [0.83, 0.4], [0.74, 0.68], [0.86, 0.68]], zone: low });
    m.sticker({ ...side, on: ['Dark', 'Paint'], mat: 'Steel', depth: 0.006, shape: [[0.862, 0.6], [0.62, 0.616], [0.62, 0.632], [0.862, 0.632]], zone: low });
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.6, 0.38], [-0.725, 0.37], [-0.725, 0.64], [-0.62, 0.55]], zone: low });
    for (const y of [0.29, 0.42]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.54, rear: -0.5, low: 0.4, high: 0.714 }, mirror: 0.34 });
  }
  underside(m, detail, { z: -1.88, y: 0.87 });
  return assemble(m, detail);
}
