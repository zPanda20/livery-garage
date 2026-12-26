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
  c.sticker(front, 'Dark', [[0, 0.33], [0.5, 0.33], [0.47, 0.475], [0.46, 0.56], [0, 0.562]]);
  c.sticker(front, 'Dark', [[0.41, 0.472], [0.64, 0.462], [0.8, 0.5], [0.83, 0.567], [0.71, 0.585], [0.43, 0.56]]);
  // The line of light falls from the grille's upper edge to the foot of the lamp, and runs on to its corner.
  light(c, front, 'Headlight', [[0.4, 0.55], [0.5, 0.537], [0.6, 0.487], [0.782, 0.51], ...(c.near ? [[0.805, 0.558] as Pt] : [])], 0.017);
  if (c.near) for (const [x, y] of [[0.625, 0.537], [0.72, 0.545]]) c.sticker(front, 'Steel', round(x, y, 0.021), ['Dark'], 0.004);
  // The slit in the black under the bonnet, with a bar in it.
  if (c.near) c.sticker(front, 'Trim', [[0, 0.508], [0.4, 0.51], [0.4, 0.52], [0, 0.518]], ['Dark']);
  const lower: Pt[] = [[0, 0.16], [0.52, 0.16], [0.595, 0.2], [0.49, 0.345], [0, 0.345]];
  const rows = [0.16, 0.197, 0.234, 0.271, 0.308, 0.345];
  c.mouth(lower);
  c.mesh(lower, rows, 0.09);
  c.sticker(front, 'Dark', [[0.6, 0.165], [0.79, 0.18], [0.79, 0.232], [0.6, 0.222]]);
  c.sticker(front, 'Dark', [[0.725, 0.2], [0.79, 0.2], [0.8, 0.345], [0.77, 0.345]]);
  if (c.near) light(c, front, 'Headlight', [[0.62, 0.312], [0.745, 0.325]], 0.017, ['Paint']);
  // Two long rings of light in one dark lamp on each side.
  c.sticker(rear, 'Dark', [[0.34, 0.665], [0.8, 0.648], [0.832, 0.7], [0.812, 0.79], [0.74, 0.812], [0.34, 0.798]]);
  for (const [x0, x1] of [[0.365, 0.555], [0.585, 0.795]]) light(c, rear, 'Taillight', [[x1 - 0.03, 0.778], [x0, 0.775], [x0, 0.69], [x1 - 0.02, 0.682], [x1, 0.72], [x1 - 0.03, 0.778]], 0.022);
  return c.finish({ text: 'CAMARO', y: 0.395, height: 0.056, wide: 1.4 });
}

export function ford(detail: Detail): Node[] {
  // The Mustang of 2024 on: square lamps under a straight brow with three bars of light, a wide grille between them, upright ducts.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.485, 0.462], [0.79, 0.487], [0.832, 0.545], [0.815, 0.602], [0.47, 0.575]]);
  light(c, front, 'Headlight', [[0.485, 0.563], [0.805, 0.588]], 0.013);
  for (const x of [0.555, 0.645, 0.735]) c.sticker(front, 'Headlight', [[x, 0.482 + (x - 0.555) * 0.09], [x + 0.03, 0.484 + (x - 0.555) * 0.09], [x + 0.045, 0.555 + (x - 0.555) * 0.08], [x + 0.015, 0.553 + (x - 0.555) * 0.08]], ['Dark']);
  if (c.near) for (const x of [0.61, 0.7]) c.sticker(front, 'Steel', round(x, 0.522 + (x - 0.6) * 0.06, 0.014), ['Dark'], 0.004);
  const upper: Pt[] = [[0, 0.375], [0.37, 0.375], [0.465, 0.445], [0.452, 0.562], [0, 0.568]];
  const rows = [0.375, 0.413, 0.451, 0.489, 0.527, 0.562];
  c.mouth(upper);
  c.mesh(upper, rows, 0.08);
  // The two nostrils of the GT.
  if (c.near) {
    c.sticker(front, 'Trim', [[0.2, 0.43], [0.355, 0.43], [0.395, 0.475], [0.38, 0.525], [0.2, 0.525]], ['Dark'], 0.022);
    c.sticker(front, 'Dark', [[0.216, 0.445], [0.348, 0.445], [0.378, 0.478], [0.367, 0.51], [0.216, 0.51]], ['Trim'], 0.004);
  }
  const lower: Pt[] = [[0, 0.16], [0.5, 0.16], [0.57, 0.205], [0.53, 0.25], [0, 0.25]];
  c.mouth(lower);
  c.mesh(lower, [0.16, 0.205, 0.25], 0.08);
  c.sticker(front, 'Dark', [[0.645, 0.175], [0.79, 0.185], [0.802, 0.415], [0.765, 0.415]]);
  if (c.near) c.sticker(front, 'Trim', [[0.7, 0.18], [0.715, 0.18], [0.79, 0.4], [0.78, 0.41]], ['Dark']);
  // Three bent bars on each side, on a black panel right across the tail.
  c.sticker(rear, 'Dark', [[0, 0.645], [0.79, 0.645], [0.83, 0.7], [0.8, 0.805], [0, 0.815]]);
  for (const x of [0.46, 0.585, 0.71]) light(c, rear, 'Taillight', [[x, 0.665], [x + 0.016, 0.735], [x + 0.004, 0.79]], 0.068);
  return c.finish({ text: 'MUSTANG', y: 0.293, height: 0.054, wide: 1.3 });
}

export function dodge(detail: Detail): Node[] {
  // The Charger: a black band from corner to corner with the lamps in its ends, and a mouth that narrows upwards.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.3, 0.382], [0.68, 0.378], [0.81, 0.411], [0.812, 0.475], [0.68, 0.503], [0.3, 0.477]]);
  // A line of light runs round each lamp like a hook.
  c.sticker(front, 'Headlight', [[0.49, 0.392], [0.68, 0.391], [0.79, 0.418], [0.79, 0.467], [0.68, 0.49], [0.49, 0.477]], ['Dark']);
  if (c.near) {
    c.sticker(front, 'Dark', [[0.48, 0.407], [0.68, 0.406], [0.768, 0.427], [0.768, 0.459], [0.675, 0.477], [0.48, 0.464]], ['Headlight']);
    for (const x of [0.57, 0.685]) c.sticker(front, 'Steel', round(x, 0.441, 0.022), ['Dark'], 0.004);
  }
  c.mouth([[0, 0.384], [0.42, 0.387], [0.42, 0.473], [0, 0.473]], [{ y: 0.409 }, { y: 0.437 }]);
  c.mouth([[0, 0.153], [0.5, 0.153], [0.56, 0.19], [0.42, 0.272], [0, 0.272]], [{ y: 0.181 }, { y: 0.21 }, { y: 0.239 }]);
  c.sticker(front, 'Dark', [[0.66, 0.173], [0.77, 0.181], [0.77, 0.259], [0.7, 0.251]]);
  // One long ring of light right across the tail.
  c.sticker(rear, 'Dark', [[0, 0.61], [0.76, 0.61], [0.82, 0.66], [0.8, 0.739], [0.73, 0.771], [0, 0.771]]);
  c.sticker(rear, 'Taillight', [[0, 0.628], [0.745, 0.628], [0.795, 0.667], [0.778, 0.73], [0.72, 0.752], [0, 0.752]], ['Dark']);
  c.sticker(rear, 'Dark', [[0, 0.656], [0.73, 0.656], [0.758, 0.679], [0.748, 0.714], [0.71, 0.725], [0, 0.725]], ['Taillight']);
  return c.finish({ text: 'CHARGER', y: 0.327, height: 0.05, wide: 1.45 });
}

export function toyota(detail: Detail): Node[] {
  // The Camry of 2025 on: a thin slot between lamps like a C on its side, a mesh that widens down to the lip, and bent corner ducts.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.4, 0.488], [0.63, 0.482], [0.8, 0.525], [0.845, 0.612], [0.77, 0.622], [0.42, 0.532]]);
  light(c, front, 'Headlight', [[0.47, 0.532], [0.77, 0.607], [0.822, 0.6], [0.785, 0.538], [0.64, 0.5]], 0.016);
  if (c.near) for (const [x, y] of [[0.63, 0.535], [0.715, 0.556]]) c.sticker(front, 'Steel', round(x, y, 0.016), ['Dark'], 0.004);
  c.mouth([[0, 0.468], [0.2, 0.47], [0.42, 0.498], [0.42, 0.525], [0, 0.505]], []);
  const mouth: Pt[] = [[0, 0.16], [0.56, 0.16], [0.6, 0.195], [0.47, 0.355], [0, 0.355]];
  const rows = [0.16, 0.199, 0.238, 0.277, 0.316, 0.355];
  c.mouth(mouth);
  c.mesh(mouth, rows, 0.075);
  // The duct at the corner is bent, with three fins in it.
  c.sticker(front, 'Dark', [[0.69, 0.18], [0.79, 0.185], [0.8, 0.3], [0.735, 0.3]]);
  c.sticker(front, 'Dark', [[0.735, 0.3], [0.8, 0.3], [0.806, 0.43], [0.62, 0.39], [0.6, 0.36]]);
  if (c.near) for (const y of [0.225, 0.27, 0.315]) c.sticker(front, 'Trim', [[0.7, y], [0.8, y], [0.8, y + 0.012], [0.7, y + 0.012]], ['Dark']);
  // Lamps that come to a point towards the middle, each with a C of light, and a dark line between them.
  if (c.near) c.sticker(rear, 'Dark', [[0, 0.768], [0.42, 0.765], [0.42, 0.79], [0, 0.793]]);
  c.sticker(rear, 'Dark', [[0.33, 0.765], [0.52, 0.665], [0.825, 0.64], [0.845, 0.7], [0.805, 0.805], [0.4, 0.8]]);
  light(c, rear, 'Taillight', [[0.4, 0.784], [0.785, 0.787], [0.818, 0.705], [0.8, 0.662], [0.54, 0.685], ...(c.near ? [[0.44, 0.738] as Pt] : [])], 0.024);
  return c.finish({ text: 'CAMRY', y: 0.4, height: 0.052, wide: 1.4 });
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
