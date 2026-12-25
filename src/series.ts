import type { CarSpec, LiveryLayout, PanelId } from 'race-manager-3d-engine/render';
import type { GameCar } from './games';

/** What a set of cars of one class (Class 1, LMP900) tells the page and the scripts about each car. */
export interface SeriesCar<Id extends string = string> {
  id: Id;
  name: string;
  spec: CarSpec & { layout: LiveryLayout };
  badge: NonNullable<GameCar['badge']>['spots'];
  spaces: Space[];
  /** The factory team's liveries: car 1, car 2 and car 3, each a file in the class's folder in `liveries/`. A car with none shows in plain paint. */
  liveries: FactoryLivery[];
}

/** Smooth paint that liveries leave clear, so that a game can put a partner's logo there. */
export interface Space {
  kind: 'tyre' | 'oil';
  panel: PanelId;
  /** The middle, in metres: along the car (z) and up on the sides, across (x) and up at the front and rear. */
  at: [number, number];
  width: number;
  height: number;
}

export interface FactoryLivery {
  id: string;
  name: string;
}
