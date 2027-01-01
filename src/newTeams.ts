/** Teams that have a name and a logo, but no car yet. The team hub shows them by themselves until their first car is in one of the lists. */
import { slug } from './library';
import type { Team } from './teams';

export interface NewTeam {
  id: string;
  name: string;
  /** All its logos in `assets/logos/`, without `-on-light.webp`. The first is the team's own, named after its id; the others are from another time or are only its lettering. */
  logos: string[];
}
const team = (name: string, ...others: string[]): NewTeam => ({ id: slug(name), name, logos: [slug(name), ...others] });

export const NEW_TEAMS: NewTeam[] = [
  team('Arrows', 'arrows-f1-team'),
  team('Endless', 'endless-word'),
  team('Force India', 'force-india-word'),
  team('Genesis Magma Racing'),
  team('Hoonigan'),
  team('Signatech', 'signature'),
  team('Techeetah', 'techeetah-word'),
];

/** Those that still have no car. */
export const waiting = (teams: Team[]): NewTeam[] => NEW_TEAMS.filter((n) => !teams.some((t) => t.id === n.id));
