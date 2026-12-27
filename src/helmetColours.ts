/** Helmets that change colour with the team. Without 3D or a browser, so that a painter, a check or a game can use it too. */

/** The ground, the large mark on it, the accent, and the shade that gives the ground its depth. The same four on every helmet. */
export type HelmetColours = [ground: string, mark: string, accent: string, shade: string];
export const COLOUR_NAMES = ['Ground', 'Mark', 'Accent', 'Shade'] as const;

/** Colours of teams that race in the garage, to try on a helmet. */
export const TEAM_COLOURS: { name: string; colours: HelmetColours }[] = [
  { name: 'Kingswood Motorsport', colours: ['#0f3d2c', '#f0e6cc', '#d1a544', '#06211a'] },
  { name: 'Sugar Rush Racing', colours: ['#1b141e', '#ff3ea5', '#fff4f8', '#0b080d'] },
  { name: 'Copperline Racing', colours: ['#14233f', '#f3e8d2', '#d9773a', '#090f1f'] },
];

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/**
 * Turn a helmet's colour map (`liveries/helmets/maps/`) into a painting, in place. Red says how much of the mark a dot has,
 * green how much of the accent and blue how much of the shade; the rest of it is the ground.
 */
export function recolour(dots: Uint8ClampedArray, colours: HelmetColours): void {
  const [ground, mark, accent, shade] = colours.map(rgb);
  for (let i = 0; i < dots.length; i += 4) {
    const [m, a, s] = [dots[i] / 255, dots[i + 1] / 255, dots[i + 2] / 255];
    for (let k = 0; k < 3; k++) dots[i + k] = ground[k] + (mark[k] - ground[k]) * m + (accent[k] - ground[k]) * a + (shade[k] - ground[k]) * s;
  }
}
