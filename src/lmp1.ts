import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';
import { PAINT_FROM } from './stockWheel';

/**
 * The LMP1 cars: the closed Le Mans prototypes of 2011 to 2020, after the LMP900 cars. They share wheels, floor, wing and size,
 * and so one livery box, and each has its own body, livery template and badge. A make can be here twice, with an early and a late car.
 */
export const LMP1_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const LMP1_LAYOUT = liveryLayout(LMP1_BOX);

export type Lmp1Id = 'audi-r18' | 'audi-r18-evo' | 'porsche-919' | 'porsche-919-mk2' | 'toyota-ts030' | 'toyota-ts050' | 'nissan-gt-r-lm' | 'nissan-r392' | 'peugeot-908' | 'peugeot-908-evo' | 'cadillac-lmp-12' | 'cadillac-lmp-12-evo' | 'acura-arx-lm' | 'acura-arx-lm-evo' | 'lola-b10' | 'insurgent-r-one' | 'insurgent-r-two';
export type Lmp1Car = SeriesCar<Lmp1Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: just outside the bodywork, up, and along the car. */
  side: Vec3;
  /** The plate that is seen from above, on the nose or the roof, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: Lmp1Car['badge'];
  liveries?: Lmp1Car['liveries'];
  /** Its rims take the livery, from the picture of a wheel on the sheet (`src/stockWheel.ts`). Every car from the Insurgent R-Two on (Luke). */
  paintedRims?: boolean;
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/lmp1/`, with the race number of each car. No two cars of the class share a number. */
export const team = (id: string, name: string, races: string[]): Lmp1Car['liveries'] => races.map((race, i) => ({ id: `${id}-${i + 1}`, name, race }));
const car = (id: Lmp1Id, name: string, { side: [x, y, z], top, badge, liveries = [], paintedRims }: Own): Lmp1Car => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2, ...(paintedRims && { Wheel: 2 }) },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * x, y, z], normal: [s, 0, 0], up: [0, 1, 0], width: 0.34 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.36 },
    ],
    lamps: { Headlight: { color: '#eef4ff', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // The fin and other parts are dark on the real cars. Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, twoTone: true, spec: { ...spec, layout: LMP1_LAYOUT }, spaces: [], ...(paintedRims && { paintFrom: PAINT_FROM }) };
};

export const LMP1: Lmp1Car[] = [
  car('audi-r18', 'Audi R18', {
    side: [0.985, 0.36, -0.95],
    top: { at: [0, 0.525, 1.33], slope: 0.3 },
    badge: [
      { center: [0, 0.35, 1.88], normal: [0, 0.94, 0.33], width: 0.36, height: 0.149 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.15, height: 0.062 },
    ],
    liveries: team('audi-sport-r18', 'Audi Sport', ['1', '2', '3']),
  }),
  car('audi-r18-evo', 'Audi R18 Evo', {
    side: [0.985, 0.4, -0.95],
    top: { at: [0, 0.59, 1.3], slope: 0.25, width: 0.3 },
    badge: [
      { center: [0, 0.435, 2.04], normal: [0, 0.965, 0.26], width: 0.23, height: 0.095 },
      { center: [0, 0.2, -2.305], normal: [0, 0, -1], width: 0.13, height: 0.054 },
    ],
    liveries: team('audi-sport-r18-evo', 'Audi Sport', ['7', '8', '9']),
  }),
  // The car of 2014.
  car('porsche-919', 'Porsche 919', {
    side: [0.982, 0.36, 0.74],
    top: { at: [0, 0.618, 1.42], slope: 0.21 },
    badge: [
      { center: [0, 0.426, 1.995], normal: [0, 0.872, 0.49], width: 0.085, height: 0.111 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.06, height: 0.078 },
    ],
    // The numbers of Le Mans 2015, when the white, the red and the black car ran.
    liveries: team('porsche-motorsport-919', 'Porsche Motorsport', ['19', '17', '18']),
  }),
  // The car of 2017. The name is Luke's choice: Porsche called its record car of 2018 the 919 Hybrid Evo.
  car('porsche-919-mk2', 'Porsche 919 Mk2', {
    side: [0.982, 0.32, 0.74],
    top: { at: [0, 0.522, 1.55], slope: 0.31 },
    badge: [
      { center: [0, 0.336, 2.035], normal: [0, 0.91, 0.41], width: 0.085, height: 0.111 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.06, height: 0.078 },
    ],
    // 14 and 20 raced on the first 919, in 2014.
    liveries: team('porsche-motorsport-919-mk2', 'Porsche Motorsport', ['14', '16', '20']),
  }),
  car('toyota-ts030', 'Toyota TS030', {
    liveries: team('toyota-gazoo-ts030', 'Toyota Gazoo Racing', ['10', '11', '12']),
    side: [0.985, 0.36, 0.71],
    top: { at: [0, 0.505, 1.65], slope: 0.33, width: 0.32 },
    badge: [
      { center: [0, 0.37, 2.0], normal: [0, 0.92, 0.39], width: 0.16, height: 0.109 },
      { center: [0, 0.23, -2.324], normal: [0, 0, -1], width: 0.12, height: 0.082 },
    ],
  }),
  car('toyota-ts050', 'Toyota TS050', {
    liveries: team('toyota-gazoo-ts050', 'Toyota Gazoo Racing', ['4', '5', '6']),
    side: [0.985, 0.4, 0.71],
    top: { at: [0, 0.48, 1.66], slope: 0.32, width: 0.3 },
    badge: [
      { center: [0, 0.35, 2.07], normal: [0, 0.86, 0.5], width: 0.15, height: 0.102 },
      { center: [0, 0.23, -2.324], normal: [0, 0, -1], width: 0.12, height: 0.082 },
    ],
  }),
  // The car of 2015, with its engine in front.
  car('nissan-gt-r-lm', 'Nissan GT-R LM', {
    liveries: team('nismo-gt-r-lm', 'Nismo', ['21', '22', '23']),
    side: [0.982, 0.34, 0.6],
    top: { at: [0, 0.608, 1.2], slope: 0.11, width: 0.38 },
    badge: [
      { center: [0, 0.263, 2.156], normal: [0, 0.743, 0.669], width: 0.13, height: 0.11 },
      { center: [0, 0.4, -2.17], normal: [0, 0, -1], width: 0.15, height: 0.127 },
    ],
  }),
  // An invented car: the ordinary prototype Nissan might have built for 2017, after the GT-R LM. It is named after the R390 and R391.
  car('nissan-r392', 'Nissan R392', {
    side: [0.985, 0.37, 0.87],
    top: { at: [0, 0.576, 1.42], slope: 0.215 },
    badge: [
      { center: [0, 0.255, 2.214], normal: [0, 0, 1], width: 0.15, height: 0.128 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.1, height: 0.086 },
    ],
    liveries: team('nismo-r392', 'Nismo', ['24', '25', '26']),
  }),
  // The 908 HDi FAP of 2010, from before the rules asked for a fin.
  car('peugeot-908', 'Peugeot 908', {
    liveries: team('peugeot-sport-908', 'Peugeot Sport', ['94', '95', '96']),
    side: [0.985, 0.33, 0.78],
    top: { at: [0, 0.568, 1.5], slope: 0.3, width: 0.34 },
    badge: [
      { center: [0, 0.409, 1.99], normal: [0, 0.955, 0.297], width: 0.135, height: 0.18 },
      { center: [0, 0.368, -2.324], normal: [0, 0, -1], width: 0.054, height: 0.072 },
    ],
  }),
  // An invented car: the 908 as Peugeot might have raced it around 2016, had it not left before the season of 2012.
  car('peugeot-908-evo', 'Peugeot 908 Evo', {
    liveries: team('peugeot-sport-908-evo', 'Peugeot Sport', ['97', '98', '99']),
    side: [0.982, 0.36, 0.83],
    top: { at: [0, 0.519, 1.5], slope: 0.31, width: 0.32 },
    badge: [
      { center: [0, 0.332, 2.035], normal: [0, 0.952, 0.305], width: 0.125, height: 0.136 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.09, height: 0.098 },
    ],
  }),
  // Two invented cars with the face of the DPi-V.R, as if Cadillac had come back in 2012. The real prototypes were the LMP-00 to LMP-02.
  car('cadillac-lmp-12', 'Cadillac LMP-12', {
    side: [0.985, 0.36, -0.94],
    top: { at: [0, 0.624, 1.2], slope: 0.25, width: 0.32 },
    badge: [
      { center: [0, 0.301, 2.145], normal: [0, 0.788, 0.616], width: 0.15, height: 0.12 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.11, height: 0.088 },
    ],
    liveries: team('cadillac-racing-lmp-12', 'Cadillac Racing', ['31', '32', '33']),
  }),
  car('cadillac-lmp-12-evo', 'Cadillac LMP-12 Evo', {
    side: [0.985, 0.36, -0.94],
    top: { at: [0, 0.638, 1.21], slope: 0.28, width: 0.28 },
    badge: [
      { center: [0, 0.289, 2.154], normal: [0, 0.747, 0.665], width: 0.21, height: 0.079 },
      { center: [0, 0.2, -2.324], normal: [0, 0, -1], width: 0.18, height: 0.068 },
    ],
    liveries: team('cadillac-racing-lmp-12-evo', 'Cadillac Racing', ['45', '46', '47']),
  }),
  // Two invented cars, after Acura's DPi cars: the first with the face of the ARX-05, the Evo with that of the ARX-06.
  car('acura-arx-lm', 'Acura ARX-LM', {
    liveries: team('strakka-racing-arx-lm', 'Strakka Racing', ['42', '43', '44']),
    side: [0.982, 0.36, 0.84],
    top: { at: [0, 0.549, 1.58], slope: 0.25, width: 0.34 },
    badge: [
      { center: [0, 0.396, 2.055], normal: [0, 0.922, 0.387], width: 0.14, height: 0.14 },
      { center: [0, 0.262, -2.313], normal: [0, 0, -1], width: 0.095, height: 0.095 },
    ],
  }),
  car('acura-arx-lm-evo', 'Acura ARX-LM Evo', {
    liveries: team('strakka-racing-arx-lm-evo', 'Strakka Racing', ['60', '61', '62']),
    side: [0.982, 0.37, 0.84],
    top: { at: [0, 0.56, 1.55], slope: 0.26, width: 0.34 },
    badge: [
      { center: [0, 0.367, 2.11], normal: [0, 0.924, 0.383], width: 0.15, height: 0.15 },
      { center: [0, 0.319, -2.263], normal: [0, 0, -1], width: 0.066, height: 0.066 },
    ],
  }),
  // Two cars that independent teams can buy. The Lola B10/60 of 2010 and 2011.
  car('lola-b10', 'Lola B10', {
    side: [0.982, 0.33, 0.8],
    top: { at: [0, 0.505, 1.56], slope: 0.31, width: 0.3 },
    badge: [
      { center: [0, 0.331, 1.985], normal: [0, 0.911, 0.412], width: 0.29, height: 0.0549 },
      { center: [0, 0.395, -2.324], normal: [0, 0, -1], width: 0.2, height: 0.0377 },
    ],
  }),
  // The real Rebellion R-One of 2014. Here Luke's team Insurgent Motorsport builds it, and sells it to others.
  car('insurgent-r-one', 'Insurgent R-One', {
    side: [0.985, 0.32, 0.86],
    top: { at: [0, 0.57, 1.5], slope: 0.34, width: 0.34 },
    badge: [
      { center: [0, 0.403, 1.88], normal: [0, 0.89, 0.456], width: 0.17, height: 0.135 },
      { center: [0, 0.317, -2.314], normal: [0, 0, -1], width: 0.105, height: 0.084 },
    ],
  }),
  // Its successor, after the Rebellion R13 of 2018 on, with the lamps and the rear arches of the ByKolles (Luke). The first car with painted rims.
  car('insurgent-r-two', 'Insurgent R-Two', {
    side: [0.985, 0.3, 0.81],
    top: { at: [0, 0.578, 1.42], slope: 0.3, width: 0.32 },
    badge: [
      { center: [0, 0.408, 1.95], normal: [0, 0.944, 0.33], width: 0.16, height: 0.127 },
      { center: [0, 0.317, -2.314], normal: [0, 0, -1], width: 0.105, height: 0.084 },
    ],
    paintedRims: true,
  }),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const LMP1_COLOURS: Record<Lmp1Id, [string, string]> = {
  'audi-r18': ['#b9bec4', '#1d1f23'],
  'audi-r18-evo': ['#5a5e64', '#c4141c'],
  'porsche-919': ['#f1f1ee', '#2a2c30'],
  'porsche-919-mk2': ['#f1f1ee', '#2a2c30'],
  'toyota-ts030': ['#2446b8', '#1d1f23'],
  'toyota-ts050': ['#e9ebed', '#1d1f23'],
  'nissan-gt-r-lm': ['#d0131c', '#f1f1ee'],
  'nissan-r392': ['#cf1626', '#f1f1ee'],
  'peugeot-908': ['#1f46b4', '#1d1f23'],
  'peugeot-908-evo': ['#1d4fae', '#e9ebed'],
  'cadillac-lmp-12': ['#b4b9c0', '#17181b'],
  'cadillac-lmp-12-evo': ['#23252a', '#c4141c'],
  'acura-arx-lm': ['#f1f1ee', '#e8502a'],
  'acura-arx-lm-evo': ['#f1f1ee', '#e8502a'],
  'lola-b10': ['#1f7a45', '#1d1f23'],
  'insurgent-r-one': ['#eceded', '#cf1626'],
  'insurgent-r-two': ['#7d838a', '#c6e41b'],
};
