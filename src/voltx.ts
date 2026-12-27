import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The cars of VoltX, Luke's electric street racing game: three chassis that share their size, wheels and livery box.
 * They are made there. The models in assets/voltx/ are copies of its assets/cars/<id>.glb and <id>-far.glb, and the
 * numbers here are those of its assets/cars/cars.ts. A livery painted here fits the game as it is.
 */
export const VOLTX_BOX: LiveryBox = { length: 5, width: 1.9, height: 1.2 };
export const VOLTX_LAYOUT = liveryLayout(VOLTX_BOX);
export const VOLTX_SIZE = { length: 4.8, width: 1.75, height: 1.1, wheelbase: 3.1 };
export const VOLTX_WHEELS = { front: 0.71, rear: 0.69, radius: 0.33 };

export type VoltxId = 'arrow' | 'bruiser' | 'delta';
export type VoltxCar = SeriesCar<VoltxId>;

/**
 * One team's liveries, one for each of its cars: `<id>-1.webp` and on, in `liveries/voltx/`, with the race number of each car. No two
 * cars of the class share a number. `colours`: the two under each painting, where the car's own would show on the front corners.
 */
export const team = (id: string, name: string, races: string[], colours: [string, string][] = []): VoltxCar['liveries'] => races.map((race, i) => ({ id: `${id}-${i + 1}`, name, race, colours: colours[i] }));

const car = (id: VoltxId, name: string, helmet: [number, number, number], nose: Omit<PlateSpot, 'name' | 'up'>, { center: [x, y, z], normal, width }: Omit<PlateSpot, 'name' | 'up'>, liveries: VoltxCar['liveries'] = []): VoltxCar => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      { name: 'nose', ...nose, up: [0, 0, -1] },
      { name: 'left', center: [x, y, z], normal, up: [0, 1, 0], width },
      { name: 'right', center: [-x, y, z], normal: [-normal[0], normal[1], normal[2]], up: [0, 1, 0], width },
    ],
    lamps: { Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // No badge: the game has no place for one yet.
  return { id, name, liveries, badge: [], helmet, twoTone: true, spec: { ...spec, layout: VOLTX_LAYOUT }, spaces: [] };
};

export const VOLTX: VoltxCar[] = [
  car(
    'arrow', 'Arrow', [0, 0.81, 0.05], { center: [0, 0.47, 1.225], normal: [0, 1, 0.2356], width: 0.25 }, { center: [0.66, 0.395, -0.12], normal: [1, 0, 0], width: 0.28 },
    [...team('renault-racing-voltx', 'Renault Racing', ['8', '9'], [['#ffd60a', '#141518'], ['#141518', '#ffd60a']])],
  ),
  car(
    'bruiser', 'Bruiser', [0, 0.81, 0.05], { center: [0, 0.4905, 1.225], normal: [0, 1, 0.2404], width: 0.25 }, { center: [0.77, 0.422, -0.15], normal: [1, 0, -0.06], width: 0.25 },
    [
      ...team('jaguar-racing-voltx', 'Jaguar Racing', ['20', '51'], [['#111416', '#38dcd7'], ['#38dcd7', '#111416']]),
      ...team('nio-racing-voltx', 'NIO Racing', ['88', '68'], [['#5a5e63', '#62c8f0'], ['#62c8f0', '#5a5e63']]),
      ...team('faraday-future-dragon-racing-voltx', 'Faraday Future Dragon Racing', ['6', '7'], [['#f6f6f4', '#131416'], ['#131416', '#f6f6f4']]),
    ],
  ),
  car(
    'delta', 'Delta', [0, 0.81, 0.05], { center: [0, 0.496, 1.225], normal: [0, 1, 0.232], width: 0.25 }, { center: [0.823, 0.36, -0.905], normal: [1, 0, 0.15], width: 0.24 },
    [
      ...team('audi-sport-voltx', 'Audi Sport', ['33', '66'], [['#f6f6f4', '#e2231a'], ['#f6f6f4', '#ffc800']]),
      ...team('bmw-works-racing-voltx', 'BMW Works Racing', ['27', '28'], [['#f7f7f6', '#f5301f'], ['#f7f7f6', '#1f86e0']]),
    ],
  ),
];

/** Two colours for each car to start with: those of the first team on that chassis in the game. */
export const VOLTX_COLOURS: Record<VoltxId, [string, string]> = { arrow: ['#f2d21f', '#1f2328'], bruiser: ['#0f7b6c', '#1f2328'], delta: ['#8d9299', '#d8232a'] };
