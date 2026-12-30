import type { Detail, Node } from '../car/mesh';
import type { TrophyId } from '../../src/trophies';
import { indianapolis } from './indianapolis';
import { leMans } from './leMans';
import { monaco } from './monaco';

/** The trophies of the Triple Crown, each with a light version for far away. */
export const trophies: Record<TrophyId, (detail: Detail) => Node[]> = { monaco, 'le-mans': leMans, 'indy-500': indianapolis };
