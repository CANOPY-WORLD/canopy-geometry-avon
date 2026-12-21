// Run with Node from the viewer root. --full includes every 1 m cell.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {catalogue,soilIndex,origin,atGrid,readRuns,classify,raster,ascii} from '../soil-data.js';
const full=process.argv.includes('--full');
const sha=b=>createHash('sha256').update(b).digest('hex');
function plain(desc){
  const b=read(desc.path);
  assert.equal(b.length,desc.packed);
  const raw=gunzipSync(b);
  assert.equal(raw.length,desc.bytes);
  assert.equal(sha(raw),desc.sha);
  return raw;
}
const meta=catalogue(JSON.parse(plain(soilIndex)));
const folders=meta.files.map(x=>{const b=plain(x);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)});
const cells=JSON.parse(read('status.json')).cells.filter(c=>c.inside&&c.terrain);
assert.equal(cells.length,2383);assert.equal(cells.length,Object.keys(meta.tiles).length);
const key=read('docs/soil-key.csv','utf8').trim().split('\n').slice(1).map(line=>line.split(','));
assert.equal(key.length,75);
for(const [i,u,s,n,g,inferred]of key){
  assert.deepEqual(meta.units[Number(i)],[+u,s,n,g?+g:9]);
  assert.equal(+inferred,+s.startsWith('U'));
}
const areas=read('docs/soil-areas.csv','utf8').trim().split('\n').slice(1).map(l=>l.split(','));
assert.equal(areas.length,6605);
const seen=new Set();
for(const [id,x,y,k,mu,s,n,m2,area,pct]of areas){
  const tile=meta.tiles[id],i=mu?meta.units.findIndex(r=>r&&r[1]===s):0;
  assert.equal(tile.area,+area);
  assert.deepEqual(origin(id),[+x,+y]);assert.equal(k,mu?'mapped':'unmapped');
  if(i)assert.deepEqual(meta.units[i].slice(0,3),[+mu,s,n]);
  assert(i>=0&&tile.parts.some(([j,m])=>j===i&&m===+m2));
  assert(Math.abs(100*+m2/+area-+pct)<1e-6);
  assert(!seen.has(id+'_'+i));seen.add(id+'_'+i);
}
const report=[];
for(const step of [50,10,1]){
  let area=0,n=0,assigned=0,gaps=0,partial=0,high=0,count=0;
  const symbols=new Set(),units=new Set(),samples=[];
  const hashes=createHash('sha256');
  for(const {id,x,y}of cells){
    const [e,s]=origin(id);assert.equal(e,376000+x*1000);assert.equal(s,166000+y*1000);
    const tile=meta.tiles[id];area+=tile.area;
    const data=folders[tile[step][0]],r=readRuns(meta,id,step,data),size=1000/step;
    assert.deepEqual(atGrid(e,s,step),{id,offset:size*(size-1),e:e+.5*step,n:s+.5*step});
    assert.deepEqual(atGrid(e+999.99,s+999.99,step),{id,offset:size-1,e:e+1000-.5*step,n:s+1000-.5*step});
    assert.notEqual(atGrid(e+1000,s,step).id,id);
    assert.notEqual(atGrid(e,s+1000,step).id,id);
    let start=0,pos=0;
    for(const a of r){
      const stop=a>>>10,c=a&127,q=(a>>7)&7,length=stop-start;
      n+=length;pos+=q*length;
      if(c){assigned+=length;symbols.add(c);units.add(meta.units[c][0]);if(meta.units[c][0]>65535)high+=length}
      if(q===4&&!c)gaps+=length;
      if(q&&q<4)partial+=length;
      if(start===0||stop===size**2||length>size*8){
        for(const h of [start,stop-1])assert.deepEqual(classify(r,h),{code:c,pct:q*25});
      }
      start=stop;
    }
    assert.equal(pos*step*step,tile.area*4);
    if(full||id==='b_-8_-9'||id==='b_-26_12'||id==='b_-23_-8'||id==='b_7_-7'){
      const m=raster(meta,r,step,'musid'),c=raster(meta,r,step,'symbol'),w=raster(meta,r,step,'cover');
      const ab=new Uint16Array(c.length);
      for(let i=0;i<m.length;i++){
        if(m[i]!== (c[i]?meta.units[c[i]][0]:0))throw Error('MUSID mismatch at '+i);
        ab[i]=w[i]/25*128+c[i];
      }
      const littleEndian=new Uint8Array(Uint16Array.of(1).buffer)[0]===1;
      const asLE=(q)=>littleEndian?q:q.BYTES_PER_ELEMENT===4?Buffer.from(q.buffer).swap32():Buffer.from(q.buffer).swap16();
      hashes.update(id+' '+sha(asLE(ab))+' '+sha(asLE(m))+'\n');count++;
      if(id==='b_-8_-9'||id==='b_-26_12'){
        const band=id==='b_-8_-9'?'musid':'cover',grid=ascii(meta,id,r,step,band).trimEnd().split('\n');
        assert.equal(grid.length,size+6);assert.equal(grid[2],'xllcorner '+e);assert.equal(grid[3],'yllcorner '+s);
        assert.equal(grid[5],'NODATA_value '+(band==='cover'?-1:0));
        assert.equal(grid[6].split(' ')[0],String((band==='cover'?w:m)[0]));
        assert.equal(grid.at(-1).split(' ').at(-1),String((band==='cover'?w:m).at(-1)));
        samples.push(id);
      }
    }
  }
  assert.equal(area,2221717500);assert.equal(n,2383*(1000/step)**2);
  assert.equal(symbols.size,75);assert.equal(units.size,52);assert(high>0);
  assert.equal(assigned,({50:888553,10:22199675,1:2219965363})[step]);
  if(step===1){assert.equal(gaps,1752137);assert.equal(partial,0)}
  report.push({step,area,n,assigned,gaps,partial,high,decoded:count,sha:hashes.digest('hex'),samples});
}
const bad=structuredClone(meta);bad.tiles['b_-8_-9'][1][2]++;assert.throws(()=>catalogue(bad));
const tile='b_-8_-9',[i,j]=meta.tiles[tile][1],b=folders[i].slice(0);
new DataView(b).setUint32(j*4,127,true);
assert.throws(()=>readRuns(meta,tile,1,b));assert.throws(()=>readRuns(meta,tile,1,b.slice(2)));
console.log(JSON.stringify({tiles:cells.length,full,report}));
