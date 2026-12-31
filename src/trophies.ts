/** The trophies of the Triple Crown and of other crown jewels, for the trophy page and the games. The ids are those of Motorsport World: its crown jewels, and the track for GT3's. A championship's trophy has the name of its class, and `winner` is for every race without a trophy of its own. */
export type TrophyId = 'monaco' | 'le-mans' | 'indy-500' | 'spa' | 'daytona' | 'charlotte' | 'mount-panorama' | 'nurburgring' | 'interlagos' | 'gp1-drivers' | 'r500' | 'stock-car' | 'endurance-prototype' | 'endurance-gt' | 'class-1' | 'gt3' | 'rallyx' | 'voltx' | 'winner';
export interface Trophy {
  id: TrophyId;
  name: string;
  short: string;
  /** Metres. Claude's estimate, but for Indianapolis and Daytona, which are close to the real ones. */
  height: number;
}
export const TROPHIES: Trophy[] = [
  { id: 'monaco', name: 'Monaco Grand Prix', short: 'Monaco', height: 0.55 },
  { id: 'le-mans', name: '24 Hours of Le Mans', short: 'Le Mans', height: 1.2 },
  { id: 'indy-500', name: 'Indianapolis 500', short: 'Indy 500', height: 1.64 },
  { id: 'spa', name: '24 Hours of Spa', short: 'Spa', height: 1 },
  { id: 'daytona', name: 'Daytona 500', short: 'Daytona', height: 1.2 },
  { id: 'charlotte', name: 'Coca-Cola 600', short: 'Charlotte', height: 0.73 },
  { id: 'mount-panorama', name: 'Bathurst 12 Hour', short: 'Bathurst', height: 0.45 },
  { id: 'nurburgring', name: '24 Hours of Nürburgring', short: 'Nürburgring', height: 0.46 },
  { id: 'interlagos', name: 'Mil Milhas', short: 'Mil Milhas', height: 0.55 },
  { id: 'gp1-drivers', name: "GP1 Drivers' Championship", short: 'GP1', height: 0.82 },
  { id: 'r500', name: 'R500 Championship', short: 'R500', height: 1.18 },
  { id: 'stock-car', name: 'Stock Car Championship', short: 'Stock Car', height: 0.72 },
  { id: 'endurance-prototype', name: 'Endurance Championship, prototypes', short: 'Endurance sun', height: 0.625 },
  { id: 'endurance-gt', name: 'Endurance Championship, GT cars', short: 'Endurance moon', height: 0.625 },
  { id: 'class-1', name: 'Class 1 Championship', short: 'Class 1', height: 0.78 },
  { id: 'gt3', name: 'GT3 Championship', short: 'GT3', height: 0.343 },
  { id: 'rallyx', name: 'RallyX Championship', short: 'RallyX', height: 0.54 },
  { id: 'voltx', name: 'VoltX Championship', short: 'VoltX', height: 0.68 },
  { id: 'winner', name: "Winner's cup", short: 'Winner', height: 0.35 },
];
