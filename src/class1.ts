import { liveryLayout, type LiveryBox, type PlateSpot } from 'race-manager-3d-engine/render';
import type { FactoryLivery, SeriesCar, Space } from './series';

/**
 * The Class 1 cars. They share a chassis, wheels and size, and so one livery box; each has its own body,
 * its own template and its maker's badge. A livery is drawn for one of them and doesn't move to another.
 */
export const CLASS1_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const CLASS1_LAYOUT = liveryLayout(CLASS1_BOX);

export type Class1Id = 'mazda' | 'lamborghini' | 'peugeot' | 'volvo' | 'polestar' | 'lynk-co' | 'renault' | 'alpine' | 'mg' | 'wuling' | 'mercedes' | 'jaguar' | 'kia' | 'bmw' | 'toyota' | 'nissan' | 'honda' | 'citroen' | 'maserati' | 'alfa-romeo' | 'aston-martin' | 'dodge-viper' | 'ford' | 'porsche' | 'audi' | 'lancia' | 'dacia' | 'lotus' | 'byd' | 'ferrari' | 'mclaren' | 'cupra' | 'mitsubishi' | 'lexus' | 'subaru' | 'volkswagen' | 'hyundai';
export type Class1Car = SeriesCar<Class1Id>;

type Vec3 = [number, number, number];
const both = <T>(make: (side: 1 | -1) => T): T[] => [make(1), make(-1)];

interface Own {
  liveries?: FactoryLivery[];
  twoTone?: boolean;
  /** The middle of the left door's plate, and how far the door leans back. */
  door: Vec3;
  lean: number;
  roof: Vec3;
  slope: number;
  badge: Class1Car['badge'];
  /** The middle of the oil logo on the left front and left rear corner: [x, y]. */
  oil: { front: [number, number]; rear: [number, number] };
}
/** Iron Lynx and its sister team Iron Dames run one car each, on every make they drive. */
const iron = (make: Class1Id): FactoryLivery[] => [{ id: `iron-lynx-c1-${make}`, name: 'Iron Lynx' }, { id: `iron-dames-c1-${make}`, name: 'Iron Dames' }];
const car = (id: Class1Id, name: string, { liveries = [], twoTone, door, lean, roof, slope, badge, oil }: Own): Class1Car => ({
  id,
  name,
  liveries,
  ...(twoTone && { twoTone }),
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
      { kind: 'tyre', panel, at: [1.5, 0.752], width: 0.4, height: 0.07 },
      { kind: 'tyre', panel, at: [-1.25, 0.785], width: 0.4, height: 0.07 },
    ]),
    // On the corners of the bumpers. Where exactly depends on the lights.
    ...both((s): Space => ({ kind: 'oil', panel: 'front', at: [s * oil.front[0], oil.front[1]], width: 0.22, height: 0.11 })),
    ...both((s): Space => ({ kind: 'oil', panel: 'rear', at: [s * oil.rear[0], oil.rear[1]], width: 0.22, height: 0.11 })),
  ],
});

/** What Volvo, Polestar and Lynk & Co have in common. */
const VOLVO_BODY: Omit<Own, 'badge'> = {
  door: [0.864, 0.55, 0.0],
  lean: -0.08,
  roof: [0, 1.133, -0.74],
  slope: -0.045,
  oil: { front: [0.765, 0.2], rear: [0.69, 0.575] },
};
/** MG and Wuling share a body, so everything but the badge stands in the same place. */
const MG_WULING = { door: [0.864, 0.55, -0.03], lean: -0.08, roof: [0, 1.146, -0.56], slope: -0.024, oil: { front: [0.765, 0.2], rear: [0.69, 0.425] } } satisfies Omit<Own, 'badge'>;

export const CLASS1: Class1Car[] = [
  car('mazda', 'Mazda', {
    liveries: [
      { id: 'mazda-motorsports-1', name: 'Mazda Motorsports' },
      { id: 'mazda-motorsports-2', name: 'Mazda Motorsports' },
      { id: 'mazda-motorsports-3', name: 'Mazda Motorsports' },
    ],
    door: [0.864, 0.56, 0.1],
    lean: -0.08,
    roof: [0, 1.146, -0.3],
    slope: 0,
    badge: [
      { center: [0, 0.428, 2.455], normal: [0, 0, 1], width: 0.22, height: 0.182 },
      { center: [0, 0.62, -2.2], normal: [0, 0, -1], width: 0.16, height: 0.132 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.59] },
  }),
  car('lamborghini', 'Lamborghini', {
    liveries: [
      { id: 'lamborghini-squadra-corse-1', name: 'Lamborghini Squadra Corse' },
      { id: 'lamborghini-squadra-corse-2', name: 'Lamborghini Squadra Corse' },
      { id: 'lamborghini-squadra-corse-3', name: 'Lamborghini Squadra Corse' },
      ...[1, 2].map((n) => ({ id: `minardi-motorsport-${n}`, name: 'Minardi Motorsport' })),
      ...iron('lamborghini'),
    ],
    door: [0.866, 0.55, 0.32],
    lean: -0.11,
    roof: [0, 1.146, -0.26],
    slope: -0.035,
    badge: [
      { center: [0, 0.534, 2.28], normal: [0, 0.97, 0.25], width: 0.16, height: 0.184 },
      { center: [0, 0.56, -2.198], normal: [0, 0, -1], width: 0.085, height: 0.098 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.68, 0.55] },
  }),
  car('peugeot', 'Peugeot', {
    liveries: [
      { id: 'peugeot-sport-1', name: 'Peugeot Sport' },
      { id: 'peugeot-sport-2', name: 'Peugeot Sport' },
      { id: 'peugeot-sport-3', name: 'Peugeot Sport' },
    ],
    door: [0.864, 0.55, 0.03],
    lean: -0.08,
    roof: [0, 1.146, -0.58],
    slope: -0.024,
    badge: [
      { center: [0, 0.42, 2.472], normal: [0, 0.3, 0.954], width: 0.2, height: 0.217 },
      { center: [0, 0.703, -2.178], normal: [0, 0, -1], width: 0.115, height: 0.125 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.418] },
  }),
  // Three makes on one body: only the lights and the badge differ.
  car('volvo', 'Volvo', {
    ...VOLVO_BODY,
    liveries: [
      { id: 'volvo-motorsport-1', name: 'Volvo Motorsport' },
      { id: 'volvo-motorsport-2', name: 'Volvo Motorsport' },
      { id: 'volvo-motorsport-3', name: 'Volvo Motorsport' },
      ...[1, 2].map((n) => ({ id: `artemis-racing-${n}`, name: 'Artemis Racing' })),
    ],
    badge: [
      { center: [0, 0.413, 2.5], normal: [0, 0, 1], width: 0.19, height: 0.19 },
      { center: [0, 0.745, -2.196], normal: [0, 0.2, -0.98], width: 0.13, height: 0.13 },
    ],
  }),
  car('polestar', 'Polestar', {
    ...VOLVO_BODY,
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `polestar-factory-racing-${n}`, name: 'Polestar Factory Racing' })),
      ...[1, 2].map((n) => ({ id: `palanca-negra-racing-${n}`, name: 'Palanca Negra Racing' })),
    ],
    door: [0.864, 0.55, 0.745], // Further forward than its sisters', behind the front wheel: the name fills the door.
    badge: [
      { center: [0, 0.413, 2.5], normal: [0, 0, 1], width: 0.19, height: 0.193 },
      { center: [0, 0.77, -2.188], normal: [0, 0.2, -0.98], width: 0.1, height: 0.102 },
    ],
  }),
  car('lynk-co', 'Lynk & Co', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `lynk-co-racing-${n}`, name: 'Lynk & Co Racing' })),
      ...[1, 2].map((n) => ({ id: `ctic-racing-${n}`, name: 'CTIC Racing' })),
    ],
    ...VOLVO_BODY,
    badge: [
      { center: [0, 0.415, 2.5], normal: [0, 0, 1], width: 0.44, height: 0.103 },
      { center: [0, 0.635, -2.22], normal: [0, 0, -1], width: 0.4, height: 0.094 },
    ],
  }),
  // Renault and Alpine share a body and differ in their lights and badge.
  ...(
    [
      ['renault', 'Renault', [0.105, 0.138], [1, 2, 3].map((n) => ({ id: `renault-racing-${n}`, name: 'Renault Racing' }))],
      ['alpine', 'Alpine', [0.2, 0.116], [1, 2, 3].map((n) => ({ id: `alpine-racing-${n}`, name: 'Alpine Racing' }))],
    ] as const
  ).map(([id, name, [width, height], liveries]) =>
    car(id, name, {
      liveries: [...liveries],
      door: [0.862, 0.55, 0.18],
      lean: -0.09,
      roof: [0, 1.146, -0.42],
      slope: -0.04,
      badge: [
        { center: [0, 0.462, 2.492], normal: [0, 0.35, 0.94], width, height },
        { center: [0, 0.672, -2.2], normal: [0, 0, -1], width: width * 0.85, height: height * 0.85 },
      ],
      oil: { front: [0.765, 0.2], rear: [0.7, 0.43] },
    }),
  ),
  // MG and Wuling: the same again.
  car('mg', 'MG', {
    ...MG_WULING,
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `mg-works-${n}`, name: 'MG Works' })),
      ...[1, 2].map((n) => ({ id: `hesketh-${n}`, name: 'Hesketh' })),
    ],
    badge: [
      { center: [0, 0.46, 2.488], normal: [0, 0.14, 0.99], width: 0.17, height: 0.17 },
      { center: [0, 0.63, -2.2], normal: [0, 0, -1], width: 0.13, height: 0.13 },
    ],
  }),
  car('wuling', 'Wuling', {
    ...MG_WULING,
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `wuling-racing-${n}`, name: 'Wuling Racing' })),
      ...[1, 2].map((n) => ({ id: `sugar-rush-racing-${n}`, name: 'Sugar Rush Racing' })),
    ],
    badge: [
      { center: [0, 0.46, 2.488], normal: [0, 0.14, 0.99], width: 0.25, height: 0.145 },
      { center: [0, 0.65, -2.2], normal: [0, 0, -1], width: 0.24, height: 0.139 },
    ],
  }),
  car('mercedes', 'Mercedes', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `merc-factory-motorsports-${n}`, name: 'Mercedes Factory Motorsports' })),
      ...[1, 2].map((n) => ({ id: `monarch-works-${n}`, name: 'Monarch Works' })),
    ],
    door: [0.864, 0.55, -0.03],
    lean: -0.08,
    roof: [0, 1.146, -0.56],
    slope: -0.04,
    badge: [
      { center: [0, 0.385, 2.494], normal: [0, 0, 1], width: 0.27, height: 0.27 },
      { center: [0, 0.625, -2.215], normal: [0, 0, -1], width: 0.13, height: 0.13 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.43] },
  }),
  car('jaguar', 'Jaguar', {
    liveries: [1, 2, 3].map((n) => ({ id: `jaguar-racing-${n}`, name: 'Jaguar Racing' })),
    door: [0.864, 0.56, 0.745], // Behind the front wheel: the leaping cat fills the door.
    lean: -0.08,
    roof: [0, 1.147, -0.58],
    slope: -0.007,
    badge: [
      { center: [0, 0.415, 2.468], normal: [0, 0.1, 0.995], width: 0.34, height: 0.187 },
      { center: [0, 0.732, -2.056], normal: [0, 0.27, -0.963], width: 0.3, height: 0.159 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.46] },
  }),
  car('kia', 'Kia', {
    liveries: [1, 2, 3].map((n) => ({ id: `kia-racing-${n}`, name: 'Kia Racing' })),
    door: [0.866, 0.53, -0.355], // Towards the rear of the door: the name fills the front of it.
    lean: -0.08,
    roof: [0, 1.148, -0.56],
    slope: -0.01,
    badge: [
      { center: [0, 0.63, 2.408], normal: [0, 0.8, 0.6], width: 0.27, height: 0.068 },
      { center: [0, 0.63, -2.122], normal: [0, 0.1, -0.995], width: 0.3, height: 0.075 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.578] },
  }),
  car('bmw', 'BMW', {
    liveries: [1, 2, 3].map((n) => ({ id: `bmw-works-racing-${n}`, name: 'BMW Works Racing' })),
    door: [0.876, 0.55, 0.57], // At the front of the door: the M logo fills the rest of it.
    lean: -0.09,
    roof: [0, 1.146, -0.58],
    slope: -0.014,
    badge: [
      { center: [0, 0.632, 2.424], normal: [0, 0.86, 0.51], width: 0.1, height: 0.1 },
      { center: [0, 0.745, -2.108], normal: [0, 0.05, -0.999], width: 0.125, height: 0.125 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.553] },
  }),
  car('toyota', 'Toyota', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `toyota-gazoo-racing-${n}`, name: 'Toyota Gazoo Racing' })),
      ...[1, 2].map((n) => ({ id: `insurgent-motorsport-${n}`, name: 'Insurgent Motorsport' })),
    ],
    door: [0.878, 0.55, -0.6], // Behind the door, over the hollow: the big GR fills the door.
    lean: -0.08,
    roof: [0, 1.146, -0.56],
    slope: -0.006,
    badge: [
      { center: [0, 0.508, 2.483], normal: [0, 0.57, 0.82], width: 0.17, height: 0.116 },
      { center: [0, 0.712, -2.041], normal: [0, 0.447, -0.894], width: 0.2, height: 0.136 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.575] },
  }),
  car('nissan', 'Nissan', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `nismo-${n}`, name: 'Nismo' })),
      ...[1, 2].map((n) => ({ id: `midnight-pack-${n}`, name: 'Midnight Pack' })),
    ],
    door: [0.868, 0.55, 0.55], // Behind the front wheel: the name fills the rest of the door.
    lean: -0.08,
    roof: [0, 1.146, -0.62],
    slope: -0.004,
    badge: [
      { center: [0, 0.505, 2.486], normal: [0, 0, 1], width: 0.19, height: 0.163 },
      { center: [0, 0.71, -2.112], normal: [0, 0.11, -0.994], width: 0.2, height: 0.171 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.55] },
  }),
  car('honda', 'Honda', {
    liveries: [1, 2, 3].map((n) => ({ id: `mugen-power-${n}`, name: 'Mugen Power' })),
    door: [0.864, 0.55, 0.52], // Behind the front wheel: the big names fill the rest of the door.
    lean: -0.08,
    roof: [0, 1.149, -0.54],
    slope: -0.003,
    badge: [
      { center: [0, 0.586, 2.43], normal: [0, 0.914, 0.405], width: 0.15, height: 0.125 },
      { center: [0, 0.65, -2.194], normal: [0, 0.23, -0.973], width: 0.13, height: 0.108 },
    ],
    oil: { front: [0.72, 0.405], rear: [0.69, 0.6] }, // Between the lamp and the mouth, where the Prelude GT has its own.
  }),
  // The chevrons on the nose are part of the car: the bright lines of the grille run into them.
  car('citroen', 'Citroën', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `citroen-racing-${n}`, name: 'Citroën Racing' })),
      ...[1, 2].map((n) => ({ id: `oakspeed-${n}`, name: 'Oakspeed' })),
    ],
    door: [0.864, 0.55, 0.55], // At the front of the door: the name stands behind it.
    lean: -0.09,
    roof: [0, 1.131, -0.55],
    slope: -0.01,
    badge: [{ center: [0, 0.6, -2.166], normal: [0, 0.08, -0.997], width: 0.19, height: 0.171 }],
    oil: { front: [0.765, 0.2], rear: [0.815, 0.5] },
  }),
  // In the grille stands a trident of its own. The badge is on the bonnet.
  car('maserati', 'Maserati', {
    liveries: [1, 2, 3].map((n) => ({ id: `maserati-corse-${n}`, name: 'Maserati Corse' })),
    door: [0.866, 0.55, -0.42], // At the rear of the door: the name fills the rest of it.
    lean: -0.08,
    roof: [0, 1.146, -0.58],
    slope: -0.019,
    badge: [
      { center: [0, 0.553, 2.411], normal: [0, 0.83, 0.556], width: 0.085, height: 0.13 },
      { center: [0, 0.745, -2.174], normal: [0, 0.346, -0.938], width: 0.088, height: 0.135 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.6] },
  }),
  car('alfa-romeo', 'Alfa Romeo', {
    liveries: [1, 2, 3].map((n) => ({ id: `alfa-corse-${n}`, name: 'Alfa Corse' })),
    door: [0.864, 0.56, 0.36], // Towards the front of the door: the name stands behind it.
    lean: -0.08,
    roof: [0, 1.146, -0.57],
    slope: -0.015,
    badge: [
      { center: [0, 0.535, 2.496], normal: [0, 0.09, 0.996], width: 0.15, height: 0.15 },
      { center: [0, 0.724, -2.139], normal: [0, 0.468, -0.884], width: 0.13, height: 0.13 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.5] },
  }),
  car('aston-martin', 'Aston Martin', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `aston-martin-amr-${n}`, name: 'Aston Martin AMR' })),
      ...[1, 2].map((n) => ({ id: `trident-racing-${n}`, name: 'Trident Racing' })),
    ],
    door: [0.866, 0.545, 0.235], // Towards the front of the door: the livery's wings open behind it.
    lean: -0.08,
    roof: [0, 1.144, -0.58],
    slope: -0.027,
    badge: [
      { center: [0, 0.577, 2.385], normal: [0, 0.83, 0.56], width: 0.3, height: 0.08 },
      { center: [0, 0.862, -2.162], normal: [0, -0.51, -0.86], width: 0.3, height: 0.08 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.49] },
  }),
  car('dodge-viper', 'Dodge Viper', {
    liveries: [1, 2, 3].map((n) => ({ id: `dodge-motorsports-${n}`, name: 'Dodge Motorsports' })),
    door: [0.864, 0.53, 0.48], // Behind the front wheel: the bars and the animal fill the rest of the door.
    lean: -0.08,
    roof: [0, 1.127, -0.64],
    slope: -0.028,
    badge: [
      { center: [0, 0.565, 2.324], normal: [0, 0.86, 0.5], width: 0.13, height: 0.132 },
      { center: [0, 0.888, -2.198], normal: [0, -0.55, -0.835], width: 0.09, height: 0.085 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.53] },
  }),
  car('ford', 'Ford', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `ford-performance-racing-${n}`, name: 'Ford Performance Racing' })),
      // Specials, one car each.
      { id: 'mustang-dark-horse', name: 'Mustang Dark Horse' },
      { id: 'mustang-cobra-jet', name: 'Mustang Cobra Jet' },
    ],
    door: [0.88, 0.55, 0.73], // Behind the front wheel: the Mustang fills the door.
    lean: -0.08,
    roof: [0, 1.146, -0.6],
    slope: -0.01,
    badge: [
      { center: [0, 0.632, 2.442], normal: [0, 0.82, 0.57], width: 0.21, height: 0.079 },
      { center: [0, 0.715, -2.106], normal: [0, 0.1, -0.995], width: 0.24, height: 0.09 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.505] },
  }),
  car('porsche', 'Porsche', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `porsche-motorsport-${n}`, name: 'Porsche Motorsport' })),
      ...[1, 2].map((n) => ({ id: `manthey-racing-${n}`, name: 'Manthey Racing' })),
      ...iron('porsche'),
    ],
    door: [0.864, 0.55, 0.42], // At the front of the door: the teams' names stand behind it.
    lean: -0.09,
    roof: [0, 1.146, -0.38],
    slope: -0.024,
    badge: [
      { center: [0, 0.55, 2.345], normal: [0, 0.87, 0.48], width: 0.092, height: 0.12 },
      { center: [0, 0.62, -2.202], normal: [0, 0, -1], width: 0.092, height: 0.12 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.6] },
  }),
  car('audi', 'Audi', {
    liveries: [1, 2, 3].map((n) => ({ id: `audi-sport-${n}`, name: 'Audi Sport' })),
    door: [0.866, 0.56, 0.485], // At the front of the door: the four rings fill the rest of it.
    lean: -0.1,
    roof: [0, 1.13, -0.42],
    slope: -0.02,
    badge: [
      { center: [0, 0.519, 2.32], normal: [0, 0.93, 0.367], width: 0.27, height: 0.112 },
      { center: [0, 0.73, -2.128], normal: [0, 0.2, -0.98], width: 0.25, height: 0.096 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.6] },
  }),
  car('lancia', 'Lancia', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `hf-squadra-corse-${n}`, name: 'HF Squadra Corse' })),
      ...[1, 2, 3].map((n) => ({ id: `martini-racing-${n}`, name: 'Martini Racing' })),
    ],
    door: [0.866, 0.55, 0.5], // At the front of the door: HF or Martini fills the rest of it.
    lean: -0.09,
    roof: [0, 1.146, -0.24],
    slope: -0.024,
    badge: [
      { center: [0, 0.505, 2.456], normal: [0, 0.22, 0.975], width: 0.128, height: 0.13 },
      { center: [0, 0.645, -2.108], normal: [0, 0.09, -0.996], width: 0.138, height: 0.14 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.745, 0.43] },
  }),
  car('dacia', 'Dacia', {
    liveries: [1, 2, 3].map((n) => ({ id: `dacia-racing-${n}`, name: 'Dacia Racing' })),
    door: [0.864, 0.55, 0.385], // At the front of the door, so that the maker's name fits behind it.
    lean: -0.08,
    roof: [0, 1.146, -0.6],
    slope: 0,
    badge: [
      { center: [0, 0.547, 2.442], normal: [0, 0.14, 0.99], width: 0.29, height: 0.103 },
      { center: [0, 0.706, -2.114], normal: [0, 0.33, -0.944], width: 0.2, height: 0.071 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.735, 0.43] },
  }),
  car('lotus', 'Lotus', {
    liveries: [1, 2, 3].map((n) => ({ id: `lotus-racing-${n}`, name: 'Lotus Racing' })),
    door: [0.864, 0.55, 0.53], // At the front of the door, so that the maker's name fits behind it.
    lean: -0.09,
    roof: [0, 1.146, -0.3],
    slope: -0.03,
    badge: [
      { center: [0, 0.515, 2.36], normal: [0, 0.878, 0.478], width: 0.13, height: 0.13 },
      { center: [0, 0.63, -2.204], normal: [0, 0.05, -0.999], width: 0.13, height: 0.13 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.67, 0.605] },
  }),
  car('byd', 'BYD', {
    liveries: [
      ...[1, 2, 3].map((n) => ({ id: `byd-racing-${n}`, name: 'BYD Racing' })),
      // A second team, after the one in RallyX.
      ...[1, 2].map((n) => ({ id: `red-lantern-racing-${n}`, name: 'Red Lantern Racing' })),
    ],
    door: [0.864, 0.55, 0.51], // At the front of the door, so that the maker's name fits behind it.
    lean: -0.1,
    roof: [0, 1.146, -0.24],
    slope: -0.035,
    badge: [
      { center: [0, 0.462, 2.424], normal: [0, 0.86, 0.51], width: 0.26, height: 0.066 },
      { center: [0, 0.772, -2.196], normal: [0, -0.32, -0.947], width: 0.32, height: 0.081 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.56] },
  }),
  // The F80 has its mesh on the corners, so the oil logo's space is above it, under the lamp. The shield is on the bumper and behind the front wheels.
  car('ferrari', 'Ferrari', {
    liveries: [...[1, 2, 3].map((n) => ({ id: `scuderia-ferrari-${n}`, name: 'Scuderia Ferrari Works Racing' })), ...iron('ferrari')],
    twoTone: true,
    door: [0.868, 0.58, 0.55],
    lean: -0.08,
    roof: [0, 1.146, -0.2],
    slope: -0.02,
    badge: [
      { center: [0, 0.41, 2.494], normal: [0, 0, 1], width: 0.082, height: 0.11 },
      { center: [0, 0.6, -2.178], normal: [0, 0.1, -0.995], width: 0.1, height: 0.134 },
      ...both((s) => ({ center: [s * 0.872, 0.62, 0.86] as Vec3, normal: [s, -0.08, 0] as Vec3, width: 0.09, height: 0.121 })),
    ],
    oil: { front: [0.72, 0.42], rear: [0.69, 0.592] },
  }),
  car('mclaren', 'McLaren', {
    liveries: [1, 2, 3].map((n) => ({ id: `mclaren-racing-${n}`, name: 'McLaren Racing' })),
    twoTone: true,
    door: [0.86, 0.48, 0.5], // Low in the dark door, ahead of the opening, so that the maker's name fits above it.
    lean: -0.1,
    roof: [0, 1.13, -0.44],
    slope: -0.03,
    badge: [
      { center: [0, 0.515, 2.33], normal: [0, 0.89, 0.455], width: 0.2, height: 0.114 },
      { center: [0, 0.43, -2.13], normal: [0, 0.1, -0.995], width: 0.2, height: 0.114 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.57] },
  }),
  car('cupra', 'Cupra', {
    liveries: [1, 2, 3].map((n) => ({ id: `cupra-racing-${n}`, name: 'Cupra Racing' })),
    door: [0.898, 0.545, 0.75], // At the front of the door, so that the badge has room behind it.
    lean: -0.15,
    roof: [0, 1.146, -0.46],
    slope: -0.028,
    badge: [
      { center: [0, 0.418, 2.492], normal: [0, 0, 1], width: 0.14, height: 0.111 },
      { center: [0, 0.76, -2.214], normal: [0, -0.3, -0.954], width: 0.095, height: 0.075 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.6] },
  }),
  car('mitsubishi', 'Mitsubishi', {
    liveries: [1, 2, 3].map((n) => ({ id: `mitsubishi-motorsports-${n}`, name: 'Mitsubishi Motorsports' })),
    door: [0.873, 0.465, 0.33], // Low, in front of the scoop: the maker's name stands above it.
    lean: -0.09,
    roof: [0, 1.146, -0.54],
    slope: -0.007,
    badge: [
      { center: [0, 0.517, 2.49], normal: [0, 0, 1], width: 0.19, height: 0.166 },
      { center: [0, 0.65, -2.19], normal: [0, 0.15, -0.989], width: 0.085, height: 0.074 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.56] },
  }),
  car('lexus', 'Lexus', {
    liveries: [
      { id: 'lexus-racing-1', name: 'Lexus Racing' },
      { id: 'lexus-racing-2', name: 'Lexus Racing' },
      { id: 'lexus-racing-3', name: 'Lexus Racing' },
    ],
    twoTone: true,
    door: [0.864, 0.482, 0.48],
    lean: -0.08,
    roof: [0, 1.146, -0.58],
    slope: -0.033,
    badge: [
      { center: [0, 0.585, 2.392], normal: [0, 0.946, 0.323], width: 0.17, height: 0.124 },
      { center: [0, 0.66, -2.134], normal: [0, 0, -1], width: 0.17, height: 0.124 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.5] },
  }),
  car('subaru', 'Subaru', {
    liveries: [1, 2, 3].map((n) => ({ id: `subaru-world-racing-${n}`, name: 'Subaru World Racing' })),
    twoTone: true,
    door: [0.868, 0.55, 0.42], // At the front of the door, to leave room for the stars and the name.
    lean: -0.08,
    roof: [0, 1.139, -0.46],
    slope: -0.045,
    badge: [
      { center: [0, 0.52, 2.49], normal: [0, 0, 1], width: 0.2, height: 0.11 },
      { center: [0, 0.735, -2.125], normal: [0, 0.45, -0.893], width: 0.16, height: 0.088 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.61] },
  }),
  car('volkswagen', 'Volkswagen', {
    liveries: [1, 2, 3].map((n) => ({ id: `volkswagen-motorsport-${n}`, name: 'Volkswagen Motorsport' })),
    door: [0.864, 0.55, 0.13], // Behind the badge on the door.
    lean: -0.1,
    roof: [0, 1.123, -0.42], // Behind the scoop.
    slope: -0.033,
    badge: [
      { center: [0, 0.428, 2.494], normal: [0, 0, 1], width: 0.15, height: 0.15 },
      { center: [0, 0.752, -2.196], normal: [0, 0, -1], width: 0.13, height: 0.13 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.69, 0.555] },
  }),
  car('hyundai', 'Hyundai', {
    liveries: [1, 2, 3].map((n) => ({ id: `hyundai-n-motorsport-${n}`, name: 'Hyundai N Motorsport' })),
    door: [0.866, 0.55, 0.38], // At the front of the door, to leave room for the N.
    lean: -0.08,
    roof: [0, 1.146, -0.5],
    slope: -0.02,
    badge: [
      { center: [0, 0.586, 2.386], normal: [0, 0.89, 0.456], width: 0.2, height: 0.1125 },
      { center: [0, 0.568, -2.2], normal: [0, 0, -1], width: 0.18, height: 0.101 },
    ],
    oil: { front: [0.765, 0.2], rear: [0.7, 0.568] },
  }),
];

/** Two colours for each car to start with, after the pictures the cars were drawn from. */
export const CLASS1_COLOURS: Record<Class1Id, [string, string]> = { mazda: ['#1f55b5', '#e9e7e0'], lamborghini: ['#6fae1c', '#16181b'], peugeot: ['#1c2f63', '#e9e7e0'], volvo: ['#1b57a6', '#16181b'], polestar: ['#d3d6d8', '#16181b'], 'lynk-co': ['#2a86ee', '#0a1a3a'], renault: ['#f2b705', '#16181b'], alpine: ['#1673c9', '#e9e7e0'], mg: ['#1b57bd', '#f5f5f3'], wuling: ['#1fa893', '#e9e7e0'], mercedes: ['#e4501c', '#16181b'], jaguar: ['#12707a', '#16181b'], kia: ['#b5121f', '#16181b'], bmw: ['#1b3a8f', '#16181b'], toyota: ['#c3131f', '#16181b'], nissan: ['#1f56a8', '#16181b'], honda: ['#d3202a', '#16181b'], citroen: ['#eceae4', '#3c5f8f'], maserati: ['#1c3fae', '#16181b'], 'alfa-romeo': ['#a3101c', '#16181b'], 'aston-martin': ['#15506e', '#16181b'], 'dodge-viper': ['#b4b8bd', '#16181b'], ford: ['#1c4fb0', '#16181b'], porsche: ['#e3e6e8', '#1d6fc4'], audi: ['#12306b', '#16181b'], lancia: ['#2a86c8', '#16181b'], dacia: ['#b3191f', '#16181b'], lotus: ['#e0601a', '#16181b'], byd: ['#a8112a', '#16181b'], ferrari: ['#c3131f', '#16181b'], mclaren: ['#f08a1c', '#16181b'], cupra: ['#2b3a5e', '#16181b'], mitsubishi: ['#c01a20', '#16181b'], lexus: ['#6d9a94', '#16181b'], subaru: ['#1c48c4', '#16181b'], volkswagen: ['#1a4bc4', '#16181b'], hyundai: ['#a3c1e0', '#16181b'] };
