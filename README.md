# Iron Crown II — Living Kingdom
Development edition of Iron Crown IC2 by Bojan Đokić. The original IC2 repository is unchanged.

## Play
Deploy this repository as a static site, or serve the root locally:

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000/. Use HTTP rather than opening index.html as a local file; the original title PNG is reconstructed from local text segments.

## Living Kingdom update
- Original title artwork preserved; earlier rendering pass added cached 3× animated sheep/cattle, seasonal foliage, role-specific building accessories, individually varied villager garments and appearance, ground details, contact shadows, and existing day/night lighting.
- Pasture condition affects food, milk, wool, cattle, and hides. Farm inspection includes a rest/resume control; resting keeps the cycle and already-produced goods. Winter and drought increase wear.
- Farm goods market: sheep/cattle products can be imported or sold at changing prices. Uses existing treasury and storage accounting.
- Occupational FSM now distinguishes husbandry, pasture rest, cultivation, milling, smithing, teaching, research, and stock handling. Experience is job-specific; the actual assigned worker's skill determines the existing output bonus. Existing saves retain their fields.
- Rendering optimizations: cull offscreen deposits, reuse occupancy sets, cache visual details and animation frames, omit wind transforms in performance mode. Rendering canvas no longer requests readback optimization when none is needed.

## Verification
With Node.js installed:

```sh
npm install --no-save @napi-rs/canvas
node tests/smoke.cjs
```

The integration harness exercises real sprite decoding and native Canvas rendering, farm cycles, livestock market transactions, role experience, save restoration, performance mode, and multiple simulation days with silent audio and a mocked DOM. To capture the simulated map, set `IC2_SCREENSHOT` to an output PNG path.

The title fragments and graphics were independently decoded and validated.

A real browser smoke test is included in `tests/browser.cjs`, with GitHub Actions configuration in `.github/workflows/living-kingdom-qa.yml`:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/browser.cjs
```

The browser test checks the menu artwork, actual buttons, farm market, save restoration, and rendering in both graphics modes. It requires a functional Chromium installation. Audio, deployment checks, and long-session balance/performance benchmarks still require separate QA.

## Remastered artwork — December 2026
The default renderer now uses six new original WebP atlases, not decoration
over the original assets: 38 mapped building types (including separate animated
windmill sails and sawmill wheel), seasonal trees, undergrowth, rocks, projected
ground/water textures, ripe crops, four villager walk sets, and grazing livestock.
The build menu uses the new miniatures. Both HD and performance modes render
the same new terrain/buildings; the former retains richer motion and effects.

Old saves use the new renderer automatically. The classic art is retained as
a fallback if the corresponding new atlas fails to load. Advanced buildings,
articulated work/carry/rear-facing villagers, walking animals and specialized
animations without replacement sheets still use the established renderer.

### Screenshots of the running Canvas engine
Both captures are from the same deterministic test settlement, not concept art.
The test fixture adds buildings for the comparison; ordinary games retain their
normal starting resources and construction rules.

- [Remastered](docs/remastered-preview.webp)
- [Classic rendering](docs/classic-preview.webp)

Reproduce with `IC2_SCREENSHOT=new.png IC2_CLASSIC_SCREENSHOT=classic.png node tests/smoke.cjs`.

## Remastered entrances, paths and cargo
- Each remastered building sprite has independently calibrated entrance or
  service-counter coordinates, with the correct mirrored and lifted positions.
  Open market stalls and workshops no longer acquire invented wooden doors.
- Smoke starts at the painted chimney rim (bakery, houses, smithy, brickworks
  and other supported workshops); no legacy emissions from the side of the
  new sprite. The mill has no chimney. Mine dust originates at its entrance.
- Deliveries, personal journeys and patrols use the same
  plot-boundary network. Open gates/bridges provide explicit passages; closed
  obstacles cause a waiting route instead of a straight line. Walking positions have
  a collision safeguard, and old saved shipment paths are recalculated.
- New original 16-sprite goods atlas renders grain and flour sacks, wheat
  sheaves, bread, logs, stone, ore, tools, hides, textiles, milk and more.
  Stockpiles, handheld loads and trolley cargo use the new artwork, with
  classic fallback for unrepresented specialized goods.
- The native integration test checks 81 routes through a dense settlement,
  entrance and chimney transforms, an open gate/closed wall, old shipment
  rerouting and usage of the new cargo art.

[Actual Canvas preview of the updated test settlement](docs/navigation-and-goods-preview.webp).

## Forest workers and bakery smoke
- Woodcutters and hunters independently navigate unoccupied natural ground.
  Their temporary expedition and retreat routes no longer paint any roads;
  settlement logistics still use the shared road network. New construction,
  closed gates and blocked destinations trigger safe route recalculation.
- The hunter's dog follows the safe route instead of an offset through buildings.
- The bakery has a dedicated smoke-free original sprite with a visible chimney
  opening. The compact animated plume originates at that opening during work
  only, and follows the mirrored building transform.
- Regression tests exercise off-road walking, collision clearance, absence of
  generated roads and blocked forest destinations, plus smoke-free bakery art.
