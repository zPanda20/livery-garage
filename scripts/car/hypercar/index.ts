import type { HypercarId } from '../../../src/hypercar';
import type { Detail, Node } from '../mesh';
import { mazda } from './mazda';
import { mercedes } from './mercedes';

/** Every Hypercar's generator. What the engine needs to know about each is in src/hypercar.ts. */
export const hypercar: Record<HypercarId, (detail: Detail) => Node[]> = { mercedes, mazda };
