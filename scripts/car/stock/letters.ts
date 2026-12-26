import type { Pt } from '../mesh';
import { stroke } from '../class1/views';

/** Letters of a few straight strokes, for the tyres and the name on the nose. Each letter is 4 wide and 6 high. */
const GLYPHS: Record<string, [number, number, number, number][]> = {
  A: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 0], [0, 2.6, 4, 2.6]],
  C: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0]],
  D: [[0, 0, 0, 6], [0, 6, 2.8, 6], [2.8, 6, 4, 4.6], [4, 4.6, 4, 1.4], [4, 1.4, 2.8, 0], [2.8, 0, 0, 0]],
  E: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0], [0, 3, 3.4, 3]],
  F: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 3, 3.4, 3]],
  G: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0], [4, 0, 4, 2.8], [4, 2.8, 2, 2.8]],
  H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  I: [[2, 0, 2, 6]],
  L: [[0, 6, 0, 0], [0, 0, 4, 0]],
  M: [[0, 0, 0, 6], [0, 6, 2, 2.4], [2, 2.4, 4, 6], [4, 6, 4, 0]],
  N: [[0, 0, 0, 6], [0, 6, 4, 0], [4, 0, 4, 6]],
  O: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 0], [4, 0, 0, 0]],
  Q: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 0], [4, 0, 0, 0], [2.4, 1.8, 4.4, -0.4]],
  R: [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 2.8], [4, 2.8, 0, 2.8], [1.8, 2.8, 4, 0]],
  S: [[4, 6, 0, 6], [0, 6, 0, 3], [0, 3, 4, 3], [4, 3, 4, 0], [4, 0, 0, 0]],
  T: [[0, 6, 4, 6], [2, 6, 2, 0]],
  U: [[0, 6, 0, 0], [0, 0, 4, 0], [4, 0, 4, 6]],
  Y: [[0, 6, 2, 3], [4, 6, 2, 3], [2, 3, 2, 0]],
  Z: [[0, 6, 4, 6], [4, 6, 0, 0], [0, 0, 4, 0]],
  4: [[0, 6, 0, 2.6], [0, 2.6, 4, 2.6], [4, 6, 4, 0]],
  5: [[4, 6, 0, 6], [0, 6, 0, 3.4], [0, 3.4, 2.8, 3.4], [2.8, 3.4, 4, 2.4], [4, 2.4, 4, 1.2], [4, 1.2, 2.8, 0], [2.8, 0, 0, 0]],
  6: [[4, 6, 0, 6], [0, 6, 0, 0], [0, 0, 4, 0], [4, 0, 4, 3], [4, 3, 0, 3]],
};
const [ADVANCE, WEIGHT] = [6.2, 1.25];

/** The strokes of a word as four-sided shapes, its middle at the origin, letters `height` high. */
export function word(text: string, height: number, wide = 1): Pt[][] {
  const s = height / (6 + WEIGHT);
  const width = text.length * ADVANCE - (ADVANCE - 4);
  return [...text].flatMap((c, i) => {
    if (c === ' ') return [];
    return GLYPHS[c].map(([x0, y0, x1, y1]) => {
      // Strokes run on half their weight, so that corners close.
      const l = Math.hypot(x1 - x0, y1 - y0);
      const [dx, dy] = [((x1 - x0) / l) * (WEIGHT / 2), ((y1 - y0) / l) * (WEIGHT / 2)];
      return stroke([x0 - dx, y0 - dy], [x1 + dx, y1 + dy], WEIGHT).map(([x, y]): Pt => [(x + i * ADVANCE - width / 2) * s * wide, (y - 3) * s]);
    });
  });
}
