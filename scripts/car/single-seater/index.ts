import type { SingleSeaterId } from '../../../src/singleSeater';
import type { Detail, Node } from '../mesh';
import { EARLY_2000S, early2000s } from './early2000s';
import { early2010s, early2010sFin } from './early2010s';
import { early2020s } from './early2020s';
import { early90s } from './early90s';
import { EARLY_2010S, EARLY_2020S, EARLY_90S, LATE_2000S, LATE_2010S, LATE_2020S, LATE_90S, type Era } from './eras';
import { late2000s } from './late2000s';
import { late2010s } from './late2010s';
import { late2020s } from './late2020s';
import { late90s } from './late90s';

export const singleSeater: Record<SingleSeaterId, (detail: Detail) => Node[]> = { 'early-90s': early90s, 'late-90s': late90s, 'early-2000s': early2000s, 'late-2000s': late2000s, 'early-2010s': early2010s, 'early-2010s-fin': early2010sFin, 'late-2010s': late2010s, 'early-2020s': early2020s, 'late-2020s': late2020s };
/** The size and the wheels that each car has to have. */
export const ERAS: Record<SingleSeaterId, Pick<Era, 'size' | 'front' | 'rear'>> = { 'early-90s': EARLY_90S, 'late-90s': LATE_90S, 'early-2000s': EARLY_2000S, 'late-2000s': LATE_2000S, 'early-2010s': EARLY_2010S, 'early-2010s-fin': EARLY_2010S, 'late-2010s': LATE_2010S, 'early-2020s': EARLY_2020S, 'late-2020s': LATE_2020S };
