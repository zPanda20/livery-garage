import type { Class1Id } from '../../../src/class1';
import type { Detail, Node } from '../mesh';
import { lamborghini } from './lamborghini';
import { mazda } from './mazda';
import { mg, wuling } from './mg-wuling';
import { peugeot } from './peugeot';

/** Every Class 1 car's generator. What the engine needs to know about each is in src/class1.ts. */
export const class1: Record<Class1Id, (detail: Detail) => Node[]> = { mazda, lamborghini, peugeot, mg, wuling };
