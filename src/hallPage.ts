/** The page of the race show: pick a hall at the entrance, walk it, stop at a stand, see a car up close, and find any car on the floor plan. */
import gt3Far from '../assets/gt3-far.glb?url&no-inline';
import { CLASS1, CLASS1_BOX } from './class1';
import { loadModel, withStudioCar } from './games';
import { GT1, GT1_BOX } from './gt1';
import { GT3_BOX, GT3_CARS } from './gt3';
import { GTE, GTE_BOX } from './gte';
import { createHall, type Hall, type Picked } from './hall';
import type { LiveryBox } from 'race-manager-3d-engine/render';
import { HYPERCARS, HYPERCAR_BOX } from './hypercar';
import { LMP1, LMP1_BOX } from './lmp1';
import { LMP900, LMP900_BOX } from './lmp900';
import type { GameList } from './lists';
import type { ClassId, Pictured } from './pictures';
import { fontsReady, PINK } from './posters';
import { listOf, type SeriesCar } from './series';
import { CLASSES, HALLS, type Stand, type StandCar } from './stands';
import { GP2, GP2_BOX } from './gp2';
import { R500, R500_BOX } from './r500';
import { SINGLE, SINGLE_BOX } from './singleSeater';
import { STOCK, STOCK_BOX } from './stockCar';
import { teamIdOf } from './teams';
import { VOLTX, VOLTX_BOX } from './voltx';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const urls = <T extends string>(files: Record<string, T>) => (name: string) => files[name];
const models = urls(import.meta.glob<string>(['../assets/class-1/*.glb', '../assets/lmp900/*.glb', '../assets/lmp1/*.glb', '../assets/hypercar/*.glb', '../assets/gt1/*.glb', '../assets/gte/*.glb', '../assets/gt3/*.glb', '../assets/single-seater/*.glb', '../assets/gp2/*.glb', '../assets/r500/*.glb', '../assets/stock-car/*.glb', '../assets/voltx/*.glb'], { eager: true, query: '?url&no-inline', import: 'default' }));
const badges = urls(import.meta.glob<string>('../assets/*/badges/*.png', { eager: true, query: '?url&no-inline', import: 'default' }));
const paintings = urls(import.meta.glob<string>(['../liveries/*.webp', '../liveries/class-1/*.webp', '../liveries/lmp900/*.webp', '../liveries/lmp1/*.webp', '../liveries/hypercar/*.webp', '../liveries/gt1/*.webp', '../liveries/gte/*.webp', '../liveries/gt3/*.webp', '../liveries/single-seater/*.webp', '../liveries/gp2/*.webp', '../liveries/r500/*.webp', '../liveries/stock-car/*.webp', '../liveries/voltx/*.webp'], { eager: true, query: '?url&no-inline', import: 'default' }));
const logos = urls(import.meta.glob<string>('../assets/logos/*-on-light.webp', { eager: true, query: '?url&no-inline', import: 'default' }));
const pictures = urls(import.meta.glob<string>('../assets/pictures/**/*-front.webp', { eager: true, query: '?url&no-inline', import: 'default' }));
const pictureOf = (car: Pictured) => pictures(`../assets/pictures/${car.key}-front.webp`);

// Icons, and small helpers to build the page with.
const ICONS = {
  left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', on: '<path d="M5 12h14m-6-6 6 6-6 6"/>', find: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>', map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14m6-12v14"/>',
  play: '<path d="M7 5v14l12-7z" fill="currentColor"/>', eye: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', car: '<path d="M4 16v-4l3-5h10l3 5v4zM4 12h16M7 16v2m10-2v2"/>', flag: '<path d="M5 21V4h14l-4 5 4 5H5"/>', brush: '<path d="m20 4-9 9M9 13c-3 0-3 3-5 6 4 1 8 0 8-3z"/>',
};
type Icon = keyof typeof ICONS;
function icon(name: Icon): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = ICONS[name];
  return svg;
}
const span = (text: string, className = '') => Object.assign(document.createElement('span'), { textContent: text, className });
const button = (content: (string | Node)[], onclick: () => void, className = '') => {
  const b = Object.assign(document.createElement('button'), { type: 'button', onclick, className });
  b.append(...content);
  return b;
};
const link = (content: (string | Node)[], href: string, className = '') => {
  const a = Object.assign(document.createElement('a'), { href, className });
  a.append(...content);
  return a;
};
const div = (className: string, ...content: (string | Node)[]) => {
  const d = Object.assign(document.createElement('div'), { className });
  d.append(...content);
  return d;
};
const img = (src: string | undefined, lazy = true) => Object.assign(new Image(), { alt: '', decoding: 'async', ...(lazy && { loading: 'lazy' }), ...(src && { src }) });
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const series = (id: ClassId, name: string, box: LiveryBox, cars: SeriesCar[]) => listOf(id, name, box, cars, (file) => (file.startsWith('badges/') ? badges : models)(`../assets/${id}/${file}`));
const lists: Record<ClassId, GameList> = { 'class-1': series('class-1', 'Class 1', CLASS1_BOX, CLASS1), lmp900: series('lmp900', 'LMP900', LMP900_BOX, LMP900), lmp1: series('lmp1', 'LMP1', LMP1_BOX, LMP1), hypercar: series('hypercar', 'Hypercar', HYPERCAR_BOX, HYPERCARS), gt1: series('gt1', 'GT1', GT1_BOX, GT1), gte: series('gte', 'GTE', GTE_BOX, GTE), 'single-seater': series('single-seater', 'Single Seater', SINGLE_BOX, SINGLE), gp2: series('gp2', 'GP2', GP2_BOX, GP2), r500: series('r500', 'R500', R500_BOX, R500), 'stock-car': series('stock-car', 'Stock Car', STOCK_BOX, STOCK), voltx: series('voltx', 'VoltX', VOLTX_BOX, VOLTX), gt3: withStudioCar(series('gt3', 'GT3', GT3_BOX, GT3_CARS)) };
/** In which other classes a team races. */
const elsewhere = (name: string, here: ClassId) => CLASSES.filter((c) => c.id !== here && c.makes.some((m) => m.id !== 'gt3-other-liveries' && m.teams.some((t) => teamIdOf(t.name) === teamIdOf(name)))).map((c) => c.name);

// Where you are, as an address: nothing for the entrance, a hall, a stand, a stand with another team, or a car.
interface Spot {
  hall?: number;
  stand?: number;
  team: number;
  car?: number;
}
function read(hash: string): Spot {
  // The first hall's aisle was called that before there were more.
  if (hash === 'aisle') return { hall: 0, team: 0 };
  for (const [hall, { id, stands }] of HALLS.entries()) {
    if (hash === id) return { hall, team: 0 };
    for (const [stand, s] of stands.entries()) {
      if (hash === s.id) return { hall, stand, team: 0 };
      for (const [team, t] of s.teams.entries()) {
        if (team && hash === `${s.id}-${t.id}`) return { hall, stand, team };
        const car = t.cars.findIndex((c) => c.id === hash);
        if (car >= 0) return { hall, stand, team, car };
      }
    }
  }
  return { team: 0 };
}
const ENTRANCE = 'entrance';
const standName = (s: Stand, team = 0) => (team ? `${s.id}-${s.teams[team].id}` : s.id);
const go = (to: string) => {
  if (location.hash.slice(1) === to) arrive();
  else location.hash = to;
};
/** The hall behind this one, or the entrance after the last. */
const onwards = () => HALLS[(spot.hall ?? 0) + 1]?.id ?? ENTRANCE;
/** The stands of the hall you are in. */
const stands = (): Stand[] => (spot.hall === undefined ? [] : HALLS[spot.hall].stands);
/** What a stand's tile shows: the badge, or the team's logo. */
const faceOf = (s: Stand) => {
  const src = s.badge ? badges(`../assets/${s.badge}`) : logos(`../assets/logos/${s.teams[0].id}-on-light.webp`);
  return src ? img(src) : span(s.name);
};

const status = $('status');
function say(text: string, quiet = false): void {
  if (status.textContent !== text) status.textContent = text;
  status.classList.toggle('quiet', quiet);
}
let hall: Hall;
let spot: Spot = { team: 0 };
let entered = false;
let walkedYet = false;

const VIEWS = ['Angle', 'Front', 'Side', 'Rear', 'Above'];
let seen = 0;

function arrive(): void {
  const before = spot;
  spot = read(location.hash.slice(1));
  hall.roll(false);
  document.body.classList.remove('filming');
  const fresh = !entered || spot.hall !== before.hall;
  entered = true;
  if (fresh) {
    hall.leave();
    hall.enter(spot.hall);
    fillStrip();
    if (!calm.matches) $('hall').animate([{ opacity: 0 }, { opacity: 1 }], 450);
  }
  if (spot.stand === undefined) {
    hall.leave();
    hall.walk(fresh ? undefined : before.stand);
  } else if (spot.car === undefined) {
    hall.leave();
    hall.visit(spot.stand, spot.team);
  } else {
    seen = 0;
    const wanted = spot;
    const late = setTimeout(() => say('Bringing the car…', true), 400);
    hall.open(spot.stand, spot.team, spot.car).then(() => say(''), (error) => {
      console.warn(error);
      if (spot === wanted) say('This car couldn’t be loaded. Try again in a moment.');
    }).finally(() => clearTimeout(late));
  }
  furnish();
}

const strip = $('tiles');
function fillStrip(): void {
  strip.replaceChildren(...stands().map((s) => {
    const tile = button([faceOf(s)], () => go(standName(s)), 'tile');
    tile.setAttribute('aria-label', `Stand ${s.number}, ${s.title}`);
    tile.title = s.title;
    return tile;
  }));
  $('hall').setAttribute('aria-label', spot.hall === undefined ? 'The entrance in 3D, with a poster for each hall.' : `The ${HALLS[spot.hall].name} hall in 3D. Up and down arrows walk, left and right arrows stop at the stands.`);
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
$('back').append(icon('left'), span('Back'));
$('on').append('Walk on', icon('right'));
$('back').onclick = () => (spot.stand !== undefined ? go(HALLS[spot.hall!].id) : hall.atStart ? go(ENTRANCE) : hall.stride(-1));
$('on').onclick = onward;
function onward(): void {
  if (spot.stand !== undefined) go(spot.stand + 2 < stands().length ? standName(stands()[spot.stand + 2]) : onwards());
  else if (hall.atEnd) go(onwards());
  else hall.stride(1);
}

/** The buttons that belong to where you are. */
function furnish(): void {
  const { stand, team, car } = spot;
  const place = spot.hall === undefined ? undefined : HALLS[spot.hall];
  document.body.dataset.mode = !place ? 'lobby' : car !== undefined ? 'car' : stand !== undefined ? 'stand' : 'walk';
  $('strip').hidden = car !== undefined || !place;
  $('card').hidden = car === undefined && (!!place || hall.upright);
  $('top').replaceChildren();
  $('actions').replaceChildren();
  [...strip.children].forEach((tile, i) => {
    if (i === stand) tile.setAttribute('aria-current', 'true');
    else tile.removeAttribute('aria-current');
  });
  if (!place) return welcome();
  if (stand !== undefined) strip.children[stand].scrollIntoView({ block: 'nearest', inline: 'center' });
  if (stand === undefined) return walking();
  const s = place.stands[stand];
  document.title = `${car === undefined ? s.name : `${carName(s, s.teams[team].cars[car])}`} · Livery garage`;
  if (car === undefined) {
    if (narrowPage.matches) $('top').append(button([icon('left'), 'The aisle'], () => go(place.id)), Object.assign(span(''), { className: 'space' }));
    const cars = s.teams[team].cars.map((c, n) => button(n ? label(s, c) : [...label(s, c), ' up close', icon('on')], () => go(c.id), n ? '' : 'dark'));
    const teams = s.teams.length < 2 ? [] : s.teams.map((t, i) => {
      const b = button([t.name], () => go(standName(s, i)));
      b.setAttribute('aria-pressed', String(i === team));
      return b;
    });
    const across = place.stands[stand % 2 ? stand - 1 : stand + 1] as Stand | undefined;
    const next = place.stands[stand + 2] as Stand | undefined;
    const ways = [across && button([`Across: ${across.name}`], () => go(standName(across))), next && button([`Next: ${next.name}`, icon('right')], () => go(standName(next)))].filter((x) => x !== undefined);
    if (teams.length) $('actions').append(div('', div('', ...teams)));
    $('actions').append(div('', div('', ...cars, ...(narrowPage.matches ? ways : [])), ...(narrowPage.matches ? [] : [div('', ...ways)])));
    return;
  }
  const t = s.teams[team];
  const look = button([icon('eye'), span('Camera', 'wide-only')], () => {
    seen = (seen + 1) % VIEWS.length;
    hall.view(VIEWS[seen]);
    look.lastChild!.textContent = `Camera: ${VIEWS[seen].toLowerCase()}`;
    look.setAttribute('aria-label', look.lastChild!.textContent);
  });
  look.setAttribute('aria-label', 'Camera');
  const stop = button(['Close'], () => film(false), 'stop dark');
  stop.hidden = true;
  $('top').append(button([icon('left'), narrowPage.matches ? 'Stand' : 'Back to the stand'], () => go(standName(s, team))), span('', 'space'), look, button([icon('play'), 'Cinematic'], () => film(true), 'dark'), stop);
  const others = elsewhere(t.name, s.hall);
  const name = div('name', Object.assign(document.createElement('strong'), {}), span(s.studio ? 'GT3' : `${s.title}, ${place.name}`));
  if (s.studio) name.firstElementChild!.append(t.cars[car].name);
  else name.firstElementChild!.append(`${t.name}, car `, span(String(car + 1), 'pixel'), ' of ', span(String(t.cars.length), 'pixel'));
  $('card').replaceChildren(
    div('cars', ...t.cars.map((c, n) => {
      const b = button([img(pictureOf(c), false), ...label(s, c)], () => go(c.id), 'car');
      if (n === car) b.setAttribute('aria-current', 'true');
      return b;
    })),
    name,
    div('more', link([s.studio ? 'Open in the garage' : 'Colours and template'], t.cars[car].link), ...(others.length ? [link([`Its ${others.join(' and ')} cars`, icon('on')], `./team.html#${teamIdOf(t.name)}`, 'dark')] : [])),
  );
}
/** What the buttons call a car: its number, or on the studio's GT3 its livery. */
const label = (s: Stand, c: StandCar): (string | Node)[] => {
  if (!s.studio) return ['Car ', span(String(c.number), 'pixel')];
  const team = [s.teams[0].name, s.name].find((t) => c.name.startsWith(`${t} `));
  const own = team ? c.name.slice(team.length + 1) : c.name;
  return [own[0].toUpperCase() + own.slice(1)];
};
const carName = (s: Stand, c: StandCar) => (s.studio ? c.name : `${s.name}, ${c.name}`);

const GUESTS = () => ['RallyX', 'Parc Fermé'].map((name) => link([name], './garage.html'));
/** At the entrance: a button under each poster. Upright there is one poster at a time. */
function welcome(): void {
  document.title = 'The race show · Livery garage';
  upright = hall.upright;
  if (upright) {
    const i = hall.door;
    faced = i;
    const names = HALLS.map((h, n) => {
      const b = button([h.name], () => hall.face(n));
      b.setAttribute('aria-pressed', String(n === i));
      return b;
    });
    $('actions').replaceChildren(div('', div('', ...names)), div('', div('', button([`Walk into ${HALLS[i].name}`, icon('on')], () => go(HALLS[i].id), 'dark'), ...GUESTS())));
    return;
  }
  $('actions').replaceChildren(div('doors', ...HALLS.map((h) => button([span('Walk into ', 'long'), h.name, icon('on')], () => go(h.id), 'dark'))));
  $('card').replaceChildren(div('name', Object.assign(document.createElement('strong'), { textContent: `${HALLS.reduce((n, h) => n + h.cars, 0)} cars on show` })), div('more', span('Guest halls', 'label'), ...GUESTS()));
  placeDoors();
}
/** As the entrance was when its buttons were made. */
let upright = false;
function placeDoors(): void {
  const doors = document.querySelector('.doors');
  if (doors) hall.doors().forEach((x, i) => (doors.children[i] as HTMLElement).style.setProperty('left', `${x * 100}%`));
}
const narrowPage = matchMedia('(max-width: 760px)');
narrowPage.addEventListener('change', () => furnish());

let pair = -1;
/** In the aisle: a button for each stand beside you, and the mark on the strip. */
function walking(): void {
  const all = stands();
  document.title = `The ${HALLS[spot.hall!].name} hall · Livery garage`;
  if (narrowPage.matches && !$('top').children.length) $('top').append(button([icon('left'), 'Entrance'], () => go(ENTRANCE)));
  pair = hall.row;
  const [a, b] = [pair * 2, pair * 2 + 1];
  const facing = hall.side;
  const at = (i: number, mark: Icon) => all[i] && button(mark === 'left' ? [icon('left'), all[i].name] : [all[i].name, icon('right')], () => (narrowPage.matches && (i % 2 ? 1 : -1) !== facing ? hall.look(i % 2 ? 1 : -1) : go(standName(all[i]))), narrowPage.matches && (i % 2 ? 1 : -1) === facing ? 'dark' : '');
  const buttons = [at(a, 'left'), at(b, 'right')].filter(Boolean);
  if (narrowPage.matches) buttons.forEach((x, k) => {
    if ((k ? 1 : -1) === facing) x.replaceChildren(`Stop at ${all[k ? b : a].name}`);
  });
  $('actions').replaceChildren(...(walkedYet ? [] : [Object.assign(document.createElement('p'), { className: 'hint', textContent: matchMedia('(pointer: coarse)').matches ? 'Swipe up or down to walk. Tap a car to stop there.' : 'Scroll to walk. Click a car to stop at its stand.' })]), div('', ...buttons));
  strip.children[a].scrollIntoView({ block: 'nearest', inline: 'center' });
}
let faced: number | undefined;
function moved(): void {
  if (spot.hall === undefined) {
    if (hall.upright !== upright) furnish();
    else if (upright && hall.door !== faced) welcome();
    placeDoors();
    return;
  }
  strip.style.setProperty('--along', String(hall.along));
  $('back').lastElementChild!.textContent = spot.stand === undefined && hall.atStart ? 'Entrance' : 'Back';
  $('on').firstChild!.textContent = spot.stand === undefined && hall.atEnd ? HALLS[spot.hall + 1]?.name ?? 'Entrance' : 'Walk on';
  if (spot.stand !== undefined) return;
  if (hall.row !== pair || hall.side !== faced) {
    if (hall.row) walkedYet = true;
    faced = hall.side;
    walking();
  }
}
function picked(what: Picked): void {
  // The surprise.
  if (what === 'sun') {
    hall.dusk(!hall.night);
    document.body.classList.toggle('night', hall.night);
    document.querySelector('meta[name=theme-color]')!.setAttribute('content', hall.night ? '#3a2450' : '#dfe3e6');
  } else if (what === 'end') go(onwards());
  else if ('door' in what) {
    // Upright, the poster beside the one you look at comes to the middle first.
    if (hall.upright && what.door !== hall.door) hall.face(what.door);
    else go(HALLS[what.door].id);
  } else if (spot.stand === what.stand && what.car !== undefined) go(stands()[what.stand].teams[spot.team].cars[what.car].id);
  else if (spot.stand !== what.stand) go(standName(stands()[what.stand]));
}
function film(run: boolean): void {
  hall.roll(run);
  document.body.classList.toggle('filming', run);
  const stop = document.querySelector<HTMLButtonElement>('.stop');
  if (stop) (stop.hidden = !run), run && stop.focus({ preventScroll: true });
}

// The floor plan, with every stand of every hall.
const plan = $<HTMLDialogElement>('plan');
const words = $<HTMLInputElement>('words');
const map = $('map');
interface Find {
  stand: Stand;
  title: string;
  about: string;
  picture?: string;
  open(): void;
  text: string;
  team: string;
  cars: number;
}
const plainText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const finds: Find[] = HALLS.flatMap((h) => h.stands.flatMap((stand) => stand.teams.map((t, team): Find => ({
  stand, title: t.name, about: `${!stand.studio ? `${stand.title}, ` : ''}${h.name}${stand.studio && stand.about ? `, ${stand.about}` : ''}, ${plural(t.cars.length, 'car')}`, picture: pictureOf(t.cars[0]), team: teamIdOf(t.name), cars: t.cars.length,
  text: plainText(`${t.name} ${stand.title} ${h.name} ${stand.studio ? t.cars.map((x) => x.name).join(' ') : ''}`),
  open() {
    plan.close();
    go(standName(stand, team));
  },
}))));
function drawPlan(): void {
  const heading = (name: string, about: string) => {
    const h = document.createElement('h3');
    h.append(name, span(about));
    return h;
  };
  const section = (className: string, colour: string, ...content: Node[]) => {
    const s = Object.assign(document.createElement('section'), { className });
    s.style.setProperty('--c', colour);
    s.append(...content);
    return s;
  };
  const sections = HALLS.map((h, i) => section(i ? `hall ${h.id}` : 'hall wide', h.palette[0], heading(h.name, i ? `${h.cars} ${h.cars === 1 ? 'car' : 'cars'}` : `${h.cars} cars, ${h.stands.length} makes`), div('spots two', ...h.stands.map((s) => {
    const tile = button([faceOf(s)], () => {
      plan.close();
      go(standName(s));
    }, 'tile');
    tile.id = `at-${s.id}`;
    tile.title = s.title;
    tile.setAttribute('aria-label', `${h.name}, stand ${s.number}, ${s.title}`);
    return tile;
  }))));
  const foyer = section('wide foyer', PINK, heading('Entrance', ''));
  foyer.id = 'at-entrance';
  foyer.append(button(['Go to the entrance'], () => {
    plan.close();
    go(ENTRANCE);
  }, 'enter'));
  const guest = (name: string, colour: string) => section('guest', colour, heading(name, 'Guest hall'), link(['See its cars by team'], './garage.html', 'enter'));
  map.append(sections[0], foyer, ...sections.slice(1), guest('RallyX', '#d8121f'), guest('Parc Fermé', '#0d6b52'));
}
/** The pink line on the plan, from where you are to a stand. It stays in the aisles. */
function route(f: Find | undefined): void {
  map.querySelector('.target')?.classList.remove('target');
  const path = map.querySelector('path')!;
  path.setAttribute('d', '');
  const to = f && document.getElementById(`at-${f.stand.id}`);
  const from = map.querySelector('.here');
  if (!to || !from) return;
  to.classList.add('target');
  if (to === from) return;
  const box = map.getBoundingClientRect();
  const foyer = document.getElementById('at-entrance')!.getBoundingClientRect();
  const across = foyer.top + foyer.height / 2 - box.top;
  /** From a stand into the aisle of its hall, and out of the hall to the entrance. */
  const way = (tile: Element) => {
    const r = tile.getBoundingClientRect();
    const hallBox = tile.closest('section')!.getBoundingClientRect();
    const upper = tile.parentElement!.firstElementChild!.getBoundingClientRect();
    const aisle = upper.bottom + 13 - box.top;
    return { x: r.left + r.width / 2 - box.left, edge: (r.top - box.top > aisle ? r.top : r.bottom) - box.top, aisle, out: hallBox.right - box.left - 7, hall: hallBox };
  };
  const b = way(to);
  if (from.id === 'at-entrance') return path.setAttribute('d', `M${foyer.width / 2} ${across}H${b.out}V${b.aisle}H${b.x}V${b.edge}`);
  const a = way(from);
  if (a.hall.left === b.hall.left && a.hall.top === b.hall.top) path.setAttribute('d', `M${a.x} ${a.edge}V${a.aisle}H${b.x}V${b.edge}`);
  else path.setAttribute('d', `M${a.x} ${a.edge}V${a.aisle}H${a.out}V${across}H${b.out}V${b.aisle}H${b.x}V${b.edge}`);
}
let best: Find | undefined;
function search(): void {
  const asked = plainText(words.value).split(/\s+/).filter(Boolean);
  const hits = asked.length ? finds.filter((f) => asked.every((w) => f.text.includes(w))).sort((a, b) => Number(plainText(b.title).startsWith(asked[0])) - Number(plainText(a.title).startsWith(asked[0]))) : [];
  best = hits[0];
  const cars = hits.reduce((n, f) => n + f.cars, 0);
  $('found').textContent = !asked.length ? `${plural(finds.reduce((n, f) => n + f.cars, 0), 'car')} on show. Search, or pick a stand on the plan.` : hits.length ? `${plural(cars, 'car')} on ${plural(new Set(hits.map((f) => f.stand)).size, 'stand')}` : 'Nothing found. Try a make, such as Ferrari, or a team, such as Talon.';
  const one = hits.length > 1 && hits.every((f) => f.team === best!.team) && best.team !== 'other-liveries';
  $('results').replaceChildren(...hits.slice(0, 40).map((f, i) => {
    const text = span('');
    text.append(Object.assign(document.createElement('strong'), { textContent: f.title }), span(f.about));
    const el = button([img(f.picture), text], f.open, 'result');
    if (!i) el.classList.add('first');
    el.addEventListener('pointerenter', () => route(f));
    el.addEventListener('focus', () => route(f));
    return el;
  }), ...(one ? [link([`See all ${cars} together`], `./team.html#${best!.team}`, 'all')] : []));
  route(best);
}
function openPlan(): void {
  if (!map.querySelector('section')) drawPlan();
  map.querySelector('.here')?.classList.remove('here');
  const all = stands();
  const here = all[spot.stand ?? Math.min(all.length - 1, hall.row * 2)]?.id ?? ENTRANCE;
  document.getElementById(`at-${here}`)!.classList.add('here');
  plan.showModal();
  // On a phone the keyboard would hide the plan, so it waits for a tap.
  (matchMedia('(pointer: coarse)').matches ? $('plan-title') : words).focus();
  search();
}
words.addEventListener('input', search);
words.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') best?.open();
});
$('close').onclick = () => plan.close();
new ResizeObserver(() => plan.open && route(best)).observe(map);

document.querySelector('.search')!.append(icon('find'), span('Find a car, make or team'));
document.querySelector('.search')!.setAttribute('aria-label', 'Find a car, make or team');
document.querySelector('header .dark')!.append(icon('map'), 'Floor plan');
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-plan]')) b.onclick = openPlan;
const cars = button([icon('car'), 'Cars'], () => go(ENTRANCE));
cars.setAttribute('aria-current', 'page');
$('tabs').append(cars, button([icon('map'), 'Find'], openPlan), link([icon('flag'), 'Teams'], './teams.html'), link([icon('brush'), 'Studio'], './studio.html'));

addEventListener('keydown', (e) => {
  if (plan.open || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;
  const { stand, team, car } = spot;
  const all = stands();
  const sideways = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
  if (e.key === 'Escape') {
    if (hall.filming) film(false);
    else if (car !== undefined) go(standName(all[stand!], team));
    else if (stand !== undefined) go(HALLS[spot.hall!].id);
    else if (spot.hall !== undefined) go(ENTRANCE);
    else return;
  } else if (spot.hall === undefined) {
    if (!sideways || !hall.upright) return;
    hall.face(Math.max(0, Math.min(HALLS.length - 1, hall.door + sideways)));
  } else if (car !== undefined && sideways) {
    const own = all[stand!].teams[team].cars;
    go(own[(car + sideways + own.length) % own.length].id);
  } else if (sideways && car === undefined) go(standName(all[stand === undefined ? Math.min(all.length - 1, hall.row * 2 + (sideways > 0 ? 1 : 0)) : (stand + sideways + all.length) % all.length]));
  else if (stand === undefined && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) hall.stride(e.key === 'ArrowUp' ? 1 : -1);
  else return;
  e.preventDefault();
});

try {
  await fontsReady();
  hall = createHall($<HTMLCanvasElement>('hall'), HALLS, {
    template: ({ car: id, key }, far) => {
      const list = lists[key.split('/')[0] as ClassId];
      const car = list.cars.find((c) => c.id === id)!;
      return loadModel(list, far ? { ...car, file: id === 'gt3' ? gt3Far : models(`../assets/${list.game.id}/${id}-far.glb`) } : car);
    },
    painting: (car) => car.painting && paintings(`../liveries/${car.painting}`),
    badge: (s) => s.badge && badges(`../assets/${s.badge}`),
  }, {
    moved,
    picked,
    busy(loading) {
      if (spot.car === undefined) say(loading ? 'Bringing in the cars…' : '', true);
    },
  });
  // Handy when looking for what makes it slow.
  Object.assign(globalThis, { hall });
  addEventListener('hashchange', arrive);
  arrive();
  hall.start();
} catch (error) {
  console.error(error);
  status.replaceChildren('The hall needs 3D graphics (WebGL), which this browser doesn’t offer. ', link(['See pictures of every car'], './grid.html'));
  status.style.pointerEvents = 'auto';
}
