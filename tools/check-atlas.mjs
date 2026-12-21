// Reproduce the small viewer manifest from the matching atlas checkout.
// Read-only by default. --emit writes the replacement gzip stream to stdout.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync,gunzipSync} from 'node:zlib';
import {avonRevision,inAvonAtlas} from '../avon-source.js';

const viewer=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);
const emit=args[0]==='--emit';
if(emit)args.shift();
assert(args.length<=1 && !args[0]?.startsWith('-'),'Usage: node tools/check-atlas.mjs [--emit] [atlas-root]');
const atlas=resolve(args[0]||viewer);
const read=name=>readFileSync(join(viewer,name));
const sha=b=>createHash('sha256').update(b).digest('hex');
const status=JSON.parse(read('status.json'));
const houses=JSON.parse(read('buildings.json'));
const labels=JSON.parse(readFileSync(join(atlas,'context/index.json')));
const expected=new Map();
function add(path,bytes,hash){
  assert(inAvonAtlas(path)&&/^[a-f0-9]{64}$/.test(hash),path);
  const ref={bytes,hash};
  if(expected.has(path))assert.deepEqual(ref,expected.get(path),path);
  expected.set(path,ref);
}
function item(r){if(r)add(r.path,r.bytes,r.sha)}
const district=new Set();
for(const c of status.cells){
  if(!c.terrainDelivered)continue;
  district.add('districts/'+Math.floor(c.x/4)+'_'+Math.floor(c.y/4)+'.webp');
  add(c.realm,c.realmBytes,c.realmSha);
  add(c.terrain,c.terrainBytes,c.terrainSha);
  add(c.details,c.detailsSize,c.detailsSha);
  // Four small river-bend supplements are served with the viewer.
  if(c.coast?.path==='tidal/'+c.x+'_'+c.y+'.json'){
    assert(c.y===5 && c.x>=-18 && c.x<=-15 && c.inside);
    const b=read(c.coast.path);
    assert.equal(b.length,c.coast.bytes);assert.equal(sha(b),c.coast.sha);
  }else item(c.coast);
  item(c.atlas);
  if(!c.file)continue;
  const b=houses[c.id];
  assert.equal(b.bytes,c.file.bytes);
  assert.equal(b.sha,c.sha);
  add(c.file.path,b.bytes,b.sha);
  add('building-evidence/'+c.id+'.json.gz',b.evidence.bytes,b.evidence.sha);
  item(b.apron);
  item(b.previousApron);
}
for(const r of Object.values(status.surveySheets))item(r);
for(const r of Object.values(status.search.houses))item(r);
item(status.search.streets);
item(status.search.passages);
for(const [id,hash] of Object.entries(labels.pages))add('context/'+id+'.gz',undefined,hash);

function* walk(path){
  for(const e of readdirSync(join(atlas,path),{withFileTypes:true})){
    const key=path+'/'+e.name;
    if(e.isDirectory())yield* walk(key);
    else{
      assert(e.isFile() && /^[a-zA-Z0-9_/.-]+$/.test(key),key);
      yield key;
    }
  }
}
const dirs=[...new Set([...expected.keys(),...district].map(p=>p.split('/')[0]))];
const paths=dirs.flatMap(key=>[...walk(key)]).sort();
const sizes={},extra={};
let total=0;
for(const name of paths){
  const file=readFileSync(join(atlas,name));
  total+=file.length;
  const compressed=name.endsWith('.gz');
  const bytes=compressed?gunzipSync(file):file;
  sizes[name]=compressed?[file.length,bytes.length]:file.length;
  const hash=sha(bytes);
  const ref=expected.get(name);
  if(ref){
    assert.equal(hash,ref.hash,name);
    if(ref.bytes!==undefined)assert.equal(bytes.length,ref.bytes,name);
    expected.delete(name);
  }else{
    // Retain inactive district modules without adding them to the live catalogue.
    assert(district.delete(name)||name==='context/index.json'||/^atlas\/-?\d+_-?\d+\.js$/.test(name),name);
    extra[name]=hash;
  }
}
assert.equal(expected.size,0,'Missing referenced data');
assert.equal(district.size,0,'Missing district images');
assert(extra['context/index.json']);
const encoded=Buffer.from(JSON.stringify({sizes,extra}));
if(emit){
  assert(!process.stdout.isTTY,'Redirect the gzip stream to a new file');
  process.stdout.write(gzipSync(encoded,{level:9}));
}else{
  assert.deepEqual(gunzipSync(read('avon-sizes.json.gz')),encoded);
  const code=read('avon-source.js').toString();
  assert(code.includes("digest='"+sha(encoded)+"'") && code.includes('bytes:'+encoded.length+'}'));
}
console.error({avonRevision,files:paths.length,total,bytes:encoded.length,sha256:sha(encoded)});
