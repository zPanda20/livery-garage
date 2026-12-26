/** The Class 1 hall of the race show: which make stands where, and the colours of the race posters behind the cars. */
import { CLASS1, CLASS1_COLOURS, type Class1Id } from './class1';
import { slug } from './library';
import { type FactoryLivery, teamsOf } from './series';

/** A poster's ground, its lettering, and three stripes from top to bottom. */
export type Palette = [ground: string, ink: string, stripes: [string, string, string]];

const [K, C, W] = ['#17140f', '#fff6df', '#ffffff'];

/** The makes in the order they stand, two by two from the entrance: the first left, the second right. A make that isn't here comes at the end, in its own two colours. */
const MAKES: Partial<Record<Class1Id, Palette>> = {
  mazda: ['#ffc21f', K, ['#10814a', C, '#ee5a1a']],
  lamborghini: ['#17181b', W, ['#ffd21f', '#4fc23a', '#ee6a1a']],
  porsche: ['#d8121f', W, [W, K, W]],
  bmw: ['#8fd0ee', K, ['#1c69d4', '#12275c', '#e3232c']],
  ferrari: ['#f6ecd6', '#c4111a', ['#0f8a48', W, '#c4111a']],
  toyota: ['#e9eaec', K, ['#e0121f', K, '#8b9096']],
  nissan: ['#2456c4', W, ['#e3232c', W, K]],
  ford: ['#122a5e', W, [W, '#3f86e0', W]],
  byd: ['#0d6b52', W, ['#ffd23c', '#e33a2c', '#ffd23c']],
  mclaren: ['#ff8a1f', K, [K, C, K]],
  peugeot: ['#1c2f63', W, ['#3aa0e8', W, '#e3232c']],
  volvo: ['#2fb4dc', K, ['#ffd21f', W, '#12275c']],
  polestar: ['#eef0f1', K, ['#1f7fd6', '#ffd21f', K]],
  'lynk-co': ['#1c5fd0', W, ['#0a1a3a', '#7fc4ff', W]],
  renault: ['#ffd21f', K, [K, W, K]],
  alpine: ['#1673c9', W, ['#8fd0ee', W, '#e3232c']],
  mg: ['#f5f1e4', '#1b3f9c', ['#1b57bd', '#d8121f', '#10814a']],
  wuling: ['#1fa893', W, ['#d8308c', K, W]],
  mercedes: ['#1d1f22', W, ['#c9ced2', '#17b0a4', '#c9ced2']],
  jaguar: ['#12707a', W, [K, '#46e0d0', K]],
  kia: ['#c0121f', W, [K, W, K]],
  honda: ['#f4f4f1', '#c4111a', ['#d8a13a', K, '#c4111a']],
  citroen: ['#c4141d', W, ['#8fd0ee', W, '#1c3f8f']],
  maserati: ['#162a78', W, ['#c9a45a', W, '#e3232c']],
  'alfa-romeo': ['#8f0f1a', W, ['#0f8a48', W, '#0f8a48']],
  'aston-martin': ['#0f4a3c', W, ['#c8e01f', W, '#c8e01f']],
  'dodge-viper': ['#1d1f22', W, ['#e3232c', '#7a3fd0', '#2f8fe0']],
  audi: ['#e4e7e9', K, ['#d8121f', K, '#d8121f']],
  lancia: ['#12275c', W, ['#ffd21f', '#3aa0e8', '#ffd21f']],
  dacia: ['#5d6650', W, ['#c77b45', C, '#d8121f']],
  lotus: ['#0f5a34', '#ffe23c', ['#ffe23c', W, '#ffe23c']],
  cupra: ['#1f3a44', '#e8b08c', ['#c77b52', C, '#c77b52']],
  mitsubishi: ['#d8121f', W, [W, K, W]],
  lexus: ['#ff7a1f', K, [K, W, K]],
  subaru: ['#1a3fb8', '#ffe03c', ['#ffe03c', W, '#ff3d7f']],
  volkswagen: ['#102a6e', W, ['#5fc3f0', W, '#5fc3f0']],
  hyundai: ['#a9d3ee', '#12275c', ['#12275c', '#e3232c', W]],
};
/** Teams that bring a poster of their own when one of their cars is up close. The others get the maker's. */
const TEAMS: Record<string, Palette> = {
  'minardi-motorsport': ['#ffd21f', '#12275c', ['#12275c', W, '#12275c']],
  'iron-lynx': ['#ffe21f', K, [K, '#e3232c', W]],
  'iron-dames': ['#ff4f9e', K, [K, '#ffe21f', K]],
  'artemis-racing': ['#14244e', '#d9dde2', ['#c9a45a', '#d9dde2', '#c9a45a']],
  'palanca-negra-racing': ['#2a2b2e', W, ['#d8121f', '#ffd21f', '#8fd0ee']],
  'ctic-racing': ['#c8f01f', K, [K, W, K]],
  hesketh: ['#f6ecd6', '#12275c', ['#d8121f', W, '#1b57bd']],
  'sugar-rush-racing': ['#e0218a', W, [W, K, W]],
  'monarch-works': ['#17181b', W, [W, '#d8121f', W]],
  'midnight-pack': ['#4b1f8f', '#7dff3c', ['#7dff3c', K, '#7dff3c']],
  'insurgent-motorsport': ['#d8121f', W, [K, W, K]],
  oakspeed: ['#f2a21f', '#4a2614', ['#4a2614', C, '#4a2614']],
  'trident-racing': ['#1b4fa8', W, ['#c9a45a', K, '#c9a45a']],
  'mustang-dark-horse': ['#1d1f22', '#c9ced2', ['#3b3f45', '#7b828a', '#3b3f45']],
  'mustang-cobra-jet': ['#6d8399', W, ['#d8121f', W, '#d8121f']],
  'manthey-racing': ['#e6f01f', '#0a6b34', ['#0f9a48', '#7a3fd0', '#0f9a48']],
  'martini-racing': ['#f5f5f3', K, ['#12275c', '#5fb8ea', '#e3232c']],
  'red-lantern-racing': ['#0a8a6a', W, ['#e33a2c', '#e6ff3c', '#e33a2c']],
};

export interface StandTeam {
  /** The same as in the team hub. */
  id: string;
  name: string;
  cars: FactoryLivery[];
  palette: Palette;
}
export interface Stand {
  /** The make. */
  id: Class1Id;
  name: string;
  /** On the poster and in the plan, from 1. Odd numbers stand left of the aisle. */
  number: number;
  palette: Palette;
  teams: StandTeam[];
}

const order = Object.keys(MAKES) as Class1Id[];
const at = (id: Class1Id) => (order.indexOf(id) + 1 || Infinity);
export const STANDS: Stand[] = [...CLASS1]
  .sort((a, b) => Math.sign(at(a.id) - at(b.id)) || 0)
  .map((car, i): Stand => {
    const palette: Palette = MAKES[car.id] ?? [CLASS1_COLOURS[car.id][0], W, [CLASS1_COLOURS[car.id][1], W, CLASS1_COLOURS[car.id][1]]];
    const teams = teamsOf(car).map((cars): StandTeam => ({ id: slug(cars[0].name), name: cars[0].name, cars, palette: TEAMS[slug(cars[0].name)] ?? palette }));
    return { id: car.id, name: car.name, number: i + 1, palette, teams };
  });
export const twoDigits = (n: number) => String(n).padStart(2, '0');
