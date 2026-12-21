// SS Great Britain. Test both comparisons and keep a separate dated platform.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';

const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const close = (a,b) => assert(Math.abs(a-b)<0.00002, a+' differs from '+b);
const id = 'ss_great_britain';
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
assert.deepEqual(mark.geometryTiles,['b_-19_6']);
assert.deepEqual(mark.hide.map(q=>q.group),['bld_osm_w48859354']);
assert.deepEqual([mark.check.peak,mark.check.surface,mark.margin],['review','within','narrow']);
assert.equal(mark.parts,12914);
const build=(await import('../landmarks/ss_great_britain/scene.js')).default;
const cmd=kind=>(name,...args)=>({kind,name,args,at(...pose){this.pose=pose;return this},annotate(){return this}});
const root=build(Object.fromEntries(['group','box','post','wall','hip_roof','pattern','extrude'].map(k=>[k,cmd(k)])));
assert.equal(root.name,id);
const assembly=one(root.args[0]);
const layers=assembly.args[0].filter(x=>x.name.startsWith('Layer.'));
assert.deepEqual(layers.map(g=>g.name),['Layer.rivers.GlassSea','Layer.bridge.Ship2024']);
const piece=(g,name)=>one(g.args[0].filter(x=>x.name===name));
const stage=piece(layers[1],'Raised.surface');
for(const q of stage.args[0].filter(x=>/^Panel(\.|$)/.test(x.name)))close(q.pose[2]+q.args[2],13.822);
assert.equal(stage.args[0].filter(x=>x.name.split('.')[0]==='Panel').length,12);
assert.equal(assembly.args[0].some(g=>g.name==='Docks'&&g.args[0].some(x=>x.name==='Open.gangway')),false);
assert(piece(piece(assembly,'Docks'),'Museum.gangway'));
assert(piece(piece(assembly,'Weather.deck'),'Skylight.2'));
assert(piece(piece(assembly,'Single.funnel'),'Inset'));

const pre=a.precedingGrid;
const dates=['2016-01-12','2019-01-17','2021-09-21','2024-04-22'];
assert.notEqual(pre.beforeScene,a.geometryRevision.originalScene);
assert.equal(pre.currentScene,mark.sha);
assert.deepEqual([pre.before.n,pre.before.over2,pre.fixed.over2,pre.lost,pre.entered],[2001,397,385,12,1]);
assert.equal(pre.before.n+pre.entered-pre.lost,grid.n);
assert.deepEqual([pre.current.n,pre.current.over2],[grid.n,grid.over2]);
assert.equal(pre.commonAfter.over2+pre.lost,pre.fixed.over2);
assert.equal(pre.before.over2+pre.entered,pre.unionBefore.over2);
assert.equal(pre.current.over2+pre.lost,pre.unionAfter.over2);
assert.equal(pre.commonBefore.over2+pre.worsened-pre.improved,pre.commonAfter.over2);
assert.deepEqual([pre.revisedHeights,pre.controlRegions],[2,21]);
assert.deepEqual([a.foundation.supported,a.foundation.points],[2084,2084]);
assert.deepEqual([a.outline.supported,a.outline.points],[1597,1597]);
assert.equal(a.terrainContacts.components,1);
assert.deepEqual(a.terrainContacts.levels.map(t=>[t.spacing,t.lifted,t.hidden]),[[2,0,0],[4,0,0],[10,0,0],[20,0,0]]);
assert.deepEqual([a.coverage.samples,a.coverage.tall,a.coverage.absent,a.coverage.noNewGeometry],[1184,1151,0,0]);
assert.deepEqual([a.gangways.feet,a.gangways.supported,a.gangways.points],[6,6,102]);
assert.deepEqual(a.gangways.boardwalks.map(k=>[k.tests,k.gap]),[[1505,0],[1505,0]]);
assert.deepEqual([a.dock.fullFootprint,a.dock.missing,a.dock.missingHull,a.dock.filmMiss],[96333,0,0,0]);
const modes=new Set();
for(const test of a.glassEdge.visibility){
  modes.add(JSON.stringify([test.stage,test.film]));
  assert.deepEqual(test.samples.map(q=>q.n),[40019,36830]);
  for(const q of test.samples){
    assert.deepEqual(q.above.slice(0,2),[0,0]);
    assert(q.above[2]>0 && q.above[3]>0);
    assert(q.clearance[0]>0 && q.clearance[1]>0);
  }
}
assert.equal(modes.size,4);
const byDate=a.bridgeEvidence.byDate.filter(r=>r.area==='control-04');
assert.deepEqual(byDate.map(r=>r.date),dates);
assert.deepEqual(byDate.map(r=>r.first),[13,22,17,16]);
assert(byDate.slice(0,3).every(r=>r.high<9));
assert.deepEqual([byDate[3].low,byDate[3].p50,byDate[3].high],[13.805,13.822,13.84]);
for(const [j,r] of byDate.entries()){
  const q=a.datedPlatform.comparison[r.date];
  assert.equal(q.allOn.n,r.first);
  assert.equal(q.allOn.over2,j===3?0:r.first);
  assert.equal(q.noPlatform.over2,j===3?r.first:0);
}
assert.deepEqual(a.bridgeEvidence.profiles.map(r=>r.samples),[38,28]);
assert.deepEqual(a.stackEvidence.byDate.filter(r=>r.radius===1.52).map(r=>r.top_band),[8,0,16,7]);
assert.deepEqual(a.yardEvidence.byDate.map(r=>r.n),[22,21,37,0,16,6,22,0]);
assert(a.yardEvidence.byDate.filter(r=>r.date===dates[2]).every(r=>r.new_axis>r.old_axis));
assert.equal(a.aftProfile.byDate.length,12);
const peaks=[];
assert.deepEqual(a.controlRevisions.filter(r=>r.original!==r.revised).map(r=>r.id),[3,4]);
for(const [n,r] of doc.checks.controls.entries()){
  const record=a.controlRevisions[n];
  assert.equal(record.name,r.label);
  close(record.revised,r.top);
  const both=[r.peak.archive,r.peak.national];
  assert.deepEqual(record.samples,both.map(x=>x.n));
  if(both.every(x=>x.n>=5)){
    const diff=Math.max(...both.map(x=>Math.abs(x.p95-r.top)));
    close(record.error2016and19,diff);
    close(record.priorError,Math.max(...both.map(x=>Math.abs(x.p95-record.original))));
    peaks.push(diff);
  }else assert.equal(record.error2016and19,null);
}
const p=doc.checks.peakComparison;
assert.deepEqual([doc.checks.controls.length,peaks.length,peaks.filter(n=>n>2).length],[21,14,6]);
assert.deepEqual([p.n,p.over2],[14,6]);
peaks.sort((u,v)=>u-v);
close((peaks[6]+peaks[7])/2,p.medianAbs);
const dated=select(rows('dates'));
const prox=select(rows('proximity'));
assert.deepEqual([dated.length,prox.length],[8,4]);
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
    const pair=a.surfaceProximity.dates.filter(x=>x.period===r.period);
    assert.equal(pair.length,2);
    // The deck cover changes some dates in opposite directions. Check each count against the fixed union.
    const expected={'2016-01-12':[100,96],'2019-01-17':[40,40],'2021-09-21':[65,67],'2024-04-22':[169,170]};
    assert.deepEqual(pair.map(p=>Number(p.union_over2)),expected[r.period]);
    assert(+pair[1].over_2m<+pair[0].over_2m);
    assert(+pair[1].near_median_m<+pair[0].near_median_m);
    assert.equal(+pair[1].past_2m_3d,+near.past_2m_3d);
  }
}
const edit=one(select(rows('edits')));
assert.deepEqual([edit.before,edit.current],[pre.beforeScene,mark.sha]);
assert.equal(+edit.union_over,pre.unionAfter.over2);
const regional=rows('surfaces');
const surface=one(select(regional));
assert.deepEqual([+surface.paired,+surface.over_2m,+surface.parts,+surface.tested_xy],[grid.n,grid.over2,mark.parts,a.terrainContacts.projectedVertices]);
const total=(list,k)=>list.reduce((s,r)=>s+ +r[k],0);
assert.equal(total(rows('edits'),'control_regions'),179);
for(const r of regional){
  assert.equal(+r.left,+r.left_within_2m+Number(r.left_over_2m));
  assert.equal(+r.worsened,+r.shared_worsened+Number(r.left_within_2m));
  assert.equal(+r.fixed_over_2m,+r.previous_over_2m-Number(r.improved)+Number(r.worsened));
}
assert.deepEqual(['left','left_within_2m','left_over_2m','worsened','shared_worsened'].map(k=>total(regional,k)),[69,6,63,205,199]);
assert.equal(+surface.shared_worsened,pre.worsened);
assert.equal(+surface.left_within_2m,pre.lost-pre.before.over2+pre.commonBefore.over2);
assert.equal(+surface.worsened,pre.worsened+Number(surface.left_within_2m));
assert.equal(total(regional,'previous_points')+total(regional,'entered')-total(regional,'left'),total(regional,'paired'));
console.log('SS Great Britain · 21 fixed masks, 14 paired, six exceed 2 m. Four dates and four display settings checked.');
