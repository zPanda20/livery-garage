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

export function honda(detail: Detail): Node[] {
  // The Accord of 2023 on: an upright mesh between slim lamps with a line of light along their brow, and one red line across the tail.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.45, 0.4], [0.62, 0.392], [0.8, 0.413], [0.838, 0.462], [0.72, 0.478], [0.44, 0.452]]);
  light(c, front, 'Headlight', [[0.45, 0.443], [0.72, 0.466], [0.82, 0.455]], 0.015);
  if (c.near) for (const [x, y] of [[0.57, 0.421], [0.655, 0.426], [0.74, 0.433]]) c.sticker(front, 'Steel', round(x, y, 0.015), ['Dark'], 0.004);
  const upper: Pt[] = [[0, 0.262], [0.375, 0.262], [0.425, 0.31], [0.4, 0.442], [0, 0.45]];
  c.mouth(upper);
  c.mesh(upper, [0.262, 0.299, 0.336, 0.373, 0.41, 0.443], 0.07);
  c.mouth([[0, 0.145], [0.55, 0.145], [0.61, 0.175], [0.57, 0.196], [0, 0.196]], [{ y: 0.167 }]);
  c.sticker(front, 'Dark', [[0.7, 0.155], [0.79, 0.163], [0.798, 0.31], [0.77, 0.31]]);
  c.sticker(rear, 'Dark', [[0, 0.625], [0.47, 0.625], [0.47, 0.693], [0, 0.69]]);
  c.sticker(rear, 'Dark', [[0.46, 0.622], [0.8, 0.592], [0.842, 0.645], [0.81, 0.71], [0.46, 0.693]]);
  light(c, rear, 'Taillight', [[0, 0.672], [0.44, 0.675], [0.792, 0.688], [0.818, 0.645], [0.785, 0.615], [0.52, 0.635]], 0.02);
  return c.finish({ text: 'ACCORD', y: 0.229, height: 0.042, wide: 1.6 });
}

export function nissan(detail: Detail): Node[] {
  // The Z of 2023 on: one plain square mouth, long drops of lamps with an arc of light above and below, and split red bars behind.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.5, 0.4], [0.64, 0.374], [0.79, 0.394], [0.846, 0.468], [0.76, 0.498], [0.57, 0.462]]);
  light(c, front, 'Headlight', [[0.555, 0.446], [0.655, 0.471], [0.765, 0.484], [0.826, 0.467]], 0.015);
  light(c, front, 'Headlight', [[0.565, 0.402], [0.645, 0.387], [0.775, 0.406]], 0.015);
  if (c.near) c.sticker(front, 'Steel', round(0.69, 0.434, 0.024), ['Dark'], 0.004);
  const mouth: Pt[] = [[0, 0.145], [0.43, 0.145], [0.462, 0.175], [0.445, 0.38], [0, 0.385]];
  c.mouth(mouth);
  c.mesh(mouth, [0.145, 0.185, 0.225, 0.265, 0.305, 0.345, 0.38], 0.08);
  c.sticker(front, 'Dark', [[0.58, 0.155], [0.79, 0.17], [0.796, 0.235], [0.64, 0.215]]);
  c.sticker(rear, 'Dark', [[0, 0.598], [0.8, 0.598], [0.84, 0.64], [0.81, 0.722], [0, 0.728]]);
  for (const [x0, x1] of [[0.4, 0.58], [0.615, 0.8]]) for (const y of [0.628, 0.684]) c.sticker(rear, 'Taillight', [[x0, y], [x1, y], [x1 - 0.01, y + 0.022], [x0 + 0.01, y + 0.022]], ['Dark']);
  return c.finish({ text: 'NISSAN Z', y: 0.422, height: 0.042, wide: 1.45 });
}

export function hyundai(detail: Detail): Node[] {
  // The Ioniq 6: no grille, lights made of square pixels, a low black mouth, and a row of pixels right across the tail.
  const c = new StockCar(detail);
  const pixels = (view: typeof front | typeof rear, mat: Mat, [x, y]: Pt, [dx, dy]: Pt, n: number, size: number) => {
    const s = size / 2;
    for (let i = 0; i < n; i++) c.sticker(view, mat, ([[-s, -s], [s, -s], [s, s], [-s, s]] as Pt[]).map(([u, v]): Pt => [x + dx * i + u, y + dy * i + v]), ['Dark']);
  };
  c.sticker(front, 'Dark', [[0.43, 0.382], [0.79, 0.406], [0.84, 0.462], [0.8, 0.488], [0.45, 0.455]]);
  if (c.near) for (const up of [0, 0.036]) pixels(front, 'Headlight', [0.51 + up * 0.4, 0.408 + up], [0.075, 0.005], 4, 0.028);
  else c.sticker(front, 'Headlight', [[0.5, 0.4], [0.76, 0.417], [0.77, 0.466], [0.51, 0.45]], ['Dark']);
  const mouth: Pt[] = [[0, 0.145], [0.55, 0.145], [0.61, 0.185], [0.55, 0.258], [0, 0.258]];
  c.mouth(mouth, [{ y: 0.17 }, { y: 0.198 }, { y: 0.226 }]);
  c.sticker(front, 'Dark', [[0.68, 0.152], [0.79, 0.162], [0.802, 0.335], [0.74, 0.325]]);
  if (c.near) pixels(front, 'Headlight', [0.762, 0.222], [0.003, 0.038], 3, 0.024);
  c.sticker(rear, 'Dark', [[0, 0.618], [0.8, 0.61], [0.84, 0.652], [0.81, 0.706], [0, 0.706]]);
  if (c.near) pixels(rear, 'Taillight', [0.19, 0.661], [0.077, 0], 9, 0.05);
  else c.sticker(rear, 'Taillight', [[0.165, 0.638], [0.81, 0.638], [0.81, 0.684], [0.165, 0.684]], ['Dark']);
  return c.finish({ text: 'IONIQ 6', y: 0.32, height: 0.046, wide: 1.5 });
}

export function bmw(detail: Detail): Node[] {
  // The M4 of 2021 on: two tall kidneys with double bars, two hooks of light in each lamp, wide ducts at the corners, L-shaped tail lamps.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.41, 0.398], [0.62, 0.378], [0.8, 0.406], [0.84, 0.462], [0.72, 0.478], [0.42, 0.45]]);
  for (const line of [[[0.585, 0.454], [0.455, 0.438], [0.468, 0.404]], [[0.812, 0.458], [0.655, 0.46], [0.668, 0.394]]] as Pt[][]) light(c, front, 'Headlight', line, 0.016);
  if (c.near) for (const [x, y] of [[0.54, 0.418], [0.735, 0.424]]) c.sticker(front, 'Steel', round(x, y, 0.017), ['Dark'], 0.004);
  const kidney: Pt[] = [[0.025, 0.215], [0.17, 0.205], [0.25, 0.25], [0.275, 0.385], [0.24, 0.452], [0.05, 0.458], [0.025, 0.43]];
  c.mouth(kidney, [0.24, 0.276, 0.312, 0.348, 0.384, 0.42].map((y) => ({ y, thick: 0.013 })));
  c.sticker(front, 'Dark', [[0.37, 0.15], [0.78, 0.16], [0.802, 0.3], [0.74, 0.3], [0.4, 0.21]]);
  if (c.near) c.sticker(front, 'Trim', [[0.42, 0.178], [0.79, 0.205], [0.79, 0.217], [0.42, 0.19]], ['Dark']);
  c.sticker(rear, 'Dark', [[0.36, 0.622], [0.79, 0.588], [0.842, 0.64], [0.81, 0.722], [0.38, 0.704]]);
  light(c, rear, 'Taillight', [[0.4, 0.642], [0.775, 0.614], [0.815, 0.646], [0.79, 0.702]], 0.027);
  light(c, rear, 'Taillight', [[0.42, 0.684], [0.73, 0.69]], 0.012);
  return c.finish({ text: 'M4', y: 0.165, height: 0.05, wide: 1.8 });
}

export function cadillac(detail: Detail): Node[] {
  // The CT5: a shield of a grille, and a blade of light that runs from each lamp down to the lip. Upright lamps at the back.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.53, 0.41], [0.79, 0.404], [0.842, 0.462], [0.8, 0.488], [0.54, 0.455]]);
  c.sticker(front, 'Dark', [[0.742, 0.16], [0.788, 0.16], [0.826, 0.44], [0.76, 0.44]]);
  light(c, front, 'Headlight', [[0.56, 0.447], [0.805, 0.472], [0.765, 0.175]], 0.018);
  if (c.near) for (const [x, y] of [[0.6, 0.428], [0.68, 0.431]]) c.sticker(front, 'Steel', round(x, y, 0.014), ['Dark'], 0.004);
  const shield: Pt[] = [[0, 0.245], [0.27, 0.245], [0.44, 0.315], [0.485, 0.445], [0, 0.455]];
  c.mouth(shield);
  c.mesh(shield, [0.245, 0.285, 0.325, 0.365, 0.405, 0.445], 0.06);
  if (c.near) c.mouth([[0, 0.142], [0.56, 0.142], [0.62, 0.165], [0.58, 0.183], [0, 0.183]], []);
  if (c.near) c.sticker(front, 'Dark', [[0.5, 0.215], [0.7, 0.2], [0.715, 0.28], [0.56, 0.262]]);
  c.sticker(rear, 'Dark', [[0.745, 0.44], [0.85, 0.44], [0.85, 0.7], [0.8, 0.742], [0.715, 0.735]]);
  c.sticker(rear, 'Dark', [[0.5, 0.692], [0.72, 0.68], [0.72, 0.735], [0.5, 0.73]]);
  light(c, rear, 'Taillight', [[0.53, 0.711], [0.772, 0.712], [0.802, 0.46]], 0.026);
  return c.finish({ text: 'CT5', y: 0.213, height: 0.044, wide: 1.6 });
}

export function lexus(detail: Detail): Node[] {
  // The RC F: the spindle grille in a bright frame, three lights in each lamp over a tick of light, and an L in the tail lamps.
  const c = new StockCar(detail);
  const [upper, lower]: Pt[][] = [[[0, 0.3], [0.27, 0.3], [0.4, 0.452], [0, 0.46]], [[0, 0.142], [0.55, 0.142], [0.52, 0.19], [0.27, 0.3], [0, 0.3]]];
  c.sticker(front, 'Dark', upper);
  c.sticker(front, 'Dark', lower);
  c.mesh(lower, [0.142, 0.174, 0.206, 0.238, 0.27, 0.3], 0.07, 0.007);
  light(c, front, 'Steel', [[0.4, 0.455], [0.27, 0.3], [0.52, 0.19], [0.55, 0.142]], 0.014, ['Paint', 'Dark']);
  c.sticker(front, 'Dark', [[0.47, 0.42], [0.62, 0.404], [0.8, 0.428], [0.846, 0.48], [0.76, 0.5], [0.48, 0.452]]);
  for (const [x, y] of c.near ? [[0.575, 0.434], [0.665, 0.445], [0.755, 0.459]] : [[0.665, 0.445]]) c.sticker(front, 'Headlight', round(x, y, 0.019), ['Dark'], 0.004);
  light(c, front, 'Headlight', [[0.5, 0.39], [0.565, 0.35], [0.8, 0.392]], 0.016, ['Paint']);
  c.sticker(front, 'Dark', [[0.66, 0.155], [0.79, 0.163], [0.8, 0.31], [0.765, 0.31]]);
  c.sticker(rear, 'Dark', [[0.36, 0.68], [0.48, 0.605], [0.8, 0.578], [0.846, 0.63], [0.81, 0.722], [0.38, 0.715]]);
  light(c, rear, 'Taillight', [[0.415, 0.697], [0.51, 0.631], [0.805, 0.608]], 0.028);
  light(c, rear, 'Taillight', [[0.56, 0.695], [0.79, 0.7]], 0.014);
  return c.finish({ text: 'RC F', y: 0.385, height: 0.05, wide: 1.4 });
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
