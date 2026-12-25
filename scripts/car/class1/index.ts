import type { Class1Id } from '../../../src/class1';
import type { Detail, Node } from '../mesh';
import { audi } from './audi';
import { bmw } from './bmw';
import { citroen } from './citroen';
import { honda } from './honda';
import { ford } from './ford';
import { jaguar } from './jaguar';
import { kia } from './kia';
import { lamborghini } from './lamborghini';
import { maserati } from './maserati';
import { mazda } from './mazda';
import { mercedes } from './mercedes';
import { mg, wuling } from './mg-wuling';
import { nissan } from './nissan';
import { peugeot } from './peugeot';
import { porsche } from './porsche';
import { alpine, renault } from './renaultAlpine';
import { toyota } from './toyota';
import { lynkCo, polestar, volvo } from './volvo';

/** Every Class 1 car's generator. What the engine needs to know about each is in src/class1.ts. */
export const class1: Record<Class1Id, (detail: Detail) => Node[]> = { mazda, lamborghini, peugeot, volvo, polestar, 'lynk-co': lynkCo, renault, alpine, mg, wuling, mercedes, jaguar, kia, bmw, toyota, nissan, honda, citroen, maserati, ford, porsche, audi };
