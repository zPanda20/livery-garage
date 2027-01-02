/** The small pictures on the page with every car: which there are and what their files are called. `npm run pictures` draws them. */
import { CLASS1, CLASS1_COLOURS } from './class1';
import { GT1, GT1_COLOURS } from './gt1';
import { GT3_CARS, GT3_COLOURS } from './gt3';
import { GTE, GTE_COLOURS } from './gte';
import type { NumberStyle } from 'race-manager-3d-engine/render';
import type { BigNumberStyle } from './bigNumbers';
import type { Entry } from './library';
import { HYPERCARS, HYPERCAR_COLOURS } from './hypercar';
import { LMP1, LMP1_COLOURS } from './lmp1';
import { LMP900, LMP900_COLOURS } from './lmp900';
import { GP2, GP2_COLOURS } from './gp2';
import { R500, R500_COLOURS } from './r500';
import { type SeriesCar, teamsOf } from './series';
import { SINGLE, SINGLE_COLOURS } from './singleSeater';
import { STOCK, STOCK_COLOURS } from './stockCar';
import { VOLTX, VOLTX_COLOURS } from './voltx';

/** The three sides a car is drawn from. */
export const VIEWS = { front: 'Front', rear: 'Rear', side: 'Side' } as const;
export type View = keyof typeof VIEWS;
export type ClassId = 'class-1' | 'lmp900' | 'lmp1' | 'hypercar' | 'gt1' | 'gte' | 'single-seater' | 'gp2' | 'r500' | 'stock-car' | 'voltx' | 'gt3';

export interface Pictured {
  /** The class's folder and the livery, or the car if it is in plain paint. Its files are `assets/pictures/<key>-<view>.webp`. */
  key: string;
  name: string;
  /** Its place in the team, which is also the number on its doors, unless it races with another one. */
  number?: number;
  race?: string;
  /** The team's own style for it, on cars with big numbers. */
  numberStyle?: BigNumberStyle;
  /** The team's own colours for its number plates. */
  plate?: NumberStyle;
  /** The page that shows it in 3D. */
  link: string;
  car: string;
  paint: string;
  paint2: string;
  /** Its file in `liveries/`. */
  painting?: string;
}
export interface PicturedTeam {
  id: string;
  name: string;
  cars: Pictured[];
}
export interface PicturedMake {
  id: string;
  name: string;
  /** The badge's file in `assets/`. */
  badge?: string;
  /** None: the car is in plain paint. */
  teams: PicturedTeam[];
  plain?: Pictured;
}
export interface PicturedClass {
  id: ClassId;
  name: string;
  makes: PicturedMake[];
}

function series(id: ClassId, name: string, cars: SeriesCar[], colours: Record<string, [string, string]>): PicturedClass {
  const page = `./${id}.html`;
  const makes = cars.map((car): PicturedMake => {
    const [paint, paint2] = colours[car.id];
    const teams = teamsOf(car).map((liveries, t): PicturedTeam => ({
      id: `${id}-${liveries[0].id.replace(/-1$/, '')}`,
      name: liveries[0].name,
      cars: liveries.map((l, i) => ({ key: `${id}/${l.id}`, name: `${l.name}${liveries.length > 1 ? `, car ${i + 1}` : ''}${l.oneOff ? ' (one-off)' : ''}`, number: i + 1, link: `${page}#${car.id}${t ? `/team-${t + 1}` : ''}/${i + 1}`, car: car.id, paint: l.colours?.[0] ?? paint, paint2: l.colours?.[1] ?? paint2, numberStyle: l.number, plate: l.plate, race: l.race, painting: `${id}/${l.painting ?? l.id}.webp` })),
    }));
    const plain = teams.length ? undefined : { key: `${id}/${car.id}`, name: `${car.name} in plain paint`, link: `${page}#${car.id}`, car: car.id, paint, paint2: car.twoTone ? paint2 : paint };
    return { id: `${id}-${car.id}`, name: car.name, badge: car.badge.length ? `${id}/badges/${car.id}.png` : undefined, teams, plain };
  });
  return { id, name, makes };
}

/** The studio's own GT3 has no makes: its liveries stand by team, which is their first tag. The odd ones out come last. */
function studio(liveries: Entry[]): PicturedMake[] {
  const known = ['flying lizard motorsports', 'huber motorsport', 'proton competition', 'iron force racing', 'chaparral', 'marc vds racing team', 'extreme speed motorsports', 'iron dames', 'iron lynx', 'dragon racing'];
  const teamOf = (l: Entry) => known.find((t) => l.tags.includes(t)) ?? 'other liveries';
  const makes = [...Map.groupBy(liveries, teamOf)].map(([team, own]): PicturedMake => {
    const name = team === 'other liveries' ? 'Other liveries' : team.replace(/^\w|(?<= )\w/g, (c) => c.toUpperCase()).replace('Vds', 'VDS');
    const id = `gt3-${team.replaceAll(' ', '-')}`;
    return { id, name, teams: [{ id: `${id}-cars`, name, cars: own.map((l) => ({ key: `gt3/${l.id}`, name: l.name, link: `./garage.html#show=studio/${l.id}`, car: 'gt3', paint: l.paint, paint2: l.paint2, painting: `${l.id}.webp` })) }] };
  });
  return makes.sort((a, b) => b.teams[0].cars.length - a.teams[0].cars.length);
}

/** The cars after real makes first, then the studio's own car by team. */
function gt3(liveries: Entry[]): PicturedClass {
  const own = series('gt3', 'GT3', GT3_CARS, GT3_COLOURS);
  return { ...own, makes: [...own.makes, ...studio(liveries)] };
}

export const pictured = (liveries: Entry[]): PicturedClass[] => [series('class-1', 'Class 1', CLASS1, CLASS1_COLOURS), series('lmp900', 'LMP900', LMP900, LMP900_COLOURS), series('lmp1', 'LMP1', LMP1, LMP1_COLOURS), series('hypercar', 'Hypercar', HYPERCARS, HYPERCAR_COLOURS), series('gt1', 'GT1', GT1, GT1_COLOURS), series('gte', 'GTE', GTE, GTE_COLOURS), series('single-seater', 'Single Seater', SINGLE, SINGLE_COLOURS), series('gp2', 'GP2', GP2, GP2_COLOURS), series('r500', 'R500', R500, R500_COLOURS), series('stock-car', 'Stock Car', STOCK, STOCK_COLOURS), series('voltx', 'VoltX', VOLTX, VOLTX_COLOURS), gt3(liveries)];
/** On the studio's own GT3, which shares its class with the GT3 cars after real makes: it wears liveries with names, not a maker's team. */
export const onStudioCar = ({ car }: Pick<Pictured, 'car'>): boolean => car === 'gt3';
export const carsOf = ({ plain, teams }: PicturedMake): Pictured[] => (plain ? [plain] : teams.flatMap((t) => t.cars));
