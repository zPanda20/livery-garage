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
    sill: [[1.98, 0.9], [1.56, 0.935], [-1.23, 0.935], [-2.25, 0.89]],
    belt: [[1.98, 0.905], [1.56, 0.945], [1.0, 0.95], [-1.23, 0.95], [-1.8, 0.935], [-2.25, 0.9]],
    beltY: [[1.98, 0.36], [1.0, 0.36], [-1.0, 0.36], [-2.25, 0.46]],
    edge: [[1.98, 0.86], [1.56, 0.9], [1.0, 0.908], [0, 0.902], [-1.23, 0.9], [-1.8, 0.88], [-2.25, 0.85]],
    edgeY: [[1.98, 0.655], [1.75, 0.725], [1.56, 0.77], [1.1, 0.818], [0.6, 0.85], [0, 0.868], [-0.6, 0.878], [-1.23, 0.89], [-1.8, 0.88], [-2.25, 0.86]],
    crestX: [[1.98, 0.77], [1.56, 0.81], [0, 0.815], [-1.23, 0.81], [-2.25, 0.77]],
    crestY: [[1.98, 0.705], [1.75, 0.772], [1.56, 0.815], [1.1, 0.862], [0.6, 0.893], [0, 0.908], [-0.6, 0.918], [-1.23, 0.935], [-1.8, 0.926], [-2.25, 0.908]],
    innerX: [[1.98, 0.48], [1.56, 0.54], [1.1, 0.64], [0.6, 0.755], [-0.6, 0.755], [-1.2, 0.71], [-1.75, 0.62], [-2.25, 0.58]],
    innerY: [[1.98, 0.722], [1.75, 0.785], [1.56, 0.828], [1.1, 0.882], [0.6, 0.912], [0, 0.918], [-0.6, 0.928], [-1.23, 0.952], [-1.8, 0.946], [-2.25, 0.93]],
    middle: [[1.98, 0.728], [1.75, 0.795], [1.56, 0.842], [1.1, 0.915], [0.6, 0.955], [-1.23, 0.965], [-1.8, 0.958], [-2.25, 0.942]],
  },
  at: [1.98, 1.1, 0.95, 0.75, 0.58, 0.3, 0, -0.3, -0.6, -0.8, -1.74, -1.95, -2.25],
  keep: [1.98, 0.8, 0.58, -0.2, -0.8, -2.25],
  even: true,
  nose: [
    [[0, 0.13, 2.505], [0, 0.25, 2.53], [0, 0.4, 2.53], [0, 0.52, 2.475], [0, 0.605, 2.36]],
    [[0.27, 0.13, 2.49], [0.27, 0.25, 2.515], [0.27, 0.4, 2.513], [0.265, 0.522, 2.455], [0.25, 0.607, 2.338]],
    [[0.5, 0.13, 2.435], [0.5, 0.25, 2.458], [0.5, 0.4, 2.452], [0.49, 0.525, 2.388], [0.46, 0.624, 2.262]],
    [[0.68, 0.13, 2.33], [0.685, 0.25, 2.35], [0.685, 0.4, 2.342], [0.665, 0.53, 2.275], [0.63, 0.644, 2.165]],
    [[0.8, 0.13, 2.2], [0.808, 0.25, 2.215], [0.808, 0.4, 2.205], [0.785, 0.535, 2.15], [0.74, 0.667, 2.08]],
    [[0.87, 0.13, 2.08], [0.878, 0.25, 2.09], [0.878, 0.4, 2.085], [0.86, 0.54, 2.055], [0.815, 0.664, 2.024]],
  ],
  // It leans forward to the spoiler, over a bumper that is cut off high above the road.
  tail: [
    [[0, 0.32, -2.49], [0, 0.45, -2.54], [0, 0.6, -2.52], [0, 0.77, -2.42], [0, 0.93, -2.345]],
    [[0.27, 0.32, -2.485], [0.27, 0.45, -2.534], [0.27, 0.6, -2.513], [0.27, 0.77, -2.413], [0.27, 0.929, -2.34]],
    [[0.52, 0.32, -2.47], [0.52, 0.45, -2.515], [0.52, 0.6, -2.493], [0.52, 0.77, -2.395], [0.51, 0.925, -2.33]],
    [[0.72, 0.31, -2.43], [0.725, 0.45, -2.47], [0.725, 0.6, -2.447], [0.71, 0.765, -2.36], [0.67, 0.915, -2.315]],
    [[0.83, 0.3, -2.37], [0.838, 0.45, -2.4], [0.835, 0.6, -2.38], [0.815, 0.76, -2.32], [0.765, 0.895, -2.295]],
    [[0.878, 0.28, -2.31], [0.888, 0.45, -2.325], [0.885, 0.6, -2.31], [0.862, 0.755, -2.285], [0.825, 0.875, -2.272]],
  ],
  foot: [[0, 1.02], [0.28, 0.995], [0.5, 0.92], [0.67, 0.79], [0.75, 0.62]],
  roof: [
    [0.3, [0.755, 0.96], [0.605, 1.195], 1.24],
    [0.05, [0.758, 0.965], [0.61, 1.236], 1.282],
    [-0.3, [0.755, 0.97], [0.605, 1.25], 1.3],
    [-0.62, [0.745, 0.975], [0.595, 1.24], 1.29],
    [-0.92, [0.725, 0.98], [0.565, 1.2], 1.248],
    [-1.3, [0.69, 0.98], [0.525, 1.075], 1.11],
    [-1.7, [0.63, 0.95], [0.47, 0.955], 0.97],
  ],
  hidden: [0.59, -1.6],
  chassis: { front: FRONT, rear: REAR, well: 0.63, steps: 11, under: [[1.98, 0.13], [-1.62, 0.13], [-1.75, 0.16], [-2.25, 0.27]] },
};

export { front, rear, side };
/** Lamps and grilles lie on the skin like the stickers of the real cars; only a grille's opening is a hole. */
export class StockCar extends Shell {
  constructor(detail: Detail) {
    super(SPEC, detail);
    const { m, near } = this;
    const cabin = (p: P) => p[1] > 0.95 && p[0] < 0.78;
    this.windscreen(0.045, false);
    this.glass({ ...side, shape: [[0.5, 0.985], [0.24, 1.175], [0.05, 1.212], [-0.27, 1.222], [-0.3, 0.99]], zone: cabin });
    // The round quarter window.
    this.glass({ ...side, shape: [[-0.4, 0.995], [-0.38, 1.218], [-0.62, 1.208], [-0.82, 1.165], [-0.98, 1.085], [-1.03, 1.03], [-0.95, 0.995]], zone: cabin });
    this.glass({ axis: 1, shape: [[0, -0.95], [0.5, -0.95], [0.485, -1.28], [0.43, -1.62], [0, -1.68]], zone: (p) => p[1] > 0.95 && p[0] < 0.56 });
    if (near) {
      // Braces behind the rear window, and the straps that hold both windows.
      for (const x of [0.17, 0.35]) m.sticker({ axis: 1, on: ['Glass'], mat: 'Trim', depth: 0.004, shape: [[x, -0.97], [x + 0.018, -0.97], [x + 0.012, -1.6], [x - 0.006, -1.6]], zone: (p) => p[1] > 0.95 && p[0] < 0.56 });
      // The flap at the roof's edge, a thin rail that keeps the car on the ground when it spins.
      m.hexa('Trim', [[0.575, 1.24, 0.12], [0.59, 1.24, 0.12], [0.59, 1.262, 0.1], [0.575, 1.262, 0.1], [0.555, 1.2, -0.92], [0.57, 1.2, -0.92], [0.57, 1.222, -0.92], [0.555, 1.222, -0.92]]);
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
      m.face('Paint2', [[x0, 0.05, z0 + 0.02], [x1, 0.05, z1 + 0.012], [x1, 0.135, z1 + 0.004], [x0, 0.135, z0 + 0.004]], { dir });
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
    m.face('Trim', [[0.94, 0.055, 1.175], [0.94, 0.055, -0.85], [0.937, 0.135, -0.85], [0.937, 0.135, 1.175]], { dir: [1, 0, 0] });
    m.face('Trim', [[0, 0.08, 1.2], [0.94, 0.056, 1.175], [0.94, 0.056, -0.85], [0, 0.08, -0.85]], { dir: [0, -1, 0] });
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
    const at = ([x, z]: Pt, top: boolean, back: number): P => [x, top ? 1.095 - (x > 0.7 ? 0.02 : 0) : 0.895, (top ? z - lean : z) - back];
    for (let i = 1; i < foot.length; i++) {
      const [a, b] = [foot[i - 1], foot[i]];
      for (const [back, dir] of [[0, [0, 0.3, 1]], [0.012, [0, -0.3, -1]]] as [number, P][]) m.face('Paint2', [at(a, false, back), at(b, false, back), at(b, true, back), at(a, true, back)], { dir });
      m.face('Paint2', [at(a, true, 0), at(b, true, 0), at(b, true, 0.012), at(a, true, 0.012)], { dir: [0, 1, 0] });
    }
    const end = foot[foot.length - 1];
    m.face('Paint2', [at(end, false, 0), at(end, true, 0), at(end, true, 0.012), at(end, false, 0.012)], { dir: [1, 0, 0] });
    if (near) for (const x of [0.12, 0.36, 0.6]) {
      const z = -2.322 + x * 0.03;
      m.plate('Steel', [[x, 0.9, z - 0.012], [x, 1.06, z - 0.074], [x, 1.045, z - 0.085], [x, 0.905, z - 0.045]], [0.012, 0, 0]);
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
      m.sticker({ ...side, on: ['Glass'], mat: 'Dark', depth: 0.004, shape: [[0.12, 0.998], [0.1, 1.196], [-0.27, 1.212], [-0.285, 1.0]], zone: net });
      for (const z of [0.05, -0.04, -0.13, -0.22]) m.sticker({ ...side, on: ['Dark'], mat: 'Rim', depth: 0.002, shape: [[z, 1.0], [z, 1.202], [z - 0.02, 1.202], [z - 0.02, 1.0]], zone: net });
      for (const y of [1.03, 1.075, 1.12, 1.165]) m.sticker({ ...side, on: ['Dark'], mat: 'Rim', depth: 0.002, shape: [[0.105, y], [0.105, y + 0.013], [-0.275, y + 0.013], [-0.275, y]], zone: net });
      const filler = (r: number): Pt[] => Array.from({ length: 8 }, (_, k): Pt => [-1.98 + r * Math.cos((Math.PI * k) / 4), 0.765 + r * Math.sin((Math.PI * k) / 4)]);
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
