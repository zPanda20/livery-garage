import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { disc, pipe } from './details';
import { inside, joined, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Mitsubishi in Class 1 dress, after Luke's sheet: the front of the white Xforce (the grille between two painted arms, and
 * lamps that turn down at the corner) on a 3000GT, with the tail of the red one: a band of light from side to side, four round
 * pipes, and wing stands that grow out of the haunches.
 */
const SPEC: ShellSpec = {
  corner: 0.687,
  lines: {
    crestX: [[1.93, 0.87], [1.62, 0.85], [1.04, 0.81], [0.7, 0.805], [-0.4, 0.81], [-0.95, 0.86], [-1.5, 0.87], [-1.93, 0.86]],
    crestY: [[1.93, 0.718], [1.76, 0.789], [1.62, 0.814], [1.3, 0.816], [1.04, 0.784], [0.2, 0.75], [-0.4, 0.78], [-0.95, 0.87], [-1.2, 0.896], [-1.5, 0.902], [-1.93, 0.886]],
    innerX: [[1.93, 0.5], [1.62, 0.55], [1.3, 0.6], [0.9, 0.67], [0.6, 0.745], [0.3, 0.775], [-0.6, 0.775], [-1.1, 0.71], [-1.6, 0.6], [-1.93, 0.54]],
    innerY: [[1.93, 0.678], [1.62, 0.732], [1.3, 0.76], [1.04, 0.77], [0.6, 0.766], [0.2, 0.764], [-0.58, 0.79], [-1.0, 0.826], [-1.6, 0.862], [-1.93, 0.884]],
    middleY: [[1.93, 0.664], [1.62, 0.712], [1.3, 0.746], [1.04, 0.768], [0.6, 0.784], [-1.0, 0.832], [-1.6, 0.87], [-1.93, 0.894]],
  },
  door: { x: [[1.02, 0.878], [-0.58, 0.885]], y: [[1.02, 0.736], [0.2, 0.726], [-0.58, 0.756]], hem: 0.842 },
  // Deep, as on the Xforce, but low: the edge of the bonnet leans back over it, and the foot runs back under it to the splitter.
  nose: [
    [[0, 0.075, 2.345], [0, 0.29, 2.46], [0, 0.44, 2.488], [0, 0.585, 2.435], [0, 0.63, 2.29]],
    [[0.32, 0.075, 2.32], [0.32, 0.29, 2.43], [0.32, 0.44, 2.454], [0.32, 0.583, 2.397], [0.31, 0.634, 2.25]],
    [[0.58, 0.075, 2.25], [0.58, 0.29, 2.346], [0.58, 0.44, 2.358], [0.57, 0.582, 2.296], [0.54, 0.642, 2.16]],
    [[0.82, 0.075, 2.14], [0.82, 0.25, 2.21], [0.82, 0.42, 2.196], [0.81, 0.6, 2.118], [0.78, 0.664, 2.01]],
    [[0.95, 0.075, 2.01], [0.95, 0.22, 2.045], [0.95, 0.42, 2.036], [0.945, 0.634, 1.985], [0.88, 0.7, 1.95]],
  ],
  // Full and round below, with the band of light set in above and a lip over it.
  tail: [
    [[0, 0.36, -2.08], [0, 0.54, -2.2], [0, 0.69, -2.172], [0, 0.82, -2.12], [0, 0.918, -2.215]],
    [[0.34, 0.36, -2.075], [0.34, 0.54, -2.194], [0.34, 0.69, -2.164], [0.34, 0.82, -2.112], [0.34, 0.914, -2.2]],
    [[0.64, 0.36, -2.055], [0.64, 0.54, -2.166], [0.64, 0.69, -2.135], [0.64, 0.818, -2.085], [0.62, 0.906, -2.16]],
    [[0.86, 0.14, -2.03], [0.86, 0.53, -2.1], [0.86, 0.69, -2.065], [0.855, 0.81, -2.025], [0.8, 0.892, -2.075]],
    [[0.95, 0.13, -1.98], [0.95, 0.51, -2.005], [0.95, 0.68, -1.985], [0.94, 0.795, -1.965], [0.885, 0.872, -1.978]],
  ],
  roof: [
    [0.06, 0.58, 1.07, 1.104],
    [-0.32, 0.605, 1.11, 1.146],
    [-0.74, 0.595, 1.1, 1.143],
    [-1.12, 0.545, 1.04, 1.092],
    [-1.48, 0.48, 0.956, 1.0],
    [-1.84, 0.42, 0.888, 0.906],
  ],
  screen: { foot: [[0, 0.776, 0.88], [0.4, 0.77, 0.82], [0.72, 0.746, 0.6]], pillar: 0.42 },
  hidden: [0.58, -1.0],
};

/** The strokes of the letters in the band of light, in a box one high: [from, to] in [x, y]. */
const LETTERS: Record<string, [number, [Pt, Pt][]]> = {
  M: [0.9, [[[0, 0], [0, 1]], [[0.8, 0], [0.8, 1]], [[0.05, 1], [0.4, 0.4]], [[0.4, 0.4], [0.75, 1]]]],
  I: [0.12, [[[0, 0], [0, 1]]]],
  T: [0.7, [[[0, 0.9], [0.7, 0.9]], [[0.35, 0], [0.35, 0.85]]]],
  S: [0.65, [[[0, 0.1], [0.65, 0.1]], [[0, 0.5], [0.65, 0.5]], [[0, 0.9], [0.65, 0.9]], [[0.57, 0.1], [0.57, 0.5]], [[0.08, 0.5], [0.08, 0.9]]]],
  U: [0.7, [[[0, 0], [0, 1]], [[0.65, 0], [0.65, 1]], [[0, 0.1], [0.65, 0.1]]]],
  B: [0.65, [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.1], [0.6, 0.1]], [[0, 0.5], [0.6, 0.5]], [[0, 0.9], [0.6, 0.9]]]],
  H: [0.7, [[[0, 0], [0, 1]], [[0.65, 0], [0.65, 1]], [[0, 0.5], [0.65, 0.5]]]],
};

export function mitsubishi(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // The 3000GT's windows: the door's, then a black corner window that leans forward down the thick pillar.
  b.windscreen();
  b.glass({ ...side, shape: [[0.45, 0.784], [0.03, 1.046], [-0.32, 1.086], [-0.56, 1.083], [-0.68, 0.98], [-0.66, 0.812]], zone: inCabin });
  b.cut({ ...side, mat: 'Glass', depth: 0.012, shape: [[-0.71, 0.82], [-0.725, 0.985], [-0.63, 1.076], [-0.78, 1.066], [-1.04, 0.95], [-0.96, 0.852]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -0.98], [0.51, -1.02], [0.41, -1.72], [0, -1.75]], zone: (p) => p[1] > 0.89 && p[0] < 0.56 });

  // The face. The grille grows wider downwards, with a small peak for the badge; below it the black opens out to the splitter.
  const waist = 0.335;
  joined(b, { ...front, mat: 'Dark', depth: 0.07 }, [[[0, waist], [0.49, waist], [0.375, 0.534], [0.35, 0.547], [0, 0.547]], [[0, 0.085], [0.6, 0.085], [0.625, 0.17], [0.49, waist], [0, waist]]], 1, [waist]);
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0, 0.547], [0.11, 0.547], [0.035, 0.612], [0, 0.612]] });
  // Rows of bright dashes, each row shifted by half a dash.
  for (const [row, y] of (near ? [0.37, 0.412, 0.454, 0.496] : [0.39, 0.475]).entries())
    for (let x = row % 2 ? 0.07 : 0.015; x < 0.4 - (y - waist) * 0.55; x += 0.11) {
      if (y > 0.4 && x < 0.1) continue; // Room for the badge.
      m.sticker({ ...front, on: ['Dark'], mat: 'Steel', depth: near ? 0.05 : 0.006, shape: [[x, y], [x + 0.062, y], [x + 0.055, y + 0.018], [x - 0.007, y + 0.018]] });
    }
  // The painted tusks at the corners of the mouth, and the bar that joins them just above the splitter.
  const tusk = (shape: Pt[], proud: number) => m.sticker({ ...front, on: ['Dark'], mat: 'Paint', depth: near ? proud : 0.006, shape });
  tusk([[0.34, 0.112], [0.58, 0.112], [0.585, 0.165], [0.475, 0.314], [0.335, 0.314], [0.305, 0.28]], 0.058);
  tusk([[0, 0.112], [0.34, 0.112], [0.332, 0.158], [0, 0.158]], 0.055);

  // The lamps: a thin blade that runs in along the bonnet's edge, and at the corner a black claw down the bumper with bars of light.
  joined(b, { ...front, mat: 'Dark', depth: 0.028 }, [[[0.4, 0.564], [0.45, 0.54], [0.76, 0.53], [0.76, 0.612], [0.66, 0.588]], [[0.76, 0.53], [0.95, 0.53], [0.945, 0.655], [0.9, 0.651], [0.76, 0.612]], [[0.76, 0.53], [0.845, 0.37], [0.9, 0.357], [0.945, 0.391], [0.95, 0.53]]], 0, [0.76]);
  // The third shape meets the second along y 0.53: that wall goes too.
  m.tris = m.tris.filter((t) => t.mat !== 'Trim' || !t.p.every((p) => Math.abs(p[1] - 0.53) < 1e-6 && p[2] > 1.75));
  const light = (shapes: Pt[][], proud = 0.02) => inside(b, front, 'Headlight', shapes, proud);
  // The eyebrow of light climbs to the corner.
  light([[[0.42, 0.562], [0.66, 0.569], [0.66, 0.586], [0.44, 0.566]], [[0.66, 0.569], [0.76, 0.59], [0.76, 0.609], [0.66, 0.586]], [[0.76, 0.59], [0.94, 0.629], [0.942, 0.652], [0.9, 0.647], [0.76, 0.609]]]);
  for (const [k, y] of (near ? [0.504, 0.47, 0.436, 0.402] : [0.486, 0.418]).entries()) light([[[0.79 + (0.504 - y) * 0.54, y], [0.935, y], [0.937, y + (near ? 0.015 : 0.026)], [0.782 + (0.504 - y) * 0.54, y + (near ? 0.015 : 0.026)]]], 0.018 + k * 0.001);

  // The tail: the band of light in a black strip right across, with room for the name in the middle.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0, 0.708], [0.93, 0.7], [0.945, 0.72], [0.935, 0.79], [0, 0.806]] });
  const red = (shapes: Pt[][]) => inside(b, rear, 'Taillight', shapes, near ? 0.014 : 0.006);
  for (const [y, h] of near ? [[0.722, 0.024], [0.766, 0.022]] : [[0.722, 0.07]]) red([[[0.33, y], [0.93, y - 0.006], [0.93, y + h - 0.012], [0.33, y + h]]]);
  // The hollow for the number plate, wider at the top.
  b.cut({ ...rear, mat: 'Trim', wall: 'Dark', depth: 0.035, shape: [[0, 0.425], [0.19, 0.425], [0.25, 0.46], [0.25, 0.56], [0, 0.565]] });
  // The bumper is cut away round the pipes.
  joined(b, { ...rear, mat: 'Trim', wall: 'Dark', depth: 0.05 }, [[[0, 0.36], [0.4, 0.36], [0.4, 0.385], [0, 0.385]], [[0.4, 0.36], [0.87, 0.36], [0.87, 0.43], [0.8, 0.478], [0.47, 0.478], [0.4, 0.385]]], 0, [0.4]);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  b.vent([[0.2, 1.42], [0.45, 1.5], [0.61, 0.94], [0.27, 1.0]], 2);

  // The scoop in the side: a thin point on the door that opens towards the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[0.02, 0.555], [-0.34, 0.4], [-0.73, 0.4], [-0.73, 0.63], [-0.66, 0.612]], zone: low });

  // The stands of the 3000GT's wing: they sweep up out of the haunches and carry the ends of the blade.
  const stand: [z: number, y: number][] = [[-1.62, 0.885], [-2.0, 0.88], [-2.14, 0.89], [-2.36, 1.078], [-2.19, 1.06], [-1.95, 0.955]];
  const [x0, x1] = [0.74, 0.8];
  if (near) for (const part of [[0, 1, 5], [1, 2, 4, 5], [2, 3, 4]]) m.plate('Paint', part.map((k): P => [x0, stand[k][1], stand[k][0]]), [x1 - x0, 0, 0]);
  else for (const dir of [1, -1]) m.face('Paint', [1, 2, 3, 4, 5].map((k): P => [(x0 + x1) / 2, stand[k][1], stand[k][0]]), { dir: [dir, 0, 0] });

  if (near) {
    // Slats in the lower mouth, and the edge between it and the grille.
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.05, shape: [[0, waist - 0.012], [0.49, waist - 0.012], [0.475, waist + 0.012], [0, waist + 0.012]] });
    for (const y of [0.2, 0.25]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[0, y], [0.33, y], [0.33, y + 0.012], [0, y + 0.012]] });
    // A slot in the foot of each tusk.
    m.sticker({ ...front, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: [[0.39, 0.13], [0.54, 0.13], [0.525, 0.172], [0.4, 0.172]], zone: (p) => p[2] > 1.75 && p[0] < 0.59 });
    // The bonnet's two creases.
    for (const [p, q] of [[[0.33, 2.2], [0.52, 1.62]], [[0.52, 1.62], [0.65, 1.0]]] as [Pt, Pt][]) m.sticker({ axis: 1, on: ['Paint'], mat: 'Dark', depth: 0.002, shape: stroke(p, q, 0.007), zone: (c) => c[1] > 0.6 });
    // Two round pipes on each side.
    for (const x of [0.56, 0.7]) pipe(b, disc([x, 0.415], 0.05, 10), -2.19);
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.438], [0.05, 0.438], [0.05, 0.456], [0, 0.456]] });
    // The outline of the boot lid.
    for (const s of ribbon([[0, 0.602], [0.3, 0.602], [0.6, 0.64]], 0.008)) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: s });
    for (const [p, q] of [[[0.6, 0.64], [0.62, 0.705]], [[0.62, 0.8], [0.62, 0.9]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    for (const y of [0.29, 0.46]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.6, rear: -0.52, low: 0.4, high: 0.712 }, mirror: 0.42, outlet: [[0.93, 0.68], [0.72, 0.68], [0.82, 0.62], [0.86, 0.42], [0.93, 0.42]] });
  }
  underside(m, detail, { z: -1.9, y: 0.89 });

  const nodes = assemble(m, detail);
  if (near) {
    // The name in the band of light. It goes on after the halves are joined: it reads one way only.
    const [height, gap] = [0.042, 0.021];
    const name = [...'MITSUBISHI'].map((c) => LETTERS[c]);
    // From behind, the text runs from the car's left (+X) to its right.
    let x = (name.reduce((s, [w]) => s + w * height, 0) + gap * (name.length - 1)) / 2;
    for (const [w, strokes] of name) {
      for (const [p, q] of strokes) nodes[0].mesh.sticker({ ...rear, on: ['Dark'], mat: 'Steel', depth: 0.01, shape: stroke([x - p[0] * height, 0.736 + p[1] * height], [x - q[0] * height, 0.736 + q[1] * height], 0.0085) });
      x -= w * height + gap;
    }
  }
  return nodes;
}
