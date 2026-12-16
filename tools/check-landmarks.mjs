// Run in the site root with Node. Verifies the catalogue, source modules and conditional visibility claims.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {registerCatalogue} from '../landmarks.js';
const sha=raw=>createHash('sha256').update(raw).digest('hex');
const meta=JSON.parse(read('status.json')),raw=read('landmarks.json'),catalogue=JSON.parse(raw);
const slots=new Map(meta.cells.map(c=>[c.id,c])),claim=new Map();
assert(read('landmarks.js','utf8').includes("const catalogueSha = '"+sha(raw)+"'"));
const registered=registerCatalogue(meta,claim,catalogue);
assert.equal(registered.size,catalogue.landmarks.length);
const finite=a=>Array.isArray(a)?a.every(finite):typeof a==='number'?Number.isFinite(a):typeof a==='string';
const spans=new Set(),groups=new Set(),sources=new Map();
const getGroups=k=>{
  if(!sources.has(k)){
    const c=slots.get(k);
    const file=gunzipSync(read(c.file.path));
    assert.equal(sha(file),c.sha);
    const ids=new Map();
    for(const line of file.toString().split('\n')){
      const r=/^group\("(bld_[^"]+)"/.exec(line);
      if(!r)continue;
      assert(!ids.has(r[1]));
      ids.set(r[1],sha(line.replace(/,$/,'')));
    }
    assert.equal(ids.size,c.groups);sources.set(k,ids);
  }
  return sources.get(k);
};
function tree(id,n=1){
  assert.match(id,/^[A-Za-z0-9_.-]+$/);
  return {id,n,pose:[0,0,0,0],at(...v){assert(v.length===4&&v.every(Number.isFinite));this.pose=v;return this},annotate(){return this}};
}
function unique(nodes){assert.equal(nodes.length,new Set(nodes.map(s=>s.id)).size)}
const kit={
  group(id,items){
    assert(items.length>0,id);unique(items);
    return {...tree(id,1+items.reduce((a,b)=>a+b.n,0)),items};
  },
  pattern(id,proto,rows){
    assert(rows.length&&proto.n===1);
    const items=rows.map(([k,...pose])=>tree(k).at(...pose));
    unique(items);return tree(id,rows.length);
  }
};
for(const name of ['wall','extrude','box','post','cylinder','hip_roof','dome']){
  kit[name]=(id,...args)=>{
    assert(finite(args));assert.match(args.at(-1),/^#[0-9a-f]{6}$/i);
    if(name==='wall'||name==='extrude'){
      assert(args[0].length>=3&&args[1]>0);
      for(const ring of [args[0],...args[2]])assert(ring.every(p=>p.length===2));
    }else assert(args.slice(0,-1).flat().every(x=>x>0));
    return tree(id);
  };
}
let nodes=0,bytes=0,profiles=0,flagged=[];
for(const m of catalogue.landmarks){
  const k=m.key,path='landmarks/'+k+'/scene.js',text=read(path,'utf8');
  assert(registered.has(k)&&m.condition&&m.geometryTiles.includes(m.tile));
  assert.equal(Buffer.byteLength(text),m.bytes);
  assert.equal(sha(text),m.sha);
  assert.equal(text.split('export default function build').length,2);
  assert.equal(text.split('return ').length,2);
  assert(!/\b(NaN|Infinity|eval|fetch|undefined|import)\b/.test(text));
  assert(m.bytes<8*1024*1024);
  const b=(await import('../'+path)).default(kit);
  assert.equal(b.id,k);assert(b.n<50000);
  assert.equal(b.items.length,1);
  assert(b.pose.every((x,i)=>Math.abs(x+b.items[0].pose[i]-m.worldPose[i])<.0001));
  nodes+=b.n;bytes+=m.bytes;
  const doc=read(m.proof.path),info=JSON.parse(doc);
  assert.equal(sha(doc),m.proof.sha);assert.equal(doc.length,m.proof.bytes);
  assert.equal(info.key,k);assert.equal(info.sha,m.sha);
  assert(info.checks.controls.length>0);profiles+=info.checks.controls.length;
  if(m.margin==='narrow')flagged.push(k);
  for(const h of m.hide){
    assert.equal(getGroups(h.tile).get(h.group),h.groupSha);
    assert(!groups.has(h.group));groups.add(h.group);
    assert(claim.get(h.tile).some(([id,owner])=>id===h.group&&owner===k));
  }
  const models=new Set();
  for(const t of m.geometryTiles){
    const cell=slots.get(t);
    const src=read(cell.realm,'utf8');
    assert.equal(sha(src),cell.realmSha);
    for(const line of src.split('\n'))if(/^export const (decks|passages)=/.test(line)){
      const rows=JSON.parse(line.slice(line.indexOf('=')+1).replace(/;$/,''));
      for(const [id]of rows)models.add(id);
    }
  }
  for(const id of m.spans){
    assert(models.has(id),k+' '+id);assert(!spans.has(id));spans.add(id);
  }
  // A stale tile must veto all the claims of a multi-tile replacement.
  const stale={cells:meta.cells,landmarks:[]},empty=new Map();
  const rejected=registerCatalogue(stale,empty,{landmarks:[m],tiles:{...catalogue.tiles,[m.geometryTiles[0]]:'invalid'}});
  assert(!rejected.size&&!empty.size&&!stale.landmarks.length);
}
console.log({models:registered.size,bytes,nodes,profiles,groups:groups.size,spans:spans.size,flagged});
