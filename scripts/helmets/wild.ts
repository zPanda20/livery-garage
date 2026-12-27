/** The wild ones among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, beside, type Ctx, crown, type Design, dice, disc, draw, drift, face, fill, GROUND, ground, hex, level, MARK, mix, over, type Pt, rear, SHADE, shade, sheet, side, smooth, step, trace, tube, twice, wrap } from './paper';

/** Something large holds the driver by the head: eight arms come round from the back, and two eyes look out of it. */
export function kraken(): Design {
  /** An arm: along a line, and then it rolls up, to the left (1) or to the right (-1). */
  const arm = (points: Pt[], turn: 1 | -1, size: number): Pt[] => {
    const line = smooth(points);
    let [x, y] = line[line.length - 1];
    const [px, py] = line[line.length - 3];
    let a = Math.atan2(y - py, x - px);
    for (let i = 0; i < 90; i++) {
      const r = size * (1 - i / 104);
      a += turn * 0.115;
      x += Math.cos(a) * r * 0.115;
      y += Math.sin(a) * r * 0.115;
      line.push([x, y]);
    }
    return line;
  };
  const paint = (c: Ctx, line: Pt[], wide: number, under: number) => {
    const half = (t: number) => wide * (1 - t) ** 0.8 + 1;
    const long = line.reduce((sum, at, i) => sum + (i ? Math.hypot(at[0] - line[i - 1][0], at[1] - line[i - 1][1]) : 0), 0);
    fill(c, tube(line, half, 160), MARK, 4.4);
    c.save();
    trace(c, tube(line, half, 160));
    c.clip();
    // The dark back of the arm, and the pale underside with its suckers.
    fill(c, tube(Array.from({ length: 120 }, (_, i) => beside(line, i / 119, -under * half(i / 119) * 0.86)), (t) => half(t) * 0.42), 'rgb(120,0,110)');
    c.restore();
    for (let t = 0.02; t < 0.93; ) {
      const r = half(t) * 0.32;
      const at = beside(line, t, under * half(t) * 0.58);
      disc(c, at, r, SHADE);
      disc(c, at, r * 0.8, ACCENT);
      disc(c, at, r * 0.34, SHADE);
      t += (r * 2.5) / Math.max(150, long);
    }
  };
  const arms = sheet((c) => {
    c.lineJoin = 'round';
    paint(c, arm([[190, -112], [130, -128], [60, -112], [10, -126]], 1, 24), 13, -1);
    paint(c, arm([[190, 108], [120, 116], [50, 104], [-20, 114], [-66, 106]], 1, 22), 14, -1);
    paint(c, arm([[190, -56], [130, -76], [70, -58], [16, -84], [-50, -72], [-92, -78]], 1, 26), 17, -1);
    paint(c, arm([[190, 58], [130, 76], [74, 50], [20, 74], [-40, 62], [-96, 78]], -1, 24), 18, 1);
    paint(c, arm([[190, 0], [140, 18], [96, -6], [66, 18]], 1, 27), 15, -1);
    // Bubbles.
    const random = dice(20000);
    for (let i = 0; i < 26; i++) {
      const at: Pt = [-170 + random() * 230, -120 + random() * 230];
      const r = 1.4 + random() * 3.4;
      c.beginPath();
      c.arc(...at, r, 0, 7);
      c.lineWidth = 0.9;
      c.strokeStyle = 'rgba(0,255,0,0.55)';
      c.stroke();
    }
  });
  const head = sheet((c) => {
    c.lineJoin = 'round';
    const mantle = smooth([[0, -128], [44, -112], [66, -66], [56, -14], [70, 22], [58, 62], [0, 74], [-58, 62], [-70, 22], [-56, -14], [-66, -66], [-44, -112]], true);
    fill(c, mantle, MARK, 5);
    c.save();
    trace(c, mantle);
    c.clip();
    for (const [x, y, r] of [[0, -92, 13], [-26, -74, 8], [27, -70, 9], [-8, -58, 7], [14, -46, 5], [-34, -98, 5], [32, -100, 6], [-20, -36, 4]] as const) disc(c, [x, y], r, 'rgb(150,0,85)');
    c.restore();
    twice(c, () => {
      fill(c, smooth([[14, 6], [34, -8], [58, 4], [48, 26], [26, 28]], true), ACCENT, 5);
      fill(c, smooth([[22, 10], [36, 7], [52, 11], [36, 18]], true), SHADE);
      fill(c, tube(smooth([[8, 0], [32, -17], [66, -4]]), (t) => 4.4 * Math.sin(Math.PI * t) ** 0.6), SHADE);
    });
  });
  return (p) => {
    const [, y] = p;
    // Light falls into the water from above, in a moving net.
    const net = Math.abs(drift(p, 26)) + Math.abs(drift([p[2], p[0], p[1]], 19)) * 0.6;
    let c = mix(ground, shade, step(70, -110, y) * 0.8);
    c = mix(c, accent, step(0.13, 0.03, net) * 0.3 * step(-60, 110, y));
    c = over(c, arms, level(p));
    return p[2] < -20 ? over(c, head, rear(p)) : c;
  };
}

/** A river dragon in gold leaf on red lacquer. It winds round the hinge and looks ahead, with a pearl before it. */
export function goldDragon(): Design {
  const spine = smooth([[-62, 80], [-26, 66], [14, 62], [48, 88], [92, 92], [116, 62], [84, 34], [66, 2], [98, -24], [132, -48], [110, -86], [66, -76], [30, -92], [-12, -76], [-56, -92], [-100, -78]]);
  const half = (t: number) => 14.5 * Math.min(1, 0.72 + t * 3) * (1 - step(0.45, 1, t) ** 1.4 * 0.86);
  const cloud = (c: Ctx, x: number, y: number, k: number) => {
    c.save();
    c.translate(x, y);
    c.scale(k, Math.abs(k));
    for (const [dx, dy, r] of [[-14, 2, 8], [14, 3, 7], [0, -5, 11], [24, 6, 4.5], [-24, 6, 4.5]] as const) {
      disc(c, [dx, dy], r + 1, SHADE);
      disc(c, [dx, dy], r, MARK);
      c.beginPath();
      c.arc(dx, dy, r * 0.55, 2.4, 7.6);
      c.lineWidth = 1.3;
      c.strokeStyle = SHADE;
      c.stroke();
    }
    fill(c, tube(smooth([[-40, 10], [-8, 8], [20, 11], [52, 8]]), (t) => 2.8 * Math.sin(Math.PI * t) ** 0.7), MARK, 1.6);
    c.restore();
  };
  const claw = (c: Ctx, t: number, s: number, turn: number) => {
    const from = beside(spine, t, s * half(t) * 0.5);
    c.save();
    c.translate(...from);
    c.rotate(turn);
    fill(c, tube(smooth([[0, 0], [9, 9], [6, 21], [14, 29]]), (u) => 5.4 - 2.4 * u), MARK, 2.6);
    for (const a of [-0.9, -0.15, 0.6, 1.5]) fill(c, tube(smooth([[14, 29], [14 + Math.sin(a) * 8, 29 + Math.cos(a) * 8], [14 + Math.sin(a + 0.5) * 15, 29 + Math.cos(a + 0.5) * 15]]), (u) => 2.4 * (1 - u)), ACCENT, 1.8);
    c.restore();
  };
  const art = sheet((c) => {
    c.lineJoin = 'round';
    for (const [x, y, k] of [[60, -122, 0.9], [-50, -122, -0.8], [40, -44, 0.6], [160, 24, 1], [176, -80, 0.9], [150, 108, 0.9], [0, 112, 0.9]] as const) cloud(c, x, y, k);
    claw(c, 0.2, -1, -2.2);
    claw(c, 0.63, 1, 0.3);
    // Fins along the back.
    for (let t = 0.05; t < 0.97; t += 0.021) fill(c, [beside(spine, t - 0.012, half(t) * 0.8), beside(spine, t + 0.022, half(t) + 8.5 * (1 - t * 0.6)), beside(spine, t + 0.016, half(t) * 0.8)], ACCENT, 1.8);
    const body = tube(spine, half, 200);
    fill(c, body, MARK, 3.4);
    c.save();
    trace(c, body);
    c.clip();
    // Scales on the back, plates on the belly.
    c.lineWidth = 0.95;
    c.strokeStyle = 'rgba(0,0,255,0.8)';
    for (let i = 0; i < 128; i++) {
      const t = i / 128;
      for (let k = -1; k <= 4; k++) {
        const o = (k + (i % 2) * 0.5) * 5.6 - 5;
        c.beginPath();
        c.moveTo(...beside(spine, t, o - 2.8));
        c.quadraticCurveTo(...beside(spine, t + 0.0135, o), ...beside(spine, t, o + 2.8));
        c.stroke();
      }
    }
    fill(c, tube(Array.from({ length: 160 }, (_, i) => beside(spine, i / 159, -half(i / 159) * 0.82)), (t) => half(t) * 0.42, 160), ACCENT);
    for (let t = 0; t < 1; t += 0.0125) draw(c, [beside(spine, t, -half(t) * 1.1), beside(spine, t + 0.004, -half(t) * 0.42)], 0.9, SHADE);
    c.restore();
    // The tail ends in a flame.
    for (const [dx, dy] of [[-30, -16], [-36, 0], [-26, 14]]) fill(c, tube(smooth([[-98, -79], [-98 + dx * 0.5, -77 + dy * 0.9], [-98 + dx, -76 + dy]]), (t) => 4.4 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.2))), ACCENT, 1.6);
    // The head, looking forwards.
    c.save();
    c.translate(-66, 76);
    c.rotate(0.05);
    c.scale(1.3, 1.3);
    for (let i = 0; i < 8; i++) {
      const a = -1.9 + i * 0.42;
      const l = 34 + 7 * Math.sin(i * 2.3);
      fill(c, tube(smooth([[8, 0], [8 + Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.6 + 3], [8 + Math.cos(a - 0.35) * l, Math.sin(a - 0.35) * l]]), (t) => 5.4 * (1 - t) ** 0.8), i % 2 ? ACCENT : MARK, 2);
    }
    for (const [dy, l] of [[-6, 1], [-2, 0.8]]) fill(c, tube(smooth([[2, -12 + dy], [16 * l, -30 + dy], [36 * l, -36 + dy], [52 * l, -52 + dy]]), (t) => 3.6 * (1 - t) ** 0.7), ACCENT, 2);
    fill(c, smooth([[4, 12], [-16, 18], [-36, 17], [-44, 11], [-34, 26], [-12, 30], [8, 24]], true, 8), MARK, 2.8);
    fill(c, smooth([[-2, 8], [-22, 10], [-40, 8], [-34, 16], [-12, 19], [2, 16]], true, 8), SHADE);
    fill(c, smooth([[16, 14], [18, -6], [6, -17], [-8, -15], [-16, -7], [-34, -8], [-44, -14], [-52, -8], [-50, 3], [-40, 9], [-22, 8], [-8, 10], [2, 17]], true, 8), MARK, 2.8);
    for (let i = 0; i < 5; i++) fill(c, [[-42 + i * 8, 7], [-37 + i * 8, 7.5], [-40 + i * 8, i ? 13 : 17]], ACCENT);
    for (let i = 0; i < 4; i++) fill(c, [[-36 + i * 8, 18], [-31 + i * 8, 19], [-34 + i * 8, 12]], ACCENT);
    fill(c, smooth([[-14, -6], [-5, -9], [4, -5], [-5, -1]], true, 6), ACCENT, 2);
    disc(c, [-6, -5], 2.3, SHADE);
    disc(c, [-46, -7], 1.9, SHADE);
    fill(c, tube(smooth([[-17, -9], [-6, -15], [8, -11]]), (t) => 2.4 * Math.sin(Math.PI * t) ** 0.5), ACCENT, 1.6);
    // Whiskers.
    fill(c, tube(smooth([[-46, 0], [-64, 8], [-72, 26], [-94, 30], [-108, 20]]), (t) => 1.9 * (1 - t * 0.7)), ACCENT, 1.4);
    fill(c, tube(smooth([[-44, -10], [-60, -22], [-80, -16], [-94, -30]]), (t) => 1.9 * (1 - t * 0.7)), ACCENT, 1.4);
    c.restore();
  });
  const pearl = sheet((c) => {
    for (let i = 0; i < 5; i++) {
      const a = -2.5 + i * 0.4;
      fill(c, tube(smooth([[Math.cos(a) * 12, 72 + Math.sin(a) * 12], [Math.cos(a + 0.3) * 26, 72 + Math.sin(a + 0.3) * 26], [Math.cos(a + 0.1) * 40, 72 + Math.sin(a + 0.1) * 40]]), (t) => 6 * (1 - t) ** 0.8), MARK, 2);
    }
    disc(c, [0, 72], 18, SHADE);
    disc(c, [0, 72], 16, ACCENT);
    c.beginPath();
    c.arc(0, 72, 9, 0.2, 4.4);
    c.lineWidth = 2;
    c.strokeStyle = MARK;
    c.stroke();
  });
  return (p) => {
    const [u, v] = side(p);
    // Lacquer with a lattice of squares that turn a corner.
    const [a, b] = [wrap(u + v, 26) - 13, wrap(u - v, 26) - 13];
    const m = Math.max(Math.abs(a), Math.abs(b));
    let c = mix(ground, shade, step(30, -125, p[1]) * 0.5);
    c = mix(c, shade, step(1, 0.6, Math.min(Math.abs(m - 12.4), Math.abs(m - 8.4), Math.abs(m - 4.2))) * 0.3);
    c = over(c, art, level(p));
    return p[2] > 0 && p[1] < 0 ? over(c, pearl, face(p)) : c;
  };
}

/** A pressed sprig from a plant book, dark leaves on cream, with one fine line following each stem. */
export function botanica(): Design {
  const leaf = (c: Ctx, from: Pt, a: number, long: number, colour: string) => {
    c.save();
    c.translate(...from);
    c.rotate(a);
    const rib = smooth([[0, 0], [long * 0.5, -long * 0.05], [long, long * 0.05]]);
    const half = (t: number) => long * 0.21 * Math.sin(Math.PI * t ** 0.8) ** 0.85;
    fill(c, tube(rib, half), colour, 2.2, GROUND);
    fill(c, tube(rib, (t) => 0.75 * (1 - t)), GROUND);
    for (let i = 1; i < 6; i++) for (const s of [1, -1]) draw(c, [beside(rib, i / 7), beside(rib, i / 7 + 0.17, s * half(i / 7 + 0.17) * 0.8)], 0.55, GROUND);
    c.restore();
  };
  const sprig = (c: Ctx, line: Pt[], count: number, long: number) => {
    const stem = smooth(line);
    fill(c, tube(stem, (t) => 1.7 * (1 - t * 0.6)), MARK, 1.6, GROUND);
    for (const off of [11, -11]) draw(c, Array.from({ length: 50 }, (_, i) => beside(stem, i / 49, off + 5 * Math.sin((i / 49) * 7))), 0.9, ACCENT);
    for (let i = 0; i < count; i++) {
      const t = 0.08 + (i / count) * 0.9;
      const [a, b] = [beside(stem, t), beside(stem, t + 0.02)];
      const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const l = long * (0.72 + 0.34 * Math.sin(Math.PI * Math.min(1, t + 0.1)) + (i % 3) * 0.05);
      for (const s of i % 5 === 4 ? [1] : [1, -1]) leaf(c, a, way + s * (0.95 - t * 0.35), l, i % 4 === 2 && s > 0 ? ACCENT : MARK);
    }
    const [a, b] = [beside(stem, 0.97), beside(stem, 1)];
    leaf(c, b, Math.atan2(b[1] - a[1], b[0] - a[0]), long * 0.9, MARK);
    // Berries.
    for (const t of [0.3, 0.62]) for (const s of [1, -1]) {
      const at = beside(stem, t, s * long * 0.44);
      draw(c, [beside(stem, t - 0.05), at], 0.9, MARK);
      disc(c, at, 3.4, ACCENT);
    }
  };
  const art = sheet((c) => {
    c.lineJoin = 'round';
    sprig(c, [[176, 88], [128, 60], [92, 22], [84, -28], [52, -74], [-8, -96], [-70, -98]], 10, 43);
    sprig(c, [[112, 104], [60, 82], [6, 74], [-58, 76], [-120, 66]], 7, 38);
    sprig(c, [[186, -30], [146, -58], [120, -100], [70, -134]], 5, 37);
    sprig(c, [[160, 60], [146, 20], [150, -14]], 3, 29);
  });
  const middle = sheet((c) => sprig(c, [[0, -76], [3, -30], [-3, 20], [0, 66]], 6, 32));
  return (p) => {
    // Two thin frames, as on an old plate, and the grain of the paper.
    let c = mix(ground, shade, 0.16 + 0.16 * drift(p, 40));
    c = over(c, art, level(p));
    return p[1] > 60 ? over(c, middle, crown(p)) : c;
  };
}

/** Jungle, leaf over leaf. Whoever looks long enough finds that it looks back. */
export function jungleCat(): Design {
  const [night, moss, green, lime, fur, flame, cream, black, pink] = ['#06201c', '#0d4a34', '#1b7a4a', '#7cc24a', '#f08a1d', '#ffb640', '#fff3d6', '#0c0a0b', '#ff4f8f'];
  const random = dice(1894);
  /** A leaf with deep cuts, like a window plant's. */
  const window = (c: Ctx, [x, y]: Pt, turn: number, r: number, colour: string, rib: string) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    const line: Pt[] = [];
    for (const s of [1, -1]) {
      const half: Pt[] = [[-r * 0.16, 0]];
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const w = r * (0.72 * Math.sin(Math.PI * (0.2 + 0.72 * t)) ** 0.8);
        const at = r * (-0.42 + 1.24 * t);
        half.push([at - r * 0.02, s * w], [at + r * 0.13, s * w * 0.97]);
        if (i < 5) half.push([at + r * 0.115, s * w * 0.36], [at + r * 0.17, s * w * 0.36]);
      }
      if (s === 1) line.push(...half, [r, 0]);
      else line.push(...half.reverse());
    }
    fill(c, line, colour, 2.6, night);
    draw(c, [[-r * 0.16, 0], [r * 0.94, 0]], r * 0.035, rib);
    for (let i = 0; i < 6; i++) for (const s of [1, -1]) draw(c, smooth([[r * (-0.2 + i * 0.2), 0], [r * (-0.22 + i * 0.225), s * r * 0.3], [r * (-0.3 + i * 0.25), s * r * 0.5 * Math.sin(Math.PI * (0.25 + i * 0.13))]]), r * 0.016, rib);
    c.restore();
  };
  const palm = (c: Ctx, line: Pt[], long: number, colour: string, rib: string) => {
    const stem = smooth(line);
    for (let i = 0; i < 22; i++) {
      const t = i / 22;
      const [a, b] = [beside(stem, t), beside(stem, t + 0.03)];
      const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (const s of [1, -1]) {
        const l = long * Math.sin(Math.PI * (0.16 + t * 0.8)) ** 0.7;
        const to = way + s * (1.05 - t * 0.55);
        fill(c, tube(smooth([a, [a[0] + Math.cos(to) * l * 0.5, a[1] + Math.sin(to) * l * 0.5], [a[0] + Math.cos(to - s * 0.24) * l, a[1] + Math.sin(to - s * 0.24) * l]], false, 6), (u) => 3 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)), 12), colour, 1.3, night);
      }
    }
    fill(c, tube(stem, (t) => 1.4 * (1 - t * 0.6)), rib);
  };
  const leaves = sheet((c) => {
    c.lineJoin = 'round';
    // The gap in the leaves is behind the hinge, and what is in it has stripes.
    for (let i = 0; i < 34; i++) {
      const [a, d] = [random() * 6.283, 96 + random() * 100];
      window(c, [64 + Math.cos(a) * d, Math.sin(a) * d], a + Math.PI + (random() - 0.5), 28 + random() * 16, moss, green);
    }
    palm(c, [[196, 60], [130, 70], [60, 92], [-20, 100]], 34, green, lime);
    palm(c, [[190, -70], [120, -96], [40, -104], [-40, -128]], 34, green, lime);
    palm(c, [[-60, 120], [-84, 84], [-130, 62], [-180, 66]], 27, green, lime);
    window(c, [138, 38], 2.75, 46, lime, moss);
    window(c, [122, -58], 3.7, 46, green, lime);
    window(c, [24, 78], -2.1, 34, lime, moss);
    window(c, [-40, -84], 0.5, 34, lime, moss);
    window(c, [-96, 84], -0.5, 32, green, lime);
    window(c, [-112, -92], 0.8, 32, green, lime);
    for (const [x, y, k] of [[110, 88, 1], [-14, -104, 0.8], [-70, 66, 0.7]] as const) {
      // Orchids.
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      for (let i = 0; i < 5; i++) {
        c.rotate((Math.PI * 2) / 5);
        fill(c, smooth([[0, 0], [8, -8], [6, -20], [0, -25], [-6, -20], [-8, -8]], true, 6), pink, 1.8, '#7d1040');
      }
      disc(c, [0, 0], 4.6, flame);
      c.restore();
    }
  });
  const eyes = sheet((c) => {
    c.lineJoin = 'round';
    twice(c, () => {
      // The brow is all there is to see: fur, black lines, and two eyes.
      fill(c, smooth([[-2, -58], [44, -54], [84, -62], [92, -84], [66, -112], [30, -118], [-2, -124]], false), fur);
      for (const line of [[[0, -122], [2, -104], [8, -92]], [[14, -120], [18, -106], [22, -98]], [[30, -118], [38, -108], [54, -104]], [[90, -84], [76, -92], [62, -96]], [[88, -70], [76, -74], [68, -78]], [[2, -88], [7, -76], [6, -62]]] as Pt[][]) fill(c, tube(smooth(line), (t) => 3.6 * (1 - t) ** 0.7), black);
      fill(c, smooth([[20, -98], [42, -100], [60, -92], [44, -92]], true), cream);
      fill(c, smooth([[14, -66], [28, -84], [50, -86], [64, -76], [44, -66]], true), black, 5, black);
      fill(c, smooth([[18, -68], [30, -81], [48, -82], [59, -76], [42, -68]], true), '#f7e14a');
      c.beginPath();
      c.ellipse(39, -75, 5.4, 6.6, 0, 0, 7);
      c.fillStyle = black;
      c.fill();
      disc(c, [36.5, -77.5], 1.8, cream);
    });
  });
  const [n, f, l, w, k] = [night, fur, flame, cream, black].map(hex);
  return (p) => {
    const [u, v] = level(p);
    let c = n;
    // The flank of the cat in the gap.
    const d = Math.hypot((u - 66) * 0.95, v + 6);
    if (d < 100) {
      c = mix(mix(f, l, step(-60, 20, -v)), w, step(20, 74, v) * 0.9);
      const stripe = Math.sin((u + 13 * Math.sin(v / 17)) / 6.4 + Math.sin(v / 29) * 1.6);
      c = mix(c, k, step(0.24, 0.42, stripe + 0.36 * Math.sin(v / 13 + u / 17)));
      c = mix(c, n, step(52, 92, d) * 0.75);
    }
    c = over(c, leaves, [u, v]);
    return p[2] > 0 && p[1] > 20 ? over(c, eyes, face(p)) : c;
  };
}
