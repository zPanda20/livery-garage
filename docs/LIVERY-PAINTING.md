# Painting the Single Seaters and VoltX's cars by script

```ts
import { along, inside, lay, mix, paint, picture, tint } from '<repo>/scripts/livery/paint.ts';

paint('early-90s', outFolder, 'my-team-early-90s',
  // A colour for each point on the car. x is always positive; `side` is 1 on the car's left. `n` is the way the surface looks.
  ([x, y, z], part, n, side, car) => (part === 'mirror' ? '#d2ab63' : z > car.front ? '#123f30' : '#f3e8ce'),
  // Then lettering and logos, in centimetres, with 0, 0 where the pen stands.
  (pen, car) => {
    for (const p of ['left', 'right'] as const) pen(p, [0, 0.3, -0.7], 0, (c) => lay(c, logo, 60), { name: 'logo on the pod' });
    pen('top', [0, 0, 1.0], -90, (c) => lay(c, logo, 20)); // reads from in front of the car; 90 reads from behind
    pen('rear', [0, 0.85, 0], 0, (c) => lay(c, logo, 60), { on: ['rear-wing'] });
  });
```

Run a painter from the repository's folder with `npx tsx <file>`, on Node 24. It writes the `.webp`.

- **Parts:** `nose` (the whole tub), `cover`, `pod`, `fin`, `front-wing`, `front-plate`, `rear-wing`, `rear-plate`, `mirror`, `halo`, `aero` (vanes and winglets). See them with `preview.ts parts <out.jpg>`.
- **Warnings (`!`)** say when lettering is off the bodywork, on a surface that turns away, behind a wheel, or under a plate or badge. There should be none left. For a pattern that is meant to run over an edge, pass `{ loose: true }`.
- A line that says **shows again** is a hint: two parts that lie behind each other share their paint. Lettering on the end plate can show on the cover behind it. Look at it, and move it if it is ugly.
- The left and right panels are each drawn the right way round, so lettering is never mirrored. Art that has a direction, such as an animal, needs its own flip on one side.
- The late 2010s and early 2020s cars have a longer template (170 px per metre). The library knows, so always think in metres.
- `early-2010s` paints for both early 2010s cars, on the one with the fin. Look at both.
- Winglets above the bodywork (`aero`, over 0.45 m up) take the colour of the bodywork under them.

**Pictures:** `npx tsx scripts/livery/preview.ts row <folder> <team> <out.jpg>` for the eight eras in a row, `… car <folder> <team> <era> <out.jpg>` for one car from all sides (`early-2010s-fin` works too). A place without paint is bright magenta.

**To put a team in the garage:** copy the eight files to `liveries/single-seater/` and fill `eras` in `src/singleSeaterTeams.ts` with two colours for each era: the main colour, and that of wings and halo. They show through a little on some corners. A team whose two cars differ has two entries with the same name, such as Dragon Racing. Write what stays and what each era does in `docs/single-seater-teams/<team>.md`.

## VoltX's cars

- `paint('bruiser', folder, 'my-team-voltx-1', …)` works the same way, for `arrow`, `bruiser` and `delta`. Two more parts: `front-cover` and `rear-cover`, the bodywork over the wheels. See them with `preview.ts voltx-parts <out.jpg>`.
- **Pictures:** `npx tsx scripts/livery/preview.ts voltx <folder> <car> <team> <out.jpg>` puts a team's cars side by side, from all sides.
- **To put a team in the garage:** copy `<team>-1.webp` and on to `liveries/voltx/`, and add `...team('<team>', 'Its Name', ['8', '9'], [[main, second], …])` to the car's list in `src/voltx.ts`. No two cars share a race number. Every page then has them.
- A factory team wears its maker's name and emblem, as in the other classes. No outside sponsors.

## The R500 cars

- `paint('early-2000s-road', folder, 'my-team-early-2000s', …)`: one painting for each era, on the road car. The oval car wears it too, and the script paints its wings as well. Look at both.
- Two more parts: `rear-cover` (what covers the rear wheels) and `aero`. See them with `preview.ts r500-parts <out.jpg>`.
- **Pictures:** `npx tsx scripts/livery/preview.ts r500 <folder> <team> <out.jpg> [era]`, road and oval car side by side.
- **To put a team in the garage:** copy the six files to `liveries/r500/`, fill `eras` in `src/r500Teams.ts`, and write `docs/r500-teams/<team>.md`.
- **A one-off** is painted for one car: save it as `<team>-<id>.webp` and add it to the team's `specials`. `preview.ts r500` takes its id in place of an era.
- The front wheel hides the side of the nose ahead of z 0.87, so a name there fits only at about z 0.6 to 0.7, 35 cm wide.
- The rear wing leans back: it takes its paint half from above and half from the front, so a pen cuts a name on it in two. The painters give the letters as colours instead (`wingWord` in `lib.mts`, in the project's files under `r500/liveries/source`).
- The sides of the mirrors share their paint with the top of the sidepods.
- On the cars of the 2010s the plate at the foot of the sidepod shares its paint with the sidepod between z -0.5 and 0.4: art there shows twice.

## Traps

- **Where does a name fit?** `spot(era, panel, parts, aspect, { from, to })` finds the biggest free place for something `aspect` times as wide as it is high: its middle, width and height. For a name across the car on top, ask for 1 / aspect: its width there is along the car.
- **The airbox and the rear wing share the front panel**, and so do the low fronts of the sidepods and the front wing. Give the faces of the airbox that look forward (`n[2] > 0.6`) the rear wing's colour, or the wing gets a patch.
- **The halo and the back of the rear wing share the rear panel.** A name on the back of the wing shows on the halo of the late 2010s, early and late 2020s.
- On the wings of the early 90s and the 2010s a name on top looks cut in two from in front.
- **The lower rear wing lies straight below the upper one and wears the same paint**, so a name on top of the wing shows there a second time, and nothing warns you. The lower wing covers z -2.135 to -1.86 in the early 90s, -2.13 to -1.90 in the late 90s, -2.26 to -1.98 in the late 2000s and -2.42 to -2.16 in the early 2010s. Keep a name clear of that with `from` and `to` of `spot`. On the late 90s car the tail lies under the rest of the wing, so there the name is better on the back only.
