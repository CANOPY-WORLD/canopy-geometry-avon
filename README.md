# CANOPY Geometry · Avon

[Open the Avon catchment](https://canopy-world.github.io/canopy-geometry-avon/#whole) · [Expand the map](https://canopy-world.github.io/canopy-geometry-avon/#map) · [Bristol](https://canopy-world.github.io/canopy-geometry-avon/#b_-18_6) · [Bath](https://canopy-world.github.io/canopy-geometry-avon/#b_-1_-2)

This initial viewer shows a provisional reference footprint for Bristol–Bath. Its 2,328 kilometre cells include partial intersections. The project boundary is pending confirmation. The two turquoise areas south of Bath highlight Cam and Wellow Brook catchments. Other colours distinguish neighbouring drainage areas. They do not encode observations. The reference surface is flat. Terrain, waterways, woodlands, buildings, infrastructure and surveyed landmark scenes await reviewed submissions.

Drag to pan, orbit with the right mouse button and zoom with the wheel or pinch. Choose a square in the lower-left map or use Expand. Search by place or grid ID. The URL fragment identifies the selection. Chrome and Safari require WebGL2 and network access to the shared engine.

## Submitting Avon geometry

Fork the repository and open a pull request against gh-pages for each stage. Begin with the Bristol–Bath corridor, including [Cam Brook](https://canopy-world.github.io/canopy-geometry-avon/#b_-12_-9) and [Wellow Brook](https://canopy-world.github.io/canopy-geometry-avon/#b_-13_-12). Check the project boundary and the grid against source control points in the first PR. Keep existing shared tile IDs stable or document an explicit mapping before changing them.

- The preview uses British National Grid (EPSG:27700) with viewer zero at E 380000, N 170000 metres. Axes are grid east, grid north, up. Cell b_i_j has lower-left corner E 376000 + 1000i, N 166000 + 1000j. Its centre in the London viewer convention is (1000i − 3500, 1000j − 3500). State the vertical datum separately and retain surveyed elevations. Place pins are approximate navigation aids.
- Follow the [London viewer](https://github.com/CANOPY-WORLD/canopy-geometry-demo/tree/b0aabd4ae41ad6e38a31070108995a227b3dc651/london) scene format. Keep unprocessed and private files out of Pages. Preserve the editable source revision and attribution. Publish lossless gzip tiles under buildings/b_i_j/scene.js.gz. Include source size, SHA-256, profile and group counts and test one district before scaling up.
- The worker accepts a file descriptor with path, gzip and bytes, plus a separate sha over the original bytes. Update the cell from reference to base with kind buildings and its scene metadata. Optional realm and details paths need matching realmSha and detailsSha. Empty ground-only cells use empty. No London scene fallback is configured. Only shared engine, finishes and assembly modules use the upstream hash pins. Place records marked place are search anchors only.
- Update the status.json pin in source.js with each catalogue change. Test the overview, tile selection, cold navigation, search, layer toggles, failed fetch and a return to the overview. Run node tools/check.mjs from the root. Preview with python3 -m http.server 8080 --bind 127.0.0.1 and open http://127.0.0.1:8080/.

## Sources

Viewer adapted from CANOPY Geometry London at b0aabd4 with shared runtime modules from [BoHan Ye’s London Geometry Atlas](https://github.com/SRST-by722/london-geometry-atlas/tree/02f66f964a0a897f13719cf4c1454fad32a659db). Three.js notices remain embedded in the runtime.

Reference polygons are derived from the Environment Agency Catchment Data Explorer [Avon Bristol Rural](https://environment.data.gov.uk/catchment-planning/OperationalCatchment/3045) and [Avon Bristol Urban](https://environment.data.gov.uk/catchment-planning/OperationalCatchment/3046) operational catchments. © Environment Agency copyright and/or database right 2024. Contains OS data © Crown copyright and database right 2024. [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

To reproduce the initial reference only, download the two GeoJSON exports as 3045.geojson and 3046.geojson outside the repository. Run python3 tools/coverage.py /path/to/exports with Shapely 2.2 and pyproj 3.8 in a disposable checkout. It projects polygons, rounds display coordinates to metres and writes both JSON files. It replaces any later catalogue edits. Line features are excluded.
