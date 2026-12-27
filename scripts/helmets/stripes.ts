/** The retro stripes among the helmets of Luke's fictional drivers. */
import { ACCENT, accent, type Ctx, type Design, dice, fromVisor, globe, GROUND, ground, level, MARK, mark, mix, over, type P, type Pt, rear, SHADE, shade, sheet, step, trace, wrap } from './paper';

/** A bent line, moved `off` mm to its right without changing its width at the corners. */
function beside(line: Pt[], off: number): Pt[] {
  const normal = ([ax, ay]: Pt, [bx, by]: Pt): Pt => {
    const l = Math.hypot(bx - ax, by - ay);
    return [-(by - ay) / l, (bx - ax) / l];
  };
  return line.map((p, i) => {
    const a = normal(line[Math.max(0, i - 1)], line[Math.max(1, i)]);
    const b = normal(line[Math.min(line.length - 2, i)], line[Math.min(line.length - 1, i + 1)]);
    const k = off / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}
const stroke = (c: Ctx, line: Pt[], wide: number, colour: string) => {
  trace(c, line, false);
  c.lineWidth = wide;
  c.strokeStyle = colour;
  c.stroke();
};

/** Summer on the coast: a family of thin stripes runs along the jaw and climbs over the back of a white helmet. */
export function riviera(): Design {
  const LINE: Pt[] = [[-200, 62], [-6, 62], [34, 22], [34, -200]];
  const stripes = sheet((c) => {
    c.lineJoin = 'miter';
    stroke(c, beside(LINE, 0), 21, MARK);
    stroke(c, beside(LINE, -15.5), 4, SHADE);
    stroke(c, beside(LINE, 15.5), 4, SHADE);
    stroke(c, beside(LINE, 24), 5.5, ACCENT);
    stroke(c, beside(LINE, 31.5), 2.2, SHADE);
    stroke(c, beside(LINE, 37), 2.2, MARK);
    stroke(c, beside(LINE, -23), 2.2, ACCENT);
    stroke(c, beside(LINE, 0), 1.8, GROUND);
  });
  return (p) => {
    // Fine waves in the white, like the sea on a poster.
    const [, y, z] = p;
    const wave = Math.abs(wrap((y + 2.2 * Math.sin(z / 7 + Math.floor(y / 9) * 2)) / 9) - 0.5) * 2;
    const c = mix(ground, mark, step(0.78, 0.92, wave) * 0.28 * step(30, 100, Math.hypot(p[0], z)));
    return over(c, stripes, level(p));
  };
}

/** A broad sash over one shoulder, on tweed. The only helmet whose two sides differ on purpose. */
export function mustardLine(): Design {
  const tilt = ([x, y, z]: P) => x * 0.62 + y * 0.5 - z * 0.6;
  return (p) => {
    const [x, y, z] = p;
    // Herringbone in the ground.
    const [u, v] = [z + x * 0.7, y + Math.abs(x) * 0.2];
    const column = Math.floor(u / 13);
    const weave = Math.abs(wrap((v + (column % 2 ? 1 : -1) * wrap(u, 13)) / 6) - 0.5) * 2;
    let c = mix(ground, shade, step(0.4, 0.6, weave) * 0.6);
    const t = tilt(p) - 12;
    const line = (at: number, wide: number, colour: typeof mark) => (c = mix(c, colour, step(wide / 2 + 0.4, wide / 2 - 0.4, Math.abs(t - at))));
    line(0, 62, shade);
    line(0, 54, mark);
    line(0, 3, shade);
    line(-20, 1.8, shade);
    line(20, 1.8, shade);
    line(-38, 4, accent);
    line(38, 4, accent);
    // A rim in the same colours keeps the foot of the helmet calm.
    const { down } = globe(p);
    c = mix(c, shade, step(2.16, 2.17, down));
    c = mix(c, accent, step(0.018, 0.012, Math.abs(down - 2.15)));
    return c;
  };
}

/** A tape from the eighties: one reel behind the hinge, the tape running off it to both ends, and bright bits all over. */
export function cassette(): Design {
  const random = dice(84);
  const REEL: Pt = [46, 4];
  const art = sheet((c) => {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // Bits and squiggles, clear of each other.
    const bits: Pt[] = [];
    for (let tries = 0; tries < 4000; tries++) {
      const p: Pt = [random() * 380 - 190, random() * 380 - 190];
      if (bits.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < 25)) continue;
      bits.push(p);
      c.save();
      c.translate(...p);
      c.rotate(random() * 6.3);
      const colour = [MARK, ACCENT, SHADE][bits.length % 3];
      c.strokeStyle = c.fillStyle = colour;
      c.lineWidth = 2.6;
      const kind = Math.floor(random() * 4);
      c.beginPath();
      if (kind === 0) for (let k = 0; k <= 4; k++) c.lineTo(k * 4 - 8, k % 2 ? 3.4 : -3.4);
      else if (kind === 1) c.arc(0, 0, 3.6, 0, 7);
      else if (kind === 2) c.rect(-7, -1.4, 14, 2.8);
      else {
        c.moveTo(-5, 4);
        c.lineTo(5, 4);
        c.lineTo(0, -5);
        c.closePath();
      }
      if (kind === 0 || kind === 3) c.stroke();
      else c.fill();
      c.restore();
    }
    c.lineCap = 'butt';
    // The tape: off the reel's foot to the chin, and off its top over the brow.
    for (const [y, s] of [[REEL[1] + 62, 1], [REEL[1] - 62, -1]] as const)
      for (const [off, wide, colour] of [[-13, 9, MARK], [-4, 9, ACCENT], [5, 9, SHADE]] as const) {
        c.fillStyle = colour;
        c.fillRect(-190, y + s * off - wide / 2, 190 + REEL[0], wide + 0.2);
      }
    const disc = (r: number, colour: string) => {
      c.beginPath();
      c.arc(...REEL, r, 0, 7);
      c.fillStyle = colour;
      c.fill();
    };
    disc(71.5, SHADE);
    disc(62.5, ACCENT);
    disc(53.5, MARK);
    disc(44.5, SHADE);
    c.strokeStyle = 'rgba(255,0,0,0.5)';
    c.lineWidth = 0.8;
    for (let r = 30; r < 44; r += 2.6) {
      c.beginPath();
      c.arc(...REEL, r, 0, 7);
      c.stroke();
    }
    disc(27, GROUND);
    // The hub with its six teeth.
    c.save();
    c.translate(...REEL);
    c.rotate(0.2);
    c.beginPath();
    c.arc(0, 0, 17, 0, 7);
    c.fillStyle = SHADE;
    c.fill();
    c.fillStyle = GROUND;
    for (let k = 0; k < 6; k++) {
      c.rotate(Math.PI / 3);
      c.fillRect(-2.6, -18, 5.2, 9);
    }
    c.restore();
  });
  return (p) => over(ground, art, level(p));
}

/** Quiet and old school: cream, with one thick band that drops from the brow to the neck, and a wreath at the back. */
export function oldGuard(): Design {
  const wreath = sheet((c) => {
    for (const s of [1, -1])
      for (let i = 0; i < 9; i++) {
        const a = ((74 - i * 19) * Math.PI) / 180;
        for (const [r, turn] of [[31, 0.55], [23, -0.5]]) {
          c.save();
          c.scale(s, 1);
          c.translate(Math.cos(a) * r, Math.sin(a) * r + 2);
          c.rotate(a - Math.PI / 2 + turn);
          c.beginPath();
          c.ellipse(5, 0, 7.4, 2.9, 0, 0, 7);
          c.fillStyle = ACCENT;
          c.fill();
          c.restore();
        }
      }
    // One star inside it.
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5 - Math.PI / 2;
      const r = k % 2 ? 4.6 : 11.5;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r + 2);
    }
    c.fillStyle = ACCENT;
    c.fill();
  });
  return (p) => {
    const [x, y, z] = p;
    const t = y - 38 - z * 0.3;
    // Hair cracks, as in old lacquer: fine crossed lines that wander.
    const crack = Math.min(Math.abs(wrap((x + z + 6 * Math.sin(y / 9)) / 15) - 0.5), Math.abs(wrap((y * 1.3 - z + 5 * Math.sin(x / 8)) / 15) - 0.5));
    let c = mix(ground, shade, step(0.03, 0.012, crack) * 0.18);
    const line = (at: number, wide: number, colour: typeof mark) => (c = mix(c, colour, step(wide / 2 + 0.4, wide / 2 - 0.4, Math.abs(t - at))));
    line(0, 54, mark);
    if (Math.abs(t) < 27) {
      const check = (Math.floor((z + y * 0.4) / 6) + Math.floor((y - z * 0.3 + x) / 6)) % 2;
      c = mix(c, shade, check ? 0.2 : 0);
    }
    line(-33, 3.6, accent);
    line(33, 3.6, accent);
    line(-39.5, 1.6, mark);
    line(39.5, 1.6, mark);
    // The leather foot.
    const { down } = globe(p);
    c = mix(c, shade, step(2.09, 2.1, down));
    c = mix(c, accent, step(0.012, 0.008, Math.abs(down - 2.125)) * (wrap(globe(p).round * 110) < 0.6 ? 1 : 0));
    if (fromVisor(p) < 47) c = mix(c, shade, step(46.5, 45.5, fromVisor(p)));
    if (z >= 0) return c;
    const [u, v] = rear(p);
    return over(c, wreath, [u, v]);
  };
}
