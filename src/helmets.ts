import { type LiveryLayout, liveryLayout } from 'race-manager-3d-engine/render';
import type { HelmetColours } from './helmetColours';

/**
 * The paint of the driver's helmet, the one in every open LMP900 car. It works like a car's livery: one template with five
 * panels, laid on `Helmet` by the engine's shader. A helmet belongs to a driver, so any open car can wear any of them.
 */
type Vec3 = [number, number, number];

/** The box round the helmet (m), and its middle on the ground seen from the middle of the helmet, which is what `Seat` in the cars points at. */
export const HELMET_BOX = { length: 0.36, width: 0.3, height: 0.32 };
const FOOT: Vec3 = [0, -0.16, 0];

/** The template for a helmet whose middle is at `at` in its model. Every painting fits everywhere: only the place moves. */
export function helmetLayout(at: Vec3 = [0, 0, 0]): LiveryLayout {
  const layout = liveryLayout(HELMET_BOX);
  const HINTS: Partial<Record<string, string>> = { top: 'FRONT →', front: 'the face', rear: 'from behind' };
  const along = (axis: readonly number[]) => axis.reduce((s, a, k) => s + a * (at[k] + FOOT[k]), 0);
  return { ...layout, panels: layout.panels.map((p) => ({ ...p, hint: HINTS[p.id] ?? p.hint, u0: p.u0 + along(p.uAxis), v0: p.v0 + along(p.vAxis) })) };
}

export interface HelmetPaint {
  /** Its file in `liveries/helmets/`. */
  id: string;
  name: string;
  /** Its own colours, if a driver can take others on joining another team. Then `liveries/helmets/maps/` has its colour map. */
  colours?: HelmetColours;
}
/** After Luke's sheet of helmets (December 2026). Sponsors stay out, as on the cars, but for Dovi's: Suomy's ovals are part of that design. */
export const HELMETS: HelmetPaint[] = [
  { id: 'senna', name: 'Senna' },
  { id: 'hunt', name: 'James Hunt' },
  { id: 'glass-ant', name: 'Stained-glass ant' },
  { id: 'red-ant', name: 'Black and red ant' },
  { id: 'dovi', name: 'Dovi' },
  // For Luke's fictional drivers: own designs, painted by `npm run helmets`. Where the colours are the design, they stay.
  { id: 'night-heron', name: 'Night Heron', colours: ['#142a5c', '#dfe6ee', '#f2cf7a', '#081230'] },
  { id: 'maze', name: 'Maze', colours: ['#17181b', '#f4f4f0', '#b6f000', '#08080a'] },
  { id: 'shard', name: 'Shard', colours: ['#c4122a', '#f7f4ee', '#d8a53c', '#4a0612'] },
  { id: 'big-letter', name: 'Big Letter', colours: ['#0f5a63', '#f7efe0', '#ff6a2b', '#083840'] },
  { id: 'sundown', name: 'Sundown' },
  { id: 'firebird', name: 'Firebird', colours: ['#a3171c', '#ffc93c', '#f2641e', '#3d070d'] },
  { id: 'koi', name: 'Koi' },
  { id: 'cobra', name: 'Cobra', colours: ['#0f8a55', '#f3ecd0', '#ffcf2e', '#04291f'] },
  { id: 'stag-beetle', name: 'Stag Beetle', colours: ['#17a05a', '#6b2fb5', '#c8ffe0', '#0b0d14'] },
  { id: 'moth', name: 'Moth', colours: ['#ece0c8', '#b98a5e', '#e08a3c', '#3b2a26'] },
  { id: 'riviera', name: 'Riviera', colours: ['#fbfaf5', '#5fb4e0', '#ff6f5e', '#14284f'] },
  { id: 'mustard-line', name: 'Mustard Line', colours: ['#17402f', '#dba520', '#f4ead0', '#0a2219'] },
  { id: 'cassette', name: 'Cassette', colours: ['#f6ecd6', '#17a398', '#ff4f8b', '#2a1f4f'] },
  { id: 'old-guard', name: 'Old Guard', colours: ['#f1e8d3', '#7a1528', '#c79a45', '#3a2018'] },
  { id: 'dazzle', name: 'Dazzle', colours: ['#f4f3ee', '#17181c', '#e0301e', '#0c0d10'] },
  { id: 'woodblock', name: 'Woodblock', colours: ['#f3ead6', '#24508a', '#d63a2a', '#122545'] },
  { id: 'kente', name: 'Kente' },
  { id: 'contour', name: 'Contour', colours: ['#59603a', '#d98a4e', '#f4e8cf', '#33381f'] },
  { id: 'azulejo', name: 'Azulejo' },
  { id: 'ultraviolet', name: 'Ultraviolet', colours: ['#1c1230', '#7a2cf0', '#f7f2ff', '#0b0716'] },
  { id: 'glacier', name: 'Glacier', colours: ['#a9dcee', '#2f8fc0', '#f6fdff', '#26394a'] },
  { id: 'lightning-rod', name: 'Lightning Rod', colours: ['#34373d', '#ffd91f', '#fff6c2', '#121317'] },
  { id: 'half-and-half', name: 'Half and Half', colours: ['#1b1d20', '#7fe3c0', '#ff6a4d', '#0f3b35'] },
  { id: 'signal', name: 'Signal', colours: ['#0f1013', '#ff6a13', '#ffe2b8', '#2a2d34'] },
  { id: 'marigold', name: 'Marigold' },
  { id: 'tiger-shark', name: 'Tiger Shark', colours: ['#7c8a92', '#d3222a', '#f6f3ea', '#17191d'] },
  { id: 'ace', name: 'Ace', colours: ['#aab2b8', '#c8202b', '#fbf5e4', '#1e2227'] },
  { id: 'hot-rod', name: 'Hot Rod', colours: ['#141518', '#ffe08a', '#4fb8ea', '#e33a17'] },
  { id: 'quicksilver', name: 'Quicksilver', colours: ['#1f8fe0', '#3a1fa8', '#f7fafc', '#27303c'] },
  { id: 'pinstriper', name: 'Pinstriper', colours: ['#5a0f26', '#f3dfb4', '#3fc4b4', '#22040e'] },
  { id: 'oni', name: 'Oni', colours: ['#b8161c', '#e9b43c', '#f7edd6', '#120c0e'] },
  { id: 'kabuto', name: 'Kabuto', colours: ['#24262e', '#2f6fb8', '#e4b34a', '#0a0a0d'] },
  { id: 'kitsune', name: 'Kitsune', colours: ['#f8f3e9', '#d3212d', '#dfa63a', '#241a1e'] },
  { id: 'luchador', name: 'Luchador', colours: ['#1f47b8', '#ffcf2a', '#f8f5ee', '#0d163f'] },
  { id: 'ronin', name: 'Ronin', colours: ['#f4efe2', '#d3271f', '#bdb6a6', '#141216'] },
  { id: 'hanami', name: 'Hanami' },
  { id: 'enso', name: 'Enso', colours: ['#f2ede1', '#18171b', '#c9962f', '#a89c84'] },
  { id: 'paper-crane', name: 'Paper Crane', colours: ['#e4573d', '#fdf6ea', '#ffb27a', '#7d1f2c'] },
  { id: 'nimbus', name: 'Nimbus', colours: ['#7f8fe6', '#fdf5ec', '#ffb54a', '#2c2a70'] },
  { id: 'kraken', name: 'Kraken', colours: ['#0f5e6b', '#ee6a2c', '#ffdcae', '#05202a'] },
  { id: 'gold-dragon', name: 'Gold Dragon', colours: ['#bd141c', '#edb63e', '#fff0b8', '#43060b'] },
  { id: 'botanica', name: 'Botanica', colours: ['#f7f2e5', '#43162e', '#ef6d68', '#ddd0b6'] },
  { id: 'jungle-cat', name: 'Jungle Cat' },
  { id: 'crosscut', name: 'Crosscut', colours: ['#f7f7f4', '#17181b', '#e5251f', '#4a4d53'] },
  { id: 'blueprint', name: 'Blueprint', colours: ['#1c55a8', '#f0f6ff', '#ffb93c', '#123c7d'] },
];
