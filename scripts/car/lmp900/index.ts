import type { Lmp900Id } from '../../../src/lmp900';
import type { Detail, Node } from '../mesh';
import { acura } from './acura';
import { audi } from './audi';
import { bentley } from './bentley';
import { bmw } from './bmw';
import { cadillac } from './cadillac';
import { chrysler } from './chrysler';
import { nissan } from './nissan';
import { panoz } from './panoz';
import { porsche } from './porsche';
import { toyota } from './toyota';

/** Every LMP900 car's generator. What the engine needs to know about each is in src/lmp900.ts. */
export const lmp900: Record<Lmp900Id, (detail: Detail) => Node[]> = { audi, panoz, bentley, cadillac, toyota, acura, chrysler, nissan, porsche, bmw };
