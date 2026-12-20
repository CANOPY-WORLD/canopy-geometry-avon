// Recompute proximity to the actual plan fragments, including courtyards and split polygons.
// Run from the site root. This checks the distributed records without downloading workbooks.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

const digest=b=>createHash('sha256').update(b).digest('hex');
const {cells,hydro}=JSON.parse(read('status.json'));
const directory=gunzipSync(read(hydro.path));
assert.equal(digest(directory),hydro.sha);
assert.equal(directory.length,hydro.bytes);
const features=JSON.parse(directory);
assert.equal(Object.keys(features).length,hydro.count);
const {records,byOutline,at,comparison}=hydro.reported;
assert.equal(at,'2022-12-31');
assert.equal(comparison.at,'2024-12-31');
assert.equal(comparison.coordinates,76);
assert.equal(comparison.plantLinks,38);
for(const src of [hydro.reported,comparison]){
  assert.equal(src.licence,'Creative Commons Attribution');
  assert.equal(new URL(src.url).origin,'https://s3.eu-west-1.amazonaws.com');
  assert.match(src.sha256,/^[0-9a-f]{64}$/);
}
const ids=Object.keys(records).sort();
assert.equal(ids.length,76);
assert.deepEqual(Object.keys(features).filter(id=>id.startsWith('defra_')).sort(),ids);
const plans=new Map(),points=new Map();
function attributes(js,key){
  const line=js.split('export const '+key+'=')[1];
  assert(line,key);
  return JSON.parse(line.slice(0,line.lastIndexOf(';',line.indexOf('\n')===-1?line.length:line.indexOf('\n'))));
}
for(const square of cells){
  if(!square.terrainDelivered)continue;
  const buf=read(square.realm);
  assert.equal(digest(buf),square.realmSha,square.id);
  const js=buf.toString();
  if(!js.includes('defra_')&&!js.includes('wastewater_'))continue;
  for(const m of js.matchAll(/^extrude\("wastewater_.*$/gm)){
    const [name,outer,,holes]=JSON.parse('['+m[0].slice(8,m[0].lastIndexOf(')'))+']');
    const id=name.slice('wastewater_'.length,name.lastIndexOf('_'));
    assert.equal(features[id][3],'wastewater');
    if(!plans.has(id))plans.set(id,[]);
    plans.get(id).push([outer,...holes]);
  }
  if(!js.includes('defra_'))continue;
  const sources=attributes(js,'sources');
  for(const [name,x,y] of attributes(js,'sites')){
    const id=name.slice(name.indexOf('_')+1,name.lastIndexOf('_'));
    if(!id.startsWith('defra_'))continue;
    assert(!points.has(id),id);
    assert.equal(sources[id][0],features[id][4]);
    assert.equal(name.split('_')[0],records[id].type);
    assert(Math.hypot(features[id][0]-x,features[id][1]-y)<.001);
    points.set(id,{x,y,tile:square.id});
  }
}
assert.deepEqual([...points.keys()].sort(),ids);
assert.equal(plans.size,95);
function distance(p,rings){
  let inside=false,best=Infinity;
  for(const ring of rings){
    let [a,b]=ring[ring.length-1];
    for(const [x,y] of ring){
      const east=x-a,north=y-b;
      if((y>p.y)!==(b>p.y)&&p.x<a+east*(p.y-b)/north)inside=!inside;
      const length2=east*east+north*north;
      const t=length2?Math.max(0,Math.min(1,((p.x-a)*east+(p.y-b)*north)/length2)):0;
      best=Math.min(best,Math.hypot(p.x-a-t*east,p.y-b-t*north));
      a=x;b=y;
    }
  }
  return inside?0:best;
}
const totals={pairs:0,catchment:0,enclosed:0,within25:0,review:0,ties:0};
const linked=new Set();
for(const id of ids){
  const r=records[id],f=features[id],p=points.get(id);
  assert.equal(r.id,id.slice(6));
  assert.equal(r.type,f[3]);
  assert.equal(typeof r.inCatchment,'boolean');
  assert(Math.hypot(p.x+380000-r.E,p.y+170000-r.N)<.001);
  const other=records['defra_'+r.partner];
  assert(r.partnerAvailable&&other&&other.partner===r.id&&other.plant===r.plant);
  assert.equal(r.inCatchment,other.inCatchment);
  assert.notEqual(other.type,r.type);
  if(r.type==='outfall')continue;
  assert.equal(r.plant,r.id);
  totals.pairs++;
  if(r.inCatchment)totals.catchment++;
  const list=[...plans].map(([key,parts])=>[key,Math.min(...parts.map(shape=>distance(p,shape)))]);
  const d=Math.min(...list.map(x=>x[1]));
  const candidates=list.filter(x=>x[1]<=d+.010001).map(x=>x[0]).sort();
  assert.deepEqual([...r.outline.sources].sort(),candidates,id);
  assert.equal(r.outline.inside,d<1e-6);
  assert(Math.abs(r.outline.metres-d)<.0051,id);
  for(const key of candidates){
    assert.equal(byOutline[key],id);
    linked.add(key);
  }
  if(candidates.length>1)totals.ties++;
  if(r.outline.inside)totals.enclosed++;
  else if(d<=25)totals.within25++;
  else totals.review++;
}
assert.deepEqual(Object.keys(byOutline).sort(),[...linked].sort());
assert.deepEqual(totals,{pairs:38,catchment:32,enclosed:15,within25:14,review:9,ties:1});
function csv(name){
  const lines=read('docs/report-'+name+'.csv','utf8').trimEnd().split(/\r?\n/);
  const fields=lines.shift().split(',');
  return lines.map(line=>{
    const values=[],rx=/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g;
    for(const part of line.matchAll(rx))values.push(part[1]===undefined?part[2]:part[1].replaceAll('""','"'));
    assert.equal(values.length,fields.length);
    return Object.fromEntries(fields.map((k,i)=>[k,values[i]]));
  });
}
const coords=csv('coordinates'),pairs=csv('pairs');
assert.deepEqual(coords.map(x=>'defra_'+x.code).sort(),ids);
for(const r of coords){
  const id='defra_'+r.code,item=records[id];
  for(const year of ['2022','2024']){
    assert.equal(+r['easting_'+year],item.E);
    assert.equal(+r['northing_'+year],item.N);
  }
  assert.equal(r.grid,points.get(id).tile);
  assert.equal(r.plant,item.plant);assert.equal(r.partner,item.partner);
  assert.equal(+r.inCatchment,Number(item.inCatchment));
}
assert.deepEqual(pairs.map(x=>'defra_'+x.plant).sort(),ids.filter(k=>records[k].type==='facility'));
for(const r of pairs){
  const p=records['defra_'+r.plant],outlet=records['defra_'+r.outlet];
  assert.equal(p.partner,outlet.id);
  assert.equal(p.plantName,r.name);assert.equal(outlet.reported,r.receiver);
  assert.equal(r.waterBody2022,outlet.waterBody);
  assert.equal(+r.distance_m,p.outline.metres);
  assert.equal(+r.inside,Number(p.outline.inside));
  assert.equal(+r.inCatchment,Number(p.inCatchment));
  assert.equal(r.plantTile,points.get('defra_'+r.plant).tile);
  assert.equal(r.outletTile,points.get('defra_'+r.outlet).tile);
  assert.deepEqual(r.outlines.split(' '),p.outline.sources);
}
console.log({locations:points.size,outlines:plans.size,...totals});
