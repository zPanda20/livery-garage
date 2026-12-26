/** The page of the race show: walk the hall, stop at a stand, see a car up close, and find any car on the floor plan. */
import { CLASS1, CLASS1_BOX, CLASS1_COLOURS } from './class1';
import saved from '../liveries/liveries.json';
import { loadModel } from './games';
import { createHall, type Hall, type Picked } from './hall';
import type { Entry } from './library';
import { type Pictured, pictured, type PicturedClass } from './pictures';
import { fontsReady } from './posters';
import { listOf } from './series';
import { STANDS, twoDigits } from './stands';
import { teamIdOf } from './teams';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const urls = <T extends string>(files: Record<string, T>) => (name: string) => files[name];
const models = urls(import.meta.glob<string>('../assets/class-1/*.glb', { eager: true, query: '?url&no-inline', import: 'default' }));
const badges = urls(import.meta.glob<string>('../assets/*/badges/*.png', { eager: true, query: '?url&no-inline', import: 'default' }));
const paintings = urls(import.meta.glob<string>('../liveries/class-1/*.webp', { eager: true, query: '?url&no-inline', import: 'default' }));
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

const list = listOf('class-1', 'Class 1', CLASS1_BOX, CLASS1, (name) => (name.startsWith('badges/') ? badges(`../assets/class-1/${name}`) : models(`../assets/class-1/${name}`)));
const classes: PicturedClass[] = pictured((saved as { liveries: Entry[] }).liveries);
const hallOf = classes.find((c) => c.id === 'class-1')!;
const carsOfTeam = (stand: number, team: number): Pictured[] => hallOf.makes.find((m) => m.id === `class-1-${STANDS[stand].id}`)!.teams[team].cars;
/** In which other classes a team races. */
const elsewhere = (name: string) => classes.filter((c) => c.id !== 'class-1' && c.makes.some((m) => m.id !== 'gt3-other-liveries' && m.teams.some((t) => teamIdOf(t.name) === teamIdOf(name)))).map((c) => c.name);

// Where you are, as an address: nothing for the aisle, a stand, a stand with another team, or a car by its livery.
interface Spot {
  stand?: number;
  team: number;
  car?: number;
}
function read(hash: string): Spot {
  for (const [stand, s] of STANDS.entries()) {
    if (hash === s.id) return { stand, team: 0 };
    for (const [team, t] of s.teams.entries()) {
      if (hash === `${s.id}-${t.id}`) return { stand, team };
      const car = t.cars.findIndex((c) => c.id === hash);
      if (car >= 0) return { stand, team, car };
    }
  }
  return { team: 0 };
}
const standName = (stand: number, team = 0) => (team ? `${STANDS[stand].id}-${STANDS[stand].teams[team].id}` : STANDS[stand].id);
const go = (to: string) => {
  if (location.hash.slice(1) === to) arrive();
  else location.hash = to;
};

const status = $('status');
function say(text: string, quiet = false): void {
  if (status.textContent !== text) status.textContent = text;
  status.classList.toggle('quiet', quiet);
}
let hall: Hall;
let spot: Spot = { team: 0 };
let walkedYet = false;

const VIEWS = ['Angle', 'Front', 'Side', 'Rear', 'Above'];
let seen = 0;

function arrive(): void {
  const before = spot;
  spot = read(location.hash.slice(1));
  hall.roll(false);
  document.body.classList.remove('filming');
  if (spot.stand === undefined) {
    hall.leave();
    hall.walk(before.stand);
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
strip.append(...STANDS.map((s, i) => {
  const tile = button([img(badges(`../assets/class-1/badges/${s.id}.png`))], () => go(standName(i)), 'tile');
  tile.setAttribute('aria-label', `Stand ${s.number}, ${s.name}`);
  tile.title = s.name;
  return tile;
}));
$('back').append(icon('left'), 'Back');
$('on').append('Walk on', icon('right'));
$('back').onclick = () => (spot.stand === undefined ? hall.stride(-1) : go('aisle'));
$('on').onclick = onward;
function onward(): void {
  if (spot.stand !== undefined) go(standName((spot.stand + 2) % STANDS.length));
  else if (hall.atEnd) location.href = './lmp900.html';
  else hall.stride(1);
}

/** The buttons that belong to where you are. */
function furnish(): void {
  const { stand, team, car } = spot;
  document.body.dataset.mode = car !== undefined ? 'car' : stand !== undefined ? 'stand' : 'walk';
  $('strip').hidden = car !== undefined;
  $('card').hidden = car === undefined;
  $('top').replaceChildren();
  $('actions').replaceChildren();
  [...strip.children].forEach((tile, i) => {
    if (i === stand) tile.setAttribute('aria-current', 'true');
    else tile.removeAttribute('aria-current');
  });
  if (stand !== undefined) strip.children[stand].scrollIntoView({ block: 'nearest', inline: 'center' });
  if (stand === undefined) return walking();
  const s = STANDS[stand];
  document.title = `${car === undefined ? s.name : `${s.teams[team].name}, car ${car + 1}`} · Livery garage`;
  if (car === undefined) {
    if (narrowPage.matches) $('top').append(button([icon('left'), 'The aisle'], () => go('aisle')), Object.assign(span(''), { className: 'space' }));
    const cars = s.teams[team].cars.map((c, n) => button(n ? ['Car ', span(String(n + 1), 'pixel')] : ['Car ', span('1', 'pixel'), ' up close', icon('on')], () => go(c.id), n ? '' : 'dark'));
    const teams = s.teams.length < 2 ? [] : s.teams.map((t, i) => {
      const b = button([t.name], () => go(standName(stand, i)));
      b.setAttribute('aria-pressed', String(i === team));
      return b;
    });
    const across = stand % 2 ? stand - 1 : stand + 1;
    const next = stand + 2;
    const ways = [STANDS[across] && button([`Across: ${STANDS[across].name}`], () => go(standName(across))), STANDS[next] && button([`Next: ${STANDS[next].name}`, icon('right')], () => go(standName(next)))].filter(Boolean);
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
  $('top').append(button([icon('left'), narrowPage.matches ? 'Stand' : 'Back to the stand'], () => go(standName(stand, team))), span('', 'space'), look, button([icon('play'), 'Cinematic'], () => film(true), 'dark'), stop);
  const own = carsOfTeam(stand, team);
  const others = elsewhere(t.name);
  const name = div('name', Object.assign(document.createElement('strong'), {}), span(`${s.name}, Class 1`));
  name.firstElementChild!.append(`${t.name}, car `, span(String(car + 1), 'pixel'), ' of ', span(String(t.cars.length), 'pixel'));
  $('card').replaceChildren(
    div('cars', ...t.cars.map((c, n) => {
      const b = button([img(pictureOf(own[n]), false), 'Car ', span(String(n + 1), 'pixel')], () => go(c.id), 'car');
      if (n === car) b.setAttribute('aria-current', 'true');
      return b;
    })),
    name,
    div('more', link(['Colours and template'], own[car].link), ...(others.length ? [link([`Its ${others.join(' and ')} cars`, icon('on')], `./team.html#${teamIdOf(t.name)}`, 'dark')] : [])),
  );
}
const narrowPage = matchMedia('(max-width: 760px)');
narrowPage.addEventListener('change', () => furnish());

let pair = -1;
/** In the aisle: a button for each stand beside you, and the mark on the strip. */
function walking(): void {
  document.title = 'The race show · Livery garage';
  pair = hall.row;
  const [a, b] = [pair * 2, pair * 2 + 1];
  const facing = hall.side;
  const at = (i: number, mark: Icon) => STANDS[i] && button(mark === 'left' ? [icon('left'), STANDS[i].name] : [STANDS[i].name, icon('right')], () => (narrowPage.matches && (i % 2 ? 1 : -1) !== facing ? hall.look(i % 2 ? 1 : -1) : go(standName(i))), narrowPage.matches && (i % 2 ? 1 : -1) === facing ? 'dark' : '');
  const buttons = [at(a, 'left'), at(b, 'right')].filter(Boolean);
  if (narrowPage.matches) buttons.forEach((x, k) => {
    if ((k ? 1 : -1) === facing) x.replaceChildren(`Stop at ${STANDS[k ? b : a].name}`);
  });
  $('actions').replaceChildren(...(walkedYet ? [] : [Object.assign(document.createElement('p'), { className: 'hint', textContent: matchMedia('(pointer: coarse)').matches ? 'Swipe up or down to walk. Tap a car to stop there.' : 'Scroll to walk. Click a car to stop at its stand.' })]), div('', ...buttons));
  strip.children[a].scrollIntoView({ block: 'nearest', inline: 'center' });
}
let faced: number | undefined;
function moved(): void {
  strip.style.setProperty('--along', String(hall.along));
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
  } else if (what === 'end') location.href = './lmp900.html';
  else if (spot.stand === what.stand && what.car !== undefined) go(STANDS[what.stand].teams[spot.team].cars[what.car].id);
  else if (spot.stand !== what.stand) go(standName(what.stand));
}
function film(run: boolean): void {
  hall.roll(run);
  document.body.classList.toggle('filming', run);
  const stop = document.querySelector<HTMLButtonElement>('.stop');
  if (stop) (stop.hidden = !run), run && stop.focus({ preventScroll: true });
}

// The floor plan. Everything in the garage is on it; only this hall can be walked so far.
const plan = $<HTMLDialogElement>('plan');
const words = $<HTMLInputElement>('words');
const map = $('map');
interface Find {
  id: string;
  /** What the plan marks. */
  place: string;
  title: string;
  about: string;
  picture?: string;
  open: string | (() => void);
  text: string;
  team: string;
  cars: number;
}
const plainText = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const finds: Find[] = classes.flatMap((c) => c.makes.flatMap((make) => make.teams.map((t): Find => {
  const stand = c.id === 'class-1' ? STANDS.findIndex((s) => `class-1-${s.id}` === make.id) : -1;
  const team = stand >= 0 ? STANDS[stand].teams.findIndex((x) => x.name === t.name) : 0;
  const about = c.id === 'gt3' ? 'GT3' : `${make.name}, ${c.name}`;
  return {
    id: t.id, place: make.id, title: t.name, about: `${about}, ${plural(t.cars.length, 'car')}`, picture: pictureOf(t.cars[0]), team: teamIdOf(t.name), cars: t.cars.length,
    text: plainText(`${t.name} ${make.name} ${c.name} ${c.id === 'gt3' ? t.cars.map((x) => x.name).join(' ') : ''}`),
    open: stand >= 0 ? () => { plan.close(); go(standName(stand, team)); } : t.cars[0].link,
  };
})));
function follow(f: Find): void {
  if (typeof f.open === 'string') location.href = f.open;
  else f.open();
}
function drawPlan(): void {
  const COLOURS: Record<string, string> = { 'class-1': '#ffc21f', lmp900: '#1f8fd6', gt1: '#f6ecd6', gt3: '#17181b' };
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
  const sections = classes.map((c) => {
    const cars = c.makes.reduce((n, m) => n + m.teams.reduce((k, t) => k + t.cars.length, 0), 0);
    const here = c.id === 'class-1';
    const makes = here ? STANDS.map((s) => c.makes.find((m) => m.id === `class-1-${s.id}`)!) : c.makes;
    const spots = div(here ? 'spots two' : 'spots', ...makes.map((m, i) => {
      const src = m.badge ? badges(`../assets/${m.badge}`) : logos(`../assets/logos/${teamIdOf(m.name)}-on-light.webp`);
      const f = finds.find((x) => x.place === m.id)!;
      const face = src ? img(src) : span(m.name === 'Other liveries' ? 'Other' : m.name);
      const tile = typeof f.open === 'string' ? link([face], m.badge ? f.open.replace(/\/.*/, (rest) => rest.replace(/#.*/, `#${m.id.slice(c.id.length + 1)}`)) : f.open, 'tile') : button([face], () => follow(f), 'tile');
      tile.id = `at-${m.id}`;
      tile.title = m.name;
      tile.setAttribute('aria-label', here ? `Stand ${twoDigits(i + 1)}, ${m.name}` : `${m.name}, ${c.name}`);
      return tile;
    }));
    return section(here ? 'wide' : '', COLOURS[c.id], heading(c.name, here ? `${cars} cars, ${makes.length} makes` : `${cars} cars`), spots);
  });
  const guest = (name: string, colour: string) => section('guest', colour, heading(name, 'Guest hall'), link(['See its cars by team'], './garage.html', 'enter'));
  map.append(...sections, guest('RallyX', '#d8121f'), guest('Parc Fermé', '#0d6b52'));
}
/** The pink line on the plan, from where you are to a stand. It stays in the aisles. */
function route(f: Find | undefined): void {
  map.querySelector('.target')?.classList.remove('target');
  const path = map.querySelector('path')!;
  path.setAttribute('d', '');
  const to = f && document.getElementById(`at-${f.place}`);
  const from = map.querySelector('.here');
  if (!to || !from) return;
  to.classList.add('target');
  if (to === from) return;
  const box = map.getBoundingClientRect();
  const at = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - box.left, top: r.top - box.top, bottom: r.bottom - box.top };
  };
  const [a, b] = [at(from), at(to)];
  const upper = at(document.getElementById(`at-class-1-${STANDS[0].id}`)!);
  const aisle = upper.bottom + 13;
  const start = `M${a.x} ${a.top > aisle ? a.top : a.bottom}V${aisle}`;
  if (to.closest('.wide')) path.setAttribute('d', `${start}H${b.x}V${b.top > aisle ? b.top : b.bottom}`);
  else {
    // Out at the end of the hall, and between the halls to the other one.
    const hallBox = to.closest('section')!.getBoundingClientRect();
    const edge = box.width - 7;
    path.setAttribute('d', `${start}H${edge}V${hallBox.top - box.top - 7}H${b.x}V${b.top}`);
  }
}
let best: Find | undefined;
function search(): void {
  const asked = plainText(words.value).split(/\s+/).filter(Boolean);
  const hits = asked.length ? finds.filter((f) => asked.every((w) => f.text.includes(w))).sort((a, b) => Number(plainText(b.title).startsWith(asked[0])) - Number(plainText(a.title).startsWith(asked[0]))) : [];
  best = hits[0];
  const cars = hits.reduce((n, f) => n + f.cars, 0);
  $('found').textContent = !asked.length ? `${plural(finds.reduce((n, f) => n + f.cars, 0), 'car')} on show. Search, or pick a stand on the plan.` : hits.length ? `${plural(cars, 'car')} from ${plural(hits.length, 'team')}` : 'Nothing found. Try a make, such as Ferrari, or a team, such as Talon.';
  const one = hits.length > 1 && hits.every((f) => f.team === best!.team);
  $('results').replaceChildren(...hits.slice(0, 40).map((f, i) => {
    const text = span('');
    text.append(Object.assign(document.createElement('strong'), { textContent: f.title }), span(f.about));
    const el = typeof f.open === 'string' ? link([img(f.picture), text], f.open, 'result') : button([img(f.picture), text], () => follow(f), 'result');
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
  const here = spot.stand ?? Math.min(STANDS.length - 1, hall.row * 2);
  document.getElementById(`at-class-1-${STANDS[here].id}`)!.classList.add('here');
  plan.showModal();
  // On a phone the keyboard would hide the plan, so it waits for a tap.
  (matchMedia('(pointer: coarse)').matches ? $('plan-title') : words).focus();
  search();
}
words.addEventListener('input', search);
words.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && best) follow(best);
});
$('close').onclick = () => plan.close();
new ResizeObserver(() => plan.open && route(best)).observe(map);

document.querySelector('.search')!.append(icon('find'), span('Find a car, make or team'));
document.querySelector('.search')!.setAttribute('aria-label', 'Find a car, make or team');
document.querySelector('header .dark')!.append(icon('map'), 'Floor plan');
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-plan]')) b.onclick = openPlan;
const cars = button([icon('car'), 'Cars'], () => go('aisle'));
cars.setAttribute('aria-current', 'page');
$('tabs').append(cars, button([icon('map'), 'Find'], openPlan), link([icon('flag'), 'Teams'], './teams.html'), link([icon('brush'), 'Studio'], './index.html'));

addEventListener('keydown', (e) => {
  if (plan.open || e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;
  const { stand, team, car } = spot;
  if (e.key === 'Escape') {
    if (hall.filming) film(false);
    else if (car !== undefined) go(standName(stand!, team));
    else if (stand !== undefined) go('aisle');
    else return;
  } else if (car !== undefined && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const own = STANDS[stand!].teams[team].cars;
    go(own[(car + (e.key === 'ArrowRight' ? 1 : own.length - 1)) % own.length].id);
  } else if (car === undefined && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) go(standName(stand === undefined ? hall.row * 2 + (e.key === 'ArrowRight' ? 1 : 0) : (stand + (e.key === 'ArrowRight' ? 1 : STANDS.length - 1)) % STANDS.length));
  else if (stand === undefined && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) hall.stride(e.key === 'ArrowUp' ? 1 : -1);
  else return;
  e.preventDefault();
});

try {
  await fontsReady();
  let first = true;
  hall = createHall($<HTMLCanvasElement>('hall'), STANDS, {
    template: (s, far) => {
      const car = list.cars.find((c) => c.id === s.id)!;
      return loadModel(list, far ? { ...car, file: models(`../assets/class-1/${s.id}-far.glb`) } : car);
    },
    colours: (s) => CLASS1_COLOURS[s.id],
    painting: (id) => paintings(`../liveries/class-1/${id}.webp`),
    badge: (s) => badges(`../assets/class-1/badges/${s.id}.png`),
  }, {
    moved,
    picked,
    busy(loading) {
      if (loading && first) return;
      if (spot.car === undefined) say(loading ? 'Bringing in the cars…' : '', true);
      first = false;
    },
  });
  // Handy when looking for what makes it slow.
  Object.assign(globalThis, { hall });
  addEventListener('hashchange', arrive);
  if (location.hash.length > 1 && read(location.hash.slice(1)).stand !== undefined) arrive();
  else furnish();
  hall.start();
} catch (error) {
  console.error(error);
  status.replaceChildren('The hall needs 3D graphics (WebGL), which this browser doesn’t offer. ', link(['See pictures of every car'], './grid.html'));
  status.style.pointerEvents = 'auto';
}
