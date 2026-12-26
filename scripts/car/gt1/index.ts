import type { Gt1Id } from '../../../src/gt1';
import type { Detail, Node } from '../mesh';
import { maserati } from './maserati';
import { porsche } from './porsche';
import { viper } from './viper';

/** Every GT1 car's generator. What the engine needs to know about each is in src/gt1.ts. */
export const gt1: Record<Gt1Id, (detail: Detail) => Node[]> = { viper, maserati, porsche };
