/** The camera moves of the cinematic view. Only numbers, so that `npm run check` can fly them and see that no camera goes through a car. */
import type { Place, Shot } from './lineup';

export interface Frame extends Shot {
  /** Which way is up in the picture, for looking straight down. */
  up?: [number, number, number];
}
export interface Move {
  seconds: number;
  /** It shows the whole field: no car is named, and it fades in instead of cutting. */
  wide?: boolean;
  /** The camera from 0 to 1. */
  at(t: number): Frame;
}
export type Scenery = 'rows' | 'track';
/** Makes a move around a car. `side` is 1 or -1, so that a move also comes the other way round. */
type Maker = (field: Field, car: Place, side: 1 | -1) => Move;

interface Field {
  spots: Place[];
  left: number;
  right: number;
  back: number;
  front: number;
  /** From the middle to the furthest car. */
  reach: number;
}
const fieldOf = (spots: Place[]): Field => {
  const [x, z] = [0, 1].map((k) => spots.map((s) => s[k]));
  const f = { spots, left: Math.min(...x), right: Math.max(...x), back: Math.min(...z), front: Math.max(...z), reach: 0 };
  return { ...f, reach: Math.hypot(f.right - f.left, f.front - f.back) / 2 };
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));
/** Starts and stops softly, but is never still. */
const soft = (t: number) => mix(t, t * t * (3 - 2 * t), 0.6);
const slow = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const turn = (degrees: number) => (degrees * Math.PI) / 180;
/** A stretch of at most `most` metres of the field, around a place in it, so that long fields aren't raced through. */
function stretch(low: number, high: number, around: number, most: number): [number, number] {
  if (high - low <= most) return [low, high];
  const from = clamp(around - most / 2, low, high - most);
  return [from, from + most];
}

// One car alone.
const lowArc: Maker = (_, [x, z], side) => ({
  seconds: 7,
  at(t) {
    const a = turn(mix(75, -25, soft(t))) * side;
    return { at: [x + Math.sin(a) * 5.6, mix(0.35, 1.1, t), z + Math.cos(a) * 5.6], look: [x, 0.5, z], fov: 38 };
  },
});
const tailArc: Maker = (_, [x, z], side) => ({
  seconds: 6,
  at(t) {
    const a = turn(mix(115, 205, soft(t))) * side;
    return { at: [x + Math.sin(a) * 5.4, mix(1.7, 0.6, t), z + Math.cos(a) * 5.4], look: [x, 0.55, z], fov: 38 };
  },
});
const alongside: Maker = (_, [x, z], side) => ({
  seconds: 6,
  at(t) {
    const along = mix(-2.6, 2.6, soft(t));
    return { at: [x + 4 * side, 0.6, z + along], look: [x, 0.5, z + along * 0.75], fov: 36 };
  },
});
const intoTheLamp: Maker = (_, [x, z], side) => ({
  seconds: 5,
  at: (t) => ({ at: [x + mix(3.4, 1.7, soft(t)) * side, mix(1.2, 0.6, t), z + mix(6.2, 4, soft(t))], look: [x + 0.5 * side, 0.45, z + 1.8], fov: mix(36, 28, t) }),
});
const overTheRoof: Maker = (_, [x, z], side) => ({
  seconds: 6,
  at: (t) => ({ at: [x + 0.6 * side, mix(2.3, 3, Math.sin(t * Math.PI)), z + mix(7, -6, soft(t))], look: [x, 0.5, z + mix(1.5, -1, t)], fov: 46 }),
});
const spinAbove: Maker = (_, [x, z], side) => ({
  seconds: 6,
  wide: true,
  at(t) {
    const a = turn(mix(20, 130, soft(t))) * side;
    return { at: [x, mix(12, 8.5, t), z], look: [x, 0, z], up: [Math.sin(a), 0, Math.cos(a)], fov: 34 };
  },
});

// Rows of cars, all facing +Z.
const rise: Maker = (f, _, side) => {
  const [start] = f.spots.filter((s) => s[1] === f.front).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
  const middle = (f.front + f.back) / 2;
  return {
    seconds: 8,
    wide: true,
    at(t) {
      const s = slow(t);
      return { at: [mix(start[0] + 0.8 * side, f.reach * 0.5 * side, s), mix(0.6, 4 + f.reach * 0.75, s), f.front + mix(4.6, 9 + f.reach * 0.75, s)], look: [mix(start[0], (f.left + f.right) / 2, s), 0.5, mix(f.front, middle, s)], fov: 42 };
    },
  };
};
/** The two ends of a row: the last one may be shorter. */
const ends = (f: Field, z: number): [number, number] => {
  const x = f.spots.filter((s) => s[1] === z).map((s) => s[0]);
  return [Math.min(...x), Math.max(...x)];
};
const noses: Maker = (f, [x], side) => {
  const [first, last] = ends(f, f.front);
  const [a, b] = stretch(first - 1, last + 1, x, 15);
  return {
    seconds: 7,
    at(t) {
      const along = mix(a, b, side > 0 ? soft(t) : 1 - soft(t));
      return { at: [along, 0.6, f.front + 4.7], look: [along + mix(1.8, -1.2, t) * side, 0.5, f.front + 1], fov: 46 };
    },
  };
};
const tails: Maker = (f, [x], side) => {
  const [first, last] = ends(f, f.back);
  const [a, b] = stretch(first - 1, last + 1, x, 15);
  return {
    seconds: 7,
    at(t) {
      const along = mix(a, b, side > 0 ? soft(t) : 1 - soft(t));
      return { at: [along, 0.9, f.back - 5], look: [along + mix(1.8, -1.2, t) * side, 0.7, f.back - 1], fov: 46 };
    },
  };
};
const roofs: Maker = (f, [x, z], side) => {
  const [a, b] = stretch(f.back + 2.5, f.front + 9, z, 34);
  // On the inner side of the car, so that there are cars on both sides.
  const inward = Math.sign((f.left + f.right) / 2 - x) || side;
  return {
    seconds: 7,
    at(t) {
      const along = mix(b, a, soft(t));
      return { at: [x + 1.45 * inward, 2.5 + 0.5 * Math.sin(t * Math.PI), along], look: [x + mix(2.4, 1.2, t) * inward, 0.3, along - 6], fov: 52 };
    },
  };
};
const glide: Maker = (f, [x, z], side) => {
  const [a, b] = stretch(f.back, f.front, z, 26);
  return {
    seconds: 7,
    wide: true,
    at(t) {
      const roll = turn(mix(-12, 12, t)) * side;
      const along = mix(a, b, soft(t));
      return { at: [x + mix(-2, 2, t) * side, 13, along], look: [x + mix(-2, 2, t) * side, 0, along], up: [Math.sin(roll), 0, Math.cos(roll)], fov: 46 };
    },
  };
};
/** From far away through a long lens: the cars stand close behind each other. */
const longLens: Maker = (f, [x], side) => {
  const [a, b] = stretch(f.left, f.right, x, 14);
  return {
    seconds: 6,
    at(t) {
      const along = mix(a, b, side > 0 ? soft(t) : 1 - soft(t));
      return { at: [along + 7 * side, 2, f.front + 24], look: [along, 0.6, f.front], fov: 13 };
    },
  };
};
const above: Maker = (_, [x, z], side) => ({
  seconds: 6,
  at(t) {
    const a = turn(mix(-55, 45, soft(t))) * side;
    return { at: [x + Math.sin(a) * 5.5, mix(3.6, 2.6, t), z + Math.cos(a) * 5.5], look: [x, 0.5, z], fov: 38 };
  },
});
const around: Maker = (f, _, side) => ({
  seconds: 9,
  wide: true,
  at(t) {
    const a = turn(mix(-70, 40, soft(t))) * side;
    const far = f.reach * 1.25 + 9;
    return { at: [(f.left + f.right) / 2 + Math.sin(a) * far, mix(f.reach * 0.75 + 5, f.reach * 0.25 + 2.5, soft(t)), (f.front + f.back) / 2 + Math.cos(a) * far], look: [(f.left + f.right) / 2, 0.3, (f.front + f.back) / 2], fov: 40 };
  },
});
/** Around a car in the front row, where there is room for it. */
const frontRow: Maker = (f, [x], side) => {
  const car = f.spots.filter((s) => s[1] === f.front).sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0];
  return {
    seconds: 6,
    at(t) {
      const a = turn(mix(48, -48, soft(t))) * side;
      return { at: [car[0] + Math.sin(a) * 5.6, mix(0.35, 0.9, t), car[1] + Math.cos(a) * 5.6], look: [car[0], 0.5, car[1] + 0.6], fov: 38 };
    },
  };
};

// Two lines on a road, driving to +Z.
/** Between the two lines, past one car after the other: from behind, or backwards from the front. */
const through: Maker = (f, [, z], side) => {
  const [a, b] = stretch(f.back - 9, f.front - 7, z, 44);
  return {
    seconds: 7,
    at(t) {
      const along = side > 0 ? mix(a, b, soft(t)) : mix(b, a, soft(t));
      return { at: [0, 1, along], look: [Math.sin(t * 5) * 0.7, 0.75, along + 7], fov: 58 };
    },
  };
};
const whoosh: Maker = (_, [x, z], side) => ({
  seconds: 5,
  at: (t) => ({ at: [8.6 * side, 0.7, z + mix(30, -24, t)], look: [x, 0.7, z + mix(0, -2, t)], fov: 34 }),
});
const beside: Maker = (_, [x, z], side) => {
  const out = Math.sign(x) || side;
  return {
    seconds: 6,
    at(t) {
      const along = mix(5.5, -5, soft(t));
      return { at: [x + 4.2 * out, mix(0.4, 0.9, t), z + along], look: [x, 0.55, z + along * 0.35], fov: 44 };
    },
  };
};
const lead: Maker = (f, _, side) => ({
  seconds: 6,
  at: (t) => ({ at: [mix(2.6, -1.6, soft(t)) * side, mix(0.45, 1.3, t), f.front + mix(6, 12, soft(t))], look: [0, 0.7, f.front - 4], fov: 40 }),
});
const dive: Maker = (_, [x, z], side) => ({
  seconds: 7,
  at(t) {
    const s = slow(t);
    return { at: [mix(16 * side, x * 0.4, s), mix(17, 2.6, s), z + mix(-30, -8.5, s)], look: [x, 0.6, z + mix(8, 1, s)], fov: 46 };
  },
});
const helicopter: Maker = (_, [, z], side) => ({
  seconds: 8,
  wide: true,
  at(t) {
    const a = turn(mix(-35, 65, soft(t))) * side;
    return { at: [Math.sin(a) * 26, mix(15, 8, soft(t)), z + Math.cos(a) * 26], look: [0, 0.5, z - 4], fov: 36 };
  },
});
const telephoto: Maker = (_, [x, z], side) => ({
  seconds: 6,
  at: (t) => ({ at: [6 * side, 1.7, z + 58], look: [x, 0.7, z + mix(1.5, -1.5, t)], fov: mix(8, 6, t) }),
});

const ALONE = [lowArc, tailArc, alongside, intoTheLamp, overTheRoof, spinAbove];
const ROWS = [rise, noses, above, tails, around, frontRow, roofs, longLens, glide];
const TRACK = [through, whoosh, helicopter, beside, dive, lead, telephoto];

export const movesFor = (scenery: Scenery, count: number): Maker[] => (scenery === 'track' ? TRACK : count === 1 ? ALONE : ROWS);
export const makeMove = (maker: Maker, spots: Place[], car: number, side: 1 | -1): Move => maker(fieldOf(spots), spots[car], side);

/** Moves and cars without end: every move once before any comes back, and every car gets its turn. */
export function* programme(scenery: Scenery, spots: Place[]): Generator<Move, never> {
  const makers = movesFor(scenery, spots.length);
  // Steps through the field in big strides that still visit every car.
  const divides = (n: number): boolean => { let [a, b] = [n, spots.length]; while (b) [a, b] = [b, a % b]; return a > 1; };
  let stride = Math.max(1, Math.round(spots.length * 0.38));
  while (divides(stride)) stride++;
  let car = 0;
  let last: Maker | undefined;
  for (let first = true; ; first = false) {
    const order = [...makers];
    // The first round is in the order above, which starts with the best.
    if (!first) for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order[0] === last) order.push(order.shift()!);
    for (const maker of order) {
      yield makeMove(maker, spots, car, Math.random() < 0.5 ? 1 : -1);
      car = (car + stride) % spots.length;
      last = maker;
    }
  }
}

/** The car in the middle of the picture. */
export function nearest(spots: Place[], [x, , z]: Shot['look']): number {
  const far = (s: Place) => Math.hypot(s[0] - x, (s[1] - z) * 0.6);
  return spots.reduce((best, s, i) => (far(s) < far(spots[best]) ? i : best), 0);
}
