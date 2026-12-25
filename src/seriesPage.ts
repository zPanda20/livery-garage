/** The page of a class of cars (Class 1, LMP900): pick a car, see it in its teams' liveries, in two colours, in its test livery or in a painted PNG, and get its template. */
import { configureLiveryTexture, drawFallbackLivery, type LiveryBox, type PlateStyle, type RaceCar } from 'race-manager-3d-engine/render';
import * as THREE from 'three';
import { buildCar, type GameList } from './games';
import { arrange, button, setCars } from './scene';
import { teamsOf, type FactoryLivery, type SeriesCar } from './series';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const [colour1, colour2, number] = [$<HTMLInputElement>('colour1'), $<HTMLInputElement>('colour2'), $<HTMLInputElement>('number')];
const plate = $<HTMLSelectElement>('plate');
const picker = $<HTMLInputElement>('file');

export interface Series<Id extends string> {
  id: string;
  name: string;
  box: LiveryBox;
  cars: SeriesCar<Id>[];
  /** Two colours to start with, after the pictures the cars were drawn from. */
  colours: Record<Id, [string, string]>;
  /** The address of a file of the class: a car, a template, a test livery or a badge. */
  asset(name: string): string;
  /** The address of a factory livery's painting. */
  painting(id: string): string;
}

interface Entry {
  car: SeriesCar;
  livery?: FactoryLivery;
}
type Seat = number | 'team';
type Look = 'factory' | 'colours' | 'test' | 'painting';
export async function seriesPage<Id extends string>({ id: series, name: title, box, cars: all, colours, asset, painting }: Series<Id>): Promise<void> {
  const COLOURS: Record<string, [string, string]> = colours;
  const { layout: LAYOUT } = all[0].spec;
  /** In the same form as a game's list, so that the garage's own code can build the cars. */
  const LIST: GameList = {
    format: 1,
    game: { id: series, name: title },
    files: location.href,
    template: box,
    cars: all.map(({ id, name, spec, badge }) => ({ id, name, file: asset(`${id}.glb`), livery: spec.livery, plates: spec.plates, lamps: spec.lamps, badge: { image: asset(`badges/${id}.png`), spots: badge } })),
    teams: [],
    liveries: [],
  };

  let look: Look = 'factory';
  /** The PNG from outside, and the car it was dropped on: a livery is for one car. */
  let dropped: { image: ImageBitmap; car: string } | undefined;
  /** The cars picked with the buttons, and which of a factory team's cars to show when that is one: its place in the list, or the whole team. */
  let picked: SeriesCar[] = [];
  let seat: Seat = 0;
  /** Which of the car's teams, when more than one runs it: its place in the list. */
  let team = 0;
  /** The cars in the picture. */
  let shown: Entry[] = [];
  let built: RaceCar[] = [];
  let worn: THREE.Texture[] = [];
  /** Counts what was asked for, so that a slow answer can't replace a newer choice. */
  let asked = 0;

  const alone = () => picked.length === 1;
  /** The whole team stands together only in its own liveries: the other looks are the same on every car. */
  const entries = (): Entry[] => {
    const [car] = picked;
    if (!alone()) return picked.map((c) => ({ car: c, livery: c.liveries[0] }));
    if (seat !== 'team') return [{ car, livery: crew()[seat] }];
    return look === 'factory' ? crew().map((livery) => ({ car, livery })) : [{ car }];
  };
  /** The liveries of the team in the picture. */
  const crew = (): FactoryLivery[] => teamsOf(picked[0])[team] ?? [];
  const coloursOf = ({ id }: SeriesCar): [string, string] => (alone() ? [colour1.value, colour2.value] : COLOURS[id]);

  async function paint({ car, livery }: Entry): Promise<THREE.Texture> {
    const url = look === 'test' ? asset(`${car.id}-test.png`) : look === 'factory' && livery ? painting(livery.id) : undefined;
    if (url) return configureLiveryTexture(await new THREE.TextureLoader().loadAsync(url));
    const canvas = Object.assign(document.createElement('canvas'), { width: LAYOUT.width, height: LAYOUT.height });
    const ctx = canvas.getContext('2d')!;
    if (look === 'painting' && dropped?.car === car.id) ctx.drawImage(dropped.image, 0, 0, LAYOUT.width, LAYOUT.height);
    else if (look === 'factory') {
      // No factory livery yet: plain paint. Where the canvas stays empty, Paint and Paint2 show their own colours.
      ctx.fillStyle = coloursOf(car)[0];
      if (!car.twoTone) ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
    } else drawFallbackLivery(ctx, LAYOUT, ...coloursOf(car));
    return configureLiveryTexture(new THREE.CanvasTexture(canvas));
  }

  /** Put the liveries, colours and numbers on the cars in the picture. */
  async function dress(): Promise<void> {
    const mine = ++asked;
    const textures = await Promise.all(shown.map(paint));
    if (mine !== asked) return textures.forEach((t) => t.dispose());
    built.forEach((c, i) => {
      c.setColours(...coloursOf(shown[i].car));
      c.setLiveryTexture(textures[i]);
    });
    worn.forEach((t) => t.dispose());
    worn = textures;
    setNumbers();
    examples.forEach(([l, b]) => {
      b.setAttribute('aria-pressed', String(l === look));
      if (l === 'factory') b.textContent = !picked.some((c) => c.liveries.length) ? 'Plain paint' : picked.some((c) => teamsOf(c).length > 1) ? 'Race teams' : 'Factory team';
      if (l === 'painting') b.hidden = dropped?.car !== picked[0].id || !alone();
    });
    teamButtons.forEach(([s, b]) => {
      b.setAttribute('aria-pressed', String(s === seat));
      b.hidden = typeof s === 'number' && s >= crew().length;
    });
    $('team').hidden = !alone() || look !== 'factory' || crew().length < 2;
    const teams = teamsOf(picked[0]);
    $('teams').hidden = !alone() || look !== 'factory' || teams.length < 2;
    $('teams').replaceChildren(...teams.map(([{ name }], t) => {
      const b = button(name, () => void show(picked, 0, t));
      b.setAttribute('aria-pressed', String(t === team));
      return b;
    }));
    note.textContent = `${describe()}. Drag to turn, scroll or pinch to zoom.`;
  }
  function setNumbers(): void {
    // The cars of one team count on from the number in the form.
    const first = Number(number.value);
    const together = alone() && built.length > 1 && number.value !== '' && Number.isInteger(first);
    built.forEach((c, i) => c.setNumber(together ? String(first + i) : number.value, { plate: plate.value as PlateStyle }));
  }
  function describe(): string {
    if (!alone()) return shown.map(({ car }) => (look === 'factory' && car.liveries[0]?.name) || car.name).join(', ');
    const [car] = picked;
    if (look !== 'factory' || !car.liveries.length) return car.name;
    const [{ name }] = crew();
    if (seat === 'team') return `${name}, the whole team`;
    return crew().length > 1 ? `${name}, car ${seat + 1}` : name;
  }

  /** Show other cars, or the same ones when what stands in the picture may have changed. */
  async function show(cars: SeriesCar[], which: Seat = 0, of = 0): Promise<void> {
    const mine = ++asked;
    const changed = cars.length !== picked.length || cars[0] !== picked[0];
    [picked, seat, team] = [cars, which, of];
    if (look === 'painting' && (!alone() || dropped?.car !== cars[0].id)) look = 'factory';
    const wanted = entries();
    note.textContent = 'Loading…';
    try {
      const next = await Promise.all(wanted.map(({ car }) => buildCar(LIST, LIST.cars.find(({ id }) => id === car.id)!)));
      if (mine !== asked) return next.forEach((c) => c.dispose());
      [shown, built] = [wanted, next];
      setCars(next);
      if (alone() && changed) [colour1.value, colour2.value] = COLOURS[cars[0].id];
      colour1.disabled = colour2.disabled = !alone();
      arrange(wanted.length === 1 ? 'one' : 'grid', wanted.length);
      await dress();
    } catch (error) {
      console.error(error);
      note.textContent = "The car couldn't be loaded. Reload the page to try again.";
      return;
    }
    carButtons.forEach(([list, b]) => b.setAttribute('aria-pressed', String(list.length === cars.length && list[0] === cars[0])));
    document.querySelector('figure')!.hidden = !alone();
    if (alone()) {
      const { id, name } = cars[0];
      $<HTMLImageElement>('template').src = asset(`${id}-template.png`);
      Object.assign($<HTMLAnchorElement>('download'), { href: asset(`${id}-template.png`), download: `${id}-livery-template.png`, textContent: `Download the ${name} template` });
      $('file-label').textContent = `Show a PNG painted for the ${name}`;
    }
    history.replaceState(null, '', alone() ? `#${cars[0].id}${team ? `/team-${team + 1}` : ''}${seat === 'team' ? '/team' : seat ? `/${seat + 1}` : ''}` : '#all');
  }

  const carButtons = [...all.map((c): SeriesCar[] => [c]), all as SeriesCar[]].map((list) => [list, button(list.length === 1 ? list[0].name : 'All', () => void show(list))] as const);
  $('modes').append(...carButtons.map(([, b]) => b));
  const LOOKS: [Look, string][] = [['factory', 'Factory team'], ['colours', 'Two colours'], ['test', 'Test livery'], ['painting', 'Your PNG']];
  const examples = LOOKS.map(([l, name]) => {
    const b = button(name, () => {
      look = l;
      void redress();
    });
    return [l, b] as const;
  });
  /** After another look: the whole team may have to come in or go. */
  const redress = () => (entries().length === shown.length ? dress() : show(picked, seat, team));
  const TEAM: [Seat, string][] = [[0, 'Car 1'], [1, 'Car 2'], [2, 'Car 3'], ['team', 'Whole team']];
  const teamButtons = TEAM.map(([s, name]) => [s, button(name, () => void show(picked, s, team))] as const);
  $('team').append(...teamButtons.map(([, b]) => b));
  $('examples').append(...examples.map(([, b]) => b));

  for (const input of [colour1, colour2])
    input.oninput = () => {
      if (look === 'factory' && (picked[0].liveries.length || (input === colour2 && !picked[0].twoTone))) look = 'colours';
      void redress();
    };
  for (const input of [number, plate]) input.oninput = setNumbers;

  async function useFile(file: File | undefined): Promise<void> {
    if (!file) return;
    if (!alone()) return void (note.textContent = 'Pick one car first: a livery is painted for one car.');
    const car = picked[0].id;
    let image: ImageBitmap;
    try {
      image = await createImageBitmap(file);
    } catch {
      note.textContent = `${file.name} couldn't be opened. Is it a PNG?`;
      return;
    }
    if (!alone() || picked[0].id !== car) return image.close();
    dropped?.image.close();
    dropped = { image, car };
    look = 'painting';
    await redress();
    const right = image.width === LAYOUT.width && image.height === LAYOUT.height;
    note.textContent = right ? file.name : `${file.name} is ${image.width} × ${image.height}, not ${LAYOUT.width} × ${LAYOUT.height}, so it is stretched to fit.`;
  }
  picker.onchange = () => {
    void useFile(picker.files?.[0]);
    picker.value = ''; // So that the same file can be chosen again after a change.
  };
  addEventListener('dragover', (e) => {
    e.preventDefault();
    document.body.classList.add('dragging');
  });
  addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) document.body.classList.remove('dragging');
  });
  addEventListener('drop', (e) => {
    e.preventDefault();
    document.body.classList.remove('dragging');
    void useFile(e.dataTransfer?.files[0]);
  });

  // #mazda, #mazda/2 or #mazda/team, and for a car's second team #cadillac/team-2, #cadillac/team-2/2 or #cadillac/team-2/team.
  const [name, ...rest] = location.hash.slice(1).split('/');
  const [start] = carButtons.find(([list]) => name === (list.length === 1 ? list[0].id : 'all')) ?? carButtons[0];
  const teams = start.length === 1 ? teamsOf(start[0]) : [];
  const which = Number(/^team-(\d+)$/.exec(rest[0] ?? '')?.[1] ?? 1) - 1;
  const of = teams[which] ? which : 0;
  const place = rest[rest.length - 1];
  const count = teams[of]?.length ?? 0;
  await show(start, place === 'team' && count > 1 ? 'team' : Number(place) >= 1 && Number(place) <= count ? Number(place) - 1 : 0, of);
}
