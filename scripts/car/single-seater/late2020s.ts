import { curve, type Line } from '../lmp900/body';
import { Mesh, type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { LATE_2020S } from './eras';
import { across as at, assemble, blade, box, driver, halo, loft, rod, sheet, suspension, upright, type Span } from './parts';

/**
 * The late 2020s single seater: an invented car, its lines measured in Luke's pictures of 2026. Smaller all round than the one
 * before, with open wheels again. A broad flat nose runs down like a wedge onto a front wing between tall curved end plates; the
 * sidepods hang above a flat floor like barrels; a tall sail stands behind the airbox; the rear wing has three planes between
 * square plates, and lamps up their rear edges. Lines are [z, value], front to rear.
 */
const SEAT = { x: 0, y: 0.735, z: -0.05 };
const TUB = {
  top: [[2.53, 0.222], [2.49, 0.252], [2.2, 0.392], [1.85, 0.515], [1.5, 0.612], [1.15, 0.68], [0.8, 0.715], [-0.34, 0.725]],
  bottom: [[2.53, 0.148], [2.2, 0.215], [1.85, 0.285], [1.5, 0.3], [1.1, 0.25], [0.7, 0.15], [0.4, 0.1], [-0.34, 0.1]],
  /** Where the colour of the top ends on the side. Below it the tub takes the second colour. */
  split: [[2.53, 0.182], [2.2, 0.315], [1.85, 0.405], [1.5, 0.475], [1.1, 0.51], [0.7, 0.5], [-0.34, 0.5]],
  /** Half the width at the edge between the side and the flat top. */
  wide: [[2.53, 0.108], [2.49, 0.121], [2.2, 0.136], [1.85, 0.158], [1.5, 0.188], [1.15, 0.226], [0.8, 0.262], [0.45, 0.29], [-0.34, 0.31]],
} satisfies Record<string, Line>;
const COVER = {
  top: [[-0.31, 1.035], [-0.45, 1.045], [-0.7, 1.02], [-1, 0.93], [-1.3, 0.82], [-1.6, 0.715], [-1.93, 0.63]],
  ridge: [[-0.31, 0.07], [-0.6, 0.055], [-1, 0.03], [-1.93, 0.024]],
  neck: [[-0.31, 0.145], [-0.7, 0.14], [-1.2, 0.11], [-1.6, 0.085], [-1.93, 0.07]],
  neckY: [[-0.31, 0.83], [-0.7, 0.8], [-1.1, 0.745], [-1.5, 0.67], [-1.93, 0.595]],
  shoulder: [[-0.31, 0.35], [-0.7, 0.345], [-1.1, 0.29], [-1.5, 0.21], [-1.93, 0.125]],
  shoulderY: [[-0.31, 0.71], [-0.7, 0.7], [-1.1, 0.665], [-1.5, 0.61], [-1.93, 0.55]],
} satisfies Record<string, Line>;
const POD = {
  out: [[0.56, 0.645], [0.35, 0.69], [0.05, 0.715], [-0.4, 0.71], [-0.75, 0.655], [-1.05, 0.55], [-1.35, 0.4], [-1.65, 0.27], [-1.93, 0.18]],
  /** The belly: it sinks behind the mouth, and climbs again to the tail, clear of the floor all the way. */
  low: [[0.56, 0.475], [0.35, 0.405], [0.1, 0.32], [-0.2, 0.25], [-0.55, 0.22], [-0.85, 0.235], [-1.1, 0.295], [-1.35, 0.38], [-1.65, 0.45], [-1.93, 0.47]],
  top: [[0.56, 0.69], [0.1, 0.695], [-0.4, 0.675], [-0.8, 0.645], [-1.2, 0.61], [-1.6, 0.575], [-1.93, 0.545]],
} satisfies Record<string, Line>;

const lines = <K extends string>(l: Record<K, Line>) => Object.fromEntries(Object.entries<Line>(l).map(([k, v]) => [k, curve(v)])) as Record<K, (z: number) => number>;
const [tub, cover, pod] = [lines(TUB), lines(COVER), lines(POD)];

/** The top of the tub: a flat deck with a narrow bevel, and the upper part of the side. */
function deckRow(z: number): P[] {
  const [top, split, wide] = [tub.top(z), tub.split(z), tub.wide(z)];
  return at(z, [[wide * 0.985, split], [wide, top - 0.03], [wide * 0.86, top - 0.003], [0, top]]);
}
function keelRow(z: number): P[] {
  const [low, split, wide] = [tub.bottom(z), tub.split(z), tub.wide(z)];
  return at(z, [[0, low], [wide * 0.62, low], [wide * 0.8, low + (split - low) * 0.25], [wide * 0.985, split]]);
}
function coverRow(z: number): P[] {
  const c = Object.fromEntries(Object.entries(cover).map(([k, f]) => [k, f(z)])) as Record<keyof typeof COVER, number>;
  return at(z, [[c.shoulder * 1.02, c.shoulderY - 0.16], [c.shoulder, c.shoulderY - 0.025], [c.shoulder * 0.88, c.shoulderY], [c.neck, c.neckY], [c.ridge + (c.neck - c.ridge) * 0.7, c.neckY + (c.top - c.neckY) * 0.6], [c.ridge, c.top - 0.022], [0, c.top]]);
}
function podRow(z: number): P[] {
  const [out, low, top] = [pod.out(z), pod.low(z), pod.top(z)];
  const [inner, h] = [Math.min(0.26, out * 0.6), top - low];
  return at(z, [[inner, low + 0.03], [out * 0.74, low], [out * 0.94, low + h * 0.22], [out, low + h * 0.55], [out * 0.965, low + h * 0.86], [out * 0.86, top], [inner, top + 0.012]]);
}

function body(m: Mesh, near: boolean) {
  const thin = (r: P[], keep: number[]) => (near ? r : keep.map((i) => r[i]));
  const zs = near ? [2.53, 2.49, 2.2, 1.95, 1.7, 1.45, 1.2, 0.95, 0.7, 0.45, 0.1, -0.34] : [2.53, 2.2, 1.7, 1.2, 0.6, -0.34];
  const [decks, keels] = [zs.map((z) => thin(deckRow(z), [0, 1, 3])), zs.map((z) => thin(keelRow(z), [0, 1, 3]))];
  loft(m, 'Paint', decks);
  loft(m, 'Paint2', keels);
  m.face('Paint', decks[0], { dir: [0, 0, 1] });
  m.face('Paint', [[0, decks[0][0][1], 2.53], [0, decks[0][decks[0].length - 1][1], 2.53], decks[0][0]], { dir: [0, 0, 1] });
  m.face('Paint2', [...keels[0], [0, keels[0][keels[0].length - 1][1], 2.53]], { dir: [0, 0, 1] });
  // The cockpit.
  const hole = { axis: 1 as const, mat: 'Dark' as const, wall: 'Dark' as const, shape: [[0, 0.52], [0.13, 0.49], [0.19, 0.35], [0.21, 0.05], [0.195, -0.2], [0.14, -0.28], [0, -0.28]] as Pt[], zone: (p: P) => p[1] > 0.6 };
  if (near) m.inlay({ ...hole, depth: 0.34 });
  else m.sticker({ ...hole, depth: 0.004 });

  // The airbox, round and open, and the engine cover. On it a tall sail that ends in one upright cut ahead of the wing.
  const covers = (near ? [-0.31, -0.45, -0.65, -0.85, -1.05, -1.3, -1.6, -1.93] : [-0.31, -0.7, -1.3, -1.93]).map((z) => thin(coverRow(z), [0, 2, 3, 5, 6]));
  loft(m, 'Paint', covers);
  m.face('Paint', [[0, covers[0][0][1], -0.31], ...covers[0]], { dir: [0, 0, 1] });
  m.face('Dark', at(-0.306, [[0, 0.8], [0.06, 0.81], [0.1, 0.855], [0.108, 0.92], [0.085, 0.985], [0.045, 1.015], [0, 1.022]]), { dir: [0, 0, 1] });
  // Two pieces, each round enough for its own middle.
  const sail: Pt[][] = [[[-0.62, 1.03], [-1.2, 0.985], [-1.2, 0.84], [-0.9, 0.93]], [[-1.2, 0.985], [-1.74, 0.92], [-1.83, 0.64], [-1.2, 0.84]]];
  for (const s of sail) upright(m, near ? 'near' : 'far', 'Paint', 0, s, 0.018);

  // The sidepods hang free: a mouth like a rounded triangle, and a full belly that climbs to the tail.
  const pods = (near ? [0.56, 0.42, 0.25, 0.05, -0.2, -0.45, -0.7, -0.95, -1.2, -1.45, -1.7, -1.93] : [0.56, 0.15, -0.4, -0.9, -1.35, -1.93]).map((z) => thin(podRow(z), [0, 1, 3, 5, 6]));
  // Seen from above the mouth runs back towards the outside, and its upper lip lies further forward.
  for (const p of pods[0]) p[2] += (p[1] > 0.6 ? 0.05 : -0.05) - Math.max(0, p[0] - 0.35) * 0.4;
  loft(m, 'Paint', pods);
  const front = pods[0];
  for (let i = 2; i < front.length; i++) m.face('Paint', [front[0], front[i - 1], front[i]], { dir: [0, 0, 1] });
  const mouth: Pt[] = near ? [[0.3, 0.515], [0.47, 0.497], [0.565, 0.535], [0.612, 0.6], [0.6, 0.648], [0.545, 0.673], [0.3, 0.678]] : [[0.3, 0.52], [0.5, 0.505], [0.6, 0.6], [0.54, 0.67], [0.3, 0.675]];
  m[near ? 'inlay' : 'sticker']({ axis: 2, mat: 'Dark', wall: 'Dark', depth: near ? 0.12 : 0.004, shape: mouth, zone: (p) => p[2] < 0.7 && p[2] > 0.35 && p[0] > 0.27 });

  // The dark hull under the sidepods, that the floor hangs on, the gearbox and the crash structure with its lamp.
  const hull = (z: number, w: number, top: number): P[] => at(z, [[w, 0.06], [w * 0.96, top], [0, top]]);
  loft(m, 'Trim', [hull(0.5, 0.29, 0.48), hull(-0.3, 0.37, 0.4), hull(-1, 0.33, 0.45), hull(-1.5, 0.2, 0.5), hull(-1.93, 0.14, 0.52)]);
  m.face('Trim', [[0, 0.06, -1.93], ...hull(-1.93, 0.14, 0.52)], { dir: [0, 0, -1] });
  m.face('Trim', [[0, 0.06, 0.5], ...hull(0.5, 0.29, 0.48)], { dir: [0, 0, 1] });
  m.face('Dark', podRow(-1.93), { dir: [0, 0, -1] });
  m.face('Dark', [[0, 0.39, -1.93], ...coverRow(-1.93)], { dir: [0, 0, -1] });
  m.hexa('Trim', [[0, 0.24, -1.93], [0.12, 0.24, -1.93], [0.1, 0.44, -1.93], [0, 0.45, -1.93], [0, 0.29, -2.45], [0.055, 0.29, -2.45], [0.05, 0.385, -2.45], [0, 0.385, -2.45]]);
  m.face('Taillight', [[0, 0.3, -2.453], [0.04, 0.3, -2.453], [0.04, 0.375, -2.453], [0, 0.375, -2.453]], { dir: [0, 0, -1] });
  // One big exhaust, high up.
  const ring = (r: number, z: number, n = near ? 6 : 3): P[] => Array.from({ length: n + 1 }, (_, k): P => [r * Math.sin((Math.PI * k) / n), 0.535 - r * Math.cos((Math.PI * k) / n), z]);
  const pipe = [ring(0.066, -1.9), ring(0.062, -2.1), ring(0.05, -2.1), ring(0.05, -2.04)];
  for (let k = 1; k < pipe[0].length; k++) {
    m.face('Steel', [pipe[0][k - 1], pipe[0][k], pipe[1][k], pipe[1][k - 1]], { from: [0, 0.535, -2] });
    m.face('Steel', [pipe[1][k - 1], pipe[1][k], pipe[2][k], pipe[2][k - 1]], { dir: [0, 0, -1] });
  }
  m.face('Dark', pipe[3], { dir: [0, 0, -1] });
}

/** A flat floor, narrower than the car, with a small diffuser, and the upright boards ahead of the sidepods. */
function underside(m: Mesh, near: boolean) {
  const flat = (pts: Pt[], y: number, thick: number) => {
    const p = pts.map(([x, z]): P => [x, y, z]);
    if (near) m.plate('Trim', p, [0, thick, 0]);
    else m.face('Trim', p.map(([a, b, c]): P => [a, b + thick, c]), { dir: [0, 1, 0] });
  };
  flat([[0, 1.05], [0.1, 1.02], [0.24, 0.55], [0, 0.55]], 0.045, 0.05);
  flat([[0, 0.6], [0.5, 0.62], [0.7, 0.5], [0.76, 0.3], [0.77, -0.95], [0.72, -1.3], [0.53, -1.46], [0, -1.46]], 0.045, 0.028);
  // The board behind each front wheel: tall and plain, it leads the air in, with a slot down its middle and a foot that stands out.
  type Post = [x: number, z: number, low: number, high: number];
  const board = (mat: Mat, posts: Post[]) => sheet(m, near, mat, posts.map(([x, z, b, t]): P[] => [[x, b, z], [x - 0.02, t, z - 0.02]]), [-0.012, 0, 0]);
  board('Paint2', [[0.775, 0.79, 0.06, 0.5], [0.755, 0.62, 0.06, 0.555]]);
  board('Paint2', near ? [[0.79, 0.6, 0.06, 0.555], [0.775, 0.44, 0.06, 0.53], [0.77, 0.27, 0.06, 0.38], [0.77, 0.1, 0.06, 0.17]] : [[0.79, 0.6, 0.06, 0.555], [0.77, 0.27, 0.06, 0.38], [0.77, 0.1, 0.06, 0.17]]);
  if (near) {
    board('Trim', [[0.5, 0.8, 0.07, 0.36], [0.53, 0.6, 0.07, 0.4], [0.58, 0.42, 0.07, 0.34]]);
    sheet(m, near, 'Trim', [[[0.74, 0.06, 0.84], [0.8, 0.06, 0.82]], [[0.74, 0.06, 0.5], [0.85, 0.07, 0.5]], [[0.74, 0.06, 0.12], [0.82, 0.08, 0.1]]], [0, -0.012, 0]);
    // Two slats hold the board on the tub.
    for (const y of [0.2, 0.4]) rod(m, 'Trim', [0.27, y, 0.66], [0.75, y - 0.01, 0.7], 0.03, 0.007);
    // The edge of the floor ahead of the rear wheels.
    sheet(m, near, 'Paint2', [[[0.765, 0.075, -0.2], [0.765, 0.1, -0.24]], [[0.775, 0.075, -0.6], [0.79, 0.13, -0.62]], [[0.765, 0.075, -1], [0.775, 0.16, -1.04]], [[0.7, 0.075, -1.33], [0.7, 0.18, -1.36]]], [-0.01, 0, 0]);
  }
  // The diffuser: low and short.
  const row = (z: number, y: number, w: number): P[] => at(z, [[0, y + 0.02], [0.2, y], [w, y], [w + 0.01, 0.05]]);
  sheet(m, near, 'Dark', [row(-1.45, 0.055, 0.5), row(-1.8, 0.115, 0.5), row(-2.24, 0.24, 0.5)], [0.006, 0.014, 0], 'Trim');
  if (near) for (const x of [0.18, 0.34]) upright(m, 'near', 'Trim', x, [[-1.6, 0.05], [-2.2, 0.06], [-2.24, 0.235], [-1.8, 0.115]], 0.009);
}

/**
 * Low and open: a main plane that arches on either side of the nose, two slim flaps behind it with air between them, and curved
 * end plates. Every layer swoops up beside the nose and runs down and back to the end plate.
 */
function frontWing(m: Mesh, near: boolean) {
  /** Across, the front edge along the car, its height, the length, and how far the rear edge stands above the front one. */
  type Shape = [x: number, z: number, y: number, long: number, up: number][];
  const plane = (mat: Mat, thick: number, shape: Shape) =>
    blade(m, near, (near ? shape : shape.filter((_, i) => i % 2 === 0)).map(([x, z, y, long, up]): Span => [x, [z, y], ...(near ? [[z - long * 0.5, y + up * 0.12] as Pt] : []), [z - long, y + up]]), thick, mat, 'Dark');
  plane('Paint2', 0.018, [[0, 2.595, 0.08, 0.21, 0.012], [0.13, 2.58, 0.085, 0.21, 0.014], [0.27, 2.535, 0.125, 0.2, 0.018], [0.42, 2.485, 0.14, 0.19, 0.02], [0.6, 2.425, 0.118, 0.185, 0.02], [0.76, 2.375, 0.085, 0.175, 0.018], [0.872, 2.34, 0.068, 0.16, 0.014]]);
  plane('Paint', 0.011, [[0.125, 2.4, 0.15, 0.12, 0.035], [0.2, 2.375, 0.178, 0.13, 0.045], [0.3, 2.34, 0.205, 0.135, 0.052], [0.44, 2.292, 0.207, 0.135, 0.052], [0.6, 2.24, 0.178, 0.13, 0.05], [0.75, 2.19, 0.14, 0.12, 0.045], [0.852, 2.157, 0.122, 0.11, 0.04]]);
  plane('Paint', 0.011, [[0.14, 2.262, 0.235, 0.11, 0.045], [0.21, 2.235, 0.268, 0.12, 0.056], [0.31, 2.2, 0.294, 0.125, 0.062], [0.45, 2.15, 0.29, 0.125, 0.062], [0.6, 2.1, 0.257, 0.12, 0.06], [0.74, 2.05, 0.218, 0.11, 0.054], [0.835, 2.02, 0.198, 0.1, 0.05]]);
  // The end plates: low in front, they climb in one bow. Their top leans in over the wing, and their foot flares out ahead of the tyre.
  const plate: P[][] = [
    [[0.872, 0.055, 2.375], [0.866, 0.1, 2.372], [0.858, 0.155, 2.35]],
    [[0.882, 0.055, 2.26], [0.86, 0.165, 2.25], [0.84, 0.275, 2.215]],
    [[0.893, 0.055, 2.13], [0.858, 0.21, 2.11], [0.822, 0.362, 2.06]],
    [[0.906, 0.055, 2], [0.86, 0.23, 1.97], [0.808, 0.405, 1.92]],
    [[0.92, 0.075, 1.87], [0.868, 0.225, 1.855], [0.806, 0.39, 1.835]],
  ];
  sheet(m, near, 'Paint', near ? plate : plate.filter((_, i) => i % 2 === 0).map((r) => [r[0], r[2]]), [-0.012, 0, 0]);
  // The foot stands out from each and runs back in a point, with a second blade above it.
  sheet(m, near, 'Paint2', [[[0.872, 0.055, 2.33], [0.885, 0.055, 2.31]], [[0.885, 0.058, 2.15], [0.94, 0.066, 2.1]], [[0.905, 0.07, 1.94], [0.947, 0.1, 1.9]], [[0.92, 0.12, 1.8], [0.945, 0.14, 1.79]]], [0, -0.01, 0]);
  if (!near) return;
  sheet(m, near, 'Paint2', [[[0.862, 0.16, 2.24], [0.885, 0.155, 2.22]], [[0.868, 0.185, 2.08], [0.935, 0.185, 2.04]], [[0.862, 0.25, 1.9], [0.935, 0.265, 1.87]]], [0, -0.009, 0]);
  // The two short pillars under the nose, and the hinges of the flaps, which open on the straights.
  upright(m, 'near', 'Trim', 0.075, [[2.5, 0.19], [2.33, 0.215], [2.36, 0.09], [2.53, 0.088]], 0.014);
  for (const [x, z, y] of [[0.52, 2.27, 0.155], [0.52, 2.13, 0.235]]) upright(m, 'near', 'Steel', x, [[z + 0.03, y], [z + 0.01, y + 0.055], [z - 0.045, y + 0.075], [z - 0.04, y + 0.04]], 0.007);
}

/** Behind: three planes, one behind the other, between square plates, on two arms. There is no second wing below. */
function rearWing(m: Mesh, near: boolean) {
  const detail: Detail = near ? 'near' : 'far';
  const span = (z: number, y: number, long: number, up: number): Span[] => ([[0, 0], [0.22, 0.006], [0.42, 0.034], [0.555, 0.05]] as Pt[]).map(([x, lift]) => [x, [z, y + lift], [z - long * 0.45, y + lift + up * 0.25], [z - long, y + lift * 0.8 + up]]);
  blade(m, near, span(-2.06, 0.8, 0.23, 0.02), 0.024, 'Paint2', 'Paint2');
  blade(m, near, span(-2.275, 0.845, 0.16, 0.06), 0.012, 'Paint', 'Paint2');
  blade(m, near, span(-2.42, 0.922, 0.14, 0.07), 0.012, 'Paint', 'Paint2');
  // The plates: a square top, cut off below towards the front, and a leg that turns in to the diffuser.
  upright(m, detail, 'Paint2', 0.562, [[-2.03, 0.985], [-2.015, 0.93], [-2.07, 0.7], [-2.5, 0.7], [-2.59, 0.8], [-2.59, 1.015], [-2.3, 1.01]], 0.014);
  sheet(m, near, 'Paint2', [[[0.568, 0.71, -2.075], [0.568, 0.71, -2.5]], [[0.55, 0.53, -2.15], [0.55, 0.53, -2.45]], [[0.51, 0.24, -2.1], [0.51, 0.24, -2.33]]], [-0.012, 0, 0]);
  // A lamp up the rear edge of each plate.
  m.face('Taillight', [[0.55, 0.82, -2.595], [0.574, 0.82, -2.595], [0.574, 1.005, -2.595], [0.55, 1.005, -2.595]], { dir: [0, 0, -1] });
  if (near) m.face('Taillight', [[0.5705, 0.82, -2.59], [0.5705, 0.82, -2.565], [0.5705, 1.005, -2.565], [0.5705, 1.005, -2.59]], { dir: [1, 0, 0] });
  upright(m, detail, 'Trim', 0.085, [[-1.86, 0.52], [-1.98, 0.5], [-2.2, 0.795], [-2.1, 0.795]], 0.014);
  if (!near) return;
  // The motor that lays the flaps flat.
  m.hexa('Dark', [[0, 0.83, -2.1], [0.02, 0.83, -2.1], [0.02, 0.87, -2.12], [0, 0.87, -2.12], [0, 0.9, -2.46], [0.016, 0.9, -2.46], [0.016, 0.97, -2.46], [0, 0.97, -2.46]]);
}

function details(m: Mesh, near: boolean) {
  suspension(m, near ? 'near' : 'far', LATE_2020S);
  // The camera on the airbox, like a T.
  m.hexa('Trim', [[0, 1.03, -0.37], [0.02, 1.03, -0.37], [0.02, 1.03, -0.53], [0, 1.03, -0.53], [0, 1.115, -0.4], [0.014, 1.115, -0.4], [0.014, 1.115, -0.52], [0, 1.115, -0.52]]);
  m.hexa('Accent', [[0, 1.108, -0.37], [0.135, 1.11, -0.4], [0.135, 1.13, -0.4], [0, 1.144, -0.37], [0, 1.108, -0.54], [0.135, 1.11, -0.52], [0.135, 1.128, -0.52], [0, 1.136, -0.54]]);
  if (!near) return;
  // The mirrors stand far out over the mouths of the sidepods.
  rod(m, 'Trim', [0.26, 0.7, 0.58], [0.57, 0.775, 0.53], 0.024, 0.007);
  rod(m, 'Trim', [0.6, 0.68, 0.4], [0.61, 0.77, 0.47], 0.02, 0.006);
  const end = (z: number, w: number, h: number): P[] => [[0.61 - w, 0.8 - h, z], [0.61 + w, 0.8 - h, z], [0.61 + w, 0.8 + h, z], [0.61 - w, 0.8 + h, z]];
  m.hexa('Paint', [...end(0.55, 0.075, 0.018), ...end(0.45, 0.1, 0.034)]);
  m.face('Dark', end(0.447, 0.088, 0.026), { dir: [0, 0, -1] });
  // The speed probe on the nose.
  box(m, 'Trim', [0, 0.72, 1.32], [0.004, 0.055, 0.008]);
}

export function late2020s(detail: Detail): Node[] {
  const near = detail === 'near';
  const half = new Mesh();
  body(half, near);
  underside(half, near);
  frontWing(half, near);
  rearWing(half, near);
  details(half, near);
  halo(half, detail, SEAT);
  const m = half.mirrored();
  driver(m, detail, SEAT);
  return assemble(m, detail, LATE_2020S);
}
