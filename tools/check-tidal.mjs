// Run with the viewer and the matching atlas at the same root. No network needed.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {bankPatches,bankResult} from '../tidal-banks.js';
import {identify,updateLayers} from '../drape.js';
import {inAvonAtlas} from '../avon-source.js';
const sha=b=>createHash('sha256').update(b).digest('hex');
const status=JSON.parse(read('status.json'));
const cells=new Map(status.cells.map(c=>[c.id,c]));
const buf=gunzipSync(read(status.hydro.path));
assert.equal(sha(buf),status.hydro.sha);
assert.equal(buf.length,status.hydro.bytes);
const index=JSON.parse(buf);
assert.equal(Object.keys(index).length,35703);
function csv(name){
  const [head,...rows]=read('docs/'+name+'.csv','utf8').trim().split(/\r?\n/);
  const names=head.split(',');
  return rows.map(line=>{
    const values=line.split(',');
    assert.equal(values.length,names.length,name);
    return Object.fromEntries(names.map((s,i)=>[s,values[i]]));
  });
}
const table=csv('tidal-marks'),banks=csv('tidal-banks'),heights=csv('tidal-levels'),flights=csv('tidal-dates');
const by=new Map(table.map(r=>[r.tile+'/'+r.fragment,r]));
const newIDs=new Set(table.filter(r=>+r.new_id).map(r=>r.source));
assert.equal(newIDs.size,13);
assert.equal(by.size,40);
const local=[...cells.values()].filter(c=>c.coast&&!inAvonAtlas(c.coast.path));
assert.equal(local.length,4);
assert.equal(local.reduce((n,c)=>n+c.coast.bytes,0),19812);
const readCoast=c=>{
  const data=read(c.coast.path);
  assert.equal(data.length,c.coast.bytes);
  assert.equal(sha(data),c.coast.sha);
  return JSON.parse(data);
};
let shapes=0,paths=0;
for(const c of local){
  assert.equal(c.coast.path,'tidal/'+c.x+'_'+c.y+'.json');
  const o=readCoast(c);
  shapes+=o.shapes.length;paths+=o.paths.length;
  for(const [id] of [...o.shapes,...o.paths]){
    const key=c.id+'/'+id,row=by.get(key);
    assert(row);by.delete(key);
    const src=id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
    assert.equal(row.source,src);
    assert.equal(index[src][3],row.kind);
    assert.equal(index[src][5],o.sources[src][1]);
    assert.equal(index[src][6],o.sources[src][3]);
    if(row.layer==='foreshore')assert.equal(index[src][5],'Foreshore');
    else assert.equal(index[src][5],row.layer==='high'?'High Water Mark':'Low Water Mark');
  }
}
assert.deepEqual([by.size,shapes,paths],[0,13,27]);
for(const id of newIDs){
  const [e,n]=index[id];
  const key='b_'+(Math.floor(e/1000)+4)+'_'+(Math.floor(n/1000)+4);
  assert(table.some(r=>r.tile===key&&r.source===id&&Math.abs(r.e-e)<.01&&Math.abs(r.n-n)<.01));
}
const counted=read('docs/checks.csv','utf8').trim().split(/\r?\n/);
const column=counted.shift().split(',').indexOf('water_fragments');
assert.equal(counted.length,2624);
for(const line of counted){
  const a=line.split(',');
  assert.equal(+a[column],cells.get(a[0]).water,a[0]);
}
assert.equal(cells.get('b_-16_18').water,17);
const support=[...cells.values()].filter(c=>c.banks);
assert.equal(support.length,3);
const enabled=new Map();
globalThis.document={querySelector(s){return {checked:enabled.get(s.match(/value="([^"]+)"/)?.[1])!==false}}};
const area=p=>Math.abs(p.reduce((v,[x,y],i)=>{const [u,w]=p[(i+1)%p.length];return v+x*w-y*u},0))*.5;
const coverage=new Set();
const sides=[];
let squareMetres=0;
for(const c of support){
  const coast=readCoast(c),job={banks:c.banks,sha:c.realmSha,terrainSha:c.terrainSha,coast:c.coast};
  assert.equal(sha(read(c.realm)),job.sha);
  assert.equal(sha(gunzipSync(read(c.terrain))),job.terrainSha);
  const pieces=bankPatches(job,coast);
  assert(pieces.length);
  for(const key of ['sha','terrainSha','coast','banks'])assert.deepEqual(bankPatches({...job,[key]:undefined},coast),[]);
  assert.deepEqual(bankPatches(job,null),[]);
  const drape={banks:pieces,crossingFill:[],paths:coast.paths,shapes:coast.shapes,sites:[],sources:coast.sources};
  for(const p of pieces){
    const r=banks.find(a=>a.tile===c.id&&a.id===p.id);
    assert(r);
    coverage.add(c.id+'/'+p.id);
    assert.deepEqual(p.marks,[r.preceding,r.following,r.high,r.low]);
    assert.deepEqual(p.axes,r.axes.split('|'));
    assert.equal(index[p.bridge][3],'bridge');
    assert.equal(r.bridge,p.bridge);
    for(const a of p.axes)assert.equal(index[a][3],'bridge');
    assert.equal(index[r.preceding][3],'foreshore');
    assert.equal(index[r.following][3],'foreshore');
    assert.equal(index[r.high][5],'High Water Mark');
    assert.equal(index[r.low][5],'Low Water Mark');
    const measure=area(p.ring);squareMetres+=measure;
    assert(Math.abs(measure-r.area_m2)<.0001);
    for(const [x,y] of p.ring){
      assert(x>=(c.x-4)*1000&&x<=(c.x-3)*1000);
      assert(y>=(c.y-4)*1000&&y<=(c.y-3)*1000);
    }
    if(p.id==='fit_bank_avonmouth_east')sides.push(p.ring.filter(([x])=>x===-28000).map(([,y])=>y).sort());
    const hits=()=>identify(drape,r.easting-380000,r.northing-170000,.01).filter(h=>h.code===p.id);
    enabled.clear();updateLayers();
    assert.deepEqual(hits(),[bankResult(p)]);
    for(const name of ['foreshore','banks']){
      enabled.set(name,false);updateLayers();assert.equal(hits().length,0);
      enabled.set(name,true);updateLayers();assert.equal(hits().length,1);
    }
  }
}
assert.equal(coverage.size,5);assert.equal(banks.length,5);
assert(Math.abs(squareMetres-3503.1621)<.0003);
assert.equal(sides.length,2);assert.equal(sides[0].length,2);assert.deepEqual(sides[0],sides[1]);
const part=heights.filter(r=>r.feature==='mapped foreshore');
assert.equal(part.reduce((n,r)=>n+(+r.paired),0),39657);
const clifton=heights.find(r=>r.tile==='b_-20_7'&&r.feature==='inferred banks');
assert.deepEqual([+clifton.paired,+clifton.input_over2,+clifton.input_median_m,+clifton.close_over2,clifton.close_class],[1024,392,1.28,390,'review']);
for(const row of heights){
  const flightsHere=flights.filter(r=>r.tile===row.tile&&r.feature===row.feature);
  assert.equal(flightsHere.reduce((m,f)=>m+Number(f.n),0),+row.paired);
  for(const f of flightsHere)assert(+f.days>=180&&f.national_id!==f.archived_id);
  if(+row.sample)assert(+row.mesh2_maximum_m<=.25001);
}
const earlier=csv('clifton-surveys').filter(r=>r.area==='both');
assert.equal(earlier.length,5);
assert.equal(+earlier.find(r=>r.start==='2021-09-21').composite_exact,1024);
const ref=earlier.find(r=>r.start==='2019-01-17');
assert.equal(+ref.composite_higher2,392);
assert.equal(+ref.composite_lower2,0);
console.log({shapes,paths,newSources:newIDs.size,pairedMapped:39657,inferredPieces:coverage.size,squareMetres,sharedEdge:sides[0]});
