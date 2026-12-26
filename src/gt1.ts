import { type CarSpec, liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { SeriesCar } from './series';

/**
 * The GT1 cars: the GT racers of about 1996 to 2011. Like the Class 1 and LMP900 cars they share wheels, floor and size, and so
 * one livery box, and each has its own body, livery template and badge.
 */
export const GT1_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const GT1_LAYOUT = liveryLayout(GT1_BOX);

export type Gt1Id = 'viper' | 'maserati' | 'porsche';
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
    side: [0.93, 0.42, 0.17],
    top: { at: [0, 0.822, 1.3], slope: 0.09, width: 0.32 },
    badge: [
      { center: [0, 0.505, 2.302], normal: [0, 0.48, 0.88], width: 0.16, height: 0.151 },
      { center: [0, 0.665, -2.215], normal: [0, 0, -1], width: 0.1, height: 0.095 },
    ],
  }),
  car('maserati', 'Maserati MC12', {
    side: [0.957, 0.4, 0.1],
    top: { at: [0, 0.662, 1.45], slope: 0.23 },
    badge: [
      { center: [0, 0.246, 2.312], normal: [0, 0, 1], width: 0.112, height: 0.17 },
      { center: [0, 0.62, -2.222], normal: [0, 0, -1], width: 0.09, height: 0.137 },
    ],
  }),
  car('porsche', 'Porsche 911 GT3 RSR', {
    liveries: team('porsche-motorsport-gt1', 'Porsche Motorsport', 3),
    // At the front of the door, so that the team's words fit behind it.
    side: [0.905, 0.46, 0.37],
    top: { at: [0, 1.172, -0.16], slope: 0 },
    badge: [
      { center: [0, 0.572, 2.17], normal: [0, 0.82, 0.57], width: 0.09, height: 0.118 },
      { center: [0, 0.612, -2.246], normal: [0, 0.3, -0.95], width: 0.055, height: 0.072 },
    ],
  }),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const GT1_COLOURS: Record<Gt1Id, [string, string]> = { viper: ['#c8161d', '#f1f1ee'], maserati: ['#1b3f94', '#eceef0'], porsche: ['#eceef0', '#e2551c'] };
