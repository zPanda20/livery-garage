import type { CarSpec, PlateSpot } from 'race-manager-3d-engine/render';
import type { FactoryLivery, SeriesCar } from './series';
import { PAINT_FROM, STOCK_BOX, STOCK_LAYOUT } from './stockWheel';

/**
 * The Stock Cars: for ovals, in the style of NASCAR's fourth generation (about 1992 to 2007) with the faces of today's cars. All
 * share one body, one chassis and one wheel. Only the face, the lamps, the name on the nose and the badge differ.
 */
export { STOCK_BOX, STOCK_LAYOUT };

export type StockId = 'chevrolet' | 'ford' | 'dodge' | 'toyota' | 'honda' | 'nissan' | 'hyundai' | 'bmw' | 'cadillac' | 'lexus';
export type StockCar = SeriesCar<StockId>;
type Vec3 = [number, number, number];

/** Big numbers without a plate: on both doors, and on the roof to be read from the car's left. The body is the same on every car, so they are too. */
const NUMBERS: PlateSpot[] = [
  ...([1, -1] as const).map((s): PlateSpot => ({ name: s === 1 ? 'left' : 'right', center: [s * 0.93, 0.462, 0.1], normal: [s, 0.12, 0], up: [0, 1, 0], width: 1.05 })),
  { name: 'roof', center: [0, 1.212, -0.32], normal: [0, 1, 0], up: [-1, 0, 0], width: 1.18 },
];
/**
 * One team's liveries: `<id>-1.webp` and on, in `liveries/stock-car/`. There is an entry for each car, with the style of its race
 * numbers (Luke: every team has its own) and its two colours under the painting.
 */
export const team = (id: string, name: string, cars: Pick<FactoryLivery, 'race' | 'number' | 'colours' | 'oneOff'>[]): StockCar['liveries'] => cars.map((own, i) => ({ id: `${id}-${i + 1}`, name, ...own }));
const car = (id: StockId, name: string, badge: { nose: [width: number, height: number]; tail: [width: number, height: number]; y?: number }, liveries: StockCar['liveries'] = []): StockCar => {
  const spec: CarSpec = {
    livery: { Paint: 1, Paint2: 2, Wheel: 2 },
    plates: NUMBERS,
    lamps: { Headlight: { color: '#fff4dc', strength: 1 }, Taillight: { color: '#ff2a2a', strength: 1.3 } },
  };
  const y = badge.y ?? 0.648;
  const spots: [Vec3, Vec3, [number, number]][] = [
    [[0, 0.567, 2.2], [0, 0.92, 0.391], badge.nose],
    [[0, y, -2.52 + ((y - 0.548) * 0.1) / 0.16 - 0.007], [0, 0.53, -0.848], badge.tail],
  ];
  // Partners' logos are not decided for these cars.
  return { id, name, liveries, spaces: [], twoTone: true, bigNumbers: true, paintFrom: PAINT_FROM, spec: { ...spec, layout: STOCK_LAYOUT }, badge: spots.map(([center, normal, [width, height]]) => ({ center, normal, width, height })) };
};

/** Ford Performance Racing's three colours. */
const [WHITE, BLUE, NAVY] = ['#f4f5f6', '#0f4bd6', '#0c1b47'];

/** Dodge Motorsports: red Demon, purple Hellcat, blue mammoth, and the black Viper with red trim. Dodge never races with 24 (Luke). */
const DODGE_MOTORSPORTS = ([['9', '#d3121f', '#131416'], ['19', '#6a1fb0', '#131416'], ['43', '#0a63d8', '#131416'], ['10', '#d3121f', '#f3f3f1']] as const).map(
  ([race, colour, outline]): Pick<FactoryLivery, 'race' | 'number' | 'colours'> => ({ race, number: { design: 'charger', colour, outline }, colours: race === '10' ? ['#131416', colour] : [colour, '#131416'] }),
);

/** Silver Bullet Racing's band and numbers: red, blue, black, and red again with white numbers. */
const SILVER_BULLET = ([['40', '#d0202e', '#ffffff', '#121316'], ['41', '#1b4fa0', '#ffffff', '#121316'], ['42', '#121316', '#ffffff', '#5a636a'], ['14', '#ffffff', '#d0202e', '#121316']] as const).map(
  ([race, colour, outline, shadow]): Pick<FactoryLivery, 'race' | 'number' | 'colours'> => ({ race, number: { design: 'slab', colour, outline, shadow }, colours: ['#a3acb2', colour === '#ffffff' ? outline : colour] }),
);

/** Hornet Sports, Chevrolet's factory team: a white and a yellow car, then a black and a yellow one with Corvette Racing's skull. */
const HORNET: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '27', number: { design: 'stinger', colour: '#f8c70c', outline: '#17181b', rim: '#ffffff' }, colours: ['#eff0ef', '#f8c70c'] },
  { race: '28', number: { design: 'stinger', colour: '#17181b', outline: '#ffffff', rim: '#17181b' }, colours: ['#f8c70c', '#1d1f22'] },
  { race: '3', number: { design: 'stinger', colour: '#f8c70c', outline: '#17181b', rim: '#f8c70c' }, colours: ['#17181b', '#f8c70c'] },
  { race: '63', number: { design: 'stinger', colour: '#ffffff', outline: '#17181b', rim: '#c3c8cc' }, colours: ['#f8c70c', '#17181b'] },
];

/** 23XI Racing for Jordan: two cars for each of its three numbers. The second is a one-off that appears often (Luke). */
const TWENTY_THREE_XI: Pick<FactoryLivery, 'race' | 'number' | 'colours' | 'oneOff'>[] = [
  { race: '23', number: { design: 'flight', colour: '#121315', outline: '#ffffff' }, colours: ['#d11f2b', '#121315'] },
  { race: '23', number: { design: 'flight', colour: '#ffffff', outline: '#d11f2b' }, colours: ['#1a1b1e', '#d11f2b'], oneOff: 'often' },
  { race: '45', number: { design: 'flight', colour: '#ffffff', outline: '#121315' }, colours: ['#6fb1de', '#121315'] },
  { race: '45', number: { design: 'flight', colour: '#121315', outline: '#ffffff', rim: '#121315' }, colours: ['#f3f3f1', '#121315'], oneOff: 'often' },
  { race: '67', number: { design: 'flight', colour: '#ffffff', outline: '#14122b', rim: '#8a35e0' }, colours: ['#14122b', '#8a35e0'] },
  { race: '67', number: { design: 'flight', colour: '#d11f2b', outline: '#ffffff' }, colours: ['#a9adb3', '#121315'], oneOff: 'often' },
];

/** Mobil 1 Racing: a navy and a white car. */
const MOBIL_1: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '12', number: { design: 'round', colour: '#ffffff', outline: '#0c1f4f', rim: '#e40010' }, colours: ['#0c1f4f', '#e40010'] },
  { race: '15', number: { design: 'round', colour: '#0c1f4f', outline: '#ffffff', rim: '#e40010' }, colours: ['#f3f4f5', '#0c1f4f'] },
];

/** Lexus Racing's cars: an orange, a black and a white one, and one that is orange in front and black behind. */
const LEXUS_RACING = ([['22', '#141518', '#f4f4f1', '#ff6414', '#ff6414', '#f4f4f1'], ['37', '#f4f4f1', '#141518', undefined, '#141518', '#ff6414'], ['39', '#ff6414', '#141518', '#f4f4f1', '#f4f4f1', '#141518'], ['50', '#f4f4f1', '#141518', '#ff6414', '#ff6414', '#141518']] as const).map(
  ([race, colour, outline, rim, ...colours]): Pick<FactoryLivery, 'race' | 'number' | 'colours'> => ({ race, number: { design: 'spindle', colour, outline, rim }, colours }),
);

/** Nismo: a blue and a white car, one after the R390 GT1 and one after the Calsonic Skyline. */
const NISMO: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '32', number: { design: 'nismo', colour: '#f3f3f1', outline: '#131418', rim: '#cf1026' }, colours: ['#1a50b8', '#cf1026'] },
  { race: '33', number: { design: 'nismo', colour: '#1a50b8', outline: '#f3f3f1', rim: '#cf1026' }, colours: ['#f3f3f1', '#1a50b8'] },
  { race: '46', number: { design: 'nismo', colour: '#1b2480', outline: '#f3f3f1', rim: '#cf1026' }, colours: ['#f3f3f1', '#cf1026'] },
  { race: '47', number: { design: 'nismo', colour: '#f3f3f1', outline: '#0c1b52', rim: '#f47a1c' }, colours: ['#1a6ae0', '#f47a1c'] },
];

/** Chaparral: white flames, blue flames, then the two Konica Minolta cars. */
const CHAPARRAL = ([['66', '#111215', '#f4f5f5', '#4fb6e6', '#111215', '#f4f5f5'], ['65', '#111215', '#122a88', '#f4f5f5', '#111215', '#4a86ea'], ['68', '#f4f5f5', '#111215', '#4fb6e6', '#4fb6e6', '#111215'], ['6', '#f4f5f5', '#111215', '#4fb6e6', '#4fb6e6', '#111215']] as const).map(
  ([race, main, second, colour, outline, shadow]): Pick<FactoryLivery, 'race' | 'number' | 'colours'> => ({ race, number: { design: 'chaparral', colour, outline, shadow }, colours: [main, second] }),
);

/** Mustang Cobra Jet: car 1 grey-blue, white and red, car 2 red, white and black, after the team's cars 1 and 2 in RallyX. */
const COBRA_JET: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '60', number: { design: 'cobra', colour: '#1f3a8f', outline: '#ffffff', rim: '#141518' }, colours: ['#7c96a3', '#c4202e'] },
  { race: '72', number: { design: 'cobra', colour: '#141518', outline: '#ffffff', rim: '#d8261f' }, colours: ['#d8261f', '#141518'] },
];

/** Mugen Power, Honda's factory team: the three colours, Autobacs, the Japanese lettering, and the eagle. Numbers like Honda's HRC lettering. */
const MUGEN_POWER: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '5', number: { design: 'hrc', colour: '#f5f4f0', outline: '#141519', rim: '#b49b62' }, colours: ['#c91f22', '#b49b62'] },
  { race: '16', number: { design: 'hrc', colour: '#f5f4f0', outline: '#141519', rim: '#ee5a14' }, colours: ['#141519', '#ee5a14'] },
  { race: '30', number: { design: 'hrc', colour: '#f5f4f0', outline: '#141519', rim: '#b49b62' }, colours: ['#c91f22', '#f5f4f0'] },
  { race: '55', number: { design: 'hrc', colour: '#c91f22', outline: '#f5f4f0', rim: '#141519' }, colours: ['#f5f4f0', '#141519'] },
];

/** Hyundai N Motorsport: white with torn red, black pixels over sky blue, navy and red waves, slanted stripes. */
const HYUNDAI_N: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '26', number: { design: 'wave', colour: '#ffffff', outline: '#14264a', shadow: '#14264a' }, colours: ['#f3f5f7', '#e2231a'] },
  { race: '73', number: { design: 'wave', colour: '#ffffff', outline: '#15171b', shadow: '#e2231a' }, colours: ['#a3c4e0', '#15171b'] },
  { race: '74', number: { design: 'wave', colour: '#ffffff', outline: '#14264a', shadow: '#e2231a' }, colours: ['#a3c4e0', '#14264a'] },
  { race: '89', number: { design: 'wave', colour: '#ffffff', outline: '#14264a', shadow: '#14264a' }, colours: ['#a3c4e0', '#14264a'] },
];

/** Shadow Racing: a black car with white stripes, and the inverse. */
const SHADOW: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '70', number: { design: 'stripes', colour: '#f3f4f5', outline: '#111214', shadow: '#8d979f' }, colours: ['#111214', '#f3f4f5'] },
  { race: '71', number: { design: 'stripes', colour: '#111214', outline: '#f3f4f5', shadow: '#8d979f' }, colours: ['#f3f4f5', '#111214'] },
];

/** Jägermeister Racing: an orange and a black car, with the numbers of the team's cars 1 and 2 in RallyX. */
const JAEGERMEISTER: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '76', number: { design: 'fraktur', colour: '#121314', outline: '#f4efe2' }, colours: ['#f37021', '#121314'] },
  { race: '77', number: { design: 'fraktur', colour: '#f37021', outline: '#f4efe2' }, colours: ['#121314', '#f37021'] },
];

/** Oakspeed: a brown car with an amber front, and the inverse. */
const OAKSPEED: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '51', number: { design: 'varsity', colour: '#f2b744', outline: '#2b1c17', rim: '#f4e8cf' }, colours: ['#4a3630', '#f2b744'] },
  { race: '52', number: { design: 'varsity', colour: '#4a3630', outline: '#f4e8cf', rim: '#4a3630' }, colours: ['#f2b744', '#4a3630'] },
];

/** Raven Shadows: ember that burns out to black, and the inverse, with the numbers of the team's cars 1 and 2 in RallyX. */
const RAVEN_SHADOWS: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '13', number: { design: 'raven', colour: '#ffffff', outline: '#0d0708', rim: '#ff2a08' }, colours: ['#ff2a08', '#0d0708'] },
  { race: '80', number: { design: 'raven', colour: '#ff2a08', outline: '#0d0708', rim: '#ffffff' }, colours: ['#140a0b', '#ff2a08'] },
];

/** Ironmile Racing: silver over black, and the inverse. */
const IRONMILE: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '8', number: { design: 'ironmile', colour: '#ffffff', outline: '#c9202f', rim: '#111318' }, colours: ['#bdc4cd', '#111318'] },
  { race: '88', number: { design: 'ironmile', colour: '#111318', outline: '#ffffff', rim: '#c9202f' }, colours: ['#111318', '#bdc4cd'] },
];

/** BMW Works Racing: white cars, told apart by the colour that leads: red, blue, black, dark blue. */
const BMW_WORKS = ([['7', '#e22718'], ['25', '#0a6dc2'], ['36', '#141519'], ['56', '#0b3a78']] as const).map(
  ([race, lead]): Pick<FactoryLivery, 'race' | 'number' | 'colours'> => ({ race, number: { design: 'works', colour: '#141519', outline: '#f5f5f3', rim: race === '36' ? '#0a6dc2' : lead }, colours: ['#f5f5f3', lead] }),
);

/** Cadillac Racing: a gold, a silver and a black and red car, and the Blackwing edition, black on black. */
const CADILLAC_RACING: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '1', number: { design: 'crest', colour: '#131418', outline: '#f4f4f2', rim: '#131418' }, colours: ['#e8ab17', '#131418'] },
  { race: '4', number: { design: 'crest', colour: '#1b45ad', outline: '#f4f4f2', rim: '#131418' }, colours: ['#bcc2c7', '#1b45ad'] },
  { race: '21', number: { design: 'crest', colour: '#f4f4f2', outline: '#131418', rim: '#bd1429' }, colours: ['#131418', '#bd1429'] },
  { race: '35', number: { design: 'crest', colour: '#bcc2c7', outline: '#0b0c0f', rim: '#5d6167' }, colours: ['#131418', '#0b0c0f'] },
];

/** Copperline Racing, Oakley Racing before: a copper and a navy car, after the team's cars 1 and 2 in RallyX. */
const COPPERLINE: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '92', number: { design: 'copperline', colour: '#f5f3ee', outline: '#1b2c52', inline: '#bf6634' }, colours: ['#bf6634', '#1b2c52'] },
  { race: '93', number: { design: 'copperline', colour: '#f5f3ee', outline: '#bf6634', inline: '#1b2c52' }, colours: ['#1b2c52', '#bf6634'] },
];

/** Escudería Grifo: a navy car with a cream sash, and a cream one with a navy tail, after the team's cars 1 and 2 in RallyX. */
const ESCUDERIA_GRIFO: Pick<FactoryLivery, 'race' | 'number' | 'colours'>[] = [
  { race: '31', number: { design: 'grifo', colour: '#14296b', outline: '#f2b632' }, colours: ['#14296b', '#f2b632'] },
  { race: '34', number: { design: 'grifo', colour: '#f2b632', outline: '#14296b' }, colours: ['#f9f6ef', '#14296b'] },
];

export const STOCK: StockCar[] = [
  car('chevrolet', 'Chevrolet Camaro', { nose: [0.3, 0.101], tail: [0.26, 0.087] }, [...team('hornet-sports-stock-car', 'Hornet Sports', HORNET), ...team('chaparral-stock-car', 'Chaparral', CHAPARRAL), ...team('ironmile-stock-car', 'Ironmile Racing', IRONMILE)]),
  car('ford', 'Ford Mustang', { nose: [0.26, 0.098], tail: [0.24, 0.091] }, [...team('ford-performance-stock-car', 'Ford Performance Racing', [
    { race: '2', number: { design: 'mustang', colour: WHITE, outline: NAVY }, colours: [BLUE, NAVY] },
    { race: '17', number: { design: 'mustang', colour: NAVY, outline: WHITE, rim: BLUE }, colours: [WHITE, BLUE] },
    { race: '38', number: { design: 'mustang', colour: WHITE, outline: BLUE }, colours: [NAVY, BLUE] },
    { race: '64', number: { design: 'mustang', colour: WHITE, outline: BLUE }, colours: [NAVY, WHITE] },
  ]), ...team('mobil-1-racing', 'Mobil 1 Racing', MOBIL_1), ...team('mustang-cobra-jet-stock-car', 'Mustang Cobra Jet', COBRA_JET)]),
  car('dodge', 'Dodge Charger', { nose: [0.5, 0.0894], tail: [0.42, 0.0751], y: 0.668 }, [...team('dodge-motorsports', 'Dodge Motorsports', DODGE_MOTORSPORTS), ...team('silver-bullet-stock-car', 'Silver Bullet Racing', SILVER_BULLET)]),
  car('toyota', 'Toyota Camry', { nose: [0.19, 0.129], tail: [0.17, 0.1155] }, [...team('toyota-gazoo-racing', 'Toyota Gazoo Racing', [
    { race: '18', number: { design: 'gazoo', colour: '#f4f4f2', last: '#cf1220', outline: '#141519', rim: '#f4f4f2' }, colours: ['#141519', '#cf1220'] },
    { race: '20', number: { design: 'gazoo', colour: '#f4f4f2', last: '#141519', outline: '#cf1220', rim: '#f4f4f2' }, colours: ['#cf1220', '#f4f4f2'] },
    { race: '54', number: { design: 'gazoo', colour: '#141519', last: '#cf1220', outline: '#f4f4f2', rim: '#141519' }, colours: ['#f4f4f2', '#141519'] },
    { race: '11', number: { design: 'gazoo', colour: '#141519', last: '#cf1220', outline: '#f4f4f2', rim: '#141519' }, colours: ['#7f868b', '#141519'] },
  ]), ...team('23xi-racing-stock-car', '23XI Racing', TWENTY_THREE_XI)]),
  car('honda', 'Honda Accord', { nose: [0.156, 0.13], tail: [0.12, 0.1] }, [...team('mugen-power-stock-car', 'Mugen Power', MUGEN_POWER), ...team('copperline-stock-car', 'Copperline Racing', COPPERLINE)]),
  car('nissan', 'Nissan Z', { nose: [0.17, 0.1454], tail: [0.13, 0.1112] }, [...team('nismo-stock-car', 'Nismo', NISMO), ...team('raven-shadows-stock-car', 'Raven Shadows', RAVEN_SHADOWS)]),
  car('hyundai', 'Hyundai Ioniq 6', { nose: [0.22, 0.1238], tail: [0.15, 0.0844] }, [...team('hyundai-n-stock-car', 'Hyundai N Motorsport', HYUNDAI_N), ...team('shadow-racing-stock-car', 'Shadow Racing', SHADOW)]),
  car('bmw', 'BMW M4', { nose: [0.14, 0.14], tail: [0.13, 0.13] }, [...team('bmw-works-stock-car', 'BMW Works Racing', BMW_WORKS), ...team('jagermeister-racing-stock-car', 'Jägermeister Racing', JAEGERMEISTER)]),
  car('cadillac', 'Cadillac CT5', { nose: [0.25, 0.094], tail: [0.27, 0.102] }, [...team('cadillac-racing', 'Cadillac Racing', CADILLAC_RACING), ...team('escuderia-grifo-stock-car', 'Escudería Grifo', ESCUDERIA_GRIFO)]),
  car('lexus', 'Lexus RC', { nose: [0.19, 0.1395], tail: [0.17, 0.1248] }, [...team('lexus-racing-stock-car', 'Lexus Racing', LEXUS_RACING), ...team('oakspeed-stock-car', 'Oakspeed', OAKSPEED)]),
];

/** Two colours for each car to start with: the body, then the wheels, the spoiler and the strip under the nose. */
export const STOCK_COLOURS: Record<StockId, [string, string]> = {
  chevrolet: ['#c8202a', '#1b1c1f'],
  ford: ['#1f57b0', '#1b1c1f'],
  dodge: ['#eaa41c', '#1b1c1f'],
  toyota: ['#5f6d7a', '#1b1c1f'],
  honda: ['#3b84b5', '#1b1c1f'],
  nissan: ['#d9601c', '#1b1c1f'],
  hyundai: ['#8a6f52', '#1b1c1f'],
  bmw: ['#1f6a48', '#1b1c1f'],
  cadillac: ['#5c1f33', '#1b1c1f'],
  lexus: ['#3a3fae', '#1b1c1f'],
};
