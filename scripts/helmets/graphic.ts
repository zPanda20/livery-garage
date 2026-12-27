/** The two drawn with a ruler, among the helmets of Luke's fictional drivers. */
import { ACCENT, crown, type Ctx, type Design, disc, draw, fill, GROUND, ground, level, MARK, mark, mix, over, type Pt, shade, sheet, step, trace, wrap } from './paper';

/** Two colours and a knife: a dark blade off the visor, bars that lean into the wind, and windows cut into the crown. */
export function crosscut(): Design {
  const art = sheet((c) => {
    c.lineJoin = 'miter';
    // The blade: out of the visor, to the back in two steps.
    fill(c, [[-200, -58], [-30, -58], [20, -78], [200, -52], [200, -14], [120, -20], [92, 14], [200, 24], [200, 44], [74, 34], [44, 58], [14, 58], [30, 30], [-200, 30]], MARK);
    // A thin line runs along it, and stops short.
    fill(c, [[24, -86], [150, -68], [148, -63.5], [23, -81.5]], ACCENT);
    fill(c, [[126, -12], [200, -5.5], [200, 14.5], [104, 6]], ACCENT);
    // Bars on the jaw.
    for (const [x, w] of [[-138, 25], [-92, 17], [-58, 9]] as const) fill(c, [[x, 38], [x + w, 38], [x + w + 40, 130], [x + 40, 130]], MARK);
    fill(c, [[-36, 38], [-32.5, 38], [7.5, 130], [4, 130]], ACCENT);
    fill(c, [[52, 66], [200, 80], [200, 100], [38, 84]], MARK);
    fill(c, [[34, 92], [200, 108], [200, 113], [30, 97]], MARK);
  });
  const top = sheet((c) => {
    for (const s of [1, -1]) {
      c.save();
      c.scale(s, 1);
      fill(c, [[9, 86], [58, 74], [66, 30], [9, 38]], MARK);
      fill(c, [[9, 28], [67, 20], [66, -22], [9, -16]], MARK);
      fill(c, [[9, -26], [64, -32], [50, -80], [9, -72]], MARK);
      c.restore();
    }
    fill(c, [[-1.8, 120], [1.8, 120], [1.8, -110], [-1.8, -110]], ACCENT);
  });
  return (p) => {
    const at = level(p);
    // The dark parts are carbon, the light ones have a very fine rule.
    let c = mix(ground, shade, step(0.55, 0.8, Math.abs(wrap((at[0] - at[1] * 0.44) / 3.4) - 0.5) * 2) * 0.09);
    const before = c;
    c = over(c, art, at);
    if (p[1] > 60) c = over(c, top, crown(p));
    return c[0] > 128 && before[0] < 128 ? mix(c, shade, Math.floor(at[0] / 3) % 2 === Math.floor(at[1] / 3) % 2 ? 0.35 : 0) : c;
  };
}

/** The engine room on paper: gears behind the hinge, a piston along the jaw, and every measure drawn in. */
export function blueprint(): Design {
  const FINE = 1.15;
  const ring = (c: Ctx, [x, y]: Pt, r: number, wide: number, colour = MARK, dash?: number[]) => {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    if (dash) c.setLineDash(dash);
    c.lineWidth = wide;
    c.strokeStyle = colour;
    c.stroke();
    c.setLineDash([]);
  };
  /** A gear with `n` teeth. Its tooth is as deep as `m` says, so that two with the same `m` fit. */
  const gear = (c: Ctx, at: Pt, n: number, m: number, turn: number, colour: string, holes: number) => {
    const r = (n * m) / 2;
    const line: Pt[] = [];
    for (let i = 0; i < n; i++)
      for (const [k, d] of [[-0.27, -1.1], [-0.14, 1], [0.14, 1], [0.27, -1.1]] as const) {
        const a = turn + ((i + k) / n) * Math.PI * 2;
        line.push([at[0] + Math.cos(a) * (r + d * m * 0.9), at[1] + Math.sin(a) * (r + d * m * 0.9)]);
      }
    fill(c, line, GROUND);
    trace(c, line);
    c.lineWidth = 2.5;
    c.strokeStyle = colour;
    c.stroke();
    ring(c, at, r, 0.6, MARK, [5, 2, 1, 2]);
    ring(c, at, r * 0.8, FINE, colour);
    ring(c, at, r * 0.3, 1.7, colour);
    ring(c, at, r * 0.16, FINE, colour);
    for (let i = 0; i < holes; i++) {
      const a = turn + (i / holes) * Math.PI * 2;
      ring(c, [at[0] + Math.cos(a) * r * 0.55, at[1] + Math.sin(a) * r * 0.55], r * 0.14, 1.3, colour);
    }
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      draw(c, [[at[0] + Math.cos(a) * r * 0.18, at[1] + Math.sin(a) * r * 0.18], [at[0] + Math.cos(a + 0.16) * r * 0.28, at[1] + Math.sin(a + 0.16) * r * 0.28]], 0.5, MARK);
    }
    draw(c, [[at[0] - r * 1.25, at[1]], [at[0] + r * 1.25, at[1]]], 0.55, MARK);
    draw(c, [[at[0], at[1] - r * 1.25], [at[0], at[1] + r * 1.25]], 0.55, MARK);
  };
  /** A measure between two places, with an arrow at each end. */
  const measure = (c: Ctx, a: Pt, b: Pt) => {
    draw(c, [a, b], 0.75, ACCENT);
    const w = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [[x, y], t] of [[a, w], [b, w + Math.PI]] as const) {
      fill(c, [[x, y], [x + Math.cos(t - 0.28) * 7, y + Math.sin(t - 0.28) * 7], [x + Math.cos(t + 0.28) * 7, y + Math.sin(t + 0.28) * 7]], ACCENT);
      draw(c, [[x - Math.sin(w) * 8, y + Math.cos(w) * 8], [x + Math.sin(w) * 5, y - Math.cos(w) * 5]], 0.75, ACCENT);
    }
  };
  const art = sheet((c) => {
    c.lineJoin = 'round';
    gear(c, [76, -6], 24, 4.2, 0.02, MARK, 6);
    gear(c, [76 + Math.cos(-1.9) * 73.5, -6 + Math.sin(-1.9) * 73.5], 11, 4.2, 0.12, ACCENT, 0);
    gear(c, [76 + Math.cos(-0.5) * 79.8, -6 + Math.sin(-0.5) * 79.8], 14, 4.2, 0.2, MARK, 4);
    gear(c, [76 + Math.cos(1.05) * 77.7, -6 + Math.sin(1.05) * 77.7], 13, 4.2, 0.07, MARK, 4);
    // A connecting rod from the big gear to a piston on the jaw.
    const [from, to]: [Pt, Pt] = [[60, 34], [-72, 74]];
    const w = Math.atan2(to[1] - from[1], to[0] - from[0]);
    c.save();
    c.translate(...from);
    c.rotate(w);
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    fill(c, [[8, -8], [long - 6, -4.6], [long - 6, 4.6], [8, 8]], GROUND, 3.4, MARK);
    draw(c, [[20, -3.4], [long - 16, -1.8], [long - 16, 1.8], [20, 3.4], [20, -3.4]], FINE, MARK);
    disc(c, [0, 0], 12.6, MARK);
    disc(c, [0, 0], 10.8, GROUND);
    ring(c, [0, 0], 6.4, 1.6);
    // The piston and its cylinder.
    fill(c, [[long - 18, -21], [long + 30, -21], [long + 30, 21], [long - 18, 21]], GROUND, 3.6, MARK);
    for (const x of [10, 16, 22]) draw(c, [[long + x, -21], [long + x, 21]], x === 16 ? 2 : 1.2, ACCENT);
    disc(c, [long, 0], 8.4, MARK);
    disc(c, [long, 0], 6.8, GROUND);
    ring(c, [long, 0], 3.4, 1.2);
    for (const s of [1, -1]) {
      fill(c, [[long - 34, s * 23.4], [long + 66, s * 23.4], [long + 66, s * 29], [long - 34, s * 29]], GROUND, 2, MARK);
      for (let x = long - 32; x < long + 64; x += 5) draw(c, [[x, s * 29], [x + 4, s * 23.4]], 0.55, MARK);
    }
    draw(c, [[-24, 0], [long + 78, 0]], 0.55, MARK);
    c.restore();
    measure(c, [16, -118], [128, -118]);
    measure(c, [-132, -76], [-40, -76]);
    measure(c, [-140, 108], [30, 108]);
    ring(c, [-86, -98], 13, FINE, MARK);
    ring(c, [-86, -98], 8, FINE, MARK, [3, 2]);
  });
  const top = sheet((c) => {
    c.lineJoin = 'round';
    gear(c, [0, 0], 30, 3.8, 0, MARK, 8);
    measure(c, [-57, 76], [57, 76]);
  });
  return (p) => {
    const at = level(p);
    const sheetAt = p[1] > 96 ? crown(p) : at;
    // Squared paper.
    const line = (by: number) => Math.min(...sheetAt.map((v) => by / 2 - Math.abs(wrap(v, by) - by / 2)));
    let c = mix(ground, shade, step(0.5, 0.25, line(7)) * 0.4);
    c = mix(c, mark, step(0.55, 0.3, line(35)) * 0.2);
    c = over(c, art, at);
    return p[1] > 80 ? over(c, top, crown(p)) : c;
  };
}
