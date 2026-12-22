import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {installRoasted} from '../dist/roasted.js';

globalThis.document={createElement:()=>({getContext:()=>({
 fillRect(){},strokeRect(){},fillText(){},measureText(){return {width:10};},
})})};
const scene=new T.Scene(),colliders=[];
const update=installRoasted({scene,colliders});
const bowl=scene.getObjectByName('Roasted takeaway bowl');
const batches=bowl.children.filter(child=>child.isInstancedMesh);
assert.deepEqual(batches.map(batch=>batch.count),[6,5,5]);
assert(batches.every(b=>!b.castShadow&&!b.receiveShadow&&b.geometry===batches[0].geometry));
const pose=new T.Object3D(),matrix=new T.Matrix4();
for(let i=0;i<16;i++){
 const group=i%3,a=i*2.399,r=Math.sqrt(i/16)*.4;
 pose.position.set(Math.cos(a)*r,.23+group*.025,Math.sin(a)*r);
 pose.scale.set(group===1?.85:1.1,group===1?1:.7,1);pose.updateMatrix();
 batches[group].getMatrixAt(Math.floor(i/3),matrix);
 assert.deepEqual(matrix.elements,pose.matrix.elements.map(Math.fround));
 assert(batches[group].boundingSphere.containsPoint(pose.position));
}
assert(!bowl.visible);
for(const [name,palette] of Object.entries({
 'Rainbow Roast':['df8b35','679452','d6c89c'],
 'Mediterranean Roast':['884c71','b95336','679452'],
 'Harvest Roast':['df8b35','d6c89c','679452'],
})){
 update({name,status:'ready'});assert(bowl.visible);
 assert.deepEqual(batches.map(b=>b.material.color.getHexString()),palette);
 update({name,status:'carried'});assert(!bowl.visible);
 update(null);assert(!bowl.visible);
}
assert.equal(colliders.length,8);
console.log('PASS: three bowl meshes preserve all 16 placements, menu colors and pickup visibility.');
