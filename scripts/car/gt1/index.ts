import type { Gt1Id } from '../../../src/gt1';
import type { Detail, Node } from '../mesh';
import { ferrari } from './ferrari';
import { ford } from './ford';
import { koenigsegg } from './koenigsegg';
import { lamborghini } from './lamborghini';
import { lister } from './lister';
import { maserati } from './maserati';
import { nissan } from './nissan';
import { porsche } from './porsche';
import { saleen } from './saleen';
import { viper } from './viper';

/** Every GT1 car's generator. What the engine needs to know about each is in src/gt1.ts. */
export const gt1: Record<Gt1Id, (detail: Detail) => Node[]> = { viper, maserati, porsche, ferrari, lister, nissan, ford, lamborghini, koenigsegg, saleen };
