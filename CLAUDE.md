# Livery garage

Read `docs/GARAGE.md` first: it is the spec. Ask Luke before changing anything marked **Decided** there. He can overrule a **Default**.

Built so far: its whole build order (the GT3 car, the template, the preview page, the library, compare, grid and TV view, the garage, and export to a game). Don't start something new unless Luke asks.

## Rules

- **The livery template is RallyX's and must not change:** 2048 × 1024, five panels, `RALLY_CAR_LAYOUT` from the engine. `npm run check` compares it with RallyX's numbers.
- **The car stays inside the livery box** (4.3 × 1.95 × 1.65 m) with its axles at z +1.32 and −1.23. That is why liveries line up.
- **Never edit `RallyX-manager`, `parc-ferme` or `race-manager-3d-engine` from here,** and don't copy their liveries in. Link to them.
- The car is an original shape. No real model, no real badges. This repo and its page are public.
- The engine is pinned to a tag in `package.json`. Move it on purpose, not in passing.
- Numbers and plates are added by the page, never painted into a livery.

## Where things are

| Path | What |
|---|---|
| `scripts/car/gt3.ts` | The car's shape, near and far |
| `scripts/car/mesh.ts` | Mesh builder (`inlay` cuts a hole, `sticker` lays a shape on top) and .glb writer |
| `scripts/make-*.ts` | Write the files in `assets/`. Never edit those by hand |
| `scripts/check.ts` | What must stay true |
| `src/car.ts` | What the engine needs to know: painted materials, number plates, lamps |
| `src/main.ts` | The studio page (`index.html`): what the cars wear, the library and the form |
| `src/scene.ts` | The picture: light, road, cars, cameras, panes |
| `src/lineup.ts` | Where the cars and the race cameras stand |
| `src/garage.ts` | The garage page (`garage.html`): filters, list, one car or a whole team |
| `src/games.ts` | Reads each game's `garage.json` and builds its cars |
| `src/paintings.ts` | The full paintings in memory, for both pages |
| `src/exporter.ts` | "Export to a game" in the studio. `src/export.ts` has the line and the to-do list, `src/snapshot.ts` the picture, `src/zip.ts` the zip |
| `src/library.ts` | A livery's details, its colours, and the search |
| `src/store.ts` | The repository's liveries, plus drafts (IndexedDB) and changes (localStorage) in the browser |
| `src/thumbnail.ts` | Draws a livery on the car without a graphics card, for thumbnails |
| `scripts/add.ts` | `npm run add` |
| `liveries/` | `liveries.json`, a WebP for each painting, and `thumbs/`. Written by `npm run add` |

## The library

- Only thumbnails load with the list. The page keeps one full painting on the graphics card for each car in the picture, 24 at most.
- The race cameras in `src/lineup.ts` copy the numbers in the engine's `render/cameraRig.ts`. When you move the engine to a new tag, compare them.
- A livery's id is its file name. Don't rename the files.
- Never put test liveries or other games' liveries in `liveries/`. `LIVERIES=<folder>` makes `npm run add` write somewhere else.
- If the car's shape changes, the thumbnails don't follow by themselves.

## The garage

- Each game publishes `garage.json` and small pictures with its own page. The scripts are RallyX's `scripts/garage.ts` and Parc Fermé's `liveries/build/garage.ts`. `GameList` in `src/games.ts` is the format; a change that old pages can't read needs a new `format` number.
- The garage only shows. Cars, liveries and pictures stay in the game repositories.
- What is special about a game's cars goes in its `garage.json`, not in code here. To add a game, add its address to `GAMES`.
- Exporting uses the same lists. A painting goes into a game as it is if the game's `template` is the GT3's box; otherwise the export asks for a repaint. An export only makes a zip, it never changes a game.
- A team is the same team in two games if it has the same id. Its name may differ.
- Cars here take paint from attributes in the model (`paintFrom`), by a patch of the engine's shader. If the engine's shader changes, the console warns.
- `VITE_GAMES=http://localhost:5190/` makes the page read the lists from somewhere else, to test one that isn't published.

## The car

- Metres, +X the car's left, +Y up, front +Z, origin on the ground under the middle. Nodes `Body`, `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`; wheels spin on X.
- Flat-shaded, no textures, no UVs. 4,000 to 7,000 triangles near, about 700 far.
- `Paint` and `Paint2` take the livery. The other materials never do.
- It is built as its left half and mirrored.
- After a change: `npm run car && npm run template && npm run test-livery && npm run check`. Then look at the test livery on the page from every side. If a door or the roof moved, move the plates in `src/car.ts` too.

## On Windows

TypeScript 7 crashes when the project's path is very long (over about 260 characters with `node_modules`). Keep the folder near the top of the drive.
