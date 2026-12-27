import type { Lmp1Id } from '../../../src/lmp1';
import type { Detail, Node } from '../mesh';
import { audiR18 } from './audiR18';
import { audiR18Evo } from './audiR18Evo';
import { toyotaTs030 } from './toyotaTs030';
import { toyotaTs050 } from './toyotaTs050';

/** Every LMP1 car's generator. What the engine needs to know about each is in src/lmp1.ts. */
export const lmp1: Record<Lmp1Id, (detail: Detail) => Node[]> = {
  'audi-r18': audiR18,
  'audi-r18-evo': audiR18Evo,
  'toyota-ts030': toyotaTs030,
  'toyota-ts050': toyotaTs050,
};
