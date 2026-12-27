/** The masks among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, type Ctx, type Design, disc, draw, face, fill, globe, GROUND, ground, level, MARK, mark, mix, over, type Pt, rear, SHADE, shade, sheet, side, smooth, step, trace, tube, twice, wrap } from './paper';

/** The demon of the theatre, in red lacquer: a snarl round the chin, horns off the brow, and a wild black mane. */
export function oni(): Design {
  const mask = sheet((c) => {
    c.lineJoin = 'round';
    // Folds of an angry face, out from the mouth.
    for (let i = 4; i >= 1; i--) {
      const r = i * 9;
      twice(c, () => fill(c, tube(smooth([[4, 30 - r * 0.5], [44 + r * 0.6, 26 - r * 0.5], [74 + r, 50], [66 + r, 100]]), (t) => 2.4 * Math.sin(Math.PI * t) ** 0.6), i % 2 ? SHADE : ACCENT));
    }
    // The nose.
    twice(c, () => {
      fill(c, smooth([[0, 26], [14, 24], [23, 33], [16, 42], [0, 38]], true), 'rgb(0,0,120)');
      disc(c, [11, 36], 4, SHADE);
    });
    const lips = smooth([[0, 45], [34, 41], [62, 52], [74, 78], [60, 100], [30, 106], [0, 104], [-30, 106], [-60, 100], [-74, 78], [-62, 52], [-34, 41]], true);
    fill(c, lips, SHADE, 13, MARK);
    fill(c, lips, SHADE, 3.4, SHADE);
    c.save();
    trace(c, lips);
    c.clip();
    twice(c, () => {
      for (let i = 0; i < 4; i++) {
        const x = 1 + i * 11.5;
        fill(c, smooth([[x, 38], [x + 10.5, 38], [x + 9.6, 58 - i], [x + 5, 61 - i], [x + 1, 58 - i]], true, 6), ACCENT);
        fill(c, smooth([[x, 112], [x + 10.5, 112], [x + 9.6, 92 - i], [x + 5, 89 - i], [x + 1, 92 - i]], true, 6), ACCENT);
      }
    });
    c.restore();
    // Four fangs, two of them over the lip.
    twice(c, () => {
      fill(c, tube(smooth([[60, 104], [66, 80], [58, 48], [66, 26]]), (t) => 9 * (1 - t) ** 0.7), ACCENT, 3.4);
      fill(c, tube(smooth([[43, 42], [47, 64], [41, 84]]), (t) => 7.5 * (1 - t) ** 0.7), ACCENT, 3);
    });
    // Horns, and brows like flames.
    twice(c, () => {
      const horn = smooth([[30, -62], [48, -92], [54, -122], [40, -160]]);
      fill(c, tube(horn, (t) => 15 * (1 - t) ** 0.75), ACCENT, 5);
      c.save();
      trace(c, tube(horn, (t) => 15 * (1 - t) ** 0.75));
      c.clip();
      for (let i = 0; i < 9; i++) draw(c, smooth([[10, -62 - i * 9], [44, -72 - i * 9], [76, -58 - i * 9]]), 2, SHADE);
      c.restore();
      for (const [dx, dy, l] of [[0, 0, 1], [18, 2, 0.95], [36, 7, 0.8]])
        fill(c, tube(smooth([[14 + dx, -50 + dy], [46 + dx * 1.1, -64 + dy], [72 + dx * 1.2, -62 - 22 * l + dy], [100 + dx, -66 - 34 * l + dy]]), (t) => 8 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.2)) ** 0.8), MARK, 3);
    });
    // A jewel between the horns.
    fill(c, [[0, -120], [11, -100], [0, -72], [-11, -100]], MARK, 4);
  });
  return (p) => {
    const [x, y, z] = p;
    const [u, v] = side(p);
    let c = mix(ground, shade, step(40, 130, Math.abs(y)) * 0.25);
    // Fine lacquer lines, like the grain of the wood below.
    c = mix(c, shade, step(0.7, 1, Math.sin((y + 6 * Math.sin((Math.abs(x) + z) / 26)) / 2.1)) * 0.12);
    // The mane: long locks that start in points.
    const lock = v + 13 * Math.sin(u / 23);
    const n = Math.floor(lock / 17);
    const f = wrap(lock / 17);
    const start = 58 + 24 * Math.sin(n * 2.4) + (f - 0.5) ** 2 * 150 - step(-60, -150, v) * 90;
    if (u > start) {
      c = mix(shade, ground, step(0.42, 0.5, Math.abs(f - 0.5)) * 0.7);
      c = mix(c, mark, step(0.09, 0.05, Math.abs(f - 0.3)) * step(start, start + 40, u) * 0.7);
    } else if (u > start - 3.4) c = mark;
    return z > -30 ? over(c, mask, face(p)) : c;
  };
}

/** A general's helmet: ribs of black iron, a golden crescent, and rows of silk lacing all round the neck. */
export function kabuto(): Design {
  const crest = sheet((c) => {
    c.lineJoin = 'round';
    // The crescent stands on a small shield.
    twice(c, () => {
      const horn = smooth([[0, -74], [34, -80], [62, -104], [72, -140], [62, -174]]);
      fill(c, tube(horn, (t) => 13 * (1 - t) ** 0.62), ACCENT, 5);
      fill(c, tube(horn, (t) => 5 * (1 - t) ** 0.8), 'rgb(0,175,80)');
    });
    fill(c, smooth([[0, -112], [17, -100], [20, -80], [0, -62], [-20, -80], [-17, -100]], true), MARK, 5, ACCENT);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      disc(c, [Math.cos(a) * 7, -87 + Math.sin(a) * 7], 5, ACCENT);
    }
  });
  const ear = sheet((c) => {
    // The turned-back wing beside the face, with a crest of three commas.
    const wing = smooth([[22, -44], [60, -52], [92, -40], [100, -6], [84, 28], [48, 36], [24, 22]], true);
    fill(c, wing, SHADE, 9, ACCENT);
    fill(c, wing, MARK, 3);
    c.save();
    c.translate(62, -8);
    disc(c, [0, 0], 27, ACCENT);
    disc(c, [0, 0], 23.5, SHADE);
    for (let i = 0; i < 3; i++) {
      c.rotate((Math.PI * 2) / 3);
      fill(c, tube(smooth([[0, -11], [12, -10], [17, 0], [13, 11]]), (t) => 7 * (1 - t) ** 0.8), ACCENT);
      disc(c, [0, -11], 7, ACCENT);
    }
    c.restore();
  });
  return (p) => {
    const [x, y, z] = p;
    const a = Math.atan2(x, z) * 118;
    let c = ground;
    const rim = 30 + 18 * step(-60, 20, z);
    if (y > rim) {
      // Ribs from the crown down, each with its rivets.
      const { round, down, wide, high } = globe(p);
      const rib = Math.abs(wrap(round * 28) - 0.5) * 2;
      const mm = ((1 - rib) * wide) / 56;
      c = mix(ground, shade, 0.75 * step(0.95, 0.2, rib));
      c = mix(c, accent, step(1.3, 0.8, mm) * step(0.2, 0.28, down));
      c = mix(c, accent, step(2.5, 1.9, Math.hypot(((wrap(round * 28 + 0.5) - 0.5) * wide) / 28, (wrap(down / 0.17) - 0.5) * 0.17 * high)) * step(0.24, 0.3, down));
      if (down < 0.26) c = down > 0.22 ? shade : mix(accent, shade, 0.35 * step(0.1, 0.02, down) + (wrap(round * 16) < 0.5 ? 0.22 : 0));
      if (y < rim + 9) c = y > rim + 7.4 || y < rim + 1.6 ? shade : accent;
    } else {
      // Plates of the neck guard, laced together.
      const ROW = 24;
      const n = Math.floor((rim - y) / ROW);
      const f = rim - y - n * ROW;
      const cord = wrap(a / (Math.PI * 118 / 34) + (n % 2) * 0.5);
      // One row in the second colour.
      const tone = n === 2 ? accent : mark;
      c = mix(shade, ground, 0.6);
      if (f > 5.4) {
        const twill = Math.abs(wrap((f + Math.abs(cord - 0.5) * 10) / 6.2) - 0.5) * 2;
        c = Math.abs(cord - 0.5) < 0.42 ? mix(tone, shade, step(0.55, 1, twill) * 0.34 + step(16, 24, f) * 0.25) : shade;
      } else if (f > 3.8 || f < 0.9) c = accent;
      else if (Math.hypot((cord - 0.5) * 10.9, f - 2.4) < 1) c = shade;
    }
    c = over(c, ear, side(p));
    return z > 0 && y > 20 ? over(c, crest, face(p)) : c;
  };
}

/** The white fox of the shrine: red paint round the eyes, ears on the crown, and nine tails at the back. */
export function kitsune(): Design {
  const front = sheet((c) => {
    c.lineJoin = 'round';
    twice(c, () => {
      // Ears.
      fill(c, smooth([[26, -118], [44, -150], [82, -172], [92, -128], [78, -90]], false), GROUND, 6, SHADE);
      fill(c, smooth([[44, -122], [56, -142], [78, -156], [81, -126], [72, -102]], false), MARK);
      // A flame on the brow in three tongues.
      fill(c, tube(smooth([[10, -62], [22, -80], [18, -100], [30, -118]]), (t) => 6 * (1 - t) ** 0.7), MARK);
      fill(c, tube(smooth([[56, -62], [72, -72], [84, -66]]), (t) => 4 * (1 - t) ** 0.7), ACCENT);
      // The snout.
      fill(c, tube(smooth([[2, 58], [14, 70], [34, 72], [58, 58]]), (t) => 2.6 * (1 - t) ** 0.5), SHADE);
      for (const [x, y] of [[24, 48], [34, 54], [44, 47]]) disc(c, [x, y], 1.9, SHADE);
      fill(c, tube(smooth([[10, 96], [30, 100], [54, 90], [72, 74]]), (t) => 5 * Math.sin(Math.PI * t) ** 0.7), MARK);
    });
    fill(c, tube(smooth([[0, -58], [0, -92], [0, -138]]), (t) => 8 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.15)) ** 0.8), MARK);
    fill(c, smooth([[-14, 36], [0, 33], [14, 36], [7, 47], [0, 52], [-7, 47]], true), SHADE);
    draw(c, [[0, 50], [0, 61]], 3, SHADE);
  });
  const cheek = sheet((c) => {
    // The paint round the eye runs out in a long point, with two strokes and a gold line below it.
    const eye = smooth([[-70, -58], [-10, -48], [22, -34], [66, -42], [124, -74], [84, -22], [40, 12], [10, 30], [-70, 34], [-10, 10], [-4, -20]], true);
    fill(c, eye, MARK);
    fill(c, tube(smooth([[-66, 44], [-20, 44], [30, 32], [84, 0], [122, -36]]), (t) => 3 * Math.sin(Math.PI * t) ** 0.6), ACCENT);
    for (let i = 0; i < 3; i++) fill(c, tube(smooth([[-92 + i * 12, 62 + i * 14], [-34 + i * 9, 62 + i * 13], [26 + i * 4, 44 + i * 16], [74 - i * 12, 14 + i * 26]]), (t) => 5.4 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.9), i === 1 ? SHADE : MARK);
  });
  const tails = sheet((c) => {
    c.lineJoin = 'round';
    const order = [4, -4, 3, -3, 2, -2, 1, -1, 0];
    for (const i of order) {
      const a = (i * 21 * Math.PI) / 180;
      const long = 176 - Math.abs(i) * 7;
      const at = (d: number, bend: number): Pt => [Math.sin(a + bend) * d, 96 - Math.cos(a + bend) * d];
      const line = smooth([[0, 100], at(long * 0.4, i * 0.05), at(long * 0.72, i * 0.02), at(long, -i * 0.045)]);
      const half = (t: number) => 17 * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.03)) ** 1.1;
      fill(c, tube(line, half), GROUND, 4.4);
      c.save();
      trace(c, tube(line, half));
      c.clip();
      // The tip is dipped in paint.
      const tip = at(long, 0);
      disc(c, tip, 34, MARK);
      c.lineWidth = 1;
      for (const s of [-0.45, 0, 0.45]) fill(c, tube(line, (t) => half(t) * Math.abs(s) + 0.5).slice(0, 91).concat(tube(line, (t) => half(t) * Math.abs(s) - 0.5).slice(0, 91).reverse()), 'rgba(0,0,255,0.4)');
      c.restore();
    }
    disc(c, [0, 100], 13, ACCENT);
  });
  return (p) => {
    const [, y, z] = p;
    // Paper pulp: a white that isn't quite even.
    let c = mix(ground, shade, step(-30, -125, y) * 0.1);
    if (z < -20) c = over(c, tails, rear(p));
    c = over(c, cheek, level(p));
    return z > -40 ? over(c, front, face(p)) : c;
  };
}

/** A wrestler's mask, sewn from shining cloth and laced up at the back. */
export function luchador(): Design {
  /** A patch of cloth with a border and a seam. */
  const patch = (c: Ctx, line: Pt[], colour: string, border: string) => {
    fill(c, line, border, 9, border);
    fill(c, line, colour);
    trace(c, line);
    c.setLineDash([3.4, 2.6]);
    c.lineWidth = 1;
    c.strokeStyle = SHADE;
    c.stroke();
    c.setLineDash([]);
  };
  const front = sheet((c) => {
    twice(c, () => patch(c, smooth([[20, -112], [40, -142], [76, -158], [62, -122], [84, -96], [52, -96], [34, -78]], true), MARK, ACCENT));
    // The badge on the brow: a star that burns.
    const star = Array.from({ length: 16 }, (_, i): Pt => {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const r = i % 2 ? 11 : i % 4 ? 22 : 34;
      return [Math.cos(a) * r, -96 + Math.sin(a) * r * 1.2];
    });
    patch(c, star, MARK, SHADE);
    disc(c, [0, -96], 6, ACCENT);
    // The mouth.
    patch(c, smooth([[0, 44], [34, 42], [66, 50], [98, 36], [80, 72], [46, 96], [0, 101], [-46, 96], [-80, 72], [-98, 36], [-66, 50], [-34, 42]], true), MARK, ACCENT);
    const mouth = smooth([[0, 62], [30, 60], [52, 66], [36, 80], [0, 85], [-36, 80], [-52, 66], [-30, 60]], true);
    fill(c, mouth, SHADE, 5, ACCENT);
  });
  const cheek = sheet((c) => {
    // Flames of cloth round the eye.
    patch(c, smooth([[-60, -62], [0, -60], [36, -84], [96, -112], [70, -70], [132, -58], [84, -32], [140, 0], [80, 6], [108, 50], [52, 34], [44, 76], [14, 40], [-60, 38], [-6, 12], [-4, -28]], true, 10), MARK, ACCENT);
    fill(c, smooth([[-6, -36], [30, -44], [62, -58], [54, -34], [84, -26], [56, -10], [70, 16], [36, 12], [4, 20]], true, 10), SHADE);
    disc(c, [45, -14], 6, ACCENT);
  });
  const back = sheet((c) => {
    const slit: Pt[] = [[-17, -150], [17, -150], [24, 0], [19, 150], [-19, 150], [-24, 0]];
    fill(c, slit, SHADE, 26, ACCENT);
    fill(c, slit, SHADE, 17, MARK);
    fill(c, slit, SHADE);
    c.lineCap = 'round';
    for (let y = -132; y < 130; y += 27) {
      draw(c, [[-28, y], [28, y + 27]], 6.4, SHADE);
      draw(c, [[-28, y], [28, y + 27]], 4.4, ACCENT);
      draw(c, [[28, y], [-28, y + 27]], 6.4, SHADE);
      draw(c, [[28, y], [-28, y + 27]], 4.4, ACCENT);
    }
    for (let y = -132; y < 150; y += 27) twice(c, () => {
      disc(c, [29, y], 4.6, SHADE);
      disc(c, [29, y], 2, ACCENT);
    });
  });
  return (p) => {
    const [u, v] = side(p);
    // Satin with a fine diamond weave.
    const weave = Math.max(Math.abs(wrap((u + v) / 11) - 0.5), Math.abs(wrap((u - v) / 11) - 0.5)) * 2;
    let c = mix(ground, shade, step(0.82, 0.95, weave) * 0.34 + step(20, -120, p[1]) * 0.25);
    if (p[2] < 0) c = over(c, back, rear(p));
    c = over(c, cheek, level(p));
    return p[2] > -40 ? over(c, front, face(p)) : c;
  };
}
