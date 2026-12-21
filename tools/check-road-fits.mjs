// From the viewer root, with the matched atlas present. Test the complete road and each potential water opening separately.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import assert from 'node:assert/strict';
import {roadFits,roadKey,roadFit,fitRoads,roadLevel} from '../road-fits.js';
import {terrainSource} from '../terrain.js';
import {joinPatches} from '../bridge-water.js';
const sha=b=>createHash('sha256').update(b).digest('hex');
const cells=JSON.parse(read('status.json')).cells;
const data=read('docs/cam-roads.csv','utf8').trim().split('\n'),fields=data.shift().split(',');
const rows=data.map(r=>Object.fromEntries(r.split(',').map((x,j)=>[fields[j],x])));
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
function area(loop){
  let sum=0;
  for(let i=1;i+1<loop.length;i++)sum+=cross(loop[0],loop[i],loop[i+1])/2;
  return sum;
}
function clip(inner,rim){
  const orientation=Math.sign(area(rim));
  assert(orientation);
  let poly=inner;
  for(let j=0;j<rim.length&&poly.length;j++){
    const l=rim[j],r=rim[(j+1)%rim.length],val=p=>orientation*cross(l,r,p);
    const out=[];
    let previous=poly.at(-1),a=val(previous);
    for(const pt of poly){
      const b=val(pt);
      if((a<0)!==(b<0))out.push(previous.map((x,i)=>x+(pt[i]-x)*a/(a-b)));
      if(b>=0)out.push(pt);
      previous=pt;a=b;
    }
    poly=out;
  }
  return poly;
}
function check(row,ground,ring){
 const [,v,t]=row;
 const point=j=>v.slice(3*j,3*j+3).map(Math.fround);
 const triangles=[],boundary=new Map();
 for(let j=0;j<t.length;j+=3){
   const ids=t.slice(j,j+3);
   const loop=ids.map(point);
   const turn=cross(...loop);
   assert(Math.abs(turn)>1e-9);
   for(let i=0;i<3;i++){
     const [a,b]=[ids[i],ids[(i+1)%3]].sort((x,y)=>x-y);
     const key=a+'_'+b;
     boundary.set(key,(boundary.get(key)||0)+1);
   }
   const [a,b,c]=loop;
   const level=p=>a[2]+(b[2]-a[2])*cross(a,p,c)/turn+(c[2]-a[2])*cross(a,b,p)/turn;
   triangles.push({loop,level,extent:bounds(loop)});
 }
 const rim=[...boundary.values()].filter(n=>n===1).length;
 assert([...boundary.values()].every(n=>n===1||n===2));
 assert.equal(v.length/3-boundary.size+t.length/3,1);
 const {position:x,index:f}=ground;
 const range=bounds(triangles.flatMap(r=>r.loop));
 let plan=0,opening=0,low=Infinity,gap=Infinity,hits=0;
 for(let j=0;j<f.length;j+=3){
   const a=3*f[j],b=3*f[j+1],c=3*f[j+2];
   const e0=Math.min(x[a],x[b],x[c]),e1=Math.max(x[a],x[b],x[c]);
   if(e1<range[0]||e0>range[2])continue;
   const n0=Math.min(x[a+1],x[b+1],x[c+1]),n1=Math.max(x[a+1],x[b+1],x[c+1]);
   if(n1<range[1]||n0>range[3])continue;
   const surface=[a,b,c].map(i=>[x[i],x[i+1],x[i+2]]);
   for(const {loop,level,extent:g}of triangles){
     if(e1<g[0]||e0>g[2]||n1<g[1]||n0>g[3])continue;
     const region=clip(surface,loop);
     if(!region.length)continue;
     const mask=clip(region,ring);
     hits+=region.length+mask.length;
     plan+=Math.abs(area(region));opening+=Math.abs(area(mask));
     for(const p of region)low=Math.min(low,level(p)-p[2]);
     for(const p of mask)gap=Math.min(gap,level(p)-p[2]-row[5]);
   }
 }
 assert(plan>90&&opening>20&&Number.isFinite(gap));
 return {plan,opening,low,gap,hits,rim,faces:t.length/3};
}
function bounds(loop){
 const x=loop.map(v=>v[0]),y=loop.map(v=>v[1]);
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
}
let tested=0,vertices=0,faces=0,maxDip=0,minDeck=Infinity,minBase=Infinity,protectedCases=0;
for(const f of Object.values(roadFits)){
 const meta=cells.find(c=>c.id===f.tile),field=unzip(read(meta.terrain));
 assert.equal(sha(read(meta.realm)),f.sha);assert.equal(meta.realmSha,f.sha);
 assert.equal(sha(field),f.dtm);assert.equal(meta.terrainSha,f.dtm);
 assert.equal(roadFit(f.id),f);assert.equal(roadKey(f.label),f.id);
 const src=await import('../'+meta.realm);
 const proof=rows.filter(r=>r.way===f.id);assert.equal(proof.length,6);
 for(const key of ['stations','pixels']){
   const r=proof.find(r=>r.mode===key&&r.epoch==='either');
   const [n,bad,before,after]=f[key];
   assert.equal(n,+r.n);assert.equal(bad,+r.over2);
   assert(Math.abs(before-r.before_m)<.00002&&Math.abs(after-r.after_m)<.00002);
   assert(before>after);
   assert.equal(bad*4>n,key==='pixels');
 }
 for(const spacing of [2,4,10,20]){
   const job={...meta,key:'land:'+f.tile,sha:f.sha,spacing,roadFit:f.id};
   const res=terrainSource(src,new Uint8Array(field).buffer,job);
   const ground=res.parts[0],d=res.drape;
   const prior=d.decks,raw=JSON.stringify(prior),get=()=>d.decks.find(r=>r[0]===f.id);
   const state=[ground.position,ground.index,d.z].map(v=>sha(v));
   const original=check(get(),ground,f.gap);
   assert(Math.abs(original.plan-f.area)<.0003);
   if(spacing===2)assert(original.low<-.04);
   maxDip=Math.max(maxDip,-original.low);
   for(const change of [{sha:''},{key:'land:b_0_0'},{terrainSha:''},{roadFit:undefined},{spacing:3}]){
     assert(!fitRoads(res,{...job,...change}));
     assert(d.decks===prior&&!d.roadFit);
     protectedCases++;
   }
   assert(fitRoads(res,job)&&d.roadFit===f.id);
   const output=get();
   assert(!fitRoads(res,job)&&get()===output);
   assert.equal(JSON.stringify(prior),raw);
   assert.deepEqual([ground.position,ground.index,d.z].map(v=>sha(v)),state);
   assert.equal(output[5],f.depth);
   assert.equal(d.decks.length,prior.length);
   for(const [j,row]of d.decks.entries())if(row[0]!==f.id)assert(row===prior[j]);
   assert(!joinPatches(job,d).some(x=>x.id===f.id));
   const rendered=check(output,ground,f.gap);
   assert(Math.abs(rendered.plan-original.plan)<.001);
   assert(Math.abs(rendered.opening-original.opening)<.001);
   assert(rendered.low>.0179&&rendered.gap>.0064);
   const e=f.xy[0]-(meta.x*1000-3500),n=f.xy[1]-(meta.y*1000-3500);
   assert(Number.isFinite(roadLevel(output,e,n)));
   assert.equal(roadLevel(output,0,0),null);
   minDeck=Math.min(minDeck,rendered.low);minBase=Math.min(minBase,rendered.gap);
   vertices+=rendered.hits;tested++;
   if(spacing===2)faces+=rendered.faces;
 }
}
assert.equal(tested,8);assert.equal(faces,106);assert.equal(protectedCases,40);
console.log({tested,faces,vertices,protectedCases,maxDip,minDeck,minBase});
