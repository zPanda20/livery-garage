import type { SingleSeaterId } from '../../../src/singleSeater';
import type { Detail, Node } from '../mesh';
import { EARLY_2000S, early2000s } from './early2000s';
import { early90s } from './early90s';
import { EARLY_90S, LATE_90S, type Era } from './eras';
import { late90s } from './late90s';

export const singleSeater: Record<SingleSeaterId, (detail: Detail) => Node[]> = { 'early-90s': early90s, 'late-90s': late90s, 'early-2000s': early2000s };
/** The size and the wheels that each car has to have. */
export const ERAS: Record<SingleSeaterId, Pick<Era, 'size' | 'front' | 'rear'>> = { 'early-90s': EARLY_90S, 'late-90s': LATE_90S, 'early-2000s': EARLY_2000S };
