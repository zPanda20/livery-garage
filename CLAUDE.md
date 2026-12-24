# Livery garage

Read `docs/GARAGE.md` first: it is the spec. Ask Luke before changing anything marked **Decided** there. He can overrule a **Default**.

Built so far: steps 1 to 3 of its build order (the GT3 car, the template, the preview page, the library, and compare, grid and TV view). Don't start a later step unless Luke asks.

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
| `src/main.ts` | The page: what the cars wear, the library and the form |
| `src/scene.ts` | The picture: light, road, cars, cameras, panes |
| `src/lineup.ts` | Where the cars and the race cameras stand |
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

## The car

- Metres, +X the car's left, +Y up, front +Z, origin on the ground under the middle. Nodes `Body`, `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`; wheels spin on X.
- Flat-shaded, no textures, no UVs. 4,000 to 7,000 triangles near, about 700 far.
- `Paint` and `Paint2` take the livery. The other materials never do.
- It is built as its left half and mirrored.
- After a change: `npm run car && npm run template && npm run test-livery && npm run check`. Then look at the test livery on the page from every side. If a door or the roof moved, move the plates in `src/car.ts` too.

## On Windows

TypeScript 7 crashes when the project's path is very long (over about 260 characters with `node_modules`). Keep the folder near the top of the drive.
