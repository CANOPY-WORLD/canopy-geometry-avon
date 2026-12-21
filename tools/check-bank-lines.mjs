// In a viewer with matching atlas directories. The original lines remain queryable.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync as unzip} from 'node:zlib';
import {bankLines,lineMode,lineParts,linePeers,bankLine,lineKey,paintAlignment} from '../bank-lines.js';
import {identify,updateLayers,nearAlignment} from '../drape.js';
import {terrainSource} from '../terrain.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
const cells=JSON.parse(read('status.json')).cells;
const source=JSON.parse(unzip(read('water-index.json.gz')));
const data=read('docs/bank-lines.csv','utf8').trim().split('\n'),fields=data.shift().split(',');
const table=data.map(line=>{
  const values=line.trimEnd().split(',');
  assert.equal(values.length,fields.length);
  return Object.fromEntries(values.map((val,i)=>[fields[i],val]));
});
const selected=table.filter(t=>t.result==='compare');
assert.equal(table.length,294);assert.equal(new Set(table.map(t=>t.key)).size,294);
assert.equal(selected.length,28);assert.equal(bankLines.records.length,28);
assert.equal(Object.keys(bankLines.pins).length,15);
assert.equal(lineKey('L058'),'');assert.equal(lineKey('Bank line L080 · Cam Brook'),'line-l080');
const target=new Map();
for(const t of table){
  const r=bankLine(t.key);
  assert.equal(!!r,t.result==='compare');
  if(r){
    assert.equal(r.way,t.way);assert.equal(r.bank,t.banks);assert.equal(r.ea,t.axis);
    assert.equal(r.name,t.name);assert.equal(r.length,+t.length_m);
    assert.equal(lineKey(r.key),'line-'+r.key.toLowerCase());
    assert.equal(bankLine(lineKey(r.key)),r);
    assert.equal(source[t.way][3],'brook');assert.equal(source[t.way][6],r.version);
    assert.equal(r.samples,+t.paired);assert.equal(r.samples,+t.stations);
    assert.equal(r.native,+t.native_cells);
    assert.equal(+t.reverse_m,0);assert.equal(+t.beyond_m,0);
    assert(+t.projected_m>=.5*r.length&&+t.projected_m<=2*r.length);
    for(const key of ['old','new'])for(const kind of ['Bank','EA']){
      assert(+t[key+kind+'Med']>=.5&&+t['native_'+key+kind+'Med']>=.5);
    }
    assert.deepEqual(r.median,[+t.oldBankMed,+t.newBankMed]);
    assert.deepEqual(r.levels,[+t.native_oldBankMed,+t.native_newBankMed]);
    assert(Number.isFinite(r.ground));
  }
  const tiles=t.tiles.split(' '),ids=t.ids.split(' ');
  assert.equal(tiles.length,ids.length);
  ids.forEach((id,i)=>{
    const key=tiles[i]+'/'+id;
    assert(!target.has(key));target.set(key,{t,id,tile:tiles[i],r});
  });
}
assert.equal(target.size,296);
let masks={};
globalThis.document={querySelector:q=>({checked:masks[q.match(/value="(\w+)"/)?.[1]]??false})};
let probes=0,parts=0,comparable=0,skips=0;
for(const tile of new Set([...target.values()].map(t=>t.tile))){
  const cell=cells.find(c=>c.id===tile),src=await import('../'+cell.realm),terrain=unzip(read(cell.terrain));
  assert.equal(hash(read(cell.realm)),cell.realmSha);assert.equal(hash(terrain),cell.terrainSha);
  const records=[...target.values()].filter(t=>t.tile===tile);
  const visible=records.filter(q=>q.r);
  for(const spacing of [2,4,10,20]){
    const job={...cell,key:'land:'+tile,sha:cell.realmSha,spacing,
      linePeers:linePeers(tile,new Map(cells.map(c=>[c.id,c])))};
    const {drape:d}=terrainSource(src,new Uint8Array(terrain).buffer,job);
    const before=JSON.stringify([d.paths,d.sources,d.shapes]);
    d.bankLines=lineParts(job,d);
    assert.equal(Object.keys(d.bankLines).length,visible.length);
    assert.equal(JSON.stringify([d.paths,d.sources,d.shapes]),before);
    if(visible.length){
      for(const change of [{sha:''},{terrainSha:''},{spacing:3},{key:'land:b_0_0'}]){
        assert.deepEqual(lineParts({...job,...change},d),{});skips++;
      }
    }
    for(const {r,id,t}of records){
      parts++;
      const a=d.paths.find(p=>p[0]===id);
      assert(a);const path=a[1];
      if(r){
        comparable++;
        const f=r.parts.find(p=>p.id===id&&p.tile===tile);
        assert.equal(d.bankLines[id].key,r.key);assert.equal(d.bankLines[id].offset,f.offset);
        assert.deepEqual(path[0],f.start);assert.deepEqual(path.at(-1),f.end);
        assert.equal(lineParts(job,{...d,brook:{ignore:id}})[id],undefined);
        assert.equal(lineParts(job,{...d,shapes:d.shapes.filter(p=>p[0]!==f.river)})[id],undefined);
        assert.equal(lineParts(job,{...d,paths:d.paths.concat([a])})[id],undefined);
        assert.equal(lineParts(job,{...d,paths:[[id,[[0,0],...path.slice(1)]]]})[id],undefined);
        assert.equal(lineParts(job,{...d,sources:{...d.sources,[r.way]:[r.name,'stream',1,-1]}})[id],undefined);
        skips+=5;
      }
      const j=Math.floor(path.length/2),x=(path[j-1][0]+path[j][0])/2,y=(path[j-1][1]+path[j][1])/2;
      if(r){
        assert.equal(nearAlignment(d,x,y),r.key);
        if(r.parts.length>1){
          const neighbour=r.parts.find(p=>p.tile!==tile).tile;
          for(const change of [undefined,{}, {[neighbour]:['',bankLines.pins[neighbour][1]]},
               {[neighbour]:[bankLines.pins[neighbour][0],'']}]){
            assert.equal(lineParts({...job,linePeers:change},d)[id],undefined);skips++;
          }
        }
      }
      for(let m=0;m<8;m++){
        const rivers=!!(m&1),streams=!!(m&2),banklines=!!(m&4);
        masks={rivers,streams,banklines};updateLayers();
        const mode=!streams?'off':!r||!rivers?'original':banklines?'compare':'off';
        assert.equal(lineMode(d,id,rivers,streams,banklines),mode);
        const hits=identify(d,x,y,.001).filter(v=>v.fragment===id);
        assert.equal(hits.length,+(mode!=='off'),t.key+' '+mode);
        if(hits.length){
          assert.equal(hits[0].code,t.way);assert.equal(hits[0].lineKey,r?.key);
        }
        probes++;
      }
    }
  }
}
const pair=bankLine('L080').parts;
assert.equal(pair.length,2);assert.deepEqual(pair[0].end,pair[1].start);assert.equal(pair[0].m,pair[1].offset);
let dashes,offset,strokes=0;
const g={save(){},restore(){},setLineDash(v){dashes=v},stroke(){strokes++},
  set lineDashOffset(v){offset=v}};
for(const s of [.5,1,4,16]){
  paintAlignment(g,pair[1],s);
  assert.deepEqual(dashes,[1.6,.88]);assert.equal(offset,pair[0].m%2.48);
}
assert.equal(strokes,8);
assert.equal(parts,1184);assert.equal(comparable,116);assert.equal(probes,9472);
console.log(JSON.stringify({links:table.length,compared:selected.length,parts,comparable,probes,skips,seam:pair[0].end}));
