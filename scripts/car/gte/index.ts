import type { GteId } from '../../../src/gte';
import type { Detail, Node } from '../mesh';
import { corvetteC6R } from './corvetteC6R';
import { corvetteC7R } from './corvetteC7R';
import { ferrari458 } from './ferrari458';
import { ferrari488 } from './ferrari488';

/** Every GTE car's generator. What the engine needs to know about each is in src/gte.ts. */
export const gte: Record<GteId, (detail: Detail) => Node[]> = { 'ferrari-458': ferrari458, 'ferrari-488': ferrari488, 'corvette-c6r': corvetteC6R, 'corvette-c7r': corvetteC7R };
