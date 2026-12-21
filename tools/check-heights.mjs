// Read the same files as the five pinned plans. Run from the viewer root.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {heightRoute,checkRows,layout,nearest,experience,delta,boundary} from '../height-view.js';
const text=f=>read(f,'utf8');
function verified(meta){
  const data=read(meta.path);
  assert.equal(data.length,meta.bytes);
  assert.equal(createHash('sha256').update(data).digest('hex'),meta.sha);
  return data.toString();
}
function records(name){
  const [header,...lines]=text('docs/'+name+'.csv').trim().split(/\r?\n/);
  const fields=header.split(',');
  assert(!lines.some(x=>x.includes('"')));
  return lines.map(line=>{
    const data=line.split(',');
    assert.equal(data.length,fields.length);
    return Object.fromEntries(fields.map((k,i)=>[k,data[i]]));
  });
}
const byID=new Map(JSON.parse(text('landmarks.json')).landmarks.map(m=>[m.key,m]));
const summary=records('height-review'),flights=records('height-first'),diff=records('height-changes');
assert.deepEqual(summary.map(r=>r.key),['cabot_tower','bath_abbey','bristol_cathedral','ss_great_britain','clifton_suspension_bridge']);
assert.equal(flights.length,13);
assert.equal(diff.length,12);
const sum=(arr,fn)=>arr.reduce((s,item)=>s+fn(item),0);
const total=h=>sum(summary,r=>+r[h]);
assert.deepEqual(['centres','paired','missing','over2','previous_over2','dates','nearby','edge','persistent','consistent','changed','improved','worsened','controls','usable','peak_over2'].map(total),
 [11410,11323,87,3571,3571,2028,463,745,335,59,547,6,6,71,56,30]);
assert.deepEqual([null,0,-3,5,-2000,-2002,1997,4225].map(delta),['—','0.00','−0.003','+0.01','−2.000','−2.002','+1.997','+4.23']);
assert.equal(boundary([0,0,0,-2000,-800,3]),'Just over 2 m');
assert.equal(boundary([0,0,0,-1998,202,1]),'At or just inside 2 m');
assert.equal(boundary([0,0,0,null,-2000,0]),'');
const methods=text('sources.html');
assert(methods.includes('id="height-review"'));
for(const hash of ['place-bath_abbey','height-other','height-cabot_tower-12345-123456','height-bath_abbey-375136','height-ss_great_britain/'])assert.equal(heightRoute(hash),undefined);
for(const record of summary){
  const key=record.key,meta=byID.get(key),doc=JSON.parse(verified(meta.proof));
  assert.equal(doc.key,key);assert.equal(doc.sha,meta.sha);
  const job=doc.heightReview.data;
  assert.equal(job.path,'docs/height-'+key+'.json');
  const grid=JSON.parse(verified(job));
  assert.equal(grid.before,'2b63ecaaaeef8e9239d97b9ce284eb54ca467987');
  assert.deepEqual(grid.summary,doc.heightReview.summary);
  assert.equal(grid.previous===meta.sha,key==='bath_abbey');
  const scene=verified({...meta,path:'landmarks/'+key+'/scene.js'});
  assert(scene.startsWith('export default function build')||scene.includes('export default function build'));
  assert.equal(grid.summary.paired,doc.checks.allTerrainCells.worse.n);
  assert.equal(grid.summary.peak_over2,doc.checks.peakComparison.over2);
  for(const [h,v]of Object.entries(record))assert.equal(String(grid.summary[h]),v);
  const counts=checkRows(doc,grid);
  assert.equal(counts.reduce((x,y)=>x+y),grid.rows.length);
  const rows=grid.rows,rect=layout(rows,296,149);
  const path='height-'+key;
  assert(methods.includes('href="./#'+path+'"'));
  assert.deepEqual(heightRoute(path),{key,point:null});
  let better=0,worse=0;
  for(const row of rows){
    const [e,n,z,a,b,g,fit,ref,first,hits,miss,near,old,previous]=row;
    assert.deepEqual(heightRoute(path+'-'+e+'-'+n),{key,point:[e,n]});
    const [x,y]=rect.p(row);
    assert(x>0&&x<296&&y>0&&y<149);
    assert.deepEqual(rect.index(x,y),[e,n]);
    assert.equal(!!experience(row),old!==null);
    if(boundary(row))assert.equal(boundary(row)==='Just over 2 m',g>1);
    better+=Number(experience(row)==='Now within 2 m');
    worse+=Number(experience(row)==='Now outside 2 m');
    if(old!==null&&g){
      const err=Math.max(Math.abs(a+old-z),Math.abs(b+old-z));
      assert(previous?err>=1998:err<=2002);
    }
    if(key==='clifton_suspension_bridge'&&old!==null)assert(z<=old&&old-z<=125);
    if(key==='ss_great_britain'&&old!==null)assert(z>=old);
  }
  assert.equal(better,grid.summary.improved);
  assert.equal(worse,grid.summary.worsened);
  assert.equal(+record.previous_over2-better+worse,+record.over2);
  for(const i of [0,Math.floor(rows.length/2),rows.length-1])assert.equal(nearest(rows,rows[i]),i);
  const series=flights.filter(r=>r.key===key);
  for(const [j,h]of [[8,'withinDated'],[9,'datedHits'],[10,'datedOver2']])assert.equal(sum(rows,r=>r[j]),sum(series,r=>+r[h]));
  assert.equal(series.length,grid.flights.length);
  for(const f of grid.flights){
    const original=series.find(x=>x.day===f.day);
    for(const [k,v]of Object.entries(f))assert.equal(String(v),original[k]);
  }
  assert.throws(()=>checkRows(doc,{...grid,previous:''}));
  assert.throws(()=>checkRows(doc,{...grid,sha:'a'.repeat(64)}));
  assert.throws(()=>checkRows(doc,{...grid,rows:[rows[1],...rows.slice(1)]}));
  const corrupt=[...rows[0]];corrupt[8]=-1;
  assert.throws(()=>checkRows(doc,{...grid,rows:[corrupt,...rows.slice(1)]}));
}
const walks=records('clifton-walks');
assert.equal(new Set(walks.map(r=>r.day+'/'+r.side)).size,8);
assert.equal(walks.filter(r=>+r.newFull>+r.oldFull).length,6);
for(const r of walks){
  assert(+r.kept<=+r.first&&+r.kept>=+r.stations);
  assert(+r.oldAbs>.11&&+r.newAbs<.020);
  assert.equal(+r.before,.098);
  assert.equal(+r.after,r.side==='north'?-.013:-.026);
}
// The outside approaches keep the old section. The top tapers to the fitted midspan level.
const bridge=text('landmarks/clifton_suspension_bridge/scene.js');
let count=0,changed=0;
for(const line of bridge.split('\n').filter(s=>s.startsWith('        wall("Walk'))){
  const [wall,offset]=line.trim().slice(5).split(').at(');
  const [name,p,width,holes]=JSON.parse('['+wall+']');
  const [x,y,z,angle]=JSON.parse('['+offset.split(')')[0]+']');
  assert.equal(angle,0);assert.equal(width,1.754);assert.equal(holes.length,0);
  for(const [i,j]of [[0,3],[1,2]]){
    const u=x+p[i][0],factor=Math.min(1,Math.max(0,Math.min(u-12,202-u)/9.5));
    const depth=.33-factor*(y>0?.111:.124);
    assert(Math.abs(p[j][1]-p[i][1]-depth)<.00002,name);
  }
  count++;if(x+p[1][0]>12&&x<202)changed++;
}
assert.deepEqual([count,changed],[188,160]);
console.log('Five landmark plans, 11,410 centre positions, 13 flights, 188 walk sections verified.');
