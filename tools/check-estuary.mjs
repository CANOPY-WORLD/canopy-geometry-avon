// Run from the site root. Verify the public files without access to the survey rasters.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {initialRelief} from '../source.js';

const json=path=>JSON.parse(read(path));
const sha=data=>createHash('sha256').update(data).digest('hex');
const num=v=>{const n=Number(v);assert(Number.isSafeInteger(n)&&n>=0);return n};
function table(path){
  // The two public tables below only contain identifiers, numeric fields and short class names.
  const [head,...lines]=read(path,'utf8').trim().split(/\r?\n/);
  const keys=head.split(',');
  const rows=lines.map(row=>{
    const fields=row.split(',');
    assert.equal(fields.length,keys.length,path);
    return Object.fromEntries(keys.map((key,i)=>[key,fields[i]]));
  });
  assert.equal(new Set(rows.map(r=>r.tile)).size,rows.length);
  return new Map(rows.map(r=>[r.tile,r]));
}
const status=json('status.json'),meta=json('terrain.json'),catalogue=new Map(meta.cells.map(c=>[c.tile,c]));
assert(read('source.js','utf8').includes(sha(read('status.json'))));
assert.deepEqual(initialRelief,status.relief);
const shoreline=table('docs/estuary.csv'),waterTable=table('docs/estuary-water.csv');
assert.equal(shoreline.size,241);assert.equal(waterTable.size,241);
const cells=new Map(status.cells.map(c=>[c.id,c]));
const water=JSON.parse(gunzipSync(read('water-index.json.gz'))),links=json('flow.json');
assert.equal(Object.keys(water).length,status.hydro.count);
assert.equal(Object.keys(links).length,status.hydro.flow.links);
assert.equal(Object.keys(status.hydro.reported.records).length,76);
assert.equal(Object.keys(status.hydro.pondChecks).length,102);
assert.equal(status.active,2624);assert.equal(status.indexed,2635);assert.equal(cells.size,2635);
assert.equal(status.project,2383);assert.equal(status.referenceOnly,11);
assert.equal(catalogue.size,2624);
for(const [k,s]of Object.entries(meta.sources)){
  const href=new URL(s.url);
  assert.equal(href.origin,k.startsWith('WG_')?'https://dmwproductionblob.blob.core.windows.net':'https://environment.data.gov.uk');
  if(k.startsWith('WG_'))assert(href.pathname.startsWith('/lidar-zips/2020-22/dtm/'));
}
const counter={tiles:0,extraOverlays:0,originalJoins:0,internalJoins:0,ea:0,welsh:0,visual:0,gapSquares:0,
  dryLandStations:0,paired:0,aboveTwoMetres:0,waterSamples:0,requestedRefinements:0,waterFragments:0};
const categories={},uniqueWater=new Set(),lines=new Set(),reports=new Set();
let maxNodes=0,maxRealm=0;
for(const c of cells.values()){
  assert.equal(c.id,'b_'+c.x+'_'+c.y);assert.equal(Boolean(c.estuary),shoreline.has(c.id));
  assert(!(c.estuary&&c.inside));
  if(!c.coast&&!c.estuary)continue;
  const x=c.x*1000-4000,y=c.y*1000-4000;
  let points=0,nodes=0,used=new Set(),count=0;
  const point=([e,n])=>{
    assert(e>=x&&n>=y&&e<=x+1000&&n<=y+1000&&Number.isFinite(e)&&Number.isFinite(n));
    points++;
  };
  const unique=id=>{assert(!used.has(id),c.id+' duplicate '+id);used.add(id);nodes++};
  const feature=(id,sources)=>{
    const uid=id.slice(id.indexOf('_')+1,id.lastIndexOf('_'));
    const kind=id.slice(0,id.indexOf('_'));
    if(!Object.hasOwn(sources,uid)||kind==='wood')return;
    assert(Object.hasOwn(water,uid),uid);
    assert.equal(water[uid][3],kind);
    if(kind==='centreline'){assert(Object.hasOwn(links,uid));lines.add(uid)}
    if(kind==='facility'||kind==='outfall'){assert(status.hydro.reported.records[uid]);reports.add(uid)}
    uniqueWater.add(uid);count++;
  };
  const area=(id,outer,holes,col,sources)=>{
    unique(id);assert(/^#[a-f0-9]{6}$/i.test(col));
    for(const r of [outer,...holes]){assert(r.length>=3);r.forEach(point)}
    feature(id,sources);
  };
  const path=([id,pts],sources)=>{unique(id);assert(pts.length>=2);pts.forEach(point);feature(id,sources)};
  if(c.coast){
    assert(c.inside&&!c.estuary);counter.extraOverlays++;
    const buf=read(c.coast.path);assert.equal(sha(buf),c.coast.sha);assert.equal(buf.length,c.coast.bytes);
    const o=JSON.parse(buf);
    for(const q of o.shapes){assert(q[0].startsWith('foreshore_'));area(...q,o.sources)}
    for(const q of o.paths){assert(q[0].startsWith('tideedge_'));path(q,o.sources)}
  }else{
    assert(c.terrainDelivered&&!c.preview&&!c.inPhaseOne);
    counter.tiles++;
    for(const [i,j]of [[1,0],[-1,0],[0,1],[0,-1]]){
      const n=cells.get('b_'+(c.x+i)+'_'+(c.y+j));
      if(n?.inside)counter.originalJoins++;
      if(n?.estuary&&(i+j)>0)counter.internalJoins++;
    }
    const doc=catalogue.get(c.id),row=shoreline.get(c.id),screen=waterTable.get(c.id);
    assert.equal(+row.west_E,x+380000);assert.equal(+row.south_N,y+170000);
    const mask=new Uint8Array(1000000);
    function coverage(key,tag){
      const runs=c.groundSource?.[key]||[];
      assert.equal(runs.length%2,0);
      let n=0,previous=-1;
      for(let i=0;i<runs.length;i+=2){
        const a=num(runs[i]),b=num(runs[i+1]);
        assert(a>previous&&a<b&&b<=1000000);
        assert(!mask.subarray(a,b).some(Boolean));
        mask.fill(tag,a,b);n+=b-a;previous=b;
      }
      return n;
    }
    const wg=coverage('wg',1),gap=coverage('visual',2),ea=num(row.ea_dtm_m2);
    assert.equal(wg,num(row.welsh_fill_m2)+num(row.welsh_overlap_m2));assert.equal(gap,num(row.display_only_m2));
    assert.equal(ea+wg+gap,1000000);assert.equal(gap,doc.visualOnly);
    if(wg)assert(doc.sheets.some(k=>k.startsWith('WG_')));
    if(ea)assert(doc.sheets.some(k=>!k.startsWith('WG_')));
    assert.equal(gap,num(row.foreshore_gap_m2)+num(row.open_water_gap_m2));
    assert.equal(num(row.land_gap_m2)+num(row.inland_water_gap_m2),0);
    counter.ea+=ea;counter.welsh+=wg;counter.visual+=gap;if(gap)counter.gapSquares++;
    const s=c.survey;assert.equal(s.n,num(row.paired));
    assert.equal(s.n,num(row.EA_EA)+num(row.WG_EA)+num(row.WG_NRW));
    assert.equal(s.groundStations,num(row.land_check_sites));assert(s.n<=s.groundStations);
    const expected=!s.groundStations?'no dry station':!s.n?'no pair':s.median>1||s.pct>25?'review':s.n<8||s.n<s.groundStations/10?'limited':'within';
    assert.equal(s.support,expected);assert.equal(row.status,expected);
    categories[expected]=(categories[expected]||0)+1;
    counter.dryLandStations+=s.groundStations;counter.paired+=s.n;counter.aboveTwoMetres+=s.over2m||0;
    assert(+screen.max<=.4501&&+screen.worst<=.4501);
    assert.equal(+screen.gaps,gap);counter.waterSamples+=num(screen.n);
    const buf=read(c.realm);maxRealm=Math.max(maxRealm,buf.length);
    assert.equal(sha(buf),c.realmSha);assert.equal(buf.length,c.realmBytes);
    const realm=await import('../'+c.realm);
    const code=buf.toString();
    assert.equal(code.match(/^export default function build/gm)?.length,1);
    assert.equal(code.match(/^return /gm)?.length,1);
    const root=realm.default({
      group:(id,kids)=>{unique(id);assert(kids.length);return id},
      box:(id,w,h,t)=>{unique(id);return {at:(a,b,q)=>assert.deepEqual([id,w,h,t,a,b,q],['site',1000,1000,.5,x+500,y+500,-.5])}},
      extrude:(id,o,h,r,col)=>{assert(Number.isFinite(h));area(id,o,r,col,realm.sources)}
    });
    assert.equal(root,'realm_'+c.x+'_'+c.y);
    for(const q of realm.paths)path(q,realm.sources);
    for(const [id,e,n] of realm.sites){unique(id);point([e,n]);feature(id,realm.sources)}
    assert.equal(count,c.water,c.id);
    const len=realm.waterRelief?.length||0;
    assert.equal(len,+screen.seeds);counter.requestedRefinements+=len;
  }
  assert(points>0||!count);
  counter.waterFragments+=count;maxNodes=Math.max(nodes,maxNodes);
}
assert(maxNodes<=50000&&maxRealm<=8*1024*1024);
assert.deepEqual(counter,{tiles:241,extraOverlays:21,originalJoins:36,internalJoins:435,ea:231679899,welsh:2949935,visual:6370166,gapSquares:17,dryLandStations:200329,paired:191920,aboveTwoMetres:700,waterSamples:109832257,requestedRefinements:294759,waterFragments:7878});
assert.deepEqual(categories,{'no dry station':84,within:154,review:1,limited:1,'no pair':1});
assert.equal(uniqueWater.size,4968);assert.equal(lines.size,174);assert.equal(reports.size,11);
// Compare exported channel tips on both sides of every common edge. OS marks
// may change identifiers between sheets. Include the type and point at each join.
const pathsByTile=new Map();
async function channels(c){
  if(!pathsByTile.has(c.id)){
    const realm=await import('../realm/'+c.x+'_'+c.y+'.js');
    const rows=[...realm.paths,...(c.coast?json(c.coast.path).paths:[])];
    const tips=[];
    for(const [name,pts] of rows){
      const [kind,...parts]=name.split('_');
      if(!['tideedge','centreline','stream','brook','drain'].includes(kind))continue;
      const id=parts.slice(0,-1).join('_');
      const type=kind==='tideedge'?water[id][5]:kind;
      for(const [x,y] of [pts[0],pts.at(-1)])tips.push({id,x,y,type});
    }
    pathsByTile.set(c.id,tips);
  }
  return pathsByTile.get(c.id);
}
let edges=0,matched=0,changedId=0,along=0;
for(const c of cells.values())if(c.estuary){
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const n=cells.get('b_'+(c.x+i)+'_'+(c.y+j));
    if(!n?.terrainDelivered||(n.estuary&&i+j<0))continue;
    const x=1000*c.x-4000,y=1000*c.y-4000;
    const edge=({x:e,y:f})=>i?e===x+Math.max(i,0)*1000&&f>y&&f<y+1000:f===y+Math.max(j,0)*1000&&e>x&&e<x+1000;
    const byPoint=new Map();
    for(const tile of [c,n])for(const tip of (await channels(tile)).filter(edge)){
      const key=JSON.stringify([tip.type,tip.x,tip.y]);
      if(!byPoint.has(key))byPoint.set(key,[]);
      byPoint.get(key).push([tile.id,tip.id]);
    }
    for(const [key,records] of byPoint){
      assert.equal(records.length,2,c.id+' / '+n.id+' '+key);
      if(records[0][0]===records[1][0]){
        assert(JSON.parse(key)[0]==='High Water Mark');along++;
      }else if(records[0][1]!==records[1][1]){
        assert(['High Water Mark','Low Water Mark'].includes(JSON.parse(key)[0]));changedId++;
      }else matched++;
    }
    edges++;
  }
}
assert.deepEqual({edges,matched,changedId,along},{edges:471,matched:751,changedId:33,along:3});
console.log({...counter,categories,uniqueWater:uniqueWater.size,flow:lines.size,reported:reports.size,maxNodes,maxRealm,edges,matched,changedId,along});
