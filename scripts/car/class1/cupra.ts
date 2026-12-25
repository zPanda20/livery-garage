import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Cupra in Class 1 dress, after Luke's sheet: the face of the circled race car (a wide slim grille under a sharp bonnet and
 * lamps drawn as a triangle of light) on the middle of the Dark Rebel: a roof in one falling bow, windows that run to a
 * point, high haunches and a door whose lower half folds out towards the front wheel. The tail is the Dark Rebel's too.
 */
const SPEC: ShellSpec = {
  corner: 0.645,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.82], [1.04, 0.79], [0.7, 0.795], [-0.5, 0.8], [-0.95, 0.85], [-1.5, 0.85], [-1.93, 0.83]],
    crestY: [[1.93, 0.676], [1.76, 0.78], [1.62, 0.812], [1.3, 0.816], [1.04, 0.778], [0.2, 0.744], [-0.5, 0.782], [-0.95, 0.876], [-1.2, 0.904], [-1.5, 0.904], [-1.93, 0.868]],
    innerX: [[1.93, 0.42], [1.62, 0.46], [1.3, 0.52], [1.04, 0.59], [0.7, 0.7], [0.4, 0.775], [-0.7, 0.77], [-1.1, 0.69], [-1.6, 0.58], [-1.93, 0.53]],
    innerY: [[1.93, 0.61], [1.62, 0.692], [1.3, 0.736], [1.04, 0.756], [0.7, 0.762], [0.2, 0.762], [-0.58, 0.79], [-1.0, 0.826], [-1.6, 0.85], [-1.93, 0.866]],
    middleY: [[1.93, 0.596], [1.62, 0.664], [1.3, 0.71], [1.04, 0.744], [0.7, 0.77], [-1.0, 0.832], [-1.6, 0.856], [-1.93, 0.878]],
  },
  door: { x: [[1.02, 0.868], [-0.58, 0.882]], y: [[1.02, 0.736], [0.2, 0.724], [-0.58, 0.758]], hem: 0.838 },
  // The bonnet ends in a sharp edge that stands out over the grille; under the grille the chin stands out again.
  nose: [
    [[0, 0.075, 2.42], [0, 0.2, 2.44], [0, 0.328, 2.48], [0, 0.496, 2.49], [0, 0.54, 2.33]],
    [[0.3, 0.075, 2.39], [0.3, 0.2, 2.408], [0.3, 0.328, 2.444], [0.3, 0.494, 2.444], [0.29, 0.55, 2.27]],
    [[0.54, 0.075, 2.315], [0.54, 0.2, 2.33], [0.54, 0.328, 2.348], [0.53, 0.49, 2.312], [0.48, 0.568, 2.15]],
    [[0.82, 0.075, 2.195], [0.82, 0.2, 2.205], [0.82, 0.355, 2.18], [0.8, 0.542, 2.08], [0.76, 0.612, 1.995]],
    [[0.95, 0.075, 2.045], [0.95, 0.2, 2.045], [0.95, 0.37, 2.03], [0.94, 0.588, 1.98], [0.87, 0.655, 1.946]],
  ],
  // The light runs along the sharp edge of the tail, and everything below it falls away towards the black foot.
  tail: [
    [[0, 0.36, -2.06], [0, 0.52, -2.11], [0, 0.69, -2.155], [0, 0.812, -2.215], [0, 0.905, -2.1]],
    [[0.34, 0.36, -2.05], [0.34, 0.52, -2.105], [0.34, 0.69, -2.145], [0.34, 0.812, -2.202], [0.34, 0.902, -2.09]],
    [[0.62, 0.36, -2.035], [0.62, 0.52, -2.085], [0.62, 0.69, -2.115], [0.62, 0.812, -2.165], [0.6, 0.896, -2.06]],
    [[0.85, 0.14, -2.0], [0.85, 0.52, -2.045], [0.85, 0.69, -2.05], [0.845, 0.808, -2.075], [0.79, 0.884, -2.005]],
    [[0.95, 0.13, -1.97], [0.95, 0.5, -1.99], [0.95, 0.68, -1.98], [0.94, 0.8, -1.985], [0.875, 0.862, -1.955]],
  ],
  // One bow that falls from the middle of the door on, to a rear window that starts late.
  roof: [
    [0.06, 0.585, 1.076, 1.11],
    [-0.28, 0.605, 1.11, 1.147],
    [-0.66, 0.585, 1.092, 1.136],
    [-1.04, 0.54, 1.038, 1.09],
    [-1.4, 0.485, 0.97, 1.022],
    [-1.86, 0.42, 0.872, 0.89],
  ],
  screen: { foot: [[0, 0.774, 0.88], [0.4, 0.77, 0.82], [0.72, 0.745, 0.6]], pillar: 0.42 },
  hidden: [0.58, -1.0],
};

export function cupra(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // One line of windows. Its lower edge climbs until it meets the falling roof.
  b.windscreen();
  b.glass({ ...side, shape: [[0.45, 0.784], [0.03, 1.052], [-0.3, 1.084], [-0.48, 1.077], [-0.56, 0.808]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.61, 0.814], [-0.532, 1.073], [-0.72, 1.058], [-1.02, 1.01], [-1.26, 0.955], [-1.02, 0.862]], zone: inCabin });
  b.glass({ axis: 1, shape: [[0, -1.42], [0.47, -1.44], [0.4, -1.8], [0, -1.82]], zone: (p) => p[1] > 0.875 && p[0] < 0.54 });

  // The face: the slim grille right under the bonnet, wider at the top, and below a painted bar the mouth that opens towards the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.344], [0.3, 0.344], [0.34, 0.364], [0.43, 0.484], [0, 0.487]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.085], [0.55, 0.085], [0.39, 0.288], [0.31, 0.306], [0, 0.298]] });
  // The cheek folds in beside the mouth: a black wedge that points at the grille.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.49, 0.326], [0.64, 0.266], [0.9, 0.266], [0.93, 0.322]] });
  // The lamps: a thin point that starts beside the grille, and at its end a closed triangle of light with its lower corner well
  // inside the upper one.
  const [point, apex, high, foot]: Pt[] = [[0.455, 0.448], [0.6, 0.499], [0.94, 0.588], [0.8, 0.438]];
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.44, 0.443], [0.5, 0.424], [0.812, 0.424], [0.95, 0.592], [0.92, 0.6], [0.6, 0.514]] });
  const light = (shapes: Pt[][], proud = 0.022) => inside(b, front, 'Headlight', shapes, proud);
  const between = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const heart: Pt = [(apex[0] + high[0] + foot[0]) / 3, (apex[1] + high[1] + foot[1]) / 3];
  // The triangle's three sides, each cut to the corners.
  const corners = [apex, high, foot];
  for (const k of [0, 1, 2]) {
    const [p, q] = [corners[k], corners[(k + 1) % 3]];
    light([[p, q, between(q, heart, 0.36), between(p, heart, 0.36)]]);
  }
  light([[point, [0.5, 0.45], [0.625, 0.492], apex]], 0.018);

  // The tail: one line of light along the edge that dips into a V round the badge, and at each end a fan of thin lines.
  b.cut({ ...rear, mat: 'Dark', depth: 0.012, shape: [[0, 0.69], [0.015, 0.69], [0.13, 0.806], [0, 0.806]] });
  joined(b, { ...rear, mat: 'Dark', depth: 0.012 }, [[[0.121, 0.782], [0.45, 0.782], [0.45, 0.806], [0.13, 0.806]], [[0.45, 0.782], [0.925, 0.69], [0.945, 0.7], [0.94, 0.8], [0.45, 0.806]]], 0, [0.45]);
  const red = (shapes: Pt[][]) => inside(b, rear, 'Taillight', shapes, 0.016);
  red([[[0.11, 0.784], [0.6, 0.782], [0.6, 0.803], [0.12, 0.803]], [[0.6, 0.782], [0.938, 0.776], [0.936, 0.798], [0.6, 0.803]]]);
  red([[[0, 0.693], [0.013, 0.693], [0.126, 0.803], [0.098, 0.803], [0, 0.712]]]);
  if (near) red([ribbon([[0.62, 0.765], [0.938, 0.75]], 0.014), ribbon([[0.71, 0.745], [0.94, 0.728]], 0.014), ribbon([[0.8, 0.726], [0.94, 0.706]], 0.013)].flat());
  else red([[[0.7, 0.745], [0.93, 0.7], [0.935, 0.73], [0.7, 0.758]]]);

  // Below it the paint ends in a black foot with a pod on each side, split by a painted strut in the middle.
  b.cut({ ...rear, mat: 'Dark', depth: 0.06, shape: [[0.035, 0.36], [0.845, 0.36], [0.845, 0.46], [0.42, 0.532], [0.11, 0.57]] });
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.84, 0.13], [0.84, 0.34], [0.55, 0.34]] });
  // A slit at the corner, where the bumper ends in an edge.
  b.cut({ ...rear, mat: 'Dark', depth: 0.05, shape: [[0.875, 0.39], [0.925, 0.39], [0.938, 0.65], [0.912, 0.65]] });

  // Two vents in line with the corners of the grille.
  b.vent([[0.14, 1.5], [0.4, 1.58], [0.55, 0.96], [0.2, 1.02]], 2);

  // The door, as on the Dark Rebel: a panel comes out of the arch behind the front wheel and folds back into the door, and where it
  // ends the black hollow in front of the rear wheel begins, on the same slant.
  const [start, end, hem]: [Pt, Pt, Pt] = [[0.98, 0.6], [-0.56, 0.575], [0.06, 0.353]];
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[hem[0], 0.365], [-0.73, 0.365], [-0.73, 0.69], [-0.66, 0.665], end], zone: low });
  const edge: P = [0.868, end[1], end[0]];
  const fold: P = [0.918, start[1], start[0]];
  const sill: P = [0.848, 0.353, start[0]];
  const brow: P = [0.868, 0.7, start[0]];
  m.tri('Paint', brow, fold, edge, { dir: [1, 0.4, 0] });
  m.face('Paint', [fold, sill, [0.843, hem[1], hem[0]], edge], { dir: [1, -0.4, 0] });
  m.face('Dark', [brow, fold, sill, [0.8, 0.5, start[0]]], { dir: [0, 0, 1] });

  if (near) {
    // Fine slats in the grille, the radiators and the post in the mouth, and its struts.
    for (const y of [0.37, 0.398, 0.426, 0.454]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.025, shape: [[0, y], [0.32 + (y - 0.37) * 0.7, y], [0.324 + (y - 0.37) * 0.7, y + 0.009], [0, y + 0.009]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0.06, 0.1], [0.27, 0.1], [0.27, 0.27], [0.06, 0.27]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Paint', depth: 0.09, shape: [[0, 0.085], [0.02, 0.085], [0.035, 0.3], [0, 0.3]] });
    // The lens inside the point.
    inside(b, front, 'Steel', [[[0.51, 0.434], [0.6, 0.434], [0.64, 0.476], [0.52, 0.443]]], 0.01);
    // A small spoiler over the rear window, in line with the roof.
    const lip: P[] = [[0, 1.044, -1.3], [0.31, 1.03, -1.3], [0.49, 0.99, -1.3], [0.462, 0.968, -1.53], [0.3, 1.0, -1.555], [0, 1.013, -1.56]];
    for (const part of [[0, 1, 4, 5], [1, 2, 3, 4]]) m.plate('Paint', part.map((i) => lip[i]), [0, -0.012, 0]);
    // The pods: angular black boxes that stand out of the foot.
    const pod = (z: number): P[] => [[0.13, 0.355, z], [0.82, 0.355, z + 0.05], [0.79, 0.43, z + 0.05], [0.64, 0.478, z + 0.03], [0.17, 0.478, z]];
    const [outer, root] = [pod(-2.185), pod(-2.03)];
    for (let k = 1; k < 5; k++) m.face('Trim', [outer[k], outer[(k + 1) % 5], root[(k + 1) % 5], root[k]], { from: [0.48, 0.41, -2.1] });
    m.face('Trim', outer, { dir: [0, 0, -1] });
    m.sticker({ ...rear, on: ['Trim'], mat: 'Dark', depth: 0.003, shape: [[0.42, 0.365], [0.72, 0.365], [0.69, 0.42], [0.47, 0.42]] });
    // The rain light in the strut.
    m.sticker({ ...rear, on: ['Paint'], mat: 'Taillight', depth: 0.004, shape: [[0, 0.4], [0.008, 0.4], [0.012, 0.52], [0, 0.52]] });
    for (const [p, q] of [[[0.6, 0.812], [0.6, 0.9]]] as [Pt, Pt][]) m.sticker({ ...rear, on: ['Paint'], mat: 'Dark', depth: 0.003, shape: stroke(p, q, 0.008) });
    // The two big fins on each corner of the nose.
    for (const y of [0.29, 0.42]) m.plate('Trim', [[0.925, y - 0.03, 2.09], [0.965, y - 0.025, 2.05], [0.972, y + 0.045, 1.88], [0.95, y + 0.045, 1.88]], [0, 0.014, 0]);
    fittings(b, { door: { front: 0.6, rear: -0.52, low: 0.4, high: 0.712 }, mirror: 0.42 });
  }
  underside(m, detail, { z: -1.94, y: 0.88 });
  return assemble(m, detail);
}
