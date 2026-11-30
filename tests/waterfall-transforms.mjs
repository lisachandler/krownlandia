import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {finishGardens} from '../dist/scenery.js';
const scene=new T.Scene(),mat=new T.MeshStandardMaterial(),colliders=[];
const paint=finishGardens({scene,stone:mat,trim:mat,gold:mat,navy:mat,glass:mat,leaf:mat,blue:mat,colliders});
const falls=scene.getObjectByName('Palace waterfalls');
assert.equal(falls.count,160);
const actual=new T.Matrix4(),reference=new T.Object3D();
function compare(ms,still=false){
 paint(ms,still);
 if(still)ms=0;
 for(let i=0;i<falls.count;i++){
  const side=i%2?1:-1,t=(ms*.00027+i*.137)%1;
  reference.position.set(side*5+Math.sin(i*2.4)*1.45,1+(1-t)*8,-81.2+Math.cos(i*1.7)*.22+t*.6);
  reference.scale.set(1,.6+(i%5)*.2,1);
  reference.updateMatrix();
  falls.getMatrixAt(i,actual);
  assert.deepEqual(actual.elements.map(x=>x===0?0:x),reference.matrix.elements.map(x=>x===0?0:Math.fround(x)),`drop ${i} at ${ms} ms`);
 }
}
for(const ms of [0,17,1592,3704,42019])compare(ms);
compare(42020,true);
const still=falls.instanceMatrix.version;
paint(43000,true);assert.equal(falls.instanceMatrix.version,still);
compare(43000);assert.equal(falls.instanceMatrix.version,still+1);
console.log('PASS: all 160 waterfall transforms match the previous animation at moving and still times; still mode skips updates and movement resumes.');
