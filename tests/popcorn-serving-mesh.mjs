import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installPopcorn} from '../dist/popcorn.js';

globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const scene=new T.Scene(),colliders=[],camera={position:{x:0,z:0}};
const stand=installPopcorn({scene,camera,colliders});
const bag=scene.getObjectByName('Popcorn serving');
const [red,cream,kernels]=bag.children;
assert.deepEqual(bag.children.map(child=>child.count),[6,6,19]);
assert(bag.children.every(child=>child.isInstancedMesh&&child.castShadow&&child.receiveShadow));
assert.equal(red.geometry,cream.geometry);
assert.deepEqual([red,cream].map(mesh=>mesh.material.color.getHexString()),['b32343','fff1cf']);
const matrix=new T.Matrix4(),actual=new T.Vector3(),expected=new T.Vector3();
for(let i=0;i<12;i++){
 const batch=i%2?cream:red;
 batch.getMatrixAt(Math.floor(i/2),matrix);
 const original=new T.CylinderGeometry(.24,.17,.5,1,1,true,i*Math.PI/6,Math.PI/6);
 for(const attr of ['position','normal']){
  const old=original.attributes[attr],shared=batch.geometry.attributes[attr];
  for(let v=0;v<old.count;v++){
   actual.fromBufferAttribute(shared,v);
   expected.fromBufferAttribute(old,v);
   if(attr==='position'){actual.applyMatrix4(matrix);expected.y+=.25;}
   else actual.transformDirection(matrix);
   assert(actual.distanceTo(expected)<1e-6);
  }
 }
 original.dispose();
}
for(let i=0;i<19;i++){
 const a=i*2.399,r=.19*Math.sqrt(i/19);
 kernels.getMatrixAt(i,matrix);
 assert.deepEqual(matrix.elements,new T.Matrix4().makeTranslation(Math.cos(a)*r,.51+Math.sin(i)*.025,Math.sin(a)*r).elements.map(Math.fround));
}
assert.deepEqual(colliders,[{x:34,z:-58,w:1.8,d:1}]);
assert(!bag.visible&&!stand.interact());
camera.position={x:34,z:-56.5};assert(stand.interact()&&bag.visible&&!stand.collected);
assert.match(stand.label,/Pick up/);
assert(stand.interact()&&!bag.visible&&stand.collected);
assert.match(stand.label,/another popcorn/);
console.log('PASS: three serving meshes preserve stripe vertices and normals, kernel placements, and stand interaction.');
