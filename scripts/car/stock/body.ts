import { Shell, type GtSpec } from '../gt1/shell';
import { front, rear, side } from '../class1/views';
import { type Detail, type Mat, type Node, type P, type Pt } from '../mesh';
import { assemble, FRONT, REAR } from './chassis';
import { word } from './letters';

/**
 * The body every Stock Car shares, after Luke's pictures of cars of about 1998 to 2007: a long rounded nose, flat sides without
 * doors, a small cabin with a round rear quarter window, and a tail cut off under an upright spoiler. The skin is the GT1 cars'
 * `Shell`, on these wheels. A make adds its face, its lamps, its name and its badges, and nothing else.
 */
const SPEC: GtSpec = {
  lines: {
    sill: [[1.98, 0.9], [1.5, 0.935], [-1.25, 0.935], [-2.25, 0.89]],
    belt: [[1.98, 0.905], [1.5, 0.945], [1.0, 0.95], [-1.25, 0.95], [-1.8, 0.935], [-2.25, 0.9]],
    beltY: [[1.98, 0.32], [1.0, 0.34], [-1.0, 0.34], [-2.25, 0.44]],
    edge: [[1.98, 0.86], [1.5, 0.9], [1.0, 0.908], [0, 0.902], [-1.25, 0.9], [-1.8, 0.88], [-2.25, 0.85]],
    edgeY: [[1.98, 0.59], [1.75, 0.673], [1.5, 0.735], [1.04, 0.76], [0.6, 0.775], [0, 0.786], [-0.6, 0.793], [-1.25, 0.8], [-1.8, 0.8], [-2.25, 0.79]],
    crestX: [[1.98, 0.77], [1.5, 0.81], [0, 0.815], [-1.25, 0.81], [-2.25, 0.77]],
    crestY: [[1.98, 0.642], [1.75, 0.719], [1.5, 0.771], [1.04, 0.801], [0.6, 0.816], [0, 0.826], [-0.6, 0.833], [-1.25, 0.844], [-1.8, 0.846], [-2.25, 0.838]],
    innerX: [[1.98, 0.48], [1.5, 0.54], [1.04, 0.64], [0.6, 0.755], [-0.6, 0.755], [-1.2, 0.71], [-1.75, 0.62], [-2.25, 0.58]],
    innerY: [[1.98, 0.65], [1.75, 0.722], [1.5, 0.775], [1.04, 0.828], [0.6, 0.831], [0, 0.836], [-0.6, 0.843], [-1.25, 0.86], [-1.8, 0.866], [-2.25, 0.86]],
    middle: [[1.98, 0.655], [1.75, 0.728], [1.5, 0.786], [1.04, 0.851], [0.6, 0.871], [-1.25, 0.873], [-1.8, 0.878], [-2.25, 0.872]],
  },
  at: [1.98, 1.02, 0.95, 0.75, 0.58, 0.3, 0, -0.3, -0.6, -0.8, -1.74, -1.95, -2.25],
  keep: [1.98, 0.8, 0.58, -0.2, -0.8, -2.25],
  even: true,
  // Low and thin: the bonnet runs on down to it in one long curve.
  nose: [
    [[0, 0.12, 2.56], [0, 0.219, 2.582], [0, 0.322, 2.575], [0, 0.406, 2.515], [0, 0.486, 2.385]],
    [[0.27, 0.12, 2.543], [0.27, 0.219, 2.566], [0.27, 0.322, 2.558], [0.265, 0.408, 2.495], [0.25, 0.488, 2.363]],
    [[0.5, 0.12, 2.485], [0.5, 0.219, 2.507], [0.5, 0.322, 2.497], [0.49, 0.412, 2.43], [0.46, 0.504, 2.288]],
    [[0.68, 0.12, 2.375], [0.685, 0.219, 2.394], [0.685, 0.322, 2.384], [0.665, 0.419, 2.312], [0.63, 0.526, 2.18]],
    [[0.8, 0.12, 2.225], [0.808, 0.219, 2.24], [0.808, 0.322, 2.23], [0.785, 0.431, 2.168], [0.74, 0.566, 2.085]],
    [[0.87, 0.12, 2.085], [0.878, 0.219, 2.095], [0.878, 0.322, 2.09], [0.86, 0.448, 2.06], [0.815, 0.592, 2.024]],
  ],
  // It leans forward to the spoiler, over a bumper that is cut off high above the road.
  tail: [
    [[0, 0.312, -2.49], [0, 0.416, -2.54], [0, 0.548, -2.52], [0, 0.708, -2.42], [0, 0.86, -2.345]],
    [[0.27, 0.312, -2.485], [0.27, 0.416, -2.534], [0.27, 0.548, -2.513], [0.27, 0.708, -2.413], [0.27, 0.859, -2.34]],
    [[0.52, 0.312, -2.47], [0.52, 0.416, -2.515], [0.52, 0.548, -2.493], [0.52, 0.708, -2.395], [0.51, 0.855, -2.33]],
    [[0.72, 0.303, -2.43], [0.725, 0.416, -2.47], [0.725, 0.548, -2.447], [0.71, 0.703, -2.36], [0.67, 0.845, -2.315]],
    [[0.83, 0.294, -2.37], [0.838, 0.416, -2.4], [0.835, 0.548, -2.38], [0.815, 0.698, -2.32], [0.765, 0.825, -2.295]],
    [[0.878, 0.275, -2.31], [0.888, 0.416, -2.325], [0.885, 0.548, -2.31], [0.862, 0.693, -2.285], [0.825, 0.805, -2.272]],
  ],
  foot: [[0, 1.04], [0.28, 1.015], [0.5, 0.94], [0.67, 0.81], [0.75, 0.64]],
  roof: [
    [0.3, [0.755, 0.87], [0.605, 1.106], 1.153],
    [0.05, [0.758, 0.875], [0.61, 1.146], 1.192],
    [-0.3, [0.755, 0.88], [0.605, 1.162], 1.212],
    [-0.62, [0.745, 0.885], [0.595, 1.152], 1.202],
    [-0.92, [0.725, 0.89], [0.565, 1.118], 1.166],
    [-1.3, [0.69, 0.89], [0.525, 1.008], 1.046],
    [-1.7, [0.63, 0.863], [0.47, 0.871], 0.885],
  ],
  hidden: [0.61, -1.6],
  chassis: { front: FRONT, rear: REAR, well: 0.63, steps: 11, under: [[1.98, 0.12], [-1.64, 0.13], [-1.76, 0.16], [-2.25, 0.27]] },
};

export { front, rear, side };
/** Lamps and grilles lie on the skin like the stickers of the real cars; only a grille's opening is a hole. */
export class StockCar extends Shell {
  constructor(detail: Detail) {
    super(SPEC, detail);
    const { m, near } = this;
    const cabin = (p: P) => p[1] > 0.862 && p[0] < 0.78;
    this.windscreen(0.045, false);
    this.glass({ ...side, shape: [[0.5, 0.897], [0.24, 1.087], [0.05, 1.124], [-0.27, 1.134], [-0.3, 0.902]], zone: cabin });
    // The round quarter window.
    this.glass({ ...side, shape: [[-0.4, 0.907], [-0.38, 1.13], [-0.62, 1.12], [-0.82, 1.077], [-0.98, 0.997], [-1.03, 0.942], [-0.95, 0.907]], zone: cabin });
    this.glass({ axis: 1, shape: [[0, -0.95], [0.5, -0.95], [0.485, -1.28], [0.43, -1.62], [0, -1.68]], zone: (p) => p[1] > 0.862 && p[0] < 0.56 });
    if (near) {
      // Braces behind the rear window, and the straps that hold both windows.
      for (const x of [0.17, 0.35]) m.sticker({ axis: 1, on: ['Glass'], mat: 'Trim', depth: 0.004, shape: [[x, -0.97], [x + 0.018, -0.97], [x + 0.012, -1.6], [x - 0.006, -1.6]], zone: (p) => p[1] > 0.862 && p[0] < 0.56 });
      // The flap at the roof's edge, a thin rail that keeps the car on the ground when it spins.
      m.hexa('Trim', [[0.575, 1.152, 0.12], [0.59, 1.152, 0.12], [0.59, 1.174, 0.1], [0.575, 1.174, 0.1], [0.555, 1.112, -0.92], [0.57, 1.112, -0.92], [0.57, 1.134, -0.92], [0.555, 1.134, -0.92]]);
    }
    this.lower();
    this.spoiler();
  }

  /** The black strip round the foot of the nose with its bolts, the skirts, and the dark underside. */
  private lower() {
    const { m, near } = this;
    const nose: Pt[] = [...(SPEC.nose.map(([[x, , z]]) => [x, z]) as Pt[]).filter((_, i) => near || i % 2 === 0), [0.9, 1.98], [0.925, 1.95]];
    for (let i = 1; i < nose.length; i++) {
      const [[x0, z0], [x1, z1]] = [nose[i - 1], nose[i]];
      const dir: P = [z0 - z1, 0, x1 - x0];
      m.face('Paint2', [[x0, 0.05, z0 + 0.02], [x1, 0.05, z1 + 0.012], [x1, 0.125, z1 + 0.004], [x0, 0.125, z0 + 0.004]], { dir });
      // Four bolts on each side.
      if (near && i < 5) {
        const l = Math.hypot(x1 - x0, z1 - z0);
        const [x, z] = [(x0 + x1) / 2 + (dir[0] / l) * 0.008, (z0 + z1) / 2 + 0.01 + (dir[2] / l) * 0.008];
        const [dx, dz] = [((x1 - x0) / l) * 0.011, ((z1 - z0) / l) * 0.011];
        m.face('Steel', [[x - dx, 0.092, z - dz], [x, 0.081, z], [x + dx, 0.092, z + dz], [x, 0.103, z]], { dir });
      }
    }
    m.face('Trim', [...nose.map(([x, z]): P => [x, 0.052, z]), [0.6, 0.052, 1.2], [0, 0.052, 1.2]], { dir: [0, -1, 0] });
    // The skirt between the wheels, with the ends of the exhaust pipes in it.
    m.face('Trim', [[0.94, 0.055, 1.115], [0.94, 0.055, -0.865], [0.937, 0.125, -0.865], [0.937, 0.125, 1.115]], { dir: [1, 0, 0] });
    m.face('Trim', [[0, 0.08, 1.2], [0.94, 0.056, 1.115], [0.94, 0.056, -0.865], [0, 0.08, -0.865]], { dir: [0, -1, 0] });
    if (near) for (const z of [-0.42, -0.53]) m.face('Steel', [[0.944, 0.07, z], [0.944, 0.07, z - 0.085], [0.944, 0.115, z - 0.085], [0.944, 0.115, z]], { dir: [1, 0, 0] });
    // Behind the rear wheels the car is open below: a dark floor, and the edge of the fuel cell.
    m.face('Dark', [[0, 0.24, -0.85], [0.62, 0.24, -0.85], [0.62, 0.3, -2.44], [0, 0.31, -2.47]], { dir: [0, -1, 0] });
    m.face('Dark', [[0.62, 0.16, -1.62], [0.9, 0.16, -1.66], [0.87, 0.28, -2.28], [0.8, 0.3, -2.36], [0.62, 0.31, -2.44]], { dir: [0, -1, 0] });
    if (near) m.hexa('Trim', [[0, 0.2, -1.75], [0.4, 0.2, -1.75], [0.4, 0.32, -1.75], [0, 0.32, -1.75], [0, 0.22, -2.3], [0.38, 0.22, -2.3], [0.38, 0.32, -2.3], [0, 0.32, -2.3]]);
  }

  /** The upright blade across the tail, bent like the tail and held up from behind. */
  private spoiler() {
    const { m, near } = this;
    const foot: Pt[] = near ? [[0, -2.325], [0.3, -2.32], [0.55, -2.308], [0.76, -2.285]] : [[0, -2.325], [0.76, -2.285]];
    const lean = 0.075;
    const at = ([x, z]: Pt, top: boolean, back: number): P => [x, top ? 1.008 - (x > 0.7 ? 0.02 : 0) : 0.823, (top ? z - lean : z) - back];
    for (let i = 1; i < foot.length; i++) {
      const [a, b] = [foot[i - 1], foot[i]];
      for (const [back, dir] of [[0, [0, 0.3, 1]], [0.012, [0, -0.3, -1]]] as [number, P][]) m.face('Paint2', [at(a, false, back), at(b, false, back), at(b, true, back), at(a, true, back)], { dir });
      m.face('Paint2', [at(a, true, 0), at(b, true, 0), at(b, true, 0.012), at(a, true, 0.012)], { dir: [0, 1, 0] });
    }
    const end = foot[foot.length - 1];
    m.face('Paint2', [at(end, false, 0), at(end, true, 0), at(end, true, 0.012), at(end, false, 0.012)], { dir: [1, 0, 0] });
    if (near) for (const x of [0.12, 0.36, 0.6]) {
      const z = -2.322 + x * 0.03;
      m.plate('Steel', [[x, 0.828, z - 0.012], [x, 0.973, z - 0.074], [x, 0.958, z - 0.085], [x, 0.833, z - 0.045]], [0.012, 0, 0]);
    }
  }

  /** A shape on the nose or the tail, like a sticker. Later ones lie on earlier ones. */
  sticker(view: typeof front | typeof rear, mat: Mat, shape: Pt[], on: Mat[] = ['Paint'], depth = 0.0025) {
    this.m.sticker({ ...view, mat, shape, on, depth: this.near ? depth : depth * 1.6 });
  }

  /** The opening of a grille, with bars across it if there are any. */
  mouth(shape: Pt[], bars: { y: number; mat?: Mat; thick?: number }[] = [], depth = 0.03) {
    this.cut({ ...front, mat: 'Dark', depth, shape });
    if (!this.near) return;
    const wide = Math.max(...shape.map(([x]) => x));
    for (const { y, mat = 'Trim', thick = 0.01 } of bars) this.m.sticker({ ...front, on: ['Dark'], mat, depth: depth * 0.6, shape: clipped(shape, y, thick, wide) });
  }

  /** A mesh of diamonds in a grille, `step` wide. `rows` are the heights where they meet. */
  mesh(shape: Pt[], rows: number[], step: number, depth = 0.03) {
    if (!this.near) return;
    const bar = 0.006;
    for (const [i, [low, high]] of rows.slice(1).map((y, k): Pt => [rows[k], y]).entries()) {
      const end = Math.min(reachAt(shape, low + 0.002), reachAt(shape, high - 0.002)) - 0.006;
      // Every other bar leans the other way, and every other row starts with the other one.
      for (let k = 0; (k + 1) * (step / 2) < end; k++) {
        const [x0, x1] = [k * (step / 2), (k + 1) * (step / 2)];
        const [a, b] = (k + i) % 2 ? [x1, x0] : [x0, x1];
        this.m.sticker({ ...front, on: ['Dark'], mat: 'Trim', depth: depth * 0.6, shape: ([[a - bar, low], [a + bar, low], [b + bar, high], [b - bar, high]] as Pt[]).map(([x, y]): Pt => [Math.max(0, x), y]) });
      }
    }
  }

  /** The whole car, with what isn't the same on both sides: the driver's window net, the fuel filler, and the name on the nose. */
  finish(name: { text: string; y: number; height: number; wide?: number }): Node[] {
    const { near, detail } = this;
    const m = this.m.mirrored();
    if (near) {
      const net = (p: P) => p[0] > 0 && p[2] > -0.32;
      m.sticker({ ...side, on: ['Glass'], mat: 'Dark', depth: 0.004, shape: [[0.12, 0.91], [0.1, 1.108], [-0.27, 1.124], [-0.285, 0.912]], zone: net });
      for (const z of [0.05, -0.04, -0.13, -0.22]) m.sticker({ ...side, on: ['Dark'], mat: 'Rim', depth: 0.002, shape: [[z, 0.912], [z, 1.114], [z - 0.02, 1.114], [z - 0.02, 0.912]], zone: net });
      for (const y of [0.942, 0.987, 1.032, 1.077]) m.sticker({ ...side, on: ['Dark'], mat: 'Rim', depth: 0.002, shape: [[0.105, y], [0.105, y + 0.013], [-0.275, y + 0.013], [-0.275, y]], zone: net });
      const filler = (r: number): Pt[] => Array.from({ length: 8 }, (_, k): Pt => [-1.98 + r * Math.cos((Math.PI * k) / 4), 0.705 + r * Math.sin((Math.PI * k) / 4)]);
      m.sticker({ ...side, mat: 'Steel', depth: 0.004, shape: filler(0.052), zone: (p) => p[0] > 0.7 });
      m.sticker({ ...side, on: ['Steel'], mat: 'Trim', depth: 0.002, shape: filler(0.034), zone: (p) => p[0] > 0.7 });
      // Seen from the front, the car's left is on the right: so the word reads from there.
      for (const shape of word(name.text, name.height, name.wide)) m.sticker({ ...front, on: ['Paint', 'Dark'], mat: 'Name', depth: 0.004, shape: shape.map(([x, y]): Pt => [x, y + name.y]) });
    }
    return assemble(m, detail);
  }
}

/** How far from the middle a shape goes at one height. */
function reachAt(shape: Pt[], h: number): number {
  const xs = shape.flatMap(([x0, y0], i) => {
    const [x1, y1] = shape[(i + 1) % shape.length];
    return (y0 - h) * (y1 - h) <= 0 && y0 !== y1 ? [x0 + ((x1 - x0) * (h - y0)) / (y1 - y0)] : [];
  });
  return Math.max(...xs);
}
/** A bar at one height, as long as the opening is there. */
function clipped(shape: Pt[], y: number, thick: number, wide: number): Pt[] {
  const reach = (h: number) => Math.min(wide, reachAt(shape, h)) - 0.004;
  return [[0, y], [reach(y), y], [reach(y + thick), y + thick], [0, y + thick]];
}
