"""Build ODbL street anchors and explicitly tagged footprints from local Geofabrik PBFs."""
import gzip, hashlib, json, math, sys
from collections import Counter, defaultdict
from pathlib import Path

import osmium
import pyproj

ROADS = 'motorway trunk primary secondary tertiary residential unclassified living_street pedestrian service'.split()
TYPES = ['listed', 'flats', 'office', 'house']


def category(tags):
    if tags.get('listed_status', '').upper() in {'I', 'II', 'II*', 'GRADE I', 'GRADE II', 'GRADE II*'}:
        return 0
    use = tags.get('building:use', tags.get('building'))
    if use in {'apartments', 'flats'}:
        return 1
    if use in {'office', 'offices'}:
        return 2
    if use in {'house', 'detached', 'semidetached_house', 'terrace', 'bungalow'}:
        return 3
    return None


def build(root, grid, files):
    london = (root / 'terrain/index.json').exists()
    if london:
        cells = json.loads((root / 'terrain/index.json').read_text())['tiles']
        def local(lon, lat):
            return ((lon + .200473)*111320*math.cos(math.radians(51.506427)), (lat-51.506427)*111320)
    else:
        cells = {c['id'] for c in json.loads((root / 'status.json').read_text())['cells'] if c.get('terrain')}
        pyproj.datadir.append_data_dir(str(grid))
        transform = pyproj.Transformer.from_crs(4326, 27700, always_xy=True, allow_ballpark=False)
        def local(lon, lat):
            x, y = transform.transform(lon, lat)
            return x-380000, y-170000

    pages = defaultdict(lambda: [[], []])
    seen, counts = set(), Counter()
    for file in files:
        ways = osmium.FileProcessor(file).with_locations().with_filter(
            osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('building', 'highway'))
        for w in ways:
            if w.id in seen or len(w.nodes) < 2:
                continue
            road = w.tags.get('highway')
            name = w.tags.get('name')
            kind = category(w.tags) if 'building' in w.tags and w.is_closed() else None
            if kind is None and not (name and road in ROADS):
                continue
            points = [local(n.lon, n.lat) for n in w.nodes if n.location.valid()]
            if len(points) != len(w.nodes):
                continue
            seen.add(w.id)
            if kind is None:
                # Repeat along long ways so that street names survive close zoom.
                samples = []
                distance = 0
                for a, b in zip(points, points[1:]):
                    length = math.dist(a, b)
                    if length < 1:
                        continue
                    if distance <= length:
                        t = min(.5, 30/length) if not samples else distance/length
                        while t <= 1:
                            samples.append((a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])))
                            t += 125/length
                        distance = t*length
                    distance -= length
            else:
                points.pop()
                if len(points) < 3:
                    continue
                samples = [tuple(sum(axis)/len(points) for axis in zip(*points))]
            for x, y in samples:
                if f'b_{math.floor(x/1000)+4}_{math.floor(y/1000)+4}' not in cells:
                    continue
                i, j = math.floor(x/2000), math.floor(y/2000)
                roads, buildings = pages[f'{i}_{j}']
                if kind is None:
                    roads.append([ROADS.index(road), round(x), round(y), name])
                    counts['anchors'] += 1
                else:
                    buildings.append([kind, *[round((p[k]-2000*(i,j)[k])*10) for p in points for k in range(2)]])
                    counts[TYPES[kind]] += 1
        print(file, counts, flush=True)
    folder = root / 'context'
    folder.mkdir(exist_ok=True)
    index = {}
    for key, pair in sorted(pages.items()):
        data = json.dumps(pair, separators=(',', ':'), ensure_ascii=False).encode()
        (folder / (key+'.gz')).write_bytes(gzip.compress(data, 6, mtime=0))
        index[key] = hashlib.sha256(data).hexdigest()
    (folder / 'index.json').write_text(json.dumps(dict(counts=counts, pages=index), indent=2)+'\n')


if __name__ == '__main__':
    build(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:])
