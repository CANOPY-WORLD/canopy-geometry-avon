"""Check the public building extension and both directions of its join. No external packages required."""
from collections import Counter
from pathlib import Path
from datetime import date
import csv
import gzip
import hashlib
import json
import re
from urllib.parse import urlsplit
from check_buildings import profiles, verified, check

ROOT = Path(__file__).resolve().parents[1]


def table(name):
    with (ROOT / 'docs' / ('port-' + name + '.csv')).open(encoding='utf-8', newline='') as source:
        return list(csv.DictReader(source))


def read(name):
    return json.loads((ROOT / name).read_bytes())


def unpack(path, row):
    return verified(gzip.decompress((ROOT / path).read_bytes()), row)


def days(a, b):
    def start(i):
        return date.fromisoformat(i[3])

    def end(i):
        return date.fromisoformat(i[4])

    return max((start(a) - end(b)).days, (start(b) - end(a)).days)


def main():
    status = read('status.json')
    cells = {c['id']: c for c in status['cells']}
    index = read('buildings.json')
    ledger = table('buildings')
    extension = {k for k, c in cells.items() if c.get('estuary')}
    check(len(ledger) == len(extension) == 241 and {r['tile'] for r in ledger} == extension, 'Extension addresses')
    records = {}
    changed = {(r['tile'], r['group'], int(r['part'])): r for r in table('height-fits')}
    check(len(changed) == 209, 'Offset ledger')
    observations = Counter()
    grades = Counter()
    anchors = set()
    for r in ledger:
        k = r['tile']
        c = cells[k]
        check(not c['inside'] and c['terrainDelivered'], k)
        check(int(r['easting']) == 376000 + c['x'] * 1000 and int(r['northing']) == 166000 + c['y'] * 1000, k)
        check(c['profiles'] == int(r['profiles']) and c['groups'] == int(r['groups']), k)
        check(len(c.get('incoming', [])) == int(r['incomingTiles']), k)
        check(all(v in index and v != k for v in c.get('incoming', [])), k)
        n = int(r['eligible'])
        over = int(r['over2'])
        state = 'no centroid' if not c['profiles'] else 'no comparable pair' if not n else (
            'review' if float(r['median_m']) > 1 or over * 4 > n else 'within target')
        check(r['grade'] == state and 0 <= over <= n <= int(r['pairedAny']) <= c['profiles'], k)
        if n:
            check(int(r['minDays']) >= 180 and abs(float(r['percent']) - 100 * over / n) < .00001, k)
        grades[state] += 1
        if k not in index:
            check(c['status'] == 'empty' and not c['groups'] and r['reason'] != 'mapped', k)
            continue
        entry = index[k]
        check(c['roofCheck'][0] == n and c['roofCheck'][3] == int(state == 'review'), k)
        if n:
            check(abs(c['roofCheck'][1] - float(r['median_m'])) <= .00001, k)
            check(abs(c['roofCheck'][2] - float(r['percent'])) <= .00001, k)
        proof = json.loads(unpack('building-evidence/' + k + '.json.gz', entry['evidence']))
        check(proof['id'] == k and len(proof['samples']) == c['profiles'], k)
        scene = unpack(c['file']['path'], entry)
        counts = Counter()
        for i, (group, part, rings, p) in enumerate(profiles(scene, k)):
            s = proof['samples'][i]
            level, interior, a, b, flags = s[3], s[4], s[7], s[8], s[13]
            check(a or b, k)
            anchors.add(group)
            if s[0]:
                anchors.add(s[0])
            if a and b:
                check(days(proof['flights'][a[0]], proof['flights'][b[0]]) >= 180, (k, i))
                counts['pairedAny'] += 1
            if level == 'datum':
                check(a and b and p['top'] == interior and p['roof'] == 'flat', (k, group))
                check(not set(flags).intersection({'no-comparison', 'low-both', 'incompatible-dates', 'block-offset'}), k)
                counts['measured'] += 1
            if 'block-offset' in flags:
                v = changed.pop((k, group, part))
                check(level == 'adjusted' and float(v['after']) < float(v['before']) and float(v['top']) == p['top'], k)
            counts['profiles'] += 1
            counts['groups'] += int(part == 0)
            counts['holes'] += len(rings) - 1
            counts['pitched'] += int(p['roof'] != 'flat')
            counts['bays'] += sum(p['bays'])
            for name, key in (('shops', 'shop'), ('chimney', 'chimneys'), ('plant', 'plant')):
                counts[name] += int(key in p)
            for name, flag in (('conflicting', 'incompatible-dates'), ('adjusted', 'block-offset'), ('lowBoth', 'low-both'),
                               ('raised', 'supported'), ('floorChanged', 'wall-plane')):
                counts[name] += int(flag in flags)
            counts['eligible'] += int('no-comparison' not in flags)
        counts['floorOver2'] = len(c.get('slopeReview', {}))
        for field, actual in counts.items():
            check(actual == int(r[field]), (k, field, actual, r[field]))
        observations.update(counts)
    check(not changed and len(anchors) == 30990, 'Identifiers and adjustments')
    for suffix, info in status['search']['houses'].items():
        data = json.loads(unpack(info['path'], info))
        for symbol, v in data.items():
            if v[0] in extension:
                check(symbol.endswith(suffix) and symbol in anchors, symbol)
                check(f'b_{int(v[1] // 1000)+4}_{int(v[2] // 1000)+4}' == v[0], symbol)
                anchors.remove(symbol)
    check(not anchors, 'Missing extension search IDs')
    check(grades == {'no centroid': 101, 'within target': 108, 'review': 30, 'no comparable pair': 2}, grades)
    check(observations['profiles'] == 30995 and observations['eligible'] == 28742, observations)
    check(observations['measured'] == 670 and observations['floorOver2'] == 25, observations)
    check(sum(int(r['over2']) for r in ledger) == 3621, 'Two-survey comparison')
    for r in table('grade-review'):
        name = r['group'] + '/p' + r['part']
        error = cells[r['tile']]['slopeReview'][name]
        check(error == float(r['after']) and error > 2, name)
    patches = 0
    for k, v in index.items():
        if 'previousApron' not in v:
            continue
        a = v['previousApron']
        check(k not in extension and 'apron' not in v, k)
        quads = json.loads(unpack(a['path'], a))
        check(len(quads) == a['quads'], k)
        for u, w, *_ in quads:
            x = cells[k]['x'] + (u + 500) // 1000
            y = cells[k]['y'] + (w + 500) // 1000
            check(f'b_{x}_{y}' in extension, (k, u, w))
        patches += len(quads)
    check(patches == 12006, 'Superseded edge patches')
    for r in table('joins'):
        k = r['owner']
        check(k in index and k not in extension, k)
        for target in r['target'].split():
            check(k in cells[target]['incoming'], (target, k))
        check(float(r['depth']) >= .07499 and float(r['clearance']) > 0, k)
        if k not in records:
            records[k] = list(profiles(unpack(cells[k]['file']['path'], index[k]), k))
        g, j, _, spec = records[k][int(r['profile'])]
        check((g, j, spec['base']) == (r['group'], int(r['part']), float(r['floor'])), k)
    check(len(records) == 16 and len(table('joins')) == 62, 'Boundary owners')
    for r in table('foundations'):
        check(float(r['gradeChange']) < 1e-7 and float(r['drop']) > 0, r['id'])
        g, _, _, spec = records[r['owner']][int(r['profile'])]
        check(g == r['id'] and float(r['base']) == spec['base'], g)
    check(len(table('foundations')) == 14, 'Plinth ledger')
    for r in table('surveys'):
        for name in ('surface', 'ground'):
            u = urlsplit(r[name])
            check(u.scheme == 'https' and not u.query and not u.username, r['sheet'])
            check(re.fullmatch('[0-9a-f]{64}', r[name + 'SHA256']), r['sheet'])
    print('Estuary cells', dict(grades))
    print('Extension checks', dict(observations))
    print('Joined old profiles', len(table('joins')), 'survey receipts', len(table('surveys')))


if __name__ == '__main__':
    main()
