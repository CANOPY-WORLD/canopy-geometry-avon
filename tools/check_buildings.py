"""Check the Avon district grammar and pins, without executing downloaded code."""
import gzip
import hashlib
import json
import math
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PARAMS = set('base top roof rise angle overhang finish cover tint bay storey sill bays shop shopHeight shopBays floorGrade roofGrade frameDepth fascia gutter chimneys plant'.split())
ARRAYS = set('bays shopBays floorGrade roofGrade tint plant chimneys'.split())
LABELS = set('roof finish cover shop'.split())
STYLES = set('flat gabled skillion hipped half_hipped mansard pyramidal gambrel saltbox'.split())
GROUP = re.compile(r'group\("bld_([a-z0-9_]+)",\[')


def check(state, message):
    if not state:
        raise ValueError(message)


def dictionary(items):
    obj = dict(items)
    check(len(items) == len(obj), 'Duplicate property')
    return obj


def number(x):
    return type(x) in (float, int) and math.isfinite(x)


def inspect(rings, props):
    check(type(rings) is list and rings and type(props) is dict, 'Profile')
    edges = 0
    for j, ring in enumerate(rings):
        check(type(ring) is list and 3 <= len(ring) <= 10000, 'Ring size')
        check(all(type(p) is list and len(p) == 2 and all(map(number, p)) for p in ring), 'Position')
        check(all(a != b for a, b in zip(ring, ring[1:] + ring[:1])), 'Zero edge')
        twice = sum(x*y1 - y*x1 for (x, y), (x1, y1) in zip(ring, ring[1:] + ring[:1]))
        check(twice > 0 if not j else twice < 0, 'Winding')
        edges += len(ring)
    check(props.keys() <= PARAMS, 'Unknown house key')
    for name, value in props.items():
        if name in LABELS:
            check(type(value) is str and re.fullmatch(r'[A-Za-z0-9_:#]+', value), 'Label')
        elif name in ARRAYS:
            check(type(value) is list, 'Array required')
            if name in ('plant', 'chimneys'):
                check(0 < len(value) <= 1024, 'Roof detail count')
                for row in value:
                    check(type(row) is list and len(row) == 7 and all(map(number, row)) and min(row[3:6]) > 0, 'Roof detail')
            elif name in ('bays', 'shopBays'):
                lo = -1 if name == 'shopBays' else 0
                check(len(value) == edges and all(type(i) is int and lo <= i < 100000 for i in value), 'Wall repeats')
            else:
                check(len(value) == (3 if name == 'tint' else 4) and all(map(number, value)), 'Grade or tint')
        else:
            check(number(value), 'Scalar')
    check(props['top'] > props['base'] and 0 <= props['rise'] <= (props['top'] - props['base'])*.6 + .000001, 'Height')
    check(props['roof'] in STYLES and props['storey'] > 0 and props['bay'] > 0, 'Roof or facade')
    check(0 <= props['overhang'] <= 5 and min(props['tint']) >= 0 and max(props['tint']) <= 4, 'Colour or overhang')
    check(('shop' in props) == ('shopBays' in props) == ('shopHeight' in props), 'Shop')
    check('shopBays' not in props or max(props['shopBays']) > 0 and props['shopHeight'] > 0, 'Shop position')


def profiles(code, tile):
    check(len(code) <= 8 * 1024**2 and re.fullmatch('b_-?[0-9]+_-?[0-9]+', tile), 'Tile')
    _, x, y = tile.split('_')
    x, y = 1000 * int(x) - 3500, 1000 * int(y) - 3500
    lines = code.decode('ascii').split('\n')
    check(lines[:2] == ['export default function build({group,house}){', 'return group("'+tile+'",['], 'Header')
    check(lines[-3:] == ['],"district").at('+str(x)+','+str(y)+',0)', '}', ''], 'World pose')
    check(code.count(b'export default function build(') == code.count(b'return ') == 1, 'Function count')
    decoder = json.JSONDecoder(object_pairs_hook=dictionary)
    seen = set()
    nodes = 1
    for i, data in enumerate(lines[2:-3]):
        match = GROUP.match(data)
        check(match and match[1] not in seen, 'Missing or duplicate group')
        name = match[1]
        seen.add(name)
        pos = match.end()
        nodes += 1
        j = 0
        while True:
            header = 'house("p'+str(j)+'",'
            check(data.startswith(header, pos), 'Profile order or ID')
            rings, pos = decoder.raw_decode(data, pos+len(header))
            check(data[pos] == ',', 'Parameters')
            opts, pos = decoder.raw_decode(data, pos+1)
            check(data[pos] == ')', 'End of house')
            inspect(rings, opts)
            yield name, j, rings, opts
            j += 1
            pos += 1
            nodes += 1
            if data[pos] != ',':
                break
            pos += 1
        check(data[pos:] == ('])' if i == len(lines)-6 else ']),'), 'End of group')
    check(1 < nodes <= 50000, 'Scene nodes')


def verified(data, row):
    check(len(data) == row['bytes'] and hashlib.sha256(data).hexdigest() == row['sha'], 'Digest or length')
    return data


def main():
    raw = (ROOT/'buildings.json').read_bytes()
    loader = (ROOT/'buildings.js').read_text()
    check(hashlib.sha256(raw).hexdigest() in loader and 'bytes:'+str(len(raw)) in loader, 'Index pin')
    index = json.loads(raw, object_pairs_hook=dictionary)
    cells = {c['id']: c for c in json.loads((ROOT/'status.json').read_bytes())['cells']}
    totals = [0, 0, 0]
    unique = set()
    for tile, row in index.items():
        c = cells[tile]
        check(c['status'] == 'base' and c['kind'] == 'buildings' and c['sha'] == row['sha'], 'Cell')
        path = 'buildings/'+tile+'/scene.js.gz'
        check(c['file'] == dict(path=path, gzip=True, bytes=row['bytes']), 'Source')
        data = verified(gzip.decompress((ROOT/path).read_bytes()), row)
        proof = verified(gzip.decompress((ROOT/'building-evidence'/(tile+'.json.gz')).read_bytes()), row['evidence'])
        evidence = json.loads(proof, object_pairs_hook=dictionary)
        check(evidence['id'] == tile and evidence['raised'] == row['supports'], 'Evidence')
        if row.get('apron'):
            extra = row['apron']
            verified(gzip.decompress((ROOT/extra['path']).read_bytes()), extra)
        count = groups = holes = 0
        for g, j, rings, params in profiles(data, tile):
            if j == 0:
                check(g not in unique, 'Duplicate building')
                unique.add(g)
                groups += 1
            sample = evidence['samples'][count]
            if sample[3] == 'datum':
                check(sample[4] == params['top'] and params['roof'] == 'flat', 'Altered measurement')
            holes += len(rings) - 1
            count += 1
        check(c['profiles'] == row['profiles'] == count == len(evidence['samples']) and c['groups'] == row['groups'] == groups, 'Count')
        totals = [a + b for a, b in zip(totals, (groups, count, holes))]
    check(set(index) == {k for k, c in cells.items() if c.get('kind') == 'buildings'}, 'Tile inventory')
    print(len(index), 'cells,', totals[0], 'groups,', totals[1], 'profiles,', totals[2], 'interior rings')


if __name__ == '__main__':
    main()
