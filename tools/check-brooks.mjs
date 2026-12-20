// From the site root run node tools/check-brooks.mjs.
// Check both views, the source hash gate and every changed terrain triangle.
// Section errors below measure reproduction of an inference, not a survey residual.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import assert from 'node:assert/strict';
import {terrainSource} from '../terrain.js';
import {heightAt} from '../seating.js';
import {fitBrook,section} from '../brook-cut.js';
import {openings,brookID,brookFor} from '../openings.js';
const digest=b=>createHash('sha256').update(b).digest('hex');
const meta=JSON.parse(read('status.json')),full=process.argv.includes('--json');
const hydro=JSON.parse(unzip(read(meta.hydro.path)));
const abs=Math.abs,fix=x=>+x.toFixed(6);
const mark=()=>({n:0,low:Infinity,high:-Infinity,max:0,above2:0});
function record(group,x){
  assert(Number.isFinite(x));
  group.n++;group.low=Math.min(group.low,x);group.high=Math.max(group.high,x);
  group.max=Math.max(group.max,abs(x));group.above2+=abs(x)>2.000001;
}
function round(group){
  assert(group.n>0);
  return {...group,low:fix(group.low),high:fix(group.high),max:fix(group.max)};
}
const mix=(a,b,t)=>a.map((x,j)=>x+t*(b[j]-x));
const raw=(p,i)=>[p[3*i],p[3*i+1],p[3*i+2]];
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function verifyMesh(data,src,run,base,floor,q){
  const {position:p,index:f,uv}=data.parts[0],runs=data.drape.runs;
  const edges=new Map(),sides=new Map(),height=mark(),outer=mark(),contact=mark();
  let area=0,local=0,corrections=0,perimeter=0;
  assert.equal(runs[0],0);assert.equal(runs.at(-1),f.length);
  const used=new Uint8Array(p.length/3);
  const edge=(i,j)=>Math.min(i,j)*1048576+Math.max(i,j);
  for(let i=0;i<p.length/3;i++){
    const [e,n,z]=raw(p,i);
    if(i<src.position.length/3){
      assert.equal(e,src.position[i*3]);assert.equal(n,src.position[3*i+1]);
      if(z!==src.position[i*3+2])corrections++;
      if(abs(e)===500||abs(n)===500){assert.equal(z,src.position[i*3+2]);perimeter++}
    }
    assert(abs(uv[i*2]-(e+500)/1000)<1e-6&&abs(uv[i*2+1]-(n+500)/1000)<1e-6);
    if(Math.hypot(e-q.p[0],n-q.p[1])>36){
      assert(i<src.position.length/3&&z===src.position[i*3+2]);continue;
    }
    const v=section(q.axis,e,n),h=base(e,n);
    const expected=h-v.weight*Math.max(0,h-v.z);
    record(height,z-expected);
    if(v.r>2.12)record(outer,z-h);
    record(contact,floor(e,n)-z);
  }
  for(let b=0;b<runs.length-1;b++){
    const y=Math.floor(b/63)*2-500,x=(b%63)*16-500;
    if(runs[b+1]-runs[b]===run[b+1]-run[b]){
      const one=f.subarray(runs[b],runs[b+1]),two=src.index.subarray(run[b],run[b+1]);
      for(let j=0;j<one.length;j++)assert.equal(one[j],two[j]);
    }
    for(let t=runs[b];t<runs[b+1];t+=3){
      const i=f[t],j=f[t+1],k=f[t+2];
      used[i]=used[j]=used[k]=1;
      const a=raw(p,i),u=raw(p,j),v=raw(p,k),g=orient(a,u,v);
      assert(g>0);area+=g/2;
      for(const pt of [a,u,v])assert(pt[0]>=x&&pt[0]<=x+16&&pt[1]>=y&&pt[1]<=y+2);
      if(Math.hypot(a[0]-q.p[0],a[1]-q.p[1])>42)continue;
      local++;
      for(const [r,s] of [[i,j],[j,k],[k,i]]){
        const id=edge(r,s);
        if(!edges.has(id))edges.set(id,[r,s]);
        else{
          const [l,h]=edges.get(id);
          assert(l===s&&h===r);assert(!sides.has(id));sides.set(id,true);edges.delete(id);
        }
      }
    }
  }
  for(const [a,b]of edges.values()){
    for(const j of [a,b])assert(Math.hypot(p[3*j]-q.p[0],p[3*j+1]-q.p[1])>36);
  }
  assert.equal(used.indexOf(0),-1);assert.equal(perimeter,4000);
  assert(abs(area-1000000)<1e-4&&corrections>0);
  assert(height.max<.0001&&outer.max<.0001&&contact.max<.0001);
  return {area:fix(area),triangles:f.length/3,added:(f.length-src.index.length)/3,perimeter,local,corrections,
    height:round(height),outer:round(outer),contact:round(contact)};
}
function verifyDeck(d,base,floor,q){
  const rows=d.decks.filter(row=>row[0]===q.id);
  assert.equal(rows.length,1);
  const [,xyz,tri]=rows[0],sides=new Map(),deck=mark(),grade=mark(),ties=mark(),band=mark();
  const [a,b]=q.banks,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),w=q.width/2;
  const road=(x,y)=>[((x-a[0])*dx+(y-a[1])*dy)/L,((y-a[1])*dx-(x-a[0])*dy)/L];
  let area=0;
  for(let t=0;t<tri.length;t+=3){
    const i=tri[t],j=tri[t+1],k=tri[t+2];
    const [u,v,r]=[i,j,k].map(o=>raw(xyz,o));
    const ar=orient(u,v,r);assert(ar>0);area+=ar/2;
    for(const [l,h] of [[i,j],[j,k],[k,i]]){
      const id=Math.min(l,h)*1048576+Math.max(l,h);
      if(!sides.delete(id))sides.set(id,[l,h]);
    }
    for(let i=0;i<=10;i++)for(let j=0;j<=10-i;j++){
      const [x,y,z]=u.map((o,l)=>(o*(10-i-j)+v[l]*i+r[l]*j)/10);
      const [s,c]=road(x,y);
      assert(abs(c)<=w+.0001&&s>=-.0001&&s<=L+.0001);
      const g=floor(x,y);
      record(deck,z-g);
      if(s<.00006||s>L-.00006)record(ties,z-g-.018);
      if(abs(c)<=.9)record(grade,z-(q.road[0]+s*q.road[1]));
      if(section(q.axis,x,y).r<.75)record(band,z-.24-g);
    }
  }
  for(const [i,j]of sides.values()){
    const [x,y]=mix(raw(xyz,i),raw(xyz,j),.5),[s,c]=road(x,y);
    assert(Math.min(abs(abs(c)-w),abs(s),abs(s-L))<.0001);
  }
  assert(abs(area-q.width*L)<.0015&&ties.max<.001);
  assert(deck.low>.017&&band.low>1&&grade.max<.75);
  const path=mark(),diff=mark(),widths=mark(),cross=mark();
  for(let i=1;i<q.axis.length;i++)for(let l=0;l<10;l++){
    const [x,y,h]=mix(q.axis[i-1],q.axis[i],l/10),z=floor(x,y),initial=base(x,y);
    const ref=section(q.axis,x,y),[s,c]=road(x,y);
    record(path,z-initial);record(diff,z-(initial+ref.weight*Math.min(0,h-initial)));
    if(abs(c)<=w)record(cross,q.road[0]+s*q.road[1]-z);
    const [u,v]=q.axis[i-1],dx=x-u,dy=y-v;
    const m=Math.hypot(dx,dy);
    if(!m)continue;
    for(const offset of [-.72,-.36,.36,.72]){
      const a=x-offset*dy/m,b=y+offset*dx/m;
      if(abs(road(a,b)[1])<=w)record(widths,q.road[0]+road(a,b)[0]*q.road[1]-.24-floor(a,b));
    }
  }
  assert(diff.max<=.025&&path.high<.0001&&cross.low>1&&widths.low>1);
  return {id:q.id,area:fix(area),triangles:tri.length/3,deck:round(deck),terminals:round(ties),grade:round(grade),
    belowEdge:round(band),centre:round(cross),sides:round(widths),drop:round(path),reproduction:round(diff)};
}
const summary=[];
for(const [key,q] of Object.entries(openings)){
  const site=meta.cells.find(c=>c.id===key);
  assert.equal(site.realmSha,q.realmSha);assert.equal(site.terrainSha,q.terrainSha);
  assert.equal(brookFor(q.id),q);assert.equal(brookID(q.label),q.id);
  assert(hydro[q.id][3]==='bridge'&&hydro[q.id][7].at(-1)===false);
  const bytes=read(site.realm);assert.equal(digest(bytes),site.realmSha);
  const field=unzip(read(site.terrain));assert.equal(field.length,site.terrainBytes);assert.equal(digest(field),site.terrainSha);
  const realm=await import('../'+site.realm);
  const job={...site,sha:site.realmSha,spacing:2,key:'land:'+site.id,brook:q};
  const data=terrainSource(realm,new Uint8Array(field).buffer,job);
  const src=data.parts[0],run=data.drape.runs,base=heightAt(src,data.drape);
  const n=data.drape.decks.length;
  for(const j of [{brook:null},{spacing:20},{spacing:10},{spacing:4},{sha:'stale'},{terrainSha:'stale'},{key:'land:other'}]){
    assert.equal(fitBrook(data,{...job,...j}),false);
    assert(data.parts[0]===src&&data.drape.runs===run&&data.drape.decks.length===n&&!data.drape.brook);
  }
  assert(data.drape.paths.some(([id])=>id.startsWith('bridge_'+q.id+'_')));
  for(const key of q.ea)assert(data.drape.paths.some(([id])=>id===key));
  assert.equal(fitBrook(data,job),true);assert.equal(fitBrook(data,job),false);
  assert.equal(data.drape.decks.length,n+1);assert.equal(data.drape.brook.id,q.id);
  const floor=heightAt(data.parts[0],data.drape);
  const mesh=verifyMesh(data,src,run,base,floor,q);
  const road=verifyDeck(data.drape,base,floor,q);
  summary.push({tile:key,mesh,road,staleAndDisabled:7});
  if(!full)console.log(key,mesh.added,road.triangles,road.terminals.n,road.reproduction.max);
}
assert.equal(summary.length,5);
if(full)console.log(JSON.stringify(summary));
