import type { Cut, Detail, Mat, Mesh, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * Three makes on one body (Luke's choice): a long-bonnet coupe with the cabin set back, a roof that runs down to the tail and wide shoulders.
 * The makes differ only in their lights and badge.
 */
type Make = 'volvo' | 'polestar' | 'lynk-co';

const SPEC: ShellSpec = {
  corner: 0.708,
  lines: {
    crestX: [[1.93, 0.86], [1.62, 0.82], [1.04, 0.8], [0.7, 0.81], [-0.4, 0.815], [-0.95, 0.875], [-1.5, 0.885], [-1.93, 0.87]],
    crestY: [[1.93, 0.742], [1.76, 0.788], [1.62, 0.808], [1.3, 0.81], [1.04, 0.776], [0.2, 0.756], [-0.4, 0.776], [-0.95, 0.846], [-1.2, 0.862], [-1.5, 0.86], [-1.93, 0.836]],
    innerX: [[1.93, 0.47], [1.62, 0.52], [1.3, 0.58], [0.9, 0.67], [0.55, 0.75], [0.25, 0.775], [-0.6, 0.775], [-1.1, 0.72], [-1.6, 0.6], [-1.93, 0.52]],
    innerY: [[1.93, 0.676], [1.62, 0.708], [1.3, 0.73], [1.04, 0.748], [0.6, 0.758], [0.2, 0.762], [-0.58, 0.786], [-1.0, 0.808], [-1.93, 0.836]],
    middleY: [[1.93, 0.718], [1.62, 0.758], [1.3, 0.78], [1.04, 0.786], [0.6, 0.784], [-1.0, 0.82], [-1.93, 0.846]],
  },
  door: { x: [[1.02, 0.875], [-0.58, 0.88]], y: [[1.02, 0.734], [0.2, 0.728], [-0.58, 0.75]], hem: 0.84 },
  nose: [
    [[0, 0.075, 2.42], [0, 0.22, 2.445], [0, 0.4, 2.49], [0, 0.6, 2.455], [0, 0.65, 2.32]],
    [[0.28, 0.075, 2.39], [0.28, 0.22, 2.412], [0.28, 0.4, 2.45], [0.28, 0.595, 2.408], [0.27, 0.645, 2.275]],
    [[0.54, 0.075, 2.325], [0.54, 0.22, 2.342], [0.54, 0.4, 2.365], [0.53, 0.582, 2.305], [0.49, 0.638, 2.175]],
    [[0.82, 0.075, 2.21], [0.82, 0.22, 2.22], [0.82, 0.42, 2.205], [0.8, 0.628, 2.11], [0.76, 0.69, 2.02]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.04], [0.94, 0.66, 1.995], [0.87, 0.722, 1.955]],
  ],
  tail: [
    [[0, 0.36, -2.17], [0, 0.45, -2.18], [0, 0.64, -2.205], [0, 0.8, -2.165], [0, 0.874, -2.218]],
    [[0.34, 0.36, -2.165], [0.34, 0.45, -2.175], [0.34, 0.64, -2.198], [0.34, 0.8, -2.158], [0.34, 0.872, -2.21]],
    [[0.62, 0.36, -2.14], [0.62, 0.45, -2.15], [0.62, 0.64, -2.168], [0.62, 0.8, -2.128], [0.61, 0.866, -2.172]],
    [[0.86, 0.14, -2.08], [0.86, 0.44, -2.09], [0.865, 0.64, -2.098], [0.85, 0.795, -2.06], [0.8, 0.852, -2.08]],
    [[0.95, 0.13, -1.995], [0.95, 0.43, -2.0], [0.955, 0.64, -2.0], [0.935, 0.785, -1.98], [0.88, 0.832, -1.98]],
  ],
  roof: [
    [-0.06, 0.585, 1.072, 1.109],
    [-0.42, 0.6, 1.095, 1.132],
    [-0.82, 0.585, 1.082, 1.127],
    [-1.2, 0.54, 1.026, 1.078],
    [-1.55, 0.47, 0.944, 0.988],
    [-1.86, 0.41, 0.86, 0.884],
  ],
  screen: { foot: [[0, 0.78, 0.78], [0.4, 0.774, 0.72], [0.72, 0.748, 0.5]], pillar: 0.32 },
  hidden: [0.48, -1.0],
};

/** Lights on a dark ground, both seen from the front or from the rear. */
interface Lights {
  pockets: Pt[][];
  lit: Pt[][];
  /** More of the same, drawn from above: along the bonnet, or up the rear window. */
  over?: Omit<Lights, 'over'>;
}
/** A light bent into an L or a C: strokes between points, `w` thick. */
const line = (w: number, ...pts: Pt[]): Pt[][] => pts.slice(1).map((p, i) => stroke(pts[i], p, w));

const FACES: Record<Make, { front: Lights; rear: Lights }> = {
  // Thor's hammer on its side, the head at the corner. Behind: brackets, and dashes that climb the rear window.
  volvo: {
    front: {
      pockets: [[[0.565, 0.475], [0.8, 0.455], [0.95, 0.475], [0.965, 0.675], [0.86, 0.655], [0.6, 0.555]]],
      lit: [[[0.59, 0.5], [0.86, 0.532], [0.866, 0.57], [0.6, 0.53]], [[0.835, 0.478], [0.895, 0.482], [0.945, 0.658], [0.885, 0.64]]],
    },
    rear: {
      pockets: [[[0.55, 0.66], [0.945, 0.66], [0.94, 0.825], [0.55, 0.825]]],
      lit: [...line(0.032, [0.565, 0.686], [0.925, 0.686]), ...line(0.036, [0.912, 0.68], [0.9, 0.8]), ...line(0.032, [0.91, 0.795], [0.68, 0.807])],
      over: {
        pockets: line(0.05, [0.475, -1.2], [0.385, -1.74]),
        lit: [0, 1, 2, 3, 4].map((k) => stroke([0.466 - k * 0.0175, -1.255 - k * 0.105], [0.4535 - k * 0.0175, -1.33 - k * 0.105], 0.022)),
      },
    },
  },
  // Two split lights: a blade that flicks up along the wing, and a hook that turns down at the corner. Behind: one bracket across the car.
  polestar: {
    front: {
      pockets: [[[0.5, 0.545], [0.94, 0.605], [0.95, 0.69], [0.86, 0.675]], [[0.52, 0.452], [0.955, 0.452], [0.955, 0.53], [0.54, 0.51]], [[0.885, 0.3], [0.955, 0.3], [0.955, 0.47], [0.885, 0.47]]],
      lit: [[[0.55, 0.56], [0.92, 0.625], [0.935, 0.68], [0.9, 0.665]], ...line(0.03, [0.55, 0.48], [0.94, 0.495]), ...line(0.032, [0.922, 0.5], [0.922, 0.315])],
    },
    rear: {
      pockets: [[[0, 0.658], [0.945, 0.658], [0.945, 0.71], [0, 0.71]], [[0.6, 0.7], [0.945, 0.7], [0.94, 0.828], [0.48, 0.828]]],
      lit: [...line(0.026, [0, 0.684], [0.93, 0.684]), ...line(0.03, [0.915, 0.675], [0.905, 0.815]), ...line(0.024, [0.915, 0.806], [0.54, 0.806])],
    },
  },
  // One bar across the nose with two prongs at each end. Behind: a row of dashes across the car.
  'lynk-co': {
    front: {
      pockets: [[[0, 0.553], [0.55, 0.541], [0.55, 0.594], [0, 0.596]], [[0.55, 0.46], [0.955, 0.46], [0.955, 0.612], [0.55, 0.592]]],
      lit: [...line(0.022, [0, 0.575], [0.55, 0.567], [0.945, 0.583]), stroke([0.6, 0.505], [0.75, 0.507], 0.04), stroke([0.785, 0.508], [0.935, 0.51], 0.04)],
      over: {
        pockets: [stroke([0.79, 2.12], [0.69, 1.24], 0.085), stroke([0.61, 2.2], [0.57, 1.8], 0.085)],
        lit: [stroke([0.789, 2.11], [0.693, 1.26], 0.038), stroke([0.609, 2.19], [0.572, 1.82], 0.038)],
      },
    },
    rear: {
      pockets: [[[0, 0.705], [0.945, 0.705], [0.942, 0.785], [0, 0.785]]],
      lit: Array.from({ length: 8 }, (_, k) => stroke([0.02 + k * 0.115, 0.745], [0.112 + k * 0.115, 0.745], 0.034)),
    },
  },
};

function sister(make: Make, detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  b.windscreen();
  b.glass({ ...side, shape: [[0.35, 0.785], [-0.09, 1.048], [-0.42, 1.07], [-0.58, 1.067], [-0.6, 0.806]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.655, 0.81], [-0.635, 1.066], [-0.85, 1.054], [-1.2, 0.984], [-1.4, 0.9], [-1.18, 0.846]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.08], [0.47, -1.12], [0.37, -1.74], [0, -1.74]], zone: (p) => p[1] > 0.87 && p[0] < 0.55 });

  // The face they share: a six-sided grille, a painted bar, a mouth down to the splitter and a duct at each side.
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.09], [0.645, 0.09], [0.55, 0.21], [0, 0.235]] });
  b.cut({ ...front, mat: 'Steel', depth: 0, shape: [[0, 0.272], [0.405, 0.272], [0.505, 0.335], [0.535, 0.47], [0.475, 0.538], [0, 0.55]] });
  b.cut({ ...front, on: ['Steel'], mat: 'Dark', depth: 0.055, shape: [[0, 0.285], [0.4, 0.285], [0.492, 0.342], [0.52, 0.466], [0.468, 0.525], [0, 0.537]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.6, 0.29], [0.86, 0.3], [0.86, 0.415], [0.7, 0.425]] });
  // The black below the tail.
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.62, 0.36], [0.5, 0.55], [0, 0.55]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.85, 0.13], [0.85, 0.34], [0.55, 0.34]] });

  const lights = (view: Pick<Cut, 'axis' | 'from' | 'zone'>, mat: Mat, { pockets, lit, over }: Lights) => {
    for (const shape of pockets) b.cut({ ...view, mat: 'Dark', depth: 0.02, shape });
    for (const shape of lit) m.sticker({ ...view, on: ['Dark'], mat, depth: near ? 0.012 : 0.006, shape });
    if (!over) return;
    const above = { axis: 1 as const, zone: (p: P) => p[1] > 0.6 };
    for (const shape of over.pockets) m.sticker({ ...above, on: ['Paint', 'Glass'], mat: 'Dark', depth: 0.006, shape });
    if (near) for (const shape of over.lit) m.sticker({ ...above, on: ['Dark'], mat, depth: 0.006, shape });
  };
  lights(front, 'Headlight', FACES[make].front);
  lights(rear, 'Taillight', FACES[make].rear);

  // Two long vents that open towards the windscreen.
  b.vent([[0.15, 1.5], [0.45, 1.62], [0.61, 0.86], [0.24, 0.92]], 3);

  if (near) {
    // Upright bars in the grille.
    for (const x of [0.05, 0.11, 0.17, 0.23, 0.29, 0.35, 0.41]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.03, shape: [[x, 0.29], [x + 0.014, 0.29], [x + 0.014, 0.525], [x, 0.525]], zone: (p) => p[2] > 2.2 && p[1] > 0.28 && p[1] < 0.54 });
    // The scoop in front of the rear wheel.
    m.inlay({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.595, 0.37], [-0.725, 0.37], [-0.725, 0.7], [-0.6, 0.62]], zone: (p) => p[1] < 0.8 });
    // Two fins on each corner of the nose.
    for (const y of [0.29, 0.4]) m.plate('Trim', [[0.935, y - 0.02, 2.07], [0.967, y - 0.015, 2.03], [0.973, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    fittings(b, { door: { front: 0.52, rear: -0.52, low: 0.4, high: 0.712 }, mirror: 0.32, scoop: true });
  }
  underside(m, detail, { z: -1.82, y: 0.83 });
  const nodes = assemble(m, detail);
  if (make === 'volvo') slash(nodes[0].mesh);
  return nodes;
}

/** Volvo's bar across the grille, behind the badge. It isn't the same on both sides, so it goes on the whole car. */
function slash(m: Mesh) {
  const at = (x: number): P[] => {
    const y = 0.413 + x * 0.27;
    // Just behind the skin of the nose, which bends back from the middle.
    const z = Math.min(2.49 - Math.abs(x) * 0.16, 2.533 - Math.abs(x) * 0.33) - Math.max(0, y - 0.4) * 0.17;
    return [[x, y - 0.016, z], [x, y + 0.016, z], [x, y + 0.016, z - 0.03], [x, y - 0.016, z - 0.03]];
  };
  const xs = [-0.42, -0.24, 0, 0.24, 0.42];
  for (let i = 1; i < xs.length; i++) m.hexa('Steel', [...at(xs[i - 1]), ...at(xs[i])]);
}

export const volvo = (detail: Detail) => sister('volvo', detail);
export const polestar = (detail: Detail) => sister('polestar', detail);
export const lynkCo = (detail: Detail) => sister('lynk-co', detail);
