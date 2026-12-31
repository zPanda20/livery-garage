import type { BigNumberStyle } from './bigNumbers';
import type { CarSpec, LiveryBox, LiveryLayout, NumberStyle, PanelId } from 'race-manager-3d-engine/render';
import type { GameCar, GameList } from './lists';

/** What a set of cars of one class (Class 1, LMP900, GT1) tells the page and the scripts about each car. */
export interface SeriesCar<Id extends string = string> {
  id: Id;
  name: string;
  spec: CarSpec & { layout: LiveryLayout };
  /** The box of its livery template, if it isn't the class's. `spec.layout` is made from it. */
  box?: LiveryBox;
  /** Where its maker's badge goes. A car without one has no picture of it either. */
  badge: NonNullable<GameCar['badge']>['spots'];
  spaces: Space[];
  /** The liveries of the teams that run the car, team by team and car 1 first, each a file in the class's folder in `liveries/`. A team is every livery with the same name. A car with none shows in plain paint. */
  liveries: FactoryLivery[];
  /** The middle of the driver's helmet, in an open car. */
  helmet?: [number, number, number];
  /** The roof and other parts in `Paint2` are dark on the real car: plain paint shows them in the second colour. */
  twoTone?: boolean;
  /** The race numbers are big and stylized, straight on the paint, where `spec.plates` says. See bigNumbers.ts. */
  bigNumbers?: boolean;
  /** Attributes in the model that say where a part takes its paint from, when that isn't where it is. */
  paintFrom?: GameCar['paintFrom'];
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
  /** The painting's file, if it isn't called after the livery: two versions of a car can share one. */
  painting?: string;
  /** The team's own race numbers, on cars with big ones. */
  number?: BigNumberStyle;
  /** The team's own colours for its number plates, where a car has plates. Without them they are white. */
  plate?: NumberStyle;
  /** The number it races with, if the team has given it one. Without it the page counts. */
  race?: string;
  /** The car's own two colours under the painting. They show where the painting is transparent, and a little on the front corners. */
  colours?: [string, string];
  /** Not the car's standard livery: a game brings it out now and then, or `often`. The standard one is that of the same `race` without this. */
  oneOff?: 'now and then' | 'often';
}

/** A car's liveries, team by team, in the order they are listed. */
export const teamsOf = ({ liveries }: Pick<SeriesCar, 'liveries'>): FactoryLivery[][] => [...new Set(liveries.map((l) => l.name))].map((name) => liveries.filter((l) => l.name === name));

/** A class in the same form as a game's list, so that the garage's own code can build its cars. `asset` gives the address of a file of the class. */
export const listOf = (id: string, name: string, template: LiveryBox, cars: SeriesCar[], asset: (name: string) => string): GameList => ({
  format: 1,
  game: { id, name },
  files: location.href,
  template,
  cars: cars.map(({ id, name, spec, box, badge, bigNumbers, paintFrom }) => ({ id, name, file: asset(`${id}.glb`), template: box, livery: spec.livery, plates: spec.plates, lamps: spec.lamps, bigNumbers, paintFrom, badge: badge.length ? { image: asset(`badges/${id}.png`), spots: badge } : undefined })),
  teams: [],
  liveries: [],
});
