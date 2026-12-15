"""Build a provisional kilometre index from EA operational catchment polygons."""
from pathlib import Path
import json, sys, hashlib
from pyproj import Transformer
from shapely.geometry import shape, box
from shapely import transform
from shapely import union_all
from shapely.affinity import translate

project=Transformer.from_crs(4326,27700,always_xy=True).transform
zones=[]
areas=[]
for code in [3045,3046]:
    data=json.loads((Path(sys.argv[1])/f'{code}.geojson').read_bytes())
    for feature in data['features']:
        if feature['geometry']['type'] not in ('Polygon','MultiPolygon'): continue
        g=translate(transform(shape(feature['geometry']), project, interleaved=False),-380000,-170000)
        name=feature['properties']['name']

        for p in getattr(g,'geoms',[g]):
            areas.append(p)
            rings=[[[round(x),round(y)] for x,y in line.coords] for line in [p.exterior,*p.interiors]]
            zones.append(dict(name=name,region=code,rings=rings))
area=union_all(areas)
cells=[]
for x in range(-30,40):
    for y in range(-35,36):
        a,b=(x-4)*1000,(y-4)*1000
        region=box(a,b,a+1000,b+1000)
        if area.intersection(region).area>0:
            cells.append(dict(id=f'b_{x}_{y}',x=x,y=y,status='reference'))
places=[]
for name,e,n in [('Bristol',358700,172900),('Bath',375000,164800),('Chippenham',392000,173300),('Malmesbury',393300,187300),('Trowbridge',385600,158000),('Frome',377700,148000)]:
    tile=f'b_{e//1000-376}_{n//1000-166}'
    assert any(c['id']==tile for c in cells)
    places.append(dict(name=name,id=name.lower(),x=e-380000,y=n-170000,tile=tile,place=True))
for name,prefix in [('Cam Brook','Cam Bk'),('Wellow Brook','Wellow Bk')]:
    g=next(a for a,z in zip(areas,zones) if z['name'].startswith(prefix))
    x,y=map(round,g.representative_point().coords[0])
    places.append(dict(name=name,id=name.split()[0].lower(),x=x,y=y,tile=f'b_{x//1000+4}_{y//1000+4}',place=True))
def write(file,data):
    raw=(json.dumps(data,separators=(',',':'))+'\n').encode()
    Path(file).write_bytes(raw)
    print(file,len(raw),hashlib.sha256(raw).hexdigest())
print(len(cells),area.area/1e6,[(m['name'],m['tile']) for m in places])
write('coverage.json',zones)
write('status.json',dict(cells=cells,landmarks=places,rivers=[],sheets=False))
