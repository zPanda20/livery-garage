import type { Detail, Node, P, Pt } from '../mesh';
import { front, rear, side } from './views';
import { assemble } from './chassis';
import { inside, joined, pipe } from './drawing';
import { fittings } from './fittings';
import { Shell, underside, type ShellSpec } from './shell';

/** The W1 in Class 1 dress: a low nose between round wings, a drop-shaped cabin far forward, and a haunch that reaches over the door like a hook. */
const SPEC: ShellSpec = {
  corner: 0.735,
  lines: {
    crestX: [[1.93, 0.84], [1.62, 0.81], [1.3, 0.8], [1.04, 0.79], [0.6, 0.8], [-0.4, 0.82], [-0.95, 0.83], [-1.5, 0.83], [-1.93, 0.82]],
    crestY: [[1.93, 0.79], [1.76, 0.848], [1.62, 0.87], [1.3, 0.866], [1.04, 0.8], [0.6, 0.746], [0.1, 0.742], [-0.4, 0.8], [-0.74, 0.88], [-0.95, 0.918], [-1.2, 0.936], [-1.5, 0.928], [-1.93, 0.88]],
    innerX: [[1.93, 0.48], [1.62, 0.5], [1.3, 0.56], [1.04, 0.66], [0.82, 0.74], [0.4, 0.775], [-0.2, 0.765], [-0.74, 0.68], [-1.2, 0.56], [-1.93, 0.42]],
    innerY: [[1.93, 0.6], [1.62, 0.674], [1.3, 0.724], [1.04, 0.742], [0.8, 0.742], [0.2, 0.748], [-0.4, 0.784], [-0.74, 0.806], [-1.2, 0.82], [-1.93, 0.846]],
    middleY: [[1.93, 0.622], [1.62, 0.7], [1.3, 0.754], [1.04, 0.77], [0.8, 0.775], [-1.0, 0.82], [-1.93, 0.856]],
  },
  door: { x: [[1.02, 0.872], [-0.58, 0.872]], y: [[1.02, 0.734], [0.2, 0.716], [-0.58, 0.758]], hem: 0.836 },
  // A nose that comes to a low point, and swept corners.
  nose: [
    [[0, 0.075, 2.4], [0, 0.17, 2.44], [0, 0.3, 2.47], [0, 0.42, 2.496], [0, 0.54, 2.26]],
    [[0.3, 0.075, 2.37], [0.3, 0.17, 2.4], [0.3, 0.3, 2.43], [0.3, 0.42, 2.445], [0.28, 0.55, 2.2]],
    [[0.58, 0.075, 2.28], [0.58, 0.18, 2.31], [0.58, 0.32, 2.32], [0.58, 0.455, 2.31], [0.52, 0.61, 2.07]],
    [[0.83, 0.075, 2.16], [0.83, 0.2, 2.175], [0.83, 0.38, 2.165], [0.82, 0.56, 2.1], [0.75, 0.732, 1.965]],
    [[0.95, 0.075, 2.05], [0.95, 0.22, 2.05], [0.95, 0.42, 2.035], [0.94, 0.655, 1.985], [0.86, 0.762, 1.942]],
  ],
  // The haunches run out in two points; everything between them is open.
  tail: [
    [[0, 0.36, -2.1], [0, 0.5, -2.13], [0, 0.66, -2.13], [0, 0.79, -2.09], [0, 0.875, -2.15]],
    [[0.34, 0.36, -2.1], [0.34, 0.5, -2.13], [0.34, 0.66, -2.13], [0.34, 0.79, -2.09], [0.34, 0.875, -2.145]],
    [[0.6, 0.36, -2.09], [0.6, 0.5, -2.15], [0.6, 0.65, -2.17], [0.6, 0.79, -2.1], [0.58, 0.88, -2.13]],
    [[0.84, 0.14, -2.04], [0.84, 0.49, -2.085], [0.84, 0.65, -2.095], [0.83, 0.79, -2.03], [0.77, 0.882, -2.05]],
    [[0.95, 0.13, -1.985], [0.95, 0.48, -1.995], [0.95, 0.65, -1.99], [0.93, 0.785, -1.96], [0.85, 0.87, -1.965]],
  ],
  roof: [
    [0.24, 0.56, 1.062, 1.092],
    [-0.06, 0.575, 1.096, 1.131],
    [-0.45, 0.545, 1.078, 1.121],
    [-0.9, 0.46, 1.006, 1.056],
    [-1.38, 0.35, 0.92, 0.962],
    [-1.84, 0.24, 0.836, 0.846],
  ],
  screen: { foot: [[0, 0.776, 1.13], [0.4, 0.768, 1.04], [0.72, 0.744, 0.78]], pillar: 0.6 },
  hidden: [0.78, -1.0],
};

/** The haunch's front edge [z, y], from the shoulder down to the point on the sill. */
const HOOK: Pt[] = [[-0.6, 0.7], [-0.5, 0.6], [-0.32, 0.5], [-0.08, 0.425], [0.2, 0.362]];

/** The haunch reaches over the door: a skin of paint in front of the rear arch, that stands out from the opening under it. */
function hook({ m, near }: Shell) {
  const out = (z: number) => 0.888 + 0.076 * Math.min(1, Math.max(0, (0.2 - z) / 0.9)) ** 0.8;
  const [edge, foot] = [near ? HOOK : HOOK.filter((_, i) => i % 2 === 0), 0.355];
  const top = edge.map(([z, y]): P => [out(z), y, z]);
  const low = edge.map(([z]): P => [out(z) + 0.004, foot, z]);
  const back: P[] = [[0.966, 0.7, -0.76], [0.973, foot, -0.76]];
  m.face('Paint', [top[0], back[0], back[1], low[0]], { dir: [1, 0, 0] });
  for (let i = 1; i < edge.length; i++) {
    m.face('Paint', [top[i - 1], top[i], low[i], low[i - 1]], { dir: [1, 0, 0] });
    const deep = ([, y, z]: P): P => [0.8, y, z];
    m.face('Dark', [top[i - 1], top[i], deep(top[i]), deep(top[i - 1])], { dir: [0, 0.6, 1] });
  }
}

export function mclaren(detail: Detail): Node[] {
  const b = new Shell(SPEC, detail);
  const { m, near } = b;
  const inCabin = (p: P) => p[1] > 0.745 && p[0] < 0.79;
  const low = (p: P) => p[1] < 0.8;
  // Roof and pillars are one dark drop that runs down between the haunches to the open tail.
  const drop: Pt[][] = [
    [[0, 1.14], [0.5, 1.02], [0.735, 0.82], [0.772, 0.4], [0.758, -0.2], [0.67, -0.74], [0, -0.74]],
    [[0, -0.74], [0.67, -0.74], [0.545, -1.2], [0, -1.2]],
    [[0, -1.2], [0.545, -1.2], [0.41, -1.93], [0, -1.93]],
    [[0, -1.93], [0.41, -1.93], [0.41, -2.2], [0, -2.2]],
  ];
  if (near) for (const shape of drop) m.inlay({ axis: 1, mat: 'Paint2', depth: 0, shape, zone: (p) => p[1] > 0.765 });
  else for (const t of m.tris) if (t.mat === 'Paint' && t.p.every((p) => p[0] < 0.78 && p[1] > 0.72 && p[2] < 1.14 && p[2] > -1.9) && t.p.some((p) => p[1] > 0.9 && p[0] < 0.6)) t.mat = 'Paint2';
  b.windscreen();
  b.glass({ ...side, shape: [[0.63, 0.778], [0.2, 1.038], [-0.08, 1.072], [-0.26, 1.066], [-0.36, 0.804]], zone: inCabin });
  b.glass({ ...side, shape: [[-0.42, 0.812], [-0.32, 1.06], [-0.52, 1.05], [-0.86, 0.96], [-0.8, 0.88]], zone: inCabin });

  // The nose: a wide low mouth.
  b.cut({ ...front, mat: 'Dark', depth: 0.09, shape: [[0, 0.09], [0.6, 0.09], [0.545, 0.21], [0.4, 0.325], [0, 0.34]] });
  // The lamps have the shape of McLaren's own sign: a point inside, round at the outer end, and a tail that swings back under.
  joined(b, { ...front, mat: 'Dark', depth: 0.03 }, [
    [[0.36, 0.452], [0.6, 0.468], [0.79, 0.52], [0.79, 0.655], [0.6, 0.575]],
    [[0.79, 0.4], [0.89, 0.49], [0.935, 0.6], [0.92, 0.665], [0.87, 0.683], [0.79, 0.655]],
    [[0.53, 0.262], [0.66, 0.268], [0.79, 0.4], [0.79, 0.522], [0.665, 0.435]],
  ], 0, [0.79]);
  inside(b, front, 'Headlight', [[[0.4, 0.456], [0.6, 0.475], [0.6, 0.494], [0.42, 0.468]], [[0.6, 0.475], [0.78, 0.524], [0.77, 0.542], [0.6, 0.494]], [[0.78, 0.524], [0.9, 0.62], [0.88, 0.636], [0.77, 0.542]]], 0.02);

  m.inlay({ ...rear, mat: 'Paint2', depth: 0, shape: [[0, 0.8], [0.41, 0.8], [0.41, 0.93], [0, 0.93]] });
  // The tail: open and black between the haunches, which run inwards to a point under a thin line of light.
  joined(b, { ...rear, mat: 'Dark', wall: 'Dark', depth: 0.06 }, [
    [[0, 0.5], [0.42, 0.5], [0.42, 0.835], [0, 0.835]],
    [[0.42, 0.5], [0.52, 0.5], [0.42, 0.64]],
    [[0.42, 0.64], [0.935, 0.71], [0.925, 0.77], [0.8, 0.835], [0.42, 0.835]],
  ], 0, [0.42]);
  inside(b, rear, 'Taillight', [[[0.43, 0.648], [0.93, 0.716], [0.93, 0.737], [0.43, 0.664]], [[0.9, 0.735], [0.93, 0.735], [0.8, 0.832], [0.775, 0.828]]], 0.045);
  b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0, 0.36], [0.92, 0.36], [0.94, 0.45], [0.52, 0.5], [0, 0.5]] });
  if (near) b.cut({ ...rear, mat: 'Trim', depth: 0.03, shape: [[0.55, 0.13], [0.835, 0.13], [0.835, 0.34], [0.55, 0.34]] });

  // One wide opening in the middle of the bonnet, and a slot on each side of it.
  b.vent([[0, 1.94], [0.4, 1.68], [0.34, 1.46], [0, 1.4]], 1);

  // The side: a dark lower door, and the deep opening between the door and the haunch.
  m.inlay({ ...side, mat: 'Paint2', depth: 0, shape: [[0.96, 0.35], [0.96, 0.555], [0.62, 0.612], [-0.62, 0.632], [-0.62, 0.35]], zone: low });
  joined(b, { ...side, mat: 'Dark', wall: 'Dark', depth: 0.09 }, [
    [[-0.1, 0.628], [-0.27, 0.6], [-0.575, 0.6], [-0.575, 0.712], [-0.36, 0.692]],
    [[-0.27, 0.6], [-0.22, 0.5], [-0.575, 0.5], [-0.575, 0.6]],
    [[-0.22, 0.5], [0.14, 0.362], [-0.575, 0.362], [-0.575, 0.5]],
  ].map((s) => s as Pt[]), 1, [0.6, 0.5]);
  hook(b);

  if (near) {
    // Lens and points of light in the lamps.
    inside(b, front, 'Glass', [[[0.6, 0.505], [0.76, 0.548], [0.87, 0.64], [0.85, 0.66], [0.78, 0.635], [0.62, 0.565]]], 0.012);
    for (const [x, y] of [[0.69, 0.555], [0.77, 0.59]]) m.sticker({ ...front, on: ['Glass'], mat: 'Headlight', depth: 0.008, zone: (p) => p[2] > 1.9 && p[1] < 0.7, shape: [[x, y], [x + 0.05, y + 0.017], [x + 0.046, y + 0.046], [x + 0.004, y + 0.03]] });
    // Two pipes high in the middle, and bars across the opening.
    for (const y of [0.56, 0.61, 0.76]) inside(b, rear, 'Trim', [[[0, y], [0.42, y], [0.42, y + 0.012], [0, y + 0.012]]], 0.03);
    pipe(b, 0.075, 0.69, -2.16, 0.055);
    for (const y of [0.29, 0.44]) m.plate('Trim', [[0.935, y - 0.02, 2.06], [0.965, y - 0.015, 2.02], [0.972, y + 0.035, 1.9], [0.955, y + 0.035, 1.9]], [0, 0.012, 0]);
    // Posts in the mouth.
    inside(b, front, 'Trim', [[[0.3, 0.092], [0.32, 0.092], [0.36, 0.32], [0.34, 0.32]], [[0, 0.2], [0.56, 0.2], [0.55, 0.214], [0, 0.214]]], 0.05);
    fittings(b, { door: { front: 0.74, rear: 0.16, low: 0.4, high: 0.7 }, mirror: 0.5, scoop: true });
  }
  underside(m, detail, { z: -1.8, y: 0.85 });
  return assemble(m, detail);
}
