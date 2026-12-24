# Livery garage

A place to paint livery ideas for Luke's racing games on a GT3 car. The plan is in [docs/GARAGE.md](docs/GARAGE.md); this is step 1 of its build order.

Once it is published: <https://zpanda20.github.io/livery-garage/>

## Paint a livery

1. Download the template from the page, or take [assets/livery-template.png](assets/livery-template.png).
2. Paint over it on a new layer. Each panel shows the car as you'd see it standing on that side, so text you can read on the panel reads the right way round on the car.
3. Save it as a PNG, 2048 × 1024, without the template's lines.
4. Drop it on the page.

Leave out race numbers: the page adds them, in the red boxes. Where the PNG is transparent, the two car colours show.

## Run it

Needs Node 22.13 or newer.

```
npm install
npm run dev
```

| Command | Does |
|---|---|
| `npm run dev` | The page, at http://localhost:5173 |
| `npm run build` | Type-checks and builds the page into `dist/` |
| `npm run check` | Checks the car and the template against RallyX's |
| `npm run car` | Makes `assets/gt3.glb` and the far version, `gt3-far.glb` |
| `npm run template` | Draws the template from the car |
| `npm run test-livery` | Draws the test livery over the template |

After changing the car, run `car`, `template`, `test-livery` and `check`, in that order.

## Moving a livery between this car and RallyX

Both use the same image: 2048 × 1024, the same five panels, 230 pixels to the metre, wheels in the same places. The bodies differ, so look at it in 3D:

- The GT3 car is lower. Its windows start about 0.85 m up; Rally Car 01's start at about 1 m. A big logo painted high on a RallyX door runs into the glass here, and what is on RallyX's rear pillars is lost.
- RallyX shifts paint up or down to suit each of its own cars. The engine (v0.4.0) has no such shift, so here paint lands exactly where the template shows it.

The page has one RallyX livery to compare with. It is loaded from RallyX's repository, not stored here.
