/** The page with every team: a card for each, with its cars from every series. A card opens the team in 3D. */
import saved from '../liveries/liveries.json';
import type { Entry } from './library';
import { type GameList, loadLists } from './lists';
import { logoOf } from './logos';
import { pictured } from './pictures';
import { carsIn, type Team, type TeamCar, teamsFrom } from './teams';

const files = import.meta.glob<string>('../assets/pictures/**/*-front.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
function make<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...inside);
  return e;
}
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;
const words = $<HTMLInputElement>('words');

const classes = pictured((saved as { liveries: Entry[] }).liveries);
let teams: Team[] = [];
let series = '';

const image = (car: TeamCar) => make('img', { loading: 'lazy', width: 480, height: 270, alt: car.name, src: car.picture ?? files[`../assets/pictures/${car.key}-front.webp`] });
const card = (team: Team) =>
  make('a', { className: 'team-card', href: `./team.html#${team.id}` },
    make('div', { className: 'team-head' }, make('div', {}, make('h3', {}, team.name), make('p', {}, count(carsIn(team), 'car'))), ...logoOf(team)),
    ...team.series.map((s) => make('div', { className: 'team-line' }, make('b', {}, `${s.name} (${s.cars.length})`), make('div', {}, ...s.cars.slice(0, 4).map(image)))));

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
function matches(team: Team): boolean {
  if (series && !team.series.some((s) => s.id === series)) return false;
  const text = plain([team.name, ...team.series.flatMap((s) => [s.name, ...s.cars.map((c) => c.name)])].join(' '));
  return plain(words.value).split(/\s+/).every((w) => text.includes(w));
}

function draw(): void {
  const all = new Map(teams.flatMap((t) => t.series.map((s) => [s.id, s.name] as const)));
  // In the order of the classes, then the games.
  const order = [...classes.map((c) => c.id as string), ...[...all.keys()].filter((id) => !classes.some((c) => c.id === id))].filter((id) => all.has(id));
  $('series').replaceChildren(...['', ...order].map((id) => {
    const b = make('button', { type: 'button', onclick: () => {
      series = id;
      draw();
      scrollTo(0, 0);
    } }, id ? all.get(id)! : 'All');
    b.setAttribute('aria-pressed', String(id === series));
    return b;
  }));
  const found = teams.filter(matches);
  const parts: [string, Team[]][] = [['In several series', found.filter((t) => t.series.length > 1)], ['In one series', found.filter((t) => t.series.length === 1)]];
  $('teams-shown').replaceChildren(...parts.filter(([, own]) => own.length).map(([title, own]) =>
    make('section', {}, make('div', { className: 'title' }, make('div', {}, make('h2', {}, title), make('p', {}, `${count(own.length, 'team')}, ${count(own.reduce((sum, t) => sum + carsIn(t), 0), 'car')}`))), make('div', { className: 'team-cards' }, ...own.map(card)))));
  $('status').hidden = !!found.length;
  $('status').textContent = 'No team fits that.';
  // Kept in the address, so that Back from a team returns here.
  history.replaceState(null, '', `#${new URLSearchParams(Object.entries({ series, find: words.value.trim() }).filter(([, v]) => v))}`);
}
words.oninput = draw;

function readAddress(): void {
  const asked = new URLSearchParams(location.hash.slice(1));
  series = asked.get('series') ?? '';
  words.value = asked.get('find') ?? '';
}
readAddress();
addEventListener('hashchange', () => {
  readAddress();
  draw();
});

const show = (lists: GameList[]) => {
  teams = teamsFrom(classes, lists);
  draw();
};
// The games' lists mostly come at once. If one takes long, the cars from here don't wait for it.
const coming = loadLists();
const early = setTimeout(() => show([]), 2500);
const { lists, missing } = await coming;
clearTimeout(early);
show(lists);
const problem = $('problem');
problem.hidden = !missing.length;
problem.textContent = `${missing.join(' and ')} couldn't be reached, so ${missing.length === 1 ? 'its' : 'their'} cars are missing. Reload the page to try again.`;
