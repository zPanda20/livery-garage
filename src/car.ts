import { RALLY_CAR_LAYOUT, type CarSpec, type PlateSpot } from 'race-manager-3d-engine/render';

/** RallyX's livery template, 2048 x 1024 with five panels. Changing it would break every painted livery. */
export const LAYOUT = RALLY_CAR_LAYOUT;

const door = (side: 1 | -1): PlateSpot => ({ name: side === 1 ? 'left' : 'right', center: [side * 0.8565, 0.505, -0.31], normal: [side, 0.039, 0], up: [0, 1, 0], width: 0.5 });

/** What the engine needs to know about assets/gt3.glb. A game that uses the car needs the same. */
export const GT3: CarSpec = {
  livery: { Paint: 1, Paint2: 2 },
  layout: LAYOUT,
  plates: [door(1), door(-1), { name: 'roof', center: [0, 1.176, -0.6], normal: [0, 1, -0.095], up: [0, 0, 1], width: 0.5 }],
  lamps: { Headlight: { color: '#fff1cf', strength: 1 }, Taillight: { color: '#ff2a2a', strength: 1.5 } },
};
