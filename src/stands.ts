/** The halls of the race show: who stands where, and the colours of the race posters behind the cars. */
import saved from '../liveries/liveries.json';
import type { Class1Id } from './class1';
import type { Gt1Id } from './gt1';
import type { Gt3Id } from './gt3';
import type { GteId } from './gte';
import type { GP2Id } from './gp2';
import type { R500Id } from './r500';
import type { SingleSeaterId } from './singleSeater';
import type { StockId } from './stockCar';
import type { VoltxId } from './voltx';
import { type Colour, colourName, type Entry, slug } from './library';
import type { HypercarId } from './hypercar';
import type { Lmp1Id } from './lmp1';
import type { Lmp900Id } from './lmp900';
import { type ClassId, carsOf, onStudioCar, type Pictured, pictured, type PicturedClass, type PicturedMake } from './pictures';

/** A poster's ground, its lettering, and three stripes from top to bottom. */
export type Palette = [ground: string, ink: string, stripes: [string, string, string]];

const [K, C, W] = ['#17140f', '#fff6df', '#ffffff'];

/**
 * The Class 1 makes in the order they stand, two by two from the entrance: the first left, the second right. A make that isn't
 * here comes at the end by itself, with a poster in the colours of its first car's painting (`paletteFrom`). The same goes for
 * the lists below, so a new car, team or livery needs nothing here: a line is only for someone who wants to choose.
 */
const MAKES = {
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
} satisfies Partial<Record<Class1Id, Palette>>;
/** What a poster says when the car's full name is too long for it: the make in huge letters, the model in small ones. */
interface Named {
  name: string;
  about: string;
  palette?: Palette;
}
const PROTOTYPES: Partial<Record<Lmp900Id, Named>> = {
  audi: { name: 'Audi', about: 'R8', palette: MAKES.audi },
  bentley: { name: 'Bentley', about: 'Speed 8', palette: ['#0f4a34', W, ['#c9a45a', W, '#c9a45a']] },
  toyota: { name: 'Toyota', about: 'GT-One', palette: MAKES.toyota },
  porsche: { name: 'Porsche', about: 'LMP2000', palette: MAKES.porsche },
  bmw: { name: 'BMW', about: 'V12 LMR', palette: MAKES.bmw },
  cadillac: { name: 'Cadillac', about: 'LMP-02', palette: ['#1d1f22', W, ['#e3232c', '#ffd21f', '#2f6fd0']] },
  panoz: { name: 'Panoz', about: 'LMP-1 Roadster-S', palette: ['#1b3f9c', W, ['#e3232c', W, '#e3232c']] },
  acura: { name: 'Acura', about: '', palette: ['#e8641a', K, [K, C, K]] },
  nissan: { name: 'Nissan', about: 'R391', palette: MAKES.nissan },
  chrysler: { name: 'Chrysler', about: 'LMP', palette: ['#c9ced2', '#12275c', ['#12275c', W, '#c4111a']] },
};
/** The Hypercars stand by make. */
const HYPERS: Partial<Record<HypercarId, Named>> = {
  mercedes: { name: 'Mercedes', about: 'Hypercar', palette: ['#c5cacf', K, ['#19b5a5', K, '#19b5a5']] },
  mazda: { name: 'Mazda', about: 'Hypercar', palette: ['#a90f1d', W, [K, W, K]] },
};
const HYBRIDS: Partial<Record<Lmp1Id, Named>> = {
  'audi-r18': { name: 'Audi', about: 'R18', palette: MAKES.audi },
  'audi-r18-evo': { name: 'Audi', about: 'R18 Evo', palette: ['#c4111a', W, [K, '#8b9096', K]] },
  'porsche-919': { name: 'Porsche', about: '919', palette: MAKES.porsche },
  'porsche-919-mk2': { name: 'Porsche', about: '919 Mk2', palette: MAKES.porsche },
  'toyota-ts030': { name: 'Toyota', about: 'TS030', palette: ['#2446b8', W, ['#d3222a', W, '#d3222a']] },
  'toyota-ts050': { name: 'Toyota', about: 'TS050', palette: MAKES.toyota },
  'nissan-gt-r-lm': { name: 'Nissan', about: 'GT-R LM', palette: ['#d0131c', W, [W, K, W]] },
};
const STOCKS: Partial<Record<StockId, Named>> = {
  chevrolet: { name: 'Chevrolet', about: 'Camaro', palette: ['#c8202a', W, ['#d8a13a', W, '#d8a13a']] },
  ford: { name: 'Ford', about: 'Mustang', palette: MAKES.ford },
  dodge: { name: 'Dodge', about: 'Charger', palette: ['#eaa41c', K, [K, W, K]] },
  toyota: { name: 'Toyota', about: 'Camry', palette: MAKES.toyota },
  honda: { name: 'Honda', about: 'Accord', palette: MAKES.honda },
  nissan: { name: 'Nissan', about: 'Z', palette: MAKES.nissan },
  hyundai: { name: 'Hyundai', about: 'Ioniq 6', palette: MAKES.hyundai },
  bmw: { name: 'BMW', about: 'M4', palette: MAKES.bmw },
  cadillac: { name: 'Cadillac', about: 'CT5', palette: PROTOTYPES.cadillac?.palette },
  lexus: { name: 'Lexus', about: 'RC', palette: MAKES.lexus },
};
const RACERS: Partial<Record<Gt1Id, Named>> = {
  viper: { name: 'Viper', about: 'GTS-R', palette: MAKES['dodge-viper'] },
  maserati: { name: 'Maserati', about: 'MC12', palette: MAKES.maserati },
  porsche: { name: 'Porsche', about: '911 GT3 RSR', palette: MAKES.porsche },
  ferrari: { name: 'Ferrari', about: '550 GTS', palette: MAKES.ferrari },
  koenigsegg: { name: 'Koenigsegg', about: 'CCGT', palette: ['#f0b83a', K, ['#6a3fc0', C, K]] },
  ford: { name: 'Ford', about: 'GT', palette: MAKES.ford },
  nissan: { name: 'Nissan', about: 'GT-R', palette: MAKES.nissan },
  lamborghini: { name: 'Lamborghini', about: 'Murciélago R-SV', palette: MAKES.lamborghini },
  saleen: { name: 'Saleen', about: 'S7-R', palette: ['#ffd21f', K, [K, W, K]] },
  lister: { name: 'Lister', about: 'Storm', palette: ['#0f4a34', '#f6ecd6', ['#c9a45a', '#f6ecd6', '#c9a45a']] },
};
const ENDURANCE: Partial<Record<GteId, Named>> = {
  'ferrari-458': { name: 'Ferrari', about: '458 GTE', palette: MAKES.ferrari },
  'ferrari-488': { name: 'Ferrari', about: '488 GTE', palette: ['#c4111a', W, [K, '#ffd21f', K]] },
  'corvette-c6r': { name: 'Corvette', about: 'C6.R', palette: ['#f0c419', K, [K, W, K]] },
  'corvette-c7r': { name: 'Corvette', about: 'C7.R', palette: ['#1d1f22', W, ['#f0c419', '#c8202a', '#f0c419']] },
  'ford-gt-early': { name: 'Ford', about: 'GT (2011)', palette: MAKES.ford },
  'ford-gt-late': { name: 'Ford', about: 'GT (2016)', palette: MAKES.ford },
  'aston-martin-v8': { name: 'Aston Martin', about: 'V8 Vantage GTE', palette: MAKES['aston-martin'] },
  'aston-martin-amr': { name: 'Aston Martin', about: 'Vantage AMR', palette: MAKES['aston-martin'] },
  'bmw-m3': { name: 'BMW', about: 'M3 GT2', palette: MAKES.bmw },
  'bmw-m8': { name: 'BMW', about: 'M8 GTE', palette: MAKES.bmw },
};
const MODERN: Partial<Record<Gt3Id, Named>> = {
  'aston-martin-vantage': { name: 'Aston Martin', about: 'Vantage GT3', palette: MAKES['aston-martin'] },
  'porsche-997-gt3': { name: 'Porsche', about: '911 GT3 R (997)', palette: MAKES.porsche },
  'porsche-991-gt3': { name: 'Porsche', about: '911 GT3 R (991)', palette: MAKES.porsche },
  'ferrari-458-gt3': { name: 'Ferrari', about: '458 GT3', palette: MAKES.ferrari },
  'mclaren-12c-gt3': { name: 'McLaren', about: 'MP4-12C GT3', palette: MAKES.mclaren },
  'lamborghini-gallardo-gt3': { name: 'Lamborghini', about: 'Gallardo GT3', palette: MAKES.lamborghini },
  'audi-r8-gt3': { name: 'Audi', about: 'R8 LMS', palette: MAKES.audi },
};
/** The single seaters stand by era. */
const ERAS: Partial<Record<SingleSeaterId, Named>> = {
  'early-90s': { name: 'Early 90s', about: 'Single Seater', palette: ['#c8161d', W, [K, '#ffd21f', K]] },
  'late-90s': { name: 'Late 90s', about: 'Single Seater', palette: ['#1f4fc4', W, ['#f2c21b', W, '#c8161d']] },
  'early-2000s': { name: 'Early 2000s', about: 'Single Seater', palette: ['#2f86d6', W, ['#f2c21a', K, '#f2c21a']] },
  'late-2000s': { name: 'Late 2000s', about: 'Single Seater', palette: ['#b4bac0', K, ['#e8432b', K, '#e8432b']] },
  'early-2010s': { name: 'Early 2010s', about: 'Single Seater', palette: ['#0f6b3c', W, ['#f2c21a', W, '#f2c21a']] },
  'early-2010s-fin': { name: 'Early 2010s', about: 'Shark fin', palette: ['#f2c21a', K, ['#0f6b3c', K, '#0f6b3c']] },
  'late-2010s': { name: 'Late 2010s', about: 'Single Seater', palette: ['#f07a1c', K, [K, W, K]] },
  'early-2020s': { name: 'Early 2020s', about: 'Single Seater', palette: ['#4b2a8c', W, ['#35c9c3', K, '#35c9c3']] },
  'late-2020s': { name: 'Late 2020s', about: 'Single Seater', palette: ['#c6e01f', K, ['#1f3d45', W, '#1f3d45']] },
};
/** The GP2 cars stand by era. */
const FEEDERS: Partial<Record<GP2Id, Named>> = {
  'late-2000s': { name: 'Late 2000s', about: 'GP2', palette: ['#1d2f6b', W, ['#b9d532', W, '#b9d532']] },
  'early-2010s': { name: 'Early 2010s', about: 'GP2', palette: ['#cf1f2c', W, [K, W, K]] },
};
/** The R500 cars stand by era, the road and the oval version side by side. */
const OPEN_WHEELS: Partial<Record<R500Id, Named>> = {
  'early-2000s-road': { name: 'Early 2000s', about: 'R500, road', palette: ['#c8161d', W, [K, W, K]] },
  'early-2000s-oval': { name: 'Early 2000s', about: 'R500, oval', palette: ['#17181b', W, ['#c8161d', W, '#c8161d']] },
  'late-2000s-road': { name: 'Late 2000s', about: 'R500, road', palette: ['#f2b71f', K, [K, W, K]] },
  'late-2000s-oval': { name: 'Late 2000s', about: 'R500, oval', palette: ['#17181b', W, ['#f2b71f', W, '#f2b71f']] },
  'early-2010s-road': { name: 'Early 2010s', about: 'R500, road', palette: ['#1b4fb8', W, ['#f06a1e', W, '#f06a1e']] },
  'early-2010s-oval': { name: 'Early 2010s', about: 'R500, oval', palette: ['#f06a1e', W, ['#1b4fb8', W, '#1b4fb8']] },
  'late-2010s-road': { name: 'Late 2010s', about: 'R500, road', palette: ['#1f2f8f', W, ['#f4c21c', W, '#f4c21c']] },
  'late-2010s-oval': { name: 'Late 2010s', about: 'R500, oval', palette: ['#f4c21c', K, ['#1f2f8f', K, '#1f2f8f']] },
  'early-2020s-road': { name: 'Early 2020s', about: 'R500, road', palette: ['#0f7f86', W, ['#f3f1ea', K, '#f3f1ea']] },
  'early-2020s-oval': { name: 'Early 2020s', about: 'R500, oval', palette: ['#f3f1ea', K, ['#0f7f86', K, '#0f7f86']] },
  'late-2020s-road': { name: 'Late 2020s', about: 'R500, road', palette: ['#5a2ca0', W, ['#f59a23', W, '#f59a23']] },
  'late-2020s-oval': { name: 'Late 2020s', about: 'R500, oval', palette: ['#f59a23', K, ['#5a2ca0', K, '#5a2ca0']] },
};
/** VoltX's cars stand by chassis. */
const STREET: Partial<Record<VoltxId, Named>> = {
  arrow: { name: 'Arrow', about: 'VoltX', palette: ['#f2d21f', K, [K, W, K]] },
  bruiser: { name: 'Bruiser', about: 'VoltX', palette: ['#0f7b6c', W, [K, '#f2d21f', K]] },
  delta: { name: 'Delta', about: 'VoltX', palette: ['#d8232a', W, ['#8d9299', W, '#8d9299']] },
};
/** The stands of the studio's own GT3 are its teams'. One with many cars has several stands, each with a theme and its cars by livery. A livery that isn't here comes on a stand of its team without a theme. */
interface Theme extends Named {
  team: string;
  cars?: string[];
}
const LIZARD = 'flying-lizard-motorsports';
const VDS = 'marc-vds-racing-team';
const TEAM_STANDS: Theme[] = [
  { team: LIZARD, name: 'Flying Lizard', about: 'Silver', palette: ['#c9ced4', '#c4111a', ['#c4111a', K, '#c4111a']], cars: ['flying-lizard-classic-red', 'flying-lizard-silver-gts', 'flying-lizard-applewood', 'flying-lizard-blue-white'] },
  { team: 'iron-dames', name: 'Iron Dames', about: '', palette: ['#ff4f9e', K, [K, '#ffe21f', K]] },
  { team: LIZARD, name: 'Flying Lizard', about: 'Black', palette: ['#17181b', W, ['#ff5a14', '#86d93c', '#c79a4b']], cars: ['flying-lizard-orange-black', 'flying-lizard-green', 'flying-lizard-gold', 'flying-lizard-black-silver'] },
  { team: 'iron-lynx', name: 'Iron Lynx', about: '', palette: ['#ffe21f', K, [K, '#e3232c', W]] },
  { team: LIZARD, name: 'Flying Lizard', about: 'Le Mans', palette: ['#1f86dc', W, ['#ff8a12', '#17143c', '#ff8a12']], cars: ['flying-lizard-le-mans-orange', 'flying-lizard-le-mans-blue', 'flying-lizard-le-mans-sky'] },
  { team: VDS, name: 'Marc VDS', about: 'Sponsors', palette: ['#6b2138', W, ['#ff7f1e', '#f6ee2a', '#1f57dd']], cars: ['marc-vds-elf', 'marc-vds-estrella-galicia', 'marc-vds-ice-watch'] },
  { team: LIZARD, name: 'Flying Lizard', about: 'Colours', palette: ['#ff1fae', W, ['#ecdf1f', '#2d9aa6', '#1484d6']], cars: ['flying-lizard-pink', 'flying-lizard-yellow', 'flying-lizard-pink-blue', 'flying-lizard-teal'] },
  { team: VDS, name: 'Marc VDS', about: 'Team colours', palette: ['#e9eaec', '#6b2138', ['#6b2138', K, '#6b2138']], cars: ['marc-vds-white', 'marc-vds-silver', 'marc-vds-black-silver'] },
  { team: LIZARD, name: 'Flying Lizard', about: 'Specials', palette: ['#7c1020', '#f0e6cf', ['#19c37d', '#f0e6cf', '#22c3d8']], cars: ['flying-lizard-art-car', 'flying-lizard-heritage', 'flying-lizard-green-scales', 'flying-lizard-red-scales'] },
  { team: 'iron-force-racing', name: 'Iron Force', about: '', palette: ['#5a1f9c', W, ['#dff01e', W, '#27a9ec']] },
  { team: 'chaparral', name: 'Chaparral', about: '', palette: ['#122a88', W, [W, '#c9ced2', W]] },
  { team: 'extreme-speed-motorsports', name: 'Extreme Speed', about: '', palette: ['#0f1012', '#8ee21c', ['#8ee21c', W, '#8ee21c']] },
  { team: 'huber-motorsport', name: 'Huber', about: '', palette: ['#f5f6f6', '#d0101f', ['#d0101f', '#3fd02c', K]] },
  { team: 'proton-competition', name: 'Proton', about: '', palette: ['#f58a1c', K, [K, W, K]] },
  { team: 'other-liveries', name: 'One-offs', about: '', palette: ['#506467', '#f6ecd6', ['#ff8a5c', '#d9c897', '#6d1826']] },
];
/** Teams with chosen colours for the poster when one of their cars is up close. The others get theirs from the painting. */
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
  'phantom-talon': ['#f0b83a', K, ['#6a3fc0', C, K]],
  'hornet-sports': ['#ffd21f', K, [K, W, K]],
  'danseker-racing': ['#1f9fe0', W, ['#ffd21f', K, '#ffd21f']],
  'street-breed': ['#5a2a9c', '#4fe08a', ['#4fe08a', K, '#4fe08a']],
  'joest-racing': ['#c9ced2', K, [K, '#d8121f', '#ffd21f']],
  'al-saqr-racing': ['#e9eaec', '#12275c', ['#1f6fd0', '#12275c', '#1f6fd0']],
  starbucks: ['#0f6b45', W, ['#c9ced2', W, '#c9ced2']],
  'ironmile-racing': ['#1d1f22', '#c9ced2', ['#c9ced2', '#d8121f', '#c9ced2']],
  'strakka-racing': ['#17181b', W, ['#d8121f', '#ffd21f', '#0f9a48']],
  'silver-bullet-racing': ['#c9ced2', '#c4111a', ['#c4111a', W, '#1f57b0']],
  'extreme-speed-motorsports': ['#0f1012', '#8ee21c', ['#8ee21c', W, '#8ee21c']],
  'ice-watch': ['#17181b', W, ['#ff7f1e', '#4fc23a', '#1f86dc']],
  'kingswood-motorsport': ['#0f4a34', '#f6ecd6', ['#c9a45a', '#f6ecd6', '#c9a45a']],
  'martini-racing': ['#f5f5f3', K, ['#12275c', '#5fb8ea', '#e3232c']],
  'red-lantern-racing': ['#0a8a6a', W, ['#e33a2c', '#e6ff3c', '#e33a2c']],
};

/** The factory teams of the LMP900 and GT1 cars go by their maker's name on a poster. In the Class 1 hall that is each make's first team. */
const FACTORY = ['audi-sport', 'toyota-gazoo-racing', 'porsche-motorsport', 'nismo', 'bmw-works-racing', 'dodge-motorsports', 'maserati-corse', 'scuderia-ferrari-works-racing', 'ford-performance-racing', 'lamborghini-squadra-corse'];

/** A poster's colours from the pixels (RGBA) of a painting: its main colour, a colour to read on it, and the next two as stripes. */
export function paletteFrom(rgba: ArrayLike<number>): Palette {
  const sums = new Map<Colour, [r: number, g: number, b: number, n: number]>();
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue;
    const name = colourName(rgba[i], rgba[i + 1], rgba[i + 2]);
    const sum = sums.get(name) ?? [0, 0, 0, 0];
    for (let k = 0; k < 3; k++) sum[k] += rgba[i + k];
    sum[3]++;
    sums.set(name, sum);
  }
  // A real colour makes a better poster than black, white or grey, even where there is less of it.
  const weight = (name: Colour, n: number) => n * (['black', 'white', 'grey'].includes(name) ? 1 : 5);
  const all = [...sums.values()].reduce((n, sum) => n + sum[3], 0);
  // A colour that is hardly there is mostly the edge between two others.
  const found = [...sums].filter(([, sum]) => sum[3] > all * 0.03).sort((a, b) => weight(b[0], b[1][3]) - weight(a[0], a[1][3])).map(([, [r, g, b, n]]) => [r / n, g / n, b / n]);
  if (!found.length) return ['#e9eaec', K, [K, '#8b9096', K]];
  const hex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const [ground, second, third] = found;
  const ink = ground[0] * 0.3 + ground[1] * 0.59 + ground[2] * 0.11 > 150 ? K : W;
  const outer = second ? hex(second) : ink;
  return [hex(ground), ink, [outer, third ? hex(third) : second ? ink : hex(ground), outer]];
}

export interface StandCar extends Pictured {
  /** Its address in the show. */
  id: string;
  /** On its doors. */
  number: number;
}
export interface StandTeam {
  id: string;
  name: string;
  /** What the poster says when one of its cars is up close. */
  poster: string;
  cars: StandCar[];
  /** None: it comes from the painting of its first car. */
  palette?: Palette;
}
export interface Stand {
  /** Its address in the show. */
  id: string;
  hall: ClassId;
  /** Of a team on the studio's own GT3, whose cars go by their liveries' names. */
  studio?: boolean;
  /** On its poster and buttons. */
  name: string;
  /** In small letters: the model, or the theme of a team's stand. */
  about: string;
  /** In full, for the plan and the search. */
  title: string;
  /** On the poster and in the plan, from 1. Odd numbers stand left of the aisle. */
  number: number;
  /** None: it comes from the painting of its first car. */
  palette?: Palette;
  /** The badge's file in `assets/`. A team on the studio's GT3 has none. */
  badge?: string;
  teams: StandTeam[];
}
export interface HallPlan {
  id: ClassId;
  name: string;
  number: number;
  /** Of its poster at the entrance. */
  palette: Palette;
  /** The car in front of that poster. */
  hero: StandCar;
  stands: Stand[];
  cars: number;
}

export const CLASSES: PicturedClass[] = pictured((saved as { liveries: Entry[] }).liveries);
/** The Class 1 hall was first, so its addresses are short: `#mazda`, and `#lmp900-audi` in the next hall. */
const address = (hall: ClassId, name: string) => (hall === 'class-1' ? name : `${hall}-${name}`);
const show = (hall: ClassId, cars: Pictured[]): StandCar[] => cars.map((c, i) => ({ ...c, id: address(hall, c.key.split('/')[1]), number: c.number ?? i + 1 }));

/** Four cars fit on a stand, so a bigger team changes places there with its other cars. The parts go by their race numbers. */
function inParts(team: StandTeam): StandTeam[] {
  if (team.cars.length <= 4) return [team];
  const parts: StandTeam[] = [];
  for (let i = 0; i < team.cars.length; i += 4) {
    const cars = team.cars.slice(i, i + 4);
    parts.push({ ...team, id: i ? `${team.id}-part-${i / 4 + 1}` : team.id, name: `${team.name} ${[...new Set(cars.map((c) => c.race ?? c.number))].join(', ')}`, cars });
  }
  return parts;
}
function makersHall(c: PicturedClass, named: Record<string, Named | undefined>): Stand[] {
  const order = Object.keys(named);
  const id = (m: PicturedMake) => m.id.slice(c.id.length + 1);
  const at = (m: PicturedMake) => (order.indexOf(id(m)) + 1 || order.length + 1);
  return [...c.makes].sort((a, b) => at(a) - at(b)).map((m, i): Stand => {
    const { name, about, palette } = named[id(m)] ?? { name: m.name, about: '' };
    // A car in plain paint stands there as its maker's.
    const teams = (m.plain ? [{ name: m.name, cars: [m.plain] }] : m.teams).flatMap((t, n): StandTeam[] => {
      const team = slug(t.name);
      const factory = !!m.plain || (c.id === 'class-1' ? n === 0 : FACTORY.includes(team));
      return inParts({ id: team, name: t.name, poster: factory ? name : t.name, cars: show(c.id, t.cars).map((x) => (m.plain ? { ...x, id: `${x.id}-plain` } : x)), palette: factory ? palette : TEAMS[team] });
    });
    return { id: address(c.id, id(m)), hall: c.id, name, about, title: m.name, number: i + 1, palette, badge: m.badge, teams };
  });
}
function teamsHall(c: PicturedClass): Stand[] {
  const left = new Map(c.makes.map((m) => [m.id.slice(c.id.length + 1), { name: m.name, cars: show(c.id, carsOf(m)) }]));
  const stands: Omit<Stand, 'number'>[] = [];
  const put = (team: string, title: string, { name, about, palette }: Named, cars: StandCar[]) => {
    const plain = address(c.id, about ? `${team}-${slug(about)}` : team);
    const id = stands.some((s) => s.id === plain) ? `${plain}-${stands.length}` : plain;
    if (cars.length) stands.push({ id, hall: c.id, studio: true, name, about, title: about ? `${title}, ${about}` : title, palette, teams: [{ id: team, name: title, poster: name, cars, palette }] });
  };
  /** Four cars fit on a stand. */
  const fill = (team: string, title: string, named: Named, cars: StandCar[]) => {
    for (let i = 0; i < cars.length; i += 4) put(team, title, named, cars.slice(i, i + 4));
  };
  for (const theme of TEAM_STANDS) {
    const own = left.get(theme.team);
    if (!own) continue;
    const wanted = theme.cars?.map((id) => own.cars.find((x) => x.key === `gt3/${id}`)).filter((x) => x !== undefined) ?? own.cars;
    own.cars = own.cars.filter((x) => !wanted.includes(x));
    fill(theme.team, own.name, theme, wanted);
  }
  for (const [team, { name, cars }] of left) {
    const known = TEAM_STANDS.find((t) => t.team === team);
    if (cars.length) fill(team, name, { name: known?.name ?? name, about: '', palette: known?.palette }, cars);
  }
  return stands.map((s, i) => ({ ...s, number: i + 1 }));
}

/** The makers of the GT3 cars come first, then the teams on the studio's own car. */
function gt3Hall(c: PicturedClass): Stand[] {
  const studio = (m: PicturedMake) => carsOf(m).every(onStudioCar);
  const makers = makersHall({ ...c, makes: c.makes.filter((m) => !studio(m)) }, MODERN);
  return [...makers, ...teamsHall({ ...c, makes: c.makes.filter(studio) })].map((s, i) => ({ ...s, number: i + 1 }));
}

const plain = (palettes: Record<string, Palette>) => Object.fromEntries(Object.entries(palettes).map(([id, palette]) => [id, { name: CLASSES[0].makes.find((m) => m.id === `class-1-${id}`)!.name, about: '', palette }]));
const POSTERS: Record<ClassId, { palette: Palette; hero: string; stands(c: PicturedClass): Stand[] }> = {
  'class-1': { palette: ['#ffc21f', K, ['#10814a', C, '#ee5a1a']], hero: 'mazda-motorsports-1', stands: (c) => makersHall(c, plain(MAKES)) },
  lmp900: { palette: ['#1f8fd6', W, [W, K, W]], hero: 'lmp900-strakka-racing-3', stands: (c) => makersHall(c, PROTOTYPES) },
  lmp1: { palette: ['#1d1f22', W, ['#d8121f', '#c9ced2', '#d8121f']], hero: 'lmp1-audi-sport-r18-evo-1', stands: (c) => makersHall(c, HYBRIDS) },
  hypercar: { palette: ['#10121a', W, ['#19b5a5', '#c5cacf', '#a90f1d']], hero: 'hypercar-mercedes-plain', stands: (c) => makersHall(c, HYPERS) },
  gt1: { palette: ['#f6ecd6', K, ['#6a3fc0', K, '#d8a13a']], hero: 'gt1-talon-koenigsegg-2', stands: (c) => makersHall(c, RACERS) },
  gte: { palette: ['#f0c419', K, [K, '#c4111a', K]], hero: 'gte-hornet-sports-c7r-3', stands: (c) => makersHall(c, ENDURANCE) },
  'single-seater': { palette: ['#c8161d', W, [K, '#ffd21f', K]], hero: 'single-seater-phantom-talon-early-90s', stands: (c) => makersHall(c, ERAS) },
  gp2: { palette: ['#1d2f6b', W, ['#b9d532', W, '#cf1f2c']], hero: 'gp2-early-2010s-plain', stands: (c) => makersHall(c, FEEDERS) },
  r500: { palette: ['#c8161d', W, [K, W, '#1f57b0']], hero: 'r500-early-2000s-road-plain', stands: (c) => makersHall(c, OPEN_WHEELS) },
  'stock-car': { palette: ['#1f57b0', W, ['#c8202a', W, '#eaa41c']], hero: 'stock-car-chevrolet-plain', stands: (c) => makersHall(c, STOCKS) },
  voltx: { palette: ['#10204a', W, ['#f2d21f', '#2fd0e0', '#f2d21f']], hero: 'voltx-arrow-plain', stands: (c) => makersHall(c, STREET) },
  gt3: { palette: ['#17181b', W, ['#ff3d7f', W, '#ff3d7f']], hero: 'gt3-iron-dames-pink', stands: gt3Hall },
};
export const HALLS: HallPlan[] = CLASSES.map((c, i) => {
  const { palette, hero, stands: from } = POSTERS[c.id];
  const stands = from(c);
  const cars = stands.flatMap((s) => s.teams.flatMap((t) => t.cars));
  return { id: c.id, name: c.name, number: i + 1, palette, hero: cars.find((x) => x.id === hero) ?? cars[0], stands, cars: cars.length };
});
export const twoDigits = (n: number) => String(n).padStart(2, '0');
