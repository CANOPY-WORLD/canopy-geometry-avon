// Reconcile the part table with the scene, the verified site checks and both dated overlays.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {featureNumber, supportAt, basinLocation, saltfordPart} from '../saltford.js';

const hash = data => createHash('sha256').update(data).digest('hex');
const json = name => JSON.parse(read(name));
const key = 'saltford_works';
const item = json('landmarks.json').landmarks.find(m=>m.key===key);
const site = json(item.proof.path);
const {features,parts,sections,scene} = site.additional.assetChecks;
assert.equal(scene, site.sha);
assert.equal(item.sha, scene);
assert.equal(hash(read('landmarks/'+key+'/scene.js')),scene);
assert.equal(hash(read(item.proof.path)),item.proof.sha);
assert.equal(read(item.proof.path).length,item.proof.bytes);
assert.equal(features.length,65);
assert.equal(new Set(features.map(f=>f.role+' '+f.source)).size,65);
assert.equal(parts.length,15);
assert.equal(await saltfordPart(site.additional.assetChecks,'old',{}),undefined);
assert.equal(await saltfordPart(site.additional.assetChecks,scene,{}),undefined);
const measured=new Array(features.length).fill(0);
for(const p of parts){
  const size=p.instances||p.faces;
  assert.match(p.shapeSha,/^[a-f0-9]{64}$/);
  assert.equal(p.ranges.length%2,0);
  for (const u of [-1,size,size+1,1.1,NaN,undefined])assert.equal(featureNumber(p,u),-1);
  let lower=0;
  for(let i=0;i<p.ranges.length;i+=2){
    const upper=p.ranges[i],f=p.ranges[i+1];
    assert(upper>lower && Number.isInteger(upper) && upper<=size);
    assert(Number.isInteger(f) && f>=0 && f<features.length);
    for(let u=lower;u<upper;u++)assert.equal(featureNumber(p,u),f);
    assert.equal(p.section,({archive:'Saltford2014',bridge:'SaltfordBridge',fixed:'TreatmentBasins'})[features[f].role]||'');
    measured[f]+=(upper-lower)*(p.instances?p.faces:1);
    lower=upper;
  }
  assert.equal(lower,size);
}
const text=read('docs/saltford-parts.csv','utf8').trimEnd();
assert(!text.includes('"'));
const [header,...lines]=text.split(/\r?\n/);
assert.equal(lines.length,features.length);
const columns=header.split(',').length;
assert.equal(columns,17);
const bins=[0,0,0,0,0,0],status={};
for(const [i,f]of features.entries()){
  assert.equal(measured[i],f.faces);
  const c=f.check;
  assert(c.n<=f.cells && c.n>=5 && c.over2<=c.n && f.over4<=c.n);
  assert.equal(c.status,c.over2*4>c.n||c.medianAbs>1?'review':'within');
  assert(Math.abs(c.pct-100*c.over2/c.n)<0.00001);
  assert.equal(f.projects[0]+f.projects[1],c.n);
  assert.deepEqual(f.returns.map(r=>r.year),[2014,2019]);
  for (const r of f.returns)assert(r.samples<=f.cells && r.near+r.over2<=r.samples);
  for (const u of f.controls)assert(Number.isFinite(site.checks.controls[u].top));
  const title=f.role+'-'+c.status;
  status[title]=(status[title]||0)+1;
  const doc=[f.source,f.role,f.title,f.method,f.cells,c.n,...f.projects,c.medianAbs,c.over2,c.pct,c.status,f.over4,
    ...f.returns.flatMap(q=>[q.samples,q.near])];
  assert.equal(lines[i].split(',').length,columns);
  lines[i].split(',').forEach((raw,k)=>{
    assert(raw.length>0);
    assert.equal(typeof doc[k]==='number'?Number(raw):raw,doc[k]);
  });
  if(f.role!=='archive'){assert(!f.support);continue}
  const g=f.support,loc=basinLocation(f.source),anchor=site.checks.controls[f.controls[0]].projectedCentre;
  assert(Math.abs(loc.x+380000-anchor[0])<=0.005 && Math.abs(loc.y+170000-anchor[1])<=0.005);
  assert.equal(loc.z,g.level);
  assert.equal(g.classes.length,g.width*g.height);
  const counts=bins.map(()=>0),[x,y]=g.offset;
  for(let j=0;j<g.height;j++)for(let k=0;k<g.width;k++){
    const ch=g.classes[j*g.width+k],res=supportAt(g,x+k+.5,y+j+.5);
    if(ch==='.'){assert.equal(res,undefined);continue}
    const n=Number(ch);
    assert(n>=0 && n<6);
    counts[n]++;bins[n]++;
    for (const delta of [0,.5,.99999]){
      assert.deepEqual(supportAt(g,x+k+delta,y+j+delta),
        {archive:n>=3?2005:2014,match:['sparse','near','other'][n%3]});
    }
  }
  assert.deepEqual(g.counts,counts);
  assert.equal(counts[1]+counts[4],f.returns[0].near);
  assert.equal(counts[0]+counts[3],f.cells-f.returns[0].samples);
  assert.equal(counts.slice(3).reduce((a,b)=>a+b),f.projects[1]);
  for(const [e,n]of [[x-1,y],[x,y-1],[x+g.width,y],[x,y+g.height],[NaN,y],[x,Infinity]])assert.equal(supportAt(g,e,n),undefined);
}
assert.deepEqual(bins,[1008,1504,98,380,10,3]);
assert.deepEqual(status,{'bridge-review':1,'extension-review':1,'buildings-review':13,'buildings-within':10,
  'fixed-within':33,'fixed-review':5,'archive-review':2});
const sum=(rows,get)=>rows.reduce((t,r)=>t+get(r),0);
for(const s of sections){
  const group=features.filter(f=>f.role===s.group);
  assert.equal(sum(group,f=>f.cells),s.cells);
  assert.equal(sum(group,f=>f.check.n),s.paired);
  assert.equal(sum(group,f=>f.check.over2),s.over2);
  assert.equal(sum(group,f=>f.over4),s.datesOver4);
  assert.equal(sum(group,f=>f.projects[1]),s.using2005);
}
const fixed=features.filter(f=>f.role==='fixed');
for (const f of fixed){
  const c=site.checks.controls[f.controls[0]];
  assert.equal(c.top,f.rim);
  assert.equal(f.method,c.method+' rim');
}
assert.equal(fixed.filter(f=>f.method==='fitted rim').length,4);
const minority=features.filter(f=>2*f.check.n<f.cells);
assert.equal(minority.length,7);
assert(minority.every(f=>f.role==='fixed'));
assert.equal(minority.filter(f=>f.check.status==='within').length,5);
const axes=site.additional.assetChecks.alignments;
assert.deepEqual(axes.map(r=>r.source),['osm_w860506530','osm_w860506531']);
for(const [i,r]of axes.entries()){
  assert.equal(r.full,i===0);
  const [before,after]=r.dates;
  assert.equal(before.date,'2014-12-19');
  assert.equal(after.date,'2019-01-17');
  const diff=Math.abs(before.degrees-after.degrees);
  assert(Math.abs(Math.min(diff,180-diff)-r.separation)<.0002);
  assert(Math.abs(after.degrees-r.deckAxis)<.1);
  for(const d of r.dates){
    assert.equal(sum(d.sides,k=>k),d.points);
    assert.equal(sum(d.alternating,k=>k.test),d.points);
    assert.equal(sum(d.alternating,k=>k.training),d.points);
    assert(d.fitWithinOne<=d.points&&d.modelWithinOne<=d.points);
    assert(d.repeatability[0]<=d.degrees && d.repeatability[1]>=d.degrees);
    assert(d.sensitivity[0]<=d.degrees && d.sensitivity[1]>=d.degrees);
  }
}
const all=site.checks.allTerrainCells.worse;
assert.equal(sum(features,f=>f.cells),28351);
assert.equal(sum(features,f=>f.check.n),all.n);
assert.equal(sum(features,f=>f.check.over2),all.over2);
assert.equal(sum(features,f=>f.faces),182652);
assert.equal(sum(features,f=>f.primitives),6063);
assert.equal(basinLocation('osm_w100528743'),undefined);
const hydrology=JSON.parse((await import('node:zlib')).gunzipSync(read('water-index.json.gz')));
const existing=features.filter(f=>f.role==='fixed'&&hydrology[f.source]);
assert.equal(existing.length,36);
for(const f of features.filter(f=>f.role==='fixed'))assert(!!hydrology[f.source]!==!!basinLocation(f.source));

// Two revised roofs. Reconcile the fixed check, additional positions and
// survey comparisons against both the control polygons and source groups.
const roofs=site.additional.roofStudy;
const rev=site.additional.geometryRevision;
const csv=name=>{
  const [head,...rows]=read('docs/landmark-'+name+'.csv','utf8').trimEnd().split(/\r?\n/);
  return rows.filter(r=>r.startsWith(key+',')).map(row=>{
    const values=row.split(',');
    assert.equal(head.split(',').length,values.length);
    return Object.fromEntries(head.split(',').map((name,i)=>[name,values[i]]));
  });
};
const close=(a,b)=>assert(Math.abs(a-b)<.00003);
assert.equal(features.filter(f=>f.check.status==='within').length,43);
assert.equal(site.checks.controls.length,67);
assert.equal(item.hide.length,24);
assert.equal(roofs.profiles.length,2);
assert.deepEqual(roofs.profiles.map(r=>r.control),[4,15]);
assert.deepEqual(roofs.profiles.map(r=>r.source),['os_a85747cf698c4709a18e814bc86b2f14','osm_w1176471812']);
for(const r of roofs.profiles){
  const f=features.find(t=>t.source===r.source);
  assert(f&&f.role==='buildings'&&f.method==='fitted');
  assert.deepEqual(f.controls,[r.control]);
  assert(item.hide.some(h=>h.group==='bld_'+f.source));
  assert.equal(site.checks.controls[r.control].method,'fitted');
  assert.equal(r.previousMethod,'inferred');
  close(site.checks.controls[r.control].top,r.ridge);
  const [a,b]=r.dates;
  assert.deepEqual([a.survey,b.survey],['2014-12-19','2019-01-17']);
  close((a.fittedRidge+b.fittedRidge)/2,r.ridge);
  assert(a.risePerMetre>0&&b.risePerMetre>0&&r.ridge>r.plate);
  assert(r.contact.hipSupport.every(s=>s.gaps===0&&s.count>0&&s.overlap>0));
  assert(r.contact.apronOverlap>0&&r.contact.topOverlap>0&&r.contact.lintelClear>0);
  for(const date of r.dates){
    assert.equal(date.first.old.count+date.first.entered-date.first.lost,date.first.new.count);
    assert.equal(date.first.original[0].count,date.first.original[1].count);
    assert.equal(date.first.lost,0);
    assert(date.projection.over+date.projection.withinHalf<=date.projection.all);
    assert(date.otherRoof.n>100 && date.otherRoof.median<.1);
  }
  assert.equal(r.grid.new.count,f.check.n);
  assert.equal(r.grid.new.over2,f.check.over2);
  close(r.grid.new.median,f.check.medianAbs);
  assert.equal(r.positions.fixed,r.grid.old.count);
  assert.equal(r.grid.old.over2-r.positions.gained+r.positions.lost,r.grid.original[1].over2);
  assert.equal(r.grid.original[1].over2+r.positions.extraHigh,r.grid.new.over2);
  assert.equal(r.positions.fixed+r.positions.extra,r.grid.new.count);
  assert.equal(r.grid.lost,0);
}
const [edit]=csv('edits'),[full]=csv('surfaces');
assert.equal(edit.before,roofs.previousScene);
assert.equal(edit.current,scene);
assert.equal(+edit.revised_levels,2);
assert.equal(+edit.over_before,roofs.grid.old.over2);
assert.equal(+edit.fixed_over,roofs.grid.original[1].over2);
assert.equal(+edit.better,sum(roofs.profiles,r=>r.positions.gained));
assert.equal(+edit.worse,sum(roofs.profiles,r=>r.positions.lost));
assert.equal(+edit.added,sum(roofs.profiles,r=>r.positions.extra));
assert.equal(+edit.union_over,all.over2);
assert.equal(+full.paired,all.n);
assert.equal(+full.previous_over_2m,rev.comparison[0].over);
assert.equal(+full.over_2m,all.over2);
assert.equal(+full.improved,rev.improved);
assert.equal(+full.worsened,rev.worse);
assert.equal(+full.triangles,sum(features,f=>f.faces));
assert.equal(+full.source_bytes,item.bytes);
for(const d of csv('dates')){
  const first=d.kind==='first';
  const p=csv('returns').find(v=>v.survey_period===d.period&&v.returns===d.kind);
  assert(p);
  assert.equal(+p.matched,+d.common);
  assert.equal(+p.after_over_2m,+d.common_over_after);
  assert.equal(+p.entered,+d.added);
  if(first){
    const near=csv('proximity').find(v=>v.period===d.period);
    assert.equal(+near.first,+d.current);
    assert.equal(+near.over_2m,+d.current_over);
    const rr=roofs.profiles.map(r=>r.dates.find(t=>t.survey===d.period).first);
    assert.equal(sum(rr,r=>r.entered),+d.added);
    assert.equal(sum(rr,r=>r.old.over2-r.original[1].over2),+d.old_over-d.fixed_over);
    assert.equal(sum(rr,r=>r.old.over2-r.new.over2),+d.old_over-d.current_over);
  }
}
assert.equal(csv('dates').length,4);
assert.equal(csv('proximity').length,2);
assert.equal(csv('returns').length,4);
assert.equal(site.additional.circles.samples,353759);
assert.equal(site.additional.circles.edges,21204);
assert.deepEqual(site.additional.circles.terrainConflict,[0,0,0,0]);
assert(site.additional.crossing.lowestSeparation>0);

console.log({features:features.length,parts:parts.length,faces:sum(features,f=>f.faces),paired:all.n,over2:all.over2,bins,status});
