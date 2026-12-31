/** The page of a class of cars (Class 1, LMP900, LMP1, GT1, GTE, Single Seater, Stock Car): pick a car, see it in its teams' liveries, in two colours, in its test livery or in a painted PNG, and get its template. */
import { configureLiveryTexture, drawFallbackLivery, type LiveryBox, type PlateStyle, type RaceCar } from 'race-manager-3d-engine/render';
import * as THREE from 'three';
import { wearHelmet } from './helmetPaint';
import { type BigNumberStyle, DESIGNS, PLAIN_NUMBER, setBigNumber } from './bigNumbers';
import { buildCar } from './games';
import { load, sizeFor } from './paintings';
import { arrange, button, mark, nameCars, onPick, setCars } from './scene';
import { listOf, teamsOf, type FactoryLivery, type SeriesCar } from './series';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const [colour1, colour2, number] = [$<HTMLInputElement>('colour1'), $<HTMLInputElement>('colour2'), $<HTMLInputElement>('number')];
const plate = $<HTMLSelectElement>('plate');
/** Only on the page of cars with big numbers. There `plate` is their design. */
const [numberColour, numberOutline] = ['#number-colour', '#number-outline'].map((id) => document.querySelector<HTMLInputElement>(id));
if (numberColour) plate.replaceChildren(...Object.entries(DESIGNS).map(([id, name]) => new Option(name, id)));
const picker = $<HTMLInputElement>('file');

export interface Series<Id extends string> {
  id: string;
  name: string;
  box: LiveryBox;
  cars: SeriesCar<Id>[];
  /** Two colours for each car to start with. */
  colours: Record<Id, [string, string]>;
  /** The address of a file of the class: a car, a template, a test livery or a badge. */
  asset(name: string): string;
  /** The address of a factory livery's painting. */
  painting(id: string): string;
  /** What the drivers of open cars can wear. */
  helmets?: { name: string; url: string }[];
}

interface Entry {
  car: SeriesCar;
  livery?: FactoryLivery;
  /** Which of the team's cars it is, from 0. */
  place: number;
}
type Seat = number | 'team';
type Look = 'factory' | 'colours' | 'test' | 'painting';
export async function seriesPage<Id extends string>({ id: series, name: title, box, cars: all, colours, asset, painting, helmets = [] }: Series<Id>): Promise<void> {
  const COLOURS: Record<string, [string, string]> = colours;
  const { layout: LAYOUT } = all[0].spec;
  const LIST = listOf(series, title, box, all, asset);

  let look: Look = 'factory';
  /** The PNG from outside, and the car it was dropped on: a livery is for one car. */
  let dropped: { image: ImageBitmap; car: string } | undefined;
  /** The cars picked with the buttons, and which of a team's cars to show: its place in the list, or the whole team. With all makes together that goes for every team. */
  let picked: SeriesCar[] = [];
  let seat: Seat = 0;
  /** Which of the car's teams, when more than one runs it: its place in the list. */
  let team = 0;
  /** All makes together stand on the track, for the race cameras, and not in rows. */
  let track = false;
  /** The car that was clicked in the picture of all of them: its place in `shown`. */
  let chosen: number | undefined;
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
    if (!alone()) {
      // Colours and test liveries are the same for all of a make's cars, so one of each will do.
      if (look !== 'factory') return picked.map((c) => ({ car: c, place: 0 }));
      return picked.flatMap((c): Entry[] => {
        const teams = teamsOf(c);
        if (!teams.length) return seat === 'team' || seat === 0 ? [{ car: c, place: 0 }] : [];
        return teams.flatMap((t) => t.map((livery, place) => ({ car: c, livery, place })).filter(({ place }) => seat === 'team' || place === seat));
      });
    }
    if (seat !== 'team') return [{ car, livery: crew()[seat], place: seat }];
    return look === 'factory' ? crew().map((livery, place) => ({ car, livery, place })) : [{ car, place: 0 }];
  };
  /** The liveries of the team in the picture. */
  const crew = (): FactoryLivery[] => teamsOf(picked[0])[team] ?? [];
  const coloursOf = ({ id }: SeriesCar): [string, string] => (alone() ? [colour1.value, colour2.value] : COLOURS[id]);
  /** The team's own numbers on a car in the picture, as long as it wears the team's livery. */
  const styleOf = ({ livery }: Entry): BigNumberStyle | undefined => (look === 'factory' ? livery?.number : undefined);
  /** The livery the form's number fields were last set for. */
  let styled: string | undefined;
  /** Somebody wrote a number in the form, so it goes before the teams' own. */
  let typed = false;
  /** Somebody chose a plate in the form, so it goes before the teams' own. */
  let plated = false;

  // The drivers' helmets: all plain white, all one paint, or another paint for each car. The paints are loaded once and kept.
  const helmet = document.querySelector<HTMLSelectElement>('#helmet');
  const paints = new Map<string, Promise<THREE.Texture>>();
  async function putHelmetsOn(): Promise<void> {
    const [cars, entries, wanted] = [built, shown, helmet!.value];
    await Promise.all(cars.map(async (c, i) => {
      const at = entries[i].car.helmet;
      if (!at) return;
      const url = wanted === 'each' ? helmets[i % helmets.length].url : wanted;
      if (url && !paints.has(url)) paints.set(url, new THREE.TextureLoader().loadAsync(url).then(configureLiveryTexture));
      const texture = url ? await paints.get(url) : undefined;
      // Another choice, or other cars, may have come in between.
      if (cars === built && wanted === helmet!.value) wearHelmet(c.object, at, texture);
    })).catch((error) => console.error(error));
  }
  if (helmet) {
    helmet.append(new Option('Plain white', ''), ...helmets.map(({ name, url }) => new Option(name, url)), new Option('A different one for each car', 'each'));
    helmet.onchange = () => void putHelmetsOn();
  }

  async function paint({ car, livery }: Entry): Promise<THREE.Texture> {
    const url = look === 'test' ? asset(`${car.id}-test.png`) : look === 'factory' && livery ? painting(livery.painting ?? livery.id) : undefined;
    const size = sizeFor(shown.length);
    if (url) return load(url, size);
    const canvas = Object.assign(document.createElement('canvas'), { width: LAYOUT.width * size, height: LAYOUT.height * size });
    const ctx = canvas.getContext('2d')!;
    ctx.scale(size, size);
    if (look === 'painting' && dropped?.car === car.id) ctx.drawImage(dropped.image, 0, 0, LAYOUT.width, LAYOUT.height);
    else if (look === 'factory') {
      // No factory livery yet: plain paint. Where the canvas stays empty, Paint and Paint2 show their own colours.
      ctx.fillStyle = coloursOf(car)[0];
      if (!car.twoTone) ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
    } else drawFallbackLivery(ctx, car.spec.layout, ...coloursOf(car));
    return configureLiveryTexture(new THREE.CanvasTexture(canvas));
  }

  /** Put the liveries, colours and numbers on the cars in the picture. */
  async function dress(): Promise<void> {
    const mine = ++asked;
    const textures: THREE.Texture[] = [];
    // A few at a time, so that a phone doesn't have to hold every full painting at once.
    for (let i = 0; i < shown.length && mine === asked; i += 6) {
      if (shown.length > 6) note.textContent = `Painting the cars: ${i} of ${shown.length}…`;
      textures.push(...(await Promise.all(shown.slice(i, i + 6).map(paint))));
    }
    if (mine !== asked) return textures.forEach((t) => t.dispose());
    built.forEach((c, i) => {
      c.setColours(...((look === 'factory' && shown[i].livery?.colours) || coloursOf(shown[i].car)));
      c.setLiveryTexture(textures[i]);
    });
    worn.forEach((t) => t.dispose());
    worn = textures;
    styleForm();
    setNumbers();
    nameCars(shown.map(titleOf));
    examples.forEach(([l, b]) => {
      b.setAttribute('aria-pressed', String(l === look));
      if (l === 'factory') b.textContent = !picked.some((c) => c.liveries.length) ? 'Plain paint' : picked.some((c) => teamsOf(c).length > 1) ? 'Race teams' : 'Factory team';
      if (l === 'painting') b.hidden = dropped?.car !== picked[0].id || !alone();
    });
    teamButtons.forEach(([s, b]) => {
      b.setAttribute('aria-pressed', String(s === seat));
      b.hidden = typeof s === 'number' && s >= crew().length;
    });
    $('together').hidden = alone();
    fold(!alone());
    whoButtons.forEach(([s, b]) => {
      b.setAttribute('aria-pressed', String(s === seat));
      b.hidden = look !== 'factory';
    });
    layoutButtons.forEach(([t, b]) => b.setAttribute('aria-pressed', String(t === track)));
    stepButtons.forEach((b) => (b.hidden = !track));
    $('team').hidden = !alone() || look !== 'factory' || crew().length < 2;
    const teams = teamsOf(picked[0]);
    $('teams').hidden = !alone() || look !== 'factory' || teams.length < 2;
    $('teams').replaceChildren(...teams.map(([{ name }], t) => {
      const b = button(name, () => void show(picked, 0, t));
      b.setAttribute('aria-pressed', String(t === team));
      return b;
    }));
    note.textContent = alone() ? `${describe()}. Drag to turn, scroll or pinch to zoom.` : `${describe()}. ${track ? 'Tap a car and the cameras follow it.' : 'Tap a car to see which it is.'}`;
  }
  /** The teams of the class have given their cars race numbers. */
  const raced = all.some((c) => c.liveries.some((l) => l.race));
  /** The form shows the car's own number, and on cars with big ones its style, when it comes into the picture. After that they can be changed there. */
  function styleForm(): void {
    if (!raced && !numberColour) return;
    const livery = shown.length === 1 && look === 'factory' ? shown[0].livery?.id : undefined;
    if (livery === styled) return;
    styled = livery;
    if (numberColour && numberOutline) {
      const { design, colour, outline } = (livery && styleOf(shown[0])) || PLAIN_NUMBER;
      [plate.value, numberColour.value, numberOutline.value] = [design, colour, outline];
    }
    number.value = (livery && shown[0].livery?.race) || number.defaultValue;
    typed = false;
  }
  function setNumbers(): void {
    // The cars of one team count on from the number in the form.
    const first = Number(number.value);
    const counts = number.value !== '' && Number.isInteger(first);
    built.forEach((c, i) => {
      const race = look === 'factory' && !typed && built.length > 1 ? shown[i].livery?.race : undefined;
      const value = race ?? (counts && built.length > 1 ? String(first + shown[i].place) : number.value);
      if (numberColour && numberOutline) {
        const own = styleOf(shown[i]);
        const chosen = { design: plate.value as BigNumberStyle['design'], colour: numberColour.value, outline: numberOutline.value };
        setBigNumber(c, value, own ? { ...own, ...(built.length === 1 && chosen) } : chosen);
      }
      else c.setNumber(value, (look === 'factory' && !plated && shown[i].livery?.plate) || { plate: plate.value as PlateStyle });
    });
  }
  function describe(): string {
    if (!alone()) return `${title}: ${shown.length} cars`;
    const [car] = picked;
    if (look !== 'factory' || !car.liveries.length) return car.name;
    const [{ name }] = crew();
    if (seat === 'team') return `${name}, the whole team`;
    return crew().length > 1 ? `${name}, car ${seat + 1}` : name;
  }

  /** Show other cars, or the same ones when what stands in the picture may have changed. */
  async function show(cars: SeriesCar[], which: Seat = 0, of = 0, follow = 0): Promise<void> {
    const mine = ++asked;
    const changed = cars.length !== picked.length || cars[0] !== picked[0];
    [picked, seat, team] = [cars, which, of];
    choose(undefined);
    if (look === 'painting' && (!alone() || dropped?.car !== cars[0].id)) look = 'factory';
    const wanted = entries();
    note.textContent = 'Loading…';
    try {
      const next = await Promise.all(wanted.map(({ car }) => buildCar(LIST, LIST.cars.find(({ id }) => id === car.id)!)));
      if (mine !== asked) return next.forEach((c) => c.dispose());
      [shown, built] = [wanted, next];
      setCars(next);
      if (alone() && changed) [colour1.value, colour2.value] = COLOURS[cars[0].id];
      colour1.closest<HTMLElement>('.row')!.hidden = !alone();
      if (alone()) arrange(wanted.length === 1 ? 'one' : 'grid', wanted.length);
      else line(follow);
      if (helmet) {
        $('helmet-choice').hidden = !cars.some((c) => c.helmet);
        void putHelmetsOn();
      }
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
    history.replaceState(null, '', alone() ? `#${cars[0].id}${team ? `/team-${team + 1}` : ''}${seat === 'team' ? '/team' : seat ? `/${seat + 1}` : ''}` : `#all${seat === 'team' ? '/every' : seat ? `/${seat + 1}` : ''}${track ? '/track' : ''}`);
  }

  /** Put all makes in rows or on the track. */
  function line(follow = 0): void {
    // In rows, a team's cars stay side by side. Most teams have three.
    arrange(track ? 'tv' : 'grid', shown.length, follow, seat === 'team' && look === 'factory' ? 3 : 1);
    if (track) choose(follow);
  }
  const titleOf = ({ car, livery, place }: Entry) => (look === 'factory' && livery ? `${car.name} · ${livery.name}, car ${place + 1}` : car.name);
  /** Say which car was clicked, with a way to see it alone. */
  function choose(index: number | undefined): void {
    chosen = index;
    mark(index);
    const entry = index === undefined ? undefined : shown[index];
    $('chosen').hidden = !entry;
    if (!entry) return;
    const { car, livery, place } = entry;
    $('chosen').replaceChildren(
      Object.assign(document.createElement('span'), { textContent: titleOf(entry) }),
      button('Open', () => void show([car], livery && look === 'factory' ? place : 0, livery ? teamsOf(car).findIndex(([l]) => l.name === livery.name) : 0)),
    );
  }
  onPick((index) => {
    if (alone()) return;
    if (!track) choose(index);
    else if (index !== undefined) line(index);
  });

  const carButtons = [all as SeriesCar[], ...all.map((c): SeriesCar[] => [c])].map((list) => [list, button(list.length === 1 ? list[0].name : 'All together', () => void show(list))] as const);
  // With all cars together the makes' buttons make way for the picture.
  const unfold = button('Choose a make…', () => fold(false));
  // A class with a single car needs no button for all of them.
  $('modes').append(...carButtons.slice(all.length > 1 ? 0 : 1).map(([, b]) => b), unfold);
  function fold(on: boolean): void {
    for (const [list, b] of carButtons) b.hidden = on && list.length === 1;
    unfold.hidden = !on;
  }
  const LOOKS: [Look, string][] = [['factory', 'Factory team'], ['colours', 'Two colours'], ['test', 'Test livery'], ['painting', 'Your PNG']];
  const examples = LOOKS.map(([l, name]) => {
    const b = button(name, () => {
      look = l;
      void redress();
    });
    return [l, b] as const;
  });
  /** A button for each car of the class's largest team. */
  const seats = Array.from({ length: Math.max(3, ...all.flatMap((c) => teamsOf(c).map((t) => t.length))) }, (_, i): [Seat, string] => [i, `Car ${i + 1}`]);
  const WHO: [Seat, string][] = [[0, 'Car 1 of each team'], ...seats.slice(1), ['team', 'Every car']];
  const whoButtons = WHO.map(([s, name]) => [s, button(name, () => void show(picked, s))] as const);
  const LAYOUTS: [boolean, string][] = [[false, 'In rows'], [true, 'On the track']];
  const layoutButtons = LAYOUTS.map(([t, name]) => [t, button(name, () => {
    track = t;
    void show(picked, seat, 0, t ? chosen : 0);
  })] as const);
  const step = (by: number) => () => line(((chosen ?? 0) + by + shown.length) % shown.length);
  const stepButtons = [button('‹ Car ahead', step(-1)), button('Car behind ›', step(1))];
  $('together').append(...[whoButtons.map(([, b]) => b), layoutButtons.map(([, b]) => b), stepButtons].map((buttons) => {
    const group = document.createElement('div');
    group.append(...buttons);
    return group;
  }));
  /** After another look: the whole team may have to come in or go. */
  const redress = () => (entries().length === shown.length ? dress() : show(picked, seat, team));
  const TEAM: [Seat, string][] = [...seats, ['team', 'Whole team']];
  const teamButtons = TEAM.map(([s, name]) => [s, button(name, () => void show(picked, s, team))] as const);
  $('team').append(...teamButtons.map(([, b]) => b));
  $('examples').append(...examples.map(([, b]) => b));

  for (const input of [colour1, colour2])
    input.oninput = () => {
      if (look === 'factory' && (picked[0].liveries.length || (input === colour2 && !picked[0].twoTone))) look = 'colours';
      void redress();
    };
  for (const input of [plate, numberColour, numberOutline]) if (input) input.oninput = () => { plated = true; setNumbers(); };
  number.oninput = () => {
    typed = true;
    setNumbers();
  };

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

  // #all, #all/2 or #all/every, each also with /track. #mazda, #mazda/2 or #mazda/team, and for a car's second team #cadillac/team-2, #cadillac/team-2/2 or #cadillac/team-2/team.
  const [name, ...rest] = location.hash.slice(1).split('/');
  const [start] = carButtons.find(([list]) => name === (list.length === 1 ? list[0].id : 'all')) ?? carButtons[1];
  const teams = start.length === 1 ? teamsOf(start[0]) : [];
  const which = Number(/^team-(\d+)$/.exec(rest[0] ?? '')?.[1] ?? 1) - 1;
  const of = teams[which] ? which : 0;
  const place = rest[rest.length - 1];
  const count = teams[of]?.length ?? 0;
  if (start.length > 1) {
    track = place === 'track';
    return show(start, rest[0] === 'every' ? 'team' : seats[Number(rest[0]) - 1]?.[0] ?? 0);
  }
  await show(start, place === 'team' && count > 1 ? 'team' : Number(place) >= 1 && Number(place) <= count ? Number(place) - 1 : 0, of);
}
