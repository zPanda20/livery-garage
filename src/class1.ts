import { type CarSpec, liveryLayout, type LiveryBox, type LiveryLayout, type PanelId, type PlateSpot } from 'race-manager-3d-engine/render';
import type { GameCar } from './games';

/**
 * The Class 1 cars. They share a chassis, wheels and size, and so one livery box; each has its own body,
 * its own template and its maker's badge. A livery is drawn for one of them and doesn't move to another.
 */
export const CLASS1_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const CLASS1_LAYOUT = liveryLayout(CLASS1_BOX);

/** Smooth paint that liveries leave clear, so that a game can put a partner's logo there. */
export interface Space {
  kind: 'tyre' | 'oil';
  panel: PanelId;
  /** The middle, in metres: along the car (z) and up on the sides, across (x) and up at the front and rear. */
  at: [number, number];
  width: number;
  height: number;
}

export type Class1Id = 'mazda' | 'lamborghini' | 'peugeot';
export interface Class1Car {
  id: Class1Id;
  name: string;
  spec: CarSpec & { layout: LiveryLayout };
  badge: NonNullable<GameCar['badge']>['spots'];
  spaces: Space[];
  /** The factory team's livery, painted for this car: a file in `liveries/class-1/`. */
  livery: { id: string; name: string };
}

type Vec3 = [number, number, number];
const both = <T>(make: (side: 1 | -1) => T): T[] => [make(1), make(-1)];

interface Own {
  livery: Class1Car['livery'];
  /** The middle of the left door's plate, and how far the door leans back. */
  door: Vec3;
  lean: number;
  roof: Vec3;
  slope: number;
  badge: Class1Car['badge'];
  /** The middle of the oil logo on the left front and left rear corner: [x, y]. */
  oil: { front: [number, number]; rear: [number, number] };
}
const car = (id: Class1Id, name: string, { livery, door, lean, roof, slope, badge, oil }: Own): Class1Car => ({
  id,
  name,
  livery,
  badge,
  spec: {
    livery: { Paint: 1, Paint2: 2 },
    layout: CLASS1_LAYOUT,
    plates: [
      ...both((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * door[0], door[1], door[2]], normal: [s, lean, 0], up: [0, 1, 0], width: 0.36 })),
      { name: 'roof', center: roof, normal: [0, 1, slope], up: [0, 0, 1], width: 0.36 },
    ],
    lamps: { Headlight: { color: '#fff4dc', strength: 1.2 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
  },
  spaces: [
    // Above each wheel, the same on every car.
    ...(['left', 'right'] as const).flatMap((panel): Space[] => [
      { kind: 'tyre', panel, at: [1.5, 0.765], width: 0.4, height: 0.07 },
      { kind: 'tyre', panel, at: [-1.25, 0.81], width: 0.4, height: 0.07 },
    ]),
    // On the corners of the bumpers. Where exactly depends on the lights.
    ...both((s): Space => ({ kind: 'oil', panel: 'front', at: [s * oil.front[0], oil.front[1]], width: 0.22, height: 0.11 })),
    ...both((s): Space => ({ kind: 'oil', panel: 'rear', at: [s * oil.rear[0], oil.rear[1]], width: 0.22, height: 0.11 })),
  ],
});

export const CLASS1: Class1Car[] = [
  car('mazda', 'Mazda', {
    livery: { id: 'mazda-motorsports-1', name: 'Mazda Motorsports' },
    door: [0.838, 0.56, 0.12],
    lean: -0.06,
    roof: [0, 1.139, -0.5],
    slope: 0,
    badge: [
      { center: [0, 0.445, 2.425], normal: [0, 0, 1], width: 0.2, height: 0.165 },
      { center: [0, 0.642, -2.175], normal: [0, 0, -1], width: 0.15, height: 0.124 },
    ],
    oil: { front: [0.65, 0.4], rear: [0.68, 0.63] },
  }),
  car('lamborghini', 'Lamborghini', {
    livery: { id: 'lamborghini-squadra-corse-1', name: 'Lamborghini Squadra Corse' },
    door: [0.854, 0.555, 0.32],
    lean: -0.16,
    roof: [0, 1.131, -0.46],
    slope: -0.05,
    badge: [
      { center: [0, 0.554, 2.26], normal: [0, 0.98, 0.19], width: 0.16, height: 0.184 },
      { center: [0, 0.56, -2.172], normal: [0, 0, -1], width: 0.085, height: 0.098 },
    ],
    oil: { front: [0.66, 0.21], rear: [0.68, 0.55] },
  }),
  car('peugeot', 'Peugeot', {
    livery: { id: 'peugeot-sport-1', name: 'Peugeot Sport' },
    door: [0.82, 0.54, 0.17],
    lean: -0.1,
    roof: [0, 1.127, -0.55],
    slope: -0.05,
    badge: [
      { center: [0, 0.43, 2.45], normal: [0, 0, 1], width: 0.166, height: 0.18 },
      { center: [0, 0.703, -2.145], normal: [0, 0, -1], width: 0.115, height: 0.125 },
    ],
    oil: { front: [0.67, 0.19], rear: [0.69, 0.405] },
  }),
];
