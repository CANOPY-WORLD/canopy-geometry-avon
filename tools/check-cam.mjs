// Public geometry checks, with the pinned atlas available at its original paths.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import assert from 'node:assert/strict';
import {terrainSource} from '../terrain.js';
import {heightAt} from '../seating.js';
import {fitBrook} from '../brook-cut.js';
import {camRecords} from '../cam-profiles.js';
import {openings,brookID,brookFor} from '../openings.js';
import {fitCamHistory,camWeight,camTile} from '../cam-history.js';
const digest=b=>createHash('sha256').update(b).digest('hex');
const meta=JSON.parse(read('status.json'));
const site=meta.cells.find(c=>c.id===camTile),id='osm_w1082556578';
assert.equal(camTile,'b_-8_-9');
const field=unzip(read(site.terrain));assert.equal(digest(field),site.terrainSha);
assert.equal(digest(read(site.realm)),site.realmSha);
const mod=await import('../'+site.realm),p0=[-28.577952,390.836555];
const job={...site,spacing:2,key:'land:'+site.id,sha:site.realmSha,brook:openings[camTile]};
const start=()=>terrainSource(mod,new Uint8Array(field).buffer,job);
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
    const weight=camWeight(e,n),h=base(e,n);
    const expected=h;
    record(height,z-expected);
    if(weight<=0)record(outer,z-h);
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
  assert(height.max>4&&height.max<8&&outer.max<.0001&&contact.max<.0001);
  return {area:fix(area),triangles:f.length/3,added:(f.length-src.index.length)/3,perimeter,local,corrections,
    height:round(height),outer:round(outer),contact:round(contact)};
}
const tests=[],series=[];
for(const previous of [false,true]){
  for(const year of [2005,2016]){
    const data=start();
    if(previous)assert(fitBrook(data,job));
    const d=data.drape,src=data.parts[0],run=d.runs,base=heightAt(src,d);
    const count=d.decks.length,original=d.z,prior=d.brook;
    const on={...job,camYear:year};
    for(const delta of [{camYear:0},{camYear:2019},{camYear:'2016'},{sha:'obsolete'},{terrainSha:'obsolete'},{key:'land:b_-3_-7'},{spacing:4},{spacing:10},{spacing:20}]){
      assert.equal(fitCamHistory(data,{...on,...delta}),false);
      assert.equal(d.runs,run);assert.equal(data.parts[0],src);assert.equal(d.z,original);
    }
    assert(fitCamHistory(data,on));
    assert.equal(fitCamHistory(data,on),false);assert.equal(d.camYear,year);
    assert.equal(d.decks.length,count);assert.equal(d.brook,prior);assert.equal(d.camOutline.length,62);
    let colour=0;
    for(let k=0;k<original.length;k++){
      if(original[k]===d.z[k])continue;
      colour++;
      assert(camWeight((k%501)*2-500,Math.floor(k/501)*2-500)>0);
    }
    assert(colour>0);
    const floor=heightAt(data.parts[0],d);
    const audit=verifyMesh(data,src,run,base,floor,{p:p0});
    tests.push({previous,year,colour,audit});
    const traces=[];
    for(const section of camRecords[id].profiles){
      const [e,n]=section.bng,x=e-368500,y=n-157500;
      const a=base(x,y),b=floor(x,y),row=section.points[48];
      assert(abs(a-row[2]/1000)<.012&&abs(b-row[year===2005?3:4]/1000)<.012);
    }
    const slice=[];
    for(let j=-110;j<=110;j++)for(let k=-60;k<=60;k++){
        const x0=p0[0]+k/6,y0=p0[1]+j/6;
        slice.push(floor(x0,y0));
      }
    traces.push(digest(new Uint8Array(new Float64Array(slice).buffer)));
    series.push({year,traces});
  }
}
const records=Object.values(camRecords);
assert.equal(records.length,3);
const axes=read('docs/cam-axes.csv','utf8').trim().split('\n');
assert.equal(axes.shift(),'way,part,axis,source,E_m,N_m,along_way_m,from_EA_m');
assert.equal(axes.length,9);
const offsets=[[99,478],[6,347],[165,47]];
for(const [j,site] of records.entries()){
  const seq=axes.slice(j*3,j*3+3).map(r=>r.split(','));
  assert.deepEqual(seq.map(r=>r[2]),['EA','OS','OSM']);
  for(const [way,part,axis,source,e,n,t,delta]of seq){
    assert.equal(way,site.id);
    assert.equal(part,j===1&&axis!=='OSM'?'osm_w111761204':way);
    assert.deepEqual(site.offsets[axis],[source,+delta]);
    assert(abs(t-seq[0][6]-delta)<.00002);
    assert(+e>=368200&&+e<=373300&&+n>=157800&&+n<=159680);
    if(axis!=='OSM'){
      const ref=site.profiles.find(p=>p.label===axis);
      assert.equal(ref.id,source);
      assert(Math.hypot(e-ref.bng[0],n-ref.bng[1])<.0072);
    }else assert.equal(source,j===2?'osm_w222513655':'osm_w216493699');
  }
  assert.deepEqual(seq.slice(1).map(r=>Math.round(abs(+r[7])*100)),offsets[j]);
}
const csv=read('docs/cam-views.csv','utf8').trim().split('\n');
const head=csv.shift().split(','),lines=csv.map(row=>Object.fromEntries(row.split(',').map((e,i)=>[head[i],e])));
assert.equal(lines.length,30);
const seen=new Set();
for(const site of records){
  assert.equal(brookID(site.label),site.id);assert.deepEqual(brookFor(site.id),site);
  assert.deepEqual(site.profiles.map(a=>a.label),['EA','OS']);
  for(const p of site.profiles){
    assert.equal(p.points.length,97);
    for(const row of p.points){
      assert.equal(row.length,site.id===id?5:3);
      row.forEach((z,i)=>assert(Number.isInteger(z)&&z>40000&&z<73000||i===0&&z===null&&p.label==='EA'&&site.id==='osm_w40391248'));
    }
    const error=(a,b)=>p.points.filter(t=>t[a]!==null&&t[b]!==null).map(t=>abs(t[a]-t[b])).sort((x,y)=>x-y);
    for(const [a,b,ref] of [[2,1,p.view],[0,1,p.pairs]]){
      const d=error(a,b),mid=(d[Math.floor((d.length-1)/2)]+d[Math.floor(d.length/2)])/2;
      assert.equal(d.length,ref[0]);assert.equal(d.filter(t=>t>2000).length,ref[2]);
      assert(abs(mid-ref[1])<=2&&abs(d.at(-1)-ref[3])<=2);
    }
    for(const [view,column]of site.id===id?[['original',2],['2005',3],['2016',4]]:[['original',2]]){
      const rows=lines.filter(r=>r.way===site.id&&r.axis===p.label&&r.view===view);
      assert.equal(rows.length,3);
      for(const [i,r]of rows.entries()){
        assert.equal(+r.samples,97);seen.add(r);
        assert.equal(+r.dtm,[2005,2016,2019][i]);assert(+r.paired>=86&&+r.paired<=97);
        if(i===2){
          assert.equal(+r.paired,97);
          if(column===2){assert.equal(+r.over2,0);assert.equal(+r.over2,p.base[2])}
          else assert.equal(+r.over2,(p.label==='EA'?[65,61]:[64,54])[column-3]);
          continue;
        }
        const d=error(column,i),mid=(d[Math.floor((d.length-1)/2)]+d[Math.floor(d.length/2)])/2;
        // Source samples and display coefficients were rounded separately to millimetres.
        assert.equal(d.length,+r.paired);assert.equal(d.filter(t=>t>2000).length,+r.over2);
        assert(abs(mid-1000*r.median_m)<=2&&abs(d.at(-1)-1000*r.max_m)<=2);
      }
    }
  }
}
assert.equal(seen.size,30);
assert.equal(series.length,4);
for(const v of [2005,2016])assert.deepEqual(series.filter(r=>r.year===v).map(r=>r.traces)[0],series.filter(r=>r.year===v).map(r=>r.traces)[1]);
assert(tests.every(t=>t.colour===48&&t.audit.perimeter===4000&&t.audit.added===120896&&t.audit.outer.max<=.000005));
console.log({crossings:records.length,profiles:6,stations:582,intersections:axes.length,variants:tests.length,added:tests[0].audit.added,checks:lines.length});
