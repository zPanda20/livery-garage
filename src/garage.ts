/** The garage: every car and livery of the games, to look at. */
import { drawFallbackLivery, liveryLayout, type RaceCar } from 'race-manager-3d-engine/render';
import * as THREE from 'three';
import { buildCar, type Exhibit, type GameCar, loadGames } from './games';
import { MOST } from './lineup';
import { painting, tidy } from './paintings';
import { arrange, button, mark, nameCars, onPick, setCars } from './scene';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const grid = $('grid');

let all: Exhibit[] = [];
/** What the filters leave, in order. */
let found: Exhibit[] = [];
let shown: Exhibit | undefined;
/** One car, all of the team's cars, or this one livery on every car of its game. */
let look: 'one' | 'team' | 'cars' = 'one';
/** The car every livery is tried on, as "game/car". Empty: each on its own. */
let tried = '';
/** What stands in the picture, in order. */
let standing: Dressed[] = [];
let worn: THREE.Texture[] = [];
/** Counts what was asked for, so that a slow answer can't replace a newer choice. */
let asked = 0;

// The filters. Each offers only what goes with the others.
interface Dressed {
  e: Exhibit;
  on: GameCar;
}
interface Filter {
  select: HTMLSelectElement;
  any: string;
  /** Value and name of everything a livery counts as. */
  of(e: Exhibit): [value: string, name: string][];
}
const FILTERS: Record<string, Filter> = {
  game: { select: $('by-game'), any: 'All games', of: ({ list }) => [[list.game.id, list.game.name]] },
  make: { select: $('by-make'), any: 'Any manufacturer', of: ({ cars }) => cars.flatMap((c) => (c.make ? [[c.make, c.make]] : [])) },
  // The same id is the same team, also when its name differs from game to game.
  team: { select: $('by-team'), any: 'Any team', of: ({ team }) => (team ? [[team.id, team.name]] : []) },
  car: { select: $('by-car'), any: 'Any car', of: ({ list, cars }) => cars.map((c) => [`${list.game.id}/${c.id}`, carName(c)]) },
};
const carName = ({ make, name }: GameCar) => (make ? `${make} ${name}` : name);
const chosen = () => Object.fromEntries(Object.entries(FILTERS).map(([k, f]) => [k, f.select.value]));
const fits = (e: Exhibit, choice: Record<string, string>, but?: string) => Object.entries(FILTERS).every(([k, f]) => k === but || !choice[k] || f.of(e).some(([v]) => v === choice[k]));

/** Fill the filters and the list for a choice. */
function filter(choice: Record<string, string>): void {
  for (const [k, { select, any, of }] of Object.entries(FILTERS)) {
    const options = new Map<string, Set<string>>();
    for (const e of all) if (fits(e, choice, k)) for (const [value, name] of of(e)) options.set(value, (options.get(value) ?? new Set()).add(name));
    const named = [...options].map(([value, names]) => new Option([...names].join(' / '), value));
    if (k !== 'game') named.sort((a, b) => a.text.localeCompare(b.text));
    select.replaceChildren(new Option(any, ''), ...named);
    select.value = options.has(choice[k]) ? choice[k] : '';
  }
  found = all.filter((e) => fits(e, chosen()));
  list();
}
for (const [k, { select }] of Object.entries(FILTERS))
  select.onchange = () => {
    // What was chosen last counts: let go of the others if nothing has it all.
    const choice = chosen();
    const possible = all.some((e) => fits(e, choice));
    filter(possible ? choice : { [k]: select.value });
    if (look === 'team' && !FILTERS.team.select.value) look = 'one';
    void show(shown && found.includes(shown) ? shown : found[0]);
  };

const titleOf = ({ livery, team }: Exhibit) => team?.name ?? livery.name ?? livery.id;
/** "red-bull-cherry" of the team "red-bull" is "Cherry". */
const special = ({ livery, team }: Exhibit) => {
  const words = livery.id.replace(`${team?.id}-`, '').replaceAll('-', ' ');
  return words[0].toUpperCase() + words.slice(1);
};
const which = (e: Exhibit) => (!e.team ? '' : e.livery.oneOff ? `One-off: ${special(e)}` : `Car ${e.livery.seat ?? 1}`);
const keyOf = (e: Exhibit, c: GameCar) => `${e.list.game.id}/${c.id}`;
/** Its own car: the one in the filter, or else the first that can wear it. */
const ownCar = (e: Exhibit) => e.cars.find((c) => keyOf(e, c) === FILTERS.car.select.value) ?? e.cars[0];
/** The car it is shown on. All cars of a game share one template, so any of them can wear it. */
const carOf = (e: Exhibit) => e.list.cars.find((c) => keyOf(e, c) === tried) ?? ownCar(e);

/** Cards under the name of their game. Only the small pictures are loaded, when they come into view. */
function list(): void {
  const games = Map.groupBy(found, (e) => e.list.game.name);
  grid.replaceChildren(
    ...[...games].flatMap(([game, liveries]) => [
      Object.assign(document.createElement('h3'), { textContent: `${game} (${liveries.length})` }),
      ...liveries.map((e) => {
        const card = Object.assign(document.createElement('div'), { className: 'card' });
        const main = button('', () => {
          if (look === 'team') look = 'one';
          void show(e);
        });
        main.dataset.key = e.key;
        main.append(
          Object.assign(new Image(256, 144), { loading: 'lazy', src: e.picture, alt: '' }),
          Object.assign(document.createElement('span'), { textContent: titleOf(e) }),
          Object.assign(document.createElement('small'), { textContent: [which(e), e.team?.car && carName(e.cars[0])].filter(Boolean).join(' · ') }),
        );
        card.append(main);
        return card;
      }),
    ]),
  );
  $('count').textContent = `${found.length} ${found.length === 1 ? 'livery' : 'liveries'}`;
}

/** A livery's painting, or its two colours if that can't be loaded. */
async function paintOf(e: Exhibit): Promise<{ texture: THREE.Texture; missing: boolean }> {
  const loaded = await painting(e.image);
  if (loaded) return { texture: loaded, missing: false };
  const layout = liveryLayout(e.list.template);
  const canvas = Object.assign(document.createElement('canvas'), { width: layout.width, height: layout.height });
  drawFallbackLivery(canvas.getContext('2d')!, layout, e.livery.paint, e.livery.paint2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, missing: true };
}
/** Put a livery on a new car. */
async function dress({ e, on }: Dressed, paint: ReturnType<typeof paintOf>): Promise<{ car: RaceCar; texture: THREE.Texture; missing: boolean }> {
  const [car, { texture, missing }] = await Promise.all([buildCar(e.list, on), paint]);
  const { paint: first, paint2, number } = e.livery;
  car.setColours(first, paint2);
  car.setLiveryTexture(texture);
  car.setNumber(number?.value ?? '', number);
  return { car, texture, missing };
}

const teamOf = (e: Exhibit) => all.filter((o) => o.team && o.team.id === e.team?.id);

/** Show a livery, its whole team, or the livery on every car. */
async function show(e: Exhibit | undefined): Promise<void> {
  if (!e) return;
  const mine = ++asked;
  shown = e;
  const team = teamOf(e);
  if ((look === 'team' && team.length < 2) || (look === 'cars' && e.list.cars.length < 2)) look = 'one';
  const own = ownCar(e);
  // Its own car goes first, to compare the others with.
  const wanted: Dressed[] = look === 'team' ? team.slice(0, MOST).map((o) => ({ e: o, on: carOf(o) })) : look === 'cars' ? [own, ...e.list.cars.filter((c) => c !== own)].map((on) => ({ e, on })) : [{ e, on: carOf(e) }];
  describe(e, team);
  note.textContent = 'Loading…';
  const addresses = new Set(wanted.map((w) => w.e.image));
  // Let go first of what isn't needed, so that there are never more than MOST paintings.
  if (worn.length + addresses.size > MOST) {
    standing = [];
    setCars([]);
    worn = [];
  }
  tidy(addresses, worn);
  // One painting for each livery, however many cars wear it.
  const paints = new Map([...new Set(wanted.map((w) => w.e))].map((o) => [o, paintOf(o)]));
  const results = await Promise.allSettled(wanted.map((w) => dress(w, paints.get(w.e)!)));
  const dressed = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  if (mine !== asked) return dressed.forEach(({ car }) => car.dispose());
  for (const r of results) if (r.status === 'rejected') console.error(r.reason);
  const old = worn;
  worn = [...new Set(dressed.map((d) => d.texture))];
  setCars(dressed.map((d) => d.car));
  tidy(addresses, worn);
  // A two-colour design is nobody's painting, so tidy() doesn't know it.
  for (const t of old) if (t instanceof THREE.CanvasTexture && !worn.includes(t)) t.dispose();
  standing = wanted.filter((_, i) => results[i].status === 'fulfilled');
  nameCars(standing.map(({ e: o, on }) => [titleOf(o), which(o), carName(on)].filter(Boolean).join(' · ')));
  // On every car: rows as wide as suits the picture, so that they are as large as they can be on a phone too.
  arrange(look === 'one' ? 'one' : 'grid', dressed.length, 0, look === 'cars' ? 1 : undefined);
  if (look === 'cars' && standing[0]?.on === own) mark(0);
  const lost = wanted.length - dressed.length;
  const bare = new Set(dressed.filter((d) => d.missing).map((d) => d.texture)).size;
  const on = carOf(e);
  const name =
    look === 'team' ? `${titleOf(e)}: ${wanted.length < team.length ? `${wanted.length} of ${team.length}` : wanted.length} cars.`
    : look === 'cars' ? `${[titleOf(e), which(e)].filter(Boolean).join(' · ')} on every car.${e.team?.car ? ` Blue mat: its own.` : ''} Tap one to see it alone.`
    : [titleOf(e), which(e), on === own || !e.team?.car ? carName(on) : `${carName(on)} (its own car: ${carName(own)})`, e.list.game.name].filter(Boolean).join(' · ');
  note.textContent = [name, lost && `${lost === 1 ? 'A car' : `${lost} cars`} couldn't be loaded.`, bare && `${bare === 1 ? 'A painting' : `${bare} paintings`} couldn't be loaded, so you see two colours.`].filter(Boolean).join(' ');
}

const wholeButton = button('Whole team', () => {
  look = look === 'team' ? 'one' : 'team';
  // The team page: all of its cars, in all games.
  if (look === 'team') filter({ team: shown!.team!.id });
  void show(shown);
});
const everyButton = button('Every car', () => {
  look = look === 'cars' ? 'one' : 'cars';
  void show(shown);
});
/** Which car to try the liveries on. It stays while you flick through them. */
const trying = Object.assign(document.createElement('select'), {
  onchange: () => {
    tried = trying.value;
    if (look === 'cars') look = 'one';
    void show(shown);
  },
});
trying.setAttribute('aria-label', 'Show it on');
/** The same livery on the next car in the list. */
const stepCar = (by: number) => {
  const { options, selectedIndex, length } = trying;
  trying.value = options[(selectedIndex + by + length) % length].value;
  trying.onchange!(new Event('change'));
};
const carSteps = Object.assign(document.createElement('div'), { id: 'trying' });
carSteps.append(button('‹ Car', () => stepCar(-1)), trying, button('Car ›', () => stepCar(1)));
/** A tap on one of several cars shows that one alone. */
onPick((index) => {
  const pick = index === undefined || look === 'one' ? undefined : standing[index];
  if (!pick) return;
  if (look === 'cars') tried = pick.on === ownCar(pick.e) ? '' : keyOf(pick.e, pick.on);
  look = 'one';
  void show(pick.e);
});
const step = (by: number) => {
  if (!found.length) return;
  if (look === 'team') look = 'one';
  const at = shown ? found.indexOf(shown) : -1;
  const next = found[(at + by + found.length) % found.length];
  void show(next);
  // On a phone the list is under the picture: going to the card would scroll the picture away.
  const beside = $('stage').offsetWidth < innerWidth;
  if (beside) grid.querySelector(`[data-key="${next.key}"]`)?.scrollIntoView({ block: 'nearest' });
};
$('modes').append(button('‹ Previous', () => step(-1)), button('Next ›', () => step(1)), wholeButton, everyButton, carSteps);
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof Element && e.target.closest('select, input'))) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

/** The panel about the team, the marked card, and the address, which can be shared. */
function describe(e: Exhibit, team: Exhibit[]): void {
  $('team').hidden = !e.team;
  if (e.team) {
    $('team-name').textContent = [...new Set(team.map((o) => o.team!.name))].join(' / ');
    $('team-colours').replaceChildren(...e.team.colours.map((c) => Object.assign(document.createElement('span'), { title: c, style: `background:${c}` })));
    const games = Map.groupBy(team, (o) => o.list.game.name);
    $('team-games').textContent = [...games].map(([game, l]) => `${game}: ${[...new Set(l.map((o) => (o.team!.car ? carName(o.cars[0]) : `${l.length} cars`)))].join(', ')}`).join(' · ');
  }
  wholeButton.hidden = team.length < 2;
  wholeButton.setAttribute('aria-pressed', String(look === 'team'));
  const { cars } = e.list;
  everyButton.hidden = carSteps.hidden = cars.length < 2;
  everyButton.setAttribute('aria-pressed', String(look === 'cars'));
  // Its own car is the first choice already.
  const byName = cars.filter((c) => !e.team?.car || c !== ownCar(e)).sort((a, b) => carName(a).localeCompare(carName(b)));
  trying.replaceChildren(new Option(e.team?.car ? `On its own ${carName(ownCar(e))}` : 'On any car', ''), ...byName.map((c) => new Option(`On the ${carName(c)}`, keyOf(e, c))));
  trying.value = byName.some((c) => keyOf(e, c) === tried) ? tried : '';
  for (const b of grid.querySelectorAll<HTMLElement>('[data-key]')) {
    const on = look !== 'team' && b.dataset.key === e.key;
    b.setAttribute('aria-pressed', String(on));
  }
  const state = new URLSearchParams(Object.entries({ ...chosen(), show: e.key, on: tried, whole: look === 'team' ? '1' : '', every: look === 'cars' ? '1' : '' }).filter(([, v]) => v));
  history.replaceState(null, '', `#${state}`);
}
function readAddress(): void {
  const { show: key, on = '', whole, every, ...choice } = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  filter(choice);
  const wanted = all.find((e) => e.key === key);
  tried = on;
  look = whole === '1' ? 'team' : every === '1' ? 'cars' : 'one';
  void show(wanted ?? found[0]);
}

const { all: everything, missing } = await loadGames();
all = everything;
const problem = $('problem');
problem.hidden = !missing.length;
problem.textContent = `${missing.join(' and ')} couldn't be reached, so ${missing.length === 1 ? 'its' : 'their'} cars are missing. Reload the page to try again.`;
if (all.length) {
  readAddress();
  addEventListener('hashchange', readAddress);
} else note.textContent = 'There is nothing to show yet.';
