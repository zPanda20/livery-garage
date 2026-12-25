import type { Class1Id } from '../../../src/class1';
import type { Detail, Node } from '../mesh';
import { alfaRomeo } from './alfaRomeo';
import { astonMartin } from './astonMartin';
import { dodgeViper } from './dodgeViper';
import { jaguar } from './jaguar';
import { kia } from './kia';
import { lamborghini } from './lamborghini';
import { mazda } from './mazda';
import { mercedes } from './mercedes';
import { mg, wuling } from './mg-wuling';
import { peugeot } from './peugeot';
import { alpine, renault } from './renaultAlpine';
import { lynkCo, polestar, volvo } from './volvo';

/** Every Class 1 car's generator. What the engine needs to know about each is in src/class1.ts. */
export const class1: Record<Class1Id, (detail: Detail) => Node[]> = { mazda, lamborghini, peugeot, volvo, polestar, 'lynk-co': lynkCo, renault, alpine, mg, wuling, mercedes, jaguar, kia, 'alfa-romeo': alfaRomeo, 'aston-martin': astonMartin, 'dodge-viper': dodgeViper };
