// Check the two Denny Island exports and the consistency of the reported survey counts.
// Raw grids are needed to repeat the survey comparison itself.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {readField,terrainMesh} from '../terrain.js';
import {readRelief} from '../relief.js';

const json=k=>JSON.parse(read(k)),sha=b=>createHash('sha256').update(b).digest('hex');
const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
function table(name){
  // All fields in these tables are single identifiers, numbers or source URLs.
  const [head,...rows]=read('docs/'+name+'.csv','utf8').trim().split(/\r?\n/);
  const keys=head.split(',');
  return rows.map(row=>{
    const a=row.split(',');
    assert.equal(a.length,keys.length);
    return Object.fromEntries(keys.map((k,i)=>[k,a[i]]));
  });
}
const meta=json('status.json'),docs=json('terrain.json');
const overview=gunzipSync(read(meta.relief.path));assert.equal(sha(overview),meta.relief.sha);
const scene=readRelief(bytes(overview),meta);
const mark=meta.landmarks.find(x=>x.id==='denny_island');
assert.deepEqual([mark.x,mark.y,mark.z,mark.tile],[-34105,11036,13.68,'b_-31_15']);
const near=table('estuary').filter(t=>+t.welsh_overlap_m2);
assert.equal(near.length,2);
const reports=table('denny'),refs=table('denny-sources');
assert.equal(reports.length,40);
assert.equal(new Set(reports.map(v=>[v.grid,v.a,v.b].join('/'))).size,40);
assert.equal(new Set(refs.map(v=>v.sha256)).size,6);
for(const q of refs){
  assert(/^[a-f0-9]{64}$/.test(q.sha256));
  assert(new URL(q.url).protocol==='https:');
  assert(['DTM','DSM'].includes(q.product));
  if(q.provider==='NRW'){
    assert.equal(q.scope,'archive member');
    assert.equal(q.start,'2005-12-05');assert.equal(q.end,'2006-01-28');
    assert(q.part.includes('0064723_20051205_20060128'));
  }else{
    assert.equal(q.provider,'Welsh Government');
    assert.equal(q.start,'2022-04-01');assert.equal(q.end,q.start);
    assert.equal(q.scope,'file');assert(q.url.endsWith('/'+q.part));
  }
}
for(const t of reports){
  assert(+t.n>0&&+t.over_2m>=0&&+t.over_2m<=+t.n);
  assert(Math.abs(100*t.over_2m/t.n-t.over_2m_pct)<.0000051);
  assert(+t.p95_abs_m>=+t.median_abs_m&&+t.median_abs_m>=0&&+t.max_abs_m>=+t.p95_abs_m);
  assert.equal(t.use==='survey_pair',t.a==='NRW_DTM'&&t.b==='WG_DTM');
  if(t.grid==='all_land'){
    const group=reports.filter(q=>q.a===t.a&&q.b===t.b&&['interior','margin'].includes(q.grid));
    assert.equal(group.length,2);
    for(const k of ['n','over_2m'])assert.equal(+t[k],+group[0][k]+ +group[1][k]);
  }
}
function pair(grid,a,b){
  const p=reports.find(v=>v.grid===grid&&v.a===a&&v.b===b);
  return [+p.n,+p.median_abs_m,+p.over_2m];
}
assert.deepEqual(pair('all_land','NRW_DTM','WG_DTM'),[2128,5.14,1650]);
assert.deepEqual(pair('25m_stations','NRW_DTM','WG_DTM'),[4,4.93,3]);
assert.deepEqual(pair('all_land','NRW_DSM','WG_DTM'),[2128,.08,4]);
assert.deepEqual(pair('all_land','WG_DTM','WG_DSM'),[2128,.2,47]);
const ids=['b_-31_14','b_-31_15'],masks=[],edges=[],lamps=[];
let selected=0,joins=0,levels=0;
for(const [j,id] of ids.entries()){
  const row=near.find(r=>r.tile===id),cell=meta.cells.find(c=>c.id===id);
  const doc=docs.cells.find(c=>c.tile===id);
  assert(cell.estuary&&!cell.inside&&!cell.groups&&!cell.incoming.length);
  assert.equal(+row.welsh_fill_m2+ +row.display_only_m2,0);
  assert.equal(+row.ea_dtm_m2+ +row.welsh_overlap_m2,1000000);
  assert.equal(+row.welsh_overlap_m2,[2950,6006][j]);
  for(const sheet of ['WG_ST4580','WG_ST4581']){
    assert(doc.sheets.includes(sheet));
    const source=docs.sources[sheet],ref=refs.find(t=>t.part===source.file);
    assert.equal(source.sha256,ref.sha256);assert.equal(source.url,ref.url);
    assert.equal(source.start,ref.start);assert.equal(ref.product,'DTM');
  }
  const mask=new Uint8Array(1000000),runs=cell.groundSource.wg;
  for(let k=0;k<runs.length;k+=2)mask.fill(1,runs[k],runs[k+1]);
  assert.equal(sha(mask),['15d6d0976a1ea19799284ebdb292dad2a6df005374c8bcfffca70b734a569dbb',
                          'd2cf862d869789878d753d0161f359295e19ccd7849aef53496cec6ca7621fbe'][j]);
  const n=mask.reduce((a,b)=>a+b);
  assert.equal(n,+row.welsh_overlap_m2);selected+=n;masks.push(mask);
  assert.equal(mask[[998887,36895][j]],1);assert.equal(mask[[999951,11955][j]],0);
  assert.equal(cell.survey.support,j?'review':'no dry station');
  assert.equal(cell.survey.n,j?4:0);
  if(j)assert.deepEqual([cell.survey.median,cell.survey.over2m,cell.survey.review],[4.93,3,true]);
  const raw=gunzipSync(read(cell.terrain));assert.equal(sha(raw),cell.terrainSha);
  assert.equal(sha(read(cell.realm)),cell.realmSha);
  const mod=await import('../'+cell.realm),field=readField(bytes(raw));
  assert.equal(mod.waterRelief.length,[887,493][j]);
  const y=j?0:1000;
  edges.push(Array.from({length:1001},(_,i)=>{
    const v=(y>>1)*501+(i>>1);
    return field.fine.get(y*1001+i)??(field.z[v]+field.z[v+(i&1)])/2;
  }));
  const start=j?0:501;
  lamps.push(Buffer.from(mod.edgeLight,'base64').subarray(start,start+501));
  for(const step of [2,4,10,20]){
    const {position:v}=terrainMesh(field,step,mod.landings,mod.waterRelief);
    let high=-Infinity;
    for(let i=2;i<v.length;i+=3)high=Math.max(high,v[i]);
    assert(Math.abs(high-cell.high)<.0001,[id,step,high,cell.high].join(' '));levels++;
  }
}
assert.deepEqual(edges[0],edges[1]);assert.deepEqual(lamps[0],lamps[1]);
assert.equal(selected,8956);
const a=Uint8Array.from(Buffer.concat(masks));
for(let p=0;p<a.length;p++)for(const d of [1,999,1000,1001])if(p+d<a.length&&a[p]!==a[p+d])joins++;
assert.equal(joins,1384);
for(const [north,h] of [[11000,2.6],[11050,13.25]])assert(Math.abs(scene.altitude(-34100,north)-h)<.00001);
console.log('Denny Island',JSON.stringify({selected,joins,levels,edgeHeights:edges[0].length,edgeLight:lamps[0].length,land:2128,over2:1650,review:true}));
