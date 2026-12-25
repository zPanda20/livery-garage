import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side, stroke } from './views';
import { assemble } from './chassis';
import { inside, joined, ribbon } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/**
 * The Cupra in Class 1 dress, after Luke's sheet: the face of the circled race car (a wide slim grille under a sharp bonnet and
 * lamps drawn as a triangle of light) on the middle of the Dark Rebel: a long roof like an estate's, windows that run to a
 * point, high haunches and a blade that folds out of the door behind the front wheel. The tail is the Dark Rebel's too.
 */
const SPEC: ShellSpec = {
  corner: 0.705,
  lines: {
    crestX: [[1.93, 0.85], [1.62, 0.82], [1.04, 0.79], [0.7, 0.795], [-0.5, 0.8], [-0.95, 0.85], [-1.5, 0.85], [-1.93, 0.83]],
    crestY: [[1.93, 0.752], [1.76, 0.812], [1.62, 0.842], [1.3, 0.844], [1.04, 0.792], [0.2, 0.746], [-0.5, 0.786], [-0.95, 0.892], [-1.2, 0.926], [-1.5, 0.926], [-1.93, 0.874]],
    innerX: [[1.93, 0.42], [1.62, 0.46], [1.3, 0.52], [1.04, 0.59], [0.7, 0.7], [0.4, 0.775], [-0.7, 0.775], [-1.1, 0.72], [-1.6, 0.63], [-1.93, 0.57]],
    innerY: [[1.93, 0.688], [1.62, 0.742], [1.3, 0.77], [1.04, 0.774], [0.7, 0.768], [0.2, 0.764], [-0.58, 0.792], [-1.0, 0.836], [-1.6, 0.862], [-1.93, 0.872]],
    middleY: [[1.93, 0.664], [1.62, 0.706], [1.3, 0.738], [1.04, 0.76], [0.7, 0.774], [-1.0, 0.84], [-1.6, 0.868], [-1.93, 0.884]],
  },
  door: { x: [[1.02, 0.868], [-0.58, 0.882]], y: [[1.02, 0.736], [0.2, 0.724], [-0.58, 0.758]], hem: 0.838 },
  // The bonnet ends in a sharp edge that stands out over the grille; under the grille the chin stands out again.
  nose: [
    [[0, 0.075, 2.42], [0, 0.22, 2.44], [0, 0.375, 2.482], [0, 0.552, 2.492], [0, 0.6, 2.33]],
    [[0.3, 0.075, 2.395], [0.3, 0.22, 2.412], [0.3, 0.375, 2.448], [0.3, 0.55, 2.45], [0.29, 0.61, 2.28]],
    [[0.54, 0.075, 2.33], [0.54, 0.22, 2.345], [0.54, 0.375, 2.365], [0.53, 0.548, 2.33], [0.48, 0.634, 2.17]],
    [[0.82, 0.075, 2.21], [0.82, 0.22, 2.22], [0.82, 0.4, 2.2], [0.8, 0.602, 2.1], [0.76, 0.682, 2.005]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.036], [0.94, 0.648, 1.985], [0.87, 0.722, 1.948]],
  ],
  // The light runs along the sharp edge of the tail, and everything below it falls away towards the black foot.
  tail: [
    [[0, 0.36, -2.06], [0, 0.52, -2.11], [0, 0.69, -2.155], [0, 0.812, -2.215], [0, 0.905, -2.1]],
    [[0.34, 0.36, -2.05], [0.34, 0.52, -2.105], [0.34, 0.69, -2.145], [0.34, 0.812, -2.202], [0.34, 0.902, -2.09]],
    [[0.62, 0.36, -2.035], [0.62, 0.52, -2.085], [0.62, 0.69, -2.115], [0.62, 0.812, -2.165], [0.6, 0.896, -2.06]],
    [[0.85, 0.14, -2.0], [0.85, 0.52, -2.045], [0.85, 0.69, -2.05], [0.845, 0.808, -2.075], [0.79, 0.884, -2.005]],
    [[0.95, 0.13, -1.97], [0.95, 0.5, -1.99], [0.95, 0.68, -1.98], [0.94, 0.8, -1.985], [0.875, 0.862, -1.955]],
  ],
  // Hardly lower at the rear wheels than over the driver, then cut off for a steep rear window.
  roof: [
    [0.06, 0.585, 1.076, 1.11],
    [-0.34, 0.605, 1.11, 1.147],
    [-0.8, 0.592, 1.1, 1.146],
    [-1.2, 0.558, 1.07, 1.126],
    [-1.54, 0.515, 1.032, 1.092],
    [-1.92, 0.45, 0.894, 0.912],
  ],
  screen: { foot: [[0, 0.774, 0.88], [0.4, 0.77, 0.82], [0.72, 0.745, 0.6]], pillar: 0.42 },
  hidden: [0.58, -1.0],
};

export function cupra(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.765 && p[0] < 0.785;
  const low = (p: P) => p[1] < 0.8;

  // One long line of windows. Its lower edge climbs until it meets the roof far behind the door.
  b.windscreen();
  b.glass({ ...side, shape: [[0.45, 0.784], [0.03, 1.052], [-0.34, 1.086], [-0.5, 1.084], [-0.56, 0.808]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.61, 0.814], [-0.552, 1.082], [-0.82, 1.074], [-1.16, 1.044], [-1.42, 0.998], [-1.12, 0.888]], zone: inCabin });
  // The rear window, black round the corner of the pillar too.
  b.glass({ axis: 1, shape: [[0, -1.57], [0.5, -1.57], [0.435, -1.88], [0, -1.89]], zone: (p) => p[1] > 0.88 && p[0] < 0.54 });
  b.glass({ ...side, shape: [[-1.56, 1.01], [-1.56, 0.925], [-1.84, 0.9], [-1.86, 0.91]], zone: (p) => p[1] > 0.87 && p[0] < 0.62 });

  // The face: the slim grille right under the bonnet, wider at the top, and below a painted bar the mouth that opens towards the splitter.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0, 0.374], [0.3, 0.374], [0.345, 0.398], [0.45, 0.541], [0, 0.543]] });
  b.cut({ ...front, mat: 'Dark', depth: 0.1, shape: [[0, 0.085], [0.56, 0.085], [0.385, 0.318], [0.31, 0.334], [0, 0.326]] });
  // The cheek folds in beside the mouth: a black wedge that points at the grille.
  b.cut({ ...front, mat: 'Dark', depth: 0.05, shape: [[0.475, 0.362], [0.63, 0.272], [0.9, 0.272], [0.93, 0.35]] });
  // The lamps: a triangle that points at the badge, its outer corner high on the wing. The light runs round that corner.
  b.cut({ ...front, mat: 'Dark', depth: 0.03, shape: [[0.475, 0.528], [0.545, 0.482], [0.835, 0.478], [0.945, 0.668], [0.9, 0.67]] });
  const light = (shapes: Pt[][], proud = 0.022) => inside(b, front, 'Headlight', shapes, proud);
  light([[[0.665, 0.576], [0.9, 0.645], [0.945, 0.668], [0.9, 0.668], [0.665, 0.598]]]);
  light([[[0.8, 0.486], [0.832, 0.486], [0.94, 0.664], [0.9, 0.655]]]);
  light([[[0.66, 0.488], [0.832, 0.486], [0.825, 0.508], [0.63, 0.51]]]);
  if (near) light([[[0.63, 0.51], [0.66, 0.51], [0.69, 0.583], [0.665, 0.58]]], 0.016);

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

  // The Dark Rebel's black hollow in front of the rear wheel.
  b.cut({ ...side, mat: 'Dark', depth: 0.05, shape: [[-0.3, 0.37], [-0.73, 0.37], [-0.73, 0.7], [-0.655, 0.67], [-0.56, 0.56]], zone: low });

  // Between the points a black hollow, so that they stand clear of the door.
  b.cut({ ...side, mat: 'Dark', depth: 0.04, shape: [[0.8, 0.52], [0.34, 0.612], [0.1, 0.405]], zone: (p) => low(p) && p[0] < 0.884 });
  // The blade behind the front wheel: it stands out as far as the arch and runs back into the door in two points, one low and one high.
  const blade = (top: Pt, fold: Pt, foot: Pt, tip: Pt, out: number) => {
    const at = ([z, y]: Pt, x: number): P => [x, y, z];
    const [a, f, c, t] = [at(top, 0.88), at(fold, out), at(foot, 0.85), at(tip, 0.858)];
    m.tri('Paint', a, f, t, { dir: [1, 0.2, 0] });
    m.tri('Paint', f, c, t, { dir: [1, -0.2, 0] });
    m.tri('Dark', a, f, c, { dir: [0, 0, 1] });
  };
  blade([0.93, 0.68], [0.93, 0.625], [0.93, 0.5], [0.28, 0.635], 0.94);
  blade([0.93, 0.6], [0.93, 0.45], [0.93, 0.355], [-0.02, 0.365], 0.955);

  if (near) {
    // Fine slats in the grille, the radiators and the post in the mouth, and its struts.
    for (const y of [0.41, 0.443, 0.476, 0.509]) m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.025, shape: [[0, y], [0.33 + (y - 0.422) * 0.7, y], [0.334 + (y - 0.422) * 0.7, y + 0.009], [0, y + 0.009]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: 0.04, shape: [[0.06, 0.1], [0.27, 0.1], [0.27, 0.3], [0.06, 0.3]] });
    m.sticker({ ...front, on: ['Dark'], mat: 'Paint', depth: 0.09, shape: [[0, 0.085], [0.02, 0.085], [0.035, 0.328], [0, 0.328]] });
    // Lenses towards the point of the lamp.
    inside(b, front, 'Headlight', [[[0.517, 0.51], [0.545, 0.502], [0.568, 0.54], [0.54, 0.542]], [[0.572, 0.5], [0.608, 0.498], [0.632, 0.55], [0.597, 0.547]]], 0.012);
    // The end of the roof is a spoiler that hangs far out over the rear window.
    const lip: P[] = [[0, 1.11, -1.42], [0.345, 1.096, -1.42], [0.53, 1.054, -1.42], [0.5, 1.03, -1.72], [0.32, 1.07, -1.76], [0, 1.084, -1.77]];
    for (const part of [[0, 1, 4, 5], [1, 2, 3, 4]]) m.plate('Paint', part.map((i) => lip[i]), [0, -0.014, 0]);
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
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.925, y - 0.03, 2.09], [0.965, y - 0.025, 2.05], [0.972, y + 0.045, 1.88], [0.95, y + 0.045, 1.88]], [0, 0.014, 0]);
    fittings(b, { door: { front: 0.6, rear: -0.52, low: 0.4, high: 0.712 }, mirror: 0.42 });
  }
  underside(m, detail, { z: -1.94, y: 0.88 });
  return assemble(m, detail);
}
