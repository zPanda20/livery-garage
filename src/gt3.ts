import { type CarSpec, liveryLayout, type LiveryBox, type NumberStyle, type PlateSpot } from 'race-manager-3d-engine/render';
import type { FactoryLivery, SeriesCar } from './series';

/**
 * The GT3 cars after real makes, from the early 2010s to today. They share wheels, floor, wing blade and
 * size, and so one livery box, and each has its own body, livery template and badge. The studio's own invented GT3 is another car,
 * with RallyX's box (car.ts): its liveries don't fit these, nor theirs it.
 */
export const GT3_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.25 };
export const GT3_LAYOUT = liveryLayout(GT3_BOX);

export type Gt3Id = 'aston-martin-vantage' | 'porsche-997-gt3' | 'porsche-991-gt3' | 'ferrari-458-gt3' | 'mclaren-12c-gt3' | 'lamborghini-gallardo-gt3' | 'audi-r8-gt3' | 'mercedes-sls' | 'bmw-z4' | 'aston-martin-v12-gt3' | 'bentley-continental' | 'jaguar-xkr' | 'nissan-gtr-gt3' | 'cadillac-ats-v-gt3' | 'nissan-gtr-nismo-gt3' | 'lamborghini-huracan-gt3' | 'audi-r8-2015-gt3' | 'mercedes-amg-gt3' | 'bmw-m6' | 'bmw-m4-gt3' | 'emil-frey-jaguar' | 'honda-nsx' | 'acura-nsx';
export type Gt3Car = SeriesCar<Gt3Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: just outside the bodywork, up, and along the car. */
  side: Vec3;
  /** How far the side plate turns to the back, for one that stands where the flank widens towards the front wheel. */
  turn?: number;
  /** The plate that is seen from above, on the roof, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: Gt3Car['badge'];
  liveries?: Gt3Car['liveries'];
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/gt3/`, with the race number of each car. No two cars of the class share a number. `colours`: the two under each painting, where the car's own would show on the front corners. `plate`: the team's own colours for its number plates. `oneOff`: specials that come out sometimes, with the numbers of the cars that wear them. */
export const team = (id: string, name: string, races: string[], colours: [string, string][] = [], plate?: NumberStyle, oneOff?: FactoryLivery['oneOff']): Gt3Car['liveries'] => races.map((race, i) => ({ id: `${id}-${i + 1}`, name, race, colours: colours[i], plate, oneOff }));
const car = (id: Gt3Id, name: string, { side: [x, y, z], turn = 0, top, badge, liveries = [] }: Own): Gt3Car => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * x, y, z], normal: [s, 0, -turn], up: [0, 1, 0], width: 0.34 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.36 },
    ],
    lamps: { Headlight: { color: '#eef4ff', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // The mirrors and the Aston's grille frame and thin edges have the second colour, as on the real cars. Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, twoTone: true, spec: { ...spec, layout: GT3_LAYOUT }, spaces: [] };
};

/** The NSX is one body with two badges. `front` and `rear`: how wide and high each badge is. */
const nsx = (id: Gt3Id, name: string, front: [number, number], rear: [number, number], liveries?: Gt3Car['liveries']) =>
  car(id, name, {
    side: [0.915, 0.36, 0.35],
    top: { at: [0, 1.172, -0.22], slope: 0 },
    badge: [
      { center: [0, 0.507, 2.158], normal: [0, 0.94, 0.33], width: front[0], height: front[1] },
      { center: [0, 0.715, -2.222], normal: [0, 0.27, -0.96], width: rear[0], height: rear[1] },
    ],
    liveries,
  });

export const GT3_CARS: Gt3Car[] = [
  car('aston-martin-vantage', 'Aston Martin Vantage GT3', {
    side: [0.9, 0.46, 0.2],
    top: { at: [0, 1.2, -0.4], slope: 0 },
    badge: [
      { center: [0, 0.6, 2.1], normal: [0, 0.95, 0.3], width: 0.2, height: 0.0465 },
      { center: [0, 0.75, -2.215], normal: [0, 0, -1], width: 0.2, height: 0.0465 },
    ],
    liveries: team('aston-martin-amr-gt3', 'Aston Martin AMR', ['007', '27', '77'], [['#d8f01c', '#ff4a26'], ['#0a6154', '#ff4a26'], ['#161b1b', '#ff4a26']]),
  }),
  car('porsche-997-gt3', 'Porsche 911 GT3 R (997)', {
    side: [0.9, 0.42, 0.3],
    top: { at: [0, 1.21, -0.25], slope: 0 },
    badge: [
      { center: [0, 0.605, 2.04], normal: [0, 0.946, 0.324], width: 0.08, height: 0.105 },
      { center: [0, 0.655, -2.271], normal: [0, 0.24, -0.97], width: 0.055, height: 0.072 },
    ],
  }),
  car('porsche-991-gt3', 'Porsche 911 GT3 R (991)', {
    side: [0.9, 0.42, 0.25],
    top: { at: [0, 1.217, -0.3], slope: 0 },
    badge: [
      { center: [0, 0.592, 2.12], normal: [0, 0.866, 0.5], width: 0.08, height: 0.105 },
      { center: [0, 0.565, -2.288], normal: [0, 0.03, -1], width: 0.06, height: 0.079 },
    ],
  }),
  car('ferrari-458-gt3', 'Ferrari 458 GT3', {
    side: [0.905, 0.45, 0.2],
    top: { at: [0, 1.163, -0.1], slope: 0 },
    badge: [
      { center: [0, 0.562, 2.0], normal: [0, 0.967, 0.253], width: 0.1, height: 0.134 },
      { center: [0, 0.69, -2.168], normal: [0, 0.1, -0.995], width: 0.09, height: 0.121 },
    ],
  }),
  car('mclaren-12c-gt3', 'McLaren MP4-12C GT3', {
    side: [0.895, 0.44, 0.35],
    top: { at: [0, 1.14, -0.15], slope: 0 },
    badge: [
      { center: [0, 0.563, 1.93], normal: [0, 0.975, 0.22], width: 0.15, height: 0.085 },
      { center: [0, 0.69, -2.1], normal: [0, 0.2, -0.98], width: 0.15, height: 0.085 },
    ],
  }),
  car('lamborghini-gallardo-gt3', 'Lamborghini Gallardo GT3', {
    side: [0.92, 0.43, 0.3],
    top: { at: [0, 1.125, -0.25], slope: 0 },
    badge: [
      { center: [0, 0.48, 2.08], normal: [0, 0.92, 0.39], width: 0.075, height: 0.086 },
      { center: [0, 0.765, -2.203], normal: [0, 0.12, -0.99], width: 0.06, height: 0.069 },
    ],
  }),
  car('audi-r8-gt3', 'Audi R8 LMS', {
    side: [0.908, 0.43, 0.3],
    top: { at: [0, 1.202, -0.2], slope: 0 },
    badge: [
      { center: [0, 0.54, 2.22], normal: [0, 0.79, 0.62], width: 0.19, height: 0.0787 },
      { center: [0, 0.77, -2.236], normal: [0, 0.12, -0.99], width: 0.2, height: 0.0828 },
    ],
  }),
  car('mercedes-sls', 'Mercedes SLS AMG GT3', {
    side: [0.915, 0.5, -0.3],
    top: { at: [0, 1.21, -0.55], slope: 0 },
    badge: [
      { center: [0, 0.408, 2.29], normal: [0, 0.03, 1], width: 0.2, height: 0.2 },
      { center: [0, 0.66, -2.287], normal: [0, 0.2, -1], width: 0.085, height: 0.085 },
    ],
    // After the team's Macau touring cars, calmer than its later ones: 72 split down the middle, 26 with a neon middle.
    liveries: team('red-lantern-racing-sls', 'Red Lantern Racing', ['72', '26'], [['#d01c26', '#0b4a3c'], ['#e2f01a', '#101619']], { plate: '#101619', color: '#ffc83a' }),
  }),
  car('bmw-z4', 'BMW Z4 GT3', {
    side: [0.895, 0.46, 0.0],
    top: { at: [0, 1.23, -0.5], slope: 0 },
    badge: [
      { center: [0, 0.583, 2.202], normal: [0, 0.862, 0.507], width: 0.075, height: 0.075 },
      { center: [0, 0.755, -2.278], normal: [0, -0.3, -0.95], width: 0.075, height: 0.075 },
    ],
  }),
  car('jaguar-xkr', 'Jaguar XKR GT3', {
    side: [0.864, 0.5, 0.0],
    top: { at: [0, 1.245, -0.5], slope: 0 },
    badge: [
      { center: [0, 0.475, 2.275], normal: [0, 0.35, 0.94], width: 0.15, height: 0.0825 },
      { center: [0, 0.695, -2.263], normal: [0, 0.2, -0.98], width: 0.2, height: 0.106 },
    ],
  }),
  car('nissan-gtr-gt3', 'Nissan GT-R GT3', {
    side: [0.925, 0.5, 0.0],
    top: { at: [0, 1.247, -0.5], slope: 0 },
    badge: [
      { center: [0, 0.497, 2.265], normal: [0, 0.17, 0.98], width: 0.085, height: 0.073 },
      { center: [0, 0.735, -2.232], normal: [0, 0.35, -0.94], width: 0.13, height: 0.111 },
    ],
  }),
  car('aston-martin-v12-gt3', 'Aston Martin V12 Vantage GT3', {
    side: [0.905, 0.46, 0.1],
    top: { at: [0, 1.21, -0.45], slope: 0 },
    badge: [
      { center: [0, 0.604, 2.0], normal: [0, 0.94, 0.34], width: 0.18, height: 0.0418 },
      { center: [0, 0.75, -2.222], normal: [0, 0.25, -0.97], width: 0.17, height: 0.0395 },
    ],
  }),
  car('bentley-continental', 'Bentley Continental GT3', {
    side: [0.91, 0.47, 0.1],
    top: { at: [0, 1.225, -0.45], slope: 0 },
    badge: [
      { center: [0, 0.752, 2.06], normal: [0, 0.97, 0.2], width: 0.17, height: 0.0535 },
      { center: [0, 0.735, -2.25], normal: [0, 0.2, -0.98], width: 0.17, height: 0.0535 },
    ],
  }),
  car('cadillac-ats-v-gt3', 'Cadillac ATS-V.R GT3', {
    side: [0.905, 0.5, 0.33],
    top: { at: [0, 1.237, -0.71], slope: -0.12 },
    badge: [
      { center: [0, 0.545, 2.25], normal: [0, 0.4, 0.92], width: 0.17, height: 0.0641 },
      { center: [0, 0.808, -2.24], normal: [0, 0.12, -0.99], width: 0.16, height: 0.0603 },
    ],
    liveries: team('hornet-sports-ats-v', 'Hornet Sports', ['28', '63'], [['#f8c70c', '#17181b'], ['#17181b', '#f8c70c']], { plate: '#17181b', color: '#f8c70c' }),
  }),
  car('nissan-gtr-nismo-gt3', 'Nissan GT-R Nismo GT3', {
    side: [0.905, 0.52, 0.1],
    top: { at: [0, 1.227, -0.5], slope: 0 },
    badge: [
      { center: [0, 0.433, 2.262], normal: [0, 0.35, 0.94], width: 0.08, height: 0.0685 },
      { center: [0, 0.73, -2.26], normal: [0, 0.3, -0.95], width: 0.13, height: 0.111 },
    ],
  }),
  car('mercedes-amg-gt3', 'Mercedes-AMG GT3', {
    side: [0.944, 0.52, -0.2],
    top: { at: [0, 1.23, -0.52], slope: 0 },
    badge: [
      { center: [0, 0.428, 2.272], normal: [0, 0.03, 1], width: 0.21, height: 0.21 },
      { center: [0, 0.71, -2.287], normal: [0, 0.18, -1], width: 0.085, height: 0.085 },
    ],
  }),
  car('bmw-m6', 'BMW M6 GT3', {
    side: [0.937, 0.5, -0.05],
    top: { at: [0, 1.245, -0.3], slope: 0 },
    badge: [
      { center: [0, 0.642, 2.292], normal: [0, 0.862, 0.507], width: 0.075, height: 0.075 },
      { center: [0, 0.83, -2.302], normal: [0, 0, -1], width: 0.075, height: 0.075 },
    ],
  }),
  car('bmw-m4-gt3', 'BMW M4 GT3', {
    side: [0.877, 0.5, 0],
    top: { at: [0, 1.243, -0.3], slope: 0 },
    badge: [
      { center: [0, 0.675, 2.237], normal: [0, 0.82, 0.57], width: 0.075, height: 0.075 },
      { center: [0, 0.85, -2.293], normal: [0, -0.18, -1], width: 0.08, height: 0.08 },
    ],
  }),
  car('lamborghini-huracan-gt3', 'Lamborghini Huracán GT3', {
    side: [0.908, 0.42, 0.6],
    top: { at: [0, 1.15, -0.1], slope: 0 },
    badge: [
      { center: [0, 0.489, 2.072], normal: [0, 0.92, 0.38], width: 0.075, height: 0.086 },
      { center: [0, 0.722, -2.127], normal: [0, 0, -1], width: 0.052, height: 0.06 },
    ],
    liveries: team('riftline-motorsport-huracan', 'Riftline Motorsport', ['41', '42'], [['#f5f5f5', '#59f52a'], ['#101112', '#59f52a']], { plate: '#101112', color: '#59f52a' }),
  }),
  car('audi-r8-2015-gt3', 'Audi R8 LMS (2015)', {
    side: [0.912, 0.43, 0.57],
    top: { at: [0, 1.19, -0.15], slope: 0 },
    badge: [
      { center: [0, 0.592, 2.108], normal: [0, 0.97, 0.23], width: 0.19, height: 0.0787 },
      { center: [0, 0.762, -2.186], normal: [0, -0.46, -0.89], width: 0.19, height: 0.0787 },
    ],
    liveries: team('chromapunk-racing-gt3', 'Chromapunk Racing', ['66', '67'], [['#ff267d', '#c9fa20'], ['#c9fa20', '#ff267d']]),
  }),
  car('emil-frey-jaguar', 'Emil Frey Jaguar GT3', {
    side: [0.862, 0.5, 0.0],
    top: { at: [0, 1.235, -0.5], slope: 0 },
    badge: [
      { center: [0, 0.575, 2.116], normal: [0, 0.88, 0.47], width: 0.13, height: 0.069 },
      { center: [0, 0.7, -2.262], normal: [0, 0.21, -0.97], width: 0.2, height: 0.106 },
    ],
  }),
  nsx('honda-nsx', 'Honda NSX GT3', [0.09, 0.075], [0.13, 0.108], [
    ...team('sugar-rush-racing-nsx', 'Sugar Rush Racing', ['48', '49'], [['#f6f5f8', '#e20074'], ['#f2a7bb', '#111114']], { plate: '#ffffff', color: '#111114' }),
    ...team('sugar-rush-racing-glitter', 'Sugar Rush Racing', ['48', '49'], [['#f8f6f9', '#f0308f'], ['#16c2c8', '#ff5d63']], { plate: '#ffffff', color: '#d0147a' }, 'now and then'),
  ]),
  nsx('acura-nsx', 'Acura NSX GT3', [0.085, 0.085], [0.115, 0.115]),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const GT3_COLOURS: Record<Gt3Id, [string, string]> = {
  'aston-martin-vantage': ['#0f6b63', '#b4dc32'],
  'porsche-997-gt3': ['#eceef0', '#c01f2c'],
  'porsche-991-gt3': ['#eceef0', '#55b52c'],
  'ferrari-458-gt3': ['#c8161d', '#1d1f23'],
  'mclaren-12c-gt3': ['#f07a10', '#1b1d20'],
  'lamborghini-gallardo-gt3': ['#a9cfe6', '#ee6a1c'],
  'audi-r8-gt3': ['#d5d9dc', '#2a2d31'],
  'mercedes-sls': ['#cdd2d6', '#17191c'],
  'bmw-z4': ['#eceef0', '#1b3f8f'],
  'jaguar-xkr': ['#1f62a8', '#15181c'],
  'nissan-gtr-gt3': ['#1c2f7c', '#15181c'],
  'aston-martin-v12-gt3': ['#c9ced0', '#16191b'],
  'bentley-continental': ['#eef0f0', '#0d3b2a'],
  'cadillac-ats-v-gt3': ['#1c48b4', '#15171a'],
  'nissan-gtr-nismo-gt3': ['#eceef0', '#c4161f'],
  'mercedes-amg-gt3': ['#eceef0', '#1fa655'],
  'bmw-m6': ['#1d57c2', '#17191c'],
  'bmw-m4-gt3': ['#e2cf16', '#191b1e'],
  'lamborghini-huracan-gt3': ['#5fc62a', '#1b1d20'],
  'audi-r8-2015-gt3': ['#eceef0', '#24272b'],
  'emil-frey-jaguar': ['#3436b4', '#15181c'],
  'honda-nsx': ['#eceeec', '#d8202c'],
  'acura-nsx': ['#4a4f56', '#d8202c'],
};
