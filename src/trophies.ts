/** The trophies of the Triple Crown and of other crown jewels, for the trophy page and the games. The ids are those of Motorsport World: its crown jewels, and the track for GT3's. */
export type TrophyId = 'monaco' | 'le-mans' | 'indy-500' | 'spa' | 'daytona';
export interface Trophy {
  id: TrophyId;
  name: string;
  short: string;
  /** Metres. Claude's estimate for Monaco, Le Mans and Spa, close to the real one for Indianapolis. */
  height: number;
}
export const TROPHIES: Trophy[] = [
  { id: 'monaco', name: 'Monaco Grand Prix', short: 'Monaco', height: 0.55 },
  { id: 'le-mans', name: '24 Hours of Le Mans', short: 'Le Mans', height: 1.2 },
  { id: 'indy-500', name: 'Indianapolis 500', short: 'Indy 500', height: 1.64 },
  { id: 'spa', name: '24 Hours of Spa', short: 'Spa', height: 1 },
  { id: 'daytona', name: 'Daytona 500', short: 'Daytona', height: 1.2 },
];
