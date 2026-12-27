/** The lists the games publish (garage.json): what is in them, and how they are fetched. Nothing here needs the 3D code. */
import type { CarSpec, LiveryBox, NumberStyle, PlateSpot } from 'race-manager-3d-engine/render';

/** One car model of a game. Everything the garage has to know to show it is here, so a new game needs no code. */
export interface GameCar {
  id: string;
  /** The manufacturer, if the game has them. */
  make?: string;
  name: string;
  /** The model's address, from the list's `files`. */
  file: string;
  livery: CarSpec['livery'];
  plates: PlateSpot[];
  lamps?: CarSpec['lamps'];
  /** The numbers have no plate: they are big and stylized, straight on the paint. */
  bigNumbers?: boolean;
  /** Attributes in the model that say where a corner takes its paint from, when that isn't where it is. */
  paintFrom?: { position?: string; normal?: string };
  /** The box its livery template covers (m), if it isn't the list's. */
  template?: LiveryBox;
  /** A picture on the bodywork that belongs to the car, not to the livery. */
  badge?: { image: string; spots: { center: [number, number, number]; normal: [number, number, number]; width: number; height: number }[] };
}
export interface GameList {
  format: 1;
  game: { id: string; name: string };
  /** Where the cars and paintings are. Pictures are next to garage.json. */
  files: string;
  /** The box the livery template covers (m). */
  template: LiveryBox;
  cars: GameCar[];
  /** A team with a car of its own drives only that one. */
  teams: { id: string; name: string; colours: string[]; car?: string }[];
  liveries: {
    id: string;
    /** Only the studio's liveries have a name, and no team. */
    name?: string;
    team?: string;
    /** Which of the team's cars wears it. Without one, it is the team's standard livery. */
    seat?: number;
    /** For single events. */
    oneOff?: boolean;
    image: string;
    picture: string;
    paint: string;
    paint2: string;
    number?: NumberStyle & { value?: string };
  }[];
}

/** Add a game here once it publishes a garage.json. */
const HOME: string = import.meta.env.VITE_GAMES ?? 'https://zpanda20.github.io/';
const GAMES = [
  { name: 'RallyX Manager', url: `${HOME}RallyX-manager/garage.json` },
  { name: 'Parc Fermé', url: `${HOME}parc-ferme/garage.json` },
];

/** The games' lists, and the names of the games that couldn't be reached. */
export async function loadLists(): Promise<{ lists: GameList[]; missing: string[] }> {
  const missing: string[] = [];
  const lists = await Promise.all(
    GAMES.map(async ({ name, url }) => {
      try {
        const answer = await fetch(url);
        if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
        const list = (await answer.json()) as GameList;
        if (list.format !== 1) throw new Error(`${url} has format ${list.format}, which this page doesn't know`);
        // Pictures are next to the list.
        for (const l of list.liveries) l.picture = new URL(l.picture, url).href;
        return [list];
      } catch (error) {
        console.warn(error);
        missing.push(name);
        return [];
      }
    }),
  );
  return { lists: lists.flat(), missing };
}
