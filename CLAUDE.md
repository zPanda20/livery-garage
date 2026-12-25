# Livery garage

Read `docs/GARAGE.md` first: it is the spec. Ask Luke before changing anything marked **Decided** there. He can overrule a **Default**.

Built so far: its whole build order (the GT3 car, the template, the preview page, the library, compare, grid and TV view, the garage, and export to a game). After it came the first Class 1 cars (Mazda, Lamborghini, Peugeot), then first drafts of Volvo, Polestar and Lynk & Co, of Renault and Alpine, of MG and Wuling, of Mercedes, of Jaguar, of Kia, of BMW, Toyota and Nissan, of Honda, Citroën and Maserati, of Alfa Romeo, Aston Martin and Dodge Viper, and of Ford, Porsche and Audi. Then the first LMP900 cars (Audi, Panoz, Bentley, Toyota, Cadillac, Acura, Chrysler, Nissan, Porsche, BMW) and eight race teams for four of them. Don't start something new, such as another make, unless Luke asks.

## Rules

- **The GT3's livery template is RallyX's and must not change:** 2048 × 1024, five panels, `RALLY_CAR_LAYOUT` from the engine. `npm run check` compares it with RallyX's numbers.
- **The GT3 stays inside that livery box** (4.3 × 1.95 × 1.65 m) with its axles at z +1.32 and −1.23. That is why liveries line up.
- **Never edit `RallyX-manager`, `parc-ferme` or `race-manager-3d-engine` from here,** and don't copy their liveries in. Link to them.
- The GT3 is an original shape: no real model, no real badges. The Class 1 cars do wear their makers' badges (Luke's choice). This repo and its page are public.
- The engine is pinned to a tag in `package.json`. Move it on purpose, not in passing.
- Numbers and plates are added by the page, never painted into a livery.

## Where things are

| Path | What |
|---|---|
| `scripts/car/gt3.ts` | The car's shape, near and far |
| `scripts/car/mesh.ts` | Mesh builder (`inlay` cuts a hole, `sticker` lays a shape on top) and .glb writer |
| `scripts/car/class1/` | The Class 1 cars: `chassis.ts` (size and wheels), `shell.ts` (skin from numbers, after photos of DTM and GT500 cars: wide cabin, square arches, deep bonnet vents, black floor, thin wing), `fittings.ts` (small parts), one file per make |
| `scripts/template.ts` | Draws a livery template, for any car |
| `scripts/make-*.ts` | Write the files in `assets/`. Never edit those by hand |
| `scripts/check.ts` | What must stay true |
| `src/class1.ts` | The same as `src/car.ts` for each Class 1 car, plus its badge and the partners' spaces |
| `scripts/car/lmp900/` | The LMP900 cars: `chassis.ts` (size, wheels, floor, wing, driver), `body.ts` (skin from smooth lines), `parts.ts` (cockpit, fairing, hoop, mirrors), one file per make |
| `src/lmp900.ts` | The same as `src/class1.ts` for the LMP900 cars |
| `src/seriesPage.ts` | What the Class 1 and LMP900 pages do. `src/class1Page.ts` and `src/lmp900Page.ts` say which cars |
| `src/car.ts` | What the engine needs to know about the GT3: painted materials, number plates, lamps |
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

## The Class 1 cars

- Class 1, or C1, is Luke's name for them. Older notes say Super Super GT.
- **Decided:** they share the chassis, the wheels and the size of a GT500 car (4.725 m long, 5.01 m with the wing, 1.95 m wide, 1.15 m high, 2.75 m between the axles). Each make has its own body, face and livery template. Liveries are drawn for one car and never carried over to another.
- They share one livery box, 5.2 × 2 × 1.2 m at 190 px per metre (`CLASS1_BOX`). Once Luke has painted a livery for a car, don't change the box or that car's shape in passing.
- **Keep the partners' spaces smooth:** above all four wheels for a tyre maker, the same on every car, and on the front and rear bumper corners for an oil brand (a trial). They are in `src/class1.ts`, marked green on the templates, and `npm run check` fails if a vent or a light cuts into one. The game adds the logos later, so liveries leave them clear.
- **Factory liveries** are `liveries/class-1/<id>.webp` (quality 92), named in `src/class1.ts`. A factory team runs three cars, so it has three: `liveries: [{ id: 'mazda-motorsports-1', name: 'Mazda Motorsports' }, …]`, car 1 first, the same team name on each. The page then offers each car and the whole team (`class-1.html#mazda/2`, `#mazda/team`). A car can do without (leave `liveries` out): the page then shows it in plain paint, in its first colour. They carry the maker's own names only: main sponsors come later. `npm run add` and the library don't touch them. `npm run check` fails if one paints over a partner's space.
- A new make: a file in `scripts/car/class1/`, a line in its `index.ts`, an entry and liveries in `src/class1.ts`, colours in `src/class1Page.ts` and a badge in `assets/class-1/badges/`.
- **Decided (Luke, December 2026):** the look of the DTM cars of 2019-20 and of GT500: a believable road coupe of its make on top, a black racing floor below, deep vents in the bonnet, a strip across the windscreen. The makes differ in silhouette, face and tail.
- `peugeot.ts` is a good file to copy for a new make. `SPEC` holds the lines along the car (`[z, value]`, front to rear), the columns of nose and tail (`[x, y, z]`, bottom to top, from the middle outwards), the roof and the windscreen. The function below it cuts glass, face, tail and vents with `cut`, `glass`, `windscreen` and `vent`. `shell.ts`, `chassis.ts`, `fittings.ts` and `views.ts` belong to every make: a change there changes all of them.
- **Shared bodies (Luke's choice):** Volvo, Polestar and Lynk & Co are one body in `volvo.ts`. Only `FACES` (the lights) and the badge differ, plus Volvo's bar across the grille, which belongs to its badge. Change the body and all three change.
- Renault and Alpine share one body, in `renaultAlpine.ts`: only `lights` and the badge differ (Luke's choice). Renault has a factory team, Renault Racing: yellow, black and white after the Renault F1 cars of 1977 to 1985 (Luke's pictures), one period for each car. Alpine has a factory team, Alpine Racing, after Luke's Alpine concepts: blue doors, a slanted break in light blue, white and red, and a big A on the haunches. The nose and tail tell the cars apart (blue and black, white and white, black and red).
- MG and Wuling share one body, in `mg-wuling.ts`, in the same way: a coupe after the MG Cyberster and MG's own Cyber GTS concept, without the arrows in its tail lights (Luke found them goofy). Wuling's lights are those of its RallyX car. MG has a factory team, MG Works: one blue and white look, and the colour of the roof, wing and stripes tells the three cars apart (blue, red, green). Wuling has one too, Wuling Racing (Luke's choice: highly geometric and modern): a net over the nose that closes up towards the doors, a block of colour on the haunch, then bars. The colour of the nose and tail tells the cars apart: black, white and teal.
- Mercedes has a body of its own, in `mercedes.ts`, after Luke's pictures of the AMG GT: the oval grille with upright bars and a big star from the Black Series, and the slim pointed tail lights of the four-door. It has a factory team, Merc Factory Motorsports (Luke's name), after his pictures of the silver and black DTM cars and the teal GT2 car: small three-pointed stars that thicken into the next colour, and thin teal lines from the door over the rear wheel. Nose and tail tell the cars apart: silver and black, black and silver, teal and teal.
- Jaguar has its own body, in `jaguar.ts`: the I-Pace in Luke's PDF (his choice) as a low coupe. From the I-Pace: the grille, the J lights, the hollow bonnet, the roof spoiler, the stepped tail lights and the black blade along the door. Its badge is the PDF's dark one made silver with a dark edge. It has a factory team, Jaguar Racing, after Jaguar's Formula E car (Luke's choice, the only look Luke wants for it): black carbon, turquoise bands with a thin second line, the leaping cat on the door. Where the turquoise is tells the cars apart: in the bands only, on the nose, or on the tail. The shelf over the rear bumper faces up, so it takes its paint from the edge of the boot lid above it: keep both one colour. Luke found its first back too flat: a tail needs some 15 to 20 cm of depth in section.
- Kia has a body of its own, in `kia.ts`, after Luke's pictures of the Stinger and the K4. **Keep its face (Luke):** the Stinger's wide slim grille, pinched in the middle, and a light bar across the whole nose. The bar dips with the grille, which sets it apart from Lynk & Co's straight one. It has a factory team, Kia Racing: red, white and black in sharp blades, a big KIA on the door, dashes from the grille's mesh on the haunch, and shark teeth round the lower mouth (never on the grille or the light bar). The nose and tail tell the cars apart (red and white, white and red, black and black).
- BMW, Toyota and Nissan have a body each, after Luke's marked-up sheets. `bmw.ts`: the M8 he circled (kidneys, a mouth that opens downwards, a lit grid in the corner) with the saloon's L-shaped tail lights. `toyota.ts`: the Supra's beak with three mouths, lamps that run out in a thin point, a double-bubble roof and a ducktail that hangs far out over the lights (Luke found the first back too flat). `nissan.ts`: a GT-R with the thick bright V, two blades at each end of the radiator from the white car, and the new Skyline's four round lights. Its lamps lie on top, shaped like a tick (Luke): a sharp narrow blade far up the bonnet and a thin spike along the front edge of the nose, with a small second lamp and a black duct under them. Keep the Nissan's grille without a bright frame: with one it looks like a Lexus.
- The Nissan's factory team is Nismo, after Luke's sheet of Calsonic, Zexel and Le Mans cars: one look on a blue, a white and a black car. Each has a red cabin, two lines from the grille over the front wheel to the tail, and a red last corner, as the o ends the word nismo. NISSAN and nismo stand on the door in place of a sponsor.
- Toyota has a factory team, Toyota Gazoo Racing, after Luke's sheet: car 1 mainly black, car 2 red, car 3 white. **Luke's rules:** massive GR logos, and no small red marks: only large, thick, flat shapes. The GR fills the door, so the number plate stands behind it, over the hollow, and the duct ahead of the G lies in black, or it reads as a letter.
- `details.ts` has holes in several pieces, round shapes and pipes, for any make.
- Honda, Citroën and Maserati each have a body of their own, after Luke's marked-up sheets. Only Honda has a factory team yet. **Honda** (`honda.ts`) is the Prelude GT of GT500: the slit grille under the bonnet's edge, the blade of light on each lamp, a mouth nearly as wide as the car and one strip of light behind. Its oil space at the front is between lamp and mouth, at `[0.72, 0.405]`, where the real car has its own. Its factory team is Mugen Power, after Luke's sheet of Mugen and Autobacs cars: car 1 is black, gold and red from nose to tail with edges like lightning, car 2 is black with huge Autobacs branding (Luke asked for this sponsor), car 3 is red with the Japanese thank-you of the real car. The Mugen eagle's eye is on all three, looking forward with its brow on the inside. Honda's name is on all three, and Autobacs is small on cars 1 and 3 (Luke). The number plate stands behind the front wheel, so that the big names fill the door. **Citroën** (`citroen.ts`) has the front Luke circled, which RallyX's Visa has too: two bright lines that fold up into the chevrons, so the nose has no badge plane. The tail is the GT by Citroën's (Luke's pictures), less chaotic: a deck that flies over wide red lamps, a bulging middle, and an arm of paint out of each pod that crosses the dark air beside it. **Maserati** (`maserati.ts`): Luke found the first front, a framed oval with bars, too much like the Volvo's, and the second, a mouth as wide as the nose, worse. The grille is halfway between them (his choice): a wide oval without a frame, in a muzzle that stands out from the cheeks, with bent bars, a tall trident and lamps that slant down at it. Behind it has the MC20's tail.
- `drawing.ts` has helpers for faces and tails: `ribbon` (a bent line), `joined` (a hole in several pieces), `inside` (things in a hole) and `pipe`.
- Alfa Romeo, Aston Martin and Dodge Viper each have a body of their own (`alfaRomeo.ts`, `astonMartin.ts`, `dodgeViper.ts`), after Luke's marked-up sheets. The Alfa and the Aston Martin have a factory team, the Viper has none yet.
  - Alfa Romeo: a long-bonneted coupe with the upright shield down to the splitter, three hooks of light in slim lamps, and the 4C's round tail lamps and ducktail. It has a factory team, Alfa Corse, inspired by the Sauber Alfas in RallyX (Luke's choice) and drawn fresh for this car: the maker's badge in one colour, huge round the rear wheel, with the bar of its cross behind the tyre space and its serpent behind the wheel, double lines along the edge and the bonnet's creases, and a clover on the wing's ends. Nose and tail tell the cars apart (red and white, white and green, navy and red).
  - Aston Martin: the Vulcan's outline and wide mouth with dipped shoulders, and the Valiant's tail: a black slot with three pairs of dashes at each end, and four pipes. The corners of its rear bumper are paint, not black as on the Valiant, to keep the oil spaces. Its factory team is Aston Martin AMR, after Luke's sheet: the lime nose and dark tail of the AMR Pro F1 concept, in the lime and green of the DTM cars. **Keep the wings big and clear, on the sides only (Luke):** half of the badge's wings opens over each flank in a few thick feathers on a contrasting colour, out of the number plate. The bonnet has a broad stripe with thin lines beside it and AMR on each shoulder: Luke liked that better than wings there. Nose and tail tell the cars apart: lime and green, green and lime, black and black.
  - Dodge Viper: the ACR: crosshair mouth, a scoop between the deep C1 vents in the bonnet (Luke asked for those instead of the ACR's louvres), the hollow behind the front wheel, two bubbles in the roof. The roof is lower in the middle for them, and so is its number plate.
- Ford, Porsche and Audi each have a body of their own (`ford.ts`, `porsche.ts`, `audi.ts`), after Luke's marked-up sheets, in plain paint. Ford: the Mustang, with one big black face, three slanted bars in the lamps, a scoop in the haunch and three upright kinked tail lights. Porsche: the 911, with round lamps on wings above the bonnet, no upper grille, a scoop that sweeps forward at the sill, and one band of light under a ducktail. Audi: "as close as possible" to the R8 GT3 (Luke wants its front unmistakable: a single frame that is widest near its top and runs in towards the splitter, three slots and the rings above it, lamps that start in a sharp point and climb outwards round two leaning strokes, meshed ducts that lean out under them; then a dark blade behind the door and a short bonnet) with the RS3's tail. The Audi's roof is lower than the others' because it carries a scoop, and it is close to the triangle limit.
- Porsche has a factory team, Porsche Motorsport, after the 919 Hybrids of Le Mans 2015 (Luke's pictures): a white, a red and a black car, one look. The words Porsche Intelligent Performance lie over the car in giant letters, like a cloth from the front bumper to the tail, and the edges cut them off. The flanks stay plain, with the same words in three small lines behind the number plate, which stands at the front of the door.
- What makes a face work: a nose that leans back and comes to a point from above, swept corners, lights in pockets that go round the corner, and paint between the grille and the mouth. One tall flat grille looked blocky to Luke.
- The bonnet has to stay above y 0.71 near x 0.63 over the front wheels (z 1.3 to 1.7), or the wheel well shows through. The oil space on the nose is at `[0.765, 0.2]` on every car but the Honda: keep y 0.14 to 0.26 clear there.
- Judge a car beside a photo through a long lens (about 11 degrees). The page's normal view makes the nose look too big.
- A badge is a picture on a small plane at the nose and tail. It belongs to the car, not to the livery.
- 4,000 to 7,000 triangles near, about 1,000 far.
- Make the .glb files with Node 24 (`.nvmrc`). Node 22 rounds a colour differently, and the check in the pull request then fails.

## The LMP900 cars

- Le Mans prototypes of about 1999 to 2003, on a page of their own (`lmp900.html`). Built: Audi R8, Panoz LMP-1 Roadster-S, Bentley Speed 8 (2003), Cadillac LMP-02 (2002), Toyota GT-One (1998), the Acura, the Chrysler LMP (2001), Nissan R391, Porsche LMP2000 and BMW V12 LMR (1999), all approved by Luke. **Decided (Luke):** ten makes in all, and all ten are built.
- **Decided (Luke):** the same size, wheels and floor for all, like Class 1; close to the real cars but clearly LMP900. 4.65 m long, 2 m wide, 2.74 m between the axles (`scripts/car/lmp900/chassis.ts`).
- They share one livery box, the size of the Class 1 cars' (`LMP900_BOX`), but each car has its own template. Once Luke has painted a livery for a car, don't change that car's shape in passing.
- A new make: a file in `scripts/car/lmp900/`, a line in its `index.ts`, an entry in `src/lmp900.ts`, colours in `src/lmp900Page.ts` and a badge in `assets/lmp900/badges/`. Copy `audi.ts` for an open car, `panoz.ts` for one with the engine in front, `bentley.ts` for a closed one.
- The body is ten smooth lines along the car (`Lines` in `body.ts`, `[z, value]`, front to rear): the side, the wing over the wheels, the valley beside it, and the middle with nose, cockpit and engine. A sudden step in `valley` is an air duct; colour it with `mat`. `at` says where the car is measured: the places round the wheels come by themselves, so a step has to stand on one of them or outside the arches.
- Over a wheel, keep `crestY` at least 5 cm above the arch (0.675 front, 0.724 rear) and `wingX` above 0.63, or the wheel well shows through.
- Nissan (`nissan.ts`): Luke approved the shape. It is after his pictures of the R391, above all the plain gold test car: a flat nose with a slim spine, a square painted hoop across the whole cockpit with a fin behind the driver, who sits on the right. Its hoop is its own (`wideHoop`). Its lamps are Luke's choice: the climbing blades of the 2015 GT-R LM, with the thin line of light at their inner end, but with round lamps of about 2000 inside.
- `chassis.ts`, `body.ts` and `parts.ts` belong to every make: a change there changes all of them.
- The driver sits left or right of the middle, as in the real cars, so the cockpit, the roll hoop and the fairing are made on the whole car, after mirroring. The helmet has a material of its own, `Helmet`, so that a game can give each driver a colour.
- BMW: the V12 LMR of 1999, in `bmw.ts`, in plain paint; Luke approved the shape. **What makes it a BMW:** two tall kidneys at the tip of a nose that widens to the cockpit, a duct on either side, and the hoop, lamp and intake on the right. Its body stops short of the shared floor, as on the real car, so a black shelf closes the gap. **Keep the middle very flat (Luke, twice):** from wing to wing it is one flat sheet that rises in a straight line from a low lip to the cockpit. Only the kidneys stand 4 cm above it.
- Acura: `acura.ts`, in plain paint; Luke approved the shape. There never was an Acura LMP900: it is the ARX-01 of 2007 moved back to about 2002. **What makes it an Acura:** the pointed nose with a dark shield for the badge, the wide mouth with upright fins, black ducts beside the nose, lamps in wedges that taper outwards, mirrors on the front wings and upright red lamps near the middle of the tail. What makes it LMP900: round, wide wings, one hoop, a low intake beside it.
- Cadillac: the 2002 car. Its marks are two big lamps one above the other, a fin of an intake on each haunch, red blades of light down to a low square tail, and a dark band down the bonnet (`Paint2`, so only a livery shows it). The driver sits on the right.
- Toyota (`toyota.ts`): the 1998 car, number 29, after Luke's pictures and race photos on Wikimedia Commons. It has no pylons under the wing: the big plates at the tail carry it. Their outside is `Paint`, their inside black. Its nose is painted down to the ground, with only a thin lip below.
- Chrysler (`chrysler.ts`): Luke approved the shape. It is the 2001 car with the Mopar V8, before the Judd engine and the big wing plates. Its driver sits on the right. Its rear lights are a guess: no photo of the back of the 2001 car was found, so the tail follows the 2002 car.
- `src/seriesPage.ts` is the page for both classes.
- Porsche (`porsche.ts`): Luke approved the shape. It is the LMP2000 of 1999, after Luke's pictures and the car in Porsche's museum. From Luke's review: a bump in the middle of the nose and a second one in front of the driver, who sits on the right, and the lamps of a 911 GT3 R (an oval with four points of light) in place of the car's own. The tray and the open middle at the back follow Luke's picture; the red lights at its corners are made up, as the real car shows none.
- **Race teams** come from Luke's PDF "LMP900 liveries": one page per team, with its car, how many cars it runs, pictures of model robots for the colours, and its sponsors. Two teams share each of the first four cars: Hornet Sports (3) and Blackwing (2) on the Cadillac, KLM Jumbo (2) and Street Breed (3) on the Audi, ICI Paris XL (3) and Gulfstream (2) on the Panoz, Talon (3) and Starbucks (2) on the Bentley. Only Hornet Sports is a name of Luke's: the others are working names. The other six makes have no page yet, so they stay in plain paint.
- Their look: armour in blocks with thin panel lines. Each team has one motif: stripes and a big skull, a thin bar beside a thick blade (Luke's sketch), feathers and two slashes, three claws, a four-pointed star, a green visor on light grey, a blue blade, angular white marks down the side.
- A team is every livery in `src/lmp900.ts` with the same name, car 1 first (`team(id, name, cars)`), in `liveries/lmp900/<id>-<car>.webp` (quality 92). Addresses: `lmp900.html#cadillac/2`, `#cadillac/team`, and for the second team `#cadillac/team-2/2`, `#cadillac/team-2/team`.
- **Decided (Luke, on his review):** Hornet Sports is Corvette yellow, never orange, with a big Corvette skull on the flank. Street Breed runs three colour schemes: grey and black with green and purple; purple, green and black; teal and green. All three wear the marks of the blue World Race car down the side. Starbucks is light grey and green, not white, without any orange or blue. No random spots: every shape has to belong to the team's design. The number on the nose reads from in front of the car.
- The number plate stands behind the front wheel, so that the door has room for the main sponsor. On the Audi it stands behind the rear wheel, so that the design runs from wheel to wheel.
- The tail under the wing takes its paint from the same part of TOP as the wing, so a name on the wing shows there again.
- Partner logos (tyre, oil) are not decided for these cars.
- The scripts redraw every car's template and test livery. Only commit those of cars that changed: letters come out a little different on another computer.

## The GT3

- Metres, +X the car's left, +Y up, front +Z, origin on the ground under the middle. Nodes `Body`, `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`; wheels spin on X.
- Flat-shaded, no textures, no UVs. 4,000 to 7,000 triangles near, about 700 far.
- `Paint` and `Paint2` take the livery. The other materials never do.
- It is built as its left half and mirrored.
- After a change: `npm run car && npm run template && npm run test-livery && npm run check`. Then look at the test livery on the page from every side. If a door or the roof moved, move the plates in `src/car.ts` too.

## On Windows

TypeScript 7 crashes when the project's path is very long (over about 260 characters with `node_modules`). Keep the folder near the top of the drive.
