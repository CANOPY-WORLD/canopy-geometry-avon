// Run from the viewer root with the matched atlas data in place.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import assert from 'node:assert/strict';
import {bridgeWater,fittedWater,bridgeJoin,joinKey,joinPatches,joinRecord,paintJoins} from '../bridge-water.js';
import {terrainSource} from '../terrain.js';
import {openings} from '../openings.js';
import {fitBrook} from '../brook-cut.js';
const sha=b=>createHash('sha256').update(b).digest('hex');
const status=JSON.parse(read('status.json'));
const lines=read('docs/bridge-water.csv','utf8').trim().split('\n');
const names=lines.shift().split(',');
const review=lines.map(line=>{
  const data=line.split(',');
  assert.equal(data.length,names.length);
  return Object.fromEntries(data.map((v,i)=>[names[i],v]));
});
assert.equal(review.length,36);assert.equal(new Set(review.map(r=>r.way)).size,36);
const pairs=new Map(review.filter(r=>r.pair).map(r=>[r.pair,r]));
assert.equal(pairs.size,30);
const kept=review.filter(r=>r.action==='fit');
assert.equal(kept.length,7);
assert(kept.every(r=>!r.reason&&['P_10631','P_10652'].includes(r.later)&&r.earlier==='P_10393'));
assert.equal(kept.filter(r=>r.later==='P_10652').length,1);
assert(review.filter(r=>r.action==='retain').every(r=>r.reason));
assert.equal(fittedWater.length,kept.length);assert.equal(Object.keys(bridgeWater).length,6);
const total=(arr,key)=>arr.reduce((v,r)=>v+Number(r[key]),0);
for(const [data,n,over,ea,e] of [[[...pairs.values()],1551,338,1014,247],[kept,193,2,143,0]]){
  assert.equal(total(data,'n'),n);
  assert.equal(total(data,'over2'),over);
  assert.equal(total(data,'ea_n'),ea);
  assert.equal(total(data,'ea_over2'),e);
}
const area=ring=>Math.abs(ring.reduce((s,k,j)=>{
  const a=ring[(j+1)%ring.length],u=ring[0];
  return s+(k[0]-u[0])*(a[1]-u[1])-(k[1]-u[1])*(a[0]-u[0]);
},0))/2;
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const intersect=(a,b,pts)=>pts.some((d,i)=>{
 if(!i)return false;
 const c=pts[i-1];
 return turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0;
});
let prepared=0,branches=0,drawn=0,simulated=0,count=0;
for(const info of fittedWater){
  const record=kept.find(v=>v.way===info.id);
  const [n,over,median]=info.centres;
  assert(record&&record.tile===info.tile&&record.brook===info.brook);
  assert.deepEqual([n,over,median],[+record.n,+record.over2,+record.median_m]);
  assert(n&&median<=1&&over*4<=n);
  assert.deepEqual(info.axis,[+record.ea_n,+record.ea_over2,+record.ea_median_m,+record.ea_max_m]);
  assert(info.axis[1]===0&&info.axis[3]<1);
  assert(Math.abs(+record.area_m2-area(info.ring))<.00011);
  assert(Math.abs(+record.min_separation_m-info.separation)<.00011&&info.separation>.005);
  assert.equal(joinKey('Banks · '+info.label),info.id);
  assert.equal(bridgeJoin(info.id),info);
  assert.equal(joinRecord(info).code,'fit_water_'+info.id);
  assert.equal(info.close,record.modes==='close');
  assert.equal(info.ring.length,4);
  assert.equal(new Set(info.ring.map((p,i)=>Math.sign(turn(p,info.ring[(i+1)%4],info.xy)))).size,1);
}
for(const [tile,table]of Object.entries(bridgeWater)){
 const c=status.cells.find(j=>j.id===tile);
 const bytes=unzip(read(c.terrain));
 assert.equal(table.sha,sha(read(c.realm)));assert.equal(c.realmSha,table.sha);assert.equal(sha(bytes),table.terrainSha);assert.equal(c.terrainSha,table.terrainSha);
 const mod=await import('../'+c.realm);
 const line=new Map(mod.paths);
 for(const q of table.rows){
  const [u,v,w,z]=q.ring;
  for(const ref of q.refs.slice(2,4)){
   assert(intersect(u,z,line.get(ref))&&intersect(v,w,line.get(ref)),ref);
  }
  for(const pt of q.ring){
   assert(Math.abs(pt[0]-1000*c.x+3500)<500&&Math.abs(pt[1]-1000*c.y+3500)<500);
  }
  count++;
 }
 for(const spacing of [2,4,10,20]){
  const job={...c,key:'land:'+tile,spacing,sha:c.realmSha,brook:openings[tile]};
  const res=terrainSource(mod,new Uint8Array(bytes).buffer,job),d=res.drape;
  const test=()=>{
   const expected=table.rows.filter(q=>!q.close||d.brook?.id===q.id);
   const source=JSON.stringify([d.shapes,d.paths,d.decks,d.sources]);
   const installed=joinPatches(job,d);
   assert.deepEqual(installed,expected);
   assert.equal(source,JSON.stringify([d.shapes,d.paths,d.decks,d.sources]));
   for(const patch of [{key:'land:b_999_-999'},{key:'item:'+tile},{spacing:1},{terrainSha:'stale'},{sha:'stale'}]){
    assert.deepEqual(joinPatches({...job,...patch},d),[]);simulated++;
   }
   for(const row of installed){
    for(const variant of [
     {...d,shapes:d.shapes.filter(i=>i[0]!==row.refs[0])},
     {...d,paths:d.paths.filter(i=>i[0]!==row.refs[2])},
     {...d,decks:d.decks.filter(i=>i[0]!==row.id)},
     {...d,sources:{...Object.fromEntries(Object.entries(d.sources).filter(([k])=>k!==row.id))}}
    ]){
      assert(!joinPatches(job,variant).some(r=>r.id===row.id),row.id);
      simulated++;
    }
    const graphics={restores:0,points:0,
     save(){this.restores++},restore(){this.restores--},moveTo(){},lineTo(){},closePath(){},clip(){},
     beginPath(){},fill(){},fillRect(){},arc(x,y,r){assert(Number.isFinite(x+y+r));this.points++}};
    paintJoins(graphics,[row],5);
    assert.equal(graphics.restores,0);assert(graphics.points>0);
    drawn++;
   }
   branches++;
  };
  test();prepared++;
  if(spacing===2&&job.brook){assert(fitBrook(res,job));test()}
 }
}
assert.equal(count,7);assert.equal(prepared,24);
assert.equal(fittedWater.filter(r=>r.close).length,1);
assert(Math.abs(total(kept,'area_m2')-192.8728)<.0001);
assert(Math.abs(total(kept,'gap_m')-32.8206)<.0001);
console.log({crossings:review.length,unique:pairs.size,joins:count,prepared,branches,drawn,simulated,centres:193,along:143});
