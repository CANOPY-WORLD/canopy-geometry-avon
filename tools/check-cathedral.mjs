// Bristol Cathedral. Check both baselines and preserve readings that still require review.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';

const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const close = (a,b) => assert(Math.abs(a-b)<0.00002, a+' differs from '+b);
const id = 'bristol_cathedral';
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
const scene=read('landmarks/'+id+'/scene.js');
assert.equal(hash(scene),mark.sha);
assert.equal(scene.length,mark.bytes);
assert.equal(doc.sha,mark.sha);
assert.equal(hash(read(mark.proof.path)),mark.proof.sha);
assert.equal(read(mark.proof.path).length,mark.proof.bytes);
assert.deepEqual(mark.geometryTiles,['b_-18_6']);
assert.deepEqual(mark.hide.map(q=>q.group),['bld_osm_w48937931','bld_osm_w929874980']);
assert.deepEqual([mark.check.peak,mark.check.surface,mark.margin],['review','within','narrow']);
assert.equal(mark.parts,26508);

const pre=a.precedingGrid;
const dates=['2016-01-12','2019-01-17'];
const projects=['P_10390','P_10631'];
assert.notEqual(pre.beforeScene,a.geometryRevision.originalScene);
assert.equal(pre.currentScene,mark.sha);
assert.deepEqual([pre.before.n,pre.before.over2,pre.fixed.over2,pre.lost,pre.entered],[3348,650,662,9,41]);
assert.equal(pre.before.n+pre.entered-pre.lost,grid.n);
assert.deepEqual([pre.current.n,pre.current.over2],[grid.n,grid.over2]);
assert.equal(pre.commonAfter.over2+pre.lost,pre.fixed.over2);
assert.equal(pre.before.over2+pre.entered,pre.unionBefore.over2);
assert.equal(pre.current.over2+pre.lost,pre.unionAfter.over2);
assert.equal(pre.commonBefore.over2+pre.worsened-pre.improved,pre.commonAfter.over2);
assert.deepEqual([pre.revisedHeights,pre.controlRegions],[0,22]);
assert.equal(a.foundation.supported,a.foundation.points);
assert.deepEqual(a.entranceTests.map(q=>q.tests),[141,141]);
assert.equal(a.terrainContacts.components,1);
assert.deepEqual(a.terrainContacts.levels.map(t=>[t.spacing,t.lifted,t.hidden]),[[2,0,0],[4,0,0],[10,0,0],[20,0,0]]);
assert.deepEqual([a.coverage.samples,a.coverage.tall,a.coverage.absent,a.coverage.noNewGeometry],[3107,3040,0,20]);
assert.equal(a.planChange.was-a.planChange.restored,a.planChange.now);
assert.equal(a.planChange.newLoss,0);
assert.equal(a.turrets.length,6);
assert.equal(a.turrets.filter(t=>t.review).length,2);
const tests=a.heightControls;
assert.deepEqual([tests.scene,tests.reference],[mark.sha,pre.beforeScene]);
assert.equal(tests.controls.length,22);
assert.equal(tests.surveys.length,44);
const peaks=[];
for(const [j,t] of doc.checks.controls.entries()){
  const r=tests.controls[j];
  assert.equal(r.key,'C'+String(j+1).padStart(2,'0'));
  assert.equal(r.control,t.label);
  assert.equal(r.method,t.method);
  close(r.declared,t.top);
  const hist=tests.surveys.filter(q=>q.key===r.key);
  assert.deepEqual(hist.map(t=>t.date),dates);
  let high=0;
  for(const [k,q] of hist.entries()){
    const role=k?'national':'archive';
    const band=t.peak[role];
    assert(q.count>=0 && q.first>0);
    assert(q.hits<=q.first && q.count<=q.hits);
    assert.equal(q.gridGT2,t.surface[role].over2);
    assert.equal(q.gridGT2,q.overWithHit+q.overNoHit);
    assert.deepEqual(Object.keys(band.surveys),['ST5570/'+projects[k]]);
    assert.equal(q.atGrid,band.n);
    assert.equal(q.atGrid,band.surveys['ST5570/'+projects[k]]);
    close(q.grid95,band.p95);
    close(q.top,t.top);
    close(q.peakDiff,q.p95-t.top);
    high=Math.max(high,Math.abs(band.p95-t.top));
  }
  assert.equal(r.directHits,hist.reduce((s,d)=>s+d.hits,0));
  assert.equal(r.directMiss,hist.reduce((s,d)=>s+d.count,0));
  assert.equal(+r.gridN,t.surface.worse.n);
  assert.equal(r.gridOver2,t.surface.worse.over2);
  if(hist.every(p=>p.atGrid>=5)){
    close(+r.peak,high);
    assert.equal(r.grade,high>2?'review':'within');
    peaks.push(high);
  }else{
    assert.equal(r.grade,'limited');
    assert.equal(r.peak,'');
  }
}
const p=doc.checks.peakComparison;
assert.deepEqual([peaks.length,peaks.filter(x=>x>2).length],[p.n,p.over2]);
assert.deepEqual([p.n,p.over2],[19,9]);
close(peaks.sort((x,y)=>x-y)[9],p.medianAbs);
const transept=one(tests.controls.filter(q=>q.key==='C08'));
assert.deepEqual([transept.directHits,transept.directMiss,transept.gridOver2],[220,0,24]);
assert(transept.directMax<.27 && +transept.peak>10);
const dated=select(rows('dates'));
const prox=select(rows('proximity'));
assert.deepEqual([dated.length,prox.length],[4,2]);
for(const r of dated){
  const q=a.precedingReturns[r.period][r.kind==='first'?'first':'all'];
  assert.equal(+r.common+ +r.lost,+r.fixed);
  assert.equal(+r.common+ +r.added,+r.current);
  assert.equal(+r.common_over_after+ +r.lost,+r.fixed_over);
  assert.equal(+r.old_union_over,+r.old_over+ +r.added);
  assert.equal(+r.new_union_over,+r.current_over+ +r.lost);
  assert.equal(+r.new_union_over,q.combined[1].over2);
  assert.equal(+r.current,q.new.count);
  if(r.kind==='first'){
    const near=one(prox.filter(z=>z.period===r.period));
    assert.equal(+near.first,q.new.count);
    assert.equal(+near.over_2m,q.new.over2);
    assert.equal(+near.past_2m_3d,0);
    assert(+near.near_p90_m<+near.old_p90_m);
  }
}
const edit=one(select(rows('edits')));
assert.deepEqual([edit.before,edit.current],[pre.beforeScene,mark.sha]);
assert.equal(+edit.union_over,pre.unionAfter.over2);
const regional=rows('surfaces');
const surface=one(select(regional));
assert.deepEqual([+surface.paired,+surface.over_2m,+surface.parts,+surface.tested_xy],[grid.n,grid.over2,mark.parts,a.terrainContacts.projectedVertices]);
const total=(list,k)=>list.reduce((s,r)=>s+ +r[k],0);
assert.deepEqual(['previous_points','entered','left','paired','over_2m','surveys_gt4m'].map(k=>total(regional,k)),[95559,516,69,96006,17940,7600]);
assert.equal(total(regional,'previous_points')+total(regional,'entered')-total(regional,'left'),total(regional,'paired'));
assert.deepEqual(['first','over_2m','near_0_5m','near_open','near_open_steep'].map(k=>total(rows('proximity'),k)),[296219,45398,25980,13847,11821]);
console.log('Bristol Cathedral · 22 fixed controls, 44 dated readings, 3,040 elevated centres covered. Nine paired peaks require review.');
