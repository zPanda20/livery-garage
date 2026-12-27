/** Nose art and the custom shop, among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, beside, crown, type Design, dice, disc, draw, fill, GROUND, ground, level, MARK, mark, mix, over, type Pt, SHADE, shade, sheet, side, smooth, speck, step, trace, tube, twice, wrap } from './paper';

/** A warplane's grin round the chin that ends behind the hinge, a mean eye over the visor, and the stripes of a tiger shark. */
export function tigerShark(): Design {
  const upper = smooth([[-164, 38], [-130, 41], [-100, 45], [-40, 45], [10, 36], [52, 14], [84, -18]]);
  const lower = smooth([[-150, 101], [-130, 100], [-110, 97], [-50, 86], [0, 67], [46, 34], [84, -18]]);
  const art = sheet((c) => {
    c.lineJoin = 'round';
    const mouth: Pt[] = [[-230, 38], ...upper, ...lower.slice().reverse(), [-230, 101]];
    fill(c, mouth, SHADE, 12, MARK);
    fill(c, mouth, SHADE, 5, SHADE);
    c.save();
    trace(c, mouth);
    c.clip();
    // The tongue, then two rows of teeth that get smaller towards the corner.
    fill(c, smooth([[-240, 62], [-150, 60], [-70, 62], [-10, 56], [40, 24], [30, 60], [-60, 110], [-240, 130]], true), MARK);
    for (const [lip, out] of [[upper, 1], [lower, -1]] as const)
      for (let t = 0, i = 0; t < 0.985; i++) {
        const room = Math.hypot(beside(upper, t)[0] - beside(lower, t)[0], beside(upper, t)[1] - beside(lower, t)[1]);
        const wide = 0.028 + 0.045 * step(0, 60, room);
        const tip = beside(lip, t + wide * 0.36, out * (5 + room * (i % 2 ? 0.36 : 0.46)));
        fill(c, [beside(lip, t, -out * 4), beside(lip, t + wide * 0.97, -out * 4), tip], ACCENT);
        t += wide;
      }
    c.restore();
    // The eye: narrow, under a lid that falls towards the nose.
    const eye = smooth([[-136, -66], [-104, -78], [-70, -92], [-34, -98], [-46, -78], [-76, -64], [-108, -60]], true);
    fill(c, eye, ACCENT, 7, SHADE);
    c.save();
    trace(c, eye);
    c.clip();
    disc(c, [-82, -78], 13, MARK);
    disc(c, [-82, -78], 6, SHADE);
    disc(c, [-87, -82], 2.6, ACCENT);
    c.restore();
    fill(c, smooth([[-152, -62], [-110, -84], [-70, -101], [-20, -110], [-66, -88], [-108, -73]], true), SHADE);
    // Gills.
    for (let i = 0; i < 5; i++) fill(c, tube(smooth([[104 + i * 11, -52 + i * 5], [95 + i * 11, -24 + i * 3], [101 + i * 11, 10 - i * 3]]), (t) => 3 * Math.sin(Math.PI * t) ** 0.7), SHADE);
  });
  return (p) => {
    const [u, v] = side(p);
    // Dark above and light below, with a wavy edge, and stripes that hang from the back.
    const belly = v - (58 - u * 0.24 + 5 * Math.sin(u / 17));
    let c = mix(ground, accent, step(-3, 3, belly) * 0.86);
    const stripe = Math.sin(u / 7.4 + Math.sin(v / 21) * 1.1 + Math.sin(u / 31) * 1.4);
    c = mix(c, shade, step(0.42, 0.62, stripe - step(-90, 14, v) * 1.1) * 0.6);
    c = mix(c, shade, step(20, 130, p[1]) * 0.28);
    c = mix(c, shade, 0.07 * (speck(p, 1.2) > 0.5 ? 1 : 0));
    return over(c, art, level(p));
  };
}

/** Bare metal, riveted together, with a playing card where a pilot would paint one and a pennant for every win. */
export function ace(): Design {
  const spade = (c: Parameters<typeof draw>[0], x: number, y: number, k: number, colour: string) => {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.beginPath();
    c.moveTo(0, -30);
    c.bezierCurveTo(6, -16, 28, -4, 28, 12);
    c.bezierCurveTo(28, 25, 11, 28, 4, 16);
    c.quadraticCurveTo(5, 27, 13, 32);
    c.lineTo(-13, 32);
    c.quadraticCurveTo(-5, 27, -4, 16);
    c.bezierCurveTo(-11, 28, -28, 25, -28, 12);
    c.bezierCurveTo(-28, -4, -6, -16, 0, -30);
    c.closePath();
    c.fillStyle = colour;
    c.fill();
    c.restore();
  };
  const art = sheet((c) => {
    c.lineJoin = 'round';
    c.save();
    c.translate(72, -10);
    c.rotate(0.16);
    // The card, on two wings.
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const y = -26 + i * 14;
        fill(c, tube(smooth([[s * 20, y + 4], [s * (56 - i * 3), y - 9 + i * 2], [s * ((s > 0 ? 82 : 104) - i * 11), y - 22 + i * 6]]), (t) => 7.6 * (1 - t * t * 0.86)), i % 2 ? ACCENT : MARK, 3.4);
      }
    const card = smooth([[-33, -50], [0, -51], [33, -50], [36, -46], [36, 0], [36, 46], [33, 50], [0, 51], [-33, 50], [-36, 46], [-36, 0], [-36, -46]], true, 6);
    fill(c, card, ACCENT, 4);
    spade(c, 0, 0, 0.92, SHADE);
    spade(c, 0, 5, 0.24, MARK);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, s);
      spade(c, -26, -37, 0.2, SHADE);
      c.restore();
    }
    c.restore();
    // Seven pennants along the jaw.
    for (let i = 0; i < 7; i++) {
      const x = -118 + i * 21;
      draw(c, [[x, 47], [x, 66]], 1.8, SHADE);
      fill(c, [[x, 46], [x + 15, 51], [x, 57]], MARK, 1.4);
    }
  });
  return (p) => {
    const [u, v] = side(p);
    const [x, y, z] = p;
    // Panels, each brushed a little differently.
    const [nx, ny] = [Math.floor((u + 26) / 64), Math.floor((v + 74 + (Math.floor((u + 26) / 64) % 2) * 22) / 52)];
    const [a, b] = [wrap(u + 26, 64), wrap(v + 74 + (nx % 2) * 22, 52)];
    const tone = dice(nx * 97 + ny * 31 + 400)();
    let c = mix(ground, tone > 0.5 ? accent : shade, Math.abs(tone - 0.5) * 0.42);
    c = mix(c, shade, 0.05 * Math.sin((tone > 0.5 ? v : u) * 4.1) + 0.05);
    const edge = Math.min(a, 64 - a, b, 52 - b);
    c = mix(c, shade, step(0.8, 0.4, edge) * 0.75);
    const along = Math.min(a, 64 - a) < Math.min(b, 52 - b) ? b : a;
    c = mix(c, shade, step(1.05, 0.7, Math.hypot(edge - 4, wrap(along, 7) - 3.5)) * 0.62);
    // Squares round the chin.
    const chin = -74 - y;
    if (chin > 0) c = (Math.floor(chin / 13) + Math.floor((Math.atan2(x, z) * 118) / 13)) % 2 ? mark : accent;
    if (chin > -4 && chin < 0) c = shade;
    // An anti-glare panel ahead of the driver's eyes.
    if (y > 40 && z > -10 && Math.abs(x) < 34 + (z - 60) * 0.1) c = mix(shade, ground, 0.12);
    return over(c, art, [u, v]);
  };
}

/** Flames off the visor as a hot rod painter lays them: fat at the root, drops of night between them, one thin bright line round all. */
export function hotRod(): Design {
  // Each lick: where it starts, bends and ends.
  const licks: [Pt[], number][] = [
    [[[-152, -66], [-116, -104], [-62, -116], [0, -148]], 12],
    [[[-104, -66], [-64, -92], [-6, -86], [44, -108], [92, -112]], 14],
    [[[-90, -56], [-20, -62], [36, -52], [82, -72], [136, -66]], 16],
    [[[-20, -34], [40, -28], [82, -36], [124, -20], [168, -30]], 15],
    [[[-20, 6], [34, 4], [74, 14], [112, 6], [150, 16]], 15],
    [[[-60, 40], [6, 34], [56, 46], [96, 36], [140, 54]], 16],
    [[[-104, 44], [-56, 60], [-4, 66], [46, 78], [92, 66]], 13],
    [[[-160, 46], [-126, 78], [-78, 84], [-28, 100], [24, 96]], 11],
  ];
  const flames = (more: number, colour: string) =>
    sheet((c) => {
      c.fillStyle = colour;
      for (const [line, half] of licks) {
        trace(c, tube(smooth(line), (t) => (t < 0.34 ? half : half * (0.42 + 0.58 * Math.cos(step(0.34, 0.62, t) * Math.PI * 0.5)) * (1 - step(0.55, 1, t) ** 1.7)) + more * (1 - step(0.97, 1, t))));
        c.fill();
      }
      // The hearth they all come out of, with round bays between the roots.
      const hearth: Pt[] = [[-200, -62], [-168, -64], [-150, -78], [-134, -70], [-112, -70], [-98, -88], [-82, -72], [-58, -66], [-26, -50], [16, -44], [20, -22], [40, -14], [20, -6], [18, 16], [-24, 26], [-28, 46], [-76, 46], [-96, 56], [-130, 50], [-150, 64], [-168, 52], [-200, 50]];
      const line = smooth(hearth, true, 8);
      trace(c, line);
      c.fill();
      c.lineWidth = more * 2;
      c.strokeStyle = colour;
      c.lineJoin = 'round';
      if (more) c.stroke();
    });
  const [glow, line, fire] = [flames(5.4, 'rgba(0,0,255,0.7)'), flames(2.4, ACCENT), flames(0, MARK)];
  return (p) => {
    const at = level(p);
    const flake = speck(p, 0.9);
    let c = mix(ground, accent, flake > 0.985 ? 0.4 : 0);
    c = over(c, glow, at);
    c = over(c, line, at);
    const before = c;
    c = over(c, fire, at);
    // The fire cools from the root to the tips.
    const heat = step(-60, 110, at[0] + Math.abs(at[1]) * 0.55);
    return c[0] > before[0] + 1 || c[0] > 200 ? mix(c, shade, heat * 0.92 * (c[0] / 255)) : c;
  };
}

/** Chrome poured over the crown, running down in fat drops over candy paint. */
export function quicksilver(): Design {
  const random = dice(29);
  const TURN = 118;
  const runs: { at: number; end: number; r: number }[] = [];
  for (let at = -Math.PI * TURN; at < Math.PI * TURN - 14; ) {
    const r = 7 + random() * 7;
    at += r;
    runs.push({ at, r, end: runs.length % 2 ? 44 - random() * 30 : -4 - random() * 78 });
    at += r + 3.5 + random() * 5;
  }
  /** How deep inside the chrome a place is, in mm. Below 0 it is outside. */
  const depth = (a: number, y: number) => {
    let d = 62 + 7 * Math.sin((a / TURN) * 5) - y;
    const round = (v: number, w: number, k: number) => {
      const h = step(-1, 1, (w - v) / k);
      return v * h + w * (1 - h) - (k / 2) * h * (1 - h);
    };
    for (const { at, end, r } of runs) {
      const to = Math.abs(wrap(a - at + Math.PI * TURN, Math.PI * 2 * TURN) - Math.PI * TURN);
      if (to > 45) continue;
      const wide = r * (0.72 + 0.5 * step(26, 0, y - end));
      const run = Math.hypot(to, y < end ? y - end : 0) - wide;
      d = round(d, run, 11);
      // A drop that has let go.
      if (r > 11) d = Math.min(d, Math.hypot(to, (y - end + 34) * 0.8) - 6);
    }
    return -d;
  };
  return (p) => {
    const [x, y, z] = p;
    const a = Math.atan2(x, z) * TURN;
    const d = depth(a, y);
    const flake = speck(p, 1);
    const candy = mix(mix(ground, mark, step(30, -110, y + 14 * Math.sin((a / TURN) * 2))), accent, flake > 0.93 ? 0.24 : 0);
    if (d < 0) return mix(mix(candy, shade, step(-5, 0, d) * 0.6), candy, d < -5 ? 1 : 0);
    // Chrome: a white rim, a dark line inside it, then sky and ground mirrored in the middle.
    const e = 0.7;
    const light = (depth(a, y + e) - depth(a, y - e)) / (2 * e);
    let c = mix(accent, shade, 0.2 + 0.2 * light);
    c = mix(c, shade, Math.exp(-(((d - 4.2) / 1.5) ** 2)) * (0.62 - 0.3 * light));
    const bend = y + 9 * Math.sin((a / TURN) * 3 + 1) + 5 * Math.sin((a / TURN) * 8);
    if (d > 6) {
      const sky = step(60, 150, bend);
      const horizon = Math.exp(-(((bend - 84) / 5) ** 2)) + 0.8 * Math.exp(-(((bend - 112) / 5) ** 2));
      c = mix(c, mix(accent, shade, 0.05 + 0.5 * Math.sin(sky * 7) ** 2), step(6, 11, d));
      c = mix(c, shade, horizon * 0.72 * step(8, 16, d));
      c = mix(c, ground, 0.24 * step(8, 16, d) * step(80, 60, bend));
    }
    return mix(c, accent, step(2.4, 1.2, d));
  };
}

/** One hand, one long brush: a sign painter's lines on metal flake, the same on the left as on the right. */
export function pinstriper(): Design {
  type Stroke = [line: Pt[], wide: number, accent?: boolean];
  const brush = (c: Parameters<typeof draw>[0], strokes: Stroke[]) => {
    for (const [line, wide, second] of strokes) fill(c, tube(smooth(line), (t) => wide * 0.85 * Math.min(1, 0.22 + 1.5 * Math.sin(Math.PI * Math.min(0.97, t + 0.03)) ** 0.8) * (1 - step(0.9, 1, t) * 0.8)), second ? ACCENT : MARK);
  };
  const drop = (c: Parameters<typeof draw>[0], [x, y]: Pt, turn: number, long: number, colour: string) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    fill(c, tube([[0, 0], [long, 0]], (t) => long * 0.17 * Math.sqrt(t) * Math.sqrt(1 - t ** 5)), colour);
    c.restore();
  };
  const flank = sheet((c) => {
    c.save();
    c.translate(70, -4);
    for (const s of [1, -1]) {
      c.save();
      c.scale(1, s);
      brush(c, [
        [[[-96, 34], [-40, 30], [8, 10], [40, 14], [44, 32], [28, 38], [22, 27]], 3],
        [[[-150, 52], [-70, 48], [-10, 26], [36, 40], [64, 24], [84, 0]], 3],
        [[[-190, 70], [-100, 66], [-30, 52], [14, 62], [22, 82], [4, 88], [0, 76]], 3],
        [[[-60, 40], [-14, 40], [20, 56], [58, 50], [88, 26], [112, 10]], 2.2, true],
        [[[10, 100], [40, 92], [70, 66], [92, 52], [104, 62], [94, 72], [86, 64]], 3],
        [[[-22, 2], [6, 4], [30, 2], [60, 4], [108, 0]], 2.6, true],
        [[[-120, 84], [-60, 74], [-20, 72], [-4, 100]], 2.2, true],
        [[[-196, 104], [-150, 96], [-112, 104], [-96, 90], [-106, 80], [-116, 88]], 3],
        [[[-190, 92], [-150, 84], [-90, 98], [-40, 90], [-26, 104]], 2.4, true],
      ]);
      drop(c, [50, 40], 0.5, 26, ACCENT);
      drop(c, [30, 64], 1.1, 24, MARK);
      drop(c, [-34, 60], 2.6, 22, ACCENT);
      c.restore();
    }
    drop(c, [84, 0], 0, 38, ACCENT);
    fill(c, [[8, 0], [22, -9], [36, 0], [22, 9]], ACCENT);
    disc(c, [22, 0], 3.4, GROUND);
    c.restore();
  });
  const top = sheet((c) => {
    twice(c, () => {
      brush(c, [
        [[[0, 112], [5, 60], [20, 26], [44, 20], [52, 38], [38, 46], [32, 34]], 3],
        [[[3, 74], [14, 34], [8, -6], [30, -34], [54, -26], [50, -8], [38, -14]], 3],
        [[[0, 40], [22, 6], [58, 0], [76, 20], [66, 34]], 2.2, true],
        [[[2, 0], [10, -40], [32, -62], [20, -84], [8, -76]], 3],
        [[[60, 90], [36, 70], [14, 78], [1, 108]], 2.4, true],
      ]);
      drop(c, [40, -40], -0.9, 26, ACCENT);
      drop(c, [48, 46], 0.7, 22, MARK);
    });
    drop(c, [0, -62], -Math.PI / 2, 46, ACCENT);
    fill(c, [[0, 34], [8, 14], [0, -14], [-8, 14]], ACCENT);
  });
  return (p) => {
    // Flake: tiny squares that each catch the light, more of them where the helmet faces up.
    const flake = speck(p, 1.1);
    let c = mix(ground, shade, step(70, -110, p[1]) * 0.6);
    c = mix(c, mark, flake > 0.9 ? 0.2 + (flake - 0.9) * 3 : 0);
    c = over(c, flank, side(p));
    return p[1] > 40 ? over(c, top, crown(p)) : c;
  };
}
