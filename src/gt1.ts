import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The GT1 cars: the GT racers of about 1996 to 2011. Like the Class 1 and LMP900 cars they share wheels, floor and size, and so
 * one livery box, and each has its own body, livery template and badge.
 */
export const GT1_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const GT1_LAYOUT = liveryLayout(GT1_BOX);

export type Gt1Id = 'viper' | 'maserati' | 'porsche' | 'ferrari' | 'lister' | 'nissan' | 'ford' | 'lamborghini' | 'koenigsegg' | 'saleen';
export type Gt1Car = SeriesCar<Gt1Id>;
type Vec3 = [number, number, number];

interface Own {
  /** The middle of the left side's plate: just outside the door, up, and along the car. */
  side: Vec3;
  /** The plate that is seen from above, on the bonnet or the roof, read from in front of the car: its middle, how far it slopes to the front, and its width. */
  top: { at: Vec3; slope: number; width?: number };
  badge: Gt1Car['badge'];
  liveries?: Gt1Car['liveries'];
}
/** One team's liveries: `<id>-1.webp` and on, in `liveries/gt1/`. */
export const team = (id: string, name: string, cars: number): Gt1Car['liveries'] => Array.from({ length: cars }, (_, i) => ({ id: `${id}-${i + 1}`, name }));
/** Iron Lynx and its sister team Iron Dames run one car each, on every make they drive. */
const iron = (make: Gt1Id): Gt1Car['liveries'] => [{ id: `iron-lynx-gt1-${make}`, name: 'Iron Lynx' }, { id: `iron-dames-gt1-${make}`, name: 'Iron Dames' }];
const car = (id: Gt1Id, name: string, { side: [x, y, z], top, badge, liveries = [] }: Own): Gt1Car => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2 },
    plates: [
      ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * x, y, z], normal: [s, 0, 0], up: [0, 1, 0], width: 0.36 })),
      { name: 'roof', center: top.at, normal: [0, 1, top.slope], up: [0, 0, -1], width: top.width ?? 0.36 },
    ],
    lamps: { Headlight: { color: '#fff4dc', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  };
  // Partners' logos are not decided for these cars.
  return { id, name, liveries, badge, spec: { ...spec, layout: GT1_LAYOUT }, spaces: [] };
};

export const GT1: Gt1Car[] = [
  car('viper', 'Viper GTS-R', {
    side: [0.935, 0.42, 0.31],
    top: { at: [0, 0.845, 0.68], slope: 0, width: 0.32 },
    badge: [
      { center: [0, 0.505, 2.302], normal: [0, 0.48, 0.88], width: 0.16, height: 0.151 },
      { center: [0, 0.665, -2.215], normal: [0, 0, -1], width: 0.1, height: 0.095 },
    ],
    liveries: team('dodge-motorsports', 'Dodge Motorsports', 3),
  }),
  car('maserati', 'Maserati MC12', {
    side: [0.985, 0.45, -1.93],
    top: { at: [0, 0.516, 1.99], slope: 0.33 },
    badge: [
      { center: [0, 0.246, 2.312], normal: [0, 0, 1], width: 0.112, height: 0.17 },
      { center: [0, 0.62, -2.222], normal: [0, 0, -1], width: 0.09, height: 0.137 },
    ],
    liveries: team('maserati-corse', 'Maserati Corse', 3),
  }),
  car('porsche', 'Porsche 911 GT3 RSR', {
    liveries: [...team('porsche-motorsport-gt1', 'Porsche Motorsport', 3), ...iron('porsche')],
    // At the front of the door, above the factory cars' band along the sill.
    side: [0.905, 0.46, 0.37],
    top: { at: [0, 1.172, -0.16], slope: 0 },
    badge: [
      { center: [0, 0.572, 2.17], normal: [0, 0.82, 0.57], width: 0.09, height: 0.118 },
      { center: [0, 0.612, -2.246], normal: [0, 0.3, -0.95], width: 0.055, height: 0.072 },
    ],
  }),
  car('ferrari', 'Ferrari 550 GTS', {
    side: [0.925, 0.43, 0.29],
    top: { at: [0, 0.697, 1.6], slope: 0.3, width: 0.32 },
    badge: [
      { center: [0, 0.561, 2.03], normal: [0, 0.955, 0.295], width: 0.075, height: 0.101 },
      { center: [0, 0.7, -2.236], normal: [0, 0, -1], width: 0.06, height: 0.081 },
    ],
    liveries: [...team('scuderia-ferrari-gt1', 'Scuderia Ferrari Works Racing', 3), ...team('extreme-speed-gt1', 'Extreme Speed Motorsports', 2), ...iron('ferrari')],
  }),
  car('lister', 'Lister Storm', {
    liveries: team('kingswood-motorsport-gt1', 'Kingswood Motorsport', 2),
    side: [0.905, 0.4, 0.33],
    top: { at: [0, 0.692, 1.3], slope: 0.248 },
    badge: [
      { center: [0, 0.503, 2.05], normal: [0, 0.968, 0.252], width: 0.11, height: 0.11 },
      { center: [0, 0.682, -2.258], normal: [0, 0, -1], width: 0.085, height: 0.085 },
    ],
  }),
  car('nissan', 'Nissan GT-R', {
    side: [0.904, 0.42, 0.33],
    top: { at: [0, 1.172, -0.33], slope: 0 },
    liveries: team('nismo-gt1', 'Nismo', 3),
    badge: [
      { center: [0, 0.685, 2.2], normal: [0, 0.93, 0.37], width: 0.105, height: 0.09 },
      { center: [0, 0.86, -2.246], normal: [0, 0, -1], width: 0.09, height: 0.077 },
    ],
  }),
  car('ford', 'Ford GT', {
    // In the middle of the door, over the stripe along the sill.
    side: [0.945, 0.5, -0.02],
    top: { at: [0, 0.606, 1.84], slope: 0.224, width: 0.3 },
    badge: [
      { center: [0, 0.558, 2.05], normal: [0, 0.974, 0.226], width: 0.17, height: 0.064 },
      { center: [0, 0.825, -2.246], normal: [0, 0, -1], width: 0.1, height: 0.038 },
    ],
    liveries: team('ford-performance-gt1', 'Ford Performance Racing', 3),
  }),
  car('lamborghini', 'Lamborghini Murciélago R-SV', {
    side: [0.945, 0.5, 0.33],
    top: { at: [0, 0.613, 1.7], slope: 0.312, width: 0.34 },
    badge: [
      { center: [0, 0.483, 2.09], normal: [0, 0.944, 0.33], width: 0.09, height: 0.103 },
      { center: [0, 0.82, -2.256], normal: [0, 0, -1], width: 0.05, height: 0.057 },
    ],
    liveries: [...team('lamborghini-squadra-corse', 'Lamborghini Squadra Corse', 3), ...iron('lamborghini')],
  }),
  car('koenigsegg', 'Koenigsegg CCGT', {
    // Above the maker's name on the door, and on the roof, so that the shield on the bonnet stays whole.
    side: [0.923, 0.545, 0.42],
    top: { at: [0, 1.166, -0.17], slope: 0 },
    badge: [
      { center: [0, 0.542, 2.0], normal: [0, 0.963, 0.27], width: 0.07, height: 0.098 },
      { center: [0, 0.74, -2.206], normal: [0, 0, -1], width: 0.05, height: 0.07 },
    ],
    liveries: team('talon-koenigsegg', 'Phantom Talon', 3),
  }),
  car('saleen', 'Saleen S7-R', {
    liveries: team('hornet-sports-gt1', 'Hornet Sports', 3),
    side: [0.952, 0.4, 0.43],
    top: { at: [0, 1.104, -0.13], slope: -0.06, width: 0.3 },
    badge: [
      { center: [0, 0.496, 2.04], normal: [0, 0.96, 0.281], width: 0.1, height: 0.076 },
      { center: [0, 0.748, -2.298], normal: [0, 0, -1], width: 0.075, height: 0.057 },
    ],
  }),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const GT1_COLOURS: Record<Gt1Id, [string, string]> = { viper: ['#c8161d', '#f1f1ee'], maserati: ['#1b3f94', '#eceef0'], porsche: ['#eceef0', '#e2551c'], ferrari: ['#cc1517', '#f1f1ee'], lister: ['#f0cd1c', '#1d6b3c'], nissan: ['#eceef0', '#1d1f23'], ford: ['#dfe3e6', '#24366f'], lamborghini: ['#4a4e56', '#e2551c'], koenigsegg: ['#f1f1ee', '#1d1f23'], saleen: ['#b9bec4', '#1d1f23'] };
