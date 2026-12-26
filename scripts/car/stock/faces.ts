import type { Detail, Node, Pt } from '../mesh';
import { front, rear, StockCar } from './body';

/**
 * The faces, lamps and names of the Stock Cars. Each is a modern car of its maker drawn the way a stock car of about 2003 wore its
 * maker's face: soft shapes, lamps that are only stickers, and the car's name across the bumper.
 */
export function chevrolet(detail: Detail): Node[] {
  // The Camaro: a slim slot between narrow lamps, and a wide mouth below it.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.38, 0.492], [0.6, 0.462], [0.79, 0.488], [0.815, 0.555], [0.7, 0.602], [0.48, 0.585]]);
  c.sticker(front, 'Headlight', [[0.45, 0.502], [0.61, 0.479], [0.765, 0.502], [0.785, 0.55], [0.69, 0.586], [0.5, 0.569]], ['Dark']);
  if (c.near) {
    c.sticker(front, 'Steel', round(0.575, 0.528, 0.028), ['Headlight']);
    c.sticker(front, 'Steel', round(0.69, 0.536, 0.026), ['Headlight']);
  }
  c.mouth([[0, 0.483], [0.4, 0.489], [0.44, 0.545], [0, 0.545]], [{ y: 0.5 }, { y: 0.522 }]);
  c.mouth([[0, 0.175], [0.44, 0.175], [0.54, 0.235], [0.5, 0.33], [0, 0.33]], [{ y: 0.215 }, { y: 0.255 }, { y: 0.295 }]);
  c.sticker(front, 'Dark', [[0.62, 0.2], [0.75, 0.21], [0.765, 0.32], [0.655, 0.31]]);
  // Two square lamps on each side with a bright line round them.
  for (const [x0, x1] of [[0.42, 0.59], [0.62, 0.79]]) {
    c.sticker(rear, 'Dark', [[x0, 0.65], [x1, 0.65], [x1 - 0.01, 0.815], [x0, 0.815]]);
    c.sticker(rear, 'Taillight', [[x0 + 0.018, 0.675], [x1 - 0.018, 0.675], [x1 - 0.028, 0.796], [x0 + 0.018, 0.796]], ['Dark']);
    if (c.near) c.sticker(rear, 'Dark', [[x0 + 0.05, 0.703], [x1 - 0.05, 0.703], [x1 - 0.058, 0.764], [x0 + 0.05, 0.764]], ['Taillight']);
  }
  return c.finish({ text: 'CAMARO', y: 0.41, height: 0.062, wide: 1.35 });
}

export function ford(detail: Detail): Node[] {
  // The Mustang: one tall six-sided grille, and lamps with three slanted bars.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.46, 0.455], [0.7, 0.45], [0.81, 0.495], [0.805, 0.575], [0.68, 0.605], [0.5, 0.592]]);
  c.sticker(front, 'Headlight', [[0.565, 0.469], [0.695, 0.468], [0.785, 0.505], [0.78, 0.563], [0.68, 0.588], [0.59, 0.58]], ['Dark']);
  if (c.near) {
    c.sticker(front, 'Steel', round(0.69, 0.527, 0.031), ['Headlight']);
    for (const x of [0.482, 0.507, 0.532]) c.sticker(front, 'Headlight', [[x, 0.47], [x + 0.013, 0.47], [x + 0.036, 0.572], [x + 0.023, 0.572]], ['Dark']);
  }
  c.mouth([[0, 0.395], [0.36, 0.395], [0.43, 0.46], [0.4, 0.555], [0, 0.56]], [{ y: 0.425 }, { y: 0.46 }, { y: 0.495 }, { y: 0.53 }]);
  c.mouth([[0, 0.165], [0.46, 0.165], [0.52, 0.225], [0.49, 0.26], [0, 0.26]], [{ y: 0.205 }]);
  c.sticker(front, 'Dark', [[0.62, 0.19], [0.76, 0.2], [0.75, 0.29], [0.66, 0.27]]);
  // Three upright bars on each side, on a dark band.
  c.sticker(rear, 'Dark', [[0.34, 0.645], [0.8, 0.645], [0.785, 0.8], [0.34, 0.8]]);
  for (const x of [0.4, 0.53, 0.66]) c.sticker(rear, 'Taillight', [[x, 0.665], [x + 0.085, 0.665], [x + 0.098, 0.72], [x + 0.08, 0.782], [x - 0.005, 0.782], [x + 0.013, 0.72]], ['Dark']);
  return c.finish({ text: 'MUSTANG', y: 0.325, height: 0.062, wide: 1.25 });
}

export function dodge(detail: Detail): Node[] {
  // The Charger: a black band from corner to corner with the lamps in its ends, and a mouth that narrows upwards.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.3, 0.45], [0.68, 0.445], [0.81, 0.485], [0.812, 0.563], [0.68, 0.597], [0.3, 0.565]]);
  // A line of light runs round each lamp like a hook.
  c.sticker(front, 'Headlight', [[0.49, 0.462], [0.68, 0.46], [0.79, 0.493], [0.79, 0.553], [0.68, 0.581], [0.49, 0.565]], ['Dark']);
  if (c.near) {
    c.sticker(front, 'Dark', [[0.48, 0.48], [0.68, 0.479], [0.768, 0.505], [0.768, 0.543], [0.675, 0.565], [0.48, 0.549]], ['Headlight']);
    for (const x of [0.57, 0.685]) c.sticker(front, 'Steel', round(x, 0.521, 0.026), ['Dark'], 0.004);
  }
  c.mouth([[0, 0.452], [0.42, 0.456], [0.42, 0.56], [0, 0.56]], [{ y: 0.483 }, { y: 0.517 }]);
  c.mouth([[0, 0.17], [0.5, 0.17], [0.56, 0.215], [0.42, 0.315], [0, 0.315]], [{ y: 0.205 }, { y: 0.24 }, { y: 0.275 }]);
  c.sticker(front, 'Dark', [[0.66, 0.195], [0.77, 0.205], [0.77, 0.3], [0.7, 0.29]]);
  // One long ring of light right across the tail.
  c.sticker(rear, 'Dark', [[0, 0.635], [0.76, 0.635], [0.82, 0.69], [0.8, 0.775], [0.73, 0.81], [0, 0.81]]);
  c.sticker(rear, 'Taillight', [[0, 0.655], [0.745, 0.655], [0.795, 0.697], [0.778, 0.766], [0.72, 0.79], [0, 0.79]], ['Dark']);
  c.sticker(rear, 'Dark', [[0, 0.685], [0.73, 0.685], [0.758, 0.71], [0.748, 0.748], [0.71, 0.76], [0, 0.76]], ['Taillight']);
  return c.finish({ text: 'CHARGER', y: 0.383, height: 0.06, wide: 1.25 });
}

export function toyota(detail: Detail): Node[] {
  // The Camry: a thin slot that dips to the badge, lamps that sweep back from it, and a huge mouth that widens downwards.
  const c = new StockCar(detail);
  c.sticker(front, 'Dark', [[0.42, 0.482], [0.64, 0.482], [0.8, 0.53], [0.825, 0.6], [0.72, 0.612], [0.45, 0.54]]);
  c.sticker(front, 'Headlight', [[0.48, 0.497], [0.635, 0.498], [0.78, 0.541], [0.797, 0.588], [0.725, 0.596], [0.495, 0.536]], ['Dark']);
  if (c.near) for (const [x, y] of [[0.6, 0.529], [0.7, 0.557]]) c.sticker(front, 'Steel', round(x, y, 0.023), ['Headlight']);
  c.mouth([[0, 0.47], [0.2, 0.47], [0.43, 0.493], [0.43, 0.522], [0, 0.505]], []);
  c.mouth([[0, 0.165], [0.6, 0.165], [0.6, 0.2], [0.47, 0.345], [0, 0.345]], [{ y: 0.195 }, { y: 0.225 }, { y: 0.255 }, { y: 0.285 }, { y: 0.315 }]);
  c.sticker(front, 'Dark', [[0.705, 0.2], [0.78, 0.21], [0.785, 0.4], [0.76, 0.4]]);
  // Lamps like a C round each corner, with a thin dark bar between them.
  c.sticker(rear, 'Dark', [[0.42, 0.7], [0.62, 0.64], [0.825, 0.64], [0.8, 0.8], [0.6, 0.81], [0.42, 0.785]]);
  c.sticker(rear, 'Taillight', [[0.455, 0.713], [0.63, 0.66], [0.805, 0.66], [0.785, 0.782], [0.605, 0.79], [0.455, 0.77]], ['Dark']);
  if (c.near) c.sticker(rear, 'Dark', [[0.455, 0.733], [0.64, 0.698], [0.73, 0.7], [0.72, 0.745], [0.62, 0.755], [0.455, 0.751]], ['Taillight']);
  return c.finish({ text: 'CAMRY', y: 0.41, height: 0.06, wide: 1.35 });
}

/** A round lamp of six sides. */
const round = (x: number, y: number, r: number): Pt[] => Array.from({ length: 6 }, (_, k): Pt => [x + r * 1.25 * Math.cos((Math.PI * k) / 3), y + r * Math.sin((Math.PI * k) / 3)]);
