import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {finishGardens} from '../dist/scenery.js';

const scene=new T.Scene(),colliders=[];
const [stone,trim,gold,navy,glass,leaf,blue]=Array.from({length:7},()=>new T.MeshStandardMaterial());
finishGardens({scene,stone,trim,gold,navy,glass,leaf,blue,colliders});
const west=scene.getObjectByName('West gate vines'),east=scene.getObjectByName('East gate vines');
assert.equal(west.geometry,east.geometry);
assert.equal(west.material,east.material);
assert.equal(west.material.color.getHexString(),'356e43');
const expected=new T.Object3D(),actual=new T.Matrix4();
expected.scale.set(.6,1.15,.32);
for(const [side,mesh] of [[-1,west],[1,east]]){
 assert(mesh.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow&&mesh.frustumCulled);
 assert.equal(mesh.count,50);
 assert.equal(mesh.geometry.parameters.radius,.2);
 assert.equal(mesh.geometry.parameters.widthSegments,7);
 assert.equal(mesh.geometry.parameters.heightSegments,5);
 for(let i=0;i<50;i++){
  const a=i*2.4;
  expected.position.set(side*8+Math.cos(a)*1.45,9.7-i*.11,14+Math.sin(a)*1.65);
  expected.rotation.set(i*.3,i*.7,i*.2);
  expected.updateMatrix();
  mesh.getMatrixAt(i,actual);
  assert.deepEqual(actual.elements,expected.matrix.elements.map(Math.fround));
  assert(mesh.boundingSphere.containsPoint(expected.position));
 }
}
assert.deepEqual(colliders,[-1,1].flatMap(side=>[
 {x:side*20,z:-87,w:4.4,d:3.9},
 ...[0,1,2].map(i=>({x:side*(11+i*4),z:-70-i*3,w:2.25,d:3.4})),
 {x:side*5,z:-80.5,w:2.7,d:1.7}
]));
console.log('PASS: two independent vine batches preserve all 100 leaf poses, geometry, shadows and garden collision boundaries.');
