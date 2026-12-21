import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {enrichCourtyard} from '../dist/courtyard.js';

const scene=new T.Scene(),colliders=[];
const [stone,trim,gold,navy]=Array.from({length:4},()=>new T.MeshStandardMaterial());
const tick=enrichCourtyard({scene,stone,trim,gold,navy,colliders});
const root=scene.getObjectByName('Courtyard craftsmanship');
const expected=new T.Object3D(),actual=new T.Matrix4();
for(const [name,count,r,y,material,parameters,yaw] of [
 ['Plaza inlay spokes',32,10.7,.127,trim,{width:.025,height:.012,depth:5.45},true],
 ['Fountain coping blocks',48,6.6,.71,stone,{width:.81,height:.17,depth:.48},true],
 ['Recessed fountain lights',12,5.9,.8,null,{radius:.075,widthSegments:8,heightSegments:6},false],
]){
 const mesh=root.getObjectByName(name);
 assert(mesh?.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow);
 assert.equal(mesh.count,count);
 if(material)assert.equal(mesh.material,material);
 for(const [key,value] of Object.entries(parameters))assert.equal(mesh.geometry.parameters[key],value);
 for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2;
  expected.position.set(Math.cos(a)*r,y,-35+Math.sin(a)*r);
  expected.rotation.y=yaw?Math.PI/2-a:0;
  expected.updateMatrix();mesh.getMatrixAt(i,actual);
  assert.deepEqual(actual.elements,expected.matrix.elements.map(Math.fround),name+' '+i);
  assert(mesh.boundingSphere.containsPoint(expected.position));
 }
}
const light=root.getObjectByName('Recessed fountain lights').material;
tick(0,false);assert.equal(light.emissiveIntensity,.1);
tick(1,true);assert.equal(light.emissiveIntensity,3);
tick(2,false);assert.equal(light.emissiveIntensity,.1);
assert.deepEqual(colliders,[
 {x:-5.7,z:21,r:.95},{x:-5.7,z:-20,r:.95},{x:5.7,z:21,r:.95},{x:5.7,z:-20,r:.95},
 {x:-21.5,z:14,w:.65,d:6.5},{x:21.5,z:14,w:.65,d:6.5},
]);
console.log('PASS: all 92 transforms, shared bounds, appearance settings, night transitions and courtyard collision fixtures.');
