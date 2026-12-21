// Cabot Tower. Keep survey failures separate from the supplementary rail checks.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';

const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const close = (a,b) => assert(Math.abs(a-b)<0.00002, a+' differs from '+b);
const id = 'cabot_tower';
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
assert.equal(mark.hide[0].group,'bld_osm_w22751075');
assert.deepEqual(mark.geometryTiles,['b_-19_6']);
assert.deepEqual([mark.check.peak,mark.check.surface,mark.margin],['review','review','narrow']);
assert.deepEqual(Object.values(doc.surveys).map(s=>s.project).sort(),['P_10390','P_10631']);
assert.equal(read(mark.proof.path).length,mark.proof.bytes);
const scene = read('landmarks/'+id+'/scene.js','utf8');
assert.equal(Buffer.byteLength(scene),mark.bytes);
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
for (const [x,y] of Object.entries({fixed_over:prior.fixed.over2,better:prior.improved,worse:prior.worsened,original:prior.before.n,over_before:prior.before.over2,added:prior.entered,lost:prior.lost,control_regions:8,revised_levels:0}))assert.equal(+now[x],y);
for (const [x,y] of Object.entries({previous_points:previous.count,previous_over_2m:previous.over,paired:grid.n,over_2m:grid.over2,controls:3,controls_over_2m:3,left:rev.missing,entered:rev.added,improved:rev.improved,worsened:rev.worse,fixed_over_2m:fixed.over,union_points:union.count,union_over_2m:union.over,source_bytes:mark.bytes,tested_xy:a.terrainContacts.projectedVertices}))assert.equal(+summary[x],y);
assert.equal(current.count,grid.n);
assert.equal(current.over,grid.over2);
assert.equal(grid.status,'review');
close(grid.medianAbs,+summary.median_m);
assert.equal(grid.n,39);
assert.equal(grid.over2,26);
assert.equal(a.interSurveyOverFour,21);
assert.deepEqual([a.planChange.was,a.planChange.now,a.planChange.newLoss],[2,2,0]);
assert(a.planChange.partial.every(n=>n>0 && n<a.planChange.samples));
assert.equal(doc.checks.controls.length,8);
const eligible = doc.checks.controls.filter(c=>Math.min(c.peak.national.n,c.peak.archive.n)>=5);
assert.equal(eligible.length,3);
for(const c of eligible){
  const worst=Math.max(...['archive','national'].map(name=>Math.abs(c.top-c.peak[name].p95)));
  assert(worst>2);
}
assert.equal(doc.checks.peakComparison.status,'review');
assert.equal(doc.checks.peakComparison.over2,3);
assert.equal(a.door.stepTests,93);
assert.equal(a.door.openingTests,1936);
assert.equal(a.door.openingTests,a.door.clearOfWall);
assert(a.door.minimum>=.038 && a.door.lowStep>0);
assert.equal(a.foundation.supported,a.foundation.points);
assert.equal(a.terrainContacts.components,1);
assert.deepEqual(a.terrainContacts.levels.map(s=>s.spacing),[2,4,10,20]);
assert(a.terrainContacts.levels.every(t=>!t.lifted && !t.hidden));
assert.equal(a.terrainContacts.projectedVertices,+summary.tested_xy);
assert.equal(a.terrainContacts.projectedVertices,76202);
for(const name of ['Wrought.light','Stone.button','Bowed.gallery','Stone.panels']){
  assert.equal(scene.split('group("'+name+'",[').length-1,4);
}
assert(!scene.includes('wall("Wrought.arch"'));
const light=a.lighting,slots=light.sampleTests;
assert.deepEqual([slots.lowerSlots,slots.upperSlots,slots.arches],[64,80,4]);
assert(slots.clearRays===85776 && slots.railRays===2888);
assert.deepEqual(light.perFlight.map(p=>p.survey),['2016-01-12','2019-01-17']);
assert.equal(light.perFlight.reduce((n,p)=>n+p.returns,0),light.total);
assert.deepEqual([light.total,light.closer,light.further],[13,11,1]);
assert(light.medianBefore>light.medianAfter && light.sides.sideY.echoes===5);
const {low,cap_m,high}=light.sides.sideY;
assert(low<=cap_m && cap_m<=high && light.sides.sideX.cap_m<cap_m);
const dates=select(rows('dates')),proximity=select(rows('proximity')),returns=select(rows('returns'));
assert.deepEqual([dates.length,proximity.length,returns.length],[4,2,4]);
for(const row of dates){
  const f=a.precedingReturns[row.period][row.kind==='full'?'all':'first'];
  for(const [x,y] of Object.entries({fixed:f.old.count,old_over:f.old.over2,fixed_over:f.original[1].over2,current:f.new.count,current_over:f.new.over2,common:f.intersection[0].count,common_over_before:f.intersection[0].over2,common_over_after:f.intersection[1].over2,lost:f.lost,added:f.entered}))assert.equal(+row[x],y);
  const r=one(returns.filter(v=>v.survey_period===row.period && v.returns===row.kind));
  assert.equal(+r.matched,+row.common);
  assert.equal(+r.before_over_2m,+row.common_over_before);
  assert.equal(+r.after_over_2m,+row.common_over_after);
  if(row.period.startsWith('2019')){
    assert.equal(f.new.count,a.returns[row.kind].n);
    assert.equal(f.new.over2,a.returns[row.kind].over2);
  }
  if(row.kind==='first'){
    const q=one(proximity.filter(x=>x.period===row.period));
    assert.equal(+q.first,+row.current);
    assert.equal(+q.over_2m,+row.current_over);
    assert(+q.near_open<=+q.near_0_5m && +q.near_0_5m<=+q.over_2m);
  }
}
const regional=rows('surfaces');
assert.equal(regional.length,15);
assert.equal(regional.filter(x=>x.grid==='within' && x.control_test==='within').length,10);
assert.equal(regional.reduce((n,x)=>n+Number(x.paired),0),96006);
console.log({id,paired:grid.n,over:grid.over2,dated:dates.length,rail:light.total,openings:slots.lowerSlots+slots.upperSlots,review:grid.status});
