import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {visibleCells} from '../viewport.js';
const pins = await readFile('source.js','utf8');
for (const name of ['status.json','coverage.json']) {
  const sha = createHash('sha256').update(await readFile(name)).digest('hex');
  assert.ok(pins.includes("'"+name+"':'"+sha+"'"),name);
}
const {cells, landmarks} = JSON.parse(await readFile('status.json'));
const grid = new Map(cells.map(c=>[c.id,c]));
assert.equal(grid.size,cells.length);
for (const c of cells) assert.equal(c.id,'b_'+c.x+'_'+c.y);
for (const m of landmarks) {
  assert.ok(grid.has(m.tile),m.name);
  if(m.place) assert.equal(m.tile,'b_'+(Math.floor(m.x/1000)+4)+'_'+(Math.floor(m.y/1000)+4));
  assert.ok(visibleCells(cells, [[-2,-2],[2,-2],[2,2],[-2,2]].map(([x,y])=>[x+m.x,y+m.y])).length);
}
console.log(grid.size,'cells and',landmarks.length,'locations checked');
