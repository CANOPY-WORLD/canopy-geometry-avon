// Verify the delivered files independently of the raw survey downloads.
import {createHash} from 'node:crypto';
import {readFileSync,statSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {readField,terrainMesh} from '../terrain.js';
import {readRelief} from '../relief.js';

import {initialRelief} from '../source.js';
const meta=JSON.parse(readFileSync('status.json'));
assert.deepEqual(initialRelief,meta.relief);
const info=JSON.parse(readFileSync('terrain.json'));
const summary=new Map(info.cells.map(c=>[c.tile,c]));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const far=gunzipSync(readFileSync(meta.relief.path));
assert.equal(far.length,meta.relief.bytes);
assert.equal(hash(far),meta.relief.sha);
const overview=readRelief(far.buffer.slice(far.byteOffset,far.byteOffset+far.byteLength),meta);
let matchingVertices=0;
const mesh=process.argv.includes('--meshes');
const hydro=gunzipSync(readFileSync(meta.hydro.path));
assert.equal(hydro.length,meta.hydro.bytes);
assert.equal(hash(hydro),meta.hydro.sha);
const records=JSON.parse(hydro);
const sources=new Set(),edges=new Map(),seen=new Set();
let seams=0,triangles=0,spans=0;
assert.equal(summary.size,meta.active);
const allCells=meta.cells;
assert.equal(allCells.length,meta.indexed);assert.equal(meta.indexed,2394+241);
assert.equal(meta.estuary,241);
assert.equal(meta.active,2383+241);
assert.equal(allCells.filter(c=>c.estuary).length,meta.estuary);
assert.equal(new Set(allCells.map(c=>c.id)).size,meta.indexed);
for(const field of ['inside','preview','terrainDelivered','inPhaseOne'])assert(allCells.every(c=>typeof c[field]==='boolean'));
assert.equal(allCells.filter(c=>c.inside).length,meta.project);
assert.equal(allCells.filter(c=>c.terrainDelivered).length,meta.active);
assert.equal(allCells.filter(c=>!c.inside&&!c.estuary).length,meta.referenceOnly);
assert.equal(allCells.filter(c=>c.inside&&!c.terrainDelivered).length,meta.pending);
assert.equal(meta.project,2383);assert.equal(meta.referenceOnly,11);
assert.equal(allCells.filter(c=>c.inside&&c.preview).length,2317);
assert.equal(allCells.filter(c=>c.inside&&!c.preview).length,66);
assert.equal(allCells.filter(c=>c.inPhaseOne).length,520);
assert.equal(allCells.filter(c=>c.inPhaseOne&&c.preview).length,501);
const stageOne=readFileSync('docs/phase1.csv','utf8').trim().split(/\r?\n/).slice(1);
const changed=readFileSync('docs/boundary-diff.csv','utf8').trim().split(/\r?\n/).slice(1);
assert.deepEqual(stageOne.map(x=>x.split(',')[0]).sort(),allCells.filter(c=>c.inPhaseOne).map(c=>c.id).sort());
assert.deepEqual(changed.map(x=>x.split(',')[0]).sort(),allCells.filter(c=>c.inside!==c.preview).map(c=>c.id).sort());
assert.equal(stageOne.reduce((s,v)=>s+Number(v.split(',')[5]),0),517886250);
assert.equal(changed.reduce((s,v)=>s+Number(v.split(',')[2]),0),45226875);
const checks=readFileSync('docs/checks.csv','utf8').trim().split(/\r?\n/);
const fields=checks.shift().split(',');
const reports=new Map(checks.map(row=>{
  const values=row.split(',');
  const record=Object.fromEntries(fields.map((k,i)=>[k,values[i]]));
  return [record.tile,record];
}));
assert.equal(reports.size,meta.active);
for(const c of allCells){
  assert.equal(!!c.survey,c.terrainDelivered,c.id);
  if(c.survey){
    const x=c.survey,a=reports.get(c.id);
    assert.equal(x.n,+a.survey_samples);
    if(x.n){
      assert.equal(x.median,+a.median_abs_m);
      assert.equal(x.pct,+a.over_2m_pct);
      assert.equal(x.dateOnly,+a.pairs_by_dates);
      assert.equal(x.n,x.dateOnly+(+a.pairs_with_project_ids));
      assert.equal(Boolean(x.review),x.median>1||x.pct>25);
      assert.equal(Boolean(x.review),a.comparison==='review');
      assert(Math.abs(x.over2m/x.n*100-x.pct)<.00006);
      if(x.review)assert(x.wood+x.quarry<=x.over2m&&a.confidence_note);
    }else assert(a.confidence_note&&a.comparison==='no common independent observation');
  }
  assert.equal(c.terrainDelivered,Boolean(c.terrain&&c.realm),c.id);
  assert.equal(c.terrainDelivered,c.status!=='reference');
  if(c.estuary)assert(c.terrainDelivered&&!c.preview&&!c.inside&&!c.inPhaseOne);
  else if(!c.inside)assert(c.preview&&!c.terrainDelivered&&!c.inPhaseOne);
  if(meta.phase===1)assert.equal(c.terrainDelivered,c.inPhaseOne);
  if(meta.phase===2)assert.equal(c.terrainDelivered,Boolean(c.inside||c.estuary));
}
console.log('Project',meta.project,'delivered',meta.active,'pending',meta.pending,'reference only',meta.referenceOnly);
for(const c of meta.cells){
  if(c.status==='reference'){
    assert(!c.terrain&&!c.realm);continue;
  }
  assert.equal(c.id,'b_'+c.x+'_'+c.y);
  assert(!seen.has(c.id));seen.add(c.id);
  const doc=summary.get(c.id);
  assert(doc&&doc.sheets.length);
  for(const key of doc.sheets)assert(info.sources[key.split(':')[0]],key);
  assert.equal(hash(readFileSync(c.realm)),c.realmSha);
  assert.equal(doc.realm,c.realmSha);
  assert(statSync(c.realm).size<=8*1024*1024);
  const mod=await import('../'+c.realm);
  const used=new Set();
  let coast;
  if(c.coast){
    const data=readFileSync(c.coast.path);
    assert.equal(data.length,c.coast.bytes);assert.equal(hash(data),c.coast.sha);
    coast=JSON.parse(data);
  }
  const catalogue={...mod.sources,...coast?.sources};
  function visit(id){
    assert(!used.has(id),id);used.add(id);
    const s=id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
    if(/^(?:way|area)_[wr]\d+$/.test(s)){
      assert(Object.hasOwn(mod.parcels,s));
      return;
    }
    assert(Object.hasOwn(catalogue,s));
    if(!id.startsWith('wood_')){assert(Object.hasOwn(records,s));sources.add(s)}
  }
  mod.default({group:()=>null,box:()=>({at:()=>null}),extrude:visit});
  for(const [id] of [...mod.paths,...mod.sites,...mod.routes])visit(id);
  if(coast)for(const [id]of [...coast.paths,...coast.shapes]){
    assert(/^(tideedge|foreshore)_/.test(id));visit(id);
  }
  for(const [id,coords,indices] of mod.decks){
    assert(Object.hasOwn(mod.sources,id));
    assert(coords.length%3===0&&indices.length%3===0&&coords.every(Number.isFinite));
    assert(indices.every(i=>Number.isInteger(i)&&i>=0&&i<coords.length/3));
    spans++;
  }
  const zipped=readFileSync(c.terrain),raw=gunzipSync(zipped);
  assert.equal(zipped.length,doc.size);assert.equal(hash(zipped),doc.fileSha);
  assert.equal(raw.length,c.terrainBytes);assert.equal(hash(raw),c.terrainSha);
  assert.equal(doc.terrain,c.terrainSha);
  const field=readField(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  const {z,fine}=field;
  const height=(x,y)=>{
    const k=(y>>1)*501+(x>>1);
    return fine.get(y*1001+x)??(z[k]+z[k+(x&1)+501*(y&1)])/2;
  };
  for(let y=0;y<=1000;y+=50)for(let x=0;x<=1000;x+=50){
    const top=overview.altitude((c.x-4)*1000+x,(c.y-4)*1000+y,NaN);
    assert.equal(Math.round(top*20),height(x,y));
    matchingVertices++;
  }
  const light=Buffer.from(mod.edgeLight,'base64');
  assert.equal(light.length,2004);
  assert(light.every(x=>x>=110&&x<=248));
  const perimeter=[];
  for(const xy of [i=>[i,0],i=>[1000,i],i=>[i,1000],i=>[0,i]]){
    const a=new Int32Array(1001);
    for(let i=0;i<=1000;i++)a[i]=Math.round(10*height(...xy(i)));
    const off=501*([0,3,1,2][perimeter.length]);
    perimeter.push(hash(a)+hash(light.subarray(off,off+501)));
  }
  edges.set(c.id,perimeter);
  for(const [id,a,b] of [['b_'+(c.x-1)+'_'+c.y,3,1],['b_'+c.x+'_'+(c.y-1),0,2]]){
    if(edges.has(id)){assert.equal(perimeter[a],edges.get(id)[b],c.id+' / '+id);seams++}
  }
  assert(existsSync('districts/'+Math.floor(c.x/4)+'_'+Math.floor(c.y/4)+'.webp'));
  const cluster='atlas/'+(Math.floor(c.x/2)*2)+'_'+(Math.floor(c.y/2)*2)+'.js';
  assert((await import('../'+cluster)).default[c.x+'_'+c.y],c.id);
  // Optional delta-coded addresses on the 2 m grid, from SW to NE.
  if(mod.waterRelief){
    assert(Array.isArray(mod.waterRelief)&&mod.waterRelief.length>0);
    let index=-1;
    for(const v of mod.waterRelief){
      assert(Number.isSafeInteger(v)&&v>=9&&v<=2000007&&(v&7)!==0);
      index+=v>>>3;
      assert(index<250000);
    }
  }
  if(!mesh)continue;
  for(const spacing of [2,4,10,20]){
    const {position:v,index:t}=terrainMesh(field,spacing,mod.landings,mod.waterRelief);
    assert.equal(t.length/3,2*v.length/3-4002);
    let area=0;
    for(let i=0;i<t.length;i+=3){
      const a=t[i]*3,b=t[i+1]*3,k=t[i+2]*3;
      const cross=(v[b]-v[a])*(v[k+1]-v[a+1])-(v[b+1]-v[a+1])*(v[k]-v[a]);
      assert(cross>0,c.id);area+=cross;
    }
    assert.equal(area,2000000);
    triangles+=t.length/3;
  }
}
assert.equal(seen.size,summary.size);
assert.equal(seams,4618+471);
assert.equal(matchingVertices,2624*441);
assert.equal(sources.size,meta.hydro.count);
assert.deepEqual(new Set(Object.keys(records)),sources);
console.log({tiles:seen.size,matchingVertices,sourceObjects:sources.size,deckFragments:spans,seams,edgeSamples:1001*seams,shadeSamples:501*seams,triangles:mesh?triangles:'Use --meshes to check all four resolutions'});
