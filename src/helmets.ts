import { type LiveryLayout, liveryLayout } from 'race-manager-3d-engine/render';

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
}
/** After Luke's sheet of helmets (December 2026). Sponsors stay out, as on the cars, but for Dovi's: Suomy's ovals are part of that design. */
export const HELMETS: HelmetPaint[] = [
  { id: 'senna', name: 'Senna' },
  { id: 'hunt', name: 'James Hunt' },
  { id: 'glass-ant', name: 'Stained-glass ant' },
  { id: 'red-ant', name: 'Black and red ant' },
  { id: 'dovi', name: 'Dovi' },
];
