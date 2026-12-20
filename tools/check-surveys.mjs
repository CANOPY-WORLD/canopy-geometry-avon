// Validate the on-demand water records without network access.
// These checks reconcile the viewer with the tables. They do not repeat a field survey.
import {strict as assert} from 'node:assert';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {openSurveys,waterAt} from '../survey.js';

const digest=buf=>createHash('sha256').update(buf).digest('hex');
function table(path){
  const [head,...content]=read('docs/'+path+'.csv','utf8').trim().split(/\r?\n/);
  const names=head.split(',');
  const lines=content.map(line=>{
    const z=line.split(',');
    assert.equal(z.length,names.length);
    return Object.fromEntries(names.map((key,i)=>[key,z[i]]));
  });
  return lines;
}
const data=read('status.json');
assert(read('source.js','utf8').includes("'status.json':'"+digest(data)+"'"));
const {cells,surveySheets}=JSON.parse(data);
const tiles=new Map(cells.map(t=>[t.id,t]));
const list=table('water-surveys'),rows=new Map(list.map(q=>[q.tile,q]));
assert.equal(list.length,2383);
assert.equal(rows.size,list.length);
const counted=new Set();
const expected={total:0,paired:0,over2:0,whole:0,missing:0,outside:0,within:0,review:0,unpaired:0,empty:0};
const sheets=Object.entries(surveySheets);
let largest=0,calls=0,stored=0,runs=0;
assert.equal(sheets.length,116);
for(const [key,file] of sheets){
  assert.match(key,/^S[UT]\d{4}$/);
  assert.equal(file.path,'checks/'+key+'.runs.gz');
  assert(file.gzip&&file.binary);
  const pack=read(file.path),raw=gunzipSync(pack);
  largest=Math.max(largest,pack.length);
  stored+=pack.length;
  assert.equal(digest(raw),file.sha);
  assert.equal(raw.length,file.bytes);
  const body=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
  const header=openSurveys(body,key);
  assert.throws(()=>openSurveys(body.slice(0,-1),key));
  assert.throws(()=>openSurveys(body,'wrong'));
  const unique=new Set();
  for(const entry of header.surveys.slice(1)){
    const [from,to,project,start,end,archive,m,filename]=entry;
    assert([.25,.5,1,2].includes(m)&&project&&project!==archive);
    assert(Date.parse(to)>=Date.parse(from)&&Date.parse(end)>=Date.parse(start));
    assert(Math.max(Date.parse(from)-Date.parse(end),Date.parse(start)-Date.parse(to))>=180*86400000);
    assert.match(filename,/^DTM_[a-zA-Z0-9_-]+\.tif$/i);
    assert(!unique.has(filename));unique.add(filename);
  }
  for(const [id,q] of header.tables){
    const t=tiles.get(id),r=rows.get(id);
    assert(t.inside&&!t.estuary&&!counted.has(id));
    counted.add(id);
    assert.deepEqual(t.waterRecord,[key,+r.total,+r.n,+r.over2,r.median_m?+r.median_m:null]);
    const ix=[0,0,0,0,0,0],all=[0,0,0,0,0,0];
    let previous=0,ids=0,metres=0;
    for(let i=0;i<q.starts.length;i++){
      const a=q.starts[i],b=a+q.lengths[i],value=q.codes[i];
      const band=value&7,outside=Boolean(value&8),flight=header.surveys[value>>>4];
      assert(band>0&&band<=5&&b<=1000000&&a>=previous&&b>a);
      if(previous<a){
        assert.equal(waterAt(header,id,previous),null);
        assert.equal(waterAt(header,id,a-1),null);
      }
      runs++;all[band]+=b-a;
      if(!outside){
        ix[band]+=b-a;
        if(flight?.[5])ids+=b-a;
        if(flight?.[6]===2)metres+=b-a;
      }
      for(let u=a;u<b;u++){
        const hit=waterAt(header,id,u);
        if(!hit||hit.outside!==outside||hit.band!==band||hit.dates!==flight)
          throw Error('Water lookup failed on '+id+' at '+u);
        calls++;
      }
      previous=b;
    }
    if(previous<1000000)assert.equal(waterAt(header,id,999999),null);
    for(const [counts,prefix] of [[ix,''],[all,'whole_']]){
      assert.equal(counts.reduce((a,b)=>a+b,0),+r[prefix+'total']);
      assert.equal(counts[1],+r[prefix+'missing']);
      assert.equal(counts[2]+counts[3]+counts[4]+counts[5],+r[prefix+'n']);
      assert.equal(counts[4]+counts[5],+r[prefix+'over2']);
    }
    assert.equal(ids,+r.project_id_pairs);assert.equal(metres,+r.old2m_pairs);
    assert.equal(ix[5],+r.over4);
  }
}
for(const q of list){
  const t=tiles.get(q.tile);
  assert(t.inside);
  assert.equal(+t.inPhaseOne,+q.first);
  assert.equal(Boolean(t.waterRecord),counted.has(q.tile));
  assert.equal(Boolean(+q.whole_total),counted.has(q.tile));
  const className=!+q.total?'empty':!+q.n?'no pair':+q.median_m>1||4*q.over2>q.n?'review':'within limits';
  assert.equal(className,q.state);
  expected[{'no pair':'unpaired',empty:'empty',review:'review','within limits':'within'}[className]]++;
  expected.total+=+q.total;expected.paired+=+q.n;expected.over2+=+q.over2;
  expected.whole+=+q.whole_total;expected.missing+=+q.missing;
  expected.outside+=+q.whole_total-q.total;
}
assert.deepEqual(expected,{total:23144515,paired:16753501,over2:828968,whole:24753613,missing:6391014,
  outside:1609098,within:1806,review:41,unpaired:250,empty:286});
assert.equal(counted.size,2174);
assert.equal(runs,3013996);assert.equal(calls,expected.whole);
const classes=table('water-classes');
const focal=classes.filter(t=>t.layer==='focal_brook');
const total=(a,key)=>a.reduce((v,r)=>v+Number(r[key]),0);
assert.equal(total(focal,'total'),338887);
assert.equal(total(focal,'n'),338887);
assert.equal(total(focal,'over2'),705);
assert(focal.every(q=>q.state==='within limits'));

const reviews=table('water-review');
const ids=new Set();
for(const t of reviews){
  const mark=t.tile+'/'+t.id;
  assert.deepEqual(tiles.get(t.tile).fragmentChecks[t.id],[+t.paired,+t.over2,+t.median_m]);
  assert(!ids.has(mark));ids.add(mark);
  assert(rows.has(t.tile)&&+t.paired>0&&+t.inside>=+t.paired&&+t.over4<=+t.over2);
  assert(+t.median_m>1||4*t.over2>t.paired);
}
assert.equal(ids.size,969);
assert.equal(cells.reduce((n,c)=>n+Object.keys(c.fragmentChecks||{}).length,0),969);
const clouds=table('ground-returns');
assert.equal(table('return-sources').length,28);
assert.equal(clouds.length,29);
assert.equal(total(clouds,'n'),1064608);assert.equal(total(clouds,'over2'),65);
const limited=cells.filter(c=>c.returnRecord);
assert.equal(limited.length,16);
for(const t of limited){
  const local=clouds.filter(q=>q.tile===t.id&&+q.n>0);
  assert.deepEqual(t.returnRecord,[local.length,total(local,'n'),total(local,'over2')]);
}
const controls=table('ground-checks');
assert.equal(controls.length,320);
for(const level of [2,4,10,20]){
  const ground=controls.filter(t=>t.comparison==='mesh'+level);
  assert.equal(new Set(ground.map(t=>t.tile)).size,80);
  assert.equal(total(ground,'records'),12299);assert.equal(total(ground,'distinctXY'),12288);
  assert.equal(total(ground,'n'),12299);
  assert.equal(total(ground,'over2'),211);
  for(const row of ground){
    if(level===2)assert.deepEqual(tiles.get(row.tile).control,[+row.n,+row.medianAbs,+row.over2]);
    if(+row.over2)assert(row.tile==='b_-21_24'&&+row.over2===211&&row.status==='review');
  }
}
const shore=table('land-checks').filter(t=>t.comparison==='NLP_minus_archive');
const land=shore.find(q=>q.zone==='land');
assert(+land.n===2871&&+land.maxAbs===.5&&+land.over2===0&&+land.medianAbs===.06);
assert.equal(tiles.get('b_-22_21').survey.support,'limited');
assert.equal(tiles.get('b_-22_21').survey.n,4);
assert.equal(tiles.get('b_-9_24').survey.n,0);
const beachley=table('beachley');
const assets=table('ground-sources');
assert.equal(assets.length,7);
for(const input of assets){
  assert.match(input.tiff_sha256,/^[a-f0-9]{64}$/);
  assert(input.source.startsWith('https://environment.data.gov.uk/tiles/collections/survey/'));
  if(input.tile!=='b_-21_24')continue;
  const comparisons=beachley.filter(t=>t.source===input.reference&&t.track==='P_3727');
  const dif=kind=>comparisons.find(t=>t.comparison===kind);
  assert.equal(comparisons.length,3);
  assert(+dif('mesh_minus_flight').maxAbs<=.16);
  assert.equal(+dif('flight_minus_survey').over2,211);
}
console.log(JSON.stringify({sheets:sheets.length,stored,largest,runs,calls,tiles:rows.size,checks:expected,
  reviews:reviews.length,observations:12299,controlLocations:12288,exceptionalSurvey:211}));
