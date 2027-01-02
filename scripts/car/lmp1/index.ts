import type { Lmp1Id } from '../../../src/lmp1';
import type { Detail, Node } from '../mesh';
import { acuraArxLm } from './acuraArxLm';
import { acuraArxLmEvo } from './acuraArxLmEvo';
import { audiR18 } from './audiR18';
import { audiR18Evo } from './audiR18Evo';
import { cadillacLmp12 } from './cadillacLmp12';
import { cadillacLmp12Evo } from './cadillacLmp12Evo';
import { insurgentROne } from './insurgentROne';
import { insurgentRTwo } from './insurgentRTwo';
import { lolaB10 } from './lolaB10';
import { nissanGtrLm } from './nissan';
import { nissanR392 } from './nissanR392';
import { peugeot908 } from './peugeot908';
import { peugeot908Evo } from './peugeot908Evo';
import { porsche919 } from './porsche919';
import { porsche919Mk2 } from './porsche919Mk2';
import { toyotaTs030 } from './toyotaTs030';
import { toyotaTs050 } from './toyotaTs050';

/** Every LMP1 car's generator. What the engine needs to know about each is in src/lmp1.ts. */
export const lmp1: Record<Lmp1Id, (detail: Detail) => Node[]> = {
  'audi-r18': audiR18,
  'audi-r18-evo': audiR18Evo,
  'porsche-919': porsche919,
  'porsche-919-mk2': porsche919Mk2,
  'toyota-ts030': toyotaTs030,
  'toyota-ts050': toyotaTs050,
  'nissan-gt-r-lm': nissanGtrLm,
  'nissan-r392': nissanR392,
  'peugeot-908': peugeot908,
  'peugeot-908-evo': peugeot908Evo,
  'cadillac-lmp-12': cadillacLmp12,
  'cadillac-lmp-12-evo': cadillacLmp12Evo,
  'acura-arx-lm': acuraArxLm,
  'acura-arx-lm-evo': acuraArxLmEvo,
  'lola-b10': lolaB10,
  'insurgent-r-one': insurgentROne,
  'insurgent-r-two': insurgentRTwo,
};
