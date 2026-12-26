/** Where the cars and the race cameras stand when several liveries are shown. Metres, +X the cars' left, front +Z. */
export const MODES = { one: 'One', compare: 'Compare', grid: 'Grid', tv: 'TV' } as const;
export type Mode = keyof typeof MODES;
/** Each livery is 8 MB on the graphics card, so there is a limit. */
export const MOST = 24;
export const MOST_COMPARED = 4;

export type Place = [x: number, z: number];

/** Grid: rows that face the viewer, the first pick front left, `wide` cars in a row. TV: a pack in two staggered lines, the first pick ahead. */
export function places(mode: Mode, count: number, wide = count <= 4 ? count : count <= 8 ? 4 : 6): Place[] {
  const all = Array.from({ length: count }, (_, i) => i);
  if (mode === 'tv') return all.map((i) => [i % 2 ? -2.1 : 2.1, -6 * i]);
  if (mode !== 'grid') return all.map(() => [0, 0]);
  const rows = Math.ceil(count / wide);
  return all.map((i) => {
    const row = Math.floor(i / wide);
    const inRow = Math.min(wide, count - row * wide);
    return [((i % wide) - (inRow - 1) / 2) * 2.9, ((rows - 1) / 2 - row) * 6.2];
  });
}

/** A row for each group of cars, the first in front, and more rows for a group of over `most`. In the order of the cars, group by group. */
export function groupedRows(groups: number[], most = 6): Place[] {
  const rows = groups.flatMap((n) => {
    const parts = Math.ceil(n / most);
    return Array.from({ length: parts }, (_, i) => Math.floor((n + i) / parts)).reverse();
  });
  return rows.flatMap((n, row) => Array.from({ length: n }, (_, i): Place => [(i - (n - 1) / 2) * 2.9, ((rows.length - 1) / 2 - row) * 6.2]));
}

/** Columns and rows of equal panes in which a car, about 1.45 times as wide as high, is shown largest. */
export function panes(count: number, width: number, height: number): [columns: number, rows: number] {
  let best: [number, number] = [1, count];
  let most = 0;
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    const size = Math.min(width / columns / 1.45, height / rows);
    if (size > most) [best, most] = [[columns, rows], size];
  }
  return best;
}

export interface Shot {
  at: [number, number, number];
  look: [number, number, number];
  fov: number;
}
type Camera = (car: Place, others: Place[]) => Shot;

/** Beside the road, `ahead` metres in front of the car. It zooms in on the car, and a rival close by comes into the picture. */
const trackside = (ahead: number): Camera => (car, others) => {
  const at: Shot['at'] = [car[0] + 11, 2.6, car[1] + ahead];
  let [x, z] = car;
  let size = 4;
  const far = (o: Place) => Math.hypot(o[0] - car[0], o[1] - car[1]);
  const rival = [...others].sort((a, b) => far(a) - far(b))[0];
  if (rival && far(rival) < 11) {
    const w = 0.5 * Math.min(1, (11 - far(rival)) / 4);
    x += (rival[0] - x) * w;
    z += (rival[1] - z) * w;
    size += far(rival) * 0.5 * w;
  }
  const d = Math.hypot(at[0] - x, at[1] - 0.8, at[2] - z);
  return { at, look: [x, 0.8, z], fov: Math.max(13, Math.min(58, (2 * Math.atan(size / d) * 180) / Math.PI)) };
};

/** The race cameras, with the numbers of the engine's render/cameraRig.ts (v0.4.0) for a car on a flat, straight road. */
export const TV: Record<string, Camera> = {
  Trackside: trackside(30),
  'Far trackside': trackside(75),
  Chase: ([x, z]) => ({ at: [x, 4.2, z - 8.8], look: [x, 0.9, z + 6], fov: 55 }),
  /** The engine's `rear`: ahead of the car, looking back. */
  Ahead: ([x, z]) => ({ at: [x + 2.6, 2.5, z + 8], look: [x, 0.6, z - 9], fov: 48 }),
  Helicopter: (car, others) => {
    const near = [car, ...others.filter((o) => Math.hypot(o[0] - car[0], o[1] - car[1]) <= 28)];
    const spread = Math.max(...near.map((o) => Math.hypot(o[0] - car[0], o[1] - car[1])));
    const [x, z] = [0, 1].map((k) => near.reduce((sum, o) => sum + o[k], 0) / near.length);
    return { at: [x + 20, 24 + spread * 0.5, z - 20], look: [x, 0, z + 5], fov: 38 + spread * 0.5 };
  },
  Top: ([x, z]) => ({ at: [x, 110, z + 26], look: [x, 0, z + 12], fov: 38 }),
};
