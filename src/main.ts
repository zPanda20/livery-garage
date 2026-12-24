/** The preview page: a painted PNG on the GT3 car, with the engine's own shader and number plates. After Parc Fermé's liveries/preview. */
import * as THREE from 'three';
import { configureLiveryTexture, drawFallbackLivery, loadCar, type CarTemplate, type NumberStyle, type PlateStyle, setLamps } from 'race-manager-3d-engine/render';
import carUrl from '../assets/gt3.glb?url';
import templateUrl from '../assets/livery-template.png?url';
import testUrl from '../assets/test-livery.png?url';
import { GT3, LAYOUT } from './car';
import { COLOURS, type Details, matches, STATUSES, type Status, tagsFrom } from './library';
import { type Mode, MODES, MOST, MOST_COMPARED } from './lineup';
import { arrange, button, cars, haveCars, label } from './scene';
import { addDraft, change, detailsFile, type Item, items, load, undo } from './store';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const note = $('note');
const picker = $<HTMLInputElement>('file');
const [colour1, colour2, number] = [$<HTMLInputElement>('colour1'), $<HTMLInputElement>('colour2'), $<HTMLInputElement>('number')];
const plate = $<HTMLSelectElement>('plate');
$<HTMLImageElement>('template').src = $<HTMLAnchorElement>('download').href = templateUrl;

interface Look {
  name: string;
  /** Without one, the engine's two-colour design. */
  image?: string;
  paint?: string;
  paint2?: string;
  number?: NumberStyle & { plate: PlateStyle };
}
// The RallyX livery is fetched from its own repository, never copied into this one.
const RALLYX = 'https://raw.githubusercontent.com/zPanda20/RallyX-manager/bbbca9a29d2a9d9457bd6269a79eda7eae57c111/liveries/';
const EXAMPLES: Look[] = [
  { name: 'Two colours' },
  { name: 'ToxiForge Racing (RallyX)', image: `${RALLYX}toxiforge-racing-1.png`, paint: '#532099', paint2: '#79ed18', number: { plate: '#79ED18', color: '#111111' } },
  { name: 'Test livery', image: testUrl },
];

let template: CarTemplate | undefined;
let mode: Mode = 'one';
/** The livery that is open: its colours and number are in the form. An example has no details. */
let look: Look = EXAMPLES[0];
let open: Item | undefined;
/** The picked liveries' ids, in the order they were picked. */
let picks: string[] = [];
/** What each car in the picture wears. */
let worn: { look: Look; texture: THREE.Texture }[] = [];
/** Counts what was asked for, so that a slow image can't replace a newer choice. */
let asked = 0;

/** The loaded paintings by address: at most one for each car in the picture, as each is 8 MB on the graphics card. */
const paintings = new Map<string, { loading: Promise<THREE.Texture | undefined>; texture?: THREE.Texture }>();
let wanted = new Set<string>();
function painting(url: string): Promise<THREE.Texture | undefined> {
  let p = paintings.get(url);
  if (!p) {
    const entry: { loading: Promise<THREE.Texture | undefined>; texture?: THREE.Texture } = {
      loading: new THREE.TextureLoader().loadAsync(url).then(
        (t) => {
          if (paintings.get(url) !== entry) return void t.dispose(); // Nobody waits for it any more.
          return (entry.texture = configureLiveryTexture(t));
        },
        () => void paintings.delete(url),
      ),
    };
    paintings.set(url, (p = entry));
  }
  return p.loading;
}
/** Let go of every painting that isn't worn and isn't about to be. */
function tidy(): void {
  for (const [url, { texture }] of paintings) {
    if (wanted.has(url) || worn.some((w) => w?.texture === texture)) continue;
    texture?.dispose();
    paintings.delete(url);
  }
}

const twoColours = (paint: string, paint2: string) => {
  const canvas = Object.assign(document.createElement('canvas'), { width: LAYOUT.width, height: LAYOUT.height });
  drawFallbackLivery(canvas.getContext('2d')!, LAYOUT, paint, paint2);
  return configureLiveryTexture(new THREE.CanvasTexture(canvas));
};
/** The open livery's colours come from the form, so that they follow while you choose. */
const coloursOf = (l: Look): [string, string] => (l === look || !l.paint || !l.paint2 ? [colour1.value, colour2.value] : [l.paint, l.paint2]);

/** Dress a car. Without a painting it gets the two-colour design. */
function dress(i: number, l: Look, texture?: THREE.Texture): void {
  const before = worn[i]?.texture;
  worn[i] = { look: l, texture: texture ?? twoColours(...coloursOf(l)) };
  cars[i].setColours(...coloursOf(l));
  cars[i].setLiveryTexture(worn[i].texture);
  // A two-colour design belongs to one car. Paintings are let go of by tidy().
  if (before && ![...paintings.values()].some((p) => p.texture === before)) before.dispose();
}
/** Take the paint off the cars from this one on. */
function undress(from: number): void {
  worn.splice(from).forEach(({ texture }, i) => {
    cars[from + i].setLiveryTexture(null);
    if (![...paintings.values()].some((p) => p.texture === texture)) texture.dispose();
  });
}

function setColours(): void {
  worn.forEach((w, i) => {
    if (w.look !== look) return;
    if (look.image) cars[i].setColours(colour1.value, colour2.value);
    else dress(i, look);
  });
}
/** In the grid and on TV each car has its place in the picks as its number, so that you can tell which is which. */
function setNumbers(): void {
  const style = plate.value as PlateStyle;
  worn.forEach(({ look: l }, i) => cars[i].setNumber(worn.length > 1 && mode !== 'compare' ? i + 1 : number.value, l.number?.plate === style ? l.number : { plate: style }));
}

/** Open a livery: its details and colours go in the form. */
function openLook(l: Look, item?: Item): void {
  [look, open] = [l, item];
  if (l.paint && l.paint2) [colour1.value, colour2.value] = [l.paint, l.paint2];
  if (l.number) {
    if (![...plate.options].some((o) => o.value === l.number!.plate)) plate.add(new Option('The livery’s own', l.number.plate));
    plate.value = l.number.plate;
  }
  showDetails();
}

/** One car with one livery. */
async function show(l: Look, item?: Item, text = 'Drag to turn, scroll or pinch to zoom.'): Promise<void> {
  if (!template) return;
  const mine = ++asked;
  wanted = new Set(l.image ? [l.image] : []);
  if (mode !== 'one') {
    undress(1);
    tidy();
  }
  const texture = l.image ? await painting(l.image) : undefined;
  if (mine !== asked) return;
  if (l.image && !texture) {
    note.textContent = `${l.name} couldn't be loaded. Are you online?`;
    if (mode === 'one') return;
    // The others are gone, so go on with the first.
    [l, text] = [worn[0].look, note.textContent];
    item = items.find((i) => i === l);
  }
  mode = 'one';
  openLook(l, item);
  haveCars(template, 1);
  dress(0, l, texture ?? (l === worn[0]?.look && l.image ? worn[0].texture : undefined));
  tidy();
  arrange('one', 1);
  finish(`${l.name}. ${text}`);
}

const picked = () => picks.flatMap((id) => items.find((i) => i.id === id) ?? []);

/** Several cars, each with its own livery. */
async function lineUp(to: Mode): Promise<void> {
  if (!template) return;
  let looks: Look[] = picked().slice(0, to === 'compare' ? MOST_COMPARED : MOST);
  if (to === 'tv' && !looks.length) looks = [look];
  if (looks.length < (to === 'tv' ? 1 : 2)) {
    note.textContent = `Pick ${to === 'compare' ? `2 to ${MOST_COMPARED}` : `2 to ${MOST}`} liveries first, with the + on their pictures in the library.`;
    return;
  }
  const mine = ++asked;
  mode = to;
  wanted = new Set(looks.flatMap((l) => l.image ?? []));
  // First let go of what isn't needed, so that there are never more paintings than cars.
  undress(looks.length);
  worn.forEach((w, i) => {
    if (w.look.image && !wanted.has(w.look.image)) dress(i, looks[i]);
  });
  tidy();
  haveCars(template, looks.length);
  arrange(mode, looks.length, looks.indexOf(look));
  note.textContent = 'Loading the liveries…';
  const missing: string[] = [];
  const textures = await Promise.all(looks.map((l) => (l.image ? painting(l.image) : undefined)));
  if (mine !== asked) return;
  looks.forEach((l, i) => {
    if (l.image && !textures[i]) missing.push(l.name);
    dress(i, l, textures[i]);
  });
  tidy();
  const followed = looks[Math.max(0, looks.indexOf(look))].name;
  const text = {
    one: '',
    compare: picks.length > MOST_COMPARED ? `The first ${MOST_COMPARED} of your ${picks.length} picks.` : `${looks.length} side by side.`,
    grid: `${looks.length} liveries, numbered as you picked them.`,
    tv: `The race cameras, on ${followed}${looks.length > 1 ? ` (${looks.findIndex((l) => l.name === followed) + 1})` : ''}.`,
  }[to];
  finish(missing.length ? `${text} Couldn't be loaded: ${missing.join(', ')}.` : text);
}

function finish(text: string): void {
  setNumbers();
  label(worn.map((w) => w.look.name));
  note.textContent = text;
  modeButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(MODE_NAMES[i] === mode)));
  list();
}
const MODE_NAMES = Object.keys(MODES) as Mode[];
const modeButtons = MODE_NAMES.map((m) => button(MODES[m], () => void (m === 'one' ? show(look, open) : lineUp(m))));
$('modes').append(...modeButtons);

/** A click on a livery: open it where it is, or on its own if it isn't in the picture. */
async function choose(item: Item): Promise<void> {
  if (mode === 'one' || !worn.some((w) => w.look === item)) return show(item, item);
  openLook(item, item);
  await lineUp(mode);
}

function setPicks(to: string[]): void {
  picks = to.slice(0, MOST);
  if (to.length > MOST) note.textContent = `You can pick ${MOST} at most.`;
  list();
  if (mode === 'one') return;
  void (picks.length < (mode === 'tv' ? 1 : 2) ? show(look, open) : lineUp(mode));
}

// The library.
const words = $<HTMLInputElement>('words');
const [byTag, byColour, byStatus, byRating] = ['by-tag', 'by-colour', 'by-status', 'by-rating'].map((id) => $<HTMLSelectElement>(id));
const grid = $('grid');
const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Offer the tags in use, and keep the one that was chosen. */
function listTags(): void {
  const before = byTag.value;
  const tags = [...new Set(items.flatMap((i) => i.tags))].sort();
  byTag.replaceChildren(new Option('Any tag', ''), ...tags.map((t) => new Option(t, t)));
  byTag.value = tags.includes(before) ? before : '';
  $('known-tags').replaceChildren(...tags.map((t) => new Option(t, t)));
}

let shownIds: string[] = [];
$('pick-all').onclick = () => setPicks([...new Set([...picks, ...shownIds])]);
$('pick-none').onclick = () => setPicks([]);

function list(): void {
  const found = items.filter((i) => matches(i, { words: words.value, tag: byTag.value, colour: byColour.value, status: byStatus.value, rating: +byRating.value }));
  shownIds = found.map((i) => i.id);
  const focused = (document.activeElement as HTMLElement | null)?.dataset.key;
  grid.replaceChildren(
    ...found.map((item) => {
      const card = Object.assign(document.createElement('div'), { className: 'card' });
      const main = button('', () => void choose(item));
      main.dataset.key = item.id;
      main.setAttribute('aria-pressed', String(item === open));
      const image = Object.assign(new Image(256, 144), { src: item.thumb, alt: '', loading: 'lazy' });
      const line = Object.assign(document.createElement('small'), { textContent: `${item.rating ? `${item.rating}★ · ` : ''}${item.file ? 'draft · ' : ''}${item.status}` });
      main.append(image, Object.assign(document.createElement('span'), { textContent: item.name }), line);
      const at = picks.indexOf(item.id);
      const pick = button(at < 0 ? '+' : String(at + 1), () => setPicks(at < 0 ? [...picks, item.id] : picks.filter((id) => id !== item.id)));
      pick.className = 'pick';
      pick.dataset.key = `pick:${item.id}`;
      pick.setAttribute('aria-label', `Pick ${item.name}`);
      pick.setAttribute('aria-pressed', String(at >= 0));
      card.append(main, pick);
      return card;
    }),
  );
  if (focused) grid.querySelector<HTMLElement>(`[data-key="${CSS.escape(focused)}"]`)?.focus();
  $('count').textContent = !items.length ? 'No liveries yet. Drop in a painted PNG to start.' : found.length === items.length ? `${items.length} ${items.length === 1 ? 'livery' : 'liveries'}` : `${found.length} of ${items.length}${found.length ? '' : '. Nothing matches these filters.'}`;
  $('picked').textContent = picks.length ? `${picks.length} picked` : 'Pick liveries with + to compare them or line them up.';
  $('pick-none').hidden = !picks.length;
  $('pick-all').hidden = found.length < 2;
  const unsaved = items.filter((i) => i.changed).length;
  $('save').hidden = !unsaved;
  $('unsaved').textContent = `${unsaved} ${unsaved === 1 ? 'livery has' : 'liveries have'} work that is only in this browser.`;
}
words.oninput = list;
for (const s of [byTag, byColour, byStatus, byRating]) s.onchange = list;
byColour.append(...Object.keys(COLOURS).map((c) => new Option(capital(c), c)));
byStatus.append(...STATUSES.map((s) => new Option(capital(s), s)));

const form = $<HTMLFormElement>('details');
const [title, tags, notes] = [$<HTMLInputElement>('name'), $<HTMLInputElement>('tags'), $<HTMLTextAreaElement>('notes')];
const status = $<HTMLSelectElement>('status');
status.append(...STATUSES.map((s) => new Option(capital(s), s)));
const rate = [1, 2, 3, 4, 5].map((n) => button('★', () => edit({ rating: open?.rating === n ? 0 : n })));
rate.forEach((b, i) => b.setAttribute('aria-label', `${i + 1} ${i ? 'stars' : 'star'}`));
$('rating').append(...rate);
const undoButton = button('', async () => {
  const item = open!;
  if (item.file && !confirm(`Delete the draft "${item.name}"? Its painting stays only where you saved it.`)) return;
  await undo(item);
  listTags();
  if (item.file) picks = picks.filter((id) => id !== item.id);
  await (item.file ? show(EXAMPLES[0]) : choose(item));
});
form.append(undoButton);
form.onsubmit = (e) => e.preventDefault();

function showDetails(): void {
  form.hidden = !open;
  examples.forEach((b, i) => b.setAttribute('aria-pressed', String(look === EXAMPLES[i])));
  if (!open) return;
  title.value = open.name;
  tags.value = open.tags.join(', ');
  notes.value = open.notes;
  status.value = open.status;
  showState();
}
function showState(): void {
  rate.forEach((b, i) => b.setAttribute('aria-pressed', String(i < open!.rating)));
  $('rating').title = stars(open!.rating);
  undoButton.textContent = open!.file ? 'Delete draft' : 'Undo my changes';
  undoButton.hidden = !open!.changed;
}
async function edit(to: Partial<Details>): Promise<void> {
  const item = open;
  if (!item) return;
  const stored = await change(item, to);
  if (!stored) note.textContent = "This browser can't store the change. It is lost when you leave the page.";
  if (to.tags) listTags();
  if (item === open) showState();
  list();
}
title.onchange = () => {
  title.value = title.value.trim() || open!.name;
  void edit({ name: title.value });
};
tags.onchange = () => {
  const now = tagsFrom(tags.value);
  tags.value = now.join(', ');
  void edit({ tags: now });
};
notes.onchange = () => void edit({ notes: notes.value.trim() });
status.onchange = () => void edit({ status: status.value as Status });
for (const input of [colour1, colour2]) {
  input.oninput = setColours;
  input.onchange = () => void edit({ paint: colour1.value, paint2: colour2.value });
}
for (const input of [number, plate]) input.oninput = setNumbers;

const examples = EXAMPLES.map((e) => button(e.name, () => void show(e)));
$('examples').append(...examples);

$('save-button').onclick = () => {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(detailsFile()), download: 'liveries.json' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
};

/** Paintings from outside become drafts; the last one goes on the car. */
async function useFiles(files: File[]): Promise<void> {
  if (!template) return;
  const wrong: string[] = [];
  let last: Item | undefined;
  for (const file of files) {
    if (files.length > 1) note.textContent = `Adding ${file.name}…`;
    try {
      const { item, size, kept } = await addDraft(file);
      last = item;
      if (size[0] !== LAYOUT.width || size[1] !== LAYOUT.height) wrong.push(`${file.name} is ${size[0]} × ${size[1]}, not ${LAYOUT.width} × ${LAYOUT.height}, so it is stretched to fit.`);
      if (!kept) wrong.push(`This browser can't store ${file.name}. It is lost when you leave the page.`);
    } catch {
      wrong.push(`${file.name} couldn't be opened. Is it a PNG?`);
    }
  }
  if (last) await show(last, last, wrong.join(' ') || undefined);
  else if (wrong.length) note.textContent = wrong.join(' ');
}
picker.onchange = () => {
  void useFiles([...(picker.files ?? [])]);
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
  void useFiles([...(e.dataTransfer?.files ?? [])]);
});

try {
  const loaded = await loadCar(carUrl, GT3);
  setLamps(loaded, true);
  const drafts = await load();
  listTags();
  template = loaded;
  await (items[0] ? show(items[0], items[0]) : show(EXAMPLES[0]));
  if (!drafts) note.textContent = "This browser can't keep drafts, so they are lost when you leave the page.";
} catch (error) {
  console.error(error);
  note.textContent = "The car couldn't be loaded. Reload the page to try again.";
}
