import type { Detail, Node } from '../car/mesh';
import type { TrophyId } from '../../src/trophies';
import { bathurst } from './bathurst';
import { charlotte } from './charlotte';
import { daytona } from './daytona';
import { gp1Drivers } from './gp1Drivers';
import { indianapolis } from './indianapolis';
import { interlagos } from './interlagos';
import { leMans } from './leMans';
import { monaco } from './monaco';
import { nurburgring } from './nurburgring';
import { spa } from './spa';
import { winner } from './winner';
import { class1 } from './class1';
import { enduranceMoon, enduranceSun } from './endurance';
import { gt3 } from './gt3';
import { r500 } from './r500';
import { rallyx } from './rallyx';
import { stockCar } from './stockCar';
import { voltx } from './voltx';

/** The trophies of the Triple Crown and of other crown jewels, each with a light version for far away. */
export const trophies: Record<TrophyId, (detail: Detail) => Node[]> = { monaco, 'le-mans': leMans, 'indy-500': indianapolis, spa, daytona, charlotte, 'mount-panorama': bathurst, nurburgring, interlagos, 'gp1-drivers': gp1Drivers, r500, 'stock-car': stockCar, 'endurance-prototype': enduranceSun, 'endurance-gt': enduranceMoon, 'class-1': class1, gt3, rallyx, voltx, winner };
