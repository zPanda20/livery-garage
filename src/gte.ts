import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The GTE cars: the GT racers of Le Mans from about 2009 to 2022, after the GT1 cars. They share wheels, floor, wing blade and size,
 * and so one livery box, and each has its own body, livery template and badge. A make can be here twice, with an early and a late car.
 */
export const GTE_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const GTE_LAYOUT = liveryLayout(GTE_BOX);

export type GteId = 'ferrari-458' | 'ferrari-488' | 'corvette-c6r' | 'corvette-c7r' | 'porsche-997' | 'porsche-911-rsr' | 'ford-gt-early' | 'ford-gt-late' | 'aston-martin-v8' | 'aston-martin-amr' | 'bmw-m3' | 'bmw-m8';
export type GteCar = SeriesCar<GteId>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: just outside the bodywork, up, and along the car. */
  side: Vec3;
  /** How far the side plate turns to the back, for one that stands where the flank widens towards the front wheel. */
  turn?: number;
  /** The plate that is seen from above, on the roof, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: GteCar['badge'];
  liveries?: GteCar['liveries'];
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/gte/`, with the race number of each car. No two cars of the class share a number. `colours`: the two under each painting, where the car's own would show on the front corners. */
export const team = (id: string, name: string, races: string[], colours: [string, string][] = []): GteCar['liveries'] => races.map((race, i) => ({ id: `${id}-${i + 1}`, name, race, colours: colours[i] }));
const car = (id: GteId, name: string, { side: [x, y, z], turn = 0, top, badge, liveries = [] }: Own): GteCar => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * x, y, z], normal: [s, 0, -turn], up: [0, 1, 0], width: 0.34 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.36 },
    ],
    lamps: { Headlight: { color: '#eef4ff', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // The mirrors, the wing, the 488's blade along the sill, the C7.R's panel behind the gill, the early Aston's bumper panel, the frames of the late one's mouth and outlets, the Ford's narrow tail and the BMW's roof have the second colour, as on the real cars. Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, twoTone: true, spec: { ...spec, layout: GTE_LAYOUT }, spaces: [] };
};

export const GTE: GteCar[] = [
  car('ferrari-458', 'Ferrari 458 GTE', {
    side: [0.912, 0.45, 0.37],
    top: { at: [0, 1.163, -0.16], slope: 0 },
    badge: [
      { center: [0, 0.53, 2.1], normal: [0, 0.925, 0.38], width: 0.1, height: 0.134 },
      { center: [0, 0.72, -2.137], normal: [0, 0, -1], width: 0.09, height: 0.121 },
    ],
    liveries: team('scuderia-ferrari-458', 'Scuderia Ferrari Works Racing', ['51', '52', '71']),
  }),
  car('ferrari-488', 'Ferrari 488 GTE', {
    side: [0.914, 0.45, 0.37],
    top: { at: [0, 1.136, -0.16], slope: 0 },
    badge: [
      { center: [0, 0.489, 2.1], normal: [0, 0.922, 0.387], width: 0.1, height: 0.134 },
      { center: [0, 0.812, -2.161], normal: [0, -0.39, -0.92], width: 0.075, height: 0.1 },
    ],
    liveries: team('scuderia-ferrari-488', 'Scuderia Ferrari Works Racing', ['61', '82', '83']),
  }),
  car('corvette-c6r', 'Corvette C6.R', {
    side: [0.908, 0.42, 0.2],
    top: { at: [0, 1.177, -0.34], slope: 0 },
    badge: [
      { center: [0, 0.562, 2.1], normal: [0, 0.938, 0.347], width: 0.23, height: 0.085 },
      { center: [0, 0.77, -2.184], normal: [0, -0.2, -0.98], width: 0.2, height: 0.074 },
    ],
    liveries: team('hornet-sports-c6r', 'Hornet Sports', ['72', '73', '74']),
  }),
  car('corvette-c7r', 'Corvette C7.R', {
    side: [0.902, 0.42, 0.05],
    top: { at: [0, 1.16, -0.34], slope: 0 },
    badge: [
      { center: [0, 0.493, 2.1], normal: [0, 0.915, 0.403], width: 0.23, height: 0.085 },
      { center: [0, 0.7, -2.163], normal: [0, 0.11, -0.99], width: 0.2, height: 0.074 },
    ],
    liveries: team('hornet-sports-c7r', 'Hornet Sports', ['62', '63', '64']),
  }),
  car('porsche-997', 'Porsche 911 GT3 RSR (997)', {
    side: [0.896, 0.42, 0.36],
    top: { at: [0, 1.205, -0.16], slope: 0 },
    badge: [
      { center: [0, 0.622, 2.05], normal: [0, 0.92, 0.39], width: 0.085, height: 0.111 },
      { center: [0, 0.655, -2.175], normal: [0, 0.4, -0.92], width: 0.055, height: 0.072 },
    ],
    liveries: team('porsche-motorsport-997', 'Porsche Motorsport', ['75', '76', '77']),
  }),
  car('porsche-911-rsr', 'Porsche 911 RSR', {
    side: [0.895, 0.42, 0.36],
    top: { at: [0, 1.187, -0.2], slope: 0 },
    badge: [
      { center: [0, 0.532, 2.142], normal: [0, 0.9, 0.44], width: 0.08, height: 0.105 },
      { center: [0, 0.665, -2.176], normal: [0, 0.35, -0.94], width: 0.055, height: 0.072 },
    ],
    liveries: team('porsche-motorsport-911-rsr', 'Porsche Motorsport', ['91', '92', '93']),
  }),
  car('ford-gt-early', 'Ford GT (2011)', {
    side: [0.934, 0.45, 0.72],
    turn: 0.13,
    top: { at: [0, 1.097, -0.2], slope: 0 },
    badge: [
      { center: [0, 0.528, 2.11], normal: [0, 0.976, 0.217], width: 0.18, height: 0.068 },
      { center: [0, 0.6, -2.147], normal: [0, -0.2, -0.98], width: 0.2, height: 0.075 },
    ],
    liveries: team('ford-performance-gt-early', 'Ford Performance Racing', ['40', '41', '42']),
  }),
  car('ford-gt-late', 'Ford GT (2016)', {
    side: [0.93, 0.45, 0.735],
    turn: 0.13,
    top: { at: [0, 1.024, -0.16], slope: 0 },
    badge: [
      { center: [0, 0.496, 2.055], normal: [0, 0.923, 0.385], width: 0.24, height: 0.0905 },
      { center: [0, 0.426, -2.1], normal: [0, 0, -1], width: 0.13, height: 0.049 },
    ],
    liveries: team('ford-performance-gt-late', 'Ford Performance Racing', ['66', '67', '68']),
  }),
  car('aston-martin-v8', 'Aston Martin V8 Vantage GTE', {
    side: [0.902, 0.43, 0.1],
    top: { at: [0, 1.196, -0.3], slope: 0 },
    badge: [
      { center: [0, 0.555, 2.098], normal: [0, 0.873, 0.487], width: 0.22, height: 0.051 },
      { center: [0, 0.727, -2.173], normal: [0, -0.302, -0.953], width: 0.2, height: 0.0465 },
    ],
    liveries: team('aston-martin-amr-v8', 'Aston Martin AMR', ['95', '97', '98'], [['#cfe61c', '#0c5a4e'], ['#0c5a4e', '#cfe61c'], ['#121716', '#cfe61c']]),
  }),
  car('aston-martin-amr', 'Aston Martin Vantage AMR', {
    side: [0.906, 0.53, -0.05],
    top: { at: [0, 1.191, -0.38], slope: 0 },
    badge: [
      { center: [0, 0.507, 2.196], normal: [0, 0.664, 0.747], width: 0.24, height: 0.056 },
      { center: [0, 0.735, -2.133], normal: [0, -0.09, -1], width: 0.22, height: 0.051 },
    ],
    liveries: team('aston-martin-amr-late', 'Aston Martin AMR', ['90', '96', '99'], [['#d6ee1a', '#f0482a'], ['#0c5a4e', '#f0482a'], ['#1d2423', '#f0482a']]),
  }),
  car('bmw-m3', 'BMW M3 GT2', {
    side: [0.905, 0.42, 0.34],
    top: { at: [0, 1.206, -0.36], slope: 0 },
    badge: [
      { center: [0, 0.674, 2.01], normal: [0, 0.96, 0.29], width: 0.085, height: 0.085 },
      { center: [0, 0.775, -2.201], normal: [0, 0.1, -0.99], width: 0.078, height: 0.078 },
    ],
    liveries: team('bmw-works-racing-m3', 'BMW Works Racing', ['78', '79', '80']),
  }),
  car('bmw-m8', 'BMW M8 GTE', {
    side: [0.9, 0.47, 0.385],
    top: { at: [0, 1.182, -0.12], slope: 0.08 },
    badge: [
      { center: [0, 0.582, 1.992], normal: [0, 0.905, 0.425], width: 0.085, height: 0.085 },
      { center: [0, 0.713, -2.215], normal: [0, 0, -1], width: 0.1, height: 0.1 },
    ],
    liveries: team('bmw-works-racing-m8', 'BMW Works Racing', ['24', '25', '26']),
  }),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const GTE_COLOURS: Record<GteId, [string, string]> = {
  'ferrari-458': ['#c8161d', '#1d1f23'],
  'ferrari-488': ['#c8161d', '#1d1f23'],
  'corvette-c6r': ['#f0c419', '#1d1f23'],
  'corvette-c7r': ['#f0c419', '#5a5e64'],
  'porsche-997': ['#eceef0', '#1d1f23'],
  'porsche-911-rsr': ['#eceef0', '#1d1f23'],
  'ford-gt-early': ['#c4c9ce', '#1d1f23'],
  'ford-gt-late': ['#1f4fb0', '#eceef0'],
  'aston-martin-v8': ['#1f4a40', '#b9d532'],
  'aston-martin-amr': ['#c3dc2a', '#e8472a'],
  'bmw-m3': ['#eceef0', '#1d1f23'],
  'bmw-m8': ['#eceef0', '#1d1f23'],
};
