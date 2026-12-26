import type { Detail, Mat, Node, Pt } from '../mesh';
import { front, rear, StockCar } from './body';

/**
 * The faces, lamps and names of the Stock Cars: today's cars of their makers on the one body, with the car's name across the bumper.
 * From Luke's review: the Charger was right, and the other three had to look like the makers' modern cars. What does that is a
 * line of light in a dark lamp with sharp corners, large dark openings with a mesh, and ducts at the corners.
 */
export function chevrolet(detail: Detail): Node[] {
  // The Camaro SS of 2019 on: one big black face from the bonnet to the lip, slim lamps at its upper ends, and a hook of a duct.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0, 0.279], [0.5, 0.279], [0.47, 0.39], [0.46, 0.455], [0, 0.457]]);
  c.sticker(front, 'Dark', [[0.41, 0.388], [0.64, 0.38], [0.8, 0.409], [0.83, 0.461], [0.71, 0.475], [0.43, 0.455]]);
  // The line of light falls from the grille's upper edge to the foot of the lamp, and runs on to its corner.
  light(c, front, 'Headlight', [[0.4, 0.448], [0.5, 0.438], [0.6, 0.399], [0.782, 0.417], ...(c.near ? [[0.805, 0.454] as Pt] : [])], 0.017);
  if (c.near) for (const [x, y] of [[0.625, 0.438], [0.72, 0.444]]) c.sticker(front, 'Steel', round(x, y, 0.021), ['Dark'], 0.004);
  // The slit in the black under the bonnet, with a bar in it.
  if (c.near) c.sticker(front, 'Trim', [[0, 0.416], [0.4, 0.417], [0.4, 0.425], [0, 0.423]], ['Dark']);
  const lower: Pt[] = [[0, 0.145], [0.52, 0.145], [0.595, 0.177], [0.49, 0.29], [0, 0.29]];
  const rows = [0.145, 0.175, 0.205, 0.233, 0.262, 0.29];
  c.mouth(lower);
  c.mesh(lower, rows, 0.09);
  c.sticker(front, 'Dark', [[0.6, 0.149], [0.79, 0.161], [0.79, 0.203], [0.6, 0.195]]);
  c.sticker(front, 'Dark', [[0.725, 0.177], [0.79, 0.177], [0.8, 0.29], [0.77, 0.29]]);
  if (c.near) light(c, front, 'Headlight', [[0.62, 0.265], [0.745, 0.275]], 0.017, ['Paint']);
  // Two long rings of light in one dark lamp on each side.
  c.sticker(rear, 'Dark', [[0.34, 0.615], [0.8, 0.6], [0.832, 0.648], [0.812, 0.73], [0.74, 0.751], [0.34, 0.738]]);
  for (const [x0, x1] of [[0.365, 0.555], [0.585, 0.795]]) light(c, rear, 'Taillight', [[x1 - 0.03, 0.719], [x0, 0.717], [x0, 0.638], [x1 - 0.02, 0.631], [x1, 0.666], [x1 - 0.03, 0.719]], 0.022);
  return c.finish({ text: 'CAMARO', y: 0.329, height: 0.047, wide: 1.624 });
}

export function ford(detail: Detail): Node[] {
  // The Mustang of 2024 on: square lamps under a straight brow with three bars of light, a wide grille between them, upright ducts.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.485, 0.38], [0.79, 0.399], [0.832, 0.444], [0.815, 0.488], [0.47, 0.467]]);
  light(c, front, 'Headlight', [[0.485, 0.458], [0.805, 0.477]], 0.013);
  for (const x of [0.555, 0.645, 0.735]) c.sticker(front, 'Headlight', [[x, 0.396 + (x - 0.555) * 0.09], [x + 0.03, 0.397 + (x - 0.555) * 0.09], [x + 0.045, 0.452 + (x - 0.555) * 0.08], [x + 0.015, 0.45 + (x - 0.555) * 0.08]], ['Dark']);
  if (c.near) for (const x of [0.61, 0.7]) c.sticker(front, 'Steel', round(x, 0.426 + (x - 0.6) * 0.06, 0.014), ['Dark'], 0.004);
  const upper: Pt[] = [[0, 0.313], [0.37, 0.313], [0.465, 0.367], [0.452, 0.457], [0, 0.462]];
  const rows = [0.313, 0.343, 0.372, 0.401, 0.43, 0.457];
  c.mouth(upper);
  c.mesh(upper, rows, 0.08);
  // The two nostrils of the GT.
  if (c.near) {
    c.sticker(front, 'Trim', [[0.2, 0.356], [0.355, 0.356], [0.395, 0.39], [0.38, 0.429], [0.2, 0.429]], ['Dark'], 0.022);
    c.sticker(front, 'Dark', [[0.216, 0.367], [0.348, 0.367], [0.378, 0.392], [0.367, 0.417], [0.216, 0.417]], ['Trim'], 0.004);
  }
  const lower: Pt[] = [[0, 0.145], [0.5, 0.145], [0.57, 0.181], [0.53, 0.217], [0, 0.217]];
  c.mouth(lower);
  c.mesh(lower, [0.145, 0.181, 0.217], 0.08);
  c.sticker(front, 'Dark', [[0.645, 0.157], [0.79, 0.165], [0.802, 0.344], [0.765, 0.344]]);
  if (c.near) c.sticker(front, 'Trim', [[0.7, 0.161], [0.715, 0.161], [0.79, 0.333], [0.78, 0.34]], ['Dark']);
  // Three bent bars on each side, on a black panel right across the tail.
  c.sticker(rear, 'Dark', [[0, 0.597], [0.79, 0.597], [0.83, 0.648], [0.8, 0.744], [0, 0.753]]);
  for (const x of [0.46, 0.585, 0.71]) light(c, rear, 'Taillight', [[x, 0.615], [x + 0.016, 0.68], [x + 0.004, 0.73]], 0.068);
  return c.finish({ text: 'MUSTANG', y: 0.25, height: 0.045, wide: 1.508 });
}

export function dodge(detail: Detail): Node[] {
  // The Charger: a black band from corner to corner with the lamps in its ends, and a mouth that narrows upwards.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.3, 0.371], [0.68, 0.367], [0.81, 0.398], [0.812, 0.458], [0.68, 0.484], [0.3, 0.46]]);
  // A line of light runs round each lamp like a hook.
  c.sticker(front, 'Headlight', [[0.49, 0.38], [0.68, 0.379], [0.79, 0.404], [0.79, 0.45], [0.68, 0.472], [0.49, 0.46]], ['Dark']);
  if (c.near) {
    c.sticker(front, 'Dark', [[0.48, 0.394], [0.68, 0.393], [0.768, 0.413], [0.768, 0.443], [0.675, 0.46], [0.48, 0.447]], ['Headlight']);
    for (const x of [0.57, 0.685]) c.sticker(front, 'Steel', round(x, 0.426, 0.022), ['Dark'], 0.004);
  }
  c.mouth([[0, 0.372], [0.42, 0.375], [0.42, 0.456], [0, 0.456]], [{ y: 0.396 }, { y: 0.422 }]);
  c.mouth([[0, 0.153], [0.5, 0.153], [0.56, 0.19], [0.42, 0.267], [0, 0.267]], [{ y: 0.181 }, { y: 0.209 }, { y: 0.237 }]);
  c.sticker(front, 'Dark', [[0.66, 0.173], [0.77, 0.181], [0.77, 0.255], [0.7, 0.248]]);
  // One long ring of light right across the tail.
  c.sticker(rear, 'Dark', [[0, 0.588], [0.76, 0.588], [0.82, 0.638], [0.8, 0.717], [0.73, 0.749], [0, 0.749]]);
  c.sticker(rear, 'Taillight', [[0, 0.606], [0.745, 0.606], [0.795, 0.645], [0.778, 0.708], [0.72, 0.73], [0, 0.73]], ['Dark']);
  c.sticker(rear, 'Dark', [[0, 0.634], [0.73, 0.634], [0.758, 0.657], [0.748, 0.692], [0.71, 0.703], [0, 0.703]], ['Taillight']);
  return c.finish({ text: 'CHARGER', y: 0.319, height: 0.05, wide: 1.45 });
}

export function toyota(detail: Detail): Node[] {
  // The Camry of 2025 on: a thin slot between lamps like a C on its side, a mesh that widens down to the lip, and bent corner ducts.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.4, 0.4], [0.63, 0.396], [0.8, 0.429], [0.845, 0.495], [0.77, 0.503], [0.42, 0.434]]);
  light(c, front, 'Headlight', [[0.47, 0.434], [0.77, 0.492], [0.822, 0.486], [0.785, 0.439], [0.64, 0.409]], 0.016);
  if (c.near) for (const [x, y] of [[0.63, 0.436], [0.715, 0.452]]) c.sticker(front, 'Steel', round(x, y, 0.016), ['Dark'], 0.004);
  c.mouth([[0, 0.385], [0.2, 0.386], [0.42, 0.408], [0.42, 0.429], [0, 0.413]], []);
  const mouth: Pt[] = [[0, 0.145], [0.56, 0.145], [0.6, 0.173], [0.47, 0.298], [0, 0.298]];
  const rows = [0.145, 0.177, 0.208, 0.238, 0.268, 0.298];
  c.mouth(mouth);
  c.mesh(mouth, rows, 0.075);
  // The duct at the corner is bent, with three fins in it.
  c.sticker(front, 'Dark', [[0.69, 0.161], [0.79, 0.165], [0.8, 0.256], [0.735, 0.256]]);
  c.sticker(front, 'Dark', [[0.735, 0.256], [0.8, 0.256], [0.806, 0.356], [0.62, 0.325], [0.6, 0.302]]);
  if (c.near) for (const y of [0.198, 0.233, 0.267]) c.sticker(front, 'Trim', [[0.7, y], [0.8, y], [0.8, y + 0.012], [0.7, y + 0.012]], ['Dark']);
  // Lamps that come to a point towards the middle, each with a C of light, and a dark line between them.
  if (c.near) c.sticker(rear, 'Dark', [[0, 0.71], [0.42, 0.707], [0.42, 0.73], [0, 0.733]]);
  c.sticker(rear, 'Dark', [[0.33, 0.707], [0.52, 0.615], [0.825, 0.592], [0.845, 0.648], [0.805, 0.744], [0.4, 0.74]]);
  light(c, rear, 'Taillight', [[0.4, 0.725], [0.785, 0.728], [0.818, 0.652], [0.8, 0.613], [0.54, 0.634], ...(c.near ? [[0.44, 0.683] as Pt] : [])], 0.024);
  return c.finish({ text: 'CAMRY', y: 0.333, height: 0.044, wide: 1.624 });
}

/** A line of light with corners, `wide` across: one piece for each stretch, mitred so that they meet. */
function light(c: StockCar, view: typeof front | typeof rear, mat: Mat, line: Pt[], wide: number, on: Mat[] = ['Dark']): void {
  const [first, last] = [line[0], line[line.length - 1]];
  const ring = first[0] === last[0] && first[1] === last[1];
  const across = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  };
  const sides = line.map(([x, y], i): [Pt, Pt] => {
    const before = i ? across(line[i - 1], line[i]) : ring ? across(line[line.length - 2], line[0]) : undefined;
    const after = i < line.length - 1 ? across(line[i], line[i + 1]) : ring ? across(line[0], line[1]) : undefined;
    const [p, q] = [before ?? after!, after ?? before!];
    const m = wide / 2 / Math.max(0.5, (1 + p[0] * q[0] + p[1] * q[1]) / 2) / 2;
    const [dx, dy] = [(p[0] + q[0]) * m, (p[1] + q[1]) * m];
    return [[x + dx, y + dy], [x - dx, y - dy]];
  });
  for (let i = 1; i < sides.length; i++) c.sticker(view, mat, [sides[i - 1][0], sides[i][0], sides[i][1], sides[i - 1][1]], on);
}

/** A round lamp of six sides. */
const round = (x: number, y: number, r: number): Pt[] => Array.from({ length: 6 }, (_, k): Pt => [x + r * 1.25 * Math.cos((Math.PI * k) / 3), y + r * Math.sin((Math.PI * k) / 3)]);
