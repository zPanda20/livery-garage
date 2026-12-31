import type { GP2Id } from '../../../src/gp2';
import type { Detail, Node } from '../mesh';
import { early2010s } from './early2010s';
import { EARLY_2010S, LATE_2000S, type GP2Era } from './eras';
import { late2000s } from './late2000s';

export const gp2: Record<GP2Id, (detail: Detail) => Node[]> = { 'late-2000s': (detail) => late2000s(detail), 'early-2010s': (detail) => early2010s(detail) };
/** The size and the wheels that each car has to have. */
export const GP2_ERAS: Record<GP2Id, GP2Era> = { 'late-2000s': LATE_2000S, 'early-2010s': EARLY_2010S };
