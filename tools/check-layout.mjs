import {test} from 'node:test';
import assert from 'node:assert/strict';
import {history,plant,starter,item,fits} from '../layout.mjs';
import {pairTree,exclusions} from '../trees.mjs';

test('planting stays centred with 6 m spacing',()=>{
  for(const count of [4,16]){
    const trees=plant(-200,60,count);
    assert.equal(trees.length,count);
    assert.equal(trees.reduce((s,t)=>s+t.x,0)/count,-200);
    assert.equal(trees.reduce((s,t)=>s+t.y,0)/count,60);
    assert.equal(trees[1].x-trees[0].x,6);
  }
});
test('room collision tests respect rotated partitions and edges',()=>{
  assert.ok(!fits(item('desk',-3,1),starter));
  assert.ok(!fits(item('wall',5.5,0),starter));
  assert.ok(fits(item('wall',5.5,0,1),starter));
  assert.ok(!fits(item('chair',0,4),starter));
});
test('undo and redo are reversible and new edits discard the forward branch',()=>{
  const h=history(starter);
  h.set([]);h.undo();assert.equal(h.items,starter);
  h.redo();assert.deepEqual(h.items,[]);
  h.undo();h.set([starter[0]]);assert.equal(h.canRedo,false);
});
test('tree exclusions restore three crowns and the trunk without altering relief',()=>{
  const make=count=>{
    const array=new Float32Array(16*count);
    for(let k=0;k<count;k++){array[k*16]=1;array[k*16+12]=k+2;array[k*16+13]=8;}
    return {isInstancedMesh:true,count,userData:{},instanceMatrix:{array}};
  };
  const trunk=make(1),crown=make(3);
  crown.userData.crown=true;
  const node={position:{x:-200,y:200},children:[trunk,crown]};
  const overlay=exclusions(),tree=pairTree(node,crown,2);
  assert.equal(tree.x,-198);
  overlay(node,[item('exclude',-198,208)]);
  assert.equal(crown.instanceMatrix.array[32],0);
  assert.equal(trunk.instanceMatrix.array[0],0);
  trunk.instanceMatrix.array[14]=27;
  overlay(node,[]);
  assert.equal(trunk.instanceMatrix.array[14],27);
  assert.equal(trunk.instanceMatrix.array[0],1);
  assert.equal(crown.instanceMatrix.array[32],1);
});
