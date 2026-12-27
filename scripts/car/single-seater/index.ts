import type { SingleSeaterId } from '../../../src/singleSeater';
import type { Detail, Node } from '../mesh';
import { early90s } from './early90s';
import { EARLY_90S, LATE_2000S, type Era } from './eras';
import { late2000s } from './late2000s';

export const singleSeater: Record<SingleSeaterId, (detail: Detail) => Node[]> = {
  'early-90s': early90s,
  'late-2000s': late2000s,
};
/** The size and the wheels that each car has to have. */
export const ERAS: Record<SingleSeaterId, Pick<Era, 'size' | 'front' | 'rear'>> = {
  'early-90s': EARLY_90S,
  'late-2000s': LATE_2000S,
};
