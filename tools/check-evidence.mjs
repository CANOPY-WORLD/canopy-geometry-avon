// Run from the repository root. This audits coverage and survey reports. It
// does not recreate the estimates or replace the original survey measurements.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const file=path=>readFileSync(path);
const sha=b=>createHash('sha256').update(b).digest('hex');
const meta=JSON.parse(file('status.json'));
const info=meta.hydro.checks, raw=file(info.path);
assert.equal(raw.length,info.bytes);assert.equal(sha(raw),info.sha);
assert(file('sources.html').toString().includes(info.sha));
const {records,sources}=JSON.parse(raw);
const index=JSON.parse(gunzipSync(file(meta.hydro.path)));
const active=new Set(),seen=new Set();
const graph=meta.hydro.flow,flowData=file(graph.path),flow=JSON.parse(flowData);
assert.equal(flowData.length,graph.bytes);assert.equal(sha(flowData),graph.sha);
assert.equal(Object.keys(flow).length,graph.links);
const endpoints=new Map(),directions=new Map(),nodes=new Map();
let visibleEndpoints=0;
const report={estimates:0,displayed:0,planOnly:0,primary:{},archived:0,atLeastOneSufficientPair:0,anyPairOverLimit:0,pointCloudControls:0};
const validDigest=/^[a-f0-9]{64}$/;
const time=s=>Date.parse(s+'T00:00:00Z');
function status(s,n){
  assert(Number.isInteger(n)&&n>0&&Number.isInteger(s.valid)&&s.valid>=0&&s.valid<=n);
  if(!s.valid)return 'absent';
  assert(Number.isFinite(s.median_abs_m)&&s.median_abs_m>=0);
  assert(Number.isInteger(s.gt2m)&&s.gt2m>=0&&s.gt2m<=s.valid);
  assert(Math.abs(s.gt2m_pct-s.gt2m/s.valid*100)<.000501);
  if(s.valid<8||s.valid<.8*n)return 'limited';
  return s.median_abs_m>1||s.gt2m_pct>25?'review':'compatible';
}
for(const c of meta.cells){
  if(!c.realm)continue;
  assert.equal(sha(file(c.realm)),c.realmSha);
  const {decks,paths}=await import('../'+c.realm);
  for(const [key,coords]of paths){
    if(!/^(?:centreline|connector)_/.test(key))continue;
    const id=key.slice(key.indexOf('_')+1,key.lastIndexOf('_'));
    if(!endpoints.has(id))endpoints.set(id,new Set());
    for(const pt of [coords[0],coords.at(-1)])endpoints.get(id).add(JSON.stringify(pt));
    const old=directions.get(id)||0;
    const length=coords.slice(1).reduce((s,[x,y],i)=>s+Math.hypot(x-coords[i][0],y-coords[i][1]),0);
    directions.set(id,old+length);
  }
  for(const [id,,,,note,edgeDepth] of decks){
    assert(Number.isFinite(edgeDepth)&&edgeDepth>0&&edgeDepth<=.45);
    const g=records[id].ground;
    assert.equal(g.edgeDepth,edgeDepth);
    assert(edgeDepth<g.min&&edgeDepth<g.meshMin&&(!g.wetPixelCount||edgeDepth<g.wetPixelMin));
    assert.equal(records[id]?.display,'span',id);
    assert.deepEqual(note,index[id][7],id);
    active.add(id);
  }
}
for(const [id,test] of Object.entries(records)){
  const entry=index[id];
  assert.equal(entry[3],'bridge');
  assert.equal(test.height,'inferred');
  assert.equal(test.display,active.has(id)?'span':'plan',id);
  const terrain=test.ground;
  assert.equal(terrain.reason==='above ground',active.has(id));
  if(active.has(id)){
    assert(terrain.checks>0&&terrain.median>=.1&&terrain.min>=.005);
    report.displayed++;
  }else report.planOnly++;
  const primary=test.primary;
  assert.equal(status(primary,primary.n),test.status,id);
  assert.deepEqual(entry[7],[test.status,primary.valid,primary.n,primary.median_abs_m,primary.gt2m,active.has(id)]);
  report.estimates++;report.primary[test.status]=(report.primary[test.status]||0)+1;
  assert.equal(test.other.filter(a=>a.points).length,1,id);
  let useful=false,review=false;
  for(const row of [primary,...test.other]){
    status(row,row.n);
    assert.equal(row.n,primary.n,id);
    if(row.valid)assert(row.records.length);
    if(row.valid)assert(row.p95_m>=row.median_abs_m);
    for(const key of row.records){
      assert(Object.hasOwn(sources,key));
      const s=sources[key];seen.add(key);
      assert(validDigest.test(s.sha256)&&s.survey&&s.file);
      assert(time(s.start)<=time(s.end));
      assert.equal(new URL(s.url).origin,'https://environment.data.gov.uk');
    }
    if(row===primary)continue;
    const p=row.coincident;
    if(!p){
      assert(row.records.every(k=>k.endsWith('/points-all')));
      const pts=row.points;
      assert.equal(status(row,row.n),pts.status);
      assert(pts.radius_m>=.75&&pts.radius_m<=3);
      for(const count of [pts.returns,pts.withheld,pts.unmatched_tail])assert(Number.isSafeInteger(count)&&count>=0);
      assert(pts.returns>=row.valid);
      assert.deepEqual([...new Set(row.records.map(k=>sources[k].survey))].sort(),pts.blocks);
      assert(row.records.every(k=>sources[k].method==='Discrete returns'));
      report.pointCloudControls++;
      continue;
    }
    report.archived++;
    assert(p.project!==p.nationalProject&&p.days>=180);
    const national=primary.records.map(k=>sources[k]).find(s=>s.survey===p.nationalProject);
    assert(national,id+' missing survey identity');
    for(const key of row.records){
      const s=sources[key];
      assert.equal(s.survey,p.project);
      const days=Math.max(time(s.start)-time(national.end),time(national.start)-time(s.end))/86400000;
      assert.equal(days,p.days,id);
    }
    const n=p.prior.valid;
    assert(n<=row.valid&&n<=primary.valid);
    assert.equal(n,p.primary.valid);assert.equal(n,p.change.valid);
    const outcomes=[p.prior,p.primary,p.change].map(r=>status(r,primary.n));
    const grade=['absent','limited'].includes(outcomes[0])?'limited':outcomes.slice(0,2).includes('review')?'review':'both in range';
    assert.equal(p.comparison,grade);
    if(grade!=='limited')useful=true;
    if(grade==='review')review=true;
  }
  if(useful)report.atLeastOneSufficientPair++;
  if(review)report.anyPairOverLimit++;
}
assert.equal(seen.size,Object.keys(sources).length);
for(const [id,r] of Object.entries(index))if(r[7]?.length)assert(Object.hasOwn(records,id));
assert.equal(report.displayed,active.size);
console.log(JSON.stringify(report));
const pub=meta.hydro.reported;
assert.equal(pub.publisher,'Defra');assert.equal(pub.at,'2022-12-31');assert(validDigest.test(pub.sha256));
assert.deepEqual([...endpoints.keys()].sort(),Object.keys(flow).sort());
for(const [k,e] of Object.entries(flow)){
  assert.equal(e.direction,'in direction');assert.equal(typeof e.complete,'boolean');
  assert.equal(index[k][3],k.startsWith('or_')?'centreline':'connector');
  assert(e.lengthMetres>0&&Number.isFinite(e.lengthMetres));
  if(e.complete){
    assert(e.start&&e.end);
    assert(Math.abs(directions.get(k)-e.lengthMetres)<.08+endpoints.get(k).size*.009,k+' length');
  }
  for(const [key,point]of [[e.head,e.start],[e.tail,e.end]]){
    assert(key);
    if(point===null)continue;
    assert(point.length===2&&point.every(Number.isFinite));
    assert(endpoints.get(k).has(JSON.stringify(point)),k);
    if(nodes.has(key))assert.deepEqual(nodes.get(key),point,key);
    nodes.set(key,point);visibleEndpoints++;
  }
}
console.log('Network',graph.links,'source links,',visibleEndpoints,'visible endpoints,',nodes.size,'nodes');
const sites=Object.entries(pub.records);
let partners=0;
for(const [id,r]of sites){
  const a=index[id];
  assert.equal(id,'defra_'+r.id);
  assert(['facility','outfall'].includes(r.type));
  assert.equal(a[3],r.type);
  assert(Math.abs(a[0]+380000-r.E)<.011&&Math.abs(a[1]+170000-r.N)<.011);
  if(r.type==='facility')assert.equal(r.id,r.plant);
  else{
    assert(r.nearby.length>=1);
    assert.equal(new Set(r.nearby.map(a=>a.id)).size,r.nearby.length);
    let previous=0;
    for(const link of r.nearby){
      assert(/^or_[0-9a-f]{32}$/.test(link.id)&&typeof link.available==='boolean');
      if(link.available)assert(Object.hasOwn(flow,link.id));
      assert(Number.isFinite(link.metres)&&link.metres>=previous&&link.metres<=r.nearby[0].metres+10.02);
      previous=link.metres;
    }
  }
  const other=pub.records['defra_'+r.partner];
  assert.equal(Boolean(other),r.partnerAvailable);
  if(other){
    assert.equal(other.plant,r.plant);assert.equal(other.partner,r.id);
    assert.notEqual(other.type,r.type);partners++;
  }
}
assert.equal(sites.length,Object.keys(index).filter(k=>k.startsWith('defra_')).length);
console.log('Defra reporting locations checked',sites.length,'mutual links',partners/2);
const catalogue={eachannel:['Open Channel'],eaculvert:['Simple Culvert','Complex Culvert'],eagate:['Control Gate'],eabarrier:['Weir','In Channel Stoplogs'],eafish:['Fish Pass'],eaoutlet:['Outfall']};
const inventory={};
for(const [key,v] of Object.entries(index)){
  const [x,y,h,layer,name,style,ver]=v;
  if(!key.startsWith('ea_')){assert(!Object.hasOwn(catalogue,layer));continue}
  assert(/^ea_\d+$/.test(key));
  assert(catalogue[layer]?.includes(style));
  assert([x,y,h].every(Number.isFinite));assert.equal(ver,0);assert.equal(typeof name,'string');
  assert(!Object.hasOwn(pub.records,key));
  inventory[style]=(inventory[style]||0)+1;
}
console.log('EA inventory',inventory);

for(const [id,v] of Object.entries(meta.hydro.pondChecks)){
  assert(Object.hasOwn(index,id)&&index[id][3]==='pond',id);
  const [n,p05,p50,p95]=v;
  assert.equal(v.length,4);assert(v.every(Number.isFinite));
  assert(Number.isSafeInteger(n)&&n>=64&&p05<=p50&&p50<=p95&&p95-p05>2);
}
console.log('Standing water with varying terrain',Object.keys(meta.hydro.pondChecks).length);
const traces=meta.hydro.traces;
assert.equal(Object.keys(index).filter(k=>k.startsWith('fit_')).length,Object.keys(traces).length);
if(meta.phase>0)assert.equal(Object.keys(traces).length,18);
for(const [id,t] of Object.entries(traces)){
  assert(/^fit_[0-9a-f]{32}$/.test(id)&&t.inferred);
  assert.equal(index[id][3],'trace');
  assert.equal(t.original,'or_'+id.slice(4));
  assert.equal(t.originalAvailable,Object.hasOwn(index,t.original));
  if(t.originalAvailable)assert.equal(index[t.original][3],'centreline');
  assert(t.sourceWater.length&&t.sourceWater.every(k=>/^os_[0-9a-f]{32}$/.test(k)));
  assert(t.protected.every(k=>/^(?:ea_\d+|osm_[nrw]\d+)$/.test(k)));
  assert(t.medianChange>=0&&t.maxChange<=9&&t.medianChange<=t.maxChange);
  assert(t.metreStations>0&&t.afterPercent>=t.beforePercent&&t.afterPercent<=100);
}
console.log('Estimated brook centres',Object.keys(traces).length);
