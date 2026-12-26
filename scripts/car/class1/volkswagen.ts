import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Volkswagen in Class 1 dress, after Luke's sheet: the nose and body of the blue race cars in the style of the ID.R (a low
 * bonnet between high round wings, framed lamps tied to the badge by a line of light, a small cabin that falls away between the
 * haunches), with the tail of the GTI Roadster: slim lamps over a band of mesh, and one framed pipe in the middle.
 */
const SPEC: ShellSpec = {
  corner: 0.64,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.84], [1.3, 0.83], [1.04, 0.8], [0.7, 0.8], [-0.4, 0.805], [-0.95, 0.85], [-1.5, 0.855], [-1.93, 0.84]],
    crestY: [[1.93, 0.7], [1.76, 0.81], [1.62, 0.852], [1.3, 0.858], [1.04, 0.798], [0.7, 0.742], [0.2, 0.73], [-0.4, 0.774], [-0.95, 0.9], [-1.2, 0.926], [-1.5, 0.922], [-1.93, 0.88]],
    innerX: [[1.93, 0.44], [1.62, 0.5], [1.3, 0.56], [1.04, 0.63], [0.8, 0.71], [0.4, 0.755], [-0.4, 0.75], [-0.95, 0.57], [-1.5, 0.44], [-1.93, 0.46]],
    innerY: [[1.93, 0.592], [1.62, 0.668], [1.3, 0.71], [1.04, 0.728], [0.8, 0.732], [0.2, 0.742], [-0.58, 0.77], [-1.0, 0.778], [-1.5, 0.806], [-1.93, 0.872]],
    middleY: [[1.93, 0.604], [1.62, 0.676], [1.3, 0.724], [1.04, 0.752], [0.8, 0.764], [-1.0, 0.8], [-1.5, 0.822], [-1.93, 0.884]],
  },
  door: { x: [[1.02, 0.868], [-0.58, 0.884]], y: [[1.02, 0.726], [0.2, 0.708], [-0.58, 0.752]], hem: 0.836 },
  // A flat wedge: the edge of the bonnet stands out furthest, and the mouth runs back under it.
  nose: [
    [[0, 0.075, 2.41], [0, 0.2, 2.44], [0, 0.375, 2.482], [0, 0.468, 2.484], [0, 0.51, 2.33]],
    [[0.3, 0.075, 2.38], [0.3, 0.2, 2.408], [0.3, 0.375, 2.446], [0.3, 0.47, 2.442], [0.29, 0.514, 2.29]],
    [[0.56, 0.075, 2.31], [0.56, 0.2, 2.332], [0.56, 0.37, 2.352], [0.55, 0.482, 2.324], [0.51, 0.532, 2.18]],
    [[0.82, 0.075, 2.195], [0.82, 0.2, 2.21], [0.82, 0.375, 2.198], [0.81, 0.535, 2.118], [0.76, 0.588, 2.02]],
    [[0.95, 0.075, 2.045], [0.95, 0.22, 2.05], [0.95, 0.42, 2.038], [0.94, 0.612, 1.985], [0.87, 0.656, 1.95]],
  ],
  // The lamps and the mesh lean in under a sharp lip; the bumper below stands out again, full and plain.
  tail: [
    [[0, 0.36, -2.13], [0, 0.5, -2.196], [0, 0.66, -2.206], [0, 0.79, -2.158], [0, 0.9, -2.196]],
    [[0.34, 0.36, -2.125], [0.34, 0.5, -2.188], [0.34, 0.66, -2.196], [0.34, 0.79, -2.15], [0.34, 0.898, -2.184]],
    [[0.62, 0.36, -2.1], [0.62, 0.5, -2.156], [0.62, 0.66, -2.16], [0.62, 0.79, -2.115], [0.6, 0.894, -2.142]],
    [[0.85, 0.14, -2.04], [0.85, 0.5, -2.086], [0.85, 0.66, -2.08], [0.845, 0.788, -2.045], [0.79, 0.882, -2.062]],
    [[0.95, 0.13, -1.985], [0.95, 0.48, -2.0], [0.95, 0.65, -1.99], [0.94, 0.785, -1.965], [0.87, 0.868, -1.975]],
  ],
  // Small and far forward, narrow at the top, falling in one line into the tail.
  roof: [
    [0.24, 0.53, 1.056, 1.09],
    [-0.1, 0.55, 1.095, 1.131],
    [-0.46, 0.53, 1.074, 1.119],
    [-0.9, 0.455, 0.992, 1.05],
    [-1.36, 0.37, 0.906, 0.95],
    [-1.82, 0.3, 0.878, 0.89],
  ],
  screen: { foot: [[0, 0.768, 1.1], [0.4, 0.758, 1.02], [0.69, 0.734, 0.78]], pillar: 0.6 },
  hidden: [0.76, -1.0],
};

export function volkswagen(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.74 && p[0] < 0.775;
  const low = (p: P) => p[1] < 0.8;

  // The windows: the door's, and one long drop behind it that runs out along the falling roof.
  b.windscreen();
  b.glass({ ...side, shape: [[0.65, 0.768], [0.215, 1.03], [-0.09, 1.069], [-0.24, 1.063], [-0.36, 0.798]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.41, 0.806], [-0.295, 1.06], [-0.46, 1.046], [-0.84, 0.968], [-0.98, 0.93], [-0.78, 0.848]], zone: inCabin });

  // The face. A black strip across the nose for the badge, and a wide mouth under it that opens towards the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.09], [0.6, 0.09], [0.625, 0.14], [0.46, 0.33], [0.4, 0.352], [0, 0.356]] });
  // The strip runs on into the lamp, which climbs towards the corner and ends on a slant.
  joined(b, { ...front, mat: 'Dark', depth: 0.02 }, [[[0, 0.398], [0.4, 0.402], [0.4, 0.452], [0, 0.452]], [[0.4, 0.402], [0.5, 0.384], [0.82, 0.396], [0.944, 0.592], [0.76, 0.528], [0.4, 0.452]]], 0, [0.4]);
  const light = (shapes: Pt[][], proud = 0.024) => inside(b, front, 'Headlight', shapes, proud);
  // The frame of light: from the badge along the top, down the slant and back along the foot of the lamp.
  light([[[0.11, 0.434], [0.4, 0.434], [0.4, 0.45], [0.11, 0.45]], [[0.4, 0.434], [0.76, 0.5], [0.76, 0.526], [0.4, 0.45]], [[0.76, 0.5], [0.875, 0.538], [0.936, 0.586], [0.76, 0.526]]]);
  light([[[0.875, 0.538], [0.792, 0.42], [0.82, 0.4], [0.936, 0.586]], [[0.792, 0.42], [0.57, 0.41], [0.55, 0.389], [0.82, 0.4]]]);

  // Two vents along the foot of the wings.
  b.vent([[0.17, 1.6], [0.42, 1.66], [0.6, 1.06], [0.24, 1.16]], 2);

  // The tail, from the top: a slim lamp that points at the badge, a band of mesh as wide as the car, and the plain bumper.
  b.cut({ ...rear, mat: 'Dark', depth: 0.02, shape: [[0.17, 0.808], [0.9, 0.786], [0.94, 0.796], [0.925, 0.84], [0.84, 0.868], [0.34, 0.866]] });
  const red = (shapes: Pt[][], proud = 0.016) => inside(b, rear, 'Taillight', shapes, proud);
  red([[[0.2, 0.814], [0.925, 0.796], [0.92, 0.832], [0.36, 0.848]]]);
  b.cut({ ...rear, mat: 'Dark', wall: 'Dark', depth: 0.035, shape: [[0, 0.692], [0.76, 0.692], [0.925, 0.768], [0, 0.772]] });
  // The one pipe: a bright frame that is wider at its foot.
  b.cut({ ...rear, mat: 'Steel', depth: 0, shape: [[0, 0.52], [0.27, 0.52], [0.275, 0.54], [0.2, 0.628], [0, 0.63]] });
  b.cut({ ...rear, on: ['Steel'], mat: 'Dark', depth: 0.06, wall: 'Dark', shape: [[0, 0.545], [0.215, 0.545], [0.17, 0.606], [0, 0.608]] });
  // Mesh in the corners of the bumper, and the black foot between them.
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.5, 0.37], [0.92, 0.37], [0.93, 0.48], [0.56, 0.462]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.02, shape: [[0, 0.36], [0.47, 0.36], [0.42, 0.455], [0, 0.46]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  // The side is carved out ahead of the rear wheel: a black hollow that leans back, with blades across it.
  b.cut({ ...side, mat: 'Dark', depth: 0.06, shape: [[0.0, 0.365], [-0.73, 0.365], [-0.73, 0.69], [-0.5, 0.66]], zone: low });

  if (near) {
    for (const y of [0.43, 0.5, 0.57]) {
      const z = 0.0 - ((y - 0.365) / 0.295) * 0.5;
      m.plate('Trim', [[0.845, y, z - 0.02], [0.875, y, z - 0.09], [0.89, y, -0.73], [0.8, y, -0.73]], [0, 0.014, 0]);
    }
    // The engine cover's slots.
    const above = { axis: 1 as const, zone: (p: P) => p[1] > 0.87 && p[0] < 0.42 };
    for (const z of [-0.98, -1.12, -1.26, -1.4]) m.sticker({ ...above, mat: 'Dark', depth: 0.003, shape: [[0.07, z], [0.32 + (z + 0.98) * 0.2, z - 0.03], [0.31 + (z + 0.98) * 0.2, z - 0.09], [0.07, z - 0.06]] });

    // Upright blades and a bar in the mouth.
    for (const x of [0.13, 0.27, 0.41]) inside(b, front, 'Paint', [stroke([x * 1.16, 0.092], [x, 0.35], 0.014)], 0.075);
    inside(b, front, 'Trim', [[[0, 0.2], [0.555, 0.2], [0.543, 0.214], [0, 0.214]]], 0.05);
    // A line of light below the first one, from the badge to the lamp, and two lenses behind the frame.
    inside(b, front, 'Steel', [[[0.13, 0.41], [0.46, 0.41], [0.46, 0.417], [0.13, 0.417]]], 0.012);
    for (const x of [0.59, 0.705]) inside(b, front, 'Steel', [[[x, 0.428], [x + 0.085, 0.431], [x + 0.11, 0.482 + (x - 0.59) * 0.16], [x + 0.014, 0.462 + (x - 0.59) * 0.16]]], 0.012);
    // The crease from the lamp's corner over the wing.
    m.sticker({ axis: 1, on: ['Paint'], mat: 'Dark', depth: 0.002, shape: stroke([0.33, 2.22], [0.43, 1.67], 0.008), zone: (p) => p[1] > 0.5 && p[1] < 0.75 });

    // Honeycomb: rows of small bright dashes in the band, every other row half a step along, and in the corners of the bumper.
    for (const [row, y] of [0.704, 0.72, 0.736, 0.752].entries())
      for (let x = row % 2 ? 0.02 : 0.045; x < 0.74 + (y - 0.692) * 1.9; x += 0.05) inside(b, rear, 'Steel', [[[x, y], [x + 0.016, y], [x + 0.022, y + 0.006], [x - 0.006, y + 0.006]]], 0.02);
    for (const y of [0.392, 0.416, 0.44]) inside(b, rear, 'Trim', [stroke([0.56, y], [0.92, y], 0.009)], 0.03);
    for (const x of [0.63, 0.71, 0.79, 0.87]) inside(b, rear, 'Trim', [stroke([x - 0.03, 0.372], [x + 0.03, 0.46], 0.009)], 0.028);
    // The grey frame round the diffuser, with a blade of red light at its shoulder.
    for (const s of ribbon([[0, 0.448], [0.4, 0.444]], 0.012)) m.sticker({ ...rear, on: ['Trim'], mat: 'Steel', depth: 0.006, shape: s });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Taillight', depth: 0.008, shape: [[0.25, 0.385], [0.42, 0.38], [0.395, 0.418], [0.27, 0.412]] });
    // The GTI's red line, over the bumper in the middle.
    m.sticker({ ...rear, on: ['Paint'], mat: 'Accent', depth: 0.003, shape: [[0, 0.632], [0.006, 0.632], [0.006, 0.69], [0, 0.69]] });
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.7, rear: -0.26, low: 0.4, high: 0.696 }, mirror: 0.6, outlet: [[0.92, 0.66], [0.78, 0.66], [0.84, 0.4], [0.92, 0.4]], scoop: true });
  }
  underside(m, detail, { z: -1.88, y: 0.87 });
  return assemble(m, detail);
}
