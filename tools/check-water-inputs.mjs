// Run node tools/check-water-inputs.mjs from the website root.
// This checks map identifiers, comparisons and inspector behaviour without an internet connection.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {intermittent,mappedWaterID} from '../intermittent.js';
import {openSurveys,waterAt,inputConflict,terrainNotes,showWaterCheck,seasonalNotice,fragmentNotice} from '../survey.js';

const sum=(rows,id)=>rows.reduce((a,x)=>a+Number(x[id]),0);
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const csv=name=>{
  // Columns in these five export tables contain neither embedded commas nor newlines.
  const [keys,...rows]=read('docs/'+name+'.csv','utf8').trim().split(/\r?\n/),fields=keys.split(',');
  return rows.map(row=>{
    const f=row.split(',');
    assert.equal(f.length,fields.length);
    return Object.fromEntries(fields.map((s,i)=>[s,f[i]]));
  });
};
const state=JSON.parse(read('status.json','utf8'));
const index=gunzipSync(read(state.hydro.path));
assert.equal(digest(index),state.hydro.sha);
const catalogue=JSON.parse(index);
const map=new Map(state.cells.map(t=>[t.id,t]));
const baseline=new Map(csv('water-surveys').map(r=>[r.tile,r]));
const extra=csv('extra-coverage'),ponds=csv('intermittent'),fragments=csv('terrain-input'),places=csv('terrain-positions');
assert.equal(ponds.length,57);
assert.equal(new Set(ponds.map(r=>r.code)).size,57);
assert.equal(new Set(ponds.map(r=>r.osm)).size,57);
assert.equal(Object.keys(intermittent).length,57);
assert.equal(Object.keys(state.hydro.pondChecks).length,102);
assert.equal(ponds.filter(r=>r.method==='overlap').length,12);
assert.equal(new Set(ponds.flatMap(r=>r.squares.split('|'))).size,41);

// Exercise the actual text and collapsed warnings with an inert document tree.
class Node {
  constructor(tag){this.tag=tag;this.dataset={};this.children=[];this.textContent='';this.isConnected=true}
  append(...children){this.children.push(...children)}
  remove(){this.isConnected=false}
  replaceWith(){throw Error('unexpected warning fallback')}
  collect(){return [this,...this.children.flatMap(t=>t.collect())]}
  text(){return this.collect().map(t=>t.textContent).join(' ')}
}
globalThis.document={createElement:tag=>new Node(tag)};
for(const r of ponds){
  const id=r.code,seen=new Node('root');
  assert.equal(catalogue[id][3],'pond');
  assert.deepEqual(intermittent[id],[r.osm,+r.version]);
  assert.equal(Object.hasOwn(state.hydro.pondChecks,id),false);
  const direct=r.method==='same';
  assert.equal(direct,id===r.osm);
  if(direct){
    assert.equal(+r.version,catalogue[id][6]);assert.equal(mappedWaterID(id),undefined);
  }else{
    assert.equal(r.method,'overlap');assert.equal(mappedWaterID(r.osm),id);
    assert(!Object.hasOwn(catalogue,r.osm));
    assert(+r.coverage>=.9&&+r.osmCoverage>=.9&&id.startsWith('os_'));
  }
  for(const k of r.squares.split('|')){
    const cell=map.get(k),buf=read(cell.realm);
    assert.equal(digest(buf),cell.realmSha);
    assert(buf.includes('extrude("pond_'+id+'_'));
  }
  seasonalNotice(seen,id);
  assert.equal(seen.children.length,1);
  assert.equal(seen.children[0].dataset.intermittent,r.osm);
  assert.equal(seen.text().includes('inferred'),!direct);
  assert(seen.text().includes('v'+r.version));
}
for(const key of Object.keys(state.hydro.pondChecks)){
  const item=new Node('root');seasonalNotice(item,key);assert.equal(item.children.length,0);
}
assert.equal(baseline.size,2383);
assert.equal(new Set(extra.map(r=>r.tile)).size,2383);
assert.equal(extra.length,2383);
assert.equal(sum(extra,'total'),23144515);
assert.equal(sum(extra,'paired'),16753501);
assert.equal(sum(extra,'over2'),828968);
assert.equal(sum(extra,'compEither2'),829893);
assert.equal(sum(extra,'compBoth2'),3005);
assert.equal(extra.filter(r=>+r.third).length,708);
assert.equal(sum(extra,'third'),6114760);
assert.equal(sum(extra,'earlier'),5237048);
assert.equal(sum(extra,'neither'),164560);
let inputReview=0,previousReview=0;
for(const r of extra){
  const prev=baseline.get(r.tile);
  assert.deepEqual([+r.total,+r.paired,+r.over2],[+prev.total,+prev.n,+prev.over2]);
  assert.equal(+r.compN2 + +r.compA2 - r.compBoth2,+r.compEither2);
  assert.equal(+r.tripleHigh,+r.onlyN + +r.onlyA + +r.both + +r.neither);
  assert(+r.earlier + +r.after<=+r.third&&+r.tripleHigh<=+r.third&&+r.third<=+r.paired);
  const primary=prev.state==='review',input=+r.compWorstMed>1||4*r.compEither2>+r.paired;
  if(primary){previousReview++;assert(input)}
  if(input){inputReview++;if(!primary)assert.equal(r.tile,'b_15_8')}
  const note=new Node('div');terrainNotes(note,map.get(r.tile));
  assert.equal(note.text().includes('A separate flight also covers '),+r.third>0);
}
assert.deepEqual([previousReview,inputReview],[41,42]);
assert.equal(fragments.length,116);
const newSquares=new Set();let additional=0,checked=0;
for(const r of fragments){
  const c=map.get(r.tile);
  const prev=Object.hasOwn(c.fragmentChecks||{},r.id);
  assert.equal(r.original==='review',prev);
  const flag=+r.median>1||4*r.over2>+r.paired;
  assert.equal(r.composite==='review',flag);
  const note=new Node('root');fragmentNotice(note,c,r.id);
  assert.equal(note.children.some(t=>t.dataset.inputSection===r.id),flag);
  assert.equal(note.children.some(t=>t.dataset.fragment===r.id),prev);
  if(flag)checked++;
  if(flag&&!prev){additional++;newSquares.add(r.tile)}
}
assert.deepEqual([checked,additional,newSquares.size],[111,11,8]);
assert.equal(state.cells.reduce((n,c)=>n+Object.keys(c.fragmentChecks||{}).length,0),969);
assert.equal(places.length,9);
assert.equal(sum(places,'total'),3005);
assert.equal(sum(places,'m2_both'),2968);
const bands=[0,0,0,0,0,0];let visited=0;
for(const row of places){
  const c=map.get(row.tile),file=c.waterRecord[0],spec=state.surveySheets[file];
  const content=gunzipSync(read(spec.path));assert.equal(digest(content),spec.sha);
  const bytes=content.buffer.slice(content.byteOffset,content.byteOffset+content.byteLength);
  const sheet=openSurveys(bytes,file);
  let n=0;const test=[];
  for(let ix=0;ix<1e6;ix++){
    if(!inputConflict(c.id,ix))continue;
    const sample=waterAt(sheet,c.id,ix);
    assert(sample&&sample.dates&&!sample.outside&&sample.band>=2);
    const panel=new Node('root');
    showWaterCheck(panel,c,ix%1000+.5,Math.floor(ix/1000)+.5,state.surveySheets,async()=>bytes);
    test.push([panel,sample.band]);
    n++;bands[sample.band]++;
  }
  await new Promise(resolve=>setImmediate(resolve));
  for(const [panel,band]of test){
    const slot=panel.children.find(item=>item.dataset.water===String(band));
    assert(slot&&!slot.hidden&&slot.dataset.composite==='review');
    assert.equal(slot.dataset.result,band>3?'review':'paired');
    assert.equal(slot.children.filter(t=>t.dataset.composite==='both').length,1);
  }
  assert.equal(n,+row.total);visited+=n;
  for(const ix of [-1,1e6,2.5,Infinity,NaN])assert.equal(inputConflict(c.id,ix),false);
}
assert.equal(inputConflict('unknown',0),false);
assert.deepEqual(bands,[0,0,1449,51,22,1483]);
assert.equal(visited,3005);
const choice=csv('brook-choices').filter(r=>r.view==='plan');
const trials=csv('cam-plans');
assert.equal(choice.length,3);assert.equal(trials.length,18);
for(const r of choice){
  for(const yr of ['2016','2019']){
    const q=trials.filter(t=>t.way===r.way&&t.year===yr);
    assert.deepEqual(q.map(t=>t.window),['strip','EA','OSM']);
    assert(q.every(t=>+t.n>=+t.over2&&+t.n>=+t.last&&+t.n>=+t.class2));
    assert(q.every(t=>t.tile===r.tile&&(+t.n===0)===(t.medianAbs_m==='')));
    assert(q.every(t=>+t.n<=+q[0].n));
  }
}
assert.deepEqual(trials.filter(t=>t.way==='osm_w40391248'&&t.window==='EA').map(t=>[+t.n,+t.over2]),[[12,4],[6,3]]);
assert.equal(catalogue.osm_w111761204[5],'steps');
console.log(JSON.stringify({intermittent:ponds.length,direct:45,inferred:12,originalSquares:baseline.size,previousReview,inputReview,additional,selectedWaterPositions:visited,bands}));
