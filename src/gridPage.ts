/** The page with every car: for each class an overview with the badges, then a card for each team. A picture opens its car in 3D. */
import saved from '../liveries/liveries.json';
import type { Entry } from './library';
import { carsOf, type ClassId, type Pictured, pictured, type PicturedClass, type PicturedMake, type PicturedTeam, VIEWS, type View } from './pictures';
import { teamIdOf } from './teams';

const files = import.meta.glob<string>('../assets/pictures/**/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const badges = import.meta.glob<string>('../assets/{class-1,lmp900,lmp1,gt1,gte,single-seater,stock-car}/badges/*.png', { eager: true, query: '?url&no-inline', import: 'default' });
const pictureOf = ({ key }: Pictured, view: View) => files[`../assets/pictures/${key}-${view}.webp`];
const SIZE: Record<View, [number, number]> = { front: [480, 254], rear: [480, 254], side: [480, 142] };

const $ = (id: string) => document.getElementById(id)!;
/** An element with its properties and what is in it. */
function make<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...inside);
  return e;
}
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;

const all = pictured((saved as { liveries: Entry[] }).liveries);
let shown: ClassId | 'all' = 'all';
let view: View = 'front';

const badgeOf = ({ badge }: PicturedMake) => (badge ? [make('img', { className: 'badge', src: badges[`../assets/${badge}`], alt: '', loading: 'lazy' })] : []);
function image(car: Pictured, side: View, alt = ''): HTMLImageElement {
  const [width, height] = SIZE[side];
  return make('img', { loading: 'lazy', width, height, alt, src: pictureOf(car, side) });
}

/** Small side views, which lead to the team's card. */
function overview(makes: PicturedMake[]): HTMLElement {
  const mini = (car: Pictured, card: string) => {
    const a = make('a', { href: `#${card}`, title: car.name }, image(car, 'side', car.name));
    a.onclick = (e) => {
      e.preventDefault();
      goTo(card);
    };
    return a;
  };
  return make('div', { className: 'overview' }, ...makes.map((m) =>
    make('div', { className: 'line' },
      make('div', { className: 'who' }, ...badgeOf(m), make('b', {}, m.name)),
      make('div', { className: carsOf(m).length > 5 ? 'minis many' : 'minis' }, ...(m.plain ? [mini(m.plain, m.id)] : m.teams.flatMap((t) => t.cars.map((c) => mini(c, t.id))))))));
}
function goTo(card: string): void {
  document.querySelector('.found')?.classList.remove('found');
  $(card).classList.add('found');
  $(card).scrollIntoView({ block: 'center' });
}

/** The pictures that change with the buttons above. */
const turning: [HTMLImageElement, Pictured][] = [];
function card(m: PicturedMake, team?: PicturedTeam): HTMLElement {
  const cars = team?.cars ?? [m.plain!];
  const tiles = cars.map((car) => {
    const img = image(car, view, car.name);
    turning.push([img, car]);
    // A team's cars are told apart by the number on the door; the GT3's liveries each have a name.
    return make('a', { href: car.link }, img, ...(car.number || m.plain ? [] : [make('small', {}, car.name)]));
  });
  const other = m.id === 'gt3-other-liveries';
  const under = m.plain ? 'Plain paint' : other ? count(cars.length, 'car') : make('a', { href: `./team.html#${teamIdOf(team!.name)}` }, team!.name === m.name ? 'The whole team' : team!.name);
  return make('article', { id: team?.id ?? m.id, className: cars.length > 3 ? 'wide' : '' },
    make('div', { className: 'head' }, ...badgeOf(m), make('div', {}, make('h3', {}, m.name), make('p', {}, under))),
    make('div', { className: 'cars' }, ...tiles));
}

function section({ id, name, makes }: PicturedClass): HTMLElement {
  const cars = makes.flatMap(carsOf).length;
  const teams = makes.reduce((sum, m) => sum + m.teams.length, 0);
  const facts = id === 'gt3' ? count(cars, 'livery').replace('liverys', 'liveries') : `${count(makes.length, 'make')}, ${count(teams, 'team')}, ${count(cars, 'car')}`;
  const cards = makes.flatMap((m) => (m.plain ? [card(m)] : m.teams.map((t) => card(m, t))));
  return make('section', { id: `cars-${id}` },
    make('div', { className: 'title' }, make('div', {}, make('h2', {}, name), make('p', {}, facts)), ...(id === 'gt3' ? [] : [make('a', { href: `./${id}.html#all/every` }, 'See them together in 3D')])),
    overview(makes),
    make('div', { className: 'cards' }, ...cards));
}

function button(text: string, on: () => boolean, press: () => void): HTMLButtonElement {
  const b = make('button', { type: 'button', onclick: () => {
    press();
    update();
  } }, text);
  marks.push(() => b.setAttribute('aria-pressed', String(on())));
  return b;
}
const marks: (() => void)[] = [];

/** Show the chosen class and side, and keep them in the address, so that Back and a shared link return here. */
function update(): void {
  for (const m of marks) m();
  for (const { id } of all) $(`cars-${id}`).hidden = shown !== 'all' && shown !== id;
  document.body.dataset.view = view;
  const [width, height] = SIZE[view];
  for (const [img, car] of turning) if (!img.src.endsWith(new URL(pictureOf(car, view), location.href).pathname)) Object.assign(img, { width, height, src: pictureOf(car, view) });
  history.replaceState(null, '', `#${shown}${view === 'front' ? '' : `/${view}`}`);
}
function readAddress(): void {
  const [c, v] = location.hash.slice(1).split('/');
  shown = all.find(({ id }) => id === c)?.id ?? 'all';
  view = v in VIEWS ? (v as View) : 'front';
}

readAddress();
$('classes-shown').append(...all.map(section));
const choose = (id: ClassId | 'all') => () => {
  shown = id;
  scrollTo(0, 0);
};
$('classes').append(button('All', () => shown === 'all', choose('all')), ...all.map(({ id, name }) => button(name, () => shown === id, choose(id))));
$('sides').append(...(Object.entries(VIEWS) as [View, string][]).map(([v, name]) => button(name, () => view === v, () => (view = v))));
update();
addEventListener('hashchange', () => {
  readAddress();
  update();
});
