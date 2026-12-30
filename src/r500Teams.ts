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
}

/**
 * Teams that run through the R500 eras, as in singleSeaterTeams.ts. One livery for each era, on its road car and its oval car. Dragon
 * Racing's two cars swap their colours, so each has an entry of its own here, with the same name: the pages make one team of them.
 */
export const R500_TEAMS: R500Team[] = [
  { id: 'panther-racing', name: 'Panther Racing', race: '98', eras: {} },
  { id: 'dragon-racing-red', name: 'Dragon Racing', race: '7', eras: {} },
  { id: 'dragon-racing-white', name: 'Dragon Racing', race: '6', eras: {} },
  { id: 'chaparral', name: 'Chaparral', race: '66', eras: {} },
];

/** One team's livery on a car, team by team. */
export const r500LiveriesOf = (era: R500Era, kit: 'road' | 'oval'): FactoryLivery[] =>
  R500_TEAMS.flatMap(({ id, name, race, eras }) => (eras[era] ? [{ id: `${id}-${era}-${kit}`, name, race, painting: `${id}-${era}`, colours: eras[era] }] : []));
