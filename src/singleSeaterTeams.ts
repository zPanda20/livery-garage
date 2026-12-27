import type { FactoryLivery } from './series';
import type { SingleSeaterId } from './singleSeater';

/** The eight eras. The car with the shark fin wears the livery of the one without. */
export type Era = Exclude<SingleSeaterId, 'early-2010s-fin'>;

export interface SingleTeam {
  /** Its liveries are `liveries/single-seater/<id>-<era>.webp`. */
  id: string;
  /** Exactly as in the other classes and games, or the team hub makes two teams of it. */
  name: string;
  /** No two teams of the class share a number. */
  race: string;
  /** The eras it has a livery for, each with the car's own two colours under the painting: the main colour, and that of wings and halo. All eight, or none yet. */
  eras: Partial<Record<Era, [string, string]>>;
}

/**
 * Teams that run through the eras. Each has one livery for each era, on both of its cars. A team keeps something that never changes
 * (its mark, its colours, its signature shape), and every era is a step on from the one before, in the style of its time.
 * Dragon Racing's two cars swap their colours, so each has an entry of its own here, with the same name: the pages make one team of them.
 */
export const SINGLE_TEAMS: SingleTeam[] = [
  {
    id: 'phantom-talon',
    name: 'Phantom Talon',
    race: '64',
    eras: {
      'early-90s': ['#eceaf2', '#5f3fae'],
      'late-90s': ['#43287f', '#bb9ceb'],
      'early-2000s': ['#4a2c8e', '#17161d'],
      'late-2000s': ['#bb9ceb', '#17161d'],
      'early-2010s': ['#211435', '#bb9ceb'],
      'late-2010s': ['#eceaf2', '#17161d'],
      'early-2020s': ['#1b1c20', '#8a4dff'],
      'late-2020s': ['#7544e0', '#17161d'],
    },
  },
  {
    id: 'kingswood-motorsport',
    name: 'Kingswood Motorsport',
    race: '5',
    eras: {
      'early-90s': ['#123f30', '#f3e8ce'],
      'late-90s': ['#f3e8ce', '#123f30'],
      'early-2000s': ['#123f30', '#f3e8ce'],
      'late-2000s': ['#123f30', '#f3e8ce'],
      'early-2010s': ['#f3e8ce', '#123f30'],
      'late-2010s': ['#17503d', '#f3e8ce'],
      'early-2020s': ['#1c5743', '#1b1d1e'],
      'late-2020s': ['#1f7f5a', '#f3e8ce'],
    },
  },
  {
    id: 'insurgent-motorsport',
    name: 'Insurgent Motorsport',
    race: '71',
    eras: {
      'early-90s': ['#121418', '#e2202e'],
      'late-90s': ['#121418', '#121418'],
      'early-2000s': ['#121418', '#121418'],
      'late-2000s': ['#121418', '#e2202e'],
      'early-2010s': ['#121418', '#121418'],
      'late-2010s': ['#121418', '#e2202e'],
      'early-2020s': ['#17191d', '#17191d'],
      'late-2020s': ['#121418', '#e2202e'],
    },
  },
  {
    id: 'imperial-racing',
    name: 'Imperial Racing',
    race: '81',
    eras: {
      'early-90s': ['#641b35', '#d3aa63'],
      'late-90s': ['#641b35', '#161416'],
      'early-2000s': ['#641b35', '#161416'],
      'late-2000s': ['#641b35', '#161416'],
      'early-2010s': ['#641b35', '#161416'],
      'late-2010s': ['#641b35', '#d3aa63'],
      'early-2020s': ['#17171a', '#17171a'],
      'late-2020s': ['#f3ead6', '#641b35'],
    },
  },
  {
    id: 'sugar-rush-racing',
    name: 'Sugar Rush Racing',
    race: '48',
    eras: {
      'early-90s': ['#e20074', '#111114'],
      'late-90s': ['#e20074', '#f6f6f7'],
      'early-2000s': ['#8a4fd0', '#f6f6f7'],
      'late-2000s': ['#e20074', '#111114'],
      'early-2010s': ['#111114', '#f2a7bb'],
      'late-2010s': ['#f6f6f7', '#e20074'],
      'early-2020s': ['#1b1c20', '#ff1486'],
      'late-2020s': ['#f2a7bb', '#e20074'],
    },
  },
  {
    id: 'al-saqr-racing',
    name: 'Al Saqr Racing',
    race: '18',
    eras: {
      'early-90s': ['#c6ae82', '#14233c'],
      'late-90s': ['#14233c', '#c49a4e'],
      'early-2000s': ['#c6ae82', '#f1e6a8'],
      'late-2000s': ['#14233c', '#c6ae82'],
      'early-2010s': ['#33383e', '#c49a4e'],
      'late-2010s': ['#f3ecd8', '#14233c'],
      'early-2020s': ['#182338', '#c49a4e'],
      'late-2020s': ['#d8bf8d', '#14233c'],
    },
  },
  {
    id: 'minardi-motorsport',
    name: 'Minardi Motorsport',
    race: '66',
    eras: {
      'early-90s': ['#0c1730', '#f5c21b'],
      'late-90s': ['#f5c21b', '#0c1730'],
      'early-2000s': ['#0c1730', '#f5c21b'],
      'late-2000s': ['#f4f5f2', '#0c1730'],
      'early-2010s': ['#0c1730', '#f5c21b'],
      'late-2010s': ['#f5c21b', '#0c1730'],
      'early-2020s': ['#15264a', '#17191d'],
      'late-2020s': ['#ffc80a', '#0c1730'],
    },
  },
  {
    id: 'manor',
    name: 'Manor',
    race: '44',
    eras: {
      'early-90s': ['#fbf7ec', '#ff7900'],
      'late-90s': ['#ff7900', '#fbf7ec'],
      'early-2000s': ['#fbf7ec', '#ff7900'],
      'late-2000s': ['#ff7900', '#b3261e'],
      'early-2010s': ['#b3261e', '#fbf7ec'],
      'late-2010s': ['#ff7900', '#b3261e'],
      'early-2020s': ['#ff6a00', '#17181b'],
      'late-2020s': ['#fbf7ec', '#b3261e'],
    },
  },
  {
    id: 'monarch-works',
    name: 'Monarch Works',
    race: '88',
    eras: {
      'early-90s': ['#14171c', '#e2202e'],
      'late-90s': ['#f8f8f5', '#14171c'],
      'early-2000s': ['#14171c', '#f8f8f5'],
      'late-2000s': ['#f8f8f5', '#14171c'],
      'early-2010s': ['#f8f8f5', '#f8f8f5'],
      'late-2010s': ['#14171c', '#14171c'],
      'early-2020s': ['#24272b', '#24272b'],
      'late-2020s': ['#f8f8f5', '#14171c'],
    },
  },
  {
    id: 'marc-vds-racing-team',
    name: 'Marc VDS Racing Team',
    race: '23',
    eras: {
      'early-90s': ['#f4f4f2', '#ffd20a'],
      'late-90s': ['#a6a9ab', '#131316'],
      'early-2000s': ['#17171a', '#17171a'],
      'late-2000s': ['#6b2138', '#1f57dd'],
      'early-2010s': ['#6b2138', '#ff7f1e'],
      'late-2010s': ['#141417', '#141417'],
      'early-2020s': ['#24272b', '#24272b'],
      'late-2020s': ['#ffd60a', '#6b1f3a'],
    },
  },
  {
    id: 'dragon-racing-red',
    name: 'Dragon Racing',
    race: '7',
    eras: {
      'early-90s': ['#a3112e', '#f4f3f1'],
      'late-90s': ['#a3112e', '#a3112e'],
      'early-2000s': ['#a3112e', '#f4f3f1'],
      'late-2000s': ['#a3112e', '#141216'],
      'early-2010s': ['#a3112e', '#a3112e'],
      'late-2010s': ['#a3112e', '#a3112e'],
      'early-2020s': ['#a3112e', '#141216'],
      'late-2020s': ['#d3182f', '#d3182f'],
    },
  },
  {
    id: 'dragon-racing-white',
    name: 'Dragon Racing',
    race: '6',
    eras: {
      'early-90s': ['#f4f3f1', '#a3112e'],
      'late-90s': ['#f4f3f1', '#f4f3f1'],
      'early-2000s': ['#f4f3f1', '#a3112e'],
      'late-2000s': ['#f4f3f1', '#141216'],
      'early-2010s': ['#f4f3f1', '#f4f3f1'],
      'late-2010s': ['#f4f3f1', '#f4f3f1'],
      'early-2020s': ['#f4f3f1', '#141216'],
      'late-2020s': ['#f4f3f1', '#f4f3f1'],
    },
  },
];

/** One team's livery on a car, team by team. */
export const liveriesOf = (car: SingleSeaterId): FactoryLivery[] => {
  const era = car === 'early-2010s-fin' ? 'early-2010s' : car;
  return SINGLE_TEAMS.flatMap(({ id, name, race, eras }) => (eras[era] ? [{ id: `${id}-${car}`, name, race, painting: `${id}-${era}`, colours: eras[era] }] : []));
};
