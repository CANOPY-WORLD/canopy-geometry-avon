// Bath Abbey. Check both baselines, the measured bands and the scope of the diagnostic counts.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';

const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const close = (a,b) => assert(Math.abs(a-b)<0.00002, a+' differs from '+b);
const id = 'bath_abbey';
function rows(name) {
  const [header,...lines] = read('docs/landmark-'+name+'.csv','utf8').trimEnd().split(/\r?\n/);
  const keys=header.split(',');
  assert.equal(new Set(keys).size,keys.length);
  return lines.map(line=>{
    // The five summary tables contain only plain fields.
    assert(!line.includes('"'));
    const fields=line.split(',');
    assert.equal(fields.length,keys.length);
    return Object.fromEntries(keys.map((k,i)=>[k,fields[i]]));
  });
}
function one(list) {
  assert.equal(list.length,1);
  return list[0];
}
const select = list => list.filter(x=>x.key===id);
const mark = one(select(json('landmarks.json').landmarks));
const doc = json(mark.proof.path);
const a = doc.additional;
const grid = doc.checks.allTerrainCells.worse;
const rev = a.geometryRevision;
const [previous,fixed,current,union] = rev.comparison;
assert.equal(doc.sha,mark.sha);
assert.equal(hash(read('landmarks/'+id+'/scene.js')),mark.sha);
assert.equal(hash(read(mark.proof.path)),mark.proof.sha);

assert.equal(mark.hide.length,1);
assert.equal(mark.hide[0].group,'bld_osm_w39333604');
assert.deepEqual(mark.geometryTiles,['b_-1_-2']);
assert.deepEqual([mark.check.peak,mark.check.surface,mark.margin],['review','review','narrow']);
assert.deepEqual(Object.values(doc.surveys).map(s=>s.project).sort(),['P_10652','P_3362']);
assert.equal(read(mark.proof.path).length,mark.proof.bytes);
const scene = read('landmarks/'+id+'/scene.js','utf8');
assert.equal(Buffer.byteLength(scene),mark.bytes);
assert.equal((scene.match(/group\("Openwork",\[/g)||[]).length,8);
assert.equal((scene.match(/wall\("Transept.ashlar",/g)||[]).length,4);
assert.equal((scene.match(/group\("Recess(?:\.\d+)?",\[/g)||[]).length,12);
assert.equal((scene.match(/group\("Lower.light",\[/g)||[]).length,4);
for (const label of ['North.chapel','South.chapel']) assert.equal(scene.split('group("'+label+'",[').length,2);
const prior = a.precedingGrid;
assert.notEqual(a.geometryRevision.originalScene,prior.beforeScene);
assert.equal(prior.currentScene,mark.sha);
assert.equal(prior.before.n+prior.entered-prior.lost,prior.current.n);
assert.equal(prior.before.over2-prior.improved+prior.worsened,prior.fixed.over2);
assert.equal(prior.lost,0);
assert.equal(prior.current.over2,grid.over2);
assert.equal(prior.current.n,grid.n);
assert.equal(prior.fixed.n,prior.before.n);
assert.equal(prior.current.n,prior.unionAfter.n);
const now = one(select(rows('edits')));
const summary = one(select(rows('surfaces')));
assert.equal(now.before,prior.beforeScene);
assert.equal(now.current,mark.sha);
for (const [x,y] of Object.entries({fixed_over:prior.fixed.over2,better:prior.improved,worse:prior.worsened,original:prior.before.n,over_before:prior.before.over2,added:prior.entered,lost:prior.lost,control_regions:18,revised_levels:0}))assert.equal(+now[x],y);
for (const [x,y] of Object.entries({previous_points:previous.count,previous_over_2m:previous.over,paired:grid.n,over_2m:grid.over2,controls:18,controls_over_2m:12,left:rev.missing,entered:rev.added,improved:rev.improved,worsened:rev.worse,fixed_over_2m:fixed.over,union_points:union.count,union_over_2m:union.over,source_bytes:mark.bytes,tested_xy:a.terrainContacts.projectedVertices}))assert.equal(+summary[x],y);
assert.equal(current.count,grid.n);
assert.equal(current.over,grid.over2);
assert.equal(grid.status,'review');
close(grid.medianAbs,+summary.median_m);
close(grid.pct,+summary.over_2m_pct);
const {interior,edge}=a.comparison;
for(const k of ['n','over2'])assert.equal(interior.worse[k]+edge.worse[k],grid[k]);
assert.equal(a.planChange.now,a.coverage.absent);
assert.equal(a.planChange.was-a.planChange.restored,a.planChange.now);
assert.equal(a.planChange.newLoss,0);
assert.equal(a.planChange.mixed+a.planChange.clear,a.planChange.now);
assert.equal(a.foundation.points,a.foundation.supported);
assert.equal(a.terrainContacts.components,1);
assert.deepEqual(a.terrainContacts.levels.map(x=>x.spacing),[2,4,10,20]);
for(const r of a.terrainContacts.levels)assert.equal(r.lifted+r.hidden,0);
assert.equal(doc.checks.controls.length,18);
const errors=doc.checks.controls.map(q=>{
 assert(q.model.samples>0 && q.model.p95<=q.model.maximum);
 return Math.max(...Object.values(q.peak).map(a=>{
  assert(a.n>=5);
  close(q.top-a.p95,a.peakMinusP95);
  return Math.abs(a.peakMinusP95);
 }));
});
assert.equal(errors.filter(v=>v>2).length,doc.checks.peakComparison.over2);
assert.equal(doc.checks.peakComparison.status,'review');
for(const r of Object.values(a.eastAisles)){
 assert(r.railU>35 && r.outward>2 && r.tipN>=2 && r.railN>=3 && r.roof>=8 && r.roof<r.roofStrip);
 assert(r.slope<0 && r.threshold>r.high);
 close(r.railU-r.outward,33.032);
}
assert(a.shoulders.FW.merlon>a.shoulders.FE.merlon);
assert.equal(Object.values(a.shoulders).reduce((n,r)=>n+r.low+r.high,0),96);
assert.equal(a.openRibs.towers,8);
assert.equal(a.openRibs.directions,32);
assert(a.openRibs.before===0 && a.openRibs.after>0 && a.openRibs.after<a.openRibs.rays);
assert.equal(a.transeptScreens.length,12);
for(const s of a.transeptScreens) assert(s.glass>0 && s.open===0 && s.setback>.4);
for(const row of select(rows('dates'))){
 const f=a.precedingReturns[row.period][row.kind==='full'?'all':'first'];
 assert.equal(+row.fixed,f.old.count);
 assert.equal(+row.fixed_over,f.original[1].over2);
 assert.equal(+row.current,f.new.count);
 assert.equal(+row.current_over,f.new.over2);
 assert.equal(+row.common_over_before,f.intersection[0].over2);
 assert.equal(+row.common_over_after,f.intersection[1].over2);
 assert.equal(+row.added,f.entered);
 assert.equal(+row.lost,f.lost);
 assert.equal(f.new.count,a.returns[row.kind].n);
 assert.equal(f.new.over2,a.returns[row.kind].over2);
}
assert.equal(select(rows('dates')).length,2);
const dist=one(select(rows('proximity')));
assert.equal(+dist.first,a.returns.first.n);
assert.equal(+dist.over_2m,a.returns.first.over2);
assert.equal(+dist.near_open+Number(dist.other_over_2m),+dist.over_2m);
console.log({id,centres:grid.n,over:grid.over2,restored:a.planChange.restored,uncovered:a.planChange.now,controls:errors.length,review:doc.checks.peakComparison.over2});
