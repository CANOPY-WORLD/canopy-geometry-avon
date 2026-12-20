// Site-root check. The two source grids stay offline.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerCatalogue} from '../landmarks.js';
const json=p=>JSON.parse(read(p)),hash=b=>createHash('sha256').update(b).digest('hex');
const meta=json('status.json'),catalogue=json('landmarks.json'),key='bristol_works';
const m=catalogue.landmarks.find(q=>q.key===key),tile=meta.cells.find(c=>c.id===m.tile);
const site=read('landmarks/'+key+'/scene.js'),evidence=read(m.proof.path);
assert.equal(hash(site),m.sha);assert.equal(site.length,m.bytes);
assert.equal(hash(evidence),m.proof.sha);assert.equal(evidence.length,m.proof.bytes);
const doc=JSON.parse(evidence),a=doc.additional,w=a.works,c=doc.checks,items=w.features;
assert.equal(doc.key,key);assert.equal(doc.sha,m.sha);
assert.deepEqual(m.geometryTiles,[tile.id]);assert.equal(tile.id,'b_-23_13');
for(const bad of ['sha','realmSha','terrainSha',null]){
  const active={cells:[bad?{...tile,[bad]:'stale'}:tile],landmarks:[]},claims=new Map();
  const marks=registerCatalogue(active,claims,{landmarks:[m],tiles:catalogue.tiles});
  assert.equal(marks.size,bad?0:1);assert.equal(active.landmarks.length,marks.size);
  assert.equal(claims.size,marks.size);
  if(!bad){
    assert.equal(claims.get(tile.id).length,31);
    assert.equal(new Set(m.hide.map(h=>h.group)).size,31);
    assert(m.hide.every(h=>h.tile===tile.id));
  }
}
const reports=meta.hydro.reported,facility=reports.records['defra_'+w.plant],out=reports.records['defra_'+w.outfall];
assert(facility.outline.inside&&facility.outline.sources.includes(w.outline));
assert(!facility.inCatchment&&!out.inCatchment);
assert.equal(facility.partner,out.id);assert.equal(out.partner,facility.id);assert.equal(out.plant,facility.id);
assert.equal(reports.byOutline[w.outline],'defra_'+facility.id);
const ids=[...site.toString().matchAll(/group\("(Layer\.sewage|Structure)\.([^"]+)"/g)].map(m=>m.slice(1));
assert.equal(ids.length,60);assert.deepEqual(ids.map(v=>v[1]).sort(),Object.keys(items).sort());
const numbers=Object.values(items),main=numbers.filter(f=>f.kind!=='apron');
for(const [k,n]of Object.entries({hall:8,basin:17,cell:11,tank:19,apron:5}))assert.equal(numbers.filter(v=>v.kind===k).length,n);
for(const [k,n]of Object.entries({observed:5,fitted:22,inferred:33}))assert.equal(numbers.filter(v=>v.level===k).length,n);
for(const [group,id]of ids){
  const f=items[id];
  assert.equal(group,f.kind==='hall'?'Structure':'Layer.sewage');
  if(f.kind==='hall')assert(f.planEN.length>=3&&f.status==='within');
  if(['basin','cell','apron'].includes(f.kind))assert.equal(f.level,'inferred');
  assert(f.bottom<f.top);
}
assert.equal(main.length,55);assert.equal(c.controls.length,main.length);
assert.equal(main.filter(f=>f.status==='review').length,18);
assert.equal(main.filter(f=>f.status==='within').length,37);
assert.equal(main.filter(f=>f.interpretedWalkway).length,14);
const [header,...csv]=read('docs/bristol-works.csv','utf8').trim().split('\n'),fields=header.split(',');
const seen=new Set();
for(const line of csv){
  const values=line.split(',');assert.equal(values.length,fields.length);
  const row=Object.fromEntries(fields.map((f,i)=>[f,values[i]]));
  const f=items[row.id];assert(f&&!seen.has(row.id));seen.add(row.id);
  assert.equal(row.status,f.status);assert.equal(row.kind,f.kind);assert.equal(row.source,f.level);
  assert.equal(+row.design,f.top);assert.equal(+row.n,f.samples);
  if(f.samples){
    assert.equal(+row.median,f.median);assert.equal(+row.over,f.percent);
    assert(Math.abs(+row.excess*100/f.samples-f.percent)<.0001);
  }
  if(f.kind==='apron')continue;
  const q=c.controls.find(item=>item.id===row.id);
  assert.equal(q.kind,f.level);assert.equal(q.top,f.top);
  assert.equal(q.surface.worse.status,f.status);assert.equal(q.surface.worse.n,f.samples);
  assert.equal(f.status,(f.median<=1&&f.percent<=25)?'within':'review');
  for(const year of ['2015','2018']){
    const s=q.peak[year];assert(s.n&&doc.surveys[year].start.startsWith(year));
    assert.equal(s.p95,+row['p95_'+year]);assert(Math.abs(s.p95+s.peakMinusP95-q.top)<.0002);
  }
}
assert.equal(seen.size,60);
const all=c.allTerrainCells.worse,{interior,edge}=a.comparison;
assert.equal(all.n,36051);assert.equal(all.over2,3985);assert.equal(all.medianAbs,.6);
for(const k of ['n','over2'])assert.equal(all[k],edge.worse[k]+interior.worse[k]);
assert.equal(edge.worse.status,'review');assert.equal(c.peaks.over2,1);
assert.equal(a.foundation.supported,a.foundation.points);assert.equal(a.foundation.bad,0);
assert.equal(a.foundation.tests,4*a.foundation.points);
console.log('Bristol works verified',seen.size,'plans,',all.n,'paired cells,',a.foundation.tests,'ground checks,',m.hide.length,'conditional replacements');
