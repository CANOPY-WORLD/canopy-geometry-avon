// Run from the web tree. Checks the published tables and viewer registration, independently of raw flight files.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {registerCatalogue} from '../landmarks.js';

const sha=a=>createHash('sha256').update(a).digest('hex');
const sum=(a,k)=>a.reduce((s,p)=>s+Number(p[k]),0);
const csv=name=>{
  const [keys,...lines]=read('docs/severn-'+name+'.csv','utf8').trim().split(/\r?\n/).map(r=>r.split(','));
  return lines.map(r=>{
    assert.equal(r.length,keys.length);
    return Object.fromEntries(keys.map((k,i)=>[k,r[i]]));
  });
};
const cat=JSON.parse(read('landmarks.json')),meta=JSON.parse(read('status.json'));
const models=cat.landmarks.filter(m=>m.fromPlace);
assert.deepEqual(models.map(m=>m.key),['severn_m4','severn_m48','wye_bridge']);
const checks=csv('checks'),profiles=csv('profiles'),assets=csv('surveys');
const dates=new Set(),members=new Set();
for(const r of assets){
  const k=r.route+' '+r.product+' '+r.memberSHA256;
  assert(!members.has(k)); members.add(k);
  dates.add([r.route,r.product,r.date].join('/'));
  assert.match(r.memberSHA256,/^[0-9a-f]{64}$/);
  const u=new URL(r.url);
  assert.equal(u.protocol,'https:');
  assert(['environment.data.gov.uk','dmwproductionblob.blob.core.windows.net','lle.blob.core.windows.net'].includes(u.hostname));
  if(r.downloadSHA256)assert.match(r.downloadSHA256,/^[0-9a-f]{64}$/);
  else assert.equal(u.hostname,'lle.blob.core.windows.net');
}
const index=new Map(meta.cells.map(c=>[c.id,c]));
const isolated={landmarks:models.map(m=>meta.landmarks.find(p=>p.id===m.key)),cells:[]};
const marked=new Set(),tiles=new Set(),claimed=new Set(),checksums=new Map();
let towerCount=0,flaggedGantry=0,missing=0,points=0,seams=0;
for(const m of models){
  const key=m.key,route=key==='severn_m4'?'m4':'m48';
  const rows=checks.filter(t=>t.model===key),series=profiles.filter(t=>t.model===key);
  assert.deepEqual(new Set(rows.map(t=>t.tile)),new Set(m.geometryTiles));
  assert(!m.hide.length&&m.category==='bridge'&&m.alias.length>=2);
  assert.equal(m.proof.path,'landmarks/'+key+'/evidence.json');
  const raw=read(m.proof.path),doc=JSON.parse(raw),scene=read('landmarks/'+key+'/scene.js');
  assert.equal(raw.length,m.proof.bytes);assert.equal(sha(raw),m.proof.sha);
  assert.equal(scene.length,m.bytes);assert.equal(sha(scene),m.sha);
  assert.equal(doc.key,key);assert.equal(doc.sha,m.sha);
  assert.equal(doc.degenerate,0);assert(doc.verticesChecked>0&&m.parts<50000);
  const c=doc.checks,p=c.road.pavementChecks;
  if(key==='severn_m4')assert.equal(doc.components.stays,240);
  else {
    assert.equal(c.moduleJoin.samples,1151);assert(c.moduleJoin.maxDelta<0.001);
    if(key==='severn_m48')assert.equal(doc.components.hangers,340);
    else assert.equal(doc.components.stays,8);
  }
  assert.equal(p.holes,0);assert(p.maximumQuarterMetreStep<=.01);
  points+=p.samples;seams+=p.boundaries.length;
  for(const v of p.boundaries)assert(m.geometryTiles.includes(v.left)&&m.geometryTiles.includes(v.right)&&v.step<.01);
  for(const k of ['2','4','10','20'])assert.equal(c.terrain.heights[k].clippedTotal,0);
  assert.deepEqual(c.terrain.contact,Array(4).fill(c.terrain.bearings));
  for(const control of c.controls){
    assert(control.paired&&control.pair.length===2);
    assert(Math.abs(Date.parse(control.pair[1].date)-Date.parse(control.pair[0].date))>=180*86400000);
    for(const r of control.pair)assert(dates.has(route+'/points/'+r.date));
    if(control.kind==='tower'){towerCount++;assert(control.error<=2);}
    else if(control.error>2){flaggedGantry++;assert.equal(m.check.peak,'review');}
  }
  let prev=-Infinity;
  for(const q of series){
    assert(+q.s>prev&&(+q.s-prev<=5.001||prev===-Infinity));prev=+q.s;
    assert([q.E,q.N,q.compiled].every(t=>t!==''&&Number.isFinite(+t)));
    const id='b_'+Math.floor((+q.E-376000)/1000)+'_'+Math.floor((+q.N-166000)/1000);
    assert.equal(q.tile,id);assert(m.geometryTiles.includes(id));
    if(q.inferred){
      missing++;assert(['overhead gantry','tower crossbeam'].includes(q.inferred));
      assert.equal(q.maxAbs+q.fit+q.test,'');
    }else{
      for(const z of [q.fit,q.test]){
        assert(dates.has([route,z.endsWith('_LAZ')?'points':'grid',z.slice(0,10)].join('/')),z);
      }
      assert(Math.abs(Date.parse(q.test.slice(0,10))-Date.parse(q.fit.slice(0,10)))>=180*86400000);
      assert(q.maxAbs!==''&&+q.maxAbs>=0&&+q.maxAbs<=.25);
    }
  }
  assert.equal(sum(rows,'upper'),c.surface.footprint);
  assert.equal(sum(rows,'paired'),c.surface.paired.n);
  assert.equal(sum(rows,'over2'),c.surface.paired.over2);
  assert.equal(series.length,c.road.total);assert.equal(sum(rows,'roadPaired'),c.road.paired.n);
  assert(c.surface.paired.median<=1&&c.surface.paired.percent<=25);
  const allPlans=new Set();
  for(const t of rows){
    const tile=t.tile,asset=index.get(tile),a=c.surface.byTile[tile],b=c.road.byTile[tile];
    const pair=m.footprint[tile];
    assert.deepEqual(pair,[asset.terrainSha,asset.realmSha]);
    if(!tiles.has(tile)){
      tiles.add(tile);isolated.cells.push(asset);
      const realm=read(asset.realm),ground=read(asset.terrain);
      assert.equal(sha(realm),pair[1]);assert([sha(ground),sha(gunzipSync(ground))].includes(pair[0]));
      checksums.set(tile,[...realm.toString().matchAll(/(?:^extrude\(|\[)"[a-z0-9]+_((?:way|osm)_w\d+)_\d+"/gm)].map(m=>m[1]));
    }
    for(const ref of checksums.get(tile))allPlans.add(ref);
    for(const k of ['median','p95','over2'])assert.equal(+t[k],a[k]);
    assert.equal(+t.paired,a.n);assert.equal(+t.maximum,a.max);assert.equal(+t.pct,a.percent);
    assert.equal(+t.upper,a.total);assert.equal(t.screen,a.state);
    assert.equal(t.screen,+t.median<=1&&+t.pct<=25?'within':'review');
    if(t.screen==='review'){
      marked.add(tile);assert.equal(c.multilevel.tile,tile);assert.equal(c.multilevel.raster.over2,a.over2);
      for(const p of Object.values(c.multilevel.paired))assert.equal(p.matchingPixels+p.missing,a.total);
    }
    const subset=series.filter(r=>r.tile===tile),ok=subset.filter(r=>!r.inferred);
    assert.equal(+t.roadSections,subset.length);assert.equal(+t.roadPaired,ok.length);
    assert.equal(+t.roadPaired,b.n);assert.equal(+t.roadMedian,b.median);
    assert.equal(+t.roadMax,Math.max(...ok.map(r=>+r.maxAbs)));
  }
  for(const id of m.plan){
    assert(allPlans.has(id),id);assert(!claimed.has(id));claimed.add(id);
    assert(doc.mappedWays.includes(id.replace(/^way_/,'osm_')));
  }
  for(const [layer,rings,refs] of m.channel){
    assert(['tidal','foreshore'].includes(layer)&&refs.length&&rings.length);
    assert(rings.every(r=>r.length>=3&&r.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y))));
    for(const r of refs)assert.match(r,/^os_[0-9a-f]{32}$/);
  }
}
// Exercise the actual viewer registration against each possible broken source on either shore.
const test=({tile,field}={})=>{
  const trial=structuredClone(isolated),claims=new Map();
  if(tile)trial.cells.find(p=>p.id===tile)[field]='stale';
  const registered=registerCatalogue(trial,claims,{landmarks:models,tiles:cat.tiles});
  assert.equal(claims.size,0);
  for(const m of models){
    const valid=!m.geometryTiles.includes(tile);
    assert.equal(registered.has(m.key),valid);
    const entry=trial.landmarks.find(p=>p.id===m.key);
    assert.equal(entry.place,!valid);
    if(valid)assert.deepEqual(entry.plan,m.plan);
  }
};
test();
for(const tile of tiles)for(const field of ['terrainSha','realmSha'])test({tile,field});
assert.deepEqual([profiles.length,missing,points,towerCount,flaggedGantry,claimed.size,tiles.size,checks.length],[1627,8,748742,10,3,32,13,14]);
assert.deepEqual([...marked],['b_-24_19']);
console.log({modules:models.length,tiles:tiles.size,plans:claimed.size,staleSourceTests:tiles.size*2,surveys:assets.length,sections:profiles.length,missing,points,seams,towerCount,flaggedGantry,review:[...marked]});
