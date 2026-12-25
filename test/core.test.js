'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { raster, solve, project, obj } = require('../core');

test('all alphanumeric pairs project exactly in both directions', () => {
  for (const a of '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    for (const b of '0123456789abcdefghijklmnopqrstuvwxyz') {
      const x=raster(a), z=raster(b), model=solve(x,z);
      assert.deepEqual(project(model),x);
      assert.deepEqual(project(model,true),z);
    }
  }
});

test('unequal widths, minimum count, deterministic shuffle, unique blocks', () => {
  const x=raster('9'),z=raster('ASDFG12345');
  const minimum=x.reduce((m,row,i)=>m+Math.max(row.filter(Boolean).length,z[i].filter(Boolean).length),0);
  for (const seed of [0,1,2,3,99,100]) {
    const model=solve(x,z,seed);
    assert.deepEqual(model,solve(x,z,seed));
    assert.equal(model.voxels.length,minimum);
    assert.equal(new Set(model.voxels.map(String)).size,minimum);
    assert.deepEqual(project(model),x);
    assert.deepEqual(project(model,true),z);
  }
  assert.notDeepEqual(solve(x,z,2),solve(x,z,3));
});
test('impossible layers stop export, paired blank rows are fine', () => {
  assert.deepEqual(solve([[1],[1]],[[0],[1]]).conflicts,[1]);
  assert.equal(solve([[1],[1]],[[0],[1]]).voxels.length,0);
  assert.equal(solve([[0],[1]],[[0],[1]]).voxels.length,1);
  assert.throws(()=>solve([[1]],[[1],[0]]));
});
test('input limits and OBJ topology',()=>{
  for (const s of ['', '1'.repeat(11),'♣','x y','ß']) assert.throws(()=>raster(s));
  const file=obj(solve([[1]],[[1]]));
  assert.equal(file.match(/^v /gm).length,8);
  assert.equal(file.match(/^f /gm).length,6);
});
