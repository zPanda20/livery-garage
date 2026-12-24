/** The studio's "Export to a game": choose the team, see the livery on its car, and get a zip. */
import type { PlateStyle } from 'race-manager-3d-engine/render';
import { LAYOUT } from './car';
import { fits, plan, raceNumber, type Wearer, wearers } from './export';
import { type GameList, loadLists, STUDIO } from './games';
import { snapshot } from './snapshot';
import type { Item } from './store';
import { zip } from './zip';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const panel = $<HTMLDetailsElement>('export');
const [game, team, wearer] = [$<HTMLSelectElement>('export-game'), $<HTMLSelectElement>('export-team'), $<HTMLSelectElement>('export-wearer')];
const go = $<HTMLButtonElement>('export-button');
const note = $('export-note');
const picture = $<HTMLImageElement>('export-picture');

let lists: GameList[] = [];
let loading: Promise<void> | undefined;
let item: Item | undefined;
let plate = () => 'white';
/** Room for one more painting on the graphics card. */
let makeRoom = async () => {};
/** Counts the pictures asked for, so that a slow one can't replace a newer one. */
let asked = 0;

const list = () => lists.find((l) => l.game.id === game.value)!;
const who = (): Wearer => (wearer.value === 'team' || wearer.value === 'one-off' ? wearer.value : +wearer.value);

async function load(): Promise<void> {
  note.textContent = 'Loading the games…';
  const { lists: found, missing } = await loadLists();
  lists = found;
  // Try again the next time the panel opens.
  if (missing.length) loading = undefined;
  if (!lists.length) return void (note.textContent = "The games couldn't be reached. Close this and open it again to try once more.");
  game.replaceChildren(...lists.map((l) => new Option(l.game.name, l.game.id)));
  listTeams();
  for (const s of [game, team, wearer, go]) s.disabled = false;
}
function listTeams(): void {
  const before = team.value;
  const teams = [...list().teams].sort((a, b) => a.name.localeCompare(b.name));
  team.replaceChildren(...teams.map((t) => new Option(t.name, t.id)));
  if (teams.some((t) => t.id === before)) team.value = before;
  listWearers();
}
function listWearers(): void {
  const before = wearer.value;
  const all = wearers(list(), team.value);
  wearer.replaceChildren(...all.map(([value, name]) => new Option(name, String(value))));
  wearer.value = all.some(([value]) => String(value) === before) ? before : 'team';
}

/** On the team's own car if the painting fits it, or else on the GT3. */
async function draw(): Promise<HTMLCanvasElement> {
  const to = list();
  const direct = fits(to);
  const on = direct ? to : STUDIO;
  const own = to.teams.find((t) => t.id === team.value)!.car;
  await makeRoom();
  return snapshot(on, (direct && on.cars.find((c) => c.id === own)) || on.cars[0], item!.image, [item!.paint, item!.paint2], raceNumber(to, team.value, who()), plate() as PlateStyle);
}
async function refresh(): Promise<void> {
  if (!panel.open || !item || !lists.length) return;
  const mine = ++asked;
  const direct = fits(list());
  note.textContent = 'Drawing the picture…';
  try {
    const sheet = await draw();
    if (mine !== asked) return;
    picture.src = sheet.toDataURL('image/jpeg', 0.85);
    picture.hidden = false;
    note.textContent = direct ? 'This is how it lands on their car.' : `${list().game.name}'s cars have another template, so this needs a repaint. You get the idea, the colours and the line.`;
  } catch (error) {
    if (mine !== asked) return;
    console.error(error);
    picture.hidden = true;
    note.textContent = "The picture couldn't be made. Are you online?";
  }
}

const bytes = async (blob: Blob) => new Uint8Array(await blob.arrayBuffer());
const blobOf = (canvas: HTMLCanvasElement, type: string, quality?: number) => new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('No picture'))), type, quality));

/** The painting as a PNG of the template's size. Luke's own file goes in untouched if it is one. */
async function png({ image, file }: Item): Promise<{ data: Uint8Array; stretched: boolean; original: boolean }> {
  const blob = await (await fetch(image)).blob();
  const bitmap = await createImageBitmap(blob);
  const { width, height } = LAYOUT;
  const stretched = bitmap.width !== width || bitmap.height !== height;
  if (blob.type === 'image/png' && !stretched) return { data: await bytes(blob), stretched, original: true };
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height);
  return { data: await bytes(await blobOf(canvas, 'image/png')), stretched, original: !!file };
}

async function save(): Promise<void> {
  const livery = item!;
  const to = list();
  go.disabled = true;
  try {
    const [painting, sheet] = [await png(livery), await draw()];
    const { id, line, todo } = plan(to, livery, team.value, who(), plate(), painting);
    const text = (s: string) => new TextEncoder().encode(s);
    const data = zip({
      [fits(to) ? `${id}.png` : 'idea.png']: painting.data,
      'liveries-line.txt': text(`${line}\n`),
      'picture.jpg': await bytes(await blobOf(sheet, 'image/jpeg', 0.9)),
      'to-do.md': text(todo),
    });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'application/zip' })), download: `${id}-for-${to.game.id}.zip` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    note.textContent = `Saved ${link.download}. Its to-do.md says what still needs doing.`;
  } catch (error) {
    console.error(error);
    note.textContent = "The export couldn't be made. Are you online?";
  }
  go.disabled = false;
}

panel.ontoggle = async () => {
  if (!panel.open) return;
  await (loading ??= load());
  void refresh();
};
game.onchange = () => {
  listTeams();
  void refresh();
};
team.onchange = () => {
  listWearers();
  void refresh();
};
wearer.onchange = () => void refresh();
go.onclick = () => void save();

export function setUpExport(from: { plate(): string; makeRoom(): Promise<void> }): void {
  ({ plate, makeRoom } = from);
}
/** Call it when another livery is opened, or this one looks different. */
export function exportLivery(to: Item | undefined): void {
  item = to;
  panel.hidden = !to;
  void refresh();
}
