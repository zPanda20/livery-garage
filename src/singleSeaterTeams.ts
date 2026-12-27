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
 */
export const SINGLE_TEAMS: SingleTeam[] = [
  {
    id: 'phantom-talon',
    name: 'Phantom Talon',
    race: '64',
    eras: {},
  },
  {
    id: 'kingswood-motorsport',
    name: 'Kingswood Motorsport',
    race: '5',
    eras: {},
  },
  {
    id: 'insurgent-motorsport',
    name: 'Insurgent Motorsport',
    race: '71',
    eras: {},
  },
  {
    id: 'imperial-racing',
    name: 'Imperial Racing',
    race: '81',
    eras: {},
  },
  {
    id: 'sugar-rush-racing',
    name: 'Sugar Rush Racing',
    race: '48',
    eras: {},
  },
  {
    id: 'al-saqr-racing',
    name: 'Al Saqr Racing',
    race: '18',
    eras: {},
  },
  {
    id: 'minardi-motorsport',
    name: 'Minardi Motorsport',
    race: '66',
    eras: {},
  },
  {
    id: 'manor',
    name: 'Manor',
    race: '44',
    eras: {},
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
];

/** One team's livery on a car, team by team. */
export const liveriesOf = (car: SingleSeaterId): FactoryLivery[] => {
  const era = car === 'early-2010s-fin' ? 'early-2010s' : car;
  return SINGLE_TEAMS.flatMap(({ id, name, race, eras }) => (eras[era] ? [{ id: `${id}-${car}`, name, race, painting: `${id}-${era}`, colours: eras[era] }] : []));
};
