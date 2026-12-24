/** What the library knows about a livery, and how it is searched. Shared by the page and `npm run add`. */
export const STATUSES = ['idea', 'good', 'ported'] as const;
export type Status = (typeof STATUSES)[number];

/** The part Luke fills in. */
export interface Details {
  name: string;
  tags: string[];
  /** 1 to 5, or 0 for not rated yet. */
  rating: number;
  notes: string;
  status: Status;
  /** The car's two colours: what shows where the painting is transparent. */
  paint: string;
  paint2: string;
}
export const NEW: Omit<Details, 'name'> = { tags: [], rating: 0, notes: '', status: 'idea', paint: '#e9e7e0', paint2: '#d9582b' };
export interface Entry extends Details {
  /** Also the name of its files: liveries/<id>.webp and liveries/thumbs/<id>.webp. */
  id: string;
  /** The colours it can be found by, most of it first. */
  colours: Colour[];
  /** The day it was added, YYYY-MM-DD. */
  added: string;
}

export const COLOURS = { red: '#d3202a', orange: '#f07c1e', yellow: '#f5cf1b', green: '#2fa04a', teal: '#1fb5b0', blue: '#2558d9', purple: '#6b2fc0', pink: '#ee4fa0', brown: '#7a4a25', white: '#f5f5f2', grey: '#8b8f94', black: '#17181b' };
export type Colour = keyof typeof COLOURS;

export function colourName(r: number, g: number, b: number): Colour {
  const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
  const span = hi - lo;
  if (hi < 48) return 'black';
  if (span < 28 || span / hi < 0.14) return hi > 205 ? 'white' : hi < 70 ? 'black' : 'grey';
  const hue = (60 * (hi === r ? (g - b) / span + 6 : hi === g ? (b - r) / span + 2 : (r - g) / span + 4)) % 360;
  if (hue >= 12 && hue < 48 && hi < 150) return 'brown';
  if (hue < 12 || hue >= 345) return 'red';
  if (hue < 42) return 'orange';
  if (hue < 68) return 'yellow';
  if (hue < 168) return 'green';
  if (hue < 196) return 'teal';
  if (hue < 252) return 'blue';
  return hue < 290 ? 'purple' : 'pink';
}

/** The colours that cover a fair share of the painted pixels (RGBA), most first; four at most. */
export function coloursOf(rgba: ArrayLike<number>): Colour[] {
  const count = new Map<Colour, number>();
  let all = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue;
    const c = colourName(rgba[i], rgba[i + 1], rgba[i + 2]);
    count.set(c, (count.get(c) ?? 0) + 1);
    all++;
  }
  return [...count].filter(([, n]) => n / all > 0.05).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c]) => c);
}

export interface Filter {
  words: string;
  tag: string;
  colour: string;
  status: string;
  /** At least this many stars. */
  rating: number;
}
export function matches(l: Details & { colours: Colour[] }, f: Filter): boolean {
  const text = [l.name, l.notes, l.status, ...l.tags, ...l.colours].join(' ').toLowerCase();
  return (
    f.words.toLowerCase().split(/\s+/).every((w) => text.includes(w)) &&
    (!f.tag || l.tags.includes(f.tag)) &&
    (!f.colour || l.colours.includes(f.colour as Colour)) &&
    (!f.status || l.status === f.status) &&
    l.rating >= f.rating
  );
}

export const tagsFrom = (text: string) => [...new Set(text.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))];
export const slug = (name: string) => name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'livery';
/** "torque_union-2.png" to "Torque union 2". */
export function nameFrom(file: string): string {
  const words = file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return words ? words[0].toUpperCase() + words.slice(1) : 'Livery';
}

/** Details from a file someone may have edited by hand: only what is there and makes sense. */
export function readDetails(from: Record<string, unknown>): Partial<Details> {
  const out: Partial<Details> = {};
  if (typeof from.name === 'string' && from.name.trim()) out.name = from.name.trim();
  if (Array.isArray(from.tags)) out.tags = tagsFrom(from.tags.filter((t) => typeof t === 'string').join(','));
  if (Number.isInteger(from.rating) && (from.rating as number) >= 0 && (from.rating as number) <= 5) out.rating = from.rating as number;
  if (typeof from.notes === 'string') out.notes = from.notes;
  if (STATUSES.includes(from.status as Status)) out.status = from.status as Status;
  for (const k of ['paint', 'paint2'] as const) if (typeof from[k] === 'string' && /^#[0-9a-f]{6}$/i.test(from[k])) out[k] = from[k];
  return out;
}
