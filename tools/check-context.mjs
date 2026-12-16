import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {northAngle,pagesInView} from '../context.mjs';

test('compass follows projected north including quarter turns',()=>{
  assert.equal(northAngle(0,1),0);
  assert.equal(northAngle(1,0),90);
  assert.equal(northAngle(-1,0),-90);
  assert.equal(northAngle(0,-1),180);
});
test('footprints and streets include both sides of a page boundary',()=>{
  const ids=pagesInView([[-100,5],[100,5],[100,200],[-100,200]],{'-1_0':1,'0_-1':1,'1_1':1});
  assert.deepEqual(ids,['-1_0','0_-1']);
});
test('all pages match hashes, geometry encoding and counts',()=>{
  const read = id=>readFileSync(new URL('../context/'+id,import.meta.url));
  const {counts,pages}=JSON.parse(read('index.json'));
  const actual={anchors:0,listed:0,flats:0,office:0,house:0};
  for(const [id,hash] of Object.entries(pages)){
    const raw=gunzipSync(read(id+'.gz'));
    assert.equal(createHash('sha256').update(raw).digest('hex'),hash);
    const [roads,buildings]=JSON.parse(raw);
    const [i,j]=id.split('_').map(Number);
    for(const [rank,x,y,name] of roads){
      assert.ok(rank>=0 && rank<=9 && name && Math.abs(x-i*2000-1000)<=1000 && Math.abs(y-j*2000-1000)<=1000);
      actual.anchors++;
    }
    for(const [kind,...xy] of buildings){
      assert.ok(xy.length>=6 && xy.length%2===0 && xy.every(Number.isInteger));
      actual[['listed','flats','office','house'][kind]]++;
    }
  }
  assert.deepEqual(actual,counts);
});
