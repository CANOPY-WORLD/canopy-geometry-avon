// Run from the site root. All checks use the public data and Node built-ins.
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const meta=JSON.parse(read('status.json')),sets=JSON.parse(read('buildings.json'));
const digest=buf=>createHash('sha256').update(buf).digest('hex');
function load(path,bytes,sha){
  const raw=read(path);
  const data=path.endsWith('.gz')?gunzipSync(raw):raw;
  assert.equal(data.length,bytes,path);
  assert.equal(digest(data),sha,path);
  return data;
}
const cells=new Map(meta.cells.map(c=>[c.id,c]));
const passageInfo=meta.search.passages;
const targets=JSON.parse(load(passageInfo.path,passageInfo.bytes,passageInfo.sha));
const confirmed=new Set();
const totals={trees:0,fixtures:0,props:0};
let buildings=0,groups=0,profiles=0,empty=0,connections=0,faces=0,fragments=0,common=0;
const inlandSources=new Set();let inlandTrees=0;
const roads=new Set(),source=new Set(),vertices=new Map(),panels=new Map();
for(const c of meta.cells){
  if(!c.terrain)continue;
  const {id,x,y}=c;
  if(c.profiles){
    buildings++;groups+=c.groups;profiles+=c.profiles;
    assert.equal(sets[id].profiles,c.profiles);assert.equal(c.status,'base');
  }else{assert.equal(c.status,'empty');empty++}
  for(const owner of c.incoming||[]){
    assert(sets[owner]&&owner!==id);connections++;
  }
  assert.equal(new Set(c.incoming||[]).size,(c.incoming||[]).length);
  load(c.details,c.detailsSize,c.detailsSha);
  const mod=await import('../'+c.details);
  const counts={trees:0,fixtures:0,props:0};
  const refs={};
  for(const key of Object.keys(counts))refs[key]=(u,v,...args)=>{
    assert.equal(u,x*1000-3500);assert.equal(v,y*1000-3500);
    const rows=args.at(-1);assert(Array.isArray(rows));counts[key]+=rows.length;
    for(const row of rows)assert(row.every(Number.isFinite));
  };
  mod.default(refs);
  assert.equal(mod.inventory.counts.reduce((a,b)=>a+b,0),counts.trees);
  assert.deepEqual(counts,c.street);
  for(const key in counts)totals[key]+=counts[key];
  load(c.realm,c.realmBytes,c.realmSha);
  const {passages=[],parcels,lifted=[]}=await import('../'+c.realm);
  for(const id of lifted)assert(Object.hasOwn(parcels,id));
  for(const k in parcels){source.add(k);if(!c.estuary)inlandSources.add(k)}
  if(!c.estuary)inlandTrees+=counts.trees;
  for(const [k,pts,t,,note,depth,record]of passages){
    assert(/^(pass|ramp0|ramp1)_w\d+$/.test(k));assert.equal(note.length,0);
    assert(pts.every(Number.isFinite)&&pts.length%3===0&&depth>0&&depth<=.45);
    assert(t.length%3===0&&t.every(i=>Number.isInteger(i)&&i>=0&&i*3<pts.length));
    assert(['tracks','streets','paths'].includes(record[2]));
    roads.add(k);faces+=t.length/3;fragments++;
    const [owner,e,n,z,span,layer,name,v,kind,width,basis]=targets[k];
    if(owner===id){
      assert(!confirmed.has(k));
      assert.deepEqual([layer,name,v,kind,width,basis],
        [record[2],record[7]||'',record[5],record[1],record[6],record[8]]);
      assert(span>=64&&span<=680);
      // The anchor must be the interior centroid of a real rendered face.
      const anchor=[e-(1000*x-3500),n-(1000*y-3500),z];
      let found=false;
      for(let j=0;j<t.length&&!found;j+=3){
        found=anchor.every((d,r)=>Math.abs((pts[3*t[j]+r]+pts[3*t[j+1]+r]+pts[3*t[j+2]+r])/3-d)<1e-7);
      }
      assert(found,'Missing passage anchor '+k);confirmed.add(k);
    }
    for(let i=0;i<pts.length;i+=3){
      const [u,v,z]=pts.slice(i,i+3);assert(Math.max(Math.abs(u),Math.abs(v))<=500);
      if(Math.abs(u)===500||Math.abs(v)===500){
        const key=[k,x*1000000+Math.round(u*1000),y*1000000+Math.round(v*1000)].join(':');
        if(vertices.has(key)){assert.equal(vertices.get(key),z);common++}
        vertices.set(key,z);
      }
    }
  }
  const path='atlas/'+(x&~1)+'_'+(y&~1)+'.js';
  if(!panels.has(path)){
    const data=read(path);
    panels.set(path,{bytes:data.length,sha:digest(data),parts:(await import('../'+path)).default});
  }
  const {bytes,sha,parts}=panels.get(path);
  if(c.atlas)assert.deepEqual(c.atlas,{path,bytes,sha});
  const [land,massing]=parts[id.slice(2)];
  const perimeter=land({group:(id)=>id,box:()=>({at:()=>0}),extrude:()=>0});
  assert.equal(perimeter,'realm_'+id.slice(2));
  let seq=0;
  massing({origin:(u,v)=>{assert.equal(u,1000*x-3500);assert.equal(v,1000*y-3500)},
    mass:(i,[base,top,tier,...rings])=>{
      assert.equal(i,++seq);assert(top>base&&[1,3,6,7,12].includes(tier));
      assert(rings.length>0&&rings.every(r=>r.length>=6&&r.length%2===0&&r.every(Number.isFinite)));
    }});
  assert.equal(seq,c.profiles||0);
}
for(const [k,n]of Object.entries({groups,profiles,sheets:panels.size,tiles:buildings}))assert.equal(meta.buildings[k],n);
assert.deepEqual(meta.streets,totals);assert.equal(buildings+empty,meta.active);
const index=r=>JSON.parse(load(r.path,r.bytes,r.sha));
const names=index(meta.search.streets);
let ids=0,aliases=0;
for(const [shard,record]of Object.entries(meta.search.houses)){
  const rows=index(record);
  for(const [id,[tile,x,y,z,other]]of Object.entries(rows)){
    assert(id.endsWith(shard)&&cells.get(tile)?.profiles&&[x,y,z].every(Number.isFinite));
    ids++;if(other)aliases++;
  }
}
assert.equal(ids,628531);assert.equal(aliases,101);
assert.deepEqual(confirmed,roads);
assert.deepEqual(new Set(Object.keys(targets)),roads);
assert.equal(new Set([...roads].map(i=>i.split('_')[1])).size,2778);
assert.equal(roads.size,2855);assert.equal(faces,23957);assert.equal(common,181);
const quays=['area_w996162469','area_w996162470','area_w996162471'];
const unmodified=new Set(inlandSources);
const plans=await import('../realm/-15_6.js');
const rings=new Set();
plans.default({group:id=>id,box:()=>({at:()=>0}),extrude:(id,ring)=>{
  for(const q of quays)if(id==='paving_'+q+'_0'){
    assert(!rings.has(q)&&ring.length>=4&&ring.every(([e,n])=>e>=-19000&&e<=-18000&&n>=2000&&n<=3000));
    assert.equal(plans.parcels[q][0],'Feeder Canal quay');assert.equal(plans.parcels[q][3],2);
    rings.add(q);
  }
}});
for(const id of quays)assert(rings.has(id)&&unmodified.delete(id));
assert.equal(unmodified.size,211965);
assert.equal(inlandSources.size,211968);
assert(source.size>inlandSources.size);
assert.equal(inlandTrees,1693216);
assert.equal(totals.trees-inlandTrees,584);
console.log({buildings,groups,profiles,empty,connections,panels:panels.size,parcelsAndWays:source.size,roads:roads.size,fragments,faces,common,totals,ids,aliases});
