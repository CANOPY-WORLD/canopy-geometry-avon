# CANOPY Geometry · Avon

[Open the Avon catchment](https://canopy-world.github.io/canopy-geometry-avon/#whole) · [Expand the map](https://canopy-world.github.io/canopy-geometry-avon/#map) · [Bristol](https://canopy-world.github.io/canopy-geometry-avon/#b_-18_6) · [Bath](https://canopy-world.github.io/canopy-geometry-avon/#b_-1_-2)

### Soil grids and stream surveys

Turn on **Soils** or [open the catchment soil map](./#soil). Select a square for its class areas and grid downloads. Click the ground to see the class at the nearest 1 m cell centre. [Camerton Hill](./#soil-at-368112-157833) and the [edge near the docks](./#soil-b_-26_12) illustrate the difference between a mapped unit and missing coverage.

The [soil guide](sources.html#soils) explains the survey scale, the [symbol key](docs/soil-key.csv), [area shares](docs/soil-areas.csv) and LandIS attribution. To extract a British National Grid ASCII raster with Node from the viewer root, run `node tools/export-soil.mjs b_-8_-9 10 symbol > cam.asc`. Choose 1, 10 or 50 metres and `musid`, `symbol` or `cover`. Assign EPSG:27700 when importing it. Run `node tools/check-soil.mjs --full` for all grid cells. The soil files are self-contained.

Search for **Reach 13** or use the [18 site links](sources.html#reach-checks) to compare ground surveys and look up soil at the same location. At the [wooden bridge](./#source-osm_w40391248) switch on **3D estimate** to inspect the fitted span. Each of the [three estimates](sources.html#cam-estimates) needs review. Run `node tools/check-reaches.mjs` with the matching atlas.

### Two road profiles on Cam Brook

Open [Bridge Place Road](./#source-osm_w76504747) or the [road at grid square b_-5_-7](./#source-osm_w40367760). Search for **Road profile · Bridge Place Road**. Switch between **Fitted** and **Original** to compare the modelled road surface at the same point. The two profiles share a switch in Layers. The mapped road plans, ground and water do not change.

These are estimates from LiDAR returns and the displayed terrain. Both need review across their full width. The [profile checks](SOURCES.md#two-fitted-cam-brook-road-profiles) include the complete comparison with both dates. Run `node tools/check-road-fits.mjs` with the matching atlas to check the changed faces.

### Water beneath bridges on Cam and Wellow Brooks

Open [Sheepwash Bridge](./#source-osm_w101568535) or [Stoneage Lane](./#source-osm_w189103953). Search for **Banks · Mill Road** to reach another example. In the information panel turn off **All bridges** to look beneath the deck. Pale dots distinguish an inferred water outline. Switch off **Inferred banks** for the original outline, then turn both controls back on. They affect the same layers as the main map. Stoneage Lane requires the close view with Brook cutaways enabled.

The [seven joins](sources.html#brook-banks) span 32.82 m along EA open channels. The underlying geometry, watercourse lines, bridge elevations and source IDs are unchanged. The [crossing register](docs/bridge-water.csv) includes the reasons for leaving 29 of the 36 crossings alone. Run `node tools/check-bridge-water.mjs` with the matching atlas to check the outlines and layer conditions.

### Tidal banks in Bristol

The [southern meander](./#b_-16_5) now follows the OS foreshore and both water marks south of northing 172000. Four small [viewer-side files](docs/tidal-marks.csv) restore 40 fragments across four squares, including a 0.02 m² sliver. The original 21 local overlays and all 241 estuary plans still come from the pinned atlas.

Switch on **High & low water marks** to compare the banks under [Clifton Suspension Bridge](./#place-water_clifton_suspension_bridge) and [Avonmouth Bridge](./#b_-25_10). Dotted ground shows the inferred continuation of the foreshore. Turn off **Inferred banks at bridges** to see the source polygons alone. The open channel and the terrain elevations are unchanged. At Clifton, 392 of 1,024 heights differ by more than 2 m between the two surveys. Treat this as an uncertain surface.

See the [geometry and survey checks](sources.html#tidal-banks). Run `node tools/check-tidal.mjs` with the matching data checkout to verify new sources, support files, picking and layer visibility.

## Matching atlas data

This viewer reads its display tiles from the [Avon catchment geometry atlas](https://github.com/CANOPY-WORLD/canopy-geometry-avon-atlas/tree/e51129ece99bc1df49d00e913afe09b1c4a6b19a) at revision `e51129ece99bc1df49d00e913afe09b1c4a6b19a`. The primary Pages endpoint and the commit-specific backup must pass the same decoded length and SHA-256 checks. The overview, landmarks and lookup indices stay with the viewer. Source credits and limitations appear in [SOURCES.md](SOURCES.md).

For local data checks and command-line export, use a separate working copy. Place the twelve data directories from the pinned revision alongside the viewer files. Keep the viewer’s own root files. The following commands prepare a fresh directory from the viewer repository root.

```sh
mkdir avon-check
git archive HEAD | tar -x -C avon-check
git clone --depth 1 --branch v1.0.0 https://github.com/CANOPY-WORLD/canopy-geometry-avon-atlas.git avon-check-data
if test "$(git -C avon-check-data rev-parse HEAD)" = e51129ece99bc1df49d00e913afe09b1c4a6b19a
then
  git -C avon-check-data archive HEAD terrain realm atlas buildings details districts building-evidence find context checks aprons coast | tar -x -C avon-check
  cd avon-check
fi
```

### Verifying an atlas release

From the viewer root, run `node tools/check-atlas.mjs /path/to/atlas` against a checkout of the pinned data revision. This recomputes the index, checks the decoded files against the viewer catalogues and verifies the lengths and SHA-256 recorded for the index. The map textures, context index and inactive district modules have hashes in the supplemental index. Other data retain their existing hashes.

For a new release, first update the data and matching catalogues. Run `node tools/check-atlas.mjs --emit /path/to/atlas > ../next-index.json.gz`. The tool prints the decoded size and digest on standard error. Use the new index as `avon-sizes.json.gz`, set its length and digest in `avon-source.js`, pin the atlas commit and check the release again. Both hosts are configured together in that module. Deploy the data before switching the viewer. Retain the previous atlas commit for viewers still using the previous index.

## Avon catchment · Bristol to Bath and the wider basin

All project cells include terrain. Open a 1 km square to inspect the terrain. Click the ground to see the estimated elevation and the identifiers of mapped features. Expand the terrain check in the popup for comparisons between survey dates, including disagreements and gaps. Turn on **OS flow centrelines** in **Layers** to compare the river network with the water surfaces and covered reaches. Search by name, tile or source ID. Try `Pulteney Weir`, `b_-1_-2` or `w48174917`.

The catchment uses **2,383 terrain cells** covering 2,221.717500 km² within the project boundary. Edge cells retain their full square for context. Eleven cells from the earlier reference map keep their links and have no project terrain. The tinted EA areas are reference drainage units. The [selection table](docs/selection.csv) separates project coverage, the original preview and cells in this release. The union of seven EA Cycle 3 water-body catchments in the Cam, Wellow and Midford system is fully covered. The first stage also covers the entire [8 km square around The Centre](docs/bristol-coverage.csv) in British National Grid coordinates.

Pan with the left mouse button, orbit with the right button and zoom with the wheel or pinch. The lower-left map and **Expand** share the same selection. The fragment in the address bar links to that location. The overview and district images use generalised cartography. Inspect source shapes and layer controls in a 3D district. Chrome and Safari need WebGL2 and network access to the pinned shared engine.

## Avonmouth and the Severn estuary

[Avonmouth Dock](./#place-avonmouth_dock) · [Royal Portbury Dock](./#place-royal_portbury_dock) · [M4 crossing](./#place-severn_m4) · [M48 crossing](./#place-severn_m48) · [Wye](./#place-wye_bridge) · [Reported Bristol works](./#source-defra_UKENSW_WXW_TP000004)

The 241 additional terrain squares extend the view to both banks of the Severn. The original 2,383 catchment squares and the 2,221.7175 km² study boundary stay fixed. The viewer has 2,624 terrain squares, plus 11 reference links. A separate [estuary ledger](docs/estuary.csv) accounts for every additional square. Do not add the square footprints to a drainage area.

At district scale, switch intertidal ground and high and low water marks separately in **Layers**. The 246 crossing records retain their mapped plans. Search for **M4**, **M48** or **Wye Bridge** to load the detailed spans. Select the bridge to see its survey record. The plans return if the model is off or cannot load.

### Buildings on both banks

Try [a flat roof at Avonmouth](./#building-osm_w812855287), [a Portishead house](./#building-osm_w633047404) or [a house on the Welsh bank](./#building-osm_w1456920833). Click the roof and expand **LiDAR evidence** to see the provider, date range, spacing and sample counts for each survey. Use **Layers → Buildings** to inspect the terrain underneath.

| Area | Terrain squares | Squares with building centres | Groups | Profiles | Courtyards |
| --- | ---: | ---: | ---: | ---: | ---: |
| Catchment | 2,383 | 2,315 | 595,370 | 597,248 | 485 |
| Estuary | 241 | 140 | 30,981 | 30,995 | 10 |
| Combined | 2,624 | 2,455 | 626,351 | 628,243 | 495 |

The [estuary table](docs/port-buildings.csv) includes every square, including the 101 with no retained centre. A footprint crossing a grid edge stays whole. Neighbours can therefore show a building whose centre sits in another square. Of the new profiles, 71 extend into a narrow ground margin beyond its outer edge.

Only 670 estuary roof tops directly use a two-survey interior elevation. Other top levels are estimates. The comparison covers 28,742 profiles with at least five interior grid samples on each date. For each profile we take the larger absolute difference between the model top and the two surveyed 95th percentiles. The median is 0.333 m. A total of 3,621 profiles (12.60%) exceed 2 m on at least one date. Of the 140 occupied squares, 108 pass both limits, 30 need review and two have insufficient samples.

[Compare the flights and fitting method](SOURCES.md#estuary-buildings) or inspect [the steep industrial site](./#building-osm_w1024923849). The floor reference at this site differs from the terrain by up to 6.44 m along the walls. The [25 local differences above 2 m](docs/port-grade-review.csv) are marked in the viewer. The architectural details, including windows, materials and roof fittings, are modelled.

### Two routes across the estuary

| Section and evidence | Road sections with two dates | Median road difference | Paired upper cells | Median upper difference | Upper cells over 2 m |
| --- | ---: | ---: | ---: | ---: | ---: |
| [M4 Prince of Wales Bridge](landmarks/severn_m4/evidence.json) | 1,021 of 1,027 | 0.064 m | 175,425 | 0.149 m | 15.29% |
| [M48 Severn Bridge](landmarks/severn_m48/evidence.json) | 358 of 360 | 0.069 m | 58,919 | 0.217 m | 19.54% |
| [Beachley Viaduct and Wye Bridge](landmarks/wye_bridge/evidence.json) | 240 of 240 | 0.100 m | 36,918 | 0.158 m | 7.40% |

Each paired comparison uses the larger absolute difference. The first comparison may include the flight used in fitting. Eight road sections under overhead structures remain inferred. Two dated point surveys support all ten tower tops within 2 m. Three M4 gantries still need review. One M4 square, **b_-24_19**, exceeds the upper-surface threshold at 26.26%. The [tile checks](docs/severn-checks.csv), [road sections](docs/severn-profiles.csv) and [survey notes](SOURCES.md#crossing-models) show why the two tests differ. Do not infer clearance, tide level or foundation depth from the display.

| Estuary terrain source | 1 m pixel centres |
| --- | ---: |
| EA composite | 231,679,899 |
| Welsh Government DTM where the EA raster has no value | 2,940,979 |
| Welsh Government DTM selected in the Denny Island overlap | 8,956 |
| Interpolated over mapped foreshore | 820,174 |
| Interpolated over open tidal water | 5,549,992 |

All 125,192,974 land and 2,111,978 inland-water centres have a DTM value. The 6,370,166 display-only pixels in 17 squares are flagged at pixel resolution. Try [a gap](./#b_-32_12) or [a Welsh source](./#b_-25_25) and click in the centre. A DTM return on water is neither a measured bed level nor a tide stage.

- Across all 5,089 common edges, 5,094,089 elevation pairs agree at metre spacing. Of the 471 additional edges, 36 meet original tiles. All 1,157,184 overview grid entries, including shared edges, match district elevations.
- A [dry-land comparison](docs/estuary-dates.csv) on a 25 m grid found 191,920 paired stations with at least 180 days between surveys. The median absolute difference was 0.08 m and 700 differences exceeded 2 m. Of 157 squares with land stations, 154 met the screen. [Denny Island](./#place-denny_island) has conflicting heights, [one square](./#b_-22_21) has sparse pairs and [another](./#b_-9_24) has no pair. In 84 squares the grid misses dry land.
- At the closest view, the median difference from the 234,629,834 available, 2 cm quantised input heights is 0.015 m, the 95th percentile is 0.065 m and the maximum is 0.250 m. These figures assess display precision.
- [Water checks](docs/estuary-water.csv) cover 109,832,257 distinct source-backed pixel centres across four display resolutions. The worst absolute difference at a centre has a 95th percentile of 0.160 m and a maximum below 0.451 m. The comparison excludes interpolated tidal pixels.
- Across the 471 shared edges involving the new area, 751 water-line joins share both an ID and a coordinate. A further 33 OS tidal marks match by mark type and coordinate across different IDs. On the 190 km northing one high-water segment follows the edge for 8 cm. Differences in foreshore interval length (220.81 m across two edges) and water extent (0.08 m) match the uncut OS sheets. Drove Rhyne uses a common vertex within 3 cm of its original line. At Olveston Mill Rhine the source line runs to the mapped bank across the tile edge.
- Together the two regions index 35,703 water and infrastructure objects, including 1,403 OS network links. The two Defra reporting dates cover the same 38 works positions and 38 discharge points across the combined view. These are dated reporting locations, with no measured emissions or flow.

On [Denny Island](./#place-denny_island), the 25 m check covers just four island points. A [full land comparison](docs/denny.csv) found that the 2005–06 and 2022 ground models differ by over 2 m at 1,650 of 2,128 pixels. The map now uses the 2022 terrain on the island and adjoining shore. The [source notes](SOURCES.md#denny-island) explain the selection. Both the original warning and the 25 m results remain visible.

The street search now covers 47,210 named way IDs. Try [Avonmouth Way West](./#street-w106059950) and switch on **Street names** to see the additional [neighbourhood anchors](SOURCES.md#named-streets-in-the-estuary).

## Following a stream across the map

Try [a section of The Cam](./#source-osm_w518403004). Search by a source ID from the [stream junction table](docs/stream-joins.csv) to find the original feature. Each row gives the exact grid position of a meeting with an OS line. The search marker can be elsewhere on the same feature. We restored 19 short sections of mapped OSM ways at 18 positions, totalling 71.77 m. The meetings are inferred from maps. No flow direction or hydraulic connection has been verified in the field.

The [water and terrain table](docs/water-terrain.csv) compares the four display resolutions in every catchment square. At each of 24,753,613 original 1 m pixel centres we took the largest difference from the EA ground model across the four views. The 95th percentile dropped from 0.503 m to 0.240 m. The maximum dropped from 1.698 m to 0.475 m. Along features named The Cam, Cam Brook, Wellow Brook or Midford Brook, the maximum is 0.285 m across 338,887 centres. The closest view uses the same terrain as before.

These are checks of the displayed ground. The raster does not establish river level, channel depth or bridge clearance. The [methods](SOURCES.md#terrain-along-watercourses) explain the selection, the separate survey comparisons and [four illustrative crossing edges](docs/water-edges.csv).

## At road level and below

[A37 over Cam Brook](./#source-osm_w518403477) · [Mill Lane](./#source-osm_w189103937) · [Goosard Lane](./#source-osm_w222348665) · [Camerton Hill](./#source-osm_w236061946) · [Wellow Brook road crossing](./#source-osm_w79552544)

Open one of these crossings and turn off **Bridges & inferred decks** to inspect the passage. Keep **Streams & drains** on. Turn off **Brook cutaways** to restore the original terrain and mapped approach. The option applies at the closest terrain resolution. Search for **Camerton Hill · Cam Brook** or the original way ID. Of the other six [crossing plans](docs/brook-choices.csv), three have an optional raised strip described below and three retain their original display.

The original terrain sometimes follows the road across the stream. This optional view follows the mapped EA channel using an earlier ground profile and fits a separate road above it. The cut, bank width, deck edges and approach transitions are estimates. The [comparison](sources.html#brook-openings) identifies three crossings where the two surface surveys warrant review. The profiles do not give water level, channel depth or usable clearance.

## Three crossings with the original terrain

[Frome Road footway](./#source-osm_w1453656521) · [Stoneage Lane](./#source-osm_w189103953) · [Withyditch Lane](./#source-osm_w39442774)

At these three sites **Brook cutaways** raises a footway or a road above the existing ground. It leaves the ground heights alone. At Frome Road, follow the Wellow Brook footway beside the [separate road bridge](./#source-osm_w29882361). The road and its two approaches share the same end sections. The eastern connection extends 11.6 m beyond the mapped sidewalk and is an estimate. None of these strips is a verified route.

All three need review. Of the 243 surface comparisons across the strips and approaches, 139 differ by over 2 m in 2016 or 2019. [Check the three sites](sources.html#brook-strips) and [compare surface and return measurements](SOURCES.md#three-upper-strips).

## Ground at the former railway

[Camerton railway](./#source-osm_w1082556578) · [Camerton steps](./#source-osm_w111761202) · [Wooden footway](./#source-osm_w40391248)

Select EA or OS and move along the river with the distance slider. The three profiles compare March 2005, January 2016 and the original near mesh. At the former railway, 60 of 97 EA positions differ from the 2016 terrain by over 2 m. The original surface closely follows the January 2019 terrain. No paired position on this line differs by over 2 m between 2005 and 2016.

At close range use the year buttons on the railway card or **Layers → Camerton railway**. The two fitted views change a short strip of ground inside the mapped river. A gold outline marks the fit. A thin cream line follows the mapped railway axis. Its width is for legibility. Choose **Original** to restore the default terrain. The other two crossings keep their original terrain. All three bridge heights remain unconfirmed. Steep transitions at the outline are a consequence of blending two surfaces. See the [profile comparisons](sources.html#cam-ground) and [checks for each view](docs/cam-views.csv).

## Midford Brook Viaduct

[Open the A36 viaduct](./#place-midford_viaduct) southeast of Bath. Look through the sixth of the eleven arches to find Midford Brook. The viaduct crosses a grid line. Its north and south approaches stay on the map when the stonework appears. Turn off **Landmark models** to see the original road plan, or click the viaduct for its survey comparison.

The [road profile](docs/midford-profile.csv) has observations from both flights in all 124 sections. The larger absolute difference has a median of 0.014 m and a maximum of 0.173 m. The model uses some of the same data for fitting. Six east parapet controls still need review. On the span, 124 of the 227 outer cells exceed 2 m. [Methods and sources](SOURCES.md#midford-brook-viaduct) describe the interpolated water and the disagreement at the pier edges.

## Checking the landmark models

The catalogue contains the original 15 places, three Severn crossings, [the Bristol works](#bristol-at-avonmouth) and [Midford Brook Viaduct](#midford-brook-viaduct). The original 15 places cover 96,006 paired metre cells. Twelve meet both height limits over their whole surface. Ten also pass the control tests and the check that includes earlier outlines. Compare the [surface and control table](docs/landmark-surfaces.csv) with the [dated point returns](docs/landmark-returns.csv).

- At [Wills Memorial Building](./#place-wills_memorial_building), follow the stepped roofs from the Great Hall to Queen’s Road. Including 18 missing original positions, 1,195 of 4,811 positions exceed 2 m. This falls just inside the 25% limit.
- At [Bristol Cathedral](./#place-bristol_cathedral), look along College Green for the clock, four-light windows and pierced stone rail. Compare the south transept roof with the taller crossing using **Ground and roof edges**. Nine of 19 paired peak checks still exceed 2 m.
- At [Bath Abbey](./#place-bath_abbey), look along the two projecting choir aisles from the east. Open the ground and roof checks for the remaining gaps. The extensions cover 13 of 39 missing high cells in the original plan. The number of errors above 2 m fell from 609 to 608 at the original 2,059 locations. Nine of the 25 additional locations exceed 2 m. The full surface and 12 of the 18 height controls still need review.
- At [Cabot Tower](./#place-cabot_tower), look for the four iron arches above the upper railing. The 3D distance check for the fittings is separate from the two-date surface. All 26 of the 39 cells that exceeded 2 m still require review.
- At [SS Great Britain](./#place-ss_great_britain), look for the glazed stern and the round skylight ahead of the wheel. Open **Layers** and toggle **Ship platform · April 2024** to compare the high surface beside the ship with the earlier quay. The [four flights](SOURCES.md#ss-great-britain) disagree here. **Rivers, canals & tidal water** controls the thin film on the dry dock.
- Compare the weir at [Netham](./#place-netham_lock) with the basins at [Saltford](./#place-saltford_works). Both keep local ground detail when the surrounding mesh becomes coarser. All original elevation files are unchanged.

The [eight detailed landmark edits](docs/landmark-edits.csv) and their [survey comparisons](docs/landmark-dates.csv) use the earlier scenes identified by their hashes in the table. See the [methods and limitations](SOURCES.md#landmark-rechecks) for how to read the results. The model cannot establish discharges, flow direction under different tide conditions or the present state of a treatment process.

### Where the landmark heights disagree

[Cabot Tower](./#height-cabot_tower) · [Bath Abbey](./#height-bath_abbey) · [Bristol Cathedral](./#height-bristol_cathedral) · [SS Great Britain](./#height-ss_great_britain) · [Clifton Suspension Bridge](./#height-clifton_suspension_bridge)

Choose a square in the plan to see the model top and the two survey differences. The pin follows the selected square in 3D. Choose **Now within** or **Now outside** where available, then step through the changes with the arrows. The plan faces north even when you turn the model.

The [five-site comparison](docs/height-review.csv) holds the same 11,410 centres as revision `2b63ecaa`. Both surveys cover 11,323 of them. At the ship, five centres moved within 2 m on both dates and one moved outside. At Clifton the opposite happened. The footways agree more closely with the adjacent road in four flights, but the bridge has four more exceptions overall. No site changed its pass or review status. See the [survey notes](SOURCES.md#five-places-on-the-same-grid) before using these heights.

## Inspecting water and ground surveys

Select a river, stream or pond in a detailed view. Open **Water pixel** to see the two survey dates and the difference in mapped ground elevation for that 1 m position. A missing comparison is labelled. Open the square’s terrain check for wider coverage and **This mapped section needs review** for a local exception. A painted line can extend beyond the sampled positions.

- Inside the catchment, 16,753,501 of 23,144,515 sampled water locations have two terrain dates. The median absolute difference is 0.22 m. [41 squares](docs/water-surveys.csv) and [969 individual sections](docs/water-review.csv) need review. A short section can disagree even when its square passes.
- Across Cam Brook, Wellow Brook, Midford Brook and The Cam, 338,887 positions have two dates. The median is 0.18 m. The [layer table](docs/water-classes.csv) keeps this group separate. Eighteen short sections need review.
- Ground elevations can reflect a bank, a bridge, the ground over a culvert or a different tide. Water level, bed elevation, flow and clearance cannot be read from this comparison.
- [Ground checks](docs/ground-checks.csv) compare four mesh resolutions at 12,299 field observations in 80 squares. The 211 near-view differences above 2 m all belong to one 2006 survey at [Beachley](./sources.html#beachley). The model keeps the airborne elevations and identifies the conflict.

The [methods and coverage](SOURCES.md#water-locations-on-two-dates) explain what a comparison can establish, how the files are selected, and why point returns are listed separately.

### Reading intermittent water and terrain differences

Short blue dashes mark [57 intermittent water areas](docs/intermittent.csv) in detailed views. The mapped edge stays in place when the symbol changes. Select an area to see the source. A match to an OS outline is an inference. The marks give no date for a flood or dry period. Try [an inferred match near Chippenham](./#source-osm_w1184477842) and open the water layer to inspect its outline. Both the OS ID and its linked OSM ID lead to the mapped area.

In **b_15_8** near Chippenham, for example, the two survey grids agree within 2 m at all 4,785 paired water positions. Compare each with the composite terrain used by the model and 1,432 differ from at least one grid by over 2 m. Select a pond and compare **Water pixel** with **Check the terrain used for this section**. The first compares the two surveys. The second compares the composite with both surveys.

The original 969 sections for review remain. The [composite check](docs/terrain-input.csv) adds 11 sections in eight squares. At 3,005 individual positions the composite differs from both surveys by over 2 m. The inspector flags these positions separately. [Methods, map sources and limits](sources.html#terrain-input). Check the published records offline with `node tools/check-water-inputs.mjs`.

## Water infrastructure

### Wastewater reports in 2022 and 2024

Try [Almondsbury works](./#source-defra_UKENSW_WXW_TP000001) and follow its link to [the discharge point](./#source-defra_UKENSW_DP000085). They lie on opposite sides of the original tile selection. Both are outside the drainage boundary. The works point is in a square that intersects the catchment. It was missing when the discharge point was added in the adjacent estuary square.

Use a plant or discharge code in search, then follow the link between the two records. The [38 pairs](docs/report-pairs.csv) contain 32 pairs inside the catchment and six shown for context. The [two sets of coordinates](docs/report-coordinates.csv) agree at 0.01 m output precision. A matching published position says nothing about current operation, survey accuracy, flow or a pollution event.

Open the outline comparison at a works point to inspect the nearest OpenStreetMap wastewater area. Fifteen points fall within an area, 14 are outside by up to 25 m and nine are farther away. The largest separation is 616.49 m. [Potterne](./#source-defra_UKENSW_WXW_TP000066) has two overlapping outlines at equal distance. The comparison keeps both identifiers and leaves the reporting location fixed.

Open [Saltford Water Recycling Centre](./#place-saltford_works) or [Netham Lock and Weir](./#place-netham_lock), then select a structure for its source and height checks. Use **Layers** to compare the river, wastewater, lock, bridge and waterworks groups. Clear **Landmarks** to see the original terrain with the ordinary buildings. Loading errors leave those originals in place.

### Bristol at Avonmouth

Open the [Bristol treatment works](./#place-bristol_works) and select a basin, tank or industrial building. **Wastewater treatment** switches the basins, tanks and remaining slabs. **Landmarks** restores the 31 original groups when cleared. Follow the links to the [Defra works point](./#source-defra_UKENSW_WXW_TP000004), [discharge point](./#source-defra_UKENSW_DP000088) and [mapped area](./#source-osm_w333141828). All three are outside the drainage boundary.

The model covers 8 buildings, 19 tanks and 28 basins. Five broad tops use measured interior medians, 22 heights use fits to survey returns and the basin rims are inferred. The 2015 and 2018 flights predate later construction. Neither an interpreted basin surface nor the separation of two reported points establishes a water level, flow path or pollution event.

| [Two-date comparison](landmarks/bristol_works/evidence.json) | Pairs | Median absolute error | Above 2 m |
|---|---:|---:|---:|
| Complete visible surface | 36,051 | 0.600 m | 11.05% |
| Interiors | 29,207 | 0.540 m | 6.19% |
| Edges and mixed cells | 6,844 | 1.195 m | 31.82% |
| Building, tank and rim heights against local P95 | 55 | 0.794 m | 1.82% |

[Individual surface checks](docs/bristol-works.csv) flag 13 basins and five tanks. All eight buildings meet both surface thresholds. Five residual slabs outside the basin footprints are listed separately. See [sources and limitations](SOURCES.md#bristol-wastewater-treatment-works).

### Saltford

The model includes 38 circular structures, 24 building groups and the mapped bridge with its footway. The site contains the Defra facility point recorded as **BATH STW**. The bridge and a western building postdate the two main survey surfaces. Their heights and architectural details are inferred. One inferred tree intersected the new bridge and five inferred crowns occupied two basin interiors. These six symbols have been omitted.

While viewing Saltford, clear **Saltford 2014** to reveal the January 2019 terrain in two basins. The December 2014 and January 2019 median returns are 20.55 m and 12.97 m ODN in the west, 20.50 m and 12.39 m in the east. The difference alone cannot establish water levels, a process state or present conditions. The earlier patches remain in the full-scene result.

| [Saltford evidence](landmarks/saltford_works/evidence.json) | Paired 1 m cells | Median difference | Above 2 m |
| --- | ---: | ---: | ---: |
| Full scene | 26,245 | 0.281 m | 23.91% |
| Fixed basin structures | 16,985 | 0.252 m | 1.61% |
| Building exteriors | 4,860 | 0.608 m | 41.44% |
| Western addition alone | 1,284 | 7.199 m | 100% |
| Other buildings | 3,576 | 0.148 m | 20.41% |
| Later bridge and approaches | 1,397 | 2.978 m | 76.02% |

Select a building, basin rim, bridge or earlier surface to inspect [65 separate checks](docs/saltford-parts.csv). With all layers enabled, the highest visible part owns each metre centre exactly once. Of the 38 basin structures, 33 meet both height thresholds on their paired samples. Five of these 33 have pairs for less than half of their visible metre centres. Two more basins with this coverage gap exceed the error thresholds. The panel shows the paired fraction before any expanded notes. Ten of 24 building groups meet both. The bridge and the two earlier surfaces need review. The site-wide result includes them all. A mismatch in the geometry or instance order disables the individual check.

Select **Building 5** near the north side or **Building 16** near the southeast corner. Expand **Roof section and two survey dates** to compare the main slopes. The ridges use fits to the December 2014 and January 2019 surveys. Building 5 also has a cross gable and a high feature. Building 16 has a lower wing. Exact eaves positions, openings and finishes are inferred.

At the same 242 positions across both roofs, differences above 2 m fell from 63 to 42. The eaves add 15 positions, six above 2 m. With those included, Building 5 has 22 differences above 2 m in 139 pairs and Building 16 has 26 in 118 pairs. These results do not resolve discrepancies at the western addition, bridge or earlier surfaces.

Find the [west basin](./#source-osm_w860506530) or the [east basin](./#source-osm_w860506531) by its mapped ID. These two anchors supplement the water search. Neither adds a water measurement. Of 3,003 exposed squares on the inferred planes, 1,514 have a December 2014 first-return median within 0.50 m of the fitted plane, 101 have a larger difference and 1,388 lack a retained return that year. The separate surface comparison pairs January 2019 with 2014 in 2,610 squares and with 2005 in the other 393.

Select either of those basins and expand **Cross-arm direction on two dates**. The 3D arms retain the January 2019 alignments when switching surfaces. The west arm has different fitted axes on the two dates, about 44.5° apart. The east difference is about 1.3°. These static observations do not establish operating state or current position. Of 38 perimeter reference heights, four are fitted and 34 are inferred.

### Netham

The two road crossings retain separate plans and profiles. The lower and upper levels at the lock keeper’s cottage follow the canal and the road. The cottage roof fit used 62 first returns. Both the brick stack and the western gates have limited evidence. The two gate positions are a static interpretation. The two weir arms follow the mapped line over the terrain. The adjacent pump building follows **Waterworks**.

Where the road surface masked the channel, the detailed view clips only a 54 m by 5.554 m strip between the walls. It interpolates the visible water from nearby terrain medians of 6.28 m and 6.16 m ODN, with a small display offset. The national DSM has no valid values in the two outer reference strips. A second cut over the small cottage apron keeps interpolated road heights below the lower windows. The original terrain arrays return when the landmark is disabled. The heights give no navigable clearance, bed depth, discharge or tidal predictions.

| [Netham evidence](landmarks/netham_lock/evidence.json) | Paired 1 m cells | Median difference | Above 2 m |
| --- | ---: | ---: | ---: |
| Full scene | 1,250 | 0.174 m | 10.32% |
| Cottage and yard | 89 | 0.129 m | 13.48% |
| Road bridges | 327 | 0.153 m | 1.83% |
| Weir and side sluices | 296 | 0.192 m | 6.42% |
| Water below and between roads | 165 | 4.297 m | 74.55% |

The full scene compares the top visible triangle at each paired location. The section rows also test surfaces under other objects and can overlap. Each comparison uses the larger absolute difference across the two dates. At a crossing the first return can be the road, so the lower water surface remains inferred.

## Bridges in detail

Select [Clifton Suspension Bridge](https://canopy-world.github.io/canopy-geometry-avon/#place-clifton_suspension_bridge) or [Pulteney Bridge](https://canopy-world.github.io/canopy-geometry-avon/#place-pulteney_bridge) from search or the expanded map. Click a model for EA survey dates, results at individual locations and a link to the earlier crossing profile. Switch **Landmark models & evidence** off to inspect the original buildings and spans. **Weirs & locks** independently controls the three mapped bands at Pulteney.

At Clifton, click the deck or a tower and open **Across the gorge · four flights**. Pick a survey date. Move the slider, use the arrow keys or tap the plot to inspect a five-metre interval from Leigh Woods towards Clifton. The curves show the fitted road and chain above the terrain. The coloured lines below them mark the horizontal extent of mapped water and inferred banks. Each column divides the first returns into those below 76 m, those between 79 and 82 m and the remainder. Changing the date updates the counts while the model stays fixed. The verified bridge hides three inferred tree symbols inside the Clifton abutment. Switch off landmark models to restore them. Heights refer to Ordnance Datum Newlyn. No measured tide or navigational clearance is available here.

The tower tests, road strip and whole bridge answer different questions. Compare the two control areas with the broader test, which retains ground and river returns. In January 2019, 412 of the 929 central cells have first returns both below 76 m and in the road band. In September 2021 the count is 106. Choosing points by height can make the deck look much more accurate than the full comparison.

The [landmark catalogue](landmarks.json) locates each editable assembly in the same grid as the ordinary buildings. Its pose is embedded in the scene. A tile version mismatch cancels the claims for the entire landmark. The viewer keeps the ordinary buildings and crossing geometry visible until the replacement loads, and restores them on exit or failure.

| Bridge | Evidence and limitations |
| --- | --- |
| [Clifton](landmarks/clifton_suspension_bridge/evidence.json) | Both masonry tower heights agree with the two survey peaks to within 0.31 m. The bridge as a whole fails. Of 3,830 paired positions, 1,871 exceed 2 m. The median error is 1.795 m. The two surveys disagree by over 4 m at 1,374 of those positions. Another 20 lack a 2019 observation. |
| [Pulteney](landmarks/pulteney_bridge/evidence.json) | Of 1,160 paired surface locations, 11.12% differ by more than 2 m. The eastern terrace and narrow adjoining roof require review. |

See [methods and attribution](SOURCES.md#landmark-geometry). The models illustrate shape and position. They cannot determine navigational clearance, structural condition or flood levels.

## Bristol architecture and harbour

Search for each name below. The landmark switch also shows the original building layer. The ship has a separate water film under **Rivers**. With the ship visible, its local ground uses a grid spacing of at most 4 m to keep the edge of the dry dock clear.

| Place | Paired 1 m cells | Median absolute difference | Above 2 m | Control median |
| --- | ---: | ---: | ---: | ---: |
| [Bristol Cathedral](./#place-bristol_cathedral) | 3,380 | 0.086 m | 20.21% | 1.858 m |
| [Wills Memorial Building](./#place-wills_memorial_building) | 4,793 | 0.231 m | 24.56% | 0.448 m |
| [Cabot Tower](./#place-cabot_tower) | 39 | 4.800 m | 66.67% | 4.313 m |
| [Bristol Temple Meads](./#place-bristol_temple_meads) | 26,951 | 0.195 m | 9.45% | 0.293 m |
| [SS Great Britain](./#place-ss_great_britain) | 1,990 | 0.393 m | 18.79% | 0.778 m |
| [Brunel’s Old Station](./#place-brunels_old_station) | 3,867 | 0.105 m | 12.49% | 0.246 m |
| [Bristol City Hall](./#place-bristol_city_hall) | 5,096 | 0.160 m | 17.15% | 0.251 m |

The larger error of two dates counts at every paired position. The last column compares a declared reference height with the measured 95th percentile in each area. Select a landmark and expand **height checks** to see the reference height, the grid sampled from the actual model, and the observations from each survey. A narrow spire can rise above the sampled grid maximum. **Cabot Tower needs review on both tests.** Wills passes by a small margin when all missing positions count as failures. The cathedral and ship need review on their controls. See [the source notes](SOURCES.md) for the survey dates, open structures and fitted or inferred details. Station clearances and water levels in this model are illustrative.

### Temple Meads roofs

Open [Bristol Temple Meads](./#place-bristol_temple_meads) and look along the tracks. Six pitched strips follow the platforms. The flat roof east of the main shed begins beyond the lower ridge. Look across the north end for the step between the two roof levels. [Station evidence](landmarks/bristol_temple_meads/evidence.json) distinguishes fitted surfaces from interpreted details.

At the same 26,939 metre cells, 486 moved within 2 m of both surveys and 28 moved outside that limit. The west eaves add 12 cells, six of them outside tolerance. The 2005 and 2019 measurements disagree by more than 4 m at 470 positions. All remain in the comparison.

### Temple Gate

Choose **Brunel’s Old Station** to see the original terminus on the west end of Temple Meads. Five mapped building groups give way to a separate assembly only after it loads. The roof height changes where the railway sheds meet. The shared plan boundary has 839 paired samples and no gaps in the upper surface.

The comparison uses 2005 and 2019 data. Of 29 control areas, 21 have at least five cells on both dates. One of these, the small side gate, differs by more than 2 m. Three open archways are modelled. The vaults, timber framing and doors are inferred. The [station record](landmarks/brunels_old_station/evidence.json) includes the small controls as well.

### College Green

In **Bristol City Hall**, the entrance dome sits between two taller end arches. The curved ramp and two low fountain bases face the pond. Turn off **Lakes, ponds & baths** to see the same terrain without mapped water. The fountains do not simulate flow.

The 2016 and 2019 surveys gave separate ridge radii of 118.30 m and 118.42 m. Of 5,096 positions paired with 2019, 5,090 use the January 2016 survey and six use a March 2003 survey sampled at 2 m. The 2016 subset alone has a median difference of 0.160 m with 17.17% above 2 m. Of 34 control areas, 30 have sufficient data and four differ by more than 2 m. The [City Hall record](landmarks/bristol_city_hall/evidence.json) retains these differences. Narrow balconies, the entrance screens and part of the ramp include mixed returns.

A mixed 1 m cell has a missing surface or more than 2 m of relief among 25 samples. At Temple Gate and City Hall respectively, 59.35% and 59.50% of mixed cells differ by more than 2 m on at least one survey. For the remaining cells the figures are 6.66% and 6.33%. The table includes both groups. These checks use the surveys that informed the models.

## Bath architecture

Search for **The Circus** to open the landmark. Choose the street entry in the suggestions or enter `w49549786` or `w49549785` to inspect each part of the ring road. Connected streets retain a single name suggestion. You can also search by a constituent OSM way ID.

Choose a location in search or on the expanded map. The **Landmark models & evidence** switch restores the ordinary footprints. Select a detailed building for the survey dates and local height comparisons. In the Roman Baths, **Lakes, ponds & baths** and **Waterworks, wells & springs** control the two water surfaces separately.

| Location | Paired 1 m samples | Median absolute difference | Above 2 m | Interpretation |
| --- | ---: | ---: | ---: | --- |
| [Bath Abbey](./#place-bath_abbey) | 2,084 | 0.247 m | 29.61% | The complete surface and 12 of 18 paired controls need review. |
| [Roman Baths and Grand Pump Room](./#place-roman_baths) | 2,598 | 0.537 m | 21.32% | Pool levels and the York Street arch underside are estimates. |
| [Royal Crescent](./#place-royal_crescent) | 6,326 | 0.449 m | 19.25% | Includes the hotel and No. 1A. Adjacent masonry affects the high returns at No. 1A. |
| [The Circus](./#place-the_circus) | 6,397 | 0.346 m | 15.40% | Includes the corner houses, entrance crossings and perimeter of the central lawn. |

The figures use the larger absolute error across two EA surface models at each paired location. They include architectural edges. The [reference notes](SOURCES.md#bath-architecture) explain the limits of each comparison. Heights use metres ODN. Windows, railings, carving and finishes include interpretation.

## Buildings, roads and planting

The figures in this section cover the original catchment. For both banks, see [the estuary building table](#buildings-on-both-banks).

[Explore Clifton](https://canopy-world.github.io/canopy-geometry-avon/#place-clifton_village) · [The Circus](https://canopy-world.github.io/canopy-geometry-avon/#street-w49549786) · [Pulteney street](https://canopy-world.github.io/canopy-geometry-avon/#street-w4279571) · [One Bristol building by its earlier ID](https://canopy-world.github.io/canopy-geometry-avon/#building-osm_w336738641)

Search by street, place, 1 km square, water feature or building ID. If different streets have the same name, choose the tile and OSM way number from the results. Zoom to a roof, click it and expand **EA LiDAR evidence**. This shows the retained observations, the method used to set the top and the tile check. Turn off **Buildings** to read terrain beneath the model. In Layers, the two tree controls separate recorded positions from modelled rows and canopy peaks.

- 595,370 building groups, 597,248 profiles and 485 interior rings in 2,315 occupied squares. All 2,383 project squares have terrain and public-realm data. [Check coverage and heights by square](docs/building-checks.csv). Of the 68 squares without a building centroid, eight receive plans from a neighbour and 60 have no retained footprint.
- Compare a [stepped roof](./#building-ov_07ee2bd8798b433391a17444648a950d) with the [inferred lodge heights at Little Wood Park](./#building-ov_d2fcaa7409834889a0ea656706c53a0a) or a [central Bristol example](./#building-ov_5a8f6c74c43046b9bf8cab6a48b39355). These are among 111 additional mapped outlines. The two dated surfaces disagree with many of the new shapes. [Read the individual checks](docs/mapped-plans.csv) and [how to interpret them](SOURCES.md#additional-mapped-plans).
- At [this building in Bristol](./#building-osm_w352412147), the lower and upper roofs now follow surfaces at 28.24 m and 40.21 m above Ordnance Datum. See [the same 80 outlines before and after fitting](docs/stepped-plans.csv) and [all 168 roof sections](docs/stepped-heights.csv). The internal dividing lines, roof shapes and facade details are estimates. Click a section for the two dates.
- At [Avonmouth](./#building-osm_w195391510), the two long outer ridges rise above a lower middle roof. See the [14 original outlines](docs/pitched-plans.csv) and [102 fitted roof sections](docs/pitched-heights.csv). The slopes are inferred. Four sections have high returns that the model cannot explain and one small corner has too few readings.
- A centroid assigns each group to one file. A plan keeps all its parts even where it crosses a square boundary. The viewer follows incoming references and chooses among 633 district modules, massing, full roof geometry and close facade detail. Full scenes are used where a supported floor or edge needs extra data. The 177 district images and two overview scales also show the building stock.
- Of the 597,248 profiles, 121,843 have an interior elevation supported by two LiDAR surveys. The top uses that value directly on 12,257 flat roofs. Other tops are estimates, including fitted ridges. The [method notes](SOURCES.md#building-elevations) describe the selection, the adjustments for terrain and cases where a bridge hides a roof.
- Comparing each top with the in-plan 95th percentile on each date gives a median of **0.317 m** for the larger error across 518,655 qualifying profiles. **65,998 (12.72%)** exceed 2 m. Values exactly 2 m apart are within tolerance. See [the original outlines and the separate roof sections](SOURCES.md#parallel-roof-slopes). Of 1,985 qualifying squares, 1,389 meet both targets and **596 need review**. Another 330 occupied squares lack a comparable pair. The same surfaces informed the model. These figures describe agreement with the input observations.
- The [roof survey table](docs/roof-surveys.csv) compares 287 updated estimates across 208 squares. Search for [w933299424](./#building-osm_w933299424) to see an example. Alongside the new elevations, 121 profiles change roof form and another 52 change direction. [How to read the checks](SOURCES.md#checking-roof-estimates).
- On hillsides the bottom of a wall extends below ground. A separate level controls where the facade bays begin. The [floor table](docs/floor-by-cell.csv) covers all 2,315 occupied tiles. The [steep-site checks](docs/steep-sites.csv) include 1,008 profiles where the ground still departs by over 2 m from a single fitted plane. See [grades and raised floors](SOURCES.md#facade-grades-and-raised-floors) for the limitations.
- The [street tables](SOURCES.md#street-and-planting-layers) distinguish mapped points from inferred features. The additional [grade-separated ways](docs/road-profiles.csv) contain 955 deck profiles and 1,900 approaches. Existing water crossings have their own comparison below. Treat the scene as a visual model, with limited evidence for small structures, frontage details, plant, ground contact and bridge clearances.

### Bristol in the Avon grid

The [Bristol coverage table](docs/bristol-coverage.csv) counts the part of each cell inside a 64 km² test square. All 81 intersecting cells have terrain in the first stage. Building counts refer to the whole owner cell. Here the incoming column counts neighbouring modules loaded for display. In the building checks table it counts individual profiles coming from adjacent cells. The same source, search and rendering rules apply throughout the catchment.

- [Clifton Cathedral](./#building-osm_w4315318) has three slender uprights above the lantern. [Roof checks](docs/bristol-roofs.csv) distinguish 48 sections with coverage on two surface grids from 14 sections too narrow for that check. All 62 tops are estimates. Three of the 48 differ from at least one surface by more than 2 m.
- Find a crossing by its OSM way ID, including unnamed paths. Open [the cycle bridge](./#pass_w4862645) or [a riverside approach](./#ramp0_w1307705916) to check a specific section. The same IDs work in both search boxes.
- At [12 path landings](docs/bristol-approaches.csv), the viewer retains the same one-metre triangles when the surrounding terrain changes resolution. Road levels remain estimates. [Survey and contact checks](SOURCES.md#bristol-sections-and-landings) include the cycle bridge where the archive comparison exceeds the review threshold.

### Editable source and packed site

The [source commit](https://github.com/SRST-by722/canopy-geometry-avon/tree/8afd9536e99ab36d9e06c5879b7f891c8640e317/buildings) keeps each uncompressed `scene.js` on an independent branch. The atlas keeps `scene.js.gz` and uses the original length and SHA-256 in `buildings.json`. The browser verifies that catalogue through `buildings.js`. The public [London packer](https://github.com/CANOPY-WORLD/canopy-geometry-demo/blob/b0aabd4ae41ad6e38a31070108995a227b3dc651/tools/pack_buildings.py) is adapted to this repository's root layout.

Run the local checks below in the [combined check directory](#matching-atlas-data). To compare against the actual source objects, fetch the data branch and run the optional comparison. The final command repacks the local files from the pinned revision. Changing an editable module also requires regenerating its evidence and dependent catalogues.

```sh
git fetch https://github.com/SRST-by722/canopy-geometry-avon.git refs/heads/buildings/avon-estuary-01
python3 tools/pack_buildings.py --compare-source
python3 tools/pack_buildings.py
```

## Grid and boundary

The project footprint covers 2,221.7175 km². The largest part covers 2,221.7125 km². Two 50 × 50 m squares touch at corners and remain included. Each of the 2,383 project cells has positive intersection area. Of the original 2,328 preview cells, 2,317 intersect the project. The selection adds 66 cells that account for 45.226875 km² inside the boundary. Retaining eleven reference-only addresses brought the original catalogue to 2,394 entries. The 241 estuary squares bring the current catalogue to 2,635.

The [first stage list](docs/phase1.csv) gives all 520 squares and their grid bounds. Of these, 501 were in the preview and 19 are additions. The [boundary comparison](docs/boundary-diff.csv) lists the 66 added squares and 11 retained addresses. In [status.json](status.json), `inside` tests positive area against the project boundary and `terrainDelivered` records actual terrain and realm availability. The index also retains `preview` and `inPhaseOne` independently of delivery.

All 520 original terrain files remain byte-identical. In these cells the original water and woodland records are retained alongside the additional street and land-use layers. The viewer now refines steep slopes locally, including changes between the 2 m samples. Finer relief lets the viewer show 15 further schematic spans there. An additional check across whole triangles moves 34 former spans to plan symbols. All raised decks remain estimates.

- British National Grid (EPSG:27700) uses metres. Subtract 380000 from easting and 170000 from northing to obtain local east `e` and north `n`. Add those offsets for the inverse. Vertical values `u` are metres above Ordnance Datum Newlyn (ODN).
- Grid address `b_i_j` uses `i = floor(e / 1000) + 4` and `j = floor(n / 1000) + 4`. West and south bounds are inclusive. The local centre is `(1000i − 3500, 1000j − 3500)`. A point in scene coordinates `(e, n, u)` appears in Three.js at `(e, u, −n)`.
- The Bristol coverage test uses E 358600.6861, N 172949.3265 with a 4,000 m offset in each direction. Clip the test window against each BNG square and sum positive intersection areas. The entire 64,000,000 m² is covered.
- The points below check the transformation and tile addresses. Their geographic coordinates are approximate navigation points. They do not establish the survey accuracy of the named structures.

| Point | Longitude | Latitude | BNG E | BNG N | Avon BNG |
|---|---:|---:|---:|---:|---|
| The Centre | -2.5972 | 51.454 | 358600.69 | 172949.33 | b_-18_6 |
| Bath Abbey | -2.3587 | 51.3815 | 375132.92 | 164778.26 | b_-1_-2 |
| Clifton Suspension Bridge | -2.6279 | 51.4549 | 356468.47 | 173067.28 | b_-20_7 |
| Keynsham | -2.497 | 51.416 | 365534.16 | 168671.24 | b_-11_2 |
| Midford | -2.3455 | 51.345 | 376032.41 | 160714.59 | b_0_-6 |

## What was checked in the original catchment

[One row per active tile](docs/checks.csv) records missing samples, the elevation range, surface conversion differences and the independent archive comparison. An empty median indicates that the check grid has no common sample. A tile with no mapped water still has terrain.

- The overview and 4 km map sheets use a shared 50 m elevation grid. All 1,050,903 tile samples, including repeated edges, match their near-view counterparts at the same coordinates.
- Terrain has 0 invalid values across 2,387,768,383 one-metre vertex evaluations including shared edges. All 4,618 shared edges agree at 4,622,618 height pairs. At integer coordinates the largest absolute difference between the decoded height field and the one-metre vertex target is 0.120 m. This measures the representation change only. Across four levels the mesh check matched 2,676,504,409 interior edges with opposite winding and found no exposed interior edge.
- At the closest zoom, the final JavaScript triangles were also sampled at all 2,383,000,000 original EA pixel centres. Against the 2 cm input heights, the median absolute difference is 0.013 m, the 95th percentile is 0.055 m and the maximum is 0.250 m. The mesh retains 3,252,253 original centres on steep or irregular ground. More distant levels deliberately simplify the relief. These figures describe the display, independent of terrain survey accuracy.
- Native survey comparisons use a 25 m sampling grid and require at least 180 days between flight intervals. The national and archived project IDs must differ wherever both exist. The archive omits a project ID for 17,129 comparisons, which rely on dated products. Restricting the test to known pairs of IDs leaves 2,084 tiles, 2,930,505 positions, a 0.06 m median absolute difference and 0.4459% above 2 m. 2,096 of 2,383 tiles have pairs. Across 2,947,634 valid comparisons, the median absolute difference is 0.06 m and 0.4524% exceed 2 m. 4 tiles exceed 1 m median or 25% above 2 m. These are terrain checks. Older ground states, tides, excavation and older coordinate transformations can affect this comparison.
- The [catchment-only check](docs/terrain-pairs.csv) tests the 1 m grid inside the boundary. Of the 2,383 squares, 2,071 meet both limits, four need review and 308 have no comparable terrain inside the boundary. In 21 edge squares all paired positions lie outside the catchment. The [sampling notes](SOURCES.md#terrain-inside-the-catchment) explain why these counts differ from the full-square check. Terrain covers the entire catchment.
- The water index covers 30,779 distinct mapped features. 1,231 flow links have source nodes in [flow.json](flow.json). Clipped source features were reassembled by ID and compared with their prepared source geometry. The test found no lost features, duplicate fragments or new breaks in flow lines. 196 active cells have no hydrographic record in these sources.
- 1,177 schematic decks use estimated heights. [Avonmouth Bridge](./sources.html?bridge=osm_w85523487#crossings) and 47 other estimates use fitted longitudinal profiles. Some profiles remain plan-only after screening. The other crossings use terrain at their approaches. 56 span multiple cells. Their clipped triangles were reassembled and checked for shared elevations. A boundary may show a bridge approach when the actual crossing is beyond the loaded area. At each of four resolutions, 62,831 sampled points on displayed spans were checked against the actual terrain triangles. These include 48,549 sampled points within the mapped water area. At those probes, both the deck top and its illustrative edge stayed above the rendered ground. The map has no measured water levels or bridge clearances. The additional [whole-face test](SOURCES.md#crossing-comparisons) checked 869,940 triangle overlaps at four resolutions. Another 1,139,609 overlaps were checked along approaches. No remaining contact above the stated tolerances intersects the selected open-water polygons or channel lines. The ends and shoulders of 416 estimated spans meet or enter surrounding ground away from those features. [Crossings with surface offsets](docs/crossing-offsets.csv) lists 23 crossings more than 10 m from mapped water polygons or stream strokes. All intersect an OS flow link. 13 have a mapped culvert within 5 m. At 10 the flow network is the only evidence within 5 m. No surface was added from the flow line alone.
- The optional [inferred brook centres](SOURCES.md#optional-inferred-brook-centres) layer contains 18 link estimates. The corresponding OS lines stay independently selectable. These overlays are for comparison and do not change the network or the terrain.
- The standing-water comparison identifies 91 mapped ponds or reservoirs whose inner 90% terrain range exceeds 2 m. Near views mark them with diagonal hatching. See [methods](SOURCES.md#standing-water-screen).

- Of 1,699 crossing estimates, 522 remain plan symbols because of terrain conflicts or unclear separation. The national DSM flags 421 comparisons outside the height thresholds. At least one time-separated surface pair has sufficient common samples for 1,166 crossings, of which 448 have an out-of-range result. The discrete return check has enough samples at 1,227 estimates and flags 318 of those. It may use the same flight as the national raster. The [comparison records](crossing-checks.json) retain disagreements and limited observations. Selecting a crossing by ID opens its checks.
- The EA channel inventory has 379 culvert records and 833 open channels. The other EA layers contain 132 controls or fish passes, and 204 outfall structures. Search by asset ID, for example [ea_39915](./#source-ea_39915). Each inventory is separate. An EA outfall structure alone does not identify wastewater.
- Inside the catchment, the two Article 15 reports list the same 32 reported works positions and 32 discharge points. Try [Bath works](./#source-defra_UKENSW_WXW_TP000005) and [the Wellow Brook record](./#source-defra_UKENSW_DP000152). Expand the nearby OS links on a discharge record to inspect alternative mapped axes. Connected links follow common source nodes visible in the release. The reported coordinates stay independent of the mapped site outlines. No flow, pollutant or present-day condition can be inferred from these positions alone.

### Terrain with a large change between surveys

The viewer preserves the composite terrain. In the four cells below the composite agrees with the national reading at all the samples that differ from the archive by more than 2 m. The location of these differences gives context. It does not establish a cause. Current ground elevations are uncertain in these squares.

| Tile | Pairs | Median absolute difference (m) | Above 2 m | Location of large differences |
|---|---:|---:|---:|---|
| [b_-20_-14](./#b_-20_-14) | 215 | 1.44 | 45.58% | 78 of 98 in mapped woodland |
| [b_-7_-22](./#b_-7_-22) | 1600 | 0.56 | 38.56% | 616 of 617 in mapped quarry |
| [b_-5_-19](./#b_-5_-19) | 1600 | 0.08 | 34.00% | 542 of 544 in mapped quarry |
| [b_-2_8](./#b_-2_8) | 457 | 0.32 | 29.98% | 120 of 137 in mapped woodland |

### Display precision by zoom

We compared each view at all 2,383,000,000 original EA raster centres. The table summarises 9,532,000,000 tests of the rendered terrain. Differences are rounded to the nearest millimetre. Coarser views can miss sharp changes, particularly at cliffs and steep banks. Use the closest zoom for visual checks and the original survey for analysis.

| Nominal spacing | Median absolute difference (m) | 95th percentile (m) | Maximum (m) | Above 2 m | Share above 2 m |
|---|---:|---:|---:|---:|---:|
| 2 m | 0.013 | 0.055 | 0.250 | 0 | 0.000000% |
| 4 m | 0.018 | 0.098 | 0.907 | 0 | 0.000000% |
| 10 m | 0.028 | 0.195 | 1.430 | 0 | 0.000000% |
| 20 m | 0.044 | 0.270 | 1.785 | 0 | 0.000000% |

## Local checks

Run these in the [combined check directory](#matching-atlas-data) with a recent Node.js that supports ES modules. The last command serves the viewer on loopback.

```sh
node tools/check.mjs
node tools/check-atlas.mjs
node tools/check-terrain.mjs --meshes
node tools/check-estuary.mjs
node tools/check-denny.mjs
node tools/check-surveys.mjs
node tools/check-severn.mjs
node tools/check-context.mjs
node tools/check-layout.mjs
node tools/check-evidence.mjs
node tools/check-reports.mjs
node tools/check-works.mjs
node tools/check-urban.mjs
node tools/check-landmarks.mjs
node tools/check-station.mjs
node tools/check-saltford.mjs
node tools/check-abbey.mjs
node tools/check-cabot.mjs
node tools/check-cathedral.mjs
node tools/check-ship.mjs
python3 tools/check_buildings.py
python3 tools/check_port.py
python3 tools/pack_buildings.py --check
node tools/export-water.mjs --osm > ../avon-osm.ndjson
python3 -m http.server 8080 --bind 127.0.0.1
```

[Sources and processing](SOURCES.md) · [Interactive terrain catalogue](sources.html) · [Terrain and checksums](terrain.json)

## Submitting Avon geometry

Fork the repository and open a pull request against gh-pages for each stage. Begin with the Bristol–Bath corridor, including [Cam Brook](https://canopy-world.github.io/canopy-geometry-avon/#b_-12_-9) and [Wellow Brook](https://canopy-world.github.io/canopy-geometry-avon/#b_-13_-12). Check the project boundary and the grid against source control points in the first PR. Keep existing shared tile IDs stable or document an explicit mapping before changing them.

- The viewer uses British National Grid (EPSG:27700) with viewer zero at E 380000, N 170000 metres. Axes are grid east, grid north, up. Cell b_i_j has lower-left corner E 376000 + 1000i, N 166000 + 1000j. Its centre in the London viewer convention is (1000i − 3500, 1000j − 3500). State the vertical datum separately and retain surveyed elevations. Place pins are approximate navigation aids.
- Follow the [London viewer](https://github.com/CANOPY-WORLD/canopy-geometry-demo/tree/b0aabd4ae41ad6e38a31070108995a227b3dc651/london) scene format. Keep unprocessed and private files out of Pages. Preserve the editable source revision and attribution. Publish lossless gzip tiles under buildings/b_i_j/scene.js.gz. Include source size, SHA-256, profile and group counts and test one district before scaling up.
- The worker accepts a file descriptor with path, gzip and bytes, plus a separate sha over the original bytes. Update the cell from reference to base with kind buildings and its scene metadata. Optional realm and details paths need matching realmSha and detailsSha. Empty ground-only cells use empty. No London scene fallback is configured. Only shared engine, finishes and assembly modules use the upstream hash pins. Place records marked place are search anchors only.
- Update the status.json pin in source.js with each catalogue change. Test the overview, tile selection, cold navigation, search, layer toggles, failed fetch and a return to the overview. Run node tools/check.mjs from the root. Preview with python3 -m http.server 8080 --bind 127.0.0.1 and open http://127.0.0.1:8080/.

## Sources

Viewer adapted from CANOPY Geometry London at b0aabd4 with shared runtime modules from [BoHan Ye’s London Geometry Atlas](https://github.com/SRST-by722/london-geometry-atlas/tree/02f66f964a0a897f13719cf4c1454fad32a659db). Three.js notices remain embedded in the runtime.

Reference polygons are derived from the Environment Agency Catchment Data Explorer [Avon Bristol Rural](https://environment.data.gov.uk/catchment-planning/OperationalCatchment/3045) and [Avon Bristol Urban](https://environment.data.gov.uk/catchment-planning/OperationalCatchment/3046) operational catchments. © Environment Agency copyright and/or database right 2024. Contains OS data © Crown copyright and database right 2024. [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

To reproduce the initial reference only, download the two GeoJSON exports as 3045.geojson and 3046.geojson outside the repository. Run python3 tools/coverage.py /path/to/exports with Shapely 2.2 and pyproj 3.8 in a disposable checkout. It projects polygons, rounds display coordinates to metres and writes both JSON files. It replaces any later catalogue edits. Line features are excluded.

### Address reference for shared links

The [address table](docs/bristol64.csv) preserves navigation from 64 Bristol link addresses. To locate one, add (527987.5380737204, 5700390.317169642) to its local east and north in UTM zone 30N (EPSG:32630). Transform through OSTN15 to EPSG:27700 and subtract (380000, 170000). For the inverse, add the Avon offsets, transform to UTM and subtract the UTM origin. This lookup plays no role in model generation or coverage counts.

## Neighbourhood layers

Rotate the view to see the projected north arrow. Select **N** to reset. At spans of 3 km or less, **Street names** shows a collision-filtered selection of named roads. **Building types** projects tagged footprints onto ordinary 3D buildings. The original geometry and authored landmark materials stay intact.

Red indicates an explicit listed grade, green flats, blue offices and amber houses. Listing takes precedence over use. Untagged areas retain their finishes. The overlay uses closed ways and omits relation-only outlines. Differences between survey dates, coordinate transforms and outlines can cause partial colouring. This map cannot establish legal listing status, occupancy or the number of dwellings.

The downloadable [index](https://github.com/CANOPY-WORLD/canopy-geometry-avon-atlas/blob/e51129ece99bc1df49d00e913afe09b1c4a6b19a/context/index.json) lists SHA-256 hashes for uncompressed 2 km pages. Each gzip JSON page holds street anchors (class rank, east, north, name) and building outlines (class index, then alternating east and north offsets in decimetres from the southwest corner). These derived databases are © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Geofabrik extracts dated 15 December 2026 are listed below.

- [bristol.osm.pbf](https://download.geofabrik.de/europe/united-kingdom/england/bristol/bristol-261215.osm.pbf) SHA-256 `e8a93970cff5422675d9a6bb5fad1a08b5a3b18600e4ccaa850433f9bd163ce8`
- [somerset.osm.pbf](https://download.geofabrik.de/europe/united-kingdom/england/somerset/somerset-261215.osm.pbf) SHA-256 `51aaab9b534d55c7e7f4af55dc6ea904d1f1173a640ae5357783122e0c640b86`
- [gloucestershire.osm.pbf](https://download.geofabrik.de/europe/united-kingdom/england/gloucestershire/gloucestershire-261215.osm.pbf) SHA-256 `e926f2fc7bc006917eca4680c0e359b90443434ff3ddc84af35705d7dafbb7ce`
- [wiltshire.osm.pbf](https://download.geofabrik.de/europe/united-kingdom/england/wiltshire/wiltshire-261215.osm.pbf) SHA-256 `0ac8a9aa46e723f68e216f9589410906d980cea2d6998d7cd6a867c5599f93bb`

Rebuild from the repository root with Python 3.12, osmium 4.4.0 and pyproj 3.8.0. Store the named inputs outside the site and supply their absolute paths. For Avon, provide the directory containing the PROJ OSTN15 grid. London uses its local atlas projection and ignores the grid argument. Review removed pages separately after a refresh.

```sh
python tools/pack_context.py . /path/to/grids /path/to/bristol.osm.pbf /path/to/somerset.osm.pbf /path/to/gloucestershire.osm.pbf /path/to/wiltshire.osm.pbf
node --test tools/check-context.mjs
```

## Design proposals

Select **Design** on a neighbourhood, then **Zoom in**. The garden tools work after the local tile is ready and the camera span is at most 600 m. Click open ground to add a tree, a square of four or sixteen trees at 6 m spacing, a planting bed, a path segment or a bench. The placement check skips centres underneath loaded ordinary buildings. It does not test full footprints, underground services, site boundaries, water, road use, detailed landmarks or planting suitability.

**Hide existing tree** masks a matched trunk and its three crown instances. This applies to street trees in the detailed 3D layer. Source records, evidence and distant baked maps are unchanged. **View original** temporarily hides proposals and restores source trees. **Clear proposal** restores the original model and can be undone within this session.

**Example room** opens a separate 12 × 8 m demonstration. In plan or 3D, add 3 m partitions, desks, chairs, shelves and sofas on a 10 cm grid. The room checks rectangular bounds and overlaps. It does not represent a surveyed floor. Use **Move** and select an item, then click a destination or rotate by 90 degrees. **Remove** deletes a proposal item. **Undo** and **Redo** operate separately in each editor.

The browser saves the last proposal on this device for each site and space. **Export** downloads a JSON design record. The garden uses the site's local east and north in metres. The room origin is the floor centre. Rotations are quarter turns counterclockwise. The `exclude` entries identify existing tree centres to hide. Both layers are visual studies. They never write to the source database or trigger a solver.
