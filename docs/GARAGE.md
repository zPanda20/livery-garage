# The livery garage

Spec for a new repo, **`zPanda20/livery-garage`** (working name). A place to paint endless livery ideas, and to walk through every car and livery from all the games.

**Decided** means Luke has settled it. **Default** means a suggestion he can overrule.

## Decided

- It is **separate from the games**, so ideas never bloat them. Only the good ones get ported.
- It has a **standard car** to paint on, a GT3 car or similar.
- It has a **garage** showing every model, car and livery made for these games.

## Two halves

| | Studio | Garage |
|---|---|---|
| For | New ideas | Everything that exists |
| Holds | Luke's own liveries on the GT3 car | Cars and liveries from RallyX Manager, Parc Fermé and later games, plus the studio's |
| Can change things | Yes | No, it only shows them |

## The GT3 car

- An original low-poly GT3 shape, not a real model: wide arches, splitter, big rear wing. It follows the "Made for games" checklist in Parc Fermé's `CLAUDE.md`, with about 4,000 to 7,000 triangles like the RallyX cars and a far version of about 700.
- Made by a generator script, as the other cars are.
- **It uses the RallyX livery template:** the same 2048 × 1024 image with the same five panels. This is the most important choice here, because it decides how easily an idea can be ported.

### What porting really means

A livery is an image projected onto a car, so it only fits cars that share its template.

| To | Work needed |
|---|---|
| Future GT games | None, if their cars use this template |
| RallyX | Little. Its 26 own models already share one template, with points that line paint up on each body. Check it in 3D and nudge it. |
| Parc Fermé | A repaint. An open-wheeler has a different template and hardly any side to paint. The colours and the idea carry over, not the image. |

## The Class 1 cars

Added after the build order below. **Decided** by Luke:

- One shared chassis, wheels and size (a GT500 car's), with a different body and face for each make, and real badges.
- A livery template for each car. Liveries are drawn for the car they are for.
- Every livery leaves room for a tyre partner above the wheels and an oil partner on the bumper corners. The bumper corners are a trial.
- First three: Mazda, Lamborghini and Peugeot, from the pictures Luke circled. They are on a page of their own, `class-1.html`. Each has a factory team livery in `liveries/class-1/`, shown on that page. The Lamborghini has a second team, Minardi Motorsport: two cars after numbers 1 and 2 of the team in RallyX, one navy with yellow dashes and one with a yellow nose and a white slash, with its lion and its sponsors. The MG has a factory team too, MG Works: three cars after the blue and white number 110 MG Midget, with a big octagon on the bonnet and the doors. Car 1 has a blue roof and wing, car 2 red, car 3 green. So has the Wuling, Wuling Racing: a geometric net over the nose, blocks of teal and magenta, and bars at the tail. Car 1 has a black nose and tail, car 2 white, car 3 teal. It has a second team too, Sugar Rush Racing, after cars 1 and 2 of the team in RallyX: a white and magenta car and one that is half black, half pink, with a wing of feathers along each side. These liveries aren't part of the library, which is for the GT3.
- Then a first draft of Volvo, Polestar and Lynk & Co: one body, with their own lights and badges, in plain paint until they get liveries. Volvo has its three: cyan with thin, cut VOLVO lettering, after Cyan Racing's touring cars. Each car has its second colour in another place: yellow on the haunch, navy with a yellow edge on the doors, yellow on the front wings with a black rear wing. It has a second team too, Artemis Racing: a navy and a silver car after the team in RallyX, with a bow round the nose, the archer on the doors and a gold monogram over roof and tail. Lynk & Co has its three: blue on blue, one bright, one dark and one pale. It has a second team too, CTIC Racing: a white and a black car with lime, a dragon along each side and its head on the bonnet, after the team in RallyX. The Polestar has its three: after its ice race cars, white behind a yellow, a Geely blue and a black nose.
- Then the same for Renault and Alpine, on a body of their own. Renault has its three, after its turbo F1 cars: yellow with a black spear on the bonnet (1977 to 1979), yellow over white (1980 to 1982), and black with a yellow wedge on top (1983 to 1985). The Alpine has its three, after Luke's Alpine concepts: blue doors and a slanted break of light blue, white and red stripes, with a big A on the haunches. Car 1 is blue with a black tail, car 2 white at both ends, car 3 has a black nose and a red tail.
- Then the same for MG and Wuling, on a body of their own. The MG has a second team, Hesketh, after RallyX's: a cream and a navy car with a red and a white or blue stripe from nose to tail.
- Then a first draft of the Mercedes, after the AMG GT Black Series. Its factory team, Mercedes Factory Motorsports, followed: a silver, a black and a teal car. It has a second team too, Monarch Works, after RallyX's: a black and a white car in pinstripes, with the team's crown on the nose.
- Then a first draft of Jaguar, on its own body after the I-Pace in Luke's PDF. Its factory team, Jaguar Racing, followed: three black cars with turquoise bands, after Jaguar's Formula E car.
- Then a first draft of the Kia, after the Stinger and the face of the K4, now with a factory team, Kia Racing: three cars in red, white and black.
- Then first drafts of BMW, Toyota and Nissan, each on its own body, after Luke's marked-up sheets: an M8, a Supra and a GT-R with the new Skyline's tail. The Nissan has a factory team, Nismo: a blue, a white and a black car with a red cabin and a red last corner. It has a second team too, Midnight Pack: a purple and a green car with the art of the team in RallyX: torn slashes, palm trees, NVIDIA and HKS. The Toyota has one too, Toyota Gazoo Racing: three cars in black, red and white with a massive GR. It has a second team too, Insurgent Motorsport: two cars after the team in RallyX, half black and half white with a red stripe and a red zebra print at both ends. So has the BMW, BMW Works Racing: three mainly white cars after the M Hybrid V8, with red, blue or black trim and the M logo large on the door.
- Then first drafts of Honda (the Prelude GT), Citroën (the chevron front, with the GT by Citroën's tail made calmer) and Maserati (a wide oval mouth with a trident, with the MC20's tail), after Luke's marked-up sheets. Honda has a factory team, Mugen Power: one car in the three Mugen colours, a black one for Autobacs and a red one with Japanese lettering. Maserati has one too, Maserati Corse: a blue, a white and a black car with the trident across the bonnet. So has Citroën, Citroën Racing: two massive white chevrons over the bonnet, as in the badge, and blue that breaks up into cells, after its Formula E team. It has a second team too, Oakspeed: two cars after the team in RallyX, in brown and amber with its bars and sponsors.
- Then first drafts of the Alfa Romeo, the Aston Martin and the Dodge Viper, each on its own body after Luke's marked-up sheets, in plain paint. The Alfa now has a factory team, Alfa Corse: three cars inspired by the Sauber Alfas in RallyX. So has the Dodge, Dodge Motorsports: a red, a purple and a blue car, black and white like the Challenger on Luke's sheet. And the Aston Martin, Aston Martin AMR: three cars in lime, green and black, with the badge's wings big along the sides. The Aston Martin has a second team too, Trident Racing: two cars split down the middle by a gold line, with the team's trident on the bonnet, after the team in RallyX.
- Then first drafts of Ford (the Mustang), Porsche (the 911) and Audi (the R8, with the tail of the RS3), each on its own body and after Luke's marked-up sheets. The Porsche has its factory team, Porsche Motorsport: a white, a red and a black car with giant cropped lettering, after the 919 Hybrids of 2015. The Ford has one too, Ford Performance Racing: a blue, a white and a dark blue car with the classic pair of stripes and a large running Mustang on the door. It also has two specials, a black Dark Horse and a Cobra Jet after RallyX's.
- Then first drafts of Lancia (the Stratos, with the front and back of a 037-style car) and Dacia (a 1300 coupe concept with today's Dacia lights), each on its own body and after Luke's sheets. The Dacia has its factory team, Dacia Racing: a slate, an olive and a charcoal and copper car, with the Carpathians on the flanks and the map of them on top. The Lancia has two teams of three: HF Squadra Corse, the factory team, after the Fulvia HF, and Martini Racing, after the Beta Montecarlo, the LC2 and the Delta S4.
- Then first drafts of Lotus (the Emira, with its louvred black engine cover) and BYD (the Yangwang U9), each on its own body and after Luke's sheets. The Lotus has its factory team, Lotus Racing: a green and white, a yellow and a dark green car, after the Elise GT1, an Exige, a concept and the Lotus Endvra. The BYD has BYD Racing: blades like a dragon's scales behind jagged wings of colour, in black, white and red with a gold line. It has a second team too, Red Lantern Racing: a jade and red and a neon yellow and jade car with a lit lantern over the whole bonnet, after the team in RallyX.
- Then first drafts of Ferrari (the F80) and McLaren (the W1, with the maker's classic lamps), each on its own body and after Luke's marked-up sheets, in plain paint. The Ferrari has its factory team, Scuderia Ferrari Works Racing: three cars in rosso corsa with Italian stripes, after AF Corse's cars of 2014, 2016 and 2018.
- Then first drafts of Cupra (the face of Luke's race car picture on the Dark Rebel) and Mitsubishi (the Xforce's front on a 3000GT), each on its own body and after Luke's marked-up sheets. The Cupra has its factory team, Cupra Racing: a copper and petrol, a blue and white and a slate blue car, each with a giant piece of the badge on the door. The Mitsubishi has its factory team, Mitsubishi Motorsports: a red, a white and a red-to-white car, after RallyX's Ralliart but without its branding.
- Then first drafts of Lexus (the new LFA, to Class 1 rules) and Subaru (a WRC STI: the face and tail of the STI hatchback on a low coupe body with a short, falling roof), each on its own body and after Luke's sheets, in plain paint. The Lexus has its factory team, Lexus Racing: an orange, a black and a white car with Lexus's grille painted on as a honeycomb. The Subaru has its factory team, Subaru World Racing: three blue cars, with the World Rally Team's yellow swoosh, one huge crescent and a black bonnet, and torn neon stripes.
- Then first drafts of Volkswagen (the blue ID.R style race cars, with the tail of the GTI Roadster) and Hyundai (the Elantra N's face on a coupe with the Ioniq 6's roof and tail), each on its own body and after Luke's sheets. The Volkswagen has its factory team, Volkswagen Motorsport. The Hyundai has its factory team, Hyundai N Motorsport, after the team in RallyX: a white, sky blue and red car, a sky blue and black one, and a navy one with slanted stripes.

## The LMP900 cars

**Decided** by Luke (December 2026): Le Mans prototypes, ten makes: Audi, Panoz, Bentley, Cadillac, BMW, Porsche, an Acura modified to run as an LMP900, Nissan, Toyota and Chrysler. One shared size, wheels and floor, like Class 1, and bodies close to the real cars but clearly LMP900. The Audi R8, Panoz LMP-1 Roadster-S and Bentley Speed 8 (2003, closed) came first, in plain paint, on `lmp900.html`. Eight race teams run the first four cars, 20 liveries in all, after Luke's PDF "LMP900 liveries": two teams for each car, in `liveries/lmp900/`. The Audi has a third team, Joest Racing: three silver cars with red, yellow or black, after the real R8s. It has its factory team too, Audi Sport: a grey and red, a black and white, and a white and black car with one set of slanted bars, as the calm first step to the team's LMP1 cars. The Chrysler has Silver Bullet Racing, three cars, after that team in RallyX. The Porsche has a factory team of three cars, Porsche Motorsport, like its Class 1 sister. The Nissan has its factory team, Nismo: a blue, a white and a black car with the waving flag of the real R391 over the nose. The Acura has Strakka Racing, four cars after the team in RallyX. The Cadillac has a third team, Ironmile Racing: two cars, silver over black and the inverse, after the team in RallyX. The BMW has its factory team, BMW Works Racing: three mainly white cars like its Class 1 sister, with red, blue or black trim, the large M on the door and the fine lines of the real V12 LMR on the nose. It has a second team too, Ice Watch: two cars after the DTM BMWs of 2013 and 2014. The Toyota has its factory team, Toyota Gazoo Racing: a black, a red and a white car like its Class 1 sister, with a massive GR on the nose, the shoulders and the wing.

## The Hypercars

Asked for by Luke (January 2027) as the generation after the LMP1 cars, on `hypercar.html`. **Decided** by Luke: they follow Sean Bull's concept drawings, not the real Hypercars; the early cars have a tall fin, and late, low ones with a long tail come later; fronts and rears come from each make's Class 1 car and its references. First are the **Mercedes** (number 77) and the **Mazda** (number 55), in plain paint. **Decided** by Luke too: from these cars on, the wheels take the livery. **Default** (Claude): the shared size of 4.9 × 1.99 × 1.14 m with 3.14 m between the axles, measured in the drawings.

## The LMP1 cars

Asked for by Luke (December 2026) as the next generation after the LMP900 cars: Le Mans prototypes of about 2011 to 2017, after Luke's pictures, in plain paint on `lmp1.html`. First come two Audis: the **R18** (2011) and the **R18 Evo** (the car of 2016; Luke's own name for it, to tell the two apart). Then two Porsches: the **919** (2014) and the **919 Mk2** (the car of 2017; Porsche used the name 919 Hybrid Evo itself, for its record car of 2018). Then two Toyotas: the **TS030** (2012 and 2013) and the **TS050** (as it raced in 2018 and 2019). Then the front-engined **Nissan GT-R LM** (2015). Last an invented car, the **Nissan R392** (named after the R390 and R391): Luke's idea that Nissan tries again after the GT-R LM, this time with the engine in the middle. Then the **Peugeot 908**, after the 908 HDi FAP of 2010: from before the rules asked for a fin, so it has none. Beside it stands another invented car, the **Peugeot 908 Evo**: the 908 as Peugeot might have raced it around 2016, had it stayed. Then two invented Cadillacs: Luke asked for LMP1 cars based on DPi cars, each with an early and a late Evo version, and sent pictures of the DPi-V.R. They are the **Cadillac LMP-12** (about 2012) and **LMP-12 Evo** (about 2017). The names (Claude's idea, approved by Luke) go on from the real LMP-00, LMP-01 and LMP-02. Two invented Acuras came about in the same way: the **Acura ARX-LM**, an early LMP1 with the face of the ARX-05, and the **ARX-LM Evo**, a late one with the face of the ARX-06. Luke approved both shapes; the names are Claude's idea, shown to Luke with the cars. Both Acuras run in the colours of Strakka Racing, the team of the LMP900 Acuras, three cars each and without sponsors: the Evos with the same three chevrons and white arrow, but bigger.

Luke also wants a few cars that **independent teams** can buy (December 2026), with the real makers' names. The early ones are the **Lola B10** (2010 and 2011) and the **Insurgent R-One**: the real Rebellion R-One of 2014, built here by Luke's own team Insurgent Motorsport, which can sell it to other teams. Both are in plain paint, after Luke's pictures, and Luke approved both shapes. The late ones are not started.

**Default:** one shared size, wheels, floor, rear wing and fin, like the LMP900 cars: 4.65 m long, 1.95 m wide, 1.1 m high, 2.97 m between the axles. No spaces for tyre and oil partners yet.

## The GT1 cars

**Decided** by Luke (December 2026): models of ten GT1 cars after Luke's pictures, all on one shared size, wheels and floor: Viper GTS-R, Maserati MC12, Porsche 911 GT3 RSR, Ferrari 550, Lister Storm, Nissan GT-R, Ford GT, Lamborghini Murciélago R-SV, Koenigsegg CCGT and Saleen S7-R. One model for each make; how many of each are on the grid is for the game. The makes with a Class 1 factory team get a similar factory team here. The Nissan has Nismo: a blue, a white and a black car like its Class 1 sisters, with the slash of the real GT-R GT1 across the flank. They are on `gt1.html`. The Porsche has its team, Porsche Motorsport: a white, a red and a black car in giant cropped lettering, like its Class 1 sisters. The Ferrari has its team, Scuderia Ferrari Works Racing: three rosso corsa cars, one with a green arc and yellow tail corners, one with blue lamps and tail, one nearly all red with a thin flag along the flank. It has a second team, Extreme Speed Motorsports: two black and green Tequila Patrón cars. That team also has three GT3s in the library and two LMP900 Acuras. The Lister has Kingswood Motorsport, two cars after that team in RallyX: racing green with a cream back, and the inverse, with gold lines.

## The GT3 cars after real makes

Asked for by Luke (December 2026: "Lets start the GT3s with the Vantage GT3") as the generation after the GTE cars, after Luke's pictures, in plain paint on `gt3.html`: **Aston Martin Vantage GT3** (2024). The studio's own invented GT3, its template and its liveries stay as they are; both are in the GT3 hall and under GT3 on the page with every car.

**Default:** one shared size, wheels, floor and wing blade: 4.66 m long without the wing, 2 m wide, 2.72 m between the axles, up to 1.24 m high. Each car has its own body, template, splitter outline, diffuser, wing supports and end plates.

## The GTE cars

Asked for by Luke (December 2026) as the next generation after the GT1 cars, after Luke's pictures, in plain paint on `gte.html`: **Ferrari 458 GTE**, **Ferrari 488 GTE**, **Corvette C6.R**, **Corvette C7.R**, **Porsche 911 GT3 RSR (997)**, **Porsche 911 RSR**, **Ford GT (2011)** and **Ford GT (2016)**. Luke asked for the early Ford as the step from the GT1 car to the late one; it follows photos from Wikimedia Commons. The **BMW M8 GTE** and the **Aston Martin V8 Vantage GTE** came after them, also after Luke's pictures. Luke approved both shapes. The late Aston, the **Aston Martin Vantage AMR** of 2018, came next, and Luke approved its shape too. The **BMW M3 GT2** is approved as well.

**Default:** one shared size, wheels, floor and wing blade: 4.62 m long without the wing, 2 m wide, 2.68 m between the axles, up to 1.2 m high. How high the wing stands, its supports and its end plates are each car's own. The C6.R is the car of 2009 on, for the GT2 and GTE classes, not the older GT1 one. The real M3 is some 9 cm higher than the class allows, so ours is a little lower above the wheels. No spaces for tyre and oil partners yet.

## The single seaters

Asked for by Luke (December 2026), after Luke's six pictures of cars from 1990 to 1993: "an early 90s style single seater model". On `single-seater.html`, in plain paint. More eras follow, each after its own pictures.

**Default:** a car stands for an era, not for a make: an original design in the style of its time, close to the proportions in the pictures but a copy of none of them. Each era has its own size, wheels, tyres, floor and suspension, because those changed the most. All share one livery box, the page, the hall and the driver with the helmet. No spaces for tyre and oil partners yet.

**Early 90s:** 4.41 m from nose to tail, 2.1 m wide, 1 m high, 2.9 m between the axles. No picture shows the back, so the tail is made up in the style of the time.

**Early 2010s:** after Luke's eight pictures of 2010 to 2015: "long and look narrow", with less aerodynamic complexity than the car before, and a shark fin variant. **Default:** 5.08 m long, 1.8 m wide, 3.32 m between the axles. With and without the fin are two cars in the list, `early-2010s` and `early-2010s-fin`, but only the fin differs and one livery fits both.

**Late 2010s:** after Luke's nine pictures of 2018 and 2019: "much much bigger and aggressive". **Default:** its real size, 5.6 m long, 2 m wide and 3.66 m between the axles, with a halo. It is too long for the class's livery box, so it has one of 5.8 × 2 × 1.2 m, at 170 px per metre.

## The GP2 cars

Asked for by Luke (December 2026): the cars of GP2, the step below the Single Seaters (GP1) in Motorsport World, on `gp2.html`, in plain paint.

**Decided:** one spec chassis for each era that every team races, drawn from scratch and never from our GP1 car. Clearly smaller than the GP1 car of its era, with a shorter wheelbase on tyres of about the same size, so that it looks stocky. The airbox as its mark: intakes on either side of a pillar, and an engine cover that flows out of them without a sudden cut, shaped as on Luke's photos: a level top that ends in a closed shark's fin on the early 2010s car, two horns after the McLaren M23 whose ducts sink over the engine, under a low closed fin, on the late 2000s car. Big simple bodywork with few small parts. Its rules run one year ahead of GP1's.

**Default:** no maker's badge, the Single Seaters' livery box, no spaces for partners yet.

**Late 2000s:** 4.11 m from nose to tail, 1.69 m wide, 2.55 m between the axles, already on slicks.

**Early 2010s:** 4.32 m from nose to tail, 1.66 m wide, 2.6 m between the axles, after the Dallara GP2/11.

## The R500 cars

Asked for by Luke (December 2026): the cars of the Redline 500 (R500), the American single seater series of Motorsport World, on `r500.html`, in plain paint. One car for each era, after Luke's pictures of CART and IndyCar cars.

**Decided:** every car has a road and an oval version, with a stronger contrast between the two than the real cars had. Road: a front wing in layers with tall ends, a high wide rear wing, flicks ahead of the rear wheels, open spoked wheels. Oval: one thin blade on each side of the nose, a small low rear wing, no flicks, smooth wheel covers. Both share the body and the livery. The early 2000s car has an open roll hoop, the late 2000s one a tall air scoop.

**Default:** each car stands for an era, not for a make, as the Single Seaters do, and wears no badge. Each era has its own size and wheels; all share the Single Seaters' livery box. No spaces for tyre and oil partners yet.

**Early 2000s:** 4.84 m from nose to tail, 1.99 m wide, 0.95 m high with the wing, 3.05 m between the axles, measured in Luke's photos.

**Late 2000s:** the same axles and tyres, 4.98 m from nose to tail, 0.99 m high, also measured in the photos.

**Early 2010s:** the same axles and tyres again, 5.04 m from nose to tail, 1.06 m high, also measured in the photos. The bodywork covers the front and the back of the rear wheels.

**Late 2010s:** the same axles and tyres, 5.07 m long, 1.06 m high. "A bit more boxy and flat" (Luke): a flat-backed engine cover, large flat panels ahead of the rear wheels and square blocks behind them.

**Early 2020s:** the same axles and tyres, 5 m long, 1.12 m high with the camera. A tall see-through screen round the cockpit, and nothing behind the rear wheels any more.

**Late 2020s:** the same axles and tyres, 5.1 m long, 1.1 m high. **Clearly another car than the early 2020s one, and its road and oval versions further apart than on any other era (Luke).**

**Teams run through all six eras with a livery that evolves (Luke, December 2026),** as on the Single Seaters: one livery for each era, worn by its road and its oval car, and no sponsors. The first three are Panther Racing, Dragon Racing and Chaparral. What each era does is in `docs/r500-teams/`.

## The Stock Cars

**Decided** by Luke (December 2026): Gen 4 NASCAR type cars for the ovals in Parc Fermé, called Stock Car, with modern makes. They sit low and flat, like Luke's reference pictures and a little lower than the real cars. They are nearly identical: one body, symmetrical, and only the front and the badges change. The wheels are the same on every model and a livery can paint them. The race numbers are much bigger than in the other classes, stylized, and not in a box, and each team has its own style for them. No Pontiac for now.

The first four are Chevrolet Camaro, Ford Mustang, Dodge Charger and Toyota Camry, on `stock-car.html`. Honda Accord, Nissan Z, Hyundai Ioniq 6, BMW M4, Cadillac CT5 and Lexus RC followed. All ten have their factory liveries. Luke approved all ten.

The faces look like the makers' cars of today (Luke), on the body of 2003. **Default:** lamps and grilles are flat, like the stickers of the real cars. Number designs: slanted, rounded and block, slab, drawn for Silver Bullet Racing, stinger, drawn for Hornet Sports, crest, drawn for Cadillac Racing, round, drawn for Mobil 1 Racing, hrc, drawn for Mugen Power, chaparral, drawn for Chaparral, cobra, drawn for Mustang Cobra Jet, nismo, drawn for Nismo, spindle, drawn for Lexus Racing, and works, drawn for BMW Works Racing. The number on the roof reads from the car's left.

## The VoltX cars

Asked for by Luke (December 2026): the models of his electric street racing game, on `voltx.html` and in a hall of their own. They are exact copies of the game's files, and the game stays where they are made. **Default:** they go by their shapes' names (Arrow, Bruiser, Delta), as in the game's files, and wear the colours of the first team on each chassis there. The models in pieces, for damage, stay in the game.

## The drivers' helmets

Asked for by Luke (December 2026): paint schemes for the driver's helmet, after a sheet of real ones. `helmets.html` shows them, and on `lmp900.html` the drivers of the open cars can wear them. The first four are Senna, James Hunt, and two of Marc Márquez's ants: stained glass, and black and red. **Default:** a helmet belongs to a driver and fits every open car, sponsors stay out, and the cars start with the plain white helmet.

Luke's fictional drivers get 45 own designs, never a real driver's helmet. Most can change colour with the team; where the colours are the design, they stay. On `helmets.html` such a helmet has four colours to pick and a few teams' to try. Luke approved the first 25; the other 20 are a second set. **Default:** their names and first colours, and that Sundown, Koi, Kente, Azulejo, Marigold, Hanami and Jungle Cat keep theirs.

## The trophies

Asked for by Luke (December 2026): mid poly models of the three trophies of the Triple Crown (Monaco, Le Mans, Indianapolis), after seven pictures. `trophies.html` shows them, and they go on the Triple Crown page of Motorsport World. **Default:** which Monaco cup, made-up faces on the Indianapolis one, dashes in place of the winners' names, and the heights.

## All cars on one page

Asked for by Luke (December 2026), after the RallyX grid: every Class 1, LMP900, LMP1, Hypercar, GT1, GTE, Single Seater, GP2, R500, Stock Car, VoltX and GT3 car as a picture on `grid.html`, by make and team. The Class 1, LMP900, LMP1, GT1, GTE and Single Seater pages also show a whole class together in 3D, in rows or on the track.

## Team hub

Asked for by Luke (December 2026): many teams have cars in several series, and Luke wants to see each team's cars together. `teams.html` has every team, and `team.html` shows one team's cars from every series in 3D. **Default:** the teams of RallyX and Parc Fermé are there too, and a team is the same team if its name or its id is the same.

## The race show

**Decided** by Luke (December 2026): the garage gets a new look and layout that feels like walking through a race show, but stays easy to navigate. It is a light showroom with race posters and a little of the Panda Hub's design, without the panda. It is the front page (`index.html`): an entrance and the halls of Class 1, LMP900, GT1 and GT3. The studio moved to `studio.html`.

**Decided** by Luke (December 2026): a new car or livery must not mean work on the halls. They read the garage's own lists, a new team gets poster colours from its painting, and GitHub draws the small pictures.

**Default:** the GT3 hall has a stand for each team, as all its cars are one make. The menu becomes Cars, Teams and Studio. Old addresses keep working.

## Studio

- **Drop a PNG** and see it on the car at once. Drop several to add several.
- Each livery has a name, tags, a rating, notes and a status: `idea`, `good`, `ported`.
- Search and filter by tag, colour, rating and status.
- **Compare** two to four side by side, on a turntable.
- **Grid view:** pick up to 24 and see them lined up. A livery that looks great alone can vanish in a pack.
- **TV view:** from the distance and angle of the race cameras.
- Numbers and plates are added on top, never painted in. Helmets don't apply to closed cars.
- **Export** to a game: a zip with the PNG, the `liveries.json` line and a picture. It lists what still needs doing.

## Garage

- Pick a game, then a car, then flick through its liveries.
- Filters: game, manufacturer, team, car.
- A **team page** shows all of a team's cars in all games.
- Cars and liveries come from the game repos through a small list each game publishes (`garage.json`: cars, teams, liveries, file addresses). **Nothing is copied into this repo.** The garage loads a full image only when it is on screen.
- So a new RallyX livery shows up in the garage by itself.

## Keeping it light

RallyX's liveries already take 74 MB for about 300 files, so this matters.

- A 256 px thumbnail for each livery, made by a script. The lists load only those.
- At most 24 full-size images in memory.
- **Default:** paintings live in the repo as WebP at high quality. Keep the PNG originals on Luke's own computer. Around 1,000 liveries this way should stay manageable. Past that, move the images to file storage.

## Technology

- Vite, TypeScript, three.js and `race-manager-3d-engine/render`, which already has the car loader, the projection and the numbers.
- A static site on GitHub Pages.
- Start from Parc Fermé's `liveries/preview`, which already has drop-a-PNG, colours, numbers, set views and a turntable.
- **Saving:** a static page can't write to GitHub. Drafts stay in the browser. `npm run add -- <folder>` turns a folder of PNGs into liveries with thumbnails, ready to commit.
- The site is public, like the games. Liveries with real brands on it would be public too.

## Build order

1. The repo, the GT3 car and its template, with drop-a-PNG preview.
2. The library: `npm run add`, thumbnails, tags, ratings, search.
3. Compare, grid view and TV view.
4. `garage.json` in RallyX and Parc Fermé, and the garage half.
5. Export to a game.

After step 1 Luke can start painting.
