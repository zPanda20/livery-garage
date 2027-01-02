/** One team: its cars from every series together in 3D, a row for each series, or one car alone. */
import { setBigNumber } from './bigNumbers';
import { drawFallbackLivery, liveryLayout, type RaceCar } from 'race-manager-3d-engine/render';
import * as THREE from 'three';
import saved from '../liveries/liveries.json';
import { CLASS1, CLASS1_BOX } from './class1';
import { buildCar, type GameList, loadLists, withStudioCar } from './games';
import { GT1, GT1_BOX } from './gt1';
import { GT3_BOX, GT3_CARS } from './gt3';
import { GTE, GTE_BOX } from './gte';
import type { Entry } from './library';
import { groupedRows } from './lineup';
import { HYPERCARS, HYPERCAR_BOX } from './hypercar';
import { LMP1, LMP1_BOX } from './lmp1';
import { LMP900, LMP900_BOX } from './lmp900';
import { logoOf } from './logos';
import { load, sizeFor } from './paintings';
import { pictured } from './pictures';
import { arrange, button, mark, nameCars, onPick, setCars } from './scene';
import { listOf } from './series';
import { GP2, GP2_BOX } from './gp2';
import { R500, R500_BOX } from './r500';
import { SINGLE, SINGLE_BOX } from './singleSeater';
import { STOCK, STOCK_BOX } from './stockCar';
import { VOLTX, VOLTX_BOX } from './voltx';
import { carsIn, type Team, type TeamCar, teamIdOf, teamsFrom, type TeamSeries } from './teams';

const pictures = import.meta.glob<string>('../assets/pictures/**/*-front.webp', { eager: true, query: '?url&no-inline', import: 'default' });
const assets = import.meta.glob<string>(['../assets/{class-1,lmp900,lmp1,hypercar,gt1,gte,gt3,single-seater,gp2,r500,stock-car,voltx}/*.glb', '../assets/{class-1,lmp900,lmp1,hypercar,gt1,gte,gt3,single-seater,gp2,r500,stock-car,voltx}/badges/*.png'], { eager: true, query: '?url', import: 'default' });
const paintings = import.meta.glob<string>('../liveries/**/*.webp', { eager: true, query: '?url', import: 'default' });
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const asset = (series: string) => (name: string) => assets[`../assets/${series}/${name}`];

/** Where each series has its cars. */
const lists = new Map<string, GameList>([
  ['class-1', listOf('class-1', 'Class 1', CLASS1_BOX, CLASS1, asset('class-1'))],
  ['lmp900', listOf('lmp900', 'LMP900', LMP900_BOX, LMP900, asset('lmp900'))],
  ['lmp1', listOf('lmp1', 'LMP1', LMP1_BOX, LMP1, asset('lmp1'))],
  ['hypercar', listOf('hypercar', 'Hypercar', HYPERCAR_BOX, HYPERCARS, asset('hypercar'))],
  ['gt1', listOf('gt1', 'GT1', GT1_BOX, GT1, asset('gt1'))],
  ['gte', listOf('gte', 'GTE', GTE_BOX, GTE, asset('gte'))],
  ['single-seater', listOf('single-seater', 'Single Seater', SINGLE_BOX, SINGLE, asset('single-seater'))],
  ['gp2', listOf('gp2', 'GP2', GP2_BOX, GP2, asset('gp2'))],
  ['r500', listOf('r500', 'R500', R500_BOX, R500, asset('r500'))],
  ['stock-car', listOf('stock-car', 'Stock Car', STOCK_BOX, STOCK, asset('stock-car'))],
  ['voltx', listOf('voltx', 'VoltX', VOLTX_BOX, VOLTX, asset('voltx'))],
  ['gt3', withStudioCar(listOf('gt3', 'GT3', GT3_BOX, GT3_CARS, asset('gt3')))],
]);

interface Shown {
  series: TeamSeries;
  car: TeamCar;
}
let teams: Team[] = [];
let team: Team;
/** Only this series, or all of them. */
let only: string | undefined;
/** The car that stands alone: its place in its series. */
let alone: number | undefined;
let track = false;
let standing: Shown[] = [];
let worn: THREE.Texture[] = [];
/** How many cars, and how many paintings, couldn't be loaded. */
let [lost, bare] = [0, 0];
/** Counts what was asked for, so that a slow answer can't replace a newer choice. */
let asked = 0;

const nameOf = ({ series, car }: Shown) => `${series.name} · ${car.name}`;

/** The painting, or two colours if it can't be loaded. */
async function paint({ series, car }: Shown, size: number): Promise<{ texture: THREE.Texture; bare: boolean }> {
  const url = car.key ? paintings[`../liveries/${car.painting}`] : car.painting;
  try {
    return { texture: await load(url, size), bare: false };
  } catch (error) {
    console.error(error);
    const list = lists.get(series.id)!;
    const layout = liveryLayout(list.cars.find((c) => c.id === car.model)?.template ?? list.template);
    const canvas = Object.assign(document.createElement('canvas'), { width: layout.width, height: layout.height });
    drawFallbackLivery(canvas.getContext('2d')!, layout, car.paint, car.paint2);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { texture, bare: true };
  }
}
async function build(shown: Shown, size: number): Promise<{ shown: Shown; car: RaceCar; texture: THREE.Texture; bare: boolean }> {
  const { series, car } = shown;
  const list = lists.get(series.id)!;
  const built = await buildCar(list, list.cars.find((c) => c.id === car.model)!);
  const { texture, bare } = await paint(shown, size);
  built.setColours(car.paint, car.paint2);
  built.setLiveryTexture(texture);
  if (car.numberStyle) setBigNumber(built, car.number.value, car.numberStyle);
  else built.setNumber(car.number.value, car.number);
  return { shown, car: built, texture, bare };
}

async function show(): Promise<void> {
  const mine = ++asked;
  describe();
  choose(undefined);
  const wanted = team.series.filter((s) => !only || s.id === only).flatMap((series) => series.cars.map((car): Shown => ({ series, car }))).filter((_, i) => alone === undefined || i === alone);
  const size = sizeFor(wanted.length);
  const ready: Awaited<ReturnType<typeof build>>[] = [];
  // A few at a time, so that a phone doesn't have to hold every full painting at once.
  for (let i = 0; i < wanted.length && mine === asked; i += 6) {
    note.textContent = wanted.length > 6 ? `Painting the cars: ${i} of ${wanted.length}…` : 'Loading…';
    for (const r of await Promise.allSettled(wanted.slice(i, i + 6).map((w) => build(w, size)))) {
      if (r.status === 'fulfilled') ready.push(r.value);
      else console.error(r.reason);
    }
  }
  if (mine !== asked) {
    for (const { car, texture } of ready) {
      car.dispose();
      texture.dispose();
    }
    return;
  }
  const old = worn;
  worn = ready.map((r) => r.texture);
  standing = ready.map((r) => r.shown);
  setCars(ready.map((r) => r.car));
  old.forEach((t) => t.dispose());
  nameCars(standing.map(nameOf));
  [lost, bare] = [wanted.length - ready.length, ready.filter((r) => r.bare).length];
  if (standing.length) place();
  tell();
}

/** What stands in the picture, and what went wrong. */
function tell(): void {
  note.textContent = [
    alone !== undefined && standing.length ? `${team.name}: ${nameOf(standing[0])}.` : `${team.name}: ${standing.length} cars. ${track ? 'Tap a car and the cameras follow it.' : 'Tap a car to see which it is.'}`,
    lost && `${lost === 1 ? 'A car' : `${lost} cars`} couldn't be loaded.`,
    bare && `${bare === 1 ? 'A painting' : `${bare} paintings`} couldn't be loaded, so you see two colours.`,
  ].filter(Boolean).join(' ');
}

/** In a row for each series, or as a pack on the track. */
function place(follow = 0): void {
  if (alone !== undefined) {
    arrange('one', 1);
    choose(0);
    return;
  }
  const groups = [...Map.groupBy(standing, (s) => s.series.id).values()].map((g) => g.length);
  arrange(track ? 'tv' : 'grid', standing.length, follow, groups.length > 1 ? groupedRows(groups) : 1);
  if (track) choose(follow);
}

/** Say which car was tapped, with the ways to see more of it. */
function choose(index: number | undefined): void {
  const pick = index === undefined ? undefined : standing[index];
  mark(alone === undefined ? index : undefined);
  $('chosen').hidden = !pick;
  if (!pick) return;
  const where = pick.car.key && pick.car.model !== 'gt3' ? `on the ${pick.series.name} page` : 'in the garage';
  $('chosen').replaceChildren(
    Object.assign(document.createElement('span'), { textContent: nameOf(pick) }),
    alone === undefined ? button('Show alone', () => single(pick)) : Object.assign(document.createElement('a'), { href: pick.car.link, textContent: `Open ${where}` }),
  );
}
onPick((index) => {
  if (alone !== undefined) return;
  if (!track) choose(index);
  else if (index !== undefined) place(index);
});
function single({ series, car }: Shown): void {
  [only, alone] = [series.id, series.cars.indexOf(car)];
  void show();
}

/** The buttons, the panel with the team's cars, and the address, which can be shared. */
function describe(): void {
  document.title = `${team.name} · Livery garage`;
  $<HTMLSelectElement>('by-team').value = team.id;
  $('team-name').textContent = team.name;
  if ($('logo').dataset.team !== team.id) {
    $('logo').dataset.team = team.id;
    $('logo').replaceChildren(...logoOf(team));
  }
  const n = carsIn(team);
  $('facts').textContent = `${n} ${n === 1 ? 'car' : 'cars'} in ${team.series.map((s) => s.name).join(', ')}`;
  const pressed = (b: HTMLButtonElement, on: boolean) => {
    b.setAttribute('aria-pressed', String(on));
    return b;
  };
  const group = (id?: string) => () => {
    [only, alone] = [id, undefined];
    void show();
  };
  const several = team.series.length > 1;
  $('which').replaceChildren(pressed(button('All cars', group()), !only && alone === undefined), ...(several ? team.series.map((s) => pressed(button(s.name, group(s.id)), only === s.id && alone === undefined)) : []));
  $('layout').hidden = alone !== undefined;
  $('layout').replaceChildren(...([[false, 'In rows'], [true, 'On the track']] as const).map(([t, name]) => pressed(button(name, () => {
    track = t;
    describe();
    if (!standing.length || note.textContent!.endsWith('…')) return;
    place();
    tell();
  }), t === track)));
  $('cars').replaceChildren(...team.series.map((series) => {
    const section = document.createElement('section');
    const tiles = document.createElement('div');
    tiles.append(...series.cars.map((car, i) => {
      const b = pressed(button('', () => single({ series, car })), only === series.id && alone === i);
      b.append(Object.assign(new Image(480, 270), { loading: 'lazy', alt: '', src: car.picture ?? pictures[`../assets/pictures/${car.key}-front.webp`] }), car.name);
      return b;
    }));
    section.append(Object.assign(document.createElement('h3'), { textContent: series.name }), tiles);
    return section;
  }));
  history.replaceState(null, '', `#${[team.id, only, alone !== undefined && alone + 1, track && alone === undefined && 'track'].filter(Boolean).join('/')}`);
}

/** #phantom-talon, #phantom-talon/gt1 or #phantom-talon/gt1/2, the first two also with /track. */
function readAddress(): void {
  const [id, ...rest] = location.hash.slice(1).split('/');
  team = teams.find((t) => t.id === id) ?? teams.find((t) => t.id === teamIdOf(id)) ?? teams[0];
  const series = team.series.find((s) => s.id === rest[0]);
  only = series?.id;
  const nth = Number(rest[1]);
  alone = series && series.cars[nth - 1] ? nth - 1 : undefined;
  track = rest.at(-1) === 'track';
  void show();
}

const byTeam = $<HTMLSelectElement>('by-team');
function go(id: string): void {
  team = teams.find((t) => t.id === id)!;
  only = alone = undefined;
  void show();
}
const step = (by: number) => () => go(teams[(teams.indexOf(team) + by + teams.length) % teams.length].id);
byTeam.onchange = () => go(byTeam.value);
const [before, after] = [button('‹', step(-1)), button('›', step(1))];
before.setAttribute('aria-label', 'Previous team');
after.setAttribute('aria-label', 'Next team');
$('pick').prepend(before);
$('pick').append(after);

const { lists: games, missing } = await loadLists();
for (const g of games) lists.set(g.game.id, g);
teams = teamsFrom(pictured((saved as { liveries: Entry[] }).liveries), games);
byTeam.append(...[...teams].sort((a, b) => a.name.localeCompare(b.name)).map((t) => new Option(t.name, t.id)));
const problem = $('problem');
problem.hidden = !missing.length;
problem.textContent = `${missing.join(' and ')} couldn't be reached, so ${missing.length === 1 ? 'its' : 'their'} cars are missing. Reload the page to try again.`;
readAddress();
addEventListener('hashchange', readAddress);
