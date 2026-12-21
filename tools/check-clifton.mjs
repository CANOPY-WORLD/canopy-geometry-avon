// Clifton. Keep paired height checks independent from the selected road band.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read,existsSync} from 'node:fs';

const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const close = (a,b) => assert(Math.abs(a-b)<0.00002, a+' differs from '+b);
const id = 'clifton_suspension_bridge';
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
assert.deepEqual(mark.geometryTiles,['b_-20_6','b_-20_7']);
assert.deepEqual(mark.hide.map(q=>q.group),['bld_osm_w379999560','bld_osm_w379999559']);
assert.deepEqual([mark.check.peak,mark.check.surface,mark.margin],['within','review','narrow']);
assert.equal(mark.parts,26719);
assert.deepEqual(mark.spans,['osm_w3578235','ramp1_w377184275','ramp0_w377184274','ramp0_w377184335','ramp1_w865979002','ramp0_w865979000','ramp1_w377184327','ramp1_w377184334','ramp1_w377184273']);
assert.deepEqual(mark.spanCheck,['review',216,216,6.662,119,true]);
const build=(await import('../landmarks/clifton_suspension_bridge/scene.js')).default;
const cmd=kind=>(name,...args)=>({kind,name,args,at(...pose){this.pose=pose;return this},annotate(){return this}});
const root=build(Object.fromEntries(['group','box','post','wall','hip_roof','pattern','extrude'].map(k=>[k,cmd(k)])));
assert.equal(root.name,id);
const assembly=one(root.args[0]);
const piece=(g,name)=>one(g.args[0].filter(x=>x.name===name));
const axis=piece(assembly,'Gorge.axis');
assert.deepEqual(axis.args[0].map(g=>g.name),['Leigh.Woods.abutment','Clifton.abutment','Deck','Suspension','Underside','Leigh.Woods.tower','Clifton.tower']);
for(const side of ['Leigh.Woods','Clifton']){
  const tower=piece(axis,side+'.tower');
  for(const k of ['Land.arch','Gorge.arch','Saddle.chamber'])piece(tower,k);
  piece(piece(axis,side+'.abutment'),'Gorge.face');
}
for(const side of ['North','South']){
  const links=piece(piece(axis,'Suspension'),side);
  for(const name of ['Link.series','Link.series.2','Link.series.3','Footway'])piece(links,name);
}
function count(tree){
  if(tree.kind==='group'){
    const children=tree.args[0];
    assert.equal(children.length,new Set(children.map(o=>o.name)).size);
    return children.reduce((total,item)=>total+count(item),0);
  }
  if(tree.kind==='pattern'){
    const [part,places]=tree.args;
    assert.equal(places.length,new Set(places.map(p=>p[0])).size);
    assert(places.every(p=>p.slice(1).every(Number.isFinite)));
    return places.length*count(part);
  }
  assert(['box','post','wall','extrude'].includes(tree.kind));
  return 1;
}
assert.equal(count(root),mark.parts);
for(let i=0;i<3;i++)close(root.pose[i]+assembly.pose[i],mark.worldPose[i]);
close(assembly.pose[3],mark.worldPose[3]);

const pre=a.precedingGrid;
assert.notEqual(pre.beforeScene,a.geometryRevision.originalScene);
assert.equal(pre.currentScene,mark.sha);
assert.deepEqual([pre.before.n,pre.before.over2,pre.fixed.over2,pre.lost,pre.entered],[3486,1784,1756,8,352]);
assert.equal(pre.before.n+pre.entered-pre.lost,grid.n);
assert.deepEqual([pre.current.n,pre.current.over2],[grid.n,grid.over2]);
assert.deepEqual([grid.n,grid.over2,grid.medianAbs,a.interSurveyOverFour],[3830,1871,1.79494,1374]);
assert.deepEqual([doc.checks.allTerrainCells.national.n,doc.checks.allTerrainCells.archive.n,doc.checks.allTerrainCells.archive.n-grid.n],[3830,3850,20]);
assert(a.interSurveyOverFour<=grid.over2&&a.interSurveyOverFour/grid.n>0.25);
assert.equal(pre.commonAfter.over2+pre.lost,pre.fixed.over2);
assert.equal(pre.before.over2+pre.entered,pre.unionBefore.over2);
assert.equal(pre.current.over2+pre.lost,pre.unionAfter.over2);
assert.equal(pre.commonBefore.over2+pre.worsened-pre.improved,pre.commonAfter.over2);
assert.deepEqual([pre.revisedHeights,pre.controlRegions,pre.improved,pre.worsened],[0,2,39,11]);
const peaks=[];
for(const [j,q] of doc.checks.controls.entries()){
  const check=a.controlRevisions[j],both=[q.peak.national,q.peak.archive];
  assert.equal(check.original,q.top);
  assert.equal(check.revised,q.top);
  assert.equal(q.top,[105.706,106.624][j]);
  assert.deepEqual(check.samples,both.map(u=>u.n));
  assert(both.every(u=>u.n>=5));
  const err=Math.max(...both.map(u=>Math.abs(q.top-u.p95)));
  close(err,check.error2019and21);
  close(err,check.priorError);
  peaks.push(err);
}
assert.equal(peaks.length,2);
assert(Math.max(...peaks)<0.31);
close((peaks[0]+peaks[1])/2,doc.checks.peakComparison.medianAbs);
const dates=['2016-01-12','2019-01-17','2021-09-21','2024-04-22'];
const {profiles,dates:flights,first,grid:overlay}=a.levels;
assert.deepEqual(flights.map(x=>x.date),dates);
assert.equal(profiles.length,39);
const at=(name,x)=>a.fit[name].coefficients.reduce((y,c)=>y*x+Number(c),0);
for(const [i,[start,deck,chain,ground]] of profiles.entries()){
  assert.equal(start,9+5*i);
  assert(Math.abs(at('carriageway',start+2.5)-deck)<=0.0051);
  assert(Math.abs(at('chains',start+2.5)-chain)<=0.0051);
  assert(ground<deck && deck<chain);
}
for(const {date,segments} of flights){
  const pass=one(first.filter(q=>q.date===date));
  const survey=a.surveys[date.slice(0,4)];
  assert.equal(survey.date,date);
  assert.equal(survey.centre.stations.n,197);
  assert.equal(survey.deckBand.stations.n,197);
  assert.equal(segments.length,profiles.length);
  const totals=[0,0,0,0];
  for(const values of segments){
    const [n,below,band,high]=values;
    assert.equal(values.length,4);
    assert(values.every(x=>Number.isInteger(x)&&x>=0));
    assert(band>=5&&below+band+high<=n);
    values.forEach((v,k)=>totals[k]+=v);
  }
  assert.deepEqual(totals,[pass.n,pass.under76,pass.road_band,pass.above83]);
}
assert.deepEqual(overlay.map(z=>[z.date,z.n,z.cells_with_both,z.under76,z.under76_within_ground_2m]),[[dates[1],929,412,443,41],[dates[2],929,106,129,4]]);
assert.deepEqual(first.filter(q=>q.under76_dtm2!==undefined).map(q=>[q.date,q.under76,q.under76_dtm2]),[[dates[1],567,520],[dates[2],168,161]]);
const river=a.crossing.river.probes;
assert.equal(a.crossing.river.sha,mark.sha);
assert.equal(river.crossing,river.waterPlan+river.estimatedBank-river.both);
assert.deepEqual([river.crossing,river.noDeck,...river.terrainIntersect],[26737,0,0,0,0,0]);
assert.deepEqual(river.terrainSpacings,[2,4,10,20]);
assert.deepEqual(river.offsets.map(x=>x.offset),[-4,-2,0,2,4]);
for(const u of river.offsets){
  assert(u.westStart<u.waterStart&&u.waterStart<u.westEnd);
  assert(u.westEnd<u.eastStart&&u.eastStart<u.eastEnd&&u.eastEnd<u.waterEnd);
}
assert.deepEqual(a.crossing.paths.map(r=>r.ground.samples),[30001,31027,31027]);
for(const {ground:g,obstructions:o} of a.crossing.paths){
  assert.equal(g.samples,g.stations*g.transverse);
  assert.equal(g.side,o.side);
  assert.equal(g.halfWidth,o.halfWidth);
  assert.deepEqual([g.missed,g.high,g.low,o.overheadHits,...g.terrainAbove],[0,0,0,0,0,0,0,0]);
  assert(g.minMargin.every(n=>n>0));
}
assert.equal(a.terrainContacts.components,1);
assert(a.terrainContacts.levels.every(q=>q.lifted===0&&q.hidden===0));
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
    assert(+pair[1].union_over2<+pair[0].union_over2);
    assert(+pair[1].over_2m>+pair[0].over_2m);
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
assert.deepEqual(['paired','over_2m','fixed_over_2m','improved','worsened'].map(k=>total(regional,k)),[96006,17940,17779,914,205]);
assert.deepEqual([+surface.triangles,+surface.surveys_gt4m],[400996,1374]);
assert.equal(+edit.revised_levels,0);
const editRows=rows('edits');
assert.equal(editRows.length,8);
assert.equal(new Set(editRows.map(q=>q.key)).size,editRows.length);
assert(read('README.md','utf8').includes('[eight detailed landmark edits](docs/landmark-edits.csv)'));
assert(read('sources.html','utf8').includes('landmark-edits.csv">eight detailed revisions</a>'));
assert(read('sources.html','utf8').includes('id="clifton-evidence"'));
// Exercise a fixed canopy conflict, an overlapping proposal and a mapped tree
// at the same location. Restoring the tree must preserve a later terrain update.
const {exclusions}=await import('../trees.mjs');
function treeMesh(street,crown){
  const count=crown?3:1,array=new Float32Array(16*count);
  for(let i=0;i<count;i++){
    const j=16*i;
    array[j]=array[j+5]=array[j+10]=array[j+15]=1;
    array[j+12]=58.5; array[j+13]=-385.5; array[j+14]=75+i;
  }
  return {isInstancedMesh:true,count,userData:{street,crown},instanceMatrix:{array}};
}
const mapped=[treeMesh('trees',false),treeMesh('trees',true)];
const source=[treeMesh('canopy',false),treeMesh('canopy',true)];
const node={userData:{},position:{x:-23500,y:3500},children:[...mapped,...source]};
const update=exclusions(),proposal=[{kind:'exclude',x:-23441.5,y:3114.5}],none=[];
const state=(list,v)=>list.forEach(mesh=>{
  for(let i=0;i<mesh.count;i++)assert.equal(mesh.instanceMatrix.array[16*i],v);
});
const fixed=[[62.5,-357.5],[58.5,-385.5],[47.5,-368.5]];
node.userData.coverCanopies=fixed;
update(node,none);state(mapped,1);state(source,0);
assert.equal(node.userData.coveredCanopies,1);
update(node,proposal);state(mapped,0);state(source,0);
node.userData.coverCanopies=undefined;
update(node,proposal);state(mapped,0);state(source,0);
source[0].instanceMatrix.array[14]=78;
update(node,none);state(mapped,1);state(source,1);
assert.equal(node.userData.coveredCanopies,0);
assert.equal(source[0].instanceMatrix.array[14],78);
const tile=one(json('status.json').cells.filter(t=>t.id==='b_-20_7'));
assert.equal(tile.detailsSha,'0ad7a0ecec664f28b98c7d8ba7178a87b14a97896fa0ff809f38df4bdb6c7c86');
if(existsSync(tile.details)){
  const bytes=read(tile.details);
  assert.equal(hash(bytes),tile.detailsSha);
  const batch=await import('data:text/javascript;base64,'+bytes.toString('base64'));
  const mappedCount=batch.inventory.counts[0]+batch.inventory.counts[1];
  const hits=[];
  batch.default({trees(x,y,entries){
    assert.deepEqual([x,y],[-23500,3500]);
    for(const [u,v] of fixed){
      const row=one(entries.filter(([a,b])=>Math.abs(a-u)<=.01&&Math.abs(b-v)<=.01));
      const index=entries.indexOf(row);
      assert(index>=mappedCount);hits.push(index);
    }
  },fixtures(){},props(){}});
  assert.deepEqual(hits,[747,2190,2193]);
}
console.log('Clifton · two tower caps within limits. Full surface requires review. Four flights and 156 intervals checked.');
