# CANOPY Geometry · Avon

[Open the Avon catchment](https://canopy-world.github.io/canopy-geometry-avon/#whole) · [Expand the map](https://canopy-world.github.io/canopy-geometry-avon/#map) · [Bristol](https://canopy-world.github.io/canopy-geometry-avon/#b_-18_6) · [Bath](https://canopy-world.github.io/canopy-geometry-avon/#b_-1_-2)

## Bristol to Bath, Cam Brook and Wellow Brook

The first stage covers the original Bristol model, the Avon corridor through Keynsham and Saltford to Bath and the southern tributaries. Open a 1 km square to inspect the terrain. Click the ground for its elevation and the identifiers of mapped features. Turn on **OS flow centrelines** in **Layers** to compare the river network with the water surfaces and covered reaches. Search by name, tile or source ID. Try `Pulteney Weir`, `b_-1_-2` or `w48174917`.

The viewer loads **520 terrain cells** covering 517.886250 km² within the project boundary. Edge cells retain their full square for context. 1,863 project cells await later stages. Eleven cells from the earlier reference map keep their links and have no project terrain. The tinted EA areas are reference drainage units. The [selection table](docs/selection.csv) separates project coverage, the original preview and cells in this release. A separate comparison with the union of seven EA Cycle 3 water-body catchments in the Cam, Wellow and Midford system and the transformed Bristol square found no uncovered area in either.

Pan with the left mouse button, orbit with the right button and zoom with the wheel or pinch. The lower-left map and **Expand** share the same selection. The fragment in the address bar links to that location. The overview and district images use generalised cartography. Inspect source shapes and layer controls in a 3D district. Chrome and Safari need WebGL2 and network access to the pinned shared engine.

This stage provides bare ground, mapped water and woodland, crossing estimates and water infrastructure. Place pins locate sites. Building geometry and detailed landmark models are pending.

## Grid and boundary

The project footprint covers 2,221.7175 km². The largest part covers 2,221.7125 km². Two 50 × 50 m squares touch at corners and remain included. Each of the 2,383 project cells has positive intersection area. Of the original 2,328 preview cells, 2,317 intersect the project. The selection adds 66 cells that account for 45.226875 km² inside the boundary. Retaining eleven reference-only addresses brings the full catalogue to 2,394 entries.

The [first stage list](docs/phase1.csv) gives all 520 squares and their grid bounds. Of these, 501 were in the preview and 19 are additions. The [boundary comparison](docs/boundary-diff.csv) lists the 66 added squares and 11 retained addresses. In [status.json](status.json), `inside` tests positive area against the project boundary and `terrainDelivered` records actual terrain and realm availability. The index also retains `preview` and `inPhaseOne` independently of delivery.

- British National Grid (EPSG:27700) uses metres. Subtract 380000 from easting and 170000 from northing to obtain local east `e` and north `n`. Add those offsets for the inverse. Vertical values `u` are metres above Ordnance Datum Newlyn (ODN).
- Grid address `b_i_j` uses `i = floor(e / 1000) + 4` and `j = floor(n / 1000) + 4`. West and south bounds are inclusive. The local centre is `(1000i − 3500, 1000j − 3500)`. A point in scene coordinates `(e, n, u)` appears in Three.js at `(e, u, −n)`.
- The legacy Bristol scene uses UTM zone 30N (EPSG:32630) centred at The Centre. Add (527987.5380737204, 5700390.317169642) to its local coordinates, transform to EPSG:27700 using OSTN15, then subtract the Avon offsets above. For the inverse add the Avon offsets, transform to UTM, then subtract the UTM origin. The [64-cell crosswalk](docs/bristol64.csv) records 264 positive overlaps with 82 BNG cells. A centre match alone cannot transfer the polygons.
- The points below check the transformation and tile addresses. Their geographic coordinates are approximate navigation points. They do not establish the survey accuracy of the named structures.

| Point | Longitude | Latitude | BNG E | BNG N | Bristol UTM | Avon BNG |
|---|---:|---:|---:|---:|---|---|
| The Centre | -2.5972 | 51.454 | 358600.69 | 172949.33 | b_4_4 | b_-18_6 |
| Bath Abbey | -2.3587 | 51.3815 | 375132.92 | 164778.26 | b_20_-4 | b_-1_-2 |
| Clifton Suspension Bridge | -2.6279 | 51.4549 | 356468.47 | 173067.28 | b_1_4 | b_-20_7 |
| Keynsham | -2.497 | 51.416 | 365534.16 | 168671.24 | b_10_-1 | b_-11_2 |
| Midford | -2.3455 | 51.345 | 376032.41 | 160714.59 | b_21_-8 | b_0_-6 |

## What was checked

[One row per active tile](docs/checks.csv) records missing samples, the elevation range, surface conversion differences and the independent archive comparison. A blank comparison has no common sample on the check grid. A tile with no mapped water still has terrain.

- The overview and 4 km map sheets use a shared 50 m elevation grid. All 229,320 tile samples, including repeated edges, match their near-view counterparts at the same coordinates.
- Terrain has 0 invalid values across 521,040,520 one-metre vertex evaluations including shared edges. All 972 shared edges agree at 972,972 height pairs. At integer coordinates the largest absolute difference between the decoded height field and the one-metre vertex target is 0.120 m. This measures the representation change only. Across four levels the mesh check matched 580,910,164 interior edges with opposite winding and found no exposed interior edge.
- At the closest zoom, the final JavaScript triangles were also sampled at all 520,000,000 original EA pixel centres. Against the 2 cm input heights, the median absolute difference is 0.015 m, the 95th percentile is 0.062 m and the maximum is 0.250 m. The mesh retains 1,119,483 original centres on steep or irregular ground. More distant levels deliberately simplify the relief. These figures describe the display, independent of terrain survey accuracy.
- Native survey comparisons use a 25 m sampling grid and require at least 180 days between flight intervals. The national and archived project IDs must differ wherever both exist. The archive omits a project ID for 599 comparisons, which rely on dated products. Restricting the test to known pairs of IDs leaves 504 tiles, 763,460 positions, a 0.06 m median absolute difference and 0.3306% above 2 m. 505 of 520 tiles have pairs. Across 764,059 valid comparisons, the median absolute difference is 0.06 m and 0.3320% exceed 2 m. 0 tiles exceed 1 m median or 25% above 2 m. These are terrain checks. Older ground states, tides, excavation and older coordinate transformations can affect this comparison.
- The water index covers 7,338 distinct mapped features. 326 flow links have source nodes in [flow.json](flow.json). Clipped source features were reassembled by ID and compared with their prepared source geometry. The test found no lost features, duplicate fragments or new breaks in flow lines. 24 active cells have no hydrographic record in these sources.
- 428 schematic decks use estimated heights at their approaches. 28 span multiple cells. Their clipped triangles were reassembled and checked for shared elevations. A boundary may show a bridge approach when the actual crossing is beyond the loaded area. At each of four resolutions, 38,605 sampled points on displayed spans were checked against the actual terrain triangles. These include 30,563 sampled points within the mapped water area. At those probes, both the deck top and its illustrative edge stayed above the rendered ground. The map has no measured water levels or bridge clearances.
- The optional [inferred brook centres](SOURCES.md#optional-inferred-brook-centres) layer contains 18 link estimates. The corresponding OS lines stay independently selectable. These overlays are for comparison and do not change the network or the terrain.
- The standing-water comparison identifies 21 mapped ponds or reservoirs whose inner 90% terrain range exceeds 2 m. Near views mark them with diagonal hatching. See [methods](SOURCES.md#standing-water-screen).

- Of 527 crossing estimates, 99 remain plan symbols because of terrain conflicts or unclear separation. The national DSM flags 149 comparisons outside the height thresholds. At least one time-separated surface pair has sufficient common samples for 371 crossings, of which 163 have an out-of-range result. The discrete return check has enough samples at 382 estimates and flags 115 of those. It may use the same flight as the national raster. The [comparison records](crossing-checks.json) retain disagreements and limited observations. Selecting a crossing by ID opens its checks.
- The EA channel inventory has 146 culvert records and 286 open channels. The other EA layers contain 61 controls or fish passes, and 112 outfall structures. Search by asset ID, for example [ea_39915](./#source-ea_39915). Each inventory is separate. An EA outfall structure alone does not identify wastewater.
- The separate Defra layer has 9 reported works positions and 9 discharge points from 31 December 2022. Try [Bath works](./#source-defra_UKENSW_WXW_TP000005) and [the Wellow Brook record](./#source-defra_UKENSW_DP000152). Expand the nearby OS links on a discharge record to inspect alternative mapped axes. Connected links follow common source nodes visible in the release. The reported coordinates stay independent of the mapped site outlines. No flow, pollutant or present-day condition can be inferred from these positions alone.

### Display precision by zoom

All values below compare rendered triangles with the corresponding EA ground raster at its original pixel centres. Coarser views can miss sharp changes, particularly at cliffs and steep banks. Use the closest zoom for visual checks and the original survey for analysis.

| Nominal spacing | Median absolute difference (m) | 95th percentile (m) | Maximum (m) | Above 2 m | Share above 2 m |
|---|---:|---:|---:|---:|---:|
| 2 m | 0.015 | 0.062 | 0.250 | 0 | 0.000000% |
| 4 m | 0.019 | 0.116 | 10.002 | 5,169 | 0.000994% |
| 10 m | 0.035 | 0.235 | 10.002 | 5,172 | 0.000995% |
| 20 m | 0.066 | 0.465 | 12.973 | 33,752 | 0.006491% |

## Local checks

Run these from the repository root with a recent Node.js that supports ES modules. The last command serves the viewer on loopback.

```sh
node tools/check.mjs
node tools/check-terrain.mjs --meshes
node tools/check-evidence.mjs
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
