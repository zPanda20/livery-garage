import { type LiveryBox, liveryLayout } from 'race-manager-3d-engine/render';

/** The box every Hypercar's livery covers: the size of the LMP1 cars'. On its own, so that the scripts can read it without the cars' list. */
export const HYPERCAR_BOX: LiveryBox = { length: 5.2, width: 2, height: 1.2 };
export const HYPERCAR_LAYOUT = liveryLayout(HYPERCAR_BOX);
