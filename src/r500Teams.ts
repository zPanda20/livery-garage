import type { FactoryLivery } from './series';

export const R500_ERA_IDS = ['early-2000s', 'late-2000s', 'early-2010s', 'late-2010s', 'early-2020s', 'late-2020s'] as const;
export type R500Era = (typeof R500_ERA_IDS)[number];

export interface R500Team {
  /** Its liveries are `liveries/r500/<id>-<era>.webp`. */
  id: string;
  /** Exactly as in the other classes and games, or the team hub makes two teams of it. */
  name: string;
  /** No two teams of the class share a number. */
  race: string;
  /** The eras it has a livery for, each with the car's own two colours under the painting: the main colour, and that of the wings. All six, or none yet. */
  eras: Partial<Record<R500Era, [string, string]>>;
  /** Liveries for single events, on top of the six: `liveries/r500/<team>-<id>.webp`. */
  specials?: R500Special[];
}

export interface R500Special {
  id: string;
  /** What it is called, for a game. */
  called: string;
  /** The car it is painted for. */
  era: R500Era;
  /** Only on the road car or only on the oval car. Without it, on both. */
  kit?: 'road' | 'oval';
  colours: [string, string];
}

/**
 * Teams that run through the R500 eras, as in singleSeaterTeams.ts. One livery for each era, on its road car and its oval car. Dragon
 * Racing's two cars swap their colours, so each has an entry of its own here, with the same name: the pages make one team of them.
 */
export const R500_TEAMS: R500Team[] = [
  {
    id: 'panther-racing', name: 'Panther Racing', race: '98',
    eras: {
      'early-2000s': ['#131316', '#f7c71b'],
      'late-2000s': ['#131316', '#4be332'],
      'early-2010s': ['#f7c71b', '#131316'],
      'late-2010s': ['#d8172f', '#131316'],
      'early-2020s': ['#1a1b1f', '#131316'],
      'late-2020s': ['#d8172f', '#131316'],
    },
  },
  {
    id: 'dragon-racing-red', name: 'Dragon Racing', race: '7',
    eras: {
      'early-2000s': ['#a3112e', '#f4f3f1'],
      'late-2000s': ['#a3112e', '#141216'],
      'early-2010s': ['#a3112e', '#f4f3f1'],
      'late-2010s': ['#f4f3f1', '#141216'],
      'early-2020s': ['#17161a', '#141216'],
      'late-2020s': ['#d3182f', '#141216'],
    },
  },
  {
    id: 'dragon-racing-white', name: 'Dragon Racing', race: '6',
    eras: {
      'early-2000s': ['#f4f3f1', '#a3112e'],
      'late-2000s': ['#f4f3f1', '#141216'],
      'early-2010s': ['#f4f3f1', '#a3112e'],
      'late-2010s': ['#a3112e', '#141216'],
      'early-2020s': ['#17161a', '#141216'],
      'late-2020s': ['#fbfaf8', '#141216'],
    },
  },
  {
    id: 'chaparral', name: 'Chaparral', race: '66',
    eras: {
      'early-2000s': ['#f4f5f5', '#121316'],
      'late-2000s': ['#121316', '#121316'],
      'early-2010s': ['#f4f5f5', '#121316'],
      'late-2010s': ['#4fb6e6', '#121316'],
      'early-2020s': ['#1a1c20', '#121316'],
      'late-2020s': ['#f4f5f5', '#121316'],
    },
  },
  {
    id: 'hornet-sports', name: 'Hornet Sports', race: '27',
    eras: {
      'early-2000s': ['#ffc20e', '#131418'],
      'late-2000s': ['#131418', '#131418'],
      'early-2010s': ['#ffc20e', '#131418'],
      'late-2010s': ['#ffc20e', '#131418'],
      'early-2020s': ['#1b1c20', '#1b1c20'],
      'late-2020s': ['#131418', '#131418'],
    },
  },
  {
    id: 'silver-bullet', name: 'Silver Bullet Racing', race: '40',
    eras: {
      'early-2000s': ['#a9b2b8', '#cf1f2e'],
      'late-2000s': ['#a9b2b8', '#1d5fc0'],
      'early-2010s': ['#a3adb5', '#cf1f2e'],
      'late-2010s': ['#a3adb5', '#cf1f2e'],
      'early-2020s': ['#a3adb5', '#cf1f2e'],
      'late-2020s': ['#9aa5ae', '#cf1f2e'],
    },
  },
  {
    id: 'ironmile-racing', name: 'Ironmile Racing', race: '8',
    eras: {
      'early-2000s': ['#bdc4cd', '#111318'],
      'late-2000s': ['#111318', '#111318'],
      'early-2010s': ['#111318', '#111318'],
      'late-2010s': ['#bdc4cd', '#111318'],
      'early-2020s': ['#191b1f', '#191b1f'],
      'late-2020s': ['#d3d9e0', '#111318'],
    },
  },
  {
    id: 'phantom-talon', name: 'Phantom Talon', race: '64',
    eras: {
      'early-2000s': ['#eceaf2', '#15141b'],
      'late-2000s': ['#15141b', '#5f3fae'],
      'early-2010s': ['#eceaf2', '#2a1a49'],
      'late-2010s': ['#5f3fae', '#15141b'],
      'early-2020s': ['#17161c', '#15141b'],
      'late-2020s': ['#6d3df0', '#15141b'],
    },
  },
  {
    id: 'insurgent-motorsport', name: 'Insurgent Motorsport', race: '71',
    eras: {
      'early-2000s': ['#b4bac2', '#121418'],
      'late-2000s': ['#f4f1e8', '#121418'],
      'early-2010s': ['#121418', '#121418'],
      'late-2010s': ['#121418', '#121418'],
      'early-2020s': ['#1a1b1f', '#1a1b1f'],
      'late-2020s': ['#e2202e', '#121418'],
    },
  },
  {
    id: 'sugar-rush-racing', name: 'Sugar Rush Racing', race: '48',
    eras: {
      'early-2000s': ['#e20074', '#111114'],
      'late-2000s': ['#e20074', '#111114'],
      'early-2010s': ['#111114', '#111114'],
      'late-2010s': ['#f6f6f7', '#111114'],
      'early-2020s': ['#18181b', '#18181b'],
      'late-2020s': ['#f2a7bb', '#111114'],
    },
  },
  {
    id: 'copperline-racing', name: 'Copperline Racing', race: '92',
    eras: {
      'early-2000s': ['#9c5238', '#1b2c52'],
      'late-2000s': ['#f5f3ee', '#1b2c52'],
      'early-2010s': ['#1b2c52', '#1b2c52'],
      'late-2010s': ['#f5f3ee', '#1b2c52'],
      'early-2020s': ['#101a33', '#101a33'],
      'late-2020s': ['#9c5238', '#1b2c52'],
    },
  },
  {
    id: 'mobil-1-racing', name: 'Mobil 1 Racing', race: '12',
    eras: {
      'early-2000s': ['#f3f4f5', '#0c1f4f'],
      'late-2000s': ['#0c1f4f', '#e40010'],
      'early-2010s': ['#f3f4f5', '#0c1f4f'],
      'late-2010s': ['#f3f4f5', '#0c1f4f'],
      'early-2020s': ['#0a1636', '#0a1636'],
      'late-2020s': ['#fafbfc', '#0c1f4f'],
    },
  },
  {
    id: 'marc-vds', name: 'Marc VDS Racing Team', race: '23',
    eras: {
      'early-2000s': ['#f4f3f1', '#7a2140'],
      'late-2000s': ['#7a2140', '#7a2140'],
      'early-2010s': ['#b3b7ba', '#7a2140'],
      'late-2010s': ['#7a2140', '#7a2140'],
      'early-2020s': ['#1d1218', '#1d1218'],
      'late-2020s': ['#9c1f49', '#141214'],
    },
  },
  {
    id: 'extreme-speed', name: 'Extreme Speed Motorsports', race: '2',
    eras: {
      'early-2000s': ['#0b0c0e', '#0b0c0e'],
      'late-2000s': ['#2fdc3c', '#0b0c0e'],
      'early-2010s': ['#08090a', '#08090a'],
      'late-2010s': ['#0b0c0e', '#0b0c0e'],
      'early-2020s': ['#111315', '#111315'],
      'late-2020s': ['#35ee2b', '#0b0c0e'],
    },
  },
  {
    id: 'flying-lizard', name: 'Flying Lizard Motorsports', race: '45',
    eras: {
      'early-2000s': ['#c9ced4', '#e3222a'],
      'late-2000s': ['#ff8a12', '#151434'],
      'early-2010s': ['#101114', '#101114'],
      'late-2010s': ['#131417', '#131417'],
      'early-2020s': ['#35a3a8', '#0d1016'],
      'late-2020s': ['#d32f9a', '#131417'],
    },
    // One for a car of its own each. The Indy 500 is an oval, so that one is only on the oval car.
    specials: [
      { id: 'rainbow', called: 'Rainbow', era: 'early-2010s', colours: ['#22c3d8', '#5a22b4'] },
      { id: 'stars-and-stripes', called: 'Stars and Stripes', era: 'late-2010s', colours: ['#ff5a14', '#141518'] },
      { id: 'indy-500', called: 'Yard of Bricks', era: 'early-2020s', kit: 'oval', colours: ['#1f86dc', '#ff8a12'] },
    ],
  },
];

/** The liveries of a car, team by team: each team's own, then its one-offs for this car. */
export const r500LiveriesOf = (era: R500Era, kit: 'road' | 'oval'): FactoryLivery[] =>
  R500_TEAMS.flatMap(({ id, name, race, eras, specials = [] }): FactoryLivery[] => [
    ...(eras[era] ? [{ id: `${id}-${era}-${kit}`, name, race, painting: `${id}-${era}`, colours: eras[era] }] : []),
    ...specials.filter((s) => s.era === era && (s.kit ?? kit) === kit).map((s) => ({ id: `${id}-${s.id}-${kit}`, name, race, painting: `${id}-${s.id}`, colours: s.colours, oneOff: 'now and then' as const })),
  ]);
