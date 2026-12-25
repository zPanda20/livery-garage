/** The garage: every car and livery of the games, to look at. */
import { drawFallbackLivery, liveryLayout, type RaceCar } from 'race-manager-3d-engine/render';
import * as THREE from 'three';
import { buildCar, type Exhibit, type GameCar, loadGames } from './games';
import { MOST } from './lineup';
import { painting, tidy } from './paintings';
import { arrange, button, nameCars, setCars } from './scene';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const grid = $('grid');

let all: Exhibit[] = [];
/** What the filters leave, in order. */
let found: Exhibit[] = [];
let shown: Exhibit | undefined;
/** Showing all of the team's cars instead of one. */
let whole = false;
let worn: THREE.Texture[] = [];
/** Counts what was asked for, so that a slow answer can't replace a newer choice. */
let asked = 0;

// The filters. Each offers only what goes with the others.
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
    whole &&= !!FILTERS.team.select.value;
    void show(shown && found.includes(shown) ? shown : found[0]);
  };

const titleOf = ({ livery, team }: Exhibit) => team?.name ?? livery.name ?? livery.id;
/** "red-bull-cherry" of the team "red-bull" is "Cherry". */
const special = ({ livery, team }: Exhibit) => {
  const words = livery.id.replace(`${team?.id}-`, '').replaceAll('-', ' ');
  return words[0].toUpperCase() + words.slice(1);
};
const which = (e: Exhibit) => (!e.team ? '' : e.livery.oneOff ? `One-off: ${special(e)}` : `Car ${e.livery.seat ?? 1}`);
/** The car it is shown on: the one in the filter, or else the first that can wear it. */
const carOf = (e: Exhibit) => e.cars.find((c) => `${e.list.game.id}/${c.id}` === FILTERS.car.select.value) ?? e.cars[0];

/** Cards under the name of their game. Only the small pictures are loaded, when they come into view. */
function list(): void {
  const games = Map.groupBy(found, (e) => e.list.game.name);
  grid.replaceChildren(
    ...[...games].flatMap(([game, liveries]) => [
      Object.assign(document.createElement('h3'), { textContent: `${game} (${liveries.length})` }),
      ...liveries.map((e) => {
        const card = Object.assign(document.createElement('div'), { className: 'card' });
        const main = button('', () => {
          whole = false;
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

/** Put a livery on a new car. Without its painting it gets its two colours. */
async function dress(e: Exhibit): Promise<{ car: RaceCar; texture: THREE.Texture; missing: boolean }> {
  const [car, loaded] = await Promise.all([buildCar(e.list, carOf(e)), painting(e.image)]);
  const { paint, paint2, number } = e.livery;
  let texture = loaded;
  if (!texture) {
    const layout = liveryLayout(e.list.template);
    const canvas = Object.assign(document.createElement('canvas'), { width: layout.width, height: layout.height });
    drawFallbackLivery(canvas.getContext('2d')!, layout, paint, paint2);
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  car.setColours(paint, paint2);
  car.setLiveryTexture(texture);
  car.setNumber(number?.value ?? '', number);
  return { car, texture, missing: !loaded };
}

const teamOf = (e: Exhibit) => all.filter((o) => o.team && o.team.id === e.team?.id);

/** Show a livery, or its whole team. */
async function show(e: Exhibit | undefined): Promise<void> {
  if (!e) return;
  const mine = ++asked;
  shown = e;
  const team = teamOf(e);
  whole &&= team.length > 1;
  const wanted = whole ? team.slice(0, MOST) : [e];
  describe(e, team);
  note.textContent = 'Loading…';
  const addresses = new Set(wanted.map((w) => w.image));
  // Let go first of what isn't needed, so that there are never more than MOST paintings.
  if (worn.length + wanted.length > MOST) {
    setCars([]);
    worn = [];
  }
  tidy(addresses, worn);
  const results = await Promise.allSettled(wanted.map(dress));
  const dressed = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  if (mine !== asked) return dressed.forEach(({ car }) => car.dispose());
  for (const r of results) if (r.status === 'rejected') console.error(r.reason);
  const old = worn;
  worn = dressed.map((d) => d.texture);
  setCars(dressed.map((d) => d.car));
  tidy(addresses, worn);
  // A two-colour design is nobody's painting, so tidy() doesn't know it.
  for (const t of old) if (t instanceof THREE.CanvasTexture && !worn.includes(t)) t.dispose();
  nameCars(results.flatMap((r, i) => (r.status === 'fulfilled' ? [[titleOf(wanted[i]), which(wanted[i]), carName(carOf(wanted[i]))].filter(Boolean).join(' · ')] : [])));
  arrange(whole ? 'grid' : 'one', dressed.length);
  const lost = wanted.length - dressed.length;
  const bare = dressed.filter((d) => d.missing).length;
  const name = whole ? `${titleOf(e)}: ${wanted.length < team.length ? `${wanted.length} of ${team.length}` : wanted.length} cars.` : [titleOf(e), which(e), carName(carOf(e)), e.list.game.name].filter(Boolean).join(' · ');
  note.textContent = [name, lost && `${lost === 1 ? 'A car' : `${lost} cars`} couldn't be loaded.`, bare && `${bare === 1 ? 'A painting' : `${bare} paintings`} couldn't be loaded, so you see two colours.`].filter(Boolean).join(' ');
}

const wholeButton = button('Whole team', () => {
  whole = !whole;
  // The team page: all of its cars, in all games.
  if (whole) filter({ team: shown!.team!.id });
  void show(shown);
});
const step = (by: number) => {
  if (!found.length) return;
  whole = false;
  const at = shown ? found.indexOf(shown) : -1;
  const next = found[(at + by + found.length) % found.length];
  void show(next);
  grid.querySelector(`[data-key="${next.key}"]`)?.scrollIntoView({ block: 'nearest' });
};
$('modes').append(button('‹ Previous', () => step(-1)), button('Next ›', () => step(1)), wholeButton);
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
  wholeButton.setAttribute('aria-pressed', String(whole));
  for (const b of grid.querySelectorAll<HTMLElement>('[data-key]')) {
    const on = !whole && b.dataset.key === e.key;
    b.setAttribute('aria-pressed', String(on));
  }
  const state = new URLSearchParams(Object.entries({ ...chosen(), show: e.key, whole: whole ? '1' : '' }).filter(([, v]) => v));
  history.replaceState(null, '', `#${state}`);
}
function readAddress(): void {
  const { show: key, whole: all1, ...choice } = Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  filter(choice);
  const wanted = all.find((e) => e.key === key);
  whole = all1 === '1';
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
