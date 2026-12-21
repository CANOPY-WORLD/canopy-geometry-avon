// Check agreement between the station, its evidence and the cross-site tables.
// The source survey rasters are not part of the web release.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';

const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const close = (a,b) => assert(Math.abs(a-b)<0.00002, a+' differs from '+b);
const id = 'bristol_temple_meads';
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
assert.equal(mark.hide.length,7);
assert.equal(new Set(mark.hide.map(h=>h.group)).size,7);
assert.deepEqual(mark.geometryTiles,['b_-17_6']);
assert.equal(mark.margin,'narrow');
assert.equal(Object.keys(doc.surveys).length,2);
assert.deepEqual(Object.values(doc.surveys).map(s=>s.project).sort(),['P_10631','P_3362']);
assert.equal(previous.count,fixed.count);
assert.equal(fixed.over,previous.over-rev.improved+rev.worse);
assert.equal(previous.count+rev.added,union.count);
assert.equal(current.count+rev.missing,union.count);
assert.equal(current.over+rev.missing,union.over);
assert.equal(grid.n,current.count);
assert.equal(grid.over2,current.over);
close(grid.medianAbs,current.median);
close(grid.pct,100*grid.over2/grid.n);
assert.deepEqual(a.comparison.grid,doc.checks.allTerrainCells);
const mid=a.comparison.interior.worse,edge=a.comparison.edge.worse;
assert.equal(mid.n+edge.n,grid.n);
assert.equal(mid.over2+edge.over2,grid.over2);
const patches=doc.checks.controls.filter(p=>p.peak.national.n>=5 && p.peak.archive.n>=5);
const errors=patches.map(p=>Math.max(...['national','archive'].map(k=>Math.abs(p.top-p.peak[k].p95)))).sort((a,b)=>a-b);
assert.equal(doc.checks.controls.length,25);
assert.equal(errors.length,23);
close(errors[11],doc.checks.peakComparison.medianAbs);
assert.equal(errors.filter(v=>v>2).length,doc.checks.peakComparison.over2);
assert.equal(mark.check.paired,errors.length);
assert.equal(a.foundation.points,a.foundation.supported);
assert.equal(a.foundation.noHit+a.foundation.lifted+a.foundation.fullyBelow,0);
for (const part of ['platform','portico','building','trainShed','canopy']) {
  assert.equal(a.groundChecks[part].failed,0);
}
assert.equal(a.groundChecks.postRoofMiss,0);
assert.equal(a.roofSweep.belowEaveOrMiss,0);
assert.equal(a.trackBed.failures,0);
assert.equal(a.railClearance.nearFaces+a.railClearance.belowThreeMetres,0);
assert.equal(a.river.under13m15OverChannel,0);
assert.equal(a.river.overhangs.length,2);
assert(a.river.overhangs.every(x=>x.tests===x.covered && x.deckContact.supported===1));
assert.equal(a.coverage.absent,0);
assert.equal(a.terrainContacts.components,rev.contactComponents);
assert.deepEqual(a.terrainContacts.levels.map(l=>l.spacing),[2,4,10,20]);
assert(a.terrainContacts.levels.every(l=>!l.lifted&&!l.hidden));

const surfaces=rows('surfaces'),table=one(select(surfaces)),edit=one(select(rows('edits')));
for(const [k,value] of Object.entries({
  previous_points:previous.count,previous_over_2m:previous.over,paired:grid.n,over_2m:grid.over2,
  controls:patches.length,controls_over_2m:doc.checks.peakComparison.over2,left:rev.missing,entered:rev.added,
  improved:rev.improved,worsened:rev.worse,fixed_over_2m:fixed.over,union_points:union.count,union_over_2m:union.over,
  surveys_gt4m:a.interSurveyOverFour,parts:mark.parts,components:rev.contactComponents,
  tested_xy:a.terrainContacts.projectedVertices,source_bytes:mark.bytes
})) assert.equal(+table[k],value,k);
assert.equal(edit.before,rev.originalScene);
assert.equal(edit.current,mark.sha);
assert.equal(+edit.fixed_over,fixed.over);
assert.equal(+edit.control_regions,doc.checks.controls.length);
assert.equal(+edit.revised_levels,0);
assert.equal(+edit.union_before_over,previous.over+rev.added);
const proximity=one(select(rows('proximity')));
for (const d of select(rows('dates'))) {
  const r=one(select(rows('returns')).filter(x=>x.survey_period===d.period && x.returns===d.kind));
  assert.equal(+r.before_over_2m-Number(r.after_over_2m),+r.improved-Number(r.worsened));
  assert.equal(+r.matched,+d.common);
  assert.equal(+d.current,+d.common+Number(d.added));
  assert.equal(+d.union,+d.current+Number(d.lost));
  assert.equal(+d.common_over_after,+r.after_over_2m);
  assert.equal(+d.fixed_over,+d.common_over_after+Number(d.lost));
  assert.equal(+d.current,a.returns[d.kind].n);
  assert.equal(+d.current_over,a.returns[d.kind].over2);
  if (d.kind==='first') {
    assert.equal(proximity.period,d.period);
    assert.equal(+proximity.first,+d.current);
    assert.equal(+proximity.over_2m,+d.current_over);
    assert.equal(+proximity.other_over_2m+Number(proximity.near_open),+d.current_over);
  }
}
assert.equal(select(rows('dates')).length,2);
assert.equal(surfaces.length,15);
const sum=key=>surfaces.reduce((s,row)=>s+Number(row[key]),0);
assert.equal(sum('paired'),sum('previous_points')+sum('entered')-sum('left'));
assert.equal(sum('fixed_over_2m'),sum('previous_over_2m')-sum('improved')+sum('worsened'));
console.log({id,paired:grid.n,over:grid.over2,originalCount:fixed.count,originalOver:fixed.over,
  controls:patches.length,foundations:a.foundation.points,trackBed:a.trackBed.probeCount,
  allPaired:sum('paired'),allOver:sum('over_2m')});

const references=[];
for (const row of surfaces) {
  const item=one(json('landmarks.json').landmarks.filter(m=>m.key===row.key));
  const controls=json(item.proof.path).checks.controls;
  for (const q of controls) {
    assert(q.model.samples>0 && Number.isFinite(q.model.p95) && q.model.maximum>=q.model.p95);
    assert(Number.isFinite(q.top));
    for (const x of Object.values(q.peak)) if (x.n) close(x.peakMinusP95,q.top-x.p95);
    references.push(q);
  }
}
console.log({sampledControls:references.length,pairedControls:references.filter(q=>q.peak.national.n>=5&&q.peak.archive.n>=5).length});
