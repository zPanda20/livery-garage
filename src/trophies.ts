/** The trophies of the Triple Crown, for the trophy page and the games. The ids are those of Motorsport World's crown jewels. */
export type TrophyId = 'monaco' | 'le-mans' | 'indy-500';
export interface Trophy {
  id: TrophyId;
  name: string;
  short: string;
  /** Metres. Claude's estimate for Monaco and Le Mans, close to the real one for Indianapolis. */
  height: number;
}
export const TROPHIES: Trophy[] = [
  { id: 'monaco', name: 'Monaco Grand Prix', short: 'Monaco', height: 0.55 },
  { id: 'le-mans', name: '24 Hours of Le Mans', short: 'Le Mans', height: 1.2 },
  { id: 'indy-500', name: 'Indianapolis 500', short: 'Indy 500', height: 1.64 },
];
