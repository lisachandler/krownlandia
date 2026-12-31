import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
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
for(const [name,count,material,parameters,position] of [
 ['Gate balusters',13,stone,{radiusTop:.09,radiusBottom:.13,height:1.1,radialSegments:10},(side,i)=>[side*21.5,.92,8+i]],
 ['Gate railing finials',13,trim,{radius:.14,widthSegments:10,heightSegments:8},(side,i)=>[side*21.5,1.02,8+i]],
 ['Gate pier flutes',7,trim,{width:.045,height:6,depth:.055},(side,i)=>[side*8+(i-3)*.22,4.7,15.66]],
]){
 const west=root.getObjectByName(name+' -1'),east=root.getObjectByName(name+' 1');
 assert.equal(west.geometry,east.geometry);
 assert(west.boundingSphere.center.x<0&&east.boundingSphere.center.x>0);
 for(const [side,mesh] of [[-1,west],[1,east]]){
  assert(mesh.isInstancedMesh&&mesh.castShadow&&mesh.receiveShadow);
  assert.equal(mesh.count,count);assert.equal(mesh.material,material);
  for(const [key,value] of Object.entries(parameters))assert.equal(mesh.geometry.parameters[key],value);
  for(let i=0;i<count;i++){
   expected.position.set(...position(side,i));expected.rotation.set(0,0,0);expected.updateMatrix();
   mesh.getMatrixAt(i,actual);assert.deepEqual(actual.elements,expected.matrix.elements.map(Math.fround),name+' '+side+' '+i);
   assert(mesh.boundingSphere.containsPoint(expected.position));
  }
 }
}
// Baseline hashes captured from published v665's original three global batches.
const planting=root.children.filter(m=>m.isInstancedMesh&&/^(Urn|Border) /.test(m.name));
assert.equal(planting.length,42);
const digest=arrays=>{const h=createHash('sha256');for(const a of arrays)h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));return h.digest('hex');};
for(const [part,count,hash] of [
 ['petals',2080,'4823db155d49b2469d32ebd5bc133786ed7fefac06ed2c4e83a6d0caee4747a3'],
 ['stems',416,'08756fdab4baa6b681f9f64caf882881efb213a44c35578a56fae59a47dd4dbd'],
 ['leaves',1248,'2413e7ab640aa52268eba72752b80e5fbfad2cef29f78f5c664ad114f768b82d'],
]){
 const batches=planting.filter(m=>m.name.endsWith(' '+part));
 assert.equal(batches.length,14);
 assert.equal(batches.reduce((n,m)=>n+m.count,0),count);
 assert.equal(digest(batches.map(m=>m.instanceMatrix.array)),hash);
 assert.equal(new Set(batches.map(m=>m.geometry)).size,1);
 assert.equal(new Set(batches.map(m=>m.material)).size,1);
 if(part==='petals')assert.equal(digest(batches.map(m=>m.instanceColor.array)),'af8264f317406bec9c7383a7d85d7c1f1861f51056733a0aa7def70b5372a73e');
 for(const mesh of batches){
  assert(mesh.castShadow&&mesh.receiveShadow&&mesh.frustumCulled);
  assert(mesh.boundingSphere.radius<4);
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,actual);
   const pos=new T.Vector3().setFromMatrixPosition(actual);
   assert(mesh.boundingBox.containsPoint(pos)&&mesh.boundingSphere.containsPoint(pos));
  }
 }
}
const camera=new T.PerspectiveCamera(60,1.6,.1,30);
camera.position.set(0,2,16);camera.lookAt(0,2,-10);
camera.updateMatrixWorld();scene.updateMatrixWorld(true);
const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
const visible=planting.filter(m=>frustum.intersectsObject(m));
assert(visible.length>0&&visible.length<planting.length);
assert(!visible.some(m=>m.name.includes(' -61 ')));
const light=root.getObjectByName('Recessed fountain lights').material;
tick(0,false);assert.equal(light.emissiveIntensity,.1);
tick(1,true);assert.equal(light.emissiveIntensity,3);
tick(2,false);assert.equal(light.emissiveIntensity,.1);
assert.deepEqual(colliders,[
 {x:-5.7,z:21,r:.95},{x:-5.7,z:-20,r:.95},{x:5.7,z:21,r:.95},{x:5.7,z:-20,r:.95},
 {x:-21.5,z:14,w:.65,d:6.5},{x:21.5,z:14,w:.65,d:6.5},
]);
console.log('PASS: all 158 architectural and 3,744 planting transforms, original petal colors, shared geometry, local culling, night transitions and collision fixtures.');
