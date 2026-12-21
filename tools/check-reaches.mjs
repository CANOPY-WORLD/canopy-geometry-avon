// Rebuild the three optional estimates from the pinned terrain and source plans.
import {readFileSync as read} from 'node:fs';
import {gunzipSync as gunzip} from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL}from 'node:url';
import assert from 'node:assert/strict';
import {reaches,estimates} from '../reach-data.js';
import {reachKey,reachFor} from '../reach-view.js';
const module=f=>import('../'+f);
const {camFits,camFitTiles,installCamSpans,woodWater}=await module('cam-spans.js');
const {terrainSource}=await module('terrain.js'),{heightAt}=await module('seating.js');
const {openings}=await module('openings.js'),{fitBrook}=await module('brook-cut.js');
const {camTile,fitCamHistory}=await module('cam-history.js');
const cells=JSON.parse(read('status.json')).cells;
const sha=b=>createHash('sha256').update(b).digest('hex');
function area(p,a,b,c){a*=3;b*=3;c*=3;return ((p[b]-p[a])*(p[c+1]-p[a+1])-(p[b+1]-p[a+1])*(p[c]-p[a]))*.5}
function inspect(part,d){
 const {position:p,index:t,uv}=part;
 assert.equal(uv.length*3,p.length*2);
 assert.equal(d.runs.length,31501);assert.equal(d.runs[31500],t.length);
 let min=Infinity,total=0;
 for(let j=0;j<p.length;j++)assert(Number.isFinite(p[j]));
 for(let j=1;j<d.runs.length;j++)assert(d.runs[j]>=d.runs[j-1]&&d.runs[j]%3===0);
 for(let i=0;i<t.length;i+=3){const a=area(p,t[i],t[i+1],t[i+2]);assert(a>0);min=Math.min(a,min);total+=a}
 assert(Math.abs(total-1e6)<1e-5,total);
 const h=heightAt(part,d);
 const edge=[];
 for(let i=0;i<=1000;i++){const a=i-500;edge.push(h(-500,a),h(500,a),h(a,-500),h(a,500))}
 return {min,total,triangles:t.length/3,edge:sha(JSON.stringify(edge))};
}
const out={};
for(const key of camFitTiles){
 const c=cells.find(v=>v.id===key),pref='';
 const field=gunzip(read(pref+c.terrain));
 assert.equal(sha(field),c.terrainSha);assert.equal(sha(read(pref+c.realm)),c.realmSha);
 const realm=await import(pathToFileURL(pref+c.realm)),job={...c,sha:c.realmSha,key:'land:'+key,spacing:2,camFits:true};
 const build=(year,ex)=>{
  const v=terrainSource(realm,new Uint8Array(field).buffer,job);
  if(ex&&openings[key])assert(fitBrook(v,{...job,brook:openings[key]}));
  if(year)assert(fitCamHistory(v,{...job,camYear:year}));
  return v;
 };
 const qs=Object.values(camFits).filter(q=>q.tile===key);
 const trials=key===camTile?[[0,0],[0,1],[2016,1],[2005,1]]:[[0,0]];
 for(const [year,ex]of trials){
  const v=build(year,ex),d=v.drape,lo=v.parts[0];
  const label=key+'/'+year+'/'+ex;const before=inspect(lo,d);
  const plan=sha(JSON.stringify([d.decks,d.shapes,d.paths,d.sources]));
  const old=sha(lo.position);
  for(const wrong of [{camFits:false},{key:'land:b_0_0'},{spacing:4},{sha:''},{terrainSha:''}])
   assert(!installCamSpans(v,{...job,...wrong}));
  assert.equal(sha(JSON.stringify([d.decks,d.shapes,d.paths,d.sources])),plan);
  assert.equal(sha(lo.position),old);
  if(key!==camTile){
   const path=d.paths;d.paths=d.paths.filter(([id])=>id!==woodWater.refs[3]);
   assert.equal(installCamSpans(v,job),false);d.paths=path;
   const shape=d.shapes;d.shapes=d.shapes.filter(([id])=>id!==woodWater.refs[0]);
   assert.equal(installCamSpans(v,job),false);d.shapes=shape;
  }
  const start=performance.now();
  assert(installCamSpans(v,job),label);
  const ms=Math.round(performance.now()-start);
  assert(!installCamSpans(v,job));
  const hi=v.parts[0],after=inspect(hi,d),list=[];
  assert.equal(before.edge,after.edge);
  assert.equal(d.camSpans.length,qs.length);assert.equal(new Set(d.decks.map(x=>x[0])).size,d.decks.length);
  for(const q of qs){
   const [name,p,t,also,,depth]=d.decks.find(row=>row[0]===q.id);
   assert(t.length>0&&t.length%3===0&&p.length%3===0&&p.every(Number.isFinite));
   assert.deepEqual(also,q.also);
   let deckArea=0;
   for(let i=0;i<t.length;i+=3){const a=area(p,t[i],t[i+1],t[i+2]);assert(a>0);deckArea+=a}
   const expected=q.width*(q.steps.at(-1)[0]-q.steps[0][0]);
   assert(Math.abs(expected-deckArea)<.002,[q.id,deckArea,expected]);
   list.push({id:name,pairs:estimates[name].width[0],deckArea,depth});
  }
  const fresh=build(year,ex);
  assert.equal(old,sha(fresh.parts[0].position));
  assert.equal(plan,sha(JSON.stringify([fresh.drape.decks,fresh.drape.shapes,fresh.drape.paths,fresh.drape.sources])));
  out[label]={before,after,list};

 }
}
const hydro=JSON.parse(gunzip(read('water-index.json.gz')));
const unique=new Map(),peaks=new Set();let hits=0,over=0,high=0,third=0;
assert.equal(reaches.length,18);
for(const r of reaches){
 const id=r.ref.toLowerCase(),k='reach_'+id;
 assert.equal(reachKey('Reach '+r.ref.slice(1)),k);
 assert.equal(reachFor(k).fragment,r.fragment);
 assert(Object.hasOwn(hydro,r.way),r.way);
 if(r.link)assert(Object.hasOwn(hydro,r.link),r.link);
 assert.equal('b_'+(Math.floor(r.xy[0]/1000)+4)+'_'+(Math.floor(r.xy[1]/1000)+4),r.tile);
 const delta=r.series.map(v=>Math.abs(v[0])),large=delta.filter(v=>v>2000).length;
 assert.equal(Math.max(...delta),delta[r.index]);assert.equal(large,r.over);
 over+=large;hits+=delta.length;high+=delta.filter(v=>v>4000).length;
 third+=r.series.filter(v=>v[1]!=null).length;
 assert(r.series.every(a=>a.length===6&&a.every(v=>v===null||Number.isInteger(v))));
 assert.equal(r.offsets.length,r.series.length);
 assert.deepEqual(r.offsets[r.index],[0,0]);
 r.offsets.forEach(([dx,dy],i)=>{
   assert(Number.isInteger(dx)&&Number.isInteger(dy));
   const x=r.xy[0]+dx,y=r.xy[1]+dy;
   assert.equal('b_'+(Math.floor(x/1000)+4)+'_'+(Math.floor(y/1000)+4),r.tile);
   const key=x+','+y;
   if(unique.has(key))assert.deepEqual(unique.get(key),r.series[i]);
   unique.set(key,r.series[i]);
 });
 peaks.add(r.tile);
}
assert.equal(unique.size,260);
assert.equal([...unique.values()].filter(v=>Math.abs(v[0])>2000).length,155);
assert.equal([...unique.values()].filter(v=>Math.abs(v[0])>4000).length,50);
assert.equal(peaks.size,14);assert.equal(hits,293);
assert.equal(Object.keys(estimates).length,3);
const widths=Object.values(estimates).map(e=>e.width);
assert.equal(widths.reduce((n,a)=>n+a[0],0),89);
assert.equal(widths.reduce((n,a)=>n+a[1],0),61);
assert.equal(widths.reduce((n,a)=>n+a[3],0),44);
console.log(JSON.stringify({fragments:reaches.length,hits,over,high,third,tiles:peaks.size,widths,trials:Object.keys(out).length}));
