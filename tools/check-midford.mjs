// At the site root, verify the derived comparisons and the stale-tile fallback.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerCatalogue} from '../landmarks.js';
const json=p=>JSON.parse(read(p)),sha=buf=>createHash('sha256').update(buf).digest('hex');
const sum=(a,k)=>a.reduce((n,x)=>n+Number(x[k]),0);
const catalogue=json('landmarks.json'),meta=json('status.json'),key='midford_viaduct';
function checked(p){
  const b=read(p.path);assert.equal(b.length,p.bytes);assert.equal(sha(b),p.sha);return b.toString();
}
const m=catalogue.landmarks.find(x=>x.key===key);
const tiles=m.geometryTiles.map(k=>meta.cells.find(t=>t.id===k));
assert.deepEqual(m.geometryTiles,['b_2_-4','b_2_-5']);
assert.equal(m.category,'bridge');assert.equal(m.margin,'narrow');assert.equal(m.hide.length,0);
assert.equal(m.check.peak,'review');assert.equal(m.check.surface,'within');
const source=checked({path:'landmarks/'+key+'/scene.js',...m});
const d=JSON.parse(checked(m.proof)),q=d.checks;
assert.equal(d.sha,m.sha);assert.equal(d.key,key);
assert.equal((source.match(/wall\("Barrel_\d+"/g)||[]).length,11);
assert.equal((source.match(/wall\("(Key|Voussoir)(\.\d+)?"/g)||[]).length,506);
assert.equal((source.match(/wall\("Transition(\.\d+)?"/g)||[]).length,2);
assert.deepEqual(m.plan,d.plan);assert.deepEqual(m.plan,['osm_w238677950','way_w238677950']);
assert.equal(m.approaches.length,2);
for(const [i,t] of tiles.entries()){
  const data=read(t.realm);assert.equal(sha(data),t.realmSha);
  const text=data.toString();
  for(const s of m.plan)assert(text.includes('_'+s+'_0'));
  if(!i)assert(text.includes('"'+d.adjacent+'"'));
  const [code,ring,color]=m.approaches[i];
  assert.equal(code,m.plan[1]);assert.equal(color,'#797775');
  assert(ring.length>=4&&ring.every(([x,y])=>x>=-2000&&x<=-1000&&y>=-8000-i*1000&&y<=-7000-i*1000));
}
for(const [i,pos]of q.ties.endOfNeighbour.entries()){
  const points=m.approaches[0][1];
  const [x,y]=points[i?points.length-1:0];
  assert(Math.hypot(pos[0]-380000-x,pos[1]-170000-y)<.00002);
}
for(const bad of ['sha','realmSha','terrainSha','missing',null])for(const k of m.geometryTiles){
  const cells=tiles.filter(v=>v.id!==k||bad!=='missing').map(v=>v.id!==k||!bad?v:{...v,[bad]:'stale'});
  const test={landmarks:[],cells},claims=new Map();
  const chosen=registerCatalogue(test,claims,{landmarks:[m],tiles:catalogue.tiles});
  assert.equal(chosen.size,bad?0:1);assert.equal(test.landmarks.length,chosen.size);assert.equal(claims.size,0);
  if(!bad){
    const active=test.landmarks[0];assert.equal(active.kind,'bridge');
    for(const n of ['channel','approaches','plan'])assert.deepEqual(active[n],m[n]);
  }
}
const docs={};
for(const [part,v]of Object.entries(d.documents)){
  assert.equal(v.path,'docs/midford-'+part+'.csv');
  const [first,...lines]=checked(v).trim().split('\n'),head=first.split(',');
  docs[part]=lines.map(line=>{
    const data=line.split(',');assert.equal(data.length,head.length);
    return Object.fromEntries(head.map((field,i)=>[field,data[i]]));
  });
}
const {openings,profile,summary,contact,vaults,seats,surface,rays,tie,crests,flights}=docs;
assert.equal(openings.length,11);assert.equal(sum(openings,'samples'),44);
assert.equal(d.masonry.opening,6.4008);
assert.equal(d.length.masonry,106.0704);assert.equal(d.length.elevated,123.5);assert(d.length.plan>228);
for(const [i,u]of openings.entries()){
  assert.equal(+u.i,i+1);
  assert(Math.abs(+u.centre-d.masonry.centres[i])<.00002);
  assert(Math.abs(+u.eastEdge-u.westEdge-d.masonry.opening)<.00002);
  if(i)assert(Math.abs(+u.centre-openings[i-1].centre-d.masonry.pitch)<.00002);
  assert(Math.abs(+u.right_jamb_residual)<.088);
}
assert.equal(q.controls.length,33);
const exceptions=q.controls.filter(c=>c.error>2);
assert.deepEqual(exceptions.map(c=>c.arch),[1,4,6,7,9,10]);
assert(exceptions.every(c=>c.kind==='eastParapet'));
for(const c of q.controls){
  assert(c.paired&&c.count.every(n=>n>0));
  assert(Math.abs(Math.max(Math.abs(c.model-c.f2016),Math.abs(c.model-c.f2018_19))-c.error)<.00002);
}
assert.equal(profile.length,620);
for(const r of profile){
  assert(m.geometryTiles.includes(r.tile));
  if(r.paired==='True'){
    const e=Math.max(Math.abs(r.surface-r.h_2016),Math.abs(r.surface-r.h_later));
    assert(Math.abs(e-r.worst)<.0006);
  }else assert(!r.worst&&(!r.h_2016||!r.h_later));
}
for(const r of summary){
  const stats=q.sections.find(s=>s.measure===r.measure&&s.tile===r.tile);assert(stats);
  for(const n of ['total','samples','unpaired','over2','medianAbs','pct'])assert.equal(+r[n],stats[n]);
  assert.equal(+r.total,+r.samples+Number(r.unpaired));
  assert.equal(r.status,r.medianAbs<=1&&r.pct<=25?'within':'review');
  if(r.grid==='m sections'){
    const parts=profile.filter(x=>x.layer===r.measure&&(r.tile==='all'||x.tile===r.tile)&&x.paired==='True');
    assert.equal(parts.length,+r.samples);assert.equal(parts.filter(x=>+x.worst>2).length,+r.over2);
  }
}
const road=q.sections.find(s=>s.measure==='carriageway'&&s.tile==='all');
assert.deepEqual([road.samples,road.medianAbs,road.maxAbs],[124,.014,.173]);
const upper=q.sections.find(s=>s.measure==='upper'&&s.tile==='all');
const u=q.bounds.span,e=q.bounds.ends;
assert.deepEqual([upper.samples,upper.over2,upper.medianAbs],[1414,191,.083]);
assert.deepEqual([u.n+e.n,u.over2+e.over2],[upper.samples,upper.over2]);
assert.deepEqual([u.outer.n,u.outer.over2,u.outer.status],[227,124,'review']);
const crest=crests.find(x=>x.side==='east'&&x.width==='1');
assert.deepEqual([+crest.samples,+crest.over2,crest.status],[98,28,'review']);
assert.equal(sum(q.sides,'samples'),1013);assert.equal(sum(q.sides,'above2_3d'),62);
assert.equal(d.pointArchives.length,2);
for(const a of d.pointArchives){
  assert.equal(new URL(a.url).hostname,'environment.data.gov.uk');
  assert.match(a.sha256,/^[0-9a-f]{64}$/);
  for(const hash of Object.values(a.members))assert.match(hash,/^[0-9a-f]{64}$/);
}
for(const k of ['P_10393','P_10652'])assert(flights.some(f=>f.project===k&&f.data.endsWith('_s')));
assert.equal(m.channel.length,1);
assert.equal(m.channel[0][0],'river');
assert.deepEqual(m.channel[0][2],contact.filter(x=>x.layer==='river').map(x=>x.source));
assert(contact.every(c=>+c.opening===6));assert.equal(contact.length,7);
assert.equal(rays.length,16);assert.equal(sum(rays,'stations'),1492);assert.equal(sum(rays,'hits')+sum(rays,'misses'),0);
assert.equal(Math.min(...rays.map(r=>+r.separationPlan)),q.stream.minPlan);
assert(q.stream.minPlan>1.44&&q.stream.behind>8.6&&q.stream.added<21.62);
assert.equal(sum(vaults,'n'),64768);assert.equal(sum(vaults,'intersections'),0);
assert.equal(sum(seats,'tests'),129280);assert.equal(sum(seats,'floating'),0);
assert.equal(sum(tie,'n'),q.ties.positions);assert.equal(q.ties.uncovered+q.ties.originalTailChange,0);
assert.equal(tie.length,24);assert(tie.every(r=>r.mesh===m.sha&&+r.exposed===0&&+r.free===0&&+r.toeAbove<0&&+r.seamMax<.0131&&+r.maxStep<.025));
for(const level of [2,4,10,20]){
  const s=surface.find(x=>+x.level===level);
  assert(+s.roadSamples===53406&&+s.overlap===0&&+s.holes===0);
  assert.equal(vaults.filter(x=>+x.level===level).length,11);
  assert.equal(tie.filter(x=>+x.level===level).length,6);
}
console.log({key,samples:upper.samples,over2:upper.over2,parapets:'review',controls:q.controls.length,
  road:road.samples,arches:openings.length,seats:sum(seats,'tests'),stream:q.stream.positions,transition:q.ties.positions,staleCases:8});

// The next road keeps the old plan and fitting data. Its display mesh must
// follow the actual relief level, including on a retry without the landmark.
import {gunzipSync} from 'node:zlib';
import {roadContacts} from '../approach.js';
import {readField,terrainMesh} from '../terrain.js';
import * as site from '../realm/2_-4.js';
const {passages,landings,waterRelief}=site;
assert.equal(sha(read('approach.js')),q.adjacent.algorithm);
assert.equal(q.adjacent.source,d.adjacent);
const t=tiles[0],job={key:'land:'+t.id,terrainSha:t.terrainSha,sha:t.realmSha};
const buf=gunzipSync(read(t.terrain));assert.equal(sha(buf),job.terrainSha);
const field=readField(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
const old=structuredClone(passages),at=old.findIndex(p=>p[0]===d.adjacent);
assert(at!==-1);assert.equal(old[at][2].length,42);
assert.equal(docs.north.length,4);
for(const fieldName of ['key','terrainSha','sha'])assert.equal(roadContacts({...job,[fieldName]:'other'},null,passages),passages);
for(const row of docs.north){
  const spacing=+row.level;
  const mesh=terrainMesh(field,spacing,landings,waterRelief);
  const grade=roadContacts(job,mesh,passages);
  assert.deepEqual(passages,old);
  assert.equal(grade.length,passages.length);
  for(const [i,g]of grade.entries())if(i!==at)assert.equal(g,passages[i]);
  const [name,v,f,,,,r]=grade[at];
  assert.equal(name,d.adjacent);assert.equal(r[0],'road contact');
  assert.equal(v.length,3*row.vertices);assert.equal(f.length,3*row.faces);
  const edges=new Map(),boundary=new Map();let area=0;
  for(let i=0;i<f.length;i+=3){
    const [a,b,c]=f.slice(i,i+3).map(index=>3*index);
    const signed=(v[b]-v[a])*(v[c+1]-v[a+1])-(v[c]-v[a])*(v[b+1]-v[a+1]);
    assert(signed>0&&[v[a+2],v[b+2],v[c+2]].every(Number.isFinite));area+=signed/2;
    for(const [l,h]of [[a,b],[b,c],[c,a]]){
      const id=Math.min(l,h)+'_'+Math.max(l,h);
      const count=(edges.get(id)||0)+1;assert(count<=2);edges.set(id,count);
      if(!boundary.delete(id))boundary.set(id,[l,h]);
    }
  }
  assert(Math.abs(area-483.904057)<.001);
  assert.equal(boundary.size,+row.edges);
  assert.equal(v.length/3-edges.size+f.length/3,1);
  assert.equal(+row.nowClip,0);assert(+row.beforeClip>=11018&&+row.beforeWorst>.42);
  assert(+row.minimum>.017&&+row.northStep<=.018&&+row.southStep<=.018);
  assert.equal(+row.cutMovement,0);
  assert.equal(+row.over2,51);assert.equal(+row.n,481);
}
console.log({adjusted:d.adjacent,roadMeshes:docs.north.length,positions:sum(docs.north,'positions'),
  intersectionsBefore:sum(docs.north,'beforeClip'),intersectionsAfter:sum(docs.north,'nowClip')});
