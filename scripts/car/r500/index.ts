import type { R500Id } from '../../../src/r500';
import type { Detail, Node } from '../mesh';
import type { Era } from '../single-seater/eras';
import { early2000sOval, early2000sRoad } from './early2000s';
import { early2010sOval, early2010sRoad } from './early2010s';
import { early2020sOval, early2020sRoad } from './early2020s';
import { late2000sOval, late2000sRoad } from './late2000s';
import { late2010sOval, late2010sRoad } from './late2010s';
import { late2020sOval, late2020sRoad } from './late2020s';
import { EARLY_2000S, EARLY_2010S, EARLY_2020S, LATE_2000S, LATE_2010S, LATE_2020S, type Kit, type R500Era } from './eras';

export const r500: Record<R500Id, (detail: Detail) => Node[]> = { 'early-2000s-road': early2000sRoad, 'early-2000s-oval': early2000sOval, 'late-2000s-road': late2000sRoad, 'late-2000s-oval': late2000sOval, 'early-2010s-road': early2010sRoad, 'early-2010s-oval': early2010sOval, 'late-2010s-road': late2010sRoad, 'late-2010s-oval': late2010sOval, 'early-2020s-road': early2020sRoad, 'early-2020s-oval': early2020sOval, 'late-2020s-road': late2020sRoad, 'late-2020s-oval': late2020sOval };
const of = (era: R500Era, kit: Kit): Pick<Era, 'size' | 'front' | 'rear'> => ({ ...era, size: era.size[kit] });
/** The size and the wheels that each car has to have. */
export const R500_ERAS: Record<R500Id, Pick<Era, 'size' | 'front' | 'rear'>> = { 'early-2000s-road': of(EARLY_2000S, 'road'), 'early-2000s-oval': of(EARLY_2000S, 'oval'), 'late-2000s-road': of(LATE_2000S, 'road'), 'late-2000s-oval': of(LATE_2000S, 'oval'), 'early-2010s-road': of(EARLY_2010S, 'road'), 'early-2010s-oval': of(EARLY_2010S, 'oval'), 'late-2010s-road': of(LATE_2010S, 'road'), 'late-2010s-oval': of(LATE_2010S, 'oval'), 'early-2020s-road': of(EARLY_2020S, 'road'), 'early-2020s-oval': of(EARLY_2020S, 'oval'), 'late-2020s-road': of(LATE_2020S, 'road'), 'late-2020s-oval': of(LATE_2020S, 'oval') };
