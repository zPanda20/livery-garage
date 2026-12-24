/** Where the page's liveries live: the ones in the repository, and drafts and changes that are only in this browser. */
import saved from '../liveries/liveries.json';
import { LAYOUT } from './car';
import { coloursOf, type Details, type Entry, nameFrom, NEW, slug } from './library';
import { panelPixels, THUMB, thumbnail } from './thumbnail';

const paintings = import.meta.glob<string>('../liveries/*.webp', { eager: true, query: '?url', import: 'default' });
const thumbs = import.meta.glob<string>('../liveries/thumbs/*.webp', { eager: true, query: '?url', import: 'default' });

export interface Item extends Entry {
  image: string;
  thumb: string;
  /** The file a draft came from. Only drafts have one. */
  file?: string;
  /** Has details that aren't in the repository yet. */
  changed: boolean;
}
interface Draft extends Entry {
  file: string;
  painting: Blob;
}
export const detailsOf = ({ name, tags, rating, notes, status, paint, paint2 }: Details): Details => ({ name, tags, rating, notes, status, paint, paint2 });
const same = (a: Details, b: Details) => JSON.stringify(detailsOf(a)) === JSON.stringify(detailsOf(b));

const EDITS = 'livery-garage:edits';
const entries = (saved as { liveries: Entry[] }).liveries;
let edits: Record<string, Partial<Details>> = {};
try {
  edits = JSON.parse(localStorage.getItem(EDITS) ?? '{}');
} catch {
  // Storage is off or its text is broken: start without changes.
}

export const items: Item[] = [];
const drafts = new Map<string, Draft>();

const request = <T>(r: IDBRequest<T>) =>
  new Promise<T>((done, fail) => {
    r.onsuccess = () => done(r.result);
    r.onerror = () => fail(r.error);
  });
let database: Promise<IDBDatabase> | undefined;
async function table(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  if (!database) {
    const open = indexedDB.open('livery-garage', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('drafts', { keyPath: 'id' });
    // Another tab may be holding the storage up. Don't let the page wait for it for ever.
    const late = new Promise<never>((_, fail) => setTimeout(() => fail(new Error('The browser storage does not answer')), 3000));
    database = Promise.race([request(open), late]);
    database.then(
      (db) => {
        db.onversionchange = () => {
          db.close();
          database = undefined;
        };
      },
      () => (database = undefined), // Try again next time.
    );
  }
  return (await database).transaction('drafts', mode).objectStore('drafts');
}

async function pixelsOf(painting: Blob): Promise<Uint8ClampedArray> {
  const image = await createImageBitmap(painting);
  const canvas = new OffscreenCanvas(LAYOUT.width, LAYOUT.height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, LAYOUT.width, LAYOUT.height);
  image.close();
  return ctx.getImageData(0, 0, LAYOUT.width, LAYOUT.height).data;
}
function picture(painting: ArrayLike<number>, { paint, paint2 }: Details): string {
  const canvas = Object.assign(document.createElement('canvas'), THUMB);
  canvas.getContext('2d')!.putImageData(new ImageData(thumbnail(painting, paint, paint2), THUMB.width, THUMB.height), 0, 0);
  return canvas.toDataURL('image/webp', 0.85);
}

function place(item: Item): Item {
  const at = items.findIndex((i) => i.id === item.id);
  if (at < 0) return items.unshift(item), item;
  if (items[at].file) URL.revokeObjectURL(items[at].image);
  return (items[at] = item);
}
async function show(draft: Draft, pixels?: Uint8ClampedArray): Promise<Item> {
  drafts.set(draft.id, draft);
  const { painting, ...entry } = draft;
  return place({ ...entry, image: URL.createObjectURL(painting), thumb: picture(pixels ?? (await pixelsOf(painting)), draft), changed: true });
}

/** Fill `items`, newest first. False if this browser keeps no drafts. */
export async function load(): Promise<boolean> {
  for (const e of entries) {
    const now = { ...e, ...edits[e.id] };
    place({ ...now, image: paintings[`../liveries/${e.id}.webp`], thumb: thumbs[`../liveries/thumbs/${e.id}.webp`], changed: !same(now, e) });
  }
  try {
    for (const d of await request((await table('readonly')).getAll() as IDBRequest<Draft[]>)) await show(d);
    return true;
  } catch {
    return false;
  }
}

/** Keep a painting as a draft. The same file name again replaces the painting and keeps the details. Throws if it isn't a picture. */
export async function addDraft(file: File): Promise<{ item: Item; size: [number, number]; kept: boolean }> {
  const image = await createImageBitmap(file);
  const size: [number, number] = [image.width, image.height];
  image.close();
  const pixels = await pixelsOf(file);
  const id = `draft-${slug(file.name.replace(/\.[^.]+$/, ''))}`;
  const old = drafts.get(id);
  const draft: Draft = { ...NEW, name: nameFrom(file.name), added: new Date().toLocaleDateString('sv'), ...old, id, file: file.name, colours: coloursOf(panelPixels(pixels)), painting: file };
  const item = await show(draft, pixels);
  return { item, size, kept: await keep(draft) };
}
const keep = async (draft: Draft) => {
  try {
    await request((await table('readwrite')).put(draft));
    return true;
  } catch {
    return false;
  }
};

/** Change details, here and in the browser's storage. False if they couldn't be stored. */
export async function change(item: Item, to: Partial<Details>): Promise<boolean> {
  Object.assign(item, to);
  const draft = drafts.get(item.id);
  if (draft) {
    Object.assign(draft, to);
    if (to.paint || to.paint2) item.thumb = picture(await pixelsOf(draft.painting), draft);
    return keep(draft);
  }
  const entry = entries.find((e) => e.id === item.id)!;
  item.changed = !same(item, entry);
  if (item.changed) edits[item.id] = detailsOf(item);
  else delete edits[item.id];
  try {
    localStorage.setItem(EDITS, JSON.stringify(edits));
    return true;
  } catch {
    return false;
  }
}

/** Throw a draft away, or go back to what the repository says. */
export async function undo(item: Item): Promise<void> {
  if (!item.file) return void (await change(item, detailsOf(entries.find((e) => e.id === item.id)!)));
  await request((await table('readwrite')).delete(item.id)).catch(() => undefined);
  drafts.delete(item.id);
  URL.revokeObjectURL(item.image);
  items.splice(items.indexOf(item), 1);
}

/** The liveries.json that `npm run add` reads: every draft and every change. */
export function detailsFile(): Blob {
  const liveries = items.filter((i) => i.changed).map((i) => ({ ...(i.file ? { file: i.file } : { id: i.id }), ...detailsOf(i) }));
  return new Blob([`${JSON.stringify({ liveries }, null, 2)}\n`], { type: 'application/json' });
}
