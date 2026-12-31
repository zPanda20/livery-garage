/** The teams, each with its cars from every class here and every game. A new car or team in those lists is in the hub by itself. */
import type { BigNumberStyle } from './bigNumbers';
import { slug } from './library';
import type { GameList } from './lists';
import type { PicturedClass } from './pictures';

export interface TeamCar {
  /** What it is called on its team's page. */
  name: string;
  /** The model: its id in the list of its series. */
  model: string;
  /** Its pictures in `assets/pictures/`, for a car from here. */
  key?: string;
  /** The address of its picture, for a car from a game. */
  picture?: string;
  /** The painting: a file in `liveries/`, or for a car from a game an address. */
  painting: string;
  paint: string;
  paint2: string;
  number: { value: string } & GameList['liveries'][number]['number'];
  numberStyle?: BigNumberStyle;
  /** The page that has more about it. */
  link: string;
}
export interface TeamSeries {
  /** The class, or the game. */
  id: string;
  name: string;
  cars: TeamCar[];
}
export interface Team {
  id: string;
  name: string;
  series: TeamSeries[];
  /** Where a game has the team's logo, without `-on-light.svg` or `-on-dark.svg`. */
  gameLogo?: string;
}

/** Teams that have another name in a game than here, by their id there, or in one of the classes here. */
const ALSO: Record<string, string> = { 'mercedes-motorsport': 'Mercedes Factory Motorsports', 'ctic-team': 'CTIC Racing', mugen: 'Mugen Power', 'cobra-jet': 'Mustang Cobra Jet', 'phantom-circuit-racing': 'Phantom Talon', ralliart: 'Mitsubishi Motorsports', 'sauber-racing': 'Alfa Corse', 'veyra-motorsport': 'Veyra Korvex', 'faraday-future-dragon-racing': 'Dragon Racing' };
const nameOf = (name: string) => ALSO[slug(name)] ?? name;
export const teamIdOf = (name: string) => slug(nameOf(name));

/** Those in the most series first, then by name. */
export function teamsFrom(classes: PicturedClass[], games: GameList[]): Team[] {
  const teams = new Map<string, Team>();
  const put = (id: string, name: string, series: string, seriesName: string, car: TeamCar) => {
    const team = teams.get(id) ?? { id, name, series: [] };
    teams.set(id, team);
    let own = team.series.find((s) => s.id === series);
    if (!own) team.series.push((own = { id: series, name: seriesName, cars: [] }));
    own.cars.push(car);
  };

  for (const { id: series, name, makes } of classes)
    for (const make of makes) {
      // The GT3's odd ones out are nobody's.
      if (make.id === 'gt3-other-liveries') continue;
      for (const team of make.teams)
        team.cars.forEach((car, i) => {
          const called = car.number ? `${make.name}${team.cars.length > 1 ? `, car ${car.number}` : ''}` : car.name.startsWith(`${team.name} `) ? car.name.slice(team.name.length + 1) : car.name;
          put(teamIdOf(team.name), nameOf(team.name), series, name, { name: called[0].toUpperCase() + called.slice(1), model: car.car, key: car.key, painting: car.painting!, paint: car.paint, paint2: car.paint2, number: { value: car.race ?? String(car.number ?? i + 1), plate: 'white', ...car.plate }, numberStyle: car.numberStyle, link: car.link });
        });
    }

  const here = new Set(teams.keys());
  for (const { game, files, cars, teams: own, liveries } of games)
    for (const team of own) {
      const name = ALSO[team.id] ?? team.name;
      // As in the garage, the same id is the same team, also when its name differs from game to game.
      const id = teams.has(teamIdOf(name)) ? teamIdOf(name) : team.id;
      const known = teams.get(id);
      if (known && !here.has(id) && known.name !== name) known.name += ` / ${name}`;
      const car = cars.find((c) => c.id === team.car) ?? cars[0];
      if (!car) continue;
      const model = [car.make, car.name].filter(Boolean).join(' ');
      let any = false;
      for (const l of liveries.filter((l) => l.team === team.id).sort((a, b) => Number(!!a.oneOff) - Number(!!b.oneOff) || (a.seat ?? 1) - (b.seat ?? 1))) {
        const special = l.id.replace(`${team.id}-`, '').replaceAll('-', ' ');
        const called = l.oneOff ? `${model}, one-off: ${special}` : `${model}, car ${l.seat ?? 1}`;
        put(id, name, game.id, game.name, { name: called, model: car.id, picture: l.picture, painting: new URL(l.image, files).href, paint: l.paint, paint2: l.paint2, number: { value: '', ...l.number }, link: `./garage.html#show=${game.id}/${l.id}` });
        any = true;
      }
      // Both games keep their logos in this folder.
      if (any) teams.get(id)!.gameLogo ??= new URL(`liveries/logos/${team.id}`, files).href;
    }
  return [...teams.values()].sort((a, b) => b.series.length - a.series.length || a.name.localeCompare(b.name));
}

export const carsIn = (team: Team): number => team.series.reduce((sum, s) => sum + s.cars.length, 0);
